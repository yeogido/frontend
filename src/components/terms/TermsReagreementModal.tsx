import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import closeRounded from '../../assets/icons/close-rounded.svg';
import { useGlobalScale } from '../../hooks/useGlobalScale';
import { useIsDesktop } from '../../hooks/useIsDesktop';
import type { TermsReagreement } from '../../hooks/useTermsReagreement';
import TermsConsentChecklist from '../../pages/auth/signup/components/TermsConsentChecklist';
import ConfirmDialog from '../common/ConfirmDialog';

// Figma 기존 회원 로그인 약관 모달(PC 7494:54678, 모바일 7525:48749) 기준 리터럴 px.
// 제목 글자 크기는 시안 스크린샷에서 어림한 값이다.
const PC = {
  padding: 36,
  paddingTop: 36,
  radius: 24,
  titleSize: 22,
  titleLineHeight: 32,
  buttonHeight: 64,
  buttonFont: 18,
  width: 621,
};
const MOBILE = {
  padding: 20,
  paddingTop: 32,
  radius: 24,
  titleSize: 20,
  titleLineHeight: 29,
  buttonHeight: 43,
  buttonFont: 15,
  width: 342,
};
const CLOSE_SIZE = 32;
const TITLE_MARGIN_BOTTOM = 24;
const BUTTON_MARGIN_TOP = 32;
const BUTTON_RADIUS = 12;

interface TermsReagreementModalProps {
  readonly reagreement: TermsReagreement;
}

/**
 * 기존 회원 재동의 모달. 동의하지 않고 닫으려는 모든 방법(X, ESC, 배경)은 로그아웃 확인창으로
 * 이어진다. 개인정보 "보기"는 가입 때 만든 모달을 그대로 쓴다.
 */
function TermsReagreementModal({ reagreement }: TermsReagreementModalProps) {
  const isDesktop = useIsDesktop();
  const viewportScale = useGlobalScale();
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const requestDismissRef = useRef(reagreement.requestDismiss);
  const spec = isDesktop ? PC : MOBILE;
  const scale = isDesktop ? 1 : viewportScale;
  const s = (value: number) => value * scale;
  // 확인창이나 개인정보 모달이 위에 떠 있는 동안에는 이 모달의 닫기 처리를 끈다.
  const isCoveredByOtherDialog = reagreement.isConfirmOpen || isPrivacyOpen;

  useEffect(() => {
    requestDismissRef.current = reagreement.requestDismiss;
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (isCoveredByOtherDialog) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestDismissRef.current();
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isCoveredByOtherDialog]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-[24px]"
        // 패널 안에서 시작한 드래그가 배경에서 끝나도 닫히지 않게 배경을 직접 누른 때만 반응한다.
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isCoveredByOtherDialog) {
            reagreement.requestDismiss();
          }
        }}
      >
        <div
          ref={panelRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-reagreement-title"
          className="w-full bg-[#f9f9f9] shadow-[0_1px_5px_rgba(0,0,0,0.07)] outline-none"
          style={{
            maxWidth: s(spec.width),
            borderRadius: s(spec.radius),
            padding: s(spec.padding),
            paddingTop: s(spec.paddingTop),
          }}
        >
          <div
            className="flex items-start justify-between"
            style={{ marginBottom: s(TITLE_MARGIN_BOTTOM), gap: s(16) }}
          >
            <h2
              id="terms-reagreement-title"
              className="font-semibold text-[#1c1c1c]"
              style={{
                fontSize: s(spec.titleSize),
                lineHeight: `${s(spec.titleLineHeight)}px`,
              }}
            >
              {isDesktop ? (
                '서비스 이용 약관에 동의해주세요'
              ) : (
                <>
                  서비스 이용 약관에
                  <br />
                  동의해주세요
                </>
              )}
            </h2>
            <button
              type="button"
              aria-label="닫기"
              onClick={reagreement.requestDismiss}
              className="flex shrink-0 cursor-pointer items-center justify-center"
              style={{ width: s(CLOSE_SIZE), height: s(CLOSE_SIZE) }}
            >
              <img
                src={closeRounded}
                alt=""
                aria-hidden="true"
                className="size-full"
              />
            </button>
          </div>

          <TermsConsentChecklist
            consent={reagreement}
            scale={scale}
            tintCheckedCard={isDesktop}
            onPrivacyOpenChange={setIsPrivacyOpen}
          />

          <button
            type="button"
            onClick={reagreement.submit}
            disabled={!reagreement.canSubmit}
            className="enabled:bg-main-5 disabled:bg-gray-2 disabled:text-gray-3 w-full cursor-pointer font-bold enabled:text-white disabled:cursor-not-allowed"
            style={{
              marginTop: s(BUTTON_MARGIN_TOP),
              height: s(spec.buttonHeight),
              borderRadius: s(BUTTON_RADIUS),
              fontSize: s(spec.buttonFont),
            }}
          >
            {reagreement.isSubmitting ? '처리 중...' : '여기도 시작하기'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={reagreement.isConfirmOpen}
        title="동의하지 않고 로그아웃할까요?"
        confirmLabel="로그아웃"
        cancelLabel="취소"
        isPending={reagreement.isLoggingOut}
        onConfirm={reagreement.confirmLogout}
        onCancel={reagreement.cancelLogout}
      />
    </>,
    document.body
  );
}

export default TermsReagreementModal;
