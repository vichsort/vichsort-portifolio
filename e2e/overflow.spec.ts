import { expect, test } from '@playwright/test';
import { PAGES } from '../src/core/config/pages.js';
import { LANGS } from '../src/core/i18n/languages.js';

/**
 * No route scrolls sideways on a phone (n19). The body's overflow-x: hidden
 * hides the overflow on screen, but iOS still lets you drag: the test turns it off
 * to measure the real width. In all four languages, since titles change size.
 */

const ROUTES = [
  ...PAGES.filter((page) => !page.path.includes(':')).map((page) => page.path),
  '/projects/plante',
  '/gallery/hackathon-agro-equipe',
];

for (const lang of LANGS) {
  for (const route of ROUTES) {
    test(`no sideways scroll on ${route} (${lang})`, async ({ page }) => {
      await page.addInitScript(
        (value) => localStorage.setItem('user-lang', value),
        lang,
      );
      await page.goto(route);
      await expect(page.locator('#app .boot')).toHaveCount(0);
      await expect(page.locator('.loading-screen')).toHaveCount(0);
      await page.waitForLoadState('networkidle');
      await page.addStyleTag({
        content: 'html, body { overflow-x: visible !important; }',
      });

      const overflow = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        // What crosses the edge and widens the page: outside a container that scrolls or clips
        // horizontally, and neither fixed (navbar) nor invisible (the desktop nav on a phone)
        const harmless = (el: Element) => {
          if (getComputedStyle(el).visibility === 'hidden') return true;
          for (
            let p: Element | null = el;
            p && p !== document.body;
            p = p.parentElement
          ) {
            const style = getComputedStyle(p);
            if (style.position === 'fixed') return true;
            if (p !== el && style.overflowX !== 'visible') return true;
          }
          return false;
        };
        const offenders = [...document.body.querySelectorAll('*')]
          .filter(
            (el) =>
              el.getBoundingClientRect().right > width + 1 && !harmless(el),
          )
          .map(
            (el) =>
              `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''} → ${Math.round(el.getBoundingClientRect().right)}px`,
          );
        return {
          scrollWidth: document.documentElement.scrollWidth,
          width,
          offenders: offenders.slice(0, 8),
        };
      });

      expect(
        overflow.offenders,
        `width ${overflow.scrollWidth}px in ${overflow.width}px`,
      ).toEqual([]);
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.width);
    });
  }
}
