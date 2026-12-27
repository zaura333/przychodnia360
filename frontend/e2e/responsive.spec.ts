import { expect, test, type Page } from '@playwright/test';

/** Układ: jsdom go nie liczy, więc sprawdzamy w przeglądarce. API jest zamockowane. */
async function signInAsPatient(page: Page) {
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path.endsWith('/auth/refresh')) return route.fulfill({ json: { accessToken: 't' } });
      if (path.endsWith('/me')) {
        return route.fulfill({
          json: {
            userId: 'u1',
            role: 'PATIENT',
            tenantId: 't1',
            tenantName: 'Przychodnia Specjalistyczna Zdrowie Rodzinne',
            patientId: 'p1',
          },
        });
      }
      return route.fulfill({ json: [] });
    },
  );
  await page.goto('/pacjent/wizyty');
  await expect(page.getByRole('heading', { name: 'Moje wizyty' })).toBeVisible();
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const width of [320, 360, 768]) {
  test(`nagłówek jest jednym wierszem i nic nie wystaje w bok (${String(width)} px)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 740 });
    await signInAsPatient(page);
    const header = await page.locator('header').boundingBox();
    expect(header?.height).toBeLessThanOrEqual(80);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.getByRole('button', { name: 'Otwórz menu' }).click();
    const panel = page.getByRole('dialog', { name: 'Menu' });
    await expect(panel.getByRole('link', { name: 'Moje dane' })).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(page.getByRole('button', { name: 'Otwórz menu' })).toBeFocused();
  });
}

test('na szerokim ekranie menu jest w nagłówku, bez przycisku', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await signInAsPatient(page);
  await expect(page.getByRole('navigation', { name: 'Menu główne' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Otwórz menu' })).toBeHidden();
});

test('powiększenie okna zamyka otwarty panel', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await signInAsPatient(page);
  await page.getByRole('button', { name: 'Otwórz menu' }).click();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
});

for (const width of [1024, 1280]) {
  test(`pełne menu mieści się w jednym wierszu (${String(width)} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsPatient(page);
    const header = await page.locator('header').boundingBox();
    expect(header?.height).toBeLessThanOrEqual(80);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
}
