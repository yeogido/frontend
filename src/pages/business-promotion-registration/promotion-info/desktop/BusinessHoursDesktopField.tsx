import { useRef, useState } from 'react';
import { useController, type Control } from 'react-hook-form';
import { MdCheck } from 'react-icons/md';

import { useGlobalScale } from '../../../../hooks/useGlobalScale';
import { isAllDayBusinessHour } from '../../../../utils/promotionBusinessHours';
import {
  applyAllDay,
  applyDayTimeChange,
  applyDaysChange,
  applySharedTime,
  getSharedEntry,
  getSharedErrorMessage,
  isAllDayForSelectedDays,
  lockHoursEditorMode,
  type HoursEditorMode,
} from '../businessHoursEditor';
import TimeRange from '../components/TimeRange';
import { dayOfWeekOptions } from '../constants/options';
import type {
  DayOfWeek,
  DayTimeEntry,
  PromotionInfoFormValues,
} from '../schema';

// Figma 1440 데스크톱 시안(7193:17879 / 7193:45352) 기준 리터럴 px
const SUB_LABEL_CLASS = 'text-gray-5 text-[16px] leading-[19px]';
// TimeRange 안쪽 치수(14px 라벨, 8px 간격)는 ScaleContext(데스크톱 1.25)로 곱해진다.
const TIME_LABEL_FONT_SIZE = 14;
const TIME_LABEL_MARGIN_BOTTOM = 8;

interface BusinessHoursDesktopFieldProps {
  readonly control: Control<PromotionInfoFormValues>;
  readonly errorMessageByDay: Partial<Record<DayOfWeek, string>>;
}

/** 고를 시간이 없는 상태(요일 미선택·24시간)에 보여주는 비활성 시간 줄. */
function DisabledTimeRow() {
  const scale = useGlobalScale();
  const box =
    'border-gray-2 bg-background text-gray-3 flex h-[59px] flex-1 items-center rounded-[12px] border px-[20px] text-[16px] font-medium';

  return (
    <fieldset aria-hidden="true">
      <legend
        className="text-gray-5 font-medium"
        style={{
          marginBottom: TIME_LABEL_MARGIN_BOTTOM * scale,
          fontSize: TIME_LABEL_FONT_SIZE * scale,
        }}
      >
        시간
      </legend>
      <div className="flex items-center gap-[20px]">
        <span className={box}>선택</span>
        <span className="bg-gray-3 h-px w-[24px] shrink-0" />
        <span className={box}>선택</span>
      </div>
    </fieldset>
  );
}

/**
 * 영업 시간 입력(데스크톱). 시안대로 요일 카드 아래 시간 선택 한 줄과 "24시간" 체크를
 * 두고 선택한 요일 전체에 같은 시간을 쓴다. 폼 상태는 요일별(dayTimes) 그대로다.
 * 선택한 요일의 시간이 서로 다르면(요일마다 다르게 만든 글을 수정할 때) 한 줄이
 * 다른 요일의 시간을 덮어쓰지 않도록 요일별 줄을 보여 준다. 모바일(BusinessHoursField)과
 * 같은 판단 함수(businessHoursEditor)를 쓰고 치수만 데스크톱 시안을 따른다.
 */
function BusinessHoursDesktopField({
  control,
  errorMessageByDay,
}: BusinessHoursDesktopFieldProps) {
  const { field: daysField } = useController({ control, name: 'openDays' });
  const { field: timesField } = useController({ control, name: 'dayTimes' });
  // 24시간을 잘못 눌러도 끄면 입력해 둔 시간이 돌아오게 보관한다.
  const beforeAllDayRef = useRef<DayTimeEntry>({});

  const openDays = daysField.value;
  const dayTimes = timesField.value;
  const hasDays = openDays.length > 0;

  // 모드는 선택한 요일이 처음 생기는 시점(수정 모드는 기존 값이 들어온 시점)에 한 번만
  // 정하고, 편집 도중 값이 같아져도 바꾸지 않는다.
  const [lockedMode, setLockedMode] = useState<HoursEditorMode | undefined>(
    () => lockHoursEditorMode(undefined, openDays, dayTimes)
  );
  const nextLockedMode = lockHoursEditorMode(lockedMode, openDays, dayTimes);

  if (nextLockedMode !== lockedMode) setLockedMode(nextLockedMode);

  // 아직 정해지지 않았으면(요일이 없는 새 입력) 한 줄이다.
  const mode: HoursEditorMode = nextLockedMode ?? 'single';

  const handleDaysChange = (nextDays: DayOfWeek[]) => {
    timesField.onChange(applyDaysChange(mode, openDays, nextDays, dayTimes));
    daysField.onChange(nextDays);
  };

  const orderedDays = dayOfWeekOptions.filter((option) =>
    openDays.includes(option.value)
  );

  const daySelector = (
    <fieldset>
      <legend className={`${SUB_LABEL_CLASS} mb-[6px]`}>요일</legend>
      <div className="grid grid-cols-7 gap-[12px]">
        {dayOfWeekOptions.map((option) => {
          const day: DayOfWeek = option.value;
          const selected = openDays.includes(day);

          return (
            <button
              key={day}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                handleDaysChange(
                  selected
                    ? openDays.filter((value) => value !== day)
                    : [...openDays, day]
                )
              }
              className={`aspect-square rounded-[20px] border text-[18px] font-medium ${
                selected
                  ? 'border-main-5 bg-main-2 text-main-5'
                  : 'border-gray-2 text-gray-5 bg-white'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  if (mode === 'perDay') {
    return (
      <>
        {daySelector}

        <div className="flex flex-col gap-[6px]">
          <p className={SUB_LABEL_CLASS}>시간</p>
          <div className="flex flex-col gap-[20px]">
            {orderedDays.map((option) => {
              const day: DayOfWeek = option.value;
              const entry = dayTimes[day];
              const errorMessage = errorMessageByDay[day];

              return (
                <div key={day}>
                  {isAllDayBusinessHour(entry?.openTime, entry?.closeTime) ? (
                    <p className="text-gray-5 flex items-center justify-between text-[16px] font-medium">
                      {option.label}요일 24시간 영업
                      <button
                        type="button"
                        onClick={() =>
                          timesField.onChange({ ...dayTimes, [day]: {} })
                        }
                        className="text-main-5"
                      >
                        시간 선택
                      </button>
                    </p>
                  ) : (
                    <TimeRange
                      legend={`${option.label}요일`}
                      idPrefix={`promotion-hours-${day}`}
                      startValue={entry?.openTime}
                      endValue={entry?.closeTime}
                      onStartChange={(value) =>
                        timesField.onChange(
                          applyDayTimeChange(dayTimes, day, 'openTime', value)
                        )
                      }
                      onEndChange={(value) =>
                        timesField.onChange(
                          applyDayTimeChange(dayTimes, day, 'closeTime', value)
                        )
                      }
                    />
                  )}
                  {errorMessage ? (
                    <p
                      className="text-main-5 mt-[6px] text-[14px]"
                      role="alert"
                    >
                      {errorMessage}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </>
    );
  }

  const shared = getSharedEntry(openDays, dayTimes);
  const isAllDay = isAllDayForSelectedDays(openDays, dayTimes);
  const errorMessage = getSharedErrorMessage(openDays, errorMessageByDay);

  return (
    <>
      {daySelector}

      <div className="flex flex-col gap-[6px]">
        {hasDays && !isAllDay ? (
          <TimeRange
            legend="시간"
            idPrefix="promotion-hours-shared"
            startValue={shared.openTime}
            endValue={shared.closeTime}
            onStartChange={(openTime) =>
              timesField.onChange(
                applySharedTime(openDays, dayTimes, { openTime })
              )
            }
            onEndChange={(closeTime) =>
              timesField.onChange(
                applySharedTime(openDays, dayTimes, { closeTime })
              )
            }
          />
        ) : (
          <DisabledTimeRow />
        )}
        {errorMessage && !isAllDay ? (
          <p className="text-main-5 text-[14px]" role="alert">
            {errorMessage}
          </p>
        ) : null}
      </div>

      <label
        className={`flex items-center gap-[6px] self-end text-[18px] leading-[21px] font-medium ${
          hasDays ? 'cursor-pointer' : ''
        } ${isAllDay ? 'text-main-5' : 'text-gray-4'}`}
      >
        <input
          type="checkbox"
          className="peer sr-only"
          checked={isAllDay}
          disabled={!hasDays}
          onChange={(event) => {
            const { checked } = event.target;

            if (checked) beforeAllDayRef.current = shared;
            timesField.onChange(
              applyAllDay(openDays, dayTimes, checked, beforeAllDayRef.current)
            );
          }}
        />
        <span
          aria-hidden="true"
          className={`peer-focus-visible:outline-main-5 flex size-[20px] items-center justify-center rounded-full border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${
            isAllDay
              ? 'border-main-5 bg-main-5 text-white'
              : 'border-gray-3 text-gray-3 bg-white'
          }`}
        >
          <MdCheck className="text-[16px]" />
        </span>
        24시간
      </label>
    </>
  );
}

export default BusinessHoursDesktopField;
