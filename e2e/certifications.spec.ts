import { expect, test, type Page } from '@playwright/test';

/**
 * Certification dialog (n8): opened by the card or by #<id> in the URL, closed by
 * Esc, the close button or Back, with no history entry left behind.
 */

const ID = 'ifc-sepe-2023';

async function open(page: Page, url: string) {
  await page.addInitScript(() => localStorage.setItem('user-lang', 'pt'));
  await page.goto(url);
  await expect(page.locator('.loading-screen')).toHaveCount(0);
}

const dialog = (page: Page) => page.getByRole('dialog');
const trigger = (page: Page) => page.locator(`#${ID} .cert-open`);

test('the card opens the dialog; Esc closes it and focus goes back', async ({
  page,
}) => {
  await open(page, '/certifications');
  await trigger(page).click();

  await expect(dialog(page)).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/certifications#${ID}$`));
  await expect(dialog(page).getByRole('heading', { level: 2 })).toContainText(
    'IFC',
  );
  await expect(dialog(page)).toContainText('10,5 h');
  await expect(dialog(page).locator('.markdown-content li')).toHaveCount(3);

  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL(/\/certifications$/);
  await expect(trigger(page)).toBeFocused();
});

test('Back closes the dialog and leaves no extra entry', async ({ page }) => {
  await open(page, '/certifications');

  await trigger(page).click();
  await expect(dialog(page)).toBeVisible();
  await page.goBack();
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL(/\/certifications$/);

  await trigger(page).click();
  await dialog(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(dialog(page)).toBeHidden();
  await page.goBack();
  // The entry before the page itself: the dialog left nothing in between
  await expect(page).not.toHaveURL(/\/certifications/);
});

test('a link from outside opens the dialog, even with the card filtered out', async ({
  page,
}) => {
  await open(page, `/certifications?ref=aws#${ID}`);
  await expect(page.locator(`#${ID}`)).toHaveCount(0);
  await expect(dialog(page)).toBeVisible();

  await dialog(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL(/\/certifications\?ref=aws$/);
});

test('a hash that is not a certification opens nothing', async ({ page }) => {
  await open(page, '/certifications#nothing-here');
  await expect(page.locator('.cert-card').first()).toBeVisible();
  await expect(dialog(page)).toBeHidden();
});
