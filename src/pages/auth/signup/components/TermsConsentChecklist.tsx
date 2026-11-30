import { useState } from 'react';
import { MdCheck } from 'react-icons/md';

import type { SignupConsent } from '../hooks/useSignupConsent';
import PrivacyTermsModal from './PrivacyTermsModal';

// Figma 약관 동의(PC 7469:53122·7494:53270, 모바일 7525:48871·7525:48949) 기준 리터럴 px.
// 모바일은 화면 배율을, 데스크톱은 1을 scale로 넘긴다.
const ALL_CARD_HEIGHT = 72;
const ALL_CARD_RADIUS = 12;
const ALL_CARD_PADDING_LEFT = 20;
const ALL_CIRCLE_SIZE = 32;
const ALL_ICON_SIZE = 24;
const ALL_LABEL_FONT_SIZE = 14;
const ALL_LABEL_GAP = 12;

const LIST_MARGIN_TOP = 24;
const LIST_GAP = 24;
const ROW_HEIGHT = 24;
const ROW_ICON_SIZE = 24;
const ROW_LABEL_FONT_SIZE = 14;
const ROW_LABEL_GAP = 12;
const VIEW_FONT_SIZE = 12;

const STATUS_MARGIN_TOP = 16;
const STATUS_FONT_SIZE = 12;
const STATUS_LINE_HEIGHT = 16;

/** 체크 목록이 쓰는 값. 가입 약관 화면과 기존 회원 재동의 모달이 함께 쓴다. */
export type TermsChecklistConsent = Pick<
  SignupConsent,
  | 'checks'
  | 'privacyTerms'
  | 'toggleAll'
  | 'toggle'
  | 'termsStatus'
  | 'termsErrorMessage'
  | 'retryTerms'
  | 'error'
>;

interface TermsConsentChecklistProps {
  readonly consent: TermsChecklistConsent;
  readonly scale: number;
  /** PC 시안은 전체 동의를 켜면 카드 배경이 회색이 된다. */
  readonly tintCheckedCard?: boolean;
  /** 개인정보 보기 모달이 열리고 닫힐 때 알린다. 열려 있는 동안 바깥 ESC·배경 처리를 막는 데 쓴다. */
  readonly onPrivacyOpenChange?: (isOpen: boolean) => void;
}

function TermsConsentChecklist({
  consent,
  scale,
  tintCheckedCard = false,
  onPrivacyOpenChange,
}: TermsConsentChecklistProps) {
  const [isPrivacyOpen, setIsPrivacyOpenState] = useState(false);
  const setIsPrivacyOpen = (isOpen: boolean) => {
    setIsPrivacyOpenState(isOpen);
    onPrivacyOpenChange?.(isOpen);
  };
  const s = (value: number) => value * scale;
  const { checks, privacyTerms } = consent;
  const isAllChecked = checks.age && checks.service && checks.privacy;
  const focusClass =
    'peer-focus-visible:outline-main-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2';
  const viewStyle = { fontSize: s(VIEW_FONT_SIZE) };
  const viewClass = 'text-gray-4 shrink-0 cursor-pointer';

  const rows = [
    { key: 'age', label: '(필수) 만 12세 이상입니다.' },
    { key: 'service', label: '(필수) 서비스 이용약관' },
    { key: 'privacy', label: '(필수) 개인정보 수집·이용' },
  ] as const;

  return (
    <>
      <label
        className={`border-gray-2 flex cursor-pointer items-center border ${
          tintCheckedCard && isAllChecked ? 'bg-background' : 'bg-white'
        }`}
        style={{
          height: s(ALL_CARD_HEIGHT),
          borderRadius: s(ALL_CARD_RADIUS),
          paddingLeft: s(ALL_CARD_PADDING_LEFT),
          gap: s(ALL_LABEL_GAP),
        }}
      >
        <input
          type="checkbox"
          className="peer sr-only"
          checked={isAllChecked}
          onChange={consent.toggleAll}
        />
        <span
          aria-hidden="true"
          className={`${focusClass} flex shrink-0 items-center justify-center rounded-full border ${
            isAllChecked
              ? 'border-main-5 bg-main-5 text-white'
              : 'border-gray-2 text-gray-4 bg-white'
          }`}
          style={{ width: s(ALL_CIRCLE_SIZE), height: s(ALL_CIRCLE_SIZE) }}
        >
          <MdCheck style={{ fontSize: s(ALL_ICON_SIZE) }} />
        </span>
        <span
          className="font-semibold text-black"
          style={{ fontSize: s(ALL_LABEL_FONT_SIZE) }}
        >
          약관 전체동의
        </span>
      </label>

      <div
        className="flex flex-col"
        style={{ marginTop: s(LIST_MARGIN_TOP), gap: s(LIST_GAP) }}
      >
        {rows.map(({ key, label }) => (
          <div
            key={key}
            className="flex items-center justify-between"
            style={{ height: s(ROW_HEIGHT) }}
          >
            <label
              className="flex cursor-pointer items-center"
              style={{ gap: s(ROW_LABEL_GAP) }}
            >
              <input
                type="checkbox"
                className="peer sr-only"
                checked={checks[key]}
                onChange={() => consent.toggle(key)}
              />
              <MdCheck
                aria-hidden="true"
                className={`${focusClass} ${
                  checks[key] ? 'text-main-5' : 'text-gray-3'
                }`}
                style={{ fontSize: s(ROW_ICON_SIZE) }}
              />
              <span
                className="text-gray-4 font-medium"
                style={{ fontSize: s(ROW_LABEL_FONT_SIZE) }}
              >
                {label}
              </span>
            </label>

            {/* 시안에는 만 12세 옆에도 "보기"가 있지만 보여 줄 내용이 정해지지 않아 두지 않는다. */}
            {key === 'service' ? (
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="서비스 이용약관 보기"
                className={viewClass}
                style={viewStyle}
              >
                보기
              </a>
            ) : null}
            {key === 'privacy' ? (
              <button
                type="button"
                aria-label="개인정보 수집·이용 보기"
                disabled={!privacyTerms}
                onClick={() => setIsPrivacyOpen(true)}
                className={`${viewClass} disabled:cursor-not-allowed disabled:opacity-40`}
                style={viewStyle}
              >
                보기
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: s(STATUS_MARGIN_TOP),
          fontSize: s(STATUS_FONT_SIZE),
          lineHeight: `${s(STATUS_LINE_HEIGHT)}px`,
        }}
      >
        {consent.termsStatus === 'loading' ? (
          <p className="text-gray-4 text-center font-medium">
            약관을 불러오는 중이에요.
          </p>
        ) : null}

        {consent.termsStatus === 'error' ? (
          <div className="flex flex-col items-center gap-[8px]">
            <p role="alert" className="text-main-5 text-center font-medium">
              {consent.termsErrorMessage}
            </p>
            <button
              type="button"
              onClick={consent.retryTerms}
              className="text-main-5 cursor-pointer font-semibold"
            >
              다시 시도
            </button>
          </div>
        ) : null}

        {consent.error ? (
          <p role="alert" className="text-main-5 text-center font-medium">
            {consent.error}
          </p>
        ) : null}
      </div>

      <PrivacyTermsModal
        isOpen={isPrivacyOpen && Boolean(privacyTerms)}
        title={privacyTerms?.title ?? ''}
        content={privacyTerms?.content ?? ''}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </>
  );
}

export default TermsConsentChecklist;
