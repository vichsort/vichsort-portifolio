#!/usr/bin/env node
/**
 * Link previews (s10): runs after `vite build`.
 *
 * Whoever builds the preview (LinkedIn, WhatsApp, Slack, Google) reads only the
 * <head> of the HTML, without running JavaScript. So for each route this script
 * writes a copy of dist/index.html with its own title, description and image:
 * dist/projects/plante.html etc. The app boots the same in all of them.
 *
 * A file per route, not a folder with index.html: Cloudflare Pages serves
 * projects/plante/index.html at /projects/plante/ and answers /projects/plante
 * with a 308 to it, so every canonical and sitemap URL would be a redirect.
 * plante.html is served at /projects/plante, the URL the router uses.
 *
 * - Language: English (bots do not send a language; content without en falls back to pt).
 * - Image: the node cover, copied to dist/og/; without a cover, the logo
 *   (public/images/og-default.png, made by scripts/og-image.mjs).
 * - Absolute URL: SITE_URL from the environment or from core/config/profile.js.
 *
 * It also writes what crawlers read besides the pages (a28): robots.txt, sitemap.xml
 * and 404.html. With 404.html in the build, Cloudflare Pages stops answering every
 * unknown path with the home page and a 200; since every real route has its own
 * file, only a missing one falls through to it.
 *
 * And the content catalog (a31, catalog.mjs) the analytics dashboard reads.
 */
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  writeFile,
} from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBuildQueries } from '../src/core/content/render.ts';
import { DEFAULT_OG_IMAGE, SITE_URL } from '../src/core/config/profile.js';
import {
  PAGES as ROUTES,
  SITE_TITLE,
  pageTitle,
} from '../src/core/config/pages.js';
import { ROOT, load } from './vault.mjs';
import { robotsTxt, sitemapXml } from './crawlers.mjs';
import { CATALOG_FILE, contentIndex } from './catalog.mjs';

const LANG = 'en';
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const SRC = fileURLToPath(new URL('../src/', import.meta.url));

const SITE_DESCRIPTION =
  'Portfolio of Vitor Mignoni: web and app development, data science and software architecture.';

// Fixed pages with their own preview (preview in the pages table); detail pages come from the graph
const PAGES = ROUTES.filter((page) => page.preview);

const siteUrl = (process.env.SITE_URL || SITE_URL || '').replace(/\/$/, '');

/** English UI dictionary: core + modules, merged as in the app's i18n. */
async function messages() {
  const merge = (target, source) => {
    for (const [key, value] of Object.entries(source)) {
      if (value && typeof value === 'object')
        merge((target[key] ??= {}), value);
      else target[key] = value;
    }
    return target;
  };
  const dict = JSON.parse(
    await readFile(join(SRC, `core/i18n/locales/${LANG}.json`), 'utf-8'),
  );
  for (const mod of await readdir(join(SRC, 'modules'))) {
    const file = join(SRC, 'modules', mod, 'locales', `${LANG}.json`);
    if (existsSync(file))
      merge(dict, JSON.parse(await readFile(file, 'utf-8')));
  }
  return (key) => key?.split('.').reduce((node, part) => node?.[part], dict);
}

/** Copies the node cover to dist/og/<folder>/<id>.<ext> and returns the public path. */
async function coverImage(content, id, folder) {
  const cover = content.cover(id);
  if (!cover) return DEFAULT_OG_IMAGE;
  const target = `/og/${folder}/${id}${extname(cover)}`;
  await mkdir(join(DIST, 'og', folder), { recursive: true });
  await copyFile(join(ROOT, cover), join(DIST, target));
  return target;
}

const escape = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');

function headTags({ path, title, description, image }) {
  const absolute = (p) => `${siteUrl}${p}`;
  const url = absolute(path);
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${escape(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:site_name" content="${escape(SITE_TITLE)}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:image" content="${escape(absolute(image))}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(title)}" />`,
    `<meta name="twitter:description" content="${escape(description)}" />`,
    `<meta name="twitter:image" content="${escape(absolute(image))}" />`,
  ].join('\n    ');
}

// Tags the script rewrites: the ones in index.html go out and the route's go in
const SEO_TAG =
  /^[ \t]*(<title>.*<\/title>|<meta (name|property)="(description|og:[^"]+|twitter:[^"]+)"[^>]*>|<link rel="canonical"[^>]*>)\s*\n/gm;

async function writePage(template, page) {
  const html = template
    .replace(SEO_TAG, '')
    .replace(/[ \t]*<\/head>/, `    ${headTags(page)}\n  </head>`);
  const file =
    page.path === '/'
      ? join(DIST, 'index.html')
      : join(DIST, `${page.path}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

const template = await readFile(join(DIST, 'index.html'), 'utf-8');
const t = await messages();
const graph = await load();
const content = createBuildQueries(graph);
const pages = PAGES.map((page) => ({
  path: page.path,
  title: pageTitle(t(page.titleKey), page.name),
  description: t(page.descriptionKey) || SITE_DESCRIPTION,
  image: DEFAULT_OG_IMAGE,
}));

for (const node of content.ofType('project')) {
  const text = content.text(node.id, LANG);
  pages.push({
    path: `/projects/${node.id}`,
    title: pageTitle(text.title || node.id),
    description: text.summary || SITE_DESCRIPTION,
    image: await coverImage(content, node.id, 'projects'),
  });
}

for (const node of content.ofType('photo')) {
  const text = content.text(node.id, LANG);
  pages.push({
    path: `/gallery/${node.id}`,
    title: pageTitle(text.title || node.id),
    description: text.caption || t('gallery_page.subtitle') || SITE_DESCRIPTION,
    image: await coverImage(content, node.id, 'gallery'),
  });
}

for (const page of pages) await writePage(template, page);

// The app boots on it too and the router shows its own not-found page
const notFound = [
  `<title>${escape(pageTitle(t('not_found.subtitle')))}</title>`,
  '<meta name="robots" content="noindex" />',
].join('\n    ');
await writeFile(
  join(DIST, '404.html'),
  template
    .replace(SEO_TAG, '')
    .replace(/[ \t]*<\/head>/, `    ${notFound}\n  </head>`),
);

await writeFile(join(DIST, CATALOG_FILE), JSON.stringify(contentIndex(graph)));

if (siteUrl) {
  await writeFile(join(DIST, 'robots.txt'), robotsTxt(siteUrl));
  await writeFile(
    join(DIST, 'sitemap.xml'),
    sitemapXml(
      siteUrl,
      pages.map((page) => page.path),
    ),
  );
}

console.log(`meta: ${pages.length} pages with link preview`);
if (!siteUrl)
  console.warn(
    'meta: SITE_URL is empty; og:image and og:url come out relative, and many platforms then ignore the image; no robots.txt or sitemap.xml',
  );
