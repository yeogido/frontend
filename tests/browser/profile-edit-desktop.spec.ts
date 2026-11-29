import { expect, test } from '@playwright/test';

test('프로필 편집은 화면 폭 전환 중 입력값을 유지하고 변경값을 저장한다', async ({
  page,
}) => {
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
  let patch: unknown = null;
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (
      url.pathname.endsWith('/users/me') &&
      route.request().method() === 'PATCH'
    ) {
      patch = route.request().postDataJSON();
      return route.fulfill({ json: { result: {} } });
    }
    const result = url.pathname.endsWith('/sub-regions')
      ? { subRegions: [] }
      : url.pathname.endsWith('/users/me')
        ? {
            userId: 1,
            name: '테스트',
            email: 'test@example.com',
            regionId: 1,
            birthYear: '2000',
            role: 'USER',
            profileImageUrl: null,
          }
        : url.pathname.endsWith('/regions')
          ? { regions: [{ regionId: 1, name: '서울' }] }
          : { items: [], hasNext: false };
    return route.fulfill({ json: { result } });
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/profile/edit');
  const name = page.getByRole('textbox', { name: '이름' });
  await expect(name).toHaveValue('테스트');
  await expect(page.locator('main')).toHaveCSS('max-width', '742px');
  await expect(
    page.getByRole('button', { name: '프로필 저장' })
  ).toBeDisabled();
  await name.fill('바뀐이름');
  await page.setViewportSize({ width: 1023, height: 900 });
  await expect(name).toHaveValue('바뀐이름');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(name).toHaveValue('바뀐이름');
  await page.getByRole('button', { name: '프로필 저장' }).click();
  await expect.poll(() => patch).toEqual({ nickname: '바뀐이름' });
  await expect(page).toHaveURL(/\/profile$/);
  expect(errors).toEqual([]);
});
