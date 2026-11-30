import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { getApiErrorMessage } from '../../../../apis/common';
import {
  createCultureContent,
  updateCultureContent,
} from '../../../../apis/contents.api';
import {
  createPresignedUrl,
  uploadFileToPresignedUrl,
} from '../../../../apis/files.api';
import { fetchHashtags } from '../../../../apis/hashtags';
import { ResponsivePageShell } from '../../../../components/layout/ResponsivePageShell';
import { DesktopPageShell } from '../../../../components/layout/desktop';
import { useToast } from '../../../../components/toast';
import { tagDefinitionMap } from '../../../../constants/tags';
import { MIN_TOUCH_TARGET } from '../../../../constants/layout';
import { useGlobalScale } from '../../../../hooks/useGlobalScale';
import { useAdminEventRegistrationStore } from '../../../../store/adminEventRegistration.store';
import type { ContentCreateRequest } from '../../../../types/content.type';
import type { TagId } from '../../../../types/tag.type';
import type { CoverPhotoCrop } from '../../../../utils/coverPhotoCrop';
import { buildFestivalDetailPath } from '../../../../utils/routes';

import BackButton from '../../../local-recommendation/components/BackButton';
import RepresentativePhotoSection from '../../../local-recommendation/tag-selection/components/RepresentativePhotoSection';
import KeywordSelectionSection from '../../../local-recommendation/tag-selection/components/KeywordSelectionSection';
import { toggleTag } from '../../../local-recommendation/tag-selection/utils';
import { mapTagIdsToHashtagIds } from '../../../local-recommendation/tag-selection/hashtagMapping';
import CategorySelectionSection from './components/CategorySelectionSection';
import {
  eventCategoryOptions,
  toContentCategory,
  type EventCategoryId,
} from '../types';
import RepresentativePhotoDesktopSection from '../../../local-recommendation/tag-selection/desktop/RepresentativePhotoDesktopSection';
import KeywordSelectionDesktopSection from '../../../local-recommendation/tag-selection/desktop/KeywordSelectionDesktopSection';
import { cropCoverPhotoFile } from '../../../../utils/cropCoverPhotoFile';

// Figma 390 디자인 기준 리터럴 px
const PAGE_PADDING_TOP = 48;
const TITLE_SIZE = 28;
const DESCRIPTION_MARGIN_TOP = 12;
const DESCRIPTION_SIZE = 14;
const BUTTON_MARGIN_TOP = 32;
const BUTTON_HEIGHT = 53;
const BUTTON_TEXT_SIZE = 14;
const BUTTON_RADIUS = 12;
const SUBMIT_ERROR_MARGIN_TOP = 8;
const SUBMIT_ERROR_FONT_SIZE = 12;

const REGISTER_ERROR_MESSAGE = '행사 등록에 실패했습니다. 다시 시도해 주세요.';
const UPDATE_ERROR_MESSAGE = '행사 수정에 실패했습니다. 다시 시도해 주세요.';

function AdminEventPhotoTagPage({ desktop = false }: { desktop?: boolean }) {
  const navigate = useNavigate();
  const scale = useGlobalScale();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const place = useAdminEventRegistrationStore((state) => state.place);
  const placeSource = useAdminEventRegistrationStore(
    (state) => state.placeSource
  );
  const originalPlaceKey = useAdminEventRegistrationStore(
    (state) => state.originalPlaceKey
  );
  const basicInfo = useAdminEventRegistrationStore((state) => state.basicInfo);
  const editingContentId = useAdminEventRegistrationStore(
    (state) => state.editingContentId
  );
  // photo는 URL.createObjectURL로 만든 blob URL을 들고 있어 store가 유일한 소유자여야 한다.
  // (로컬 사본을 따로 두면 어느 쪽이 언제 revoke할지 애매해져 store가 아직 참조 중인 URL을
  // 컴포넌트가 먼저 해제해버리는 문제가 생긴다.) 그래서 변경 즉시 store에 반영한다.
  const photo = useAdminEventRegistrationStore((state) => state.photo);
  const setPhotoInStore = useAdminEventRegistrationStore(
    (state) => state.setPhoto
  );
  const existingThumbnailKey = useAdminEventRegistrationStore(
    (state) => state.existingThumbnailKey
  );
  const setExistingThumbnailKey = useAdminEventRegistrationStore(
    (state) => state.setExistingThumbnailKey
  );
  const savedKeywordTagIds = useAdminEventRegistrationStore(
    (state) => state.keywordTagIds
  );
  const setKeywordTagIdsInStore = useAdminEventRegistrationStore(
    (state) => state.setKeywordTagIds
  );
  const savedCategory = useAdminEventRegistrationStore(
    (state) => state.category
  );
  const setCategoryInStore = useAdminEventRegistrationStore(
    (state) => state.setCategory
  );

  const [selectedTagIds, setSelectedTagIds] = useState<Set<TagId>>(
    () => new Set(savedKeywordTagIds)
  );
  const [limitMessage, setLimitMessage] = useState('');
  const [category, setCategory] = useState<EventCategoryId | null>(
    savedCategory
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const updateContentMutation = useMutation({
    mutationFn: (payload: ContentCreateRequest) =>
      updateCultureContent(editingContentId as number, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cultureContents'] });
      void queryClient.invalidateQueries({ queryKey: ['contents', 'ongoing'] });
      void queryClient.invalidateQueries({
        queryKey: ['cultureContent', editingContentId],
      });
    },
  });

  useEffect(() => {
    if (!place) {
      // /admin은 모바일 화면이라 PC에서는 행사 목록으로 보낸다.
      navigate(desktop ? '/festival' : '/admin', { replace: true });
    }
  }, [place, navigate, desktop]);

  if (!place) return null;

  const handlePhotoChange = (file: File | null) => {
    // 사진을 지우면(교체 아님) 기존 key 재사용 폴백도 같이 지워서, "사진
    // 없음"이 진짜로 다시 골라야 하는 상태가 되게 한다.
    if (!file) {
      setExistingThumbnailKey(null);
    }
    setPhotoInStore(
      file ? { file, previewUrl: URL.createObjectURL(file) } : null
    );
  };

  // 조정 값만 바꾸므로 미리보기 주소는 그대로다(store가 해제하지 않는다).
  const handlePhotoCropChange = (crop: CoverPhotoCrop) => {
    if (photo) setPhotoInStore({ ...photo, crop });
  };

  const handleTagToggle = (tagId: TagId) => {
    const result = toggleTag(selectedTagIds, tagId);
    setSelectedTagIds(result.selectedTagIds);
    setKeywordTagIdsInStore(Array.from(result.selectedTagIds));
    setLimitMessage(
      result.limitReached ? '키워드는 최대 5개까지 선택할 수 있어요.' : ''
    );
  };

  const handleCategorySelect = (nextCategory: EventCategoryId) => {
    setCategory(nextCategory);
    setCategoryInStore(nextCategory);
  };

  const isReady =
    (Boolean(photo?.file) || Boolean(existingThumbnailKey)) &&
    selectedTagIds.size > 0 &&
    category !== null;

  const handleSubmit = async () => {
    if (!isReady || !category || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      // 새로 고른 경우에만 업로드한다. 수정 중 사진을 안 바꿨으면 필드
      // 자체를 아예 안 보낸다(undefined) — "생략하면 기존 이미지 유지"라
      // 그래야 원본이 남는다. deriveImageKeyFromUrl로 기존 key를 재구성해
      // 다시 보내던 방식은 관광공사 동기화 콘텐츠처럼 썸네일이 우리 S3가
      // 아니라 외부 URL(tong.visitkorea.or.kr 등)일 때 실제로는 존재하지
      // 않는 key를 만들어 보내게 되어, 서버가 그 key를 못 찾아 수정 자체가
      // 실패하는 원인이었다.
      const thumbnailImageKey = photo?.file
        ? await (async () => {
            // 조정한 영역만 잘라서 올린다(조정 안 했으면 원본 그대로).
            const file = await cropCoverPhotoFile(
              photo.file as File,
              photo.crop
            );
            const { uploadUrl, objectKey } = await createPresignedUrl({
              fileName: file.name,
              contentType: file.type,
            });
            await uploadFileToPresignedUrl(uploadUrl, file, file.type);
            return objectKey;
          })()
        : editingContentId
          ? undefined
          : (existingThumbnailKey ?? undefined);

      const hashtags = await fetchHashtags();
      const hashtagIds = mapTagIdsToHashtagIds(
        Array.from(selectedTagIds),
        hashtags,
        (tagId) => tagDefinitionMap[tagId]?.label
      );

      // 수정 중 place-selection에서 다른 장소를 고르지 않았으면(원래 상세
      // 조회로 채워둔 장소 그대로) place 필드 자체를 아예 안 보낸다 —
      // "생략하면 기존 장소를 유지합니다"라 그래야 한다. 관광공사 동기화로
      // 이미 존재하는 장소를 그대로 다시 보내면(officialLinks/
      // thumbnailImageKey와 같은 이유로) 서버가 수정 자체를 500으로
      // 실패시키는 문제가 있었다.
      const isPlaceUnchanged =
        Boolean(editingContentId) &&
        originalPlaceKey === `${placeSource}:${place.externalPlaceId}`;

      const payload: ContentCreateRequest = {
        place: isPlaceUnchanged
          ? undefined
          : {
              externalPlaceId: place.externalPlaceId,
              source: placeSource,
              name: place.title,
              roadAddress: place.roadAddress,
              lotAddress: place.lotAddress,
              latitude: place.latitude,
              longitude: place.longitude,
            },
        title: basicInfo.placeName,
        description: basicInfo.placeIntro,
        category: toContentCategory(category),
        startDate: basicInfo.startDate,
        endDate: basicInfo.endDate,
        contactPhone: basicInfo.phone,
        // basic-info 화면이 기존 링크(인스타그램 등 포함)를 전부 보여주고
        // 편집하게 하므로, 여기서는 그 결과를 그대로 보낸다 — basic-info의
        // handleSubmit이 이미 빈 URL은 걸러냈다.
        officialLinks: basicInfo.officialLinks,
        thumbnailImageKey,
        hashtagIds,
      };

      const result = editingContentId
        ? await updateContentMutation.mutateAsync(payload)
        : await createCultureContent(payload);

      if (editingContentId) {
        showToast('행사를 수정했어요.');
      }

      // 여기서 스토어를 reset하면 place가 비워지면서 이 페이지의 가드(useEffect)가
      // /admin으로 되돌려버리는 것과 경쟁 상태가 생긴다. 다음 등록을 시작할 때
      // FAB(admin/index.tsx)가 이미 reset을 호출하므로 여기서는 이동만 한다.
      navigate(buildFestivalDetailPath(result.contentId), {
        state: { fromAdminEventRegistrationFlow: true },
      });
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(
          error,
          editingContentId ? UPDATE_ERROR_MESSAGE : REGISTER_ERROR_MESSAGE
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (desktop) {
    return (
      <DesktopPageShell>
        <div className="flex flex-col gap-[60px]">
          <div className="flex flex-col gap-[24px]">
            <header className="flex flex-col gap-[6px]">
              <h1 className="text-[32px] leading-[38px] font-semibold">
                사진과 키워드를 추가해 주세요
              </h1>
              <p className="text-gray-5 text-[20px] leading-[1.5] font-medium">
                행사를 더 매력적으로 소개할 수 있어요!
              </p>
            </header>
            <RepresentativePhotoDesktopSection
              photo={photo}
              onPhotoChange={handlePhotoChange}
              crop={photo?.crop}
              onCropChange={handlePhotoCropChange}
            />
            <KeywordSelectionDesktopSection
              selectedTagIds={selectedTagIds}
              limitMessage={limitMessage}
              onToggle={handleTagToggle}
            />
            <section
              aria-labelledby="event-category-title"
              className="flex flex-col gap-[12px]"
            >
              <h2
                id="event-category-title"
                className="text-[20px] leading-[24px] font-semibold"
              >
                카테고리 등록
              </h2>
              <div className="flex flex-wrap gap-[16px]">
                {eventCategoryOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={category === option.id}
                    onClick={() => handleCategorySelect(option.id)}
                    className={`h-[33px] rounded-full border px-[12px] text-[18px] ${category === option.id ? 'border-main-5 bg-main-2 text-main-5' : 'border-gray-3 bg-background text-gray-3'}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
          <div>
            <button
              type="button"
              disabled={!isReady || isSubmitting}
              onClick={handleSubmit}
              className="bg-main-5 disabled:bg-gray-2 disabled:text-gray-4 h-[61px] w-full rounded-[12px] text-[24px] font-semibold text-white disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? editingContentId
                  ? '수정 중...'
                  : '등록 중...'
                : editingContentId
                  ? '행사 수정하기'
                  : '행사 등록하기'}
            </button>
            {submitError && (
              <p className="text-main-5 mt-[8px]" role="alert">
                {submitError}
              </p>
            )}
          </div>
        </div>
      </DesktopPageShell>
    );
  }

  return (
    <ResponsivePageShell
      className="bg-white"
      topPadding={PAGE_PADDING_TOP}
      bottomPadding={32}
    >
      <BackButton
        onClick={() => navigate('/admin/event-registration/basic-info')}
      />
      <main className="flex-1">
        <h1
          className="leading-[1.3] font-bold"
          style={{ fontSize: TITLE_SIZE * scale }}
        >
          사진과 키워드를
          <br />
          추가해 주세요
        </h1>
        <p
          className="text-gray-5"
          style={{
            marginTop: DESCRIPTION_MARGIN_TOP * scale,
            fontSize: DESCRIPTION_SIZE * scale,
          }}
        >
          행사를 더 매력적으로 소개할 수 있어요!
        </p>

        <RepresentativePhotoSection
          photo={photo}
          onPhotoChange={handlePhotoChange}
          crop={photo?.crop}
          onCropChange={handlePhotoCropChange}
        />
        <KeywordSelectionSection
          selectedTagIds={selectedTagIds}
          limitMessage={limitMessage}
          onToggle={handleTagToggle}
        />
        <CategorySelectionSection
          selectedCategory={category}
          onSelect={handleCategorySelect}
        />
      </main>

      <button
        type="button"
        disabled={!isReady || isSubmitting}
        onClick={handleSubmit}
        className="bg-main-5 text-pure-white disabled:bg-gray-2 disabled:text-gray-4 w-full shrink-0 font-semibold"
        style={{
          marginTop: BUTTON_MARGIN_TOP * scale,
          height: Math.max(MIN_TOUCH_TARGET, BUTTON_HEIGHT * scale),
          fontSize: BUTTON_TEXT_SIZE * scale,
          borderRadius: BUTTON_RADIUS * scale,
        }}
      >
        {isSubmitting
          ? editingContentId
            ? '수정 중...'
            : '등록 중...'
          : editingContentId
            ? '행사 수정하기'
            : '행사 등록하기'}
      </button>

      {submitError ? (
        <p
          className="text-main-5"
          style={{
            marginTop: SUBMIT_ERROR_MARGIN_TOP * scale,
            fontSize: SUBMIT_ERROR_FONT_SIZE * scale,
          }}
          role="alert"
        >
          {submitError}
        </p>
      ) : null}
    </ResponsivePageShell>
  );
}

export default AdminEventPhotoTagPage;
