import type { TermsResponse } from '../types/terms.type.ts';

import { buildTermsAgreements } from './termsAgreements.ts';
import {
  TERMS_UNAVAILABLE_MESSAGE,
  getTermsErrorMessage,
} from './termsErrorMessage.ts';

export type TermsStatus = 'loading' | 'ready' | 'error';

/**
 * 약관 조회 상태를 동의 화면이 쓰는 값으로 바꾼다. 다시 받는 중에는 낡은 버전으로 동의하지
 * 않도록 로딩으로 보고, SERVICE·PRIVACY가 갖춰지지 않은 응답은 오류로 본다.
 */
export function getTermsConsentView({
  terms,
  isFetching,
  isError,
  error,
}: {
  readonly terms: readonly TermsResponse[] | undefined;
  readonly isFetching: boolean;
  readonly isError: boolean;
  readonly error: unknown;
}): {
  readonly termsStatus: TermsStatus;
  readonly termsErrorMessage: string;
  readonly privacyTerms: TermsResponse | undefined;
} {
  const hasAgreements = buildTermsAgreements(terms) !== null;
  const termsStatus: TermsStatus = isFetching
    ? 'loading'
    : isError || !hasAgreements
      ? 'error'
      : 'ready';

  return {
    termsStatus,
    termsErrorMessage: isError
      ? getTermsErrorMessage(error, TERMS_UNAVAILABLE_MESSAGE)
      : TERMS_UNAVAILABLE_MESSAGE,
    privacyTerms: terms?.find((item) => item.type === 'PRIVACY'),
  };
}
