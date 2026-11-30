import { expect, test, type Page } from '@playwright/test';

// 후기 수정 모달을 연 채 데스크톱·모바일 뷰가 바뀌어도 모달과 새로 고른 사진,
// 바꾼 내용이 남는지 확인한다. API 응답과 로그인 상태는 테스트용 데이터다.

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
    const result = pathname.endsWith('/courses/1/reviews')
      ? {
          items: [
            {
              reviewId: 7,
              author: {
                nickname: '테스트',
                ageGroup: 'TWENTIES',
                profileImageUrl: null,
                gender: 'NONE',
              },
              rating: 4,
              content: '바다가 예뻤어요. 다시 가고 싶은 코스예요.',
              isMine: true,
              images: [],
              createdAt: '2026-11-01T10:00:00',
            },
          ],
          cursorValue: null,
          cursorId: null,
          hasNext: false,
        }
      : pathname.endsWith('/courses/1')
        ? { courseId: 1, title: '테스트 코스', courseItems: [] }
        : pathname.endsWith('/regions')
          ? { regions: [] }
          : pathname.endsWith('/users/me')
            ? { userId: 1, name: '테스트', role: 'USER', profileImageUrl: null }
            : { items: [], hasNext: false };

    return route.fulfill({ json: { result } });
  });
}

async function createPhoto(page: Page) {
  return page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas를 만들 수 없어요.');
    context.fillStyle = '#4a90e2';
    context.fillRect(0, 0, 400, 300);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (value) => (value ? resolve(value) : reject(new Error('blob'))),
        'image/jpeg'
      )
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
}

test('후기 수정 모달은 데스크톱·모바일 전환 뒤에도 사진과 내용이 남는다', async ({
  page,
}) => {
  await setUpSession(page);
  await page.setViewportSize(DESKTOP);
  await page.goto('/yeogido-course/detail/1/reviews');

  await page.getByRole('button', { name: '리뷰 메뉴' }).first().click();
  await page.getByRole('menuitem', { name: '수정' }).click();

  const dialog = page.getByRole('dialog', { name: '후기 수정' });
  await expect(dialog).toBeVisible();

  const photo = await createPhoto(page);
  await dialog.locator('input[type="file"]').setInputFiles({
    name: 'new.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from(photo),
  });
  const content = dialog.getByRole('textbox', { name: '코스 총평' });
  await content.fill('바다가 정말 예뻤어요. 사진도 새로 올렸어요!');

  const newPhotos = dialog.locator('img[src^="blob:"]');
  await expect(newPhotos).toHaveCount(1);

  await page.setViewportSize(MOBILE);
  await expect(dialog).toBeVisible();
  await expect(newPhotos).toHaveCount(1);
  await expect(content).toHaveValue(
    '바다가 정말 예뻤어요. 사진도 새로 올렸어요!'
  );

  await page.setViewportSize(DESKTOP);
  await expect(dialog).toBeVisible();
  await expect(newPhotos).toHaveCount(1);
  await expect(content).toHaveValue(
    '바다가 정말 예뻤어요. 사진도 새로 올렸어요!'
  );

  // 닫으면 세션이 끝나서 다시 열 때 원래 내용으로 시작한다.
  await dialog.getByRole('button', { name: '닫기' }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: '리뷰 메뉴' }).first().click();
  await page.getByRole('menuitem', { name: '수정' }).click();
  await expect(content).toHaveValue(
    '바다가 예뻤어요. 다시 가고 싶은 코스예요.'
  );
  await expect(newPhotos).toHaveCount(0);
});

test('수정 요청 중에 뷰가 바뀌어도 같은 후기를 다시 제출하지 않는다', async ({
  page,
}) => {
  await setUpSession(page);
  let patchCount = 0;
  let releasePatch: () => void = () => undefined;
  // 뒤에 등록한 route가 먼저 잡는다 — 수정 요청만 붙잡아 두고 나머지는 위로 넘긴다.
  await page.route('**/api/v1/reviews/7', async (route) => {
    if (route.request().method() !== 'PATCH') return route.fallback();
    patchCount += 1;
    await new Promise<void>((resolve) => {
      releasePatch = resolve;
    });
    return route.fulfill({ json: { result: { reviewId: 7 } } });
  });

  await page.setViewportSize(DESKTOP);
  await page.goto('/yeogido-course/detail/1/reviews');
  await page.getByRole('button', { name: '리뷰 메뉴' }).first().click();
  await page.getByRole('menuitem', { name: '수정' }).click();

  const dialog = page.getByRole('dialog', { name: '후기 수정' });
  await dialog
    .getByRole('textbox', { name: '코스 총평' })
    .fill('바다가 정말 예뻤어요. 내용을 조금 고쳤어요.');
  await dialog.getByRole('button', { name: '수정 완료' }).click();
  await expect.poll(() => patchCount).toBe(1);

  await page.setViewportSize(MOBILE);
  const pendingButton = dialog.getByRole('button', { name: '수정 중...' });
  await expect(pendingButton).toBeDisabled();
  await pendingButton.click({ force: true });

  releasePatch();
  await expect(dialog).toBeHidden();
  expect(patchCount).toBe(1);
});
