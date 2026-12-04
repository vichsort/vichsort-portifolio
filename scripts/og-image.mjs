#!/usr/bin/env node
/**
 * Draws the default link preview image (s11), public/images/og-default.png, and
 * the iOS home screen icon, public/images/apple-touch-icon.png.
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

// The same drawing at two sizes: the link preview and the iOS home screen icon (a28)
const IMAGES = [
  { file: 'og-default.png', width: 1200, height: 630, cell: 56 },
  { file: 'apple-touch-icon.png', width: 180, height: 180, cell: 36 },
];

// p (purple), b (blue), k (ink), empty: the same drawing as NeatLogo.vue
const CELLS = ['', 'p', 'k', 'k', '', 'k', 'p', 'b', ''];

const html = ({ width, height, cell }) => `<!doctype html>
<style>
  html, body { margin: 0; width: ${width}px; height: ${height}px; background: #080711; }
  body { display: grid; place-items: center; }
  .logo { display: grid; grid-template-columns: repeat(3, ${cell}px); grid-template-rows: repeat(3, ${cell}px); }
  .p { background: #5d1de7; }
  .b { background: #3a31d8; }
  .k { background: #f8fafc; }
</style>
<div class="logo">${CELLS.map((c) => `<span class="${c}"></span>`).join('')}</div>`;

const browser = await chromium.launch();
for (const image of IMAGES) {
  const out = fileURLToPath(
    new URL(`../public/images/${image.file}`, import.meta.url),
  );
  const page = await browser.newPage({
    viewport: { width: image.width, height: image.height },
  });
  await page.setContent(html(image));
  await page.screenshot({ path: out });
  await page.close();
  console.log(`og-image: ${out}`);
}
await browser.close();
