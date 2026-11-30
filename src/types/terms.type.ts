// 필수 약관 API(GET /terms, GET·PUT /users/me/terms) 타입.
// 날짜(effectiveAt, agreedAt)는 KST 기준이고 시간대 표시가 없는 ISO-8601 문자열이며
// 소수 초가 붙을 수 있다. Date로 바꾸면 브라우저 시간대에 따라 어긋나므로 string으로 다룬다.

export type TermsType = 'SERVICE' | 'PRIVACY';

export interface TermsResponse {
  id: number;
  type: TermsType;
  version: string;
  title: string;
  /** 평문이다(\n 줄바꿈, HTML 아님). */
  content: string;
  required: boolean;
  effectiveAt: string;
}

/** 가입·동의 요청에 싣는 한 약관의 동의 여부. 세 필드 모두 필수다. */
export interface TermsAgreementRequest {
  type: TermsType;
  version: string;
  agreed: boolean;
}

export interface MyTermsAgreement {
  type: TermsType;
  version: string;
  agreed: boolean;
  /** 아직 동의하지 않았으면 null이다. */
  agreedAt: string | null;
}

// GET·PUT /users/me/terms가 같은 모양으로 응답한다.
export interface MyTermsResponse {
  termsAgreementRequired: boolean;
  agreements: MyTermsAgreement[];
}

export interface UpdateMyTermsRequest {
  agreements: TermsAgreementRequest[];
}
