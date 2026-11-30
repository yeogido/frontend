import {
  COVER_PHOTO_ASPECT,
  getCoverPhotoCropRegion,
  isDefaultCoverPhotoCrop,
  type CoverPhotoCrop,
} from './coverPhotoCrop';

// 잘라낸 대표 사진의 최대 너비. 상세 화면(742px)의 2배 밀도까지 선명하게 둔다.
const MAX_OUTPUT_WIDTH = 1600;
const OUTPUT_QUALITY = 0.92;

/**
 * 조정한 영역만 잘라 새 File로 만든다. 조정하지 않았으면 원본을 그대로 돌려준다.
 * 조정 값은 비율이라 원본·압축본 어느 쪽을 넣어도 같은 영역이 잘린다.
 */
export async function cropCoverPhotoFile(
  file: File,
  crop: CoverPhotoCrop | undefined
): Promise<File> {
  if (!crop || isDefaultCoverPhotoCrop(crop)) return file;

  // 휴대폰 사진의 회전 정보(EXIF)를 반영해야 미리보기와 같은 방향으로 잘린다.
  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  });

  try {
    const region = getCoverPhotoCropRegion(
      { width: bitmap.width, height: bitmap.height },
      COVER_PHOTO_ASPECT,
      crop
    );
    const sourceX = region.x * bitmap.width;
    const sourceY = region.y * bitmap.height;
    const sourceWidth = region.width * bitmap.width;
    const sourceHeight = region.height * bitmap.height;
    const outputWidth = Math.round(Math.min(sourceWidth, MAX_OUTPUT_WIDTH));
    const outputHeight = Math.round(outputWidth / COVER_PHOTO_ASPECT);

    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const context = canvas.getContext('2d');
    if (!context) return file;

    context.drawImage(
      bitmap,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      outputWidth,
      outputHeight
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, file.type, OUTPUT_QUALITY)
    );
    if (!blob) return file;

    return new File([blob], file.name, {
      type: blob.type || file.type,
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}
