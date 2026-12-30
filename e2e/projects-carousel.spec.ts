import { expect, test } from '@playwright/test';

/**
 * Projects on the home page: the track opens at the first project. Scroll snap once kept
 * it at the end, because the "see all" card was in the track before the projects.
 */

test('the projects carousel opens at the first project', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.loading-screen')).toHaveCount(0);

  const track = page.locator('.showcase-container .carousel-track');
  await track.scrollIntoViewIfNeeded();
  await expect(track.locator('.see-all-card')).toHaveCount(1);
  expect(await track.evaluate((el) => el.scrollLeft)).toBe(0);
});
