import type {
  TermsAgreementRequest,
  TermsResponse,
  TermsType,
} from '../types/terms.type.ts';

/** 가입 요청에 한 번씩 싣는 필수 약관. */
export const REQUIRED_TERMS_TYPES: readonly TermsType[] = [
  'SERVICE',
  'PRIVACY',
];

/**
 * GET /terms 응답으로 가입 요청의 agreements를 만든다. type과 version은 서버가
 * 준 값을 그대로 쓰고(하드코딩 금지), 둘 다 agreed=true로 보낸다.
 *
 * SERVICE나 PRIVACY가 없거나 같은 type이 둘 이상이거나 version이 비어 있으면
 * 서버가 TERMS4001로 거절하므로, 요청을 만들지 않고 null을 돌려준다.
 */
export function buildTermsAgreements(
  terms: readonly Pick<TermsResponse, 'type' | 'version'>[] | undefined
): TermsAgreementRequest[] | null {
  if (!terms) return null;

  const agreements: TermsAgreementRequest[] = [];

  for (const type of REQUIRED_TERMS_TYPES) {
    const matches = terms.filter((item) => item.type === type);
    const [match] = matches;

    if (matches.length !== 1 || !match.version) return null;

    agreements.push({ type, version: match.version, agreed: true });
  }

  return agreements;
}
