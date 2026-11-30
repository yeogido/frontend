import { useRef, useState, type PointerEvent } from 'react';

import {
  DEFAULT_COVER_PHOTO_CROP,
  getCoverPhotoImageStyle,
  panCoverPhotoCrop,
  zoomCoverPhotoCrop,
  type CoverPhotoCrop,
  type ImageSize,
} from '../../../../utils/coverPhotoCrop';

interface AdjustableCoverPhotoProps {
  src: string;
  alt: string;
  /** 미리보기 틀의 가로:세로 비율 — 모바일·데스크톱 시안이 서로 다르다. */
  frameAspect: number;
  crop: CoverPhotoCrop | undefined;
  /** true면 끌기(위치)와 두 손가락 벌리기(확대)를 받는다. */
  isAdjusting: boolean;
  onCropChange?: (crop: CoverPhotoCrop) => void;
}

interface PinchStart {
  distance: number;
  zoom: number;
}

// 두 손가락 확대는 먼저 닿은 두 포인터로만 계산한다(세 번째 손가락은 무시).
const getPinchDistance = (pointers: Map<number, { x: number; y: number }>) => {
  const [first, second] = [...pointers.values()];
  return Math.hypot(first.x - second.x, first.y - second.y);
};

/**
 * 대표 사진 미리보기. 조정 값(crop)대로 사진을 틀 안에 놓고, 조정 중에는
 * 끌어서 위치를 옮기거나 두 손가락으로 확대·축소할 수 있다.
 */
function AdjustableCoverPhoto({
  src,
  alt,
  frameAspect,
  crop,
  isAdjusting,
  onCropChange,
}: AdjustableCoverPhotoProps) {
  const [loaded, setLoaded] = useState<{
    src: string;
    size: ImageSize;
  } | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchStartRef = useRef<PinchStart | null>(null);
  const currentCrop = crop ?? DEFAULT_COVER_PHOTO_CROP;
  // 포인터 이벤트가 렌더보다 빠르게 이어지므로, 끄는 동안은 마지막으로 보낸
  // 값에서 이어서 계산해야 움직임이 빠지지 않는다.
  const dragCropRef = useRef(currentCrop);
  // 사진을 바꾸면 새 사진 크기를 다시 읽을 때까지 이전 크기를 쓰지 않는다.
  const imageSize = loaded?.src === src ? loaded.size : null;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!isAdjusting) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (pointersRef.current.size === 0) dragCropRef.current = currentCrop;
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (pointersRef.current.size === 2) startPinch();
  };

  // 지금 남은 두 포인터의 거리와 현재 배율을 확대 기준으로 삼는다.
  const startPinch = () => {
    pinchStartRef.current = {
      distance: getPinchDistance(pointersRef.current),
      zoom: dragCropRef.current.zoom,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const previous = pointersRef.current.get(event.pointerId);
    if (!isAdjusting || !previous || !imageSize || !onCropChange) return;

    const next = { x: event.clientX, y: event.clientY };
    const emit = (nextCrop: CoverPhotoCrop) => {
      dragCropRef.current = nextCrop;
      onCropChange(nextCrop);
    };
    pointersRef.current.set(event.pointerId, next);

    if (pointersRef.current.size >= 2 && pinchStartRef.current) {
      const distance = getPinchDistance(pointersRef.current);
      const pinchStart = pinchStartRef.current;
      emit(
        zoomCoverPhotoCrop(
          imageSize,
          frameAspect,
          dragCropRef.current,
          (pinchStart.zoom * distance) / pinchStart.distance
        )
      );
      return;
    }

    const frame = event.currentTarget.getBoundingClientRect();
    if (frame.width === 0 || frame.height === 0) return;

    emit(
      panCoverPhotoCrop(
        imageSize,
        frameAspect,
        dragCropRef.current,
        (next.x - previous.x) / frame.width,
        (next.y - previous.y) / frame.height
      )
    );
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    // 손가락 하나가 떨어져 기준이 되는 두 포인터가 바뀌면 그 자리에서 다시
    // 기준을 잡는다 — 이전 거리로 계산하면 배율이 갑자기 튄다.
    if (pointersRef.current.size >= 2) startPinch();
    else pinchStartRef.current = null;
  };

  return (
    <div
      className={`absolute inset-0 overflow-hidden ${
        isAdjusting
          ? 'cursor-grab touch-none select-none active:cursor-grabbing'
          : ''
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        onLoad={(event) =>
          setLoaded({
            src,
            size: {
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            },
          })
        }
        className={
          imageSize
            ? 'pointer-events-none absolute max-w-none'
            : 'size-full object-cover'
        }
        style={
          imageSize
            ? getCoverPhotoImageStyle(imageSize, frameAspect, currentCrop)
            : undefined
        }
      />
    </div>
  );
}

export default AdjustableCoverPhoto;
