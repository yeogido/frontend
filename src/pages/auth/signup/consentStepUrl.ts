import type { ConsentStep } from './signupConsentFlow.ts';

// React Router를 import하지 않는다. 약관 단계를 히스토리 항목(?step=consent)으로 만드는
// 규칙을 Node 테스트 러너에서 그대로 검증한다.

export const CONSENT_STEP_PARAM = 'step';
export const CONSENT_STEP_VALUE = 'consent';

/** 쿼리에 약관 단계 표시를 더한다. 다른 쿼리는 그대로 둔다. */
export function withConsentStep(search: string): string {
  const params = new URLSearchParams(search);

  params.set(CONSENT_STEP_PARAM, CONSENT_STEP_VALUE);

  return `?${params.toString()}`;
}

/** 쿼리에서 약관 단계 표시를 뺀다. 다른 쿼리가 없으면 빈 문자열이다. */
export function withoutConsentStep(search: string): string {
  const params = new URLSearchParams(search);

  params.delete(CONSENT_STEP_PARAM);

  const rest = params.toString();

  return rest ? `?${rest}` : '';
}

/**
 * 주소로 보여 줄 단계를 정한다. 약관 단계는 폼에서 "다음"으로 들어온 히스토리 항목에서만
 * 보인다. 이 화면이 마운트될 때 이미 약관 표시가 붙어 있던 항목(주소 직접 입력, 새로고침)은
 * 폼 값이 없으므로 폼으로 본다. 마운트 뒤에 쌓인 항목(앞으로 가기 포함)은 키가 달라 약관이다.
 */
export function resolveConsentStep({
  search,
  locationKey,
  mountKey,
}: {
  readonly search: string;
  readonly locationKey: string;
  readonly mountKey: string;
}): ConsentStep {
  const isConsent =
    new URLSearchParams(search).get(CONSENT_STEP_PARAM) === CONSENT_STEP_VALUE;

  return isConsent && locationKey !== mountKey ? 'consent' : 'form';
}

/** 마운트된 항목에 약관 표시가 붙어 있어 폼으로 되돌려야 하는지. */
export function isStaleConsentEntry({
  search,
  locationKey,
  mountKey,
}: {
  readonly search: string;
  readonly locationKey: string;
  readonly mountKey: string;
}): boolean {
  return (
    new URLSearchParams(search).get(CONSENT_STEP_PARAM) ===
      CONSENT_STEP_VALUE && locationKey === mountKey
  );
}
