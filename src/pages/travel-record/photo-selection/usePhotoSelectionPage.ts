import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import { useTravelRecordVisibilityDraft } from '../../../hooks/useTravelRecordVisibilityDraft';
import type { TravelPhotoSelectionLocationState } from '../date-selection/types';
import {
  getTravelRecordDraftDateRange,
  getTravelRecordDraftRegion,
} from '../utils/draftStorage';
import { getTravelRecordEditRoute } from '../utils/editRoute';
import {
  saveTravelRecordPhotoDraft,
  TRAVEL_RECORD_PHOTO_DRAFT_ID,
  type TravelRecordPhotoDraft,
} from '../utils/travelRecordSave';
import { useDraggablePhotoOrder, useTravelRecordPhotoSelection } from './hooks';
import { createSharedPageState } from '../../../components/layout/sharedPageState';

/** 사진 선택 화면의 상태와 "폴더 꾸미기" 이동. 모바일·데스크톱이 함께 쓴다. */
function usePhotoSelectionPageState() {
  const navigate = useNavigate();
  const { travelRecordId } = useParams<{ travelRecordId: string }>();
  const location = useLocation();
  const locationState =
    location.state as TravelPhotoSelectionLocationState | null;
  const storedSelectedRegion = useMemo(() => getTravelRecordDraftRegion(), []);
  const storedSelectedDateRange = useMemo(
    () => getTravelRecordDraftDateRange(),
    []
  );
  const selectedRegion = locationState?.selectedRegion ?? storedSelectedRegion;
  const selectedDateRange =
    locationState?.selectedDateRange ?? storedSelectedDateRange;
  const regionName =
    selectedRegion?.selectionName ?? selectedRegion?.name ?? '';
  const isEditing = Boolean(travelRecordId);
  const {
    visibility,
    canSelect,
    setVisibility: selectVisibility,
  } = useTravelRecordVisibilityDraft(travelRecordId);
  const selection = useTravelRecordPhotoSelection(isEditing);
  const { hasSelectedPhotos, photos, photosRef, reorderPhotos } = selection;
  const drag = useDraggablePhotoOrder({
    photosRef,
    onReorderPhotos: reorderPhotos,
  });

  const handleDecorateFolder = async () => {
    if (!hasSelectedPhotos || !selectedRegion || !selectedDateRange) {
      return;
    }

    await saveTravelRecordPhotoDraft(
      photos.flatMap<TravelRecordPhotoDraft>((photo) => {
        if (photo.source === 'server' && photo.imageKey) {
          return [
            {
              source: 'server' as const,
              imageKey: photo.imageKey,
              imageUrl: photo.url,
            },
          ];
        }

        return photo.file ? [{ source: 'new' as const, file: photo.file }] : [];
      })
    );
    navigate(
      travelRecordId
        ? getTravelRecordEditRoute(travelRecordId, 'decorate')
        : '/travel-record/folder-decoration',
      {
        state: {
          selectedRegion,
          selectedDateRange,
          photoDraftId: TRAVEL_RECORD_PHOTO_DRAFT_ID,
        },
      }
    );
  };

  useEffect(() => {
    if (!selectedRegion) {
      navigate(
        travelRecordId
          ? getTravelRecordEditRoute(travelRecordId)
          : '/travel-record/new',
        { replace: true }
      );
      return;
    }

    if (!selectedDateRange) {
      navigate(
        travelRecordId
          ? getTravelRecordEditRoute(travelRecordId, 'date')
          : '/travel-record/date-selection',
        { replace: true }
      );
    }
  }, [navigate, selectedDateRange, selectedRegion, travelRecordId]);

  return {
    ...selection,
    ...drag,
    isEditing,
    navigate,
    regionName,
    selectedDateRange,
    visibility,
    canSelect,
    handleDecorateFolder,
    selectVisibility,
  };
}

const sharedState = createSharedPageState(
  usePhotoSelectionPageState,
  'usePhotoSelectionPage'
);

/** 데스크톱·모바일 뷰가 경계를 넘어도 상태가 남도록 라우트에서 감싸는 Provider. */
export const PhotoSelectionPageStateProvider = sharedState.Provider;

/** 라우트의 PhotoSelectionPageStateProvider가 한 번만 만든 화면 상태를 두 뷰가 같이 읽는다. */
export const usePhotoSelectionPage = sharedState.useSharedPageState;
