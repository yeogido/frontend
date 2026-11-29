import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoBedOutline,
  IoBandageOutline,
  IoBusinessOutline,
  IoCafeOutline,
  IoCarOutline,
  IoConstructOutline,
  IoFilmOutline,
  IoLocation,
  IoMedicalOutline,
  IoPeopleOutline,
  IoRestaurantOutline,
  IoSchoolOutline,
  IoStorefrontOutline,
  IoTrainOutline,
  IoWalletOutline,
} from 'react-icons/io5';

import { useIsDesktop } from '../../../../hooks/useIsDesktop';
import DesktopResultRow, {
  DesktopSelectedRow,
} from '../../../local-recommendation/desktop/DesktopResultRow';
import DesktopSearchField from '../../../local-recommendation/desktop/DesktopSearchField';
import DesktopSelectedPanel from '../../../local-recommendation/desktop/DesktopSelectedPanel';
import DesktopSelectionLayout from '../../../local-recommendation/desktop/DesktopSelectionLayout';
import PlacePhotoDesktopModal from '../../../local-recommendation/place-selection/desktop/PlacePhotoDesktopModal';
import { useGlobalScale } from '../../../../hooks/useGlobalScale';
import { usePlacePhotos } from '../../../../hooks/usePlacePhotos';
import { useAdminCourseRegistrationStore } from '../../../../store/adminCourseRegistration.store';

import SelectedItemsSheet from '../../../local-recommendation/components/SelectedItemsSheet';
import SelectionPageLayout from '../../../local-recommendation/components/SelectionPageLayout';
import SelectionResultCard from '../../../local-recommendation/components/SelectionResultCard';
import PlacePhotoModal from '../../../local-recommendation/place-selection/components/PlacePhotoModal';
import { usePlacePhotoModal } from '../../../local-recommendation/place-selection/hooks/usePlacePhotoModal';
import { usePlaceSearch } from '../../../local-recommendation/place-selection/hooks/usePlaceSearch';
import {
  VISIT_EVENT_PLACE_ID_PREFIX,
  type AdminCoursePlaceItem,
} from '../types';
import { useAdminSelectionDay } from '../useAdminSelectionDay';
import { buildAdminVisitEvents } from '../visit-order/buildAdminVisitEvents';

// Figma 390 디자인 기준 리터럴 px
const STATUS_MESSAGE_FONT_SIZE = 14;

const CATEGORY_FALLBACK_ICON_SIZE = 28;

function getCategoryFallbackIcon(categoryGroupCode: string, scale: number) {
  const iconClassName = 'text-main-5';
  const iconStyle = {
    width: CATEGORY_FALLBACK_ICON_SIZE * scale,
    height: CATEGORY_FALLBACK_ICON_SIZE * scale,
  };

  switch (categoryGroupCode) {
    case 'FD6':
      return (
        <IoRestaurantOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'CE7':
      return (
        <IoCafeOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'AD5':
      return (
        <IoBedOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'MT1':
    case 'CS2':
      return (
        <IoStorefrontOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'PS3':
      return (
        <IoPeopleOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'SC4':
    case 'AC5':
      return (
        <IoSchoolOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'PK6':
    case 'OL7':
      return (
        <IoCarOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'SW8':
      return (
        <IoTrainOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'BK9':
      return (
        <IoWalletOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'CT1':
      return (
        <IoFilmOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'AG2':
    case 'PO3':
      return (
        <IoBusinessOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'AT4':
      return (
        <IoConstructOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'HP8':
      return (
        <IoMedicalOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    case 'PM9':
      return (
        <IoBandageOutline
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
    default:
      return (
        <IoLocation
          aria-hidden="true"
          className={iconClassName}
          style={iconStyle}
        />
      );
  }
}

function AdminCoursePlaceSelectionPage() {
  const navigate = useNavigate();
  const { day, dayIndex, totalDays } = useAdminSelectionDay();
  const visitOrder = useAdminCourseRegistrationStore(
    (state) => state.visitOrder
  );
  const scale = useGlobalScale();
  const isDesktop = useIsDesktop();
  const region = useAdminCourseRegistrationStore((state) => state.region);
  const selectedPlaces = useAdminCourseRegistrationStore(
    (state) => state.selectedPlaces
  );
  const setSelectedPlacesInStore = useAdminCourseRegistrationStore(
    (state) => state.setSelectedPlaces
  );
  const selectedPlacesForDay = selectedPlaces.filter((place) =>
    (visitOrder[dayIndex] ?? []).some(
      (item) => item.id === `${VISIT_EVENT_PLACE_ID_PREFIX}${place.id}`
    )
  );
  const { query, setQuery, searchResults, isLoading, hasError } =
    usePlaceSearch();
  const placePhotos = usePlacePhotos(
    searchResults.map((place) => ({
      id: place.id,
      name: place.title,
      address: place.address,
      latitude: place.latitude,
      longitude: place.longitude,
    }))
  );
  const searchResultsWithPhotos = useMemo(
    () =>
      searchResults.map((place) => ({
        ...place,
        imageSrc: placePhotos.get(place.id)?.photoUri ?? place.imageSrc,
      })),
    [searchResults, placePhotos]
  );
  const trimmedQuery = query.trim();

  const statusMessage = useMemo(() => {
    if (!trimmedQuery) return null;
    if (isLoading) return '장소를 검색하고 있어요...';
    if (hasError) return '장소를 불러오지 못했어요. 다시 시도해 주세요.';
    if (searchResults.length === 0) return '검색 결과가 없어요.';
    return null;
  }, [trimmedQuery, isLoading, hasError, searchResults.length]);
  const {
    pendingPlace,
    pendingImageFile,
    pendingImagePreviewUrl,
    isImageModalOpen,
    handlePlaceAdd,
    closeImageModal,
    handleImageFileChange,
    clearModalState,
  } = usePlacePhotoModal();

  useEffect(() => {
    if (!region) {
      navigate('/admin/course-registration/region-selection', {
        replace: true,
      });
    }
  }, [region, navigate]);

  if (!region) return null;

  const selectedPlaceIds = new Set(selectedPlaces.map((place) => place.id));

  const handleConfirmImage = () => {
    if (!pendingPlace) return;

    if (selectedPlaces.some((item) => item.id === pendingPlace.id)) {
      if (pendingImagePreviewUrl) URL.revokeObjectURL(pendingImagePreviewUrl);
      clearModalState();
      return;
    }

    const place = {
      ...pendingPlace,
      photoFile: pendingImageFile,
      photoPreviewUrl: pendingImagePreviewUrl,
    };
    setSelectedPlacesInStore([...selectedPlaces, place]);
    const state = useAdminCourseRegistrationStore.getState();
    const item = buildAdminVisitEvents([place], [], '')[0][0];
    state.setVisitOrder(
      state.visitOrder.map((items, index) =>
        index === dayIndex ? [...items, item] : items
      )
    );
    clearModalState();
  };

  const handleRemovePlace = (place: AdminCoursePlaceItem) => {
    setSelectedPlacesInStore(
      selectedPlaces.filter((item) => item.id !== place.id)
    );
  };

  const submitPlaces = () =>
    navigate(
      day < totalDays
        ? `/admin/course-registration/event-selection?day=${day + 1}`
        : '/admin/course-registration/visit-order'
    );

  if (isDesktop) {
    const hasSelected = selectedPlacesForDay.length > 0;
    return (
      <>
        <DesktopSelectionLayout
          title={
            <>
              <span className="text-main-5">{day}일차</span>에 방문할 장소를
              등록해 주세요
            </>
          }
          description="코스에 등록할 장소를 검색해 보세요"
          search={
            <DesktopSearchField
              placeholder="장소명을 검색해 주세요"
              label="장소명 검색"
              onQueryChange={setQuery}
            />
          }
          statusMessage={
            statusMessage ? (
              <p className="text-gray-5 text-[16px]">{statusMessage}</p>
            ) : undefined
          }
          results={searchResultsWithPhotos.map((place) => (
            <DesktopResultRow
              key={place.id}
              visual="marker"
              title={place.title}
              description={place.address}
              disabled={selectedPlaceIds.has(place.id)}
              onAdd={() => handlePlaceAdd(place)}
            />
          ))}
          panel={
            <DesktopSelectedPanel
              title="추가된 장소"
              emptyMessage="아직 추가된 장소가 없어요"
              isEmpty={!hasSelected}
              onRemoveAll={() =>
                setSelectedPlacesInStore(
                  selectedPlaces.filter(
                    (place) => !selectedPlacesForDay.includes(place)
                  )
                )
              }
              submitLabel="장소 등록하기"
              isSubmitDisabled={!hasSelected}
              onSubmit={submitPlaces}
            >
              {selectedPlacesForDay.map((place) => (
                <DesktopSelectedRow
                  key={place.id}
                  title={place.title}
                  description={place.address}
                  imageSrc={place.photoPreviewUrl ?? place.imageSrc}
                  onRemove={() => handleRemovePlace(place)}
                />
              ))}
            </DesktopSelectedPanel>
          }
        />
        {isImageModalOpen && pendingPlace ? (
          <PlacePhotoDesktopModal
            placeTitle={pendingPlace.title}
            previewUrl={pendingImagePreviewUrl}
            onFileChange={handleImageFileChange}
            onClose={closeImageModal}
            onConfirm={handleConfirmImage}
            requirePhoto={false}
          />
        ) : null}
      </>
    );
  }

  return (
    <>
      <SelectionPageLayout
        title={
          <>
            {day}일차에
            <br />
            장소를 등록해 주세요
          </>
        }
        description="코스에 등록할 장소를 검색해 보세요"
        searchPlaceholder="장소명을 검색해 주세요"
        searchLabel="장소명 검색"
        searchSuggestions={[]}
        items={searchResultsWithPhotos}
        selectedItemIds={selectedPlaceIds}
        getItemId={(place) => place.id}
        onSearchChange={setQuery}
        onQueryChange={setQuery}
        onItemAdd={handlePlaceAdd}
        onBack={() =>
          navigate(`/admin/course-registration/event-selection?day=${day}`, {
            replace: true,
          })
        }
        statusMessage={
          statusMessage ? (
            <p
              className="text-gray-5 text-center font-medium"
              style={{ fontSize: STATUS_MESSAGE_FONT_SIZE * scale }}
            >
              {statusMessage}
            </p>
          ) : undefined
        }
        renderItem={(place, isSelected, onItemAdd) => {
          const photoState = placePhotos.get(place.id);
          const showCategoryFallback =
            photoState !== undefined &&
            !photoState.isLoading &&
            !photoState.photoUri;

          return (
            <SelectionResultCard
              key={place.id}
              item={place}
              title={place.title}
              description={place.address}
              imageSrc={place.imageSrc}
              imageFallback={
                showCategoryFallback
                  ? getCategoryFallbackIcon(place.categoryGroupCode, scale)
                  : undefined
              }
              imageAlt={`${place.title} 장소 이미지`}
              action="add"
              disabled={isSelected}
              onItemAdd={onItemAdd}
            />
          );
        }}
      />
      <SelectedItemsSheet
        selectedSectionTitle="추가된 장소"
        emptyMessage="아직 추가된 장소가 없어요"
        submitButtonLabel="장소 등록하기"
        selectedItems={selectedPlacesForDay}
        isSubmitDisabled={selectedPlacesForDay.length === 0}
        onItemRemove={handleRemovePlace}
        onRemoveAll={() =>
          setSelectedPlacesInStore(
            selectedPlaces.filter(
              (place) => !selectedPlacesForDay.includes(place)
            )
          )
        }
        onSubmit={submitPlaces}
        renderItem={(place, onItemRemove) => (
          <SelectionResultCard
            key={place.id}
            item={place}
            title={place.title}
            description={place.address}
            imageSrc={place.photoPreviewUrl ?? place.imageSrc}
            imageFallback={getCategoryFallbackIcon(
              place.categoryGroupCode,
              scale
            )}
            imageAlt={`${place.title} 장소 이미지`}
            action="remove"
            onItemRemove={onItemRemove}
          />
        )}
      />
      {isImageModalOpen && pendingPlace ? (
        <PlacePhotoModal
          placeTitle={pendingPlace.title}
          previewUrl={pendingImagePreviewUrl}
          onFileChange={handleImageFileChange}
          onClose={closeImageModal}
          onConfirm={handleConfirmImage}
          requirePhoto={false}
        />
      ) : null}
    </>
  );
}

export default AdminCoursePlaceSelectionPage;
