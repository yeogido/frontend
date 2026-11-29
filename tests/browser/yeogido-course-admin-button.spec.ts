import { expect, test } from '@playwright/test';

for (const role of ['ADMIN', 'USER'] as const) {
  test(`추천 코스 목록의 등록 버튼: ${role}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => {
      localStorage.setItem(
        'auth-storage',
        JSON.stringify({
          state: {
            accessToken: 'e30.eyJleHAiOjk5OTk5OTk5OTl9.eA',
            refreshToken: 'test',
            userId: 1,
            role: 'ADMIN',
            isAuthenticated: true,
            authGeneration: 1,
          },
          version: 4,
        })
      );
    });
    await page.route('**/api/v1/**', (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/api/v1/users/me') {
        return route.fulfill({
          json: { result: { userId: 1, role, nickname: '사용자' } },
        });
      }
      if (path === '/api/v1/regions') {
        return route.fulfill({ json: { result: { regions: [] } } });
      }
      if (path === '/api/v1/regions/popular') {
        return route.fulfill({ json: { result: [] } });
      }
      if (path.endsWith('/sub-regions')) {
        return route.fulfill({ json: { result: { subRegions: [] } } });
      }
      return route.fulfill({
        json: { result: { items: [], hasNext: false, cursorId: 0 } },
      });
    });
    const profile = page.waitForResponse('**/api/v1/users/me');
    await page.goto('/yeogido-course', { waitUntil: 'domcontentloaded' });
    await profile;
    const button = page.getByRole('button', { name: '코스 추가하기' });
    if (role === 'ADMIN') {
      await expect(button).toBeVisible();
      await button.click();
      await expect(page).toHaveURL(
        /\/admin\/course-registration\/region-selection/
      );
      await expect(
        page.getByRole('heading', { name: '어디를 다녀오셨나요?' })
      ).toBeVisible();
    } else {
      await expect(button).toHaveCount(0);
    }
  });
}

test('로그인하지 않은 방문자에게는 등록 버튼을 표시하지 않는다', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await page.route('**/api/v1/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/v1/regions') {
      return route.fulfill({ json: { result: { regions: [] } } });
    }
    if (path.endsWith('/sub-regions')) {
      return route.fulfill({ json: { result: { subRegions: [] } } });
    }
    return route.fulfill({ json: { result: { items: [], hasNext: false } } });
  });
  await page.goto('/yeogido-course', { waitUntil: 'domcontentloaded' });
  await expect(
    page.getByRole('heading', { name: '여기도 가볼까?' })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: '코스 추가하기' })).toHaveCount(
    0
  );
});
