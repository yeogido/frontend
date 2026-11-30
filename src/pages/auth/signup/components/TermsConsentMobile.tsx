import { BackButton } from '../../../../components/auth';
import { useGlobalScale } from '../../../../hooks/useGlobalScale';
import type { SignupConsent } from '../hooks/useSignupConsent';
import TermsConsentChecklist from './TermsConsentChecklist';

// Figma 390 약관 동의(7525:48871·7525:48949) 기준 리터럴 px
const PAGE_PADDING_X = 24;
const PAGE_PADDING_TOP = 12;
const PAGE_PADDING_BOTTOM = 40;
const TITLE_FONT_SIZE = 28;
const TITLE_LINE_HEIGHT = 38;
const LIST_MARGIN_TOP = 26;
const SUBMIT_MARGIN_TOP = 32;
const SUBMIT_HEIGHT = 53;
const SUBMIT_RADIUS = 12;
const SUBMIT_FONT_SIZE = 15;

interface TermsConsentMobileProps {
  readonly consent: SignupConsent;
}

/** 회원가입 약관 동의(모바일). 폼 단계에서 "다음"을 누르면 보인다. */
function TermsConsentMobile({ consent }: TermsConsentMobileProps) {
  const scale = useGlobalScale();
  const s = (value: number) => value * scale;

  return (
    <main className="min-h-dvh bg-white">
      <section
        className="mx-auto flex min-h-dvh w-full max-w-[500px] flex-col"
        style={{
          paddingLeft: s(PAGE_PADDING_X),
          paddingRight: s(PAGE_PADDING_X),
          paddingTop: s(PAGE_PADDING_TOP),
          paddingBottom: s(PAGE_PADDING_BOTTOM),
        }}
      >
        <BackButton onClick={consent.back} />

        <h1
          className="font-bold text-black"
          style={{
            fontSize: s(TITLE_FONT_SIZE),
            lineHeight: `${s(TITLE_LINE_HEIGHT)}px`,
          }}
        >
          서비스 이용 약관에
          <br />
          동의해주세요
        </h1>

        <div style={{ marginTop: s(LIST_MARGIN_TOP) }}>
          <TermsConsentChecklist consent={consent} scale={scale} />
        </div>

        <div className="mt-auto" style={{ paddingTop: s(SUBMIT_MARGIN_TOP) }}>
          <button
            type="button"
            onClick={consent.submit}
            disabled={!consent.canSubmit}
            className="enabled:bg-main-5 disabled:bg-gray-2 disabled:text-gray-3 w-full cursor-pointer font-bold enabled:text-white disabled:cursor-not-allowed"
            style={{
              height: s(SUBMIT_HEIGHT),
              borderRadius: s(SUBMIT_RADIUS),
              fontSize: s(SUBMIT_FONT_SIZE),
            }}
          >
            {consent.isSubmitting ? '가입 처리 중...' : '여기도 시작하기'}
          </button>
        </div>
      </section>
    </main>
  );
}

export default TermsConsentMobile;
