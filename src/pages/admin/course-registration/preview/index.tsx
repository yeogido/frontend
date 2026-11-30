import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import ResponsiveCourseDetailLayout from '../../../detail/components/ResponsiveCourseDetailLayout';
import { mapCourseDetailDtoToViewModel } from '../../../detail/mappers/courseDetailMapper';
import { useAdminCourseRegistrationStore } from '../../../../store/adminCourseRegistration.store';
import { buildPreviewCourseDetail } from './buildPreviewCourseDetail';
import { cropCoverPhotoFile } from '../../../../utils/cropCoverPhotoFile';
import { isDefaultCoverPhotoCrop } from '../../../../utils/coverPhotoCrop';

function AdminCourseRegistrationPreviewPage() {
  const navigate = useNavigate();
  const region = useAdminCourseRegistrationStore((state) => state.region);
  const basicInfo = useAdminCourseRegistrationStore((state) => state.basicInfo);
  const photo = useAdminCourseRegistrationStore((state) => state.photo);
  const keywordTagIds = useAdminCourseRegistrationStore(
    (state) => state.keywordTagIds
  );
  const visitOrder = useAdminCourseRegistrationStore(
    (state) => state.visitOrder
  );
  // 대표 사진을 조정했으면 실제로 올라갈 모습(잘라낸 사진)으로 미리 보여준다.
  // 사진이나 조정 값이 바뀌면 이전에 잘라 둔 미리보기를 쓰지 않도록 둘을 묶은 키.
  const cropKey = photo
    ? [
        photo.previewUrl,
        photo.crop?.zoom,
        photo.crop?.centerX,
        photo.crop?.centerY,
      ].join('|')
    : '';
  const [croppedPreview, setCroppedPreview] = useState<{
    source: string;
    url: string;
  } | null>(null);

  useEffect(() => {
    const file = photo?.file;
    if (!file || isDefaultCoverPhotoCrop(photo.crop)) return;

    let isActive = true;
    let url: string | null = null;
    void cropCoverPhotoFile(file, photo.crop)
      .then((cropped) => {
        if (!isActive) return;
        url = URL.createObjectURL(cropped);
        setCroppedPreview({ source: cropKey, url });
      })
      // 자르지 못하면 원본 미리보기를 그대로 둔다(업로드할 때 다시 자른다).
      .catch(() => undefined);

    return () => {
      isActive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [photo, cropKey]);

  const previewPhoto = useMemo(
    () =>
      photo && croppedPreview?.source === cropKey
        ? { ...photo, previewUrl: croppedPreview.url }
        : photo,
    [photo, croppedPreview, cropKey]
  );

  useEffect(() => {
    if (!region || !basicInfo) {
      navigate('/admin/course-registration/region-selection', {
        replace: true,
      });
      return;
    }

    if (visitOrder.flat().length === 0) {
      navigate('/admin/course-registration/visit-order', { replace: true });
    }
  }, [region, basicInfo, visitOrder, navigate]);

  const courseDetail = useMemo(() => {
    if (!basicInfo) return null;

    const dto = buildPreviewCourseDetail({
      basicInfo,
      photo: previewPhoto,
      keywordTagIds,
      visitEvents: visitOrder.flat(),
    });

    return mapCourseDetailDtoToViewModel(dto);
  }, [basicInfo, previewPhoto, keywordTagIds, visitOrder]);

  if (
    !region ||
    !basicInfo ||
    visitOrder.flat().length === 0 ||
    !courseDetail
  ) {
    return null;
  }

  return (
    <ResponsiveCourseDetailLayout
      course={courseDetail}
      reviewType="yeogido-course"
      onBack={() => navigate('/admin/course-registration/visit-order')}
    />
  );
}

export default AdminCourseRegistrationPreviewPage;
