import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createSignupConsentFlow,
  isAllChecked,
  type ConsentStep,
  type SignupConsentFlowDeps,
} from '../src/pages/auth/signup/signupConsentFlow.ts';
import type {
  TermsAgreementRequest,
  TermsResponse,
} from '../src/types/terms.type.ts';
import {
  TERMS_REQUIRED_MESSAGE,
  TERMS_VERSION_CHANGED_MESSAGE,
} from '../src/utils/termsErrorMessage.ts';

const terms: TermsResponse[] = [
  {
    id: 1,
    type: 'SERVICE',
    version: 's-1',
    title: '서비스 이용약관',
    content: '본문',
    required: true,
    effectiveAt: '2026-11-14T00:00:00',
  },
  {
    id: 2,
    type: 'PRIVACY',
    version: 'p-1',
    title: '개인정보 수집·이용',
    content: '본문',
    required: true,
    effectiveAt: '2026-11-14T00:00:00',
  },
];

function setup(overrides: Partial<SignupConsentFlowDeps> = {}) {
  const calls = {
    submit: [] as TermsAgreementRequest[][],
    refetch: 0,
    formErrors: [] as unknown[],
  };
  const flow = createSignupConsentFlow({
    getTerms: () => ({ terms, isFetching: false }),
    refetchTerms: async () => {
      calls.refetch += 1;
    },
    submit: async (agreements) => {
      calls.submit.push(agreements);
    },
    reportFormError: (error) => {
      calls.formErrors.push(error);
    },
    ...overrides,
  });

  return { flow, calls };
}

const checkEverything = (flow: ReturnType<typeof setup>['flow']) => {
  flow.toggleAll();
};

test('"다음" moves to the consent step without calling the signup API', () => {
  const { flow, calls } = setup();

  flow.next();

  assert.equal(flow.getState().step, 'consent');
  assert.equal(calls.submit.length, 0);
  assert.equal(calls.refetch, 0);
});

test('going back keeps the form step reachable and does not submit', () => {
  const { flow, calls } = setup();

  flow.next();
  flow.back();

  assert.equal(flow.getState().step, 'form');
  assert.equal(calls.submit.length, 0);
});

test('submit needs every box checked and sends SERVICE and PRIVACY once', async () => {
  const { flow, calls } = setup();

  flow.next();
  await flow.submit();
  assert.equal(calls.submit.length, 0);

  flow.toggle('age');
  flow.toggle('service');
  await flow.submit();
  assert.equal(calls.submit.length, 0);

  flow.toggle('privacy');
  await flow.submit();
  assert.deepEqual(calls.submit, [
    [
      { type: 'SERVICE', version: 's-1', agreed: true },
      { type: 'PRIVACY', version: 'p-1', agreed: true },
    ],
  ]);
});

test('a double click calls the signup API only once', async () => {
  let release: () => void = () => undefined;
  const { flow, calls } = setup({
    submit: (agreements) =>
      new Promise<void>((resolve) => {
        calls.submit.push(agreements);
        release = resolve;
      }),
  });

  flow.next();
  checkEverything(flow);
  const first = flow.submit();
  const second = flow.submit();
  release();
  await Promise.all([first, second]);

  assert.equal(calls.submit.length, 1);
});

test('does not submit while the terms are being fetched or missing', async () => {
  const fetching = setup({ getTerms: () => ({ terms, isFetching: true }) });
  fetching.flow.next();
  checkEverything(fetching.flow);
  await fetching.flow.submit();
  assert.equal(fetching.calls.submit.length, 0);

  const missing = setup({
    getTerms: () => ({ terms: [terms[0]], isFetching: false }),
  });
  missing.flow.next();
  checkEverything(missing.flow);
  await missing.flow.submit();
  assert.equal(missing.calls.submit.length, 0);
});

test('TERMS4091 clears every check, refetches the terms and does not resend', async () => {
  const { flow, calls } = setup({
    submit: async (agreements) => {
      calls.submit.push(agreements);
      throw { code: 'TERMS4091', message: 'changed', status: 409 };
    },
  });

  flow.next();
  checkEverything(flow);
  assert.equal(isAllChecked(flow.getState().checks), true);
  await flow.submit();

  const state = flow.getState();
  assert.deepEqual(state.checks, {
    age: false,
    service: false,
    privacy: false,
  });
  assert.equal(state.error, TERMS_VERSION_CHANGED_MESSAGE);
  assert.equal(state.step, 'consent');
  assert.equal(state.isSubmitting, false);
  assert.equal(calls.refetch, 1);
  // 버전을 바꿔 자동으로 다시 보내지 않는다.
  assert.equal(calls.submit.length, 1);

  // 다시 체크하기 전에는 제출되지 않는다.
  await flow.submit();
  assert.equal(calls.submit.length, 1);
});

test('TERMS4001 shows its message and keeps the checks', async () => {
  const { flow, calls } = setup({
    submit: async () => {
      throw { code: 'TERMS4001', message: 'required', status: 400 };
    },
  });

  flow.next();
  checkEverything(flow);
  await flow.submit();

  assert.equal(flow.getState().error, TERMS_REQUIRED_MESSAGE);
  assert.equal(isAllChecked(flow.getState().checks), true);
  assert.equal(calls.refetch, 0);
});

test('network errors stay on the consent screen', async () => {
  const { flow, calls } = setup({
    submit: async () => {
      throw { code: 'NETWORK_ERROR', message: 'Network Error' };
    },
  });

  flow.next();
  checkEverything(flow);
  await flow.submit();

  assert.equal(flow.getState().step, 'consent');
  assert.equal(
    flow.getState().error,
    '회원가입에 실패했습니다. 다시 시도해 주세요.'
  );
  assert.equal(calls.formErrors.length, 0);
});

test('errors the form used to show send the user back to the form', async () => {
  const error = {
    code: 'USER4091',
    message: '이미 가입된 이메일입니다.',
    status: 409,
  };
  const { flow, calls } = setup({
    submit: async () => {
      throw error;
    },
  });

  flow.next();
  checkEverything(flow);
  await flow.submit();

  assert.equal(flow.getState().step, 'form');
  assert.equal(flow.getState().error, '');
  assert.deepEqual(calls.formErrors, [error]);
});

test('moving between steps asks the screen to change the history entry', async () => {
  const steps: ConsentStep[] = [];
  const { flow } = setup({ onStepChange: (step) => steps.push(step) });

  flow.next();
  flow.back();
  assert.deepEqual(steps, ['consent', 'form']);

  // 주소(히스토리)가 정한 단계를 맞출 때는 다시 알리지 않는다.
  flow.setStep('consent');
  assert.equal(flow.getState().step, 'consent');
  flow.setStep('form');
  assert.deepEqual(steps, ['consent', 'form']);
});

test('a form error returns to the form through the history as well', async () => {
  const steps: ConsentStep[] = [];
  const { flow } = setup({
    onStepChange: (step) => steps.push(step),
    submit: async () => {
      throw { code: 'USER4091', message: 'exists', status: 409 };
    },
  });

  flow.next();
  checkEverything(flow);
  await flow.submit();

  assert.deepEqual(steps, ['consent', 'form']);
});

test('keeps the checks when the user goes back to the form and returns', () => {
  const { flow } = setup();

  flow.next();
  checkEverything(flow);
  flow.back();
  flow.next();

  assert.equal(isAllChecked(flow.getState().checks), true);
});

test('re-agreement shows every error in the modal instead of a form', async () => {
  const { flow, calls } = setup({
    showAllErrors: true,
    fallbackErrorMessage: '약관 동의를 처리하지 못했어요. 다시 시도해 주세요.',
    submit: async () => {
      throw { code: 'USER4041', message: '없는 회원', status: 404 };
    },
  });

  flow.toggleAll();
  await flow.submit();

  assert.equal(calls.formErrors.length, 0);
  assert.equal(flow.getState().isSubmitting, false);
  // 서버가 준 문구가 있으면 그대로 보여 준다.
  assert.equal(flow.getState().error, '없는 회원');
});

test('re-agreement falls back to its own message, not the signup one', async () => {
  const { flow } = setup({
    showAllErrors: true,
    fallbackErrorMessage: '약관 동의를 처리하지 못했어요. 다시 시도해 주세요.',
    submit: async () => {
      throw { code: 'NETWORK_ERROR', message: 'Network Error' };
    },
  });

  flow.toggleAll();
  await flow.submit();

  assert.equal(
    flow.getState().error,
    '약관 동의를 처리하지 못했어요. 다시 시도해 주세요.'
  );
});

test('re-agreement TERMS4091 clears the checks and refetches without resending', async () => {
  const { flow, calls } = setup({
    showAllErrors: true,
    submit: async (agreements) => {
      calls.submit.push(agreements);
      throw { code: 'TERMS4091', message: 'changed', status: 409 };
    },
  });

  flow.toggleAll();
  await flow.submit();

  assert.equal(isAllChecked(flow.getState().checks), false);
  assert.equal(flow.getState().error, TERMS_VERSION_CHANGED_MESSAGE);
  assert.equal(calls.refetch, 1);
  assert.equal(calls.submit.length, 1);
});

test('reset returns a reopened modal to its first state', async () => {
  const { flow } = setup({ showAllErrors: true });

  flow.toggleAll();
  await flow.submit();
  assert.equal(flow.getState().isSubmitting, true);

  flow.reset();

  assert.equal(flow.getState().isSubmitting, false);
  assert.equal(isAllChecked(flow.getState().checks), false);
  assert.equal(flow.getState().error, '');
});
