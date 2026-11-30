import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';

import {
  createSignupConsentFlow,
  isAllChecked,
  type ConsentChecks,
} from '../pages/auth/signup/signupConsentFlow';
import { useAuthStore } from '../store/auth.store';
import { useTermsConsentStore } from '../store/termsConsent.store';
import { buildTermsAgreements } from '../utils/termsAgreements';
import {
  getTermsConsentView,
  type TermsStatus,
} from '../utils/termsConsentView';
import { TERMS_DEFAULT_ERROR_MESSAGE } from '../utils/termsErrorMessage';
import {
  isReagreementRequired,
  shouldClearTermsHint,
  shouldFetchReagreementTerms,
  shouldShowTermsReagreement,
  isReagreementExcludedPath,
} from '../utils/termsReagreement';
import { createReagreementDismissFlow } from '../utils/termsReagreementDismiss';
import { useLogout } from './useLogout';
import { useAgreeToTerms, useMyTerms, useTerms } from './useTerms';
import type { TermsResponse } from '../types/terms.type';

export interface TermsReagreement {
  readonly isOpen: boolean;
  readonly checks: ConsentChecks;
  readonly isSubmitting: boolean;
  readonly error: string;
  readonly termsStatus: TermsStatus;
  readonly termsErrorMessage: string;
  readonly privacyTerms: TermsResponse | undefined;
  readonly canSubmit: boolean;
  readonly isConfirmOpen: boolean;
  readonly isLoggingOut: boolean;
  readonly toggleAll: () => void;
  readonly toggle: (key: keyof ConsentChecks) => void;
  readonly submit: () => void;
  readonly retryTerms: () => void;
  /** X, ESC, 배경 클릭. */
  readonly requestDismiss: () => void;
  readonly cancelLogout: () => void;
  readonly confirmLogout: () => void;
}

/**
 * 기존 회원 재동의 모달의 상태. 로그인한 회원 중 재동의가 필요하다고 판단된 경우(로그인
 * 응답의 힌트 또는 GET /users/me/terms)에만 약관(GET /terms)을 받고, 약관을 못 받으면
 * 모달을 띄우지 않아 사용자를 막지 않는다.
 */
export function useTermsReagreement(): TermsReagreement {
  const { pathname } = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hint = useTermsConsentStore((state) => state.termsAgreementRequired);
  const hintUpdatedAt = useTermsConsentStore((state) => state.updatedAt);
  const setHint = useTermsConsentStore(
    (state) => state.setTermsAgreementRequired
  );
  const logout = useLogout();

  const myTermsQuery = useMyTerms(
    isAuthenticated && !isReagreementExcludedPath(pathname)
  );
  const myTermsRequired = myTermsQuery.data?.termsAgreementRequired;
  const required = isReagreementRequired({ hint, myTermsRequired });
  const termsQuery = useTerms(
    shouldFetchReagreementTerms({ isAuthenticated, pathname, required })
  );
  const agree = useAgreeToTerms();

  // 조회 결과가 "필요 없음"이면 로그인 응답의 힌트도 지운다.
  useEffect(() => {
    if (
      shouldClearTermsHint({
        hint,
        hintUpdatedAt,
        myTermsRequired,
        myTermsUpdatedAt: myTermsQuery.dataUpdatedAt,
        isFetching: myTermsQuery.isFetching,
      })
    ) {
      setHint(false);
    }
  }, [
    hint,
    hintUpdatedAt,
    myTermsRequired,
    myTermsQuery.dataUpdatedAt,
    myTermsQuery.isFetching,
    setHint,
  ]);

  const deps = {
    getTerms: () => ({
      terms: termsQuery.data,
      isFetching: termsQuery.isFetching,
    }),
    refetchTerms: () => termsQuery.refetch(),
    submit: async (
      agreements: Parameters<typeof agree.mutateAsync>[0]['agreements']
    ) => {
      await agree.mutateAsync({ agreements });
      // 성공하면 my-terms 캐시가 갱신된다(useAgreeToTerms). 힌트도 바로 지워 모달을 닫는다.
      setHint(false);
    },
    // 되돌아갈 폼이 없어 모든 오류를 모달 안에 보여 준다.
    reportFormError: () => undefined,
    showAllErrors: true,
    fallbackErrorMessage: TERMS_DEFAULT_ERROR_MESSAGE,
  };
  const [flow] = useState(() => createSignupConsentFlow(deps));
  const [dismiss] = useState(() => createReagreementDismissFlow({ logout }));

  useEffect(() => {
    flow.updateDeps(deps);
    dismiss.updateDeps({ logout });
  });

  const state = useSyncExternalStore(flow.subscribe, flow.getState);
  const dismissState = useSyncExternalStore(
    dismiss.subscribe,
    dismiss.getState
  );

  const view = getTermsConsentView({
    terms: termsQuery.data,
    isFetching: termsQuery.isFetching,
    isError: termsQuery.isError,
    error: termsQuery.error,
  });
  const hasAgreements = buildTermsAgreements(termsQuery.data) !== null;
  const isOpen = shouldShowTermsReagreement({
    isAuthenticated,
    pathname,
    required,
    hasAgreements,
  });

  // 닫히면(동의 성공 등) 체크와 제출 상태를 비워, 다음에 다시 열려도 처음 상태로 보인다.
  useEffect(() => {
    if (!isOpen) flow.reset();
  }, [flow, isOpen]);

  return {
    isOpen,
    checks: state.checks,
    isSubmitting: state.isSubmitting,
    error: state.error,
    termsStatus: view.termsStatus,
    termsErrorMessage: view.termsErrorMessage,
    privacyTerms: view.privacyTerms,
    canSubmit:
      view.termsStatus === 'ready' &&
      isAllChecked(state.checks) &&
      !state.isSubmitting,
    isConfirmOpen: dismissState.isConfirmOpen,
    isLoggingOut: dismissState.isLoggingOut,
    toggleAll: flow.toggleAll,
    toggle: flow.toggle,
    submit: () => void flow.submit(),
    retryTerms: () => void termsQuery.refetch(),
    requestDismiss: dismiss.requestDismiss,
    cancelLogout: dismiss.cancel,
    confirmLogout: () => void dismiss.confirm(),
  };
}
