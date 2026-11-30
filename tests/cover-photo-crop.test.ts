import assert from 'node:assert/strict';
import test from 'node:test';

import {
  COVER_PHOTO_MAX_ZOOM,
  DEFAULT_COVER_PHOTO_CROP,
  clampCoverPhotoCrop,
  getCoverPhotoCropRegion,
  getCoverPhotoImageStyle,
  isDefaultCoverPhotoCrop,
  panCoverPhotoCrop,
  zoomCoverPhotoCrop,
} from '../src/utils/coverPhotoCrop.ts';

// 가로로 긴 사진(2:1)을 4:3 틀에 넣는 경우
const WIDE = { width: 2000, height: 1000 };
const FRAME = 4 / 3;

const close = (actual: number, expected: number) =>
  assert.ok(
    Math.abs(actual - expected) < 1e-9,
    `${actual} is not close to ${expected}`
  );

test('default crop shows the centered cover area', () => {
  const region = getCoverPhotoCropRegion(WIDE, FRAME, DEFAULT_COVER_PHOTO_CROP);

  // 세로를 꽉 채우고 가로는 (4/3)/2 = 2/3만 보인다.
  close(region.width, 2 / 3);
  close(region.height, 1);
  close(region.x, 1 / 6);
  close(region.y, 0);
});

test('zoom shrinks the visible area around the same center', () => {
  const region = getCoverPhotoCropRegion(WIDE, FRAME, {
    ...DEFAULT_COVER_PHOTO_CROP,
    zoom: 2,
  });

  close(region.width, 1 / 3);
  close(region.height, 1 / 2);
  close(region.x + region.width / 2, 0.5);
  close(region.y + region.height / 2, 0.5);
});

test('center is clamped so no empty space shows inside the frame', () => {
  const clamped = clampCoverPhotoCrop(WIDE, FRAME, {
    zoom: 1,
    centerX: 0,
    centerY: 1,
  });

  close(clamped.centerX, 1 / 3);
  close(clamped.centerY, 0.5);
});

test('zoom is limited to the supported range', () => {
  assert.equal(
    zoomCoverPhotoCrop(WIDE, FRAME, DEFAULT_COVER_PHOTO_CROP, 10).zoom,
    COVER_PHOTO_MAX_ZOOM
  );
  assert.equal(
    zoomCoverPhotoCrop(WIDE, FRAME, DEFAULT_COVER_PHOTO_CROP, 0.2).zoom,
    1
  );
});

test('dragging the photo right moves the visible area left', () => {
  const moved = panCoverPhotoCrop(
    WIDE,
    FRAME,
    DEFAULT_COVER_PHOTO_CROP,
    0.25,
    0
  );

  // 틀 너비의 1/4만큼 끌면 보이는 너비(2/3)의 1/4만큼 가운데가 왼쪽으로 간다.
  close(moved.centerX, 0.5 - (2 / 3) * 0.25);
  close(moved.centerY, 0.5);
});

test('image style places the visible area exactly inside the frame', () => {
  const style = getCoverPhotoImageStyle(WIDE, FRAME, DEFAULT_COVER_PHOTO_CROP);

  assert.equal(style.width, '150%');
  assert.equal(style.height, '100%');
  assert.equal(style.left, '-25%');
  assert.equal(style.top, '0%');
});

test('only an untouched crop counts as default', () => {
  assert.equal(isDefaultCoverPhotoCrop(undefined), true);
  assert.equal(isDefaultCoverPhotoCrop(DEFAULT_COVER_PHOTO_CROP), true);
  assert.equal(
    isDefaultCoverPhotoCrop({ ...DEFAULT_COVER_PHOTO_CROP, zoom: 1.5 }),
    false
  );
});
