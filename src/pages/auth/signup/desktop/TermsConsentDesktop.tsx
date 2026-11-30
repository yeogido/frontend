import { IoChevronBack } from 'react-icons/io5';

import AuthDesktopLayout from '../../../../components/auth/desktop/AuthDesktopLayout';
import {
  AUTH_SUBMIT_BUTTON_CLASS,
  AUTH_TITLE_CLASS,
} from '../../../../components/auth/desktop/authDesktopStyles';
import TermsConsentChecklist from '../components/TermsConsentChecklist';
import type { SignupConsent } from '../hooks/useSignupConsent';

interface TermsConsentDesktopProps {
  readonly consent: SignupConsent;
}

/** 회원가입 약관 동의(데스크톱) — Figma 7469:53122(미동의)·7494:53270(전체 동의). */
function TermsConsentDesktop({ consent }: TermsConsentDesktopProps) {
  return (
    <AuthDesktopLayout>
      <div className="flex flex-col gap-[32px]">
        <div className="flex flex-col gap-[16px]">
          {/* 시안에 없는 뒤로 가기. 폼 입력값을 그대로 두고 폼 단계로 돌아간다. */}
          <button
            type="button"
            aria-label="뒤로가기"
            onClick={consent.back}
            className="text-gray-5 -ml-[4px] flex size-[32px] cursor-pointer items-center justify-center"
          >
            <IoChevronBack aria-hidden="true" size={24} />
          </button>

          <h1 className={`${AUTH_TITLE_CLASS} leading-[1.2]`}>
            서비스 이용 약관에
            <br />
            동의해주세요
          </h1>
        </div>

        <div>
          <TermsConsentChecklist consent={consent} scale={1} tintCheckedCard />
        </div>

        <button
          type="button"
          onClick={consent.submit}
          disabled={!consent.canSubmit}
          className={AUTH_SUBMIT_BUTTON_CLASS}
        >
          {consent.isSubmitting ? '가입 처리 중...' : '여기도 시작하기'}
        </button>
      </div>
    </AuthDesktopLayout>
  );
}

export default TermsConsentDesktop;
