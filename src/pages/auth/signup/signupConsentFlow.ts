import { normalizeApiError } from '../../../apis/common/apiError.ts';
import type {
  TermsAgreementRequest,
  TermsResponse,
} from '../../../types/terms.type.ts';
import { buildTermsAgreements } from '../../../utils/termsAgreements.ts';
import {
  TERMS_UNAVAILABLE_CODE,
  TERMS_VERSION_CHANGED_CODE,
  getTermsErrorMessage,
} from '../../../utils/termsErrorMessage.ts';

// React를 import하지 않는다. 가입 폼 → 약관 동의 화면 사이의 상태와 제출 흐름을
// Node 테스트 러너에서 그대로 검증한다. 화면은 이 객체를 훅으로 감싸 쓴다.

export type ConsentStep = 'form' | 'consent';

export interface ConsentChecks {
  /** "(필수) 만 12세 이상입니다." 프론트에서만 확인하고 서버로는 보내지 않는다. */
  readonly age: boolean;
  readonly service: boolean;
  readonly privacy: boolean;
}

export interface ConsentState {
  readonly step: ConsentStep;
  readonly checks: ConsentChecks;
  readonly isSubmitting: boolean;
  /** 약관 화면에 보여 줄 오류. 폼에 보여 줄 오류는 reportFormError로 넘긴다. */
  readonly error: string;
}

export interface SignupConsentFlowDeps {
  /** 지금 가진 약관 응답. 다시 받는 중이면 낡은 버전일 수 있어 가입을 막는다. */
  readonly getTerms: () => {
    readonly terms: readonly TermsResponse[] | undefined;
    readonly isFetching: boolean;
  };
  readonly refetchTerms: () => Promise<unknown>;
  /** 가입 API를 부른다. 실패하면 throw한다. */
  readonly submit: (agreements: TermsAgreementRequest[]) => Promise<void>;
  /** 약관과 무관한 가입 오류. 폼 단계로 돌아가 기존 방식대로 보여 준다. */
  readonly reportFormError: (error: unknown) => void;
  /**
   * 폼과 약관 사이를 직접 오갈 때(다음, 뒤로, 폼 오류로 돌아가기) 알린다. 화면이 이
   * 단계를 히스토리 항목으로 만든다. 주소가 바뀌어 단계가 맞춰질 때(setStep)는 부르지 않는다.
   */
  readonly onStepChange?: (step: ConsentStep) => void;
  /**
   * 모든 오류를 약관 화면에 보여 준다. 되돌아갈 폼이 없는 기존 회원 재동의 모달이 쓴다.
   * 기본값(false)에서는 약관·네트워크 오류만 약관 화면에 보이고 나머지는 reportFormError로 간다.
   */
  readonly showAllErrors?: boolean;
  /** 약관 코드가 아닌 오류에 쓸 기본 문구. 기본은 회원가입 실패 문구다. */
  readonly fallbackErrorMessage?: string;
}

export interface SignupConsentFlow {
  readonly getState: () => ConsentState;
  readonly subscribe: (listener: () => void) => () => void;
  /** 폼의 "다음". 약관 화면으로 넘기기만 하고 가입 API는 부르지 않는다. */
  readonly next: () => void;
  readonly back: () => void;
  readonly toggleAll: () => void;
  readonly toggle: (key: keyof ConsentChecks) => void;
  /** 약관 화면의 "여기도 시작하기". 가입 API를 한 번만 부른다. */
  readonly submit: () => Promise<void>;
  /** 처음 상태로 되돌린다. 닫혔다가 다시 열리는 화면(재동의 모달)이 이전 체크와 제출 상태를 남기지 않게 한다. */
  readonly reset: () => void;
  /** 주소(히스토리)가 정한 단계를 맞춘다. onStepChange는 부르지 않는다. */
  readonly setStep: (step: ConsentStep) => void;
  /** 화면이 다시 그려질 때 최신 약관 응답과 폼 값을 쓰도록 의존성을 바꾼다. */
  readonly updateDeps: (next: SignupConsentFlowDeps) => void;
}

export const DEFAULT_SIGNUP_ERROR_MESSAGE =
  '회원가입에 실패했습니다. 다시 시도해 주세요.';

const UNCHECKED: ConsentChecks = { age: false, service: false, privacy: false };

// 약관 화면에 보여 줄 오류: 약관 코드와 네트워크 오류. 나머지(이미 가입된 이메일,
// 이메일 인증 만료 등)는 원래 폼에 보이던 오류라 폼으로 돌려보낸다.
const NETWORK_ERROR_CODES = new Set([
  'NETWORK_ERROR',
  'ECONNABORTED',
  'ETIMEDOUT',
  'ERR_CANCELED',
]);

export function isConsentScreenError(error: unknown): boolean {
  const { code } = normalizeApiError(error);

  return code.startsWith('TERMS') || NETWORK_ERROR_CODES.has(code);
}

export function isAllChecked(checks: ConsentChecks): boolean {
  return checks.age && checks.service && checks.privacy;
}

export function createSignupConsentFlow(
  initialDeps: SignupConsentFlowDeps
): SignupConsentFlow {
  let deps = initialDeps;
  const initialState: ConsentState = {
    step: 'form',
    checks: UNCHECKED,
    isSubmitting: false,
    error: '',
  };
  let state: ConsentState = initialState;
  const listeners = new Set<() => void>();

  const setState = (patch: Partial<ConsentState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };

  const submit = async () => {
    // 더블 클릭·Enter 연타로 가입이 두 번 나가지 않게 한다. 성공하면 화면이
    // 이동하므로 isSubmitting을 되돌리지 않는다.
    if (state.isSubmitting) return;

    const { terms, isFetching } = deps.getTerms();
    const agreements = isFetching ? null : buildTermsAgreements(terms);

    if (!agreements || !isAllChecked(state.checks)) return;

    const fallbackMessage =
      deps.fallbackErrorMessage ?? DEFAULT_SIGNUP_ERROR_MESSAGE;

    setState({ isSubmitting: true, error: '' });

    try {
      await deps.submit(agreements);
    } catch (error) {
      const { code } = normalizeApiError(error);

      if (code === TERMS_VERSION_CHANGED_CODE) {
        // 최신 버전은 응답에 없다. 버전을 바꿔 다시 보내지 않고, 체크를 모두
        // 지운 채 약관을 다시 받아 사용자가 다시 동의하게 한다.
        setState({
          isSubmitting: false,
          checks: UNCHECKED,
          error: getTermsErrorMessage(error, fallbackMessage),
        });
        await deps.refetchTerms().catch(() => undefined);
        return;
      }

      if (deps.showAllErrors || isConsentScreenError(error)) {
        setState({
          isSubmitting: false,
          error: getTermsErrorMessage(error, fallbackMessage),
        });
        // 서버에 약관이 아직 없다는 응답이면 조회도 실패 상태가 되게 다시 받는다.
        if (code === TERMS_UNAVAILABLE_CODE) {
          await deps.refetchTerms().catch(() => undefined);
        }
        return;
      }

      deps.reportFormError(error);
      setState({ isSubmitting: false, step: 'form', error: '' });
      deps.onStepChange?.('form');
    }
  };

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    next: () => {
      setState({ step: 'consent', error: '' });
      deps.onStepChange?.('consent');
    },
    back: () => {
      if (state.isSubmitting) return;

      setState({ step: 'form', error: '' });
      deps.onStepChange?.('form');
    },
    reset: () => {
      state = initialState;
      listeners.forEach((listener) => listener());
    },
    setStep: (step) => {
      if (state.step !== step) setState({ step });
    },
    toggleAll: () =>
      setState({
        checks: isAllChecked(state.checks)
          ? UNCHECKED
          : { age: true, service: true, privacy: true },
        error: '',
      }),
    toggle: (key) =>
      setState({
        checks: { ...state.checks, [key]: !state.checks[key] },
        error: '',
      }),
    submit,
    updateDeps: (next) => {
      deps = next;
    },
  };
}
