import { expect, test, type Page } from '@playwright/test';

/**
 * Animations (n28): the system decides only on the first visit; after that the
 * animations switch wins, both ways. All CSS checks html.motion-off.
 */

const KEY = 'user-animations-enabled';

async function open(
  page: Page,
  {
    system,
    saved,
  }: { system: 'reduce' | 'no-preference'; saved?: 'true' | 'false' },
) {
  await page.emulateMedia({ reducedMotion: system });
  if (saved)
    await page.addInitScript(
      ([key, value]) => localStorage.setItem(key, value),
      [KEY, saved],
    );
  await page.goto('/contact');
  await expect(page.locator('.loading-screen')).toHaveCount(0);
}

// Transition duration of a channel row: 0.01ms (1e-05s) when motion is off
const cardTransition = (page: Page) =>
  page
    .locator('.index-link')
    .first()
    .evaluate((el) => getComputedStyle(el).transitionDuration);

const motionOff = (page: Page) =>
  page.evaluate(() =>
    document.documentElement.classList.contains('motion-off'),
  );

test('first visit with reduced motion in the system: no animation, and the choice is saved', async ({
  page,
}) => {
  await open(page, { system: 'reduce' });
  expect(await motionOff(page)).toBe(true);
  expect(await cardTransition(page)).toBe('1e-05s');
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBe(
    'false',
  );
});

test('the switch turned on wins over the system reduced motion', async ({
  page,
}) => {
  await open(page, { system: 'reduce', saved: 'true' });
  expect(await motionOff(page)).toBe(false);
  expect(await cardTransition(page)).not.toBe('1e-05s');
});

test('the switch turned off holds even with no system preference', async ({
  page,
}) => {
  await open(page, { system: 'no-preference', saved: 'false' });
  expect(await motionOff(page)).toBe(true);
});

test('the switch applies at once, without a reload', async ({ page }) => {
  await open(page, { system: 'reduce' });
  await page
    .getByRole('button', { name: /configura|settings/i })
    .first()
    .click();
  const toggle = page.locator('.toggle-btn[aria-pressed]');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(await motionOff(page)).toBe(false);
  await toggle.click();
  expect(await motionOff(page)).toBe(true);
});
