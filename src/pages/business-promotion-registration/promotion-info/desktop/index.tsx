import type { BusinessInfoResponse } from '../../../../types/business.type';
import DesktopStepLayout from '../../components/DesktopStepLayout';
import {
  usePromotionInfoForm,
  type UsePromotionInfoFormParams,
} from '../usePromotionInfoForm';
import BusinessHoursDesktopField from './BusinessHoursDesktopField';

// Figma 1440 데스크톱 시안(7193:17879 / 7193:45352) 기준 리터럴 px
const DESCRIPTION_MAX_LENGTH = 255;
const FIELD_CLASS = 'flex flex-col gap-[20px]';
const LABEL_CLASS = 'text-[20px] leading-[24px] font-semibold text-black';
const INPUT_CLASS =
  'border-gray-2 placeholder:text-gray-4 focus:border-main-5 h-[59px] w-full rounded-[12px] border bg-white px-[20px] text-[16px] font-medium outline-none';

interface PromotionInfoDesktopViewProps extends UsePromotionInfoFormParams {
  readonly business: Pick<
    BusinessInfoResponse,
    'businessName' | 'businessAddress'
  >;
  readonly onBack: () => void;
}

/**
 * 홍보글 기본 정보 — 데스크톱 뷰. 영업 시간은 시안대로 한 줄을 선택한 요일 전체에
 * 적용하고, 요일별로 시간이 다른 기존 글만 요일별 줄로 보여 준다
 * (BusinessHoursDesktopField).
 */
function PromotionInfoDesktopView({
  business,
  onBack,
  ...formParams
}: PromotionInfoDesktopViewProps) {
  const {
    register,
    control,
    submitForm,
    shortDescription,
    dayTimeErrorMessageByDay,
    snsAccountErrorMessage,
    isReady,
    isSubmitting,
  } = usePromotionInfoForm(formParams);
  return (
    <DesktopStepLayout
      title="홍보글 정보를 입력해주세요"
      description="사업장의 기본 정보를 입력해주세요"
      onBack={onBack}
    >
      <form onSubmit={submitForm} className="mt-[60px] flex flex-col">
        <div className="flex flex-col gap-[40px]">
          <div className="bg-background flex items-center gap-[24px] rounded-[12px] px-[12px] py-[16px]">
            {/* 사업장 사진은 API에 없어 빈 상자로 둔다. */}
            <div
              className="bg-gray-2 h-[76px] w-[103px] shrink-0 rounded-[8px]"
              aria-hidden="true"
            />
            <div className="flex min-w-0 flex-col gap-[8px]">
              <p className="truncate text-[20px] font-semibold text-black">
                {business.businessName}
              </p>
              <p className="text-gray-5 truncate text-[18px]">
                {business.businessAddress}
              </p>
            </div>
          </div>

          <div className={FIELD_CLASS}>
            <label
              htmlFor="promotion-short-description"
              className={LABEL_CLASS}
            >
              사업장을 소개해주세요
            </label>
            <div className="flex flex-col items-end gap-[12px]">
              <input
                {...register('shortDescription')}
                id="promotion-short-description"
                type="text"
                maxLength={DESCRIPTION_MAX_LENGTH}
                placeholder="여행자들에게 전하고 싶은 한마디를 적어보세요"
                className={INPUT_CLASS}
              />
              <span className="text-gray-4 text-[16px] leading-[19px]">
                ({shortDescription.length}/{DESCRIPTION_MAX_LENGTH})
              </span>
            </div>
          </div>

          <div className={FIELD_CLASS}>
            <h2 className={LABEL_CLASS}>영업 시간을 알려주세요</h2>

            <BusinessHoursDesktopField
              control={control}
              errorMessageByDay={dayTimeErrorMessageByDay}
            />
          </div>

          <div className={FIELD_CLASS}>
            <label htmlFor="promotion-phone-number" className={LABEL_CLASS}>
              연락 가능한 전화번호를 입력해 주세요
            </label>
            <input
              {...register('phoneNumber')}
              id="promotion-phone-number"
              type="tel"
              placeholder="010-0000-0000"
              className={INPUT_CLASS}
            />
          </div>

          <div className={FIELD_CLASS}>
            <label htmlFor="promotion-sns-account" className={LABEL_CLASS}>
              SNS 계정이 있다면 알려주세요(선택)
            </label>
            <input
              {...register('snsAccount')}
              id="promotion-sns-account"
              type="text"
              placeholder="instagram.com/아이디"
              className={INPUT_CLASS}
            />
            {snsAccountErrorMessage ? (
              <p className="text-main-5 -mt-[8px] text-[14px]" role="alert">
                {snsAccountErrorMessage}
              </p>
            ) : null}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isReady}
          className="bg-main-5 disabled:bg-gray-2 disabled:text-gray-4 mt-[60px] h-[61px] w-full rounded-[12px] text-[24px] font-semibold text-white disabled:cursor-not-allowed"
        >
          사진 추가하기
        </button>
      </form>
    </DesktopStepLayout>
  );
}

export default PromotionInfoDesktopView;
