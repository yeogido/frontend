import { useId, useRef, useState } from 'react';
import { IoImage, IoTrashOutline } from 'react-icons/io5';

import { MIN_TOUCH_TARGET } from '../../../../constants/layout';
import { useGlobalScale } from '../../../../hooks/useGlobalScale';
import {
  COVER_PHOTO_ACCEPT,
  isSupportedCoverPhoto,
  UNSUPPORTED_COVER_PHOTO_MESSAGE,
} from '../coverPhotoFile';
import {
  COVER_PHOTO_MAX_ZOOM,
  COVER_PHOTO_MIN_ZOOM,
  DEFAULT_COVER_PHOTO_CROP,
  type CoverPhotoCrop,
} from '../../../../utils/coverPhotoCrop';
import AdjustableCoverPhoto from './AdjustableCoverPhoto';

// Figma 390 디자인 기준 리터럴 px
const SECTION_MARGIN_TOP = 35;
const TITLE_SIZE = 16;
const PHOTO_MARGIN_TOP = 12;
const PHOTO_RADIUS = 12;
const ACTION_RIGHT = 12;
const ACTION_BOTTOM = 12;
const ACTION_GAP = 8;
const ACTION_RADIUS = 8;
const REPLACE_PADDING_X = 12;
const REPLACE_PADDING_Y = 8;
const REPLACE_TEXT_SIZE = 12;
const ICON_CIRCLE_SIZE = 51;
const ICON_SIZE = 27;
const TITLE_TEXT_MARGIN_TOP = 20;
const TITLE_TEXT_SIZE = 14;
const SUBTEXT_MARGIN_TOP = 12;
const SUBTEXT_SIZE = 12;
const ERROR_MARGIN_TOP = 8;
const ERROR_TEXT_SIZE = 12;
const FRAME_ASPECT = 342 / 213;
const ADJUST_BAR_PADDING = 12;
const ADJUST_HINT_TEXT_SIZE = 12;

interface RepresentativePhotoSectionProps {
  /**
   * file은 새로 고른 실제 File일 때만 있다. 수정 화면에서 기존 사진을
   * "미리보기만" 보여줄 때는 file 없이 previewUrl(원본 URL)만 온다 —
   * 그래도 미리보기/교체/삭제는 그대로 동작한다.
   */
  photo: { file: File | null; previewUrl: string } | null;
  onPhotoChange: (file: File | null) => void;
  /** 대표 사진 조정 값. 새로 고른 사진(file이 있을 때)만 조정할 수 있다. */
  crop?: CoverPhotoCrop;
  /** 없으면 조정 버튼을 보이지 않는다. */
  onCropChange?: (crop: CoverPhotoCrop) => void;
}

function RepresentativePhotoSection({
  photo,
  onPhotoChange,
  crop,
  onCropChange,
}: RepresentativePhotoSectionProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const scale = useGlobalScale();
  // 조정 중인 사진의 주소. 사진을 바꾸면 자동으로 조정 모드가 풀린다.
  const [adjustingUrl, setAdjustingUrl] = useState<string | null>(null);
  const canAdjust = Boolean(photo?.file && onCropChange);
  const isAdjusting = canAdjust && adjustingUrl === photo?.previewUrl;
  const currentCrop = crop ?? DEFAULT_COVER_PHOTO_CROP;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    if (file && !isSupportedCoverPhoto(file)) {
      setErrorMessage(UNSUPPORTED_COVER_PHOTO_MESSAGE);
      event.target.value = '';
      return;
    }

    setErrorMessage('');
    onPhotoChange(file);
    event.target.value = '';
  };

  const handleDelete = () => {
    if (inputRef.current) inputRef.current.value = '';
    setErrorMessage('');
    onPhotoChange(null);
  };

  return (
    <section
      style={{ marginTop: SECTION_MARGIN_TOP * scale }}
      aria-labelledby="photo-title"
    >
      <h2
        id="photo-title"
        className="font-semibold"
        style={{ fontSize: TITLE_SIZE * scale }}
      >
        대표 사진 등록
      </h2>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={COVER_PHOTO_ACCEPT}
        onChange={handleFileChange}
        className="sr-only"
      />

      <div
        className="relative aspect-[342/213] overflow-hidden"
        style={{
          marginTop: PHOTO_MARGIN_TOP * scale,
          borderRadius: PHOTO_RADIUS * scale,
        }}
      >
        {photo ? (
          <>
            <AdjustableCoverPhoto
              src={photo.previewUrl}
              alt="등록한 대표 사진 미리보기"
              frameAspect={FRAME_ASPECT}
              crop={crop}
              isAdjusting={isAdjusting}
              onCropChange={onCropChange}
            />
            {isAdjusting ? (
              <>
                <p
                  className="bg-pure-white/90 pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full font-medium whitespace-nowrap"
                  style={{
                    top: ADJUST_BAR_PADDING * scale,
                    paddingInline: REPLACE_PADDING_X * scale,
                    paddingBlock: 6 * scale,
                    fontSize: ADJUST_HINT_TEXT_SIZE * scale,
                  }}
                >
                  끌어서 위치를 옮기고, 막대로 크기를 조정해 주세요
                </p>
                <div
                  className="bg-pure-white/90 absolute flex items-center"
                  style={{
                    left: ACTION_RIGHT * scale,
                    right: ACTION_RIGHT * scale,
                    bottom: ACTION_BOTTOM * scale,
                    gap: ACTION_GAP * scale,
                    paddingLeft: ADJUST_BAR_PADDING * scale,
                    borderRadius: ACTION_RADIUS * scale,
                  }}
                >
                  <input
                    type="range"
                    aria-label="대표 사진 확대"
                    min={COVER_PHOTO_MIN_ZOOM}
                    max={COVER_PHOTO_MAX_ZOOM}
                    step={0.01}
                    value={currentCrop.zoom}
                    onChange={(event) =>
                      onCropChange?.({
                        ...currentCrop,
                        zoom: Number(event.target.value),
                      })
                    }
                    className="accent-main-5 min-w-0 flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => setAdjustingUrl(null)}
                    className="text-main-5 shrink-0 font-semibold"
                    style={{
                      minHeight: MIN_TOUCH_TARGET,
                      paddingInline: REPLACE_PADDING_X * scale,
                      fontSize: REPLACE_TEXT_SIZE * scale,
                    }}
                  >
                    완료
                  </button>
                </div>
              </>
            ) : (
              <div
                className="absolute flex"
                style={{
                  right: ACTION_RIGHT * scale,
                  bottom: ACTION_BOTTOM * scale,
                  gap: ACTION_GAP * scale,
                }}
              >
                {canAdjust ? (
                  <button
                    type="button"
                    onClick={() => setAdjustingUrl(photo.previewUrl)}
                    className="bg-pure-white/90 inline-flex items-center justify-center font-semibold"
                    style={{
                      paddingLeft: REPLACE_PADDING_X * scale,
                      paddingRight: REPLACE_PADDING_X * scale,
                      minHeight: MIN_TOUCH_TARGET,
                      fontSize: REPLACE_TEXT_SIZE * scale,
                      borderRadius: ACTION_RADIUS * scale,
                    }}
                  >
                    사진 조정
                  </button>
                ) : null}
                <label
                  htmlFor={inputId}
                  className="bg-pure-white/90 inline-flex cursor-pointer items-center justify-center font-semibold"
                  style={{
                    paddingLeft: REPLACE_PADDING_X * scale,
                    paddingRight: REPLACE_PADDING_X * scale,
                    paddingTop: REPLACE_PADDING_Y * scale,
                    paddingBottom: REPLACE_PADDING_Y * scale,
                    minHeight: MIN_TOUCH_TARGET,
                    minWidth: MIN_TOUCH_TARGET,
                    fontSize: REPLACE_TEXT_SIZE * scale,
                    borderRadius: ACTION_RADIUS * scale,
                  }}
                >
                  사진 교체
                </label>
                <button
                  type="button"
                  onClick={handleDelete}
                  aria-label="대표 사진 삭제"
                  className="bg-pure-white/90 flex items-center justify-center"
                  style={{
                    width: MIN_TOUCH_TARGET,
                    height: MIN_TOUCH_TARGET,
                    borderRadius: ACTION_RADIUS * scale,
                  }}
                >
                  <IoTrashOutline aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        ) : (
          <label
            htmlFor={inputId}
            className="border-main-5 bg-main-1 flex size-full cursor-pointer flex-col items-center justify-center border border-dashed text-center"
            style={{ borderRadius: PHOTO_RADIUS * scale }}
          >
            <span
              className="bg-main-3 flex items-center justify-center rounded-full"
              style={{
                width: ICON_CIRCLE_SIZE * scale,
                height: ICON_CIRCLE_SIZE * scale,
              }}
            >
              <IoImage
                aria-hidden="true"
                className="text-main-5"
                style={{ fontSize: ICON_SIZE * scale }}
              />
            </span>
            <strong
              className="font-semibold"
              style={{
                marginTop: TITLE_TEXT_MARGIN_TOP * scale,
                fontSize: TITLE_TEXT_SIZE * scale,
              }}
            >
              사진을 추가해 주세요.
            </strong>
            <span
              style={{
                marginTop: SUBTEXT_MARGIN_TOP * scale,
                fontSize: SUBTEXT_SIZE * scale,
              }}
            >
              여기를 탭해서 업로드 할 수 있어요.
            </span>
          </label>
        )}
      </div>

      {errorMessage ? (
        <p
          className="text-main-5"
          style={{
            marginTop: ERROR_MARGIN_TOP * scale,
            fontSize: ERROR_TEXT_SIZE * scale,
          }}
          aria-live="polite"
        >
          {errorMessage}
        </p>
      ) : null}
    </section>
  );
}

export default RepresentativePhotoSection;
