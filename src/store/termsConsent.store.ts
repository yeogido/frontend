import { create } from 'zustand';

// 로그인(이메일/소셜/소셜 가입 완료) 응답이 알려 준 "약관 재동의 필요" 힌트. 로그인 상태가
// 아니거나 앱을 다시 열면 없으므로 저장하지 않고, 재동의 모달이 GET /users/me/terms 조회와
// 함께 판단한다. updatedAt은 이 힌트보다 오래된 조회 캐시가 힌트를 지우지 못하게 한다.
interface TermsConsentState {
  termsAgreementRequired: boolean;
  updatedAt: number;
  setTermsAgreementRequired: (required: boolean) => void;
}

export const useTermsConsentStore = create<TermsConsentState>()((set) => ({
  termsAgreementRequired: false,
  updatedAt: 0,
  setTermsAgreementRequired: (required) =>
    set({ termsAgreementRequired: required, updatedAt: Date.now() }),
}));
