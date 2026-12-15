import { expect, test, type Page } from '@playwright/test';

/**
 * Language of the first visit: the browser's, or English when the site does not have it.
 * Only a choice made on the site is stored, and from then on it wins.
 */

const KEY = 'user-lang';

// The contact page title in each language
const TITLES = {
  pt: 'Vamos Conversar?',
  en: "Let's Connect",
  es: '¿Hablamos?',
  it: 'Parliamone?',
};

const stored = (page: Page) =>
  page.evaluate((key) => localStorage.getItem(key), KEY);

/** Opens the page and checks its language, and that no other dictionary was downloaded. */
async function expectOpensIn(page: Page, lang: keyof typeof TITLES) {
  const dictionaries = new Set<string>();
  page.on('request', (request) => {
    const match = request.url().match(/\/i18n-(\w\w)-[^/]*\.js$/);
    if (match) dictionaries.add(match[1]);
  });
  await page.goto('/contact');
  await expect(page.locator('h1')).toHaveText(TITLES[lang]);
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
  await page.waitForLoadState('networkidle');
  expect([...dictionaries]).toEqual([lang]);
}

for (const [locale, lang] of [
  ['en-US', 'en'],
  ['pt-BR', 'pt'],
  ['es-419', 'es'],
  ['de-DE', 'en'],
] as const) {
  test.describe(`browser in ${locale}`, () => {
    test.use({ locale });

    test(`first visit opens in ${lang}, and nothing is stored`, async ({
      page,
    }) => {
      await expectOpensIn(page, lang);
      expect(await stored(page)).toBeNull();
    });
  });
}

test.describe('with a language stored', () => {
  test.use({ locale: 'en-US' });

  const store = (page: Page, value: string) =>
    page.addInitScript(([key, lang]) => localStorage.setItem(key, lang), [
      KEY,
      value,
    ] as const);

  test('the stored choice wins over the browser', async ({ page }) => {
    await store(page, 'it');
    await expectOpensIn(page, 'it');
  });

  test('a stored value that is not a language is ignored', async ({ page }) => {
    await store(page, 'xx');
    await expectOpensIn(page, 'en');
  });
});

test.describe('choosing the language already on screen', () => {
  test.use({ locale: 'en-US' });

  test('in the settings: the choice is stored', async ({ page }) => {
    await expectOpensIn(page, 'en');
    await page
      .getByRole('button', { name: /settings/i })
      .first()
      .click();
    await page.getByRole('button', { name: 'English' }).click();
    await expect.poll(() => stored(page)).toBe('en');
  });

  test('in the terminal: the choice is stored', async ({ page }) => {
    // A phone gets a recorded session instead of the prompt
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/terminal');
    const prompt = page.locator('.prompt-input');
    await prompt.fill('lang en');
    await prompt.press('Enter');
    await expect.poll(() => stored(page)).toBe('en');
  });
});
