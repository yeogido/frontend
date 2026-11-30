import { expect, test, type Page } from '@playwright/test';

// 대표 사진을 미리보기 안에서 끌고 확대한 값이 화면 전환 뒤에도 남고,
// 업로드용으로 잘라낸 사진이 상세 화면 비율(742:563)로 나오는지 확인한다.
// API 응답과 로그인 상태는 테스트용 데이터라 실제 서버를 건드리지 않는다.

const DESKTOP = { width: 1280, height: 900 };
const MOBILE = { width: 800, height: 900 };

async function setUpSession(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'auth-storage',
      JSON.stringify({
        state: {
          accessToken: 'e30.eyJleHAiOjk5OTk5OTk5OTl9.eA',
          refreshToken: 'test',
          userId: 1,
          role: 'USER',
          isAuthenticated: true,
          authGeneration: 1,
        },
        version: 4,
      })
    );
  });

  await page.route('**/api/v1/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    const result = pathname.endsWith('/hashtags')
      ? []
      : pathname.endsWith('/regions')
        ? { regions: [] }
        : pathname.endsWith('/users/me')
          ? { userId: 1, name: '테스트', role: 'USER', profileImageUrl: null }
          : { items: [], hasNext: false };

    return route.fulfill({ json: { result } });
  });
}

async function uploadWidePhoto(page: Page) {
  const buffer = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 600;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas를 만들 수 없어요.');
    context.fillStyle = '#4a90e2';
    context.fillRect(0, 0, 600, 600);
    context.fillStyle = '#f5a623';
    context.fillRect(600, 0, 600, 600);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (value) => (value ? resolve(value) : reject(new Error('blob'))),
        'image/jpeg'
      )
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });

  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: 'wide.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from(buffer),
    });
}

/** 미리보기 사진의 위치·크기 스타일(틀에 대한 %). */
function readPreviewStyle(page: Page) {
  return page
    .getByAltText('등록한 대표 사진 미리보기')
    .evaluate((image: HTMLImageElement) => ({
      width: image.style.width,
      left: image.style.left,
    }));
}

test('대표 사진을 끌고 확대한 값이 화면 전환 뒤에도 남는다', async ({
  page,
}) => {
  await setUpSession(page);
  await page.setViewportSize(DESKTOP);
  await page.goto('/local-recommendation/tag-selection');
  await uploadWidePhoto(page);

  const preview = page.getByAltText('등록한 대표 사진 미리보기');
  await expect(preview).toBeVisible();
  const initial = await readPreviewStyle(page);

  await page.getByRole('button', { name: '사진 조정' }).click();
  await page.getByRole('slider', { name: '대표 사진 확대' }).fill('2');
  const zoomed = await readPreviewStyle(page);
  expect(parseFloat(zoomed.width)).toBeGreaterThan(parseFloat(initial.width));

  // 확대한 뒤 사진을 오른쪽으로 끌면 왼쪽 부분이 보이도록 left가 커진다.
  const box = await preview.locator('..').boundingBox();
  if (!box) throw new Error('미리보기 틀을 찾지 못했어요.');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, {
    steps: 6,
  });
  await page.mouse.up();
  await page.getByRole('button', { name: '완료' }).click();

  const adjusted = await readPreviewStyle(page);
  expect(adjusted.width).toBe(zoomed.width);
  expect(parseFloat(adjusted.left)).toBeGreaterThan(parseFloat(zoomed.left));

  // 모바일로 바꿨다 돌아와도 조정 값이 그대로다.
  await page.setViewportSize(MOBILE);
  await expect(preview).toBeVisible();
  await page.setViewportSize(DESKTOP);
  await expect.poll(() => readPreviewStyle(page)).toEqual(adjusted);
});

test('조정한 대표 사진은 상세 화면 비율로 잘린다', async ({ page }) => {
  await setUpSession(page);
  await page.setViewportSize(DESKTOP);
  await page.goto('/local-recommendation/tag-selection');

  const result = await page.evaluate(async () => {
    const { cropCoverPhotoFile } =
      await import('/src/utils/cropCoverPhotoFile.ts');
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 600;
    canvas.getContext('2d')?.fillRect(0, 0, 1200, 600);
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value as Blob), 'image/png')
    );
    const file = new File([blob], 'wide.png', { type: 'image/png' });
    const untouched = await cropCoverPhotoFile(file, {
      zoom: 1,
      centerX: 0.5,
      centerY: 0.5,
    });
    const cropped = await cropCoverPhotoFile(file, {
      zoom: 2,
      centerX: 0.3,
      centerY: 0.5,
    });
    const bitmap = await createImageBitmap(cropped);

    return {
      keepsOriginal: untouched === file,
      type: cropped.type,
      width: bitmap.width,
      height: bitmap.height,
    };
  });

  expect(result.keepsOriginal).toBe(true);
  expect(result.type).toBe('image/png');
  expect(Math.abs(result.width / result.height - 742 / 563)).toBeLessThan(0.01);
});
