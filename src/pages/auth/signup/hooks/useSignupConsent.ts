import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useTerms } from '../../../../hooks/useTerms';
import type {
  TermsAgreementRequest,
  TermsResponse,
} from '../../../../types/terms.type';
import { buildTermsAgreements } from '../../../../utils/termsAgreements';
import {
  TERMS_UNAVAILABLE_MESSAGE,
  getTermsErrorMessage,
} from '../../../../utils/termsErrorMessage';
import {
  isStaleConsentEntry,
  resolveConsentStep,
  withConsentStep,
  withoutConsentStep,
} from '../consentStepUrl';
import {
  createSignupConsentFlow,
  isAllChecked,
  type ConsentChecks,
  type ConsentStep,
} from '../signupConsentFlow';

interface UseSignupConsentParams {
  /** 가입 API를 부른다. 실패하면 throw한다. */
  readonly submit: (agreements: TermsAgreementRequest[]) => Promise<void>;
  /** 약관과 무관한 가입 오류를 폼에 보여 준다. */
  readonly reportFormError: (error: unknown) => void;
}

export interface SignupConsent {
  readonly step: ConsentStep;
  readonly checks: ConsentChecks;
  readonly isSubmitting: boolean;
  readonly error: string;
  readonly termsStatus: 'loading' | 'ready' | 'error';
  readonly termsErrorMessage: string;
  readonly privacyTerms: TermsResponse | undefined;
  readonly canSubmit: boolean;
  readonly next: () => void;
  readonly back: () => void;
  readonly toggleAll: () => void;
  readonly toggle: (key: keyof ConsentChecks) => void;
  readonly submit: () => void;
  readonly retryTerms: () => void;
}

/**
 * 가입 폼과 약관 동의 화면을 잇는 상태. 폼 훅 안에서 불러 폼 입력값은 그대로 두고
 * 화면만 바꾼다. 약관은 폼을 시작할 때 미리 받아 두고, 실패는 약관 화면에서만 보여 준다.
 */
export function useSignupConsent({
  submit,
  reportFormError,
}: UseSignupConsentParams): SignupConsent {
  const termsQuery = useTerms();
  const location = useLocation();
  const navigate = useNavigate();
  // 약관 단계는 ?step=consent 히스토리 항목이다. 같은 라우트 안에서 쿼리만 바뀌므로
  // 컴포넌트가 다시 마운트되지 않아 폼 값과 이메일 인증 상태가 남는다.
  const [mountKey] = useState(location.key);
  const urlStep = resolveConsentStep({
    search: location.search,
    locationKey: location.key,
    mountKey,
  });
  const isStaleEntry = isStaleConsentEntry({
    search: location.search,
    locationKey: location.key,
    mountKey,
  });
  // 약관 응답과 폼 값은 렌더마다 바뀌므로, 만들어 둔 흐름이 항상 최신 값을 쓰게 갱신한다.
  const deps = {
    getTerms: () => ({
      terms: termsQuery.data,
      isFetching: termsQuery.isFetching,
    }),
    refetchTerms: () => termsQuery.refetch(),
    submit,
    reportFormError,
    onStepChange: (step: ConsentStep) => {
      if (step === 'consent') {
        // 소셜 가입은 temporaryToken을 location.state로 받으므로 새 항목에도 넘긴다.
        navigate(
          {
            pathname: location.pathname,
            search: withConsentStep(location.search),
            hash: location.hash,
          },
          { state: location.state }
        );
      } else if (urlStep === 'consent') {
        // 약관 항목을 쌓아 둔 채 폼으로 돌아간다. 브라우저 뒤로 가기와 같다.
        navigate(-1);
      }
    },
  };
  const [flow] = useState(() => createSignupConsentFlow(deps));

  useEffect(() => {
    flow.updateDeps(deps);
  });

  // 주소로 정해진 단계를 흐름 상태에 맞춘다(브라우저 뒤로·앞으로 가기).
  useEffect(() => {
    flow.setStep(urlStep);
  }, [flow, urlStep]);

  // 주소 직접 입력이나 새로고침으로 약관 항목에 들어오면 폼 값이 없으므로, 그 항목을
  // 폼 주소로 바꿔 치운다.
  useEffect(() => {
    if (!isStaleEntry) return;

    navigate(
      {
        pathname: location.pathname,
        search: withoutConsentStep(location.search),
        hash: location.hash,
      },
      { replace: true, state: location.state }
    );
  }, [isStaleEntry, location, navigate]);
  const state = useSyncExternalStore(flow.subscribe, flow.getState);

  const terms = termsQuery.data;
  const hasAgreements = buildTermsAgreements(terms) !== null;
  // 다시 받는 중에는 낡은 버전으로 가입하지 않도록 로딩으로 본다.
  const termsStatus = termsQuery.isFetching
    ? 'loading'
    : termsQuery.isError || !hasAgreements
      ? 'error'
      : 'ready';
  const termsErrorMessage = termsQuery.isError
    ? getTermsErrorMessage(termsQuery.error, TERMS_UNAVAILABLE_MESSAGE)
    : TERMS_UNAVAILABLE_MESSAGE;

  return {
    step: urlStep,
    checks: state.checks,
    isSubmitting: state.isSubmitting,
    error: state.error,
    termsStatus,
    termsErrorMessage,
    privacyTerms: terms?.find((item) => item.type === 'PRIVACY'),
    canSubmit:
      termsStatus === 'ready' &&
      isAllChecked(state.checks) &&
      !state.isSubmitting,
    next: flow.next,
    back: flow.back,
    toggleAll: flow.toggleAll,
    toggle: flow.toggle,
    submit: () => void flow.submit(),
    retryTerms: () => void termsQuery.refetch(),
  };
}
