/**
 * 대표 사진 조정(확대·위치) 값과 계산.
 *
 * 서버에는 위치 정보를 저장할 칸이 없어서, 조정 값은 화면에만 들고 있다가
 * 업로드할 때 그 영역만 잘라 새 이미지로 올린다. 값은 사진 크기와 상관없는
 * 비율(0~1)로 들고 있어서, 압축본·원본 어느 쪽을 잘라도 같은 영역이 나온다.
 */
export interface CoverPhotoCrop {
  /** 1이면 틀을 꽉 채운 상태(object-cover)이고, 커질수록 확대된다. */
  zoom: number;
  /** 틀 가운데에 오는 사진 위 지점. 왼쪽 위가 (0, 0), 오른쪽 아래가 (1, 1). */
  centerX: number;
  centerY: number;
}

export interface ImageSize {
  width: number;
  height: number;
}

/** 사진에서 보이는(잘라낼) 영역. 모두 사진 크기에 대한 비율이다. */
export interface CropRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const DEFAULT_COVER_PHOTO_CROP: CoverPhotoCrop = {
  zoom: 1,
  centerX: 0.5,
  centerY: 0.5,
};

export const COVER_PHOTO_MIN_ZOOM = 1;
export const COVER_PHOTO_MAX_ZOOM = 3;

/**
 * 업로드할 대표 사진의 가로:세로 비율. 상세 화면 대표 사진(Figma 742×563)과
 * 같게 둔다 — 목록 카드는 이 사진을 가운데 기준으로 조금 더 잘라 보여준다.
 */
export const COVER_PHOTO_ASPECT = 742 / 563;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

function getVisibleSize(
  image: ImageSize,
  frameAspect: number,
  zoom: number
): { width: number; height: number } {
  const imageAspect = image.width / image.height;
  // 틀을 꽉 채우도록(cover) 맞췄을 때 사진에서 보이는 비율.
  const baseWidth = imageAspect > frameAspect ? frameAspect / imageAspect : 1;
  const baseHeight = imageAspect > frameAspect ? 1 : imageAspect / frameAspect;
  const safeZoom = clamp(zoom, COVER_PHOTO_MIN_ZOOM, COVER_PHOTO_MAX_ZOOM);

  return { width: baseWidth / safeZoom, height: baseHeight / safeZoom };
}

/** 틀 밖으로 빈 곳이 보이지 않게 확대 배율과 가운데 지점을 맞춘다. */
export function clampCoverPhotoCrop(
  image: ImageSize,
  frameAspect: number,
  crop: CoverPhotoCrop
): CoverPhotoCrop {
  const zoom = clamp(crop.zoom, COVER_PHOTO_MIN_ZOOM, COVER_PHOTO_MAX_ZOOM);
  const visible = getVisibleSize(image, frameAspect, zoom);

  return {
    zoom,
    centerX: clamp(crop.centerX, visible.width / 2, 1 - visible.width / 2),
    centerY: clamp(crop.centerY, visible.height / 2, 1 - visible.height / 2),
  };
}

/** 틀에 보이는 사진 영역. 업로드할 때 이 영역을 잘라낸다. */
export function getCoverPhotoCropRegion(
  image: ImageSize,
  frameAspect: number,
  crop: CoverPhotoCrop
): CropRegion {
  const clamped = clampCoverPhotoCrop(image, frameAspect, crop);
  const visible = getVisibleSize(image, frameAspect, clamped.zoom);

  return {
    x: clamped.centerX - visible.width / 2,
    y: clamped.centerY - visible.height / 2,
    width: visible.width,
    height: visible.height,
  };
}

/**
 * 틀 안에 사진을 그릴 위치와 크기(틀에 대한 %). 미리보기 img에 그대로 쓴다.
 * 너비·left는 틀 너비, 높이·top은 틀 높이 기준이다.
 */
export function getCoverPhotoImageStyle(
  image: ImageSize,
  frameAspect: number,
  crop: CoverPhotoCrop
) {
  const region = getCoverPhotoCropRegion(image, frameAspect, crop);
  // 부동소수점 찌꺼기(-25.000000000000007%)가 스타일에 남지 않게 다듬는다.
  const toPercent = (value: number) => `${Math.round(value * 10000) / 10000}%`;

  return {
    width: toPercent(100 / region.width),
    height: toPercent(100 / region.height),
    left: toPercent((-region.x / region.width) * 100),
    top: toPercent((-region.y / region.height) * 100),
  };
}

/**
 * 끌어서 옮긴 만큼 가운데 지점을 반대로 움직인다.
 * deltaX·deltaY는 틀 크기에 대한 비율이다(틀 너비만큼 끌면 1).
 */
export function panCoverPhotoCrop(
  image: ImageSize,
  frameAspect: number,
  crop: CoverPhotoCrop,
  deltaX: number,
  deltaY: number
): CoverPhotoCrop {
  const visible = getVisibleSize(image, frameAspect, crop.zoom);

  return clampCoverPhotoCrop(image, frameAspect, {
    ...crop,
    centerX: crop.centerX - deltaX * visible.width,
    centerY: crop.centerY - deltaY * visible.height,
  });
}

/** 가운데 지점은 두고 확대 배율만 바꾼다. */
export function zoomCoverPhotoCrop(
  image: ImageSize,
  frameAspect: number,
  crop: CoverPhotoCrop,
  zoom: number
): CoverPhotoCrop {
  return clampCoverPhotoCrop(image, frameAspect, { ...crop, zoom });
}

/** 조정하지 않은 사진은 자르지 않고 원본을 그대로 올린다. */
export function isDefaultCoverPhotoCrop(crop: CoverPhotoCrop | undefined) {
  return (
    !crop ||
    (crop.zoom === DEFAULT_COVER_PHOTO_CROP.zoom &&
      crop.centerX === DEFAULT_COVER_PHOTO_CROP.centerX &&
      crop.centerY === DEFAULT_COVER_PHOTO_CROP.centerY)
  );
}
