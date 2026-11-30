// 기존 회원 재동의 모달을 언제 띄우고 약관을 언제 받을지의 규칙. React를 import하지 않아
// Node 테스트 러너에서 그대로 검증한다.

// 로그인 전 화면과 약관 페이지에서는 띄우지 않는다. /terms는 모달의 "보기"가 새 탭으로
// 여는 곳이라, 거기서 모달이 가리면 약관을 읽을 수 없다.
const EXCLUDED_PATH_PREFIXES = [
  '/login',
  '/signup',
  '/forgot-password',
  '/auth',
  '/terms',
];

export function isReagreementExcludedPath(pathname: string): boolean {
  return EXCLUDED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/** 로그인 응답의 힌트 또는 GET /users/me/terms 중 하나라도 재동의가 필요하다고 하면 필요하다. */
export function isReagreementRequired({
  hint,
  myTermsRequired,
}: {
  readonly hint: boolean;
  readonly myTermsRequired: boolean | undefined;
}): boolean {
  return hint || myTermsRequired === true;
}

/** GET /terms는 재동의가 필요하다고 판단된 로그인 회원에게만 부른다. */
export function shouldFetchReagreementTerms({
  isAuthenticated,
  pathname,
  required,
}: {
  readonly isAuthenticated: boolean;
  readonly pathname: string;
  readonly required: boolean;
}): boolean {
  return isAuthenticated && required && !isReagreementExcludedPath(pathname);
}

/**
 * 모달을 띄울지. 약관을 받지 못했거나 SERVICE·PRIVACY가 갖춰지지 않았으면 띄우지 않는다
 * (fail-open: 약관 조회 실패가 사용자를 막지 않는다).
 */
export function shouldShowTermsReagreement(params: {
  readonly isAuthenticated: boolean;
  readonly pathname: string;
  readonly required: boolean;
  readonly hasAgreements: boolean;
}): boolean {
  return shouldFetchReagreementTerms(params) && params.hasAgreements;
}

/**
 * 로그인 응답의 힌트를 지워도 되는지. 힌트가 만들어진 뒤에 받은 조회 결과가 "필요 없음"이라고
 * 할 때만 지운다. 그 전에 캐시된 값(이전 로그인 때의 동의 상태)으로는 지우지 않는다.
 */
export function shouldClearTermsHint({
  hint,
  hintUpdatedAt,
  myTermsRequired,
  myTermsUpdatedAt,
  isFetching,
}: {
  readonly hint: boolean;
  readonly hintUpdatedAt: number;
  readonly myTermsRequired: boolean | undefined;
  readonly myTermsUpdatedAt: number;
  readonly isFetching: boolean;
}): boolean {
  return (
    hint &&
    !isFetching &&
    myTermsRequired === false &&
    myTermsUpdatedAt > hintUpdatedAt
  );
}
