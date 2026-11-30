// 배럴(apis/common)이 아니라 apiError를 직접 가져온다. 배럴은 apiClient까지
// 끌어와 import.meta.env에 의존하는데, Node 테스트 러너에서는 그게 없다.
import {
  getApiErrorMessage,
  normalizeApiError,
} from '../apis/common/apiError.ts';

/** 필수 약관 미동의, agreed=false, 종류 중복, 버전 누락. */
export const TERMS_REQUIRED_CODE = 'TERMS4001';
/** 동의하는 사이 약관 버전이 바뀐 경우. 응답에 최신 버전이 없어 GET /terms를 다시 받아야 한다. */
export const TERMS_VERSION_CHANGED_CODE = 'TERMS4091';
/** 서버에 약관이 아직 준비되지 않은 경우(503). */
export const TERMS_UNAVAILABLE_CODE = 'TERMS5031';

export const TERMS_REQUIRED_MESSAGE = '필수 약관에 모두 동의해 주세요.';
export const TERMS_VERSION_CHANGED_MESSAGE =
  '약관이 변경됐어요. 바뀐 약관을 다시 확인하고 동의해 주세요.';
export const TERMS_UNAVAILABLE_MESSAGE =
  '약관을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';
export const TERMS_DEFAULT_ERROR_MESSAGE =
  '약관 동의를 처리하지 못했어요. 다시 시도해 주세요.';

// 서버 문구는 프론트가 다음 행동을 안내하기엔 불충분해(미등록·버전 변경의 후속
// 동작이 서로 다르다) 이 세 코드는 고정 문구를 쓴다. 나머지는 서버 문구를 따른다.
const MESSAGE_BY_CODE: Record<string, string> = {
  [TERMS_REQUIRED_CODE]: TERMS_REQUIRED_MESSAGE,
  [TERMS_VERSION_CHANGED_CODE]: TERMS_VERSION_CHANGED_MESSAGE,
  [TERMS_UNAVAILABLE_CODE]: TERMS_UNAVAILABLE_MESSAGE,
};

export function getTermsErrorMessage(
  error: unknown,
  fallbackMessage: string = TERMS_DEFAULT_ERROR_MESSAGE
): string {
  const { code } = normalizeApiError(error);

  return MESSAGE_BY_CODE[code] ?? getApiErrorMessage(error, fallbackMessage);
}

export function isTermsErrorCode(error: unknown, code: string): boolean {
  return normalizeApiError(error).code === code;
}
