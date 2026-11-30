import { expect, test, type Page } from '@playwright/test';

// 데스크톱(1024px 이상)과 모바일 뷰를 오갈 때 올려 둔 사진이 남는지 확인한다.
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
    sessionStorage.setItem(
      'travel-record-draft-region',
      JSON.stringify({
        id: 'busan',
        regionId: 2,
        name: '부산',
        province: '부산광역시',
        selectionName: '부산',
      })
    );
    sessionStorage.setItem(
      'travel-record-draft-date-range',
      JSON.stringify({ startDate: '2026-11-01', endDate: '2026-11-02' })
    );
  });

  await page.route('**/api/v1/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    const result = pathname.endsWith('/summary')
      ? {
          courseId: 1,
          title: '테스트 코스',
          thumbnailUrl: '',
          durationType: 'DAY_TRIP',
          transportType: 'WALK',
          companionType: 'ALONE',
        }
      : pathname.endsWith('/users/me')
        ? {
            userId: 1,
            name: '테스트',
            email: 'test@example.com',
            role: 'USER',
            profileImageUrl: null,
          }
        : pathname.endsWith('/regions')
          ? { regions: [] }
          : { items: [], hasNext: false };

    return route.fulfill({ json: { result } });
  });
}

/** 색만 다른 작은 JPEG를 만든다. */
async function createPhotos(page: Page, count: number) {
  return page.evaluate(async (photoCount) => {
    const files: { name: string; mimeType: string; buffer: number[] }[] = [];

    for (let index = 0; index < photoCount; index += 1) {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 400;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('canvas를 만들 수 없어요.');
      context.fillStyle = ['#4a90e2', '#7ed321', '#bd10e0'][index % 3];
      context.fillRect(0, 0, 600, 400);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) => (value ? resolve(value) : reject(new Error('blob'))),
          'image/jpeg'
        )
      );
      files.push({
        name: `photo-${index}.jpg`,
        mimeType: 'image/jpeg',
        buffer: Array.from(new Uint8Array(await blob.arrayBuffer())),
      });
    }

    return files;
  }, count);
}

/** 화면에 그려진 blob 사진 수 — img와 배경 이미지를 모두 센다. */
function countBlobPhotos(page: Page) {
  return page.evaluate(() => {
    const images = [...document.querySelectorAll('img')].filter((image) =>
      image.src.startsWith('blob:')
    ).length;
    const backgrounds = [
      ...document.querySelectorAll<HTMLElement>('[style*="blob:"]'),
    ].length;

    return images + backgrounds;
  });
}

async function uploadAndSwitch(page: Page, path: string, photoCount: number) {
  await setUpSession(page);
  await page.setViewportSize(DESKTOP);
  await page.goto(path);

  const photos = await createPhotos(page, photoCount);
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles(
      photos.map((photo) => ({
        name: photo.name,
        mimeType: photo.mimeType,
        buffer: Buffer.from(photo.buffer),
      }))
    );

  await expect.poll(() => countBlobPhotos(page)).toBeGreaterThan(0);
  const uploadedCount = await countBlobPhotos(page);

  await page.setViewportSize(MOBILE);
  await expect.poll(() => countBlobPhotos(page)).toBe(uploadedCount);

  await page.setViewportSize(DESKTOP);
  await expect.poll(() => countBlobPhotos(page)).toBe(uploadedCount);
}

test('후기 작성 사진은 데스크톱·모바일 전환 후에도 남는다', async ({
  page,
}) => {
  await uploadAndSwitch(page, '/review?type=yeogido-course&id=1', 2);
});

test('여행 기록 사진은 데스크톱·모바일 전환 후에도 남는다', async ({
  page,
}) => {
  await uploadAndSwitch(page, '/travel-record/photo-selection', 2);
});
