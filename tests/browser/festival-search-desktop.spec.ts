import { expect, test } from '@playwright/test';

test('행사 검색어와 필터를 반영하고 화면 폭에 맞는 결과를 표시한다', async ({
  page,
}, testInfo) => {
  const requests: string[] = [];
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/v1/contents') {
      requests.push(url.search);
      return route.fulfill({
        json: {
          result: {
            items: [
              {
                contentId: 7,
                title: '강릉 축제',
                thumbnailImageUrl: null,
                regionName: '강원 강릉',
                hashtags: [],
                startDate: '2026.05',
                endDate: '2026.06',
                isLiked: false,
                canManage: false,
              },
            ],
            hasNext: false,
          },
        },
      });
    }
    if (url.pathname === '/api/v1/regions')
      return route.fulfill({ json: { result: { regions: [] } } });
    return route.fulfill({ json: { result: [] } });
  });
  await page.goto('/festival/search?keyword=강릉', {
    waitUntil: 'domcontentloaded',
  });
  await expect(page.getByText('강릉 축제')).toBeVisible();
  if (testInfo.project.name === 'desktop') {
    await expect(
      page.getByRole('heading', { name: '어디로 떠나볼까요?' })
    ).toBeVisible();
    await expect(
      page.getByRole('searchbox', { name: '행사명 또는 지역명 검색' })
    ).toHaveValue('강릉');
    await page.getByRole('button', { name: '축제', exact: true }).click();
    await expect
      .poll(() =>
        requests.some(
          (query) => new URLSearchParams(query).get('category') === 'FESTIVAL'
        )
      )
      .toBe(true);
    const input = page.getByRole('searchbox', {
      name: '행사명 또는 지역명 검색',
    });
    await input.fill('서울');
    await input.press('Enter');
    await expect
      .poll(() =>
        requests.some(
          (query) => new URLSearchParams(query).get('keyword') === '서울'
        )
      )
      .toBe(true);
    await page.goto('/festival/search?region=강릉&regionId=140', {
      waitUntil: 'domcontentloaded',
    });
    await expect
      .poll(() =>
        requests.some(
          (query) => new URLSearchParams(query).get('regionId') === '140'
        )
      )
      .toBe(true);
    await expect(page.getByLabel('행사명 또는 지역명 검색')).toHaveValue(
      '강릉'
    );
    await page.setViewportSize({ width: 1024, height: 900 });
    await expect(
      page.getByRole('heading', { name: '어디로 떠나볼까요?' })
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      )
    ).toBe(true);
    await page.setViewportSize({ width: 1023, height: 900 });
    await expect(
      page.getByRole('heading', { name: '어디로 떠나볼까요?' })
    ).toHaveCount(0);
    await expect(page.getByLabel('행사명 또는 지역명 검색')).toBeVisible();
  } else {
    await expect(
      page.getByRole('heading', { name: '어디로 떠나볼까요?' })
    ).toHaveCount(0);
    await expect(page.getByLabel('행사명 또는 지역명 검색')).toBeVisible();
  }
});
