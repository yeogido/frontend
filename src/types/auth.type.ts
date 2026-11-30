import type { TermsAgreementRequest } from './terms.type';

export interface LoginRequest {
  email: string;
  password: string;
}

// 서버 응답의 result 필드 구조 (스웨거 기준: POST /api/v1/auth/login)
// role은 USER | ADMIN | BUSINESS지만, UserProfileResponse와 같은 이유로
// 유니온으로 좁히지 않는다 (types/user.type.ts 참고).
export interface LoginResult {
  userId: number;
  role: string;
  accessToken: string;
  refreshToken: string;
  // 약관 재동의가 필요한지. 로그인(이메일/소셜/소셜 가입 완료) 응답에 포함된다.
  // 소셜 콜백 등이 이 값 없이 만드는 객체도 있어 optional이며, 쓰기 시작하는 화면에서
  // 필수로 올린다.
  termsAgreementRequired?: boolean;
}

export type SocialProvider = 'KAKAO' | 'NAVER';

// provider별로 요청 바디 형태가 다르다 (백엔드 스펙 확정).
// - NAVER: JS SDK가 response_type=token(암묵적 인증)을 지원해 프론트가
//   accessToken을 직접 받아 그대로 전달한다.
// - KAKAO: Auth.authorize(리다이렉트)로 받은 인가 코드(authorizationCode)와
//   그때 사용한 redirectUri를 그대로 전달한다. code→token 교환은 백엔드가
//   카카오 토큰 API와 통신해 수행한다 (프론트는 관여하지 않음).
export type SocialLoginRequest =
  | { provider: 'NAVER'; accessToken: string }
  | { provider: 'KAKAO'; authorizationCode: string; redirectUri: string };

// 서버 응답의 result 필드 구조 (스웨거 기준: POST /api/v1/auth/social-login)
// 기존 회원(isNewUser: false)이면 userId/role/accessToken/refreshToken이,
// 신규 회원(isNewUser: true)이면 temporaryToken/email/name이 채워진다.
export interface SocialLoginResult {
  isNewUser: boolean;
  userId: number | null;
  role: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  // 기존 회원 로그인일 때만 값이 있다(신규 회원은 약관을 가입 요청에서 받는다).
  termsAgreementRequired?: boolean | null;
  temporaryToken: string | null;
  email: string | null;
  name: string | null;
}

export type SocialGender = 'MALE' | 'FEMALE' | 'NONE';

export interface SocialSignupCompleteRequest {
  temporaryToken: string;
  name: string;
  gender: SocialGender;
  birthYear: string;
  regionId: number;
  // 서버는 필수로 요구한다(type/version/agreed 전부). 가입 화면이 아직 약관을 받지
  // 않아 optional로 두고, 동의 UI를 붙이는 변경에서 필수로 올린다.
  agreements?: TermsAgreementRequest[];
}

// 이메일 회원가입 전용 gender. 소셜 로그인 프로필 완성 폼(SocialGender)과
// 달리 '선택 안 함'(NONE)을 허용한다 (스웨거 기준: POST /api/v1/auth/signup).
export type SignupGender = 'MALE' | 'FEMALE' | 'NONE';

export interface CheckEmailResult {
  isAvailable: boolean;
}

// result 필드에 의미 있는 데이터가 없고, 발송 성공 여부는 isSuccess로만
// 판단한다 (스웨거 기준: POST /api/v1/auth/email/send-code).
export type SendEmailCodeResult = string;

// 서버 응답의 result 필드 구조 (스웨거 기준: POST /api/v1/auth/email/verify-code)
// emailVerificationToken은 UUID, Redis에 10분 TTL로 저장된다.
export interface VerifyEmailCodeResult {
  emailVerificationToken: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  nickname: string;
  gender: SignupGender;
  birthYear: string;
  regionId: number;
  emailVerificationToken: string;
  // 서버는 필수로 요구한다(type/version/agreed 전부). 위 소셜 가입 요청과 같은 이유로
  // optional이다.
  agreements?: TermsAgreementRequest[];
}

// 서버 응답의 result 필드 구조 (스웨거 기준: POST /api/v1/auth/signup)
export interface SignupResult {
  userId: number;
}

// 서버 응답의 result 필드 구조 (스웨거 기준: POST /api/v1/auth/password/verify-code)
// resetToken은 UUID이며, 다음 단계(비밀번호 재설정) 요청에 그대로 실어 보낸다.
export interface VerifyPasswordResetCodeResult {
  resetToken: string;
}

export interface ResetPasswordRequest {
  resetToken: string;
  newPassword: string;
}
