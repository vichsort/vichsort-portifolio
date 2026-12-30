import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * Testimonials on the home page: every card has the same height, and a text that
 * does not fit opens whole in a dialog.
 */

for (const lang of ['pt', 'en', 'es', 'it']) {
  test(`a long testimonial opens whole in the dialog (${lang})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(
      (value) => localStorage.setItem('user-lang', value),
      lang,
    );
    await page.goto('/');
    await expect(page.locator('.loading-screen')).toHaveCount(0);

    const cards = page.locator('.carousel-track .testimonial-card');
    const short = cards.filter({ hasText: 'JOÃO S.' });
    const long = cards.filter({ hasText: 'PIETRO P.' });
    const more = long.locator('.view-more');
    const dialog = page.getByRole('dialog');

    await expect(more).toBeVisible();
    await expect(short.locator('.view-more')).toHaveCount(0);

    const text = await long.locator('.quote-text').innerText();
    await more.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName('PIETRO P.');
    await expect(dialog.locator('.quote-text')).toHaveText(text);

    const { violations } = await new AxeBuilder({ page })
      .include('.testimonials-container')
      .analyze();
    expect(violations.map((v) => v.id)).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(more).toBeFocused();
  });
}
