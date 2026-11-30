import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface PrivacyTermsModalProps {
  readonly isOpen: boolean;
  readonly title: string;
  /** 서버가 준 평문 약관(\n 줄바꿈). */
  readonly content: string;
  readonly onClose: () => void;
}

/**
 * 가입 중 "개인정보 수집·이용"의 보기. 시안이 없어 제목, 스크롤되는 본문, 닫기만 둔
 * 단순 모달이다. 가입 폼은 그대로 뒤에 남는다.
 */
function PrivacyTermsModal({
  isOpen,
  title,
  content,
  onClose,
}: PrivacyTermsModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-[16px]"
      // 패널 안에서 시작한 드래그가 배경에서 끝나도 닫히지 않게 배경을 직접 누른 때만 닫는다.
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-terms-title"
        className="flex max-h-[80dvh] w-full max-w-[480px] flex-col rounded-[12px] bg-white p-[20px]"
      >
        <h2
          id="privacy-terms-title"
          className="text-[16px] font-semibold text-black"
        >
          {title}
        </h2>

        <div className="mt-[16px] min-h-0 flex-1 overflow-y-auto">
          <p className="text-gray-5 text-[13px] leading-[1.6] break-words whitespace-pre-wrap">
            {content}
          </p>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="bg-main-5 mt-[16px] h-[48px] w-full cursor-pointer rounded-[12px] text-[15px] font-semibold text-white"
        >
          닫기
        </button>
      </div>
    </div>,
    document.body
  );
}

export default PrivacyTermsModal;
