#!/usr/bin/env node
/**
 * Draws the default link preview image (s11): public/images/og-default.png.
 *
 * No text, so it works for all four languages: the site's dark background (the default
 * theme) with the NEAT logo in the center, larger than on the site cards, so it does not
 * look like a broken image in a small preview. Centered, it survives WhatsApp's square crop.
 * Colors are the dark theme ones (core/styles/tokens.css), as in index.html.
 *
 *   node scripts/og-image.mjs     (after npx playwright install chromium)
 */
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(
  new URL('../public/images/og-default.png', import.meta.url),
);
const WIDTH = 1200;
const HEIGHT = 630;
const CELL = 56;

// p (purple), b (blue), k (ink), empty: the same drawing as NeatLogo.vue
const CELLS = ['', 'p', 'k', 'k', '', 'k', 'p', 'b', ''];

const html = `<!doctype html>
<style>
  html, body { margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; background: #080711; }
  body { display: grid; place-items: center; }
  .logo { display: grid; grid-template-columns: repeat(3, ${CELL}px); grid-template-rows: repeat(3, ${CELL}px); }
  .p { background: #5d1de7; }
  .b { background: #3a31d8; }
  .k { background: #f8fafc; }
</style>
<div class="logo">${CELLS.map((c) => `<span class="${c}"></span>`).join('')}</div>`;

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
});
await page.setContent(html);
await page.screenshot({ path: OUT });
await browser.close();
console.log(`og-image: ${OUT}`);
