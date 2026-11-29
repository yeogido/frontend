import { expect, test } from '@playwright/test';

test('데스크톱 검색은 지역 ID를 보존하고 새 검색 시 키워드를 전송한다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const queries: string[] = [];
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/v1/courses') queries.push(url.search);
    if (url.pathname === '/api/v1/regions')
      return route.fulfill({ json: { result: { regions: [] } } });
    return route.fulfill({
      json: {
        result: { items: [], hasNext: false, cursorId: 0, cursorValue: '' },
      },
    });
  });
  await page.goto(
    '/local-course/search?region=%EA%B0%95%EC%9B%90&subRegion=%EA%B0%95%EB%A6%89&regionId=140',
    { waitUntil: 'domcontentloaded' }
  );
  await expect(
    page.getByRole('heading', { name: /내가 아는 숨은 명소/ })
  ).toBeVisible();
  const search = page.getByRole('textbox', { name: '지역명 또는 도시명 검색' });
  await expect(search).toHaveValue('강원 강릉');
  await expect
    .poll(() =>
      queries.some((q) => new URLSearchParams(q).get('regionId') === '140')
    )
    .toBe(true);
  await search.fill('부산');
  await search.press('Enter');
  await expect
    .poll(() =>
      queries.some((q) => new URLSearchParams(q).get('keyword') === '부산')
    )
    .toBe(true);
  await expect(page).not.toHaveURL(/regionId=/);
  await expect(page.getByText('조건에 맞는 코스가 없어요.')).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  ).toBe(true);
});

test('1023px에서 기존 모바일 검색 화면이 열린다', async ({ page }) => {
  await page.setViewportSize({ width: 1023, height: 800 });
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    return route.fulfill({
      json: {
        result:
          url.pathname === '/api/v1/regions'
            ? { regions: [] }
            : { items: [], hasNext: false, cursorId: 0, cursorValue: '' },
      },
    });
  });
  await page.goto('/local-course/search?keyword=%EA%B0%95%EB%A6%89');
  await expect(page.getByLabel('지역명 또는 도시명 검색')).toHaveValue('강릉');
  await expect(
    page.getByRole('heading', { name: /내가 아는 숨은 명소/ })
  ).toHaveCount(0);
});
