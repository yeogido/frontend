import assert from 'node:assert/strict';
import test from 'node:test';

import { createReagreementDismissFlow } from '../src/utils/termsReagreementDismiss.ts';

function setup(logout?: () => Promise<void>) {
  const calls = { logout: 0 };
  const flow = createReagreementDismissFlow({
    logout:
      logout ??
      (async () => {
        calls.logout += 1;
      }),
  });

  return { flow, calls };
}

test('closing (X, ESC, backdrop) only opens the confirm and never logs out', () => {
  const { flow, calls } = setup();

  flow.requestDismiss();

  assert.equal(flow.getState().isConfirmOpen, true);
  assert.equal(calls.logout, 0);
});

test('cancel returns to the re-agreement modal without logging out', () => {
  const { flow, calls } = setup();

  flow.requestDismiss();
  flow.cancel();

  assert.equal(flow.getState().isConfirmOpen, false);
  assert.equal(calls.logout, 0);

  // 다시 닫으려 하면 확인창이 다시 뜬다.
  flow.requestDismiss();
  assert.equal(flow.getState().isConfirmOpen, true);
});

test('confirm logs out exactly once', async () => {
  const { flow, calls } = setup();

  flow.requestDismiss();
  const first = flow.confirm();
  const second = flow.confirm();
  await Promise.all([first, second]);

  assert.equal(calls.logout, 1);
});

test('confirm without the confirm dialog open does nothing', async () => {
  const { flow, calls } = setup();

  await flow.confirm();

  assert.equal(calls.logout, 0);
});

test('the confirm dialog stays blocked while logging out, then resets', async () => {
  let release: () => void = () => undefined;
  const { flow } = setup(
    () =>
      new Promise<void>((resolve) => {
        release = resolve;
      })
  );

  flow.requestDismiss();
  const pending = flow.confirm();
  assert.equal(flow.getState().isLoggingOut, true);

  // 로그아웃 중에는 취소도 새 닫기 요청도 상태를 바꾸지 않는다.
  flow.cancel();
  flow.requestDismiss();
  assert.equal(flow.getState().isConfirmOpen, true);

  release();
  await pending;
  assert.deepEqual(flow.getState(), {
    isConfirmOpen: false,
    isLoggingOut: false,
  });
});
