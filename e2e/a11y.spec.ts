import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PAGES } from '../src/core/config/pages.js';

/**
 * Accessibility audit with axe, one per route (a24): WCAG 2.2 AA plus axe's
 * best practices, in both themes, on a phone and on a desktop. Portuguese only,
 * since no rule here changes with the language.
 */

const ROUTES = [
  ...PAGES.filter((page) => !page.path.includes(':')).map((page) => page.path),
  '/projects/plante',
  '/gallery/hackathon-agro-equipe',
  // With the certification dialog open (n8)
  '/certifications#ifc-sepe-2023',
  '/route-that-does-not-exist',
];

const TAGS = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22aa',
  'best-practice',
];

// Failures the site already had when the audit came in, each with its item in
// PENDENCIAS.md. Delete the line when the item is done, so the rule guards again.
const KNOWN: Record<string, string> = {
  'color-contrast': 'n31',
  'label-content-name-mismatch': 'n32',
  'scrollable-region-focusable': 'n33',
  'nested-interactive': 'n34',
  'target-size': 'n35',
  'heading-order': 'n36',
  'page-has-heading-one': 'n36',
};

const VIEWPORTS = {
  phone: { width: 390, height: 844 },
  desktop: { width: 1280, height: 800 },
};

for (const theme of ['dark', 'light']) {
  for (const [device, viewport] of Object.entries(VIEWPORTS)) {
    test.describe(`${theme}, ${device}`, () => {
      test.use({ viewport });

      for (const route of ROUTES) {
        test(`axe on ${route}`, async ({ page }) => {
          // Reduced motion, so no fade is halfway when axe measures contrast
          await page.emulateMedia({ reducedMotion: 'reduce' });
          await page.addInitScript((value) => {
            localStorage.setItem('user-theme-preference', value);
            localStorage.setItem('user-lang', 'pt');
          }, theme);
          await page.goto(route);
          await expect(page.locator('#app .boot')).toHaveCount(0);
          await expect(page.locator('.loading-screen')).toHaveCount(0);
          await page.waitForLoadState('networkidle');

          const { violations } = await new AxeBuilder({ page })
            .withTags(TAGS)
            .disableRules(Object.keys(KNOWN))
            .analyze();

          const found = violations.map(
            (v) =>
              `${v.id} (${v.impact}): ${v.help}, ${v.nodes.length}x, first at ${v.nodes[0]?.target.join(' ')}`,
          );
          expect(found).toEqual([]);
        });
      }
    });
  }
}
