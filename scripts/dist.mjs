#!/usr/bin/env node
/**
 * Checks the link previews of the build (a12): runs after `npm run build`.
 *
 * meta.mjs writes one HTML file per route, and whoever builds the preview
 * (LinkedIn, WhatsApp) reads only the <head>. An empty title, a relative image or
 * a cover that was not copied break only the preview, not the site: nobody sees it.
 * Per route:
 *
 * - the page exists (the fixed ones with preview, and one per project and per photo);
 * - one <title>, one description and one og:title, not "undefined" nor empty;
 * - og:url and canonical equal to the route address;
 * - og:image with an absolute URL, and the file inside dist/.
 *
 * And for crawlers (a28): robots.txt pointing to the sitemap, sitemap.xml with
 * exactly those routes, 404.html marked noindex, and _headers. Files with a fixed
 * address (the certificates) must be in dist/ under that address.
 *
 * And the content catalog (a31): every node of the graph, with a title, readable by
 * the dashboard from another origin.
 *
 * And _routes.json (ADR 0015): only /api/* may run a Function. Without it every page
 * would, and count against the daily requests of the free plan.
 *
 * Exits with code 1 if anything fails.
 */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL } from '../src/core/config/profile.js';
import { PAGES } from '../src/core/config/pages.js';
import { load } from './vault.mjs';
import { checkRobots, checkSitemap } from './crawlers.mjs';
import { CATALOG_FILE, checkContentIndex } from './catalog.mjs';
import { fixedPath } from '../src/core/content/fixedFiles.ts';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const siteUrl = (process.env.SITE_URL || SITE_URL || '').replace(/\/$/, '');

const unescape = (value) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');

/** Values of a tag in the <head>: <title> or the content of a meta/link. */
function tagValues(html, name) {
  if (name === 'title')
    return [...html.matchAll(/<title>(.*?)<\/title>/g)].map((m) =>
      unescape(m[1]),
    );
  if (name === 'canonical')
    return [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map(
      (m) => unescape(m[1]),
    );
  const attr = name.startsWith('og:') ? 'property' : 'name';
  return [
    ...html.matchAll(
      new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`, 'g'),
    ),
  ].map((m) => unescape(m[1]));
}

/** Preview problems of a route, or an empty list. */
export function checkPage(html, path, { site, exists }) {
  const problems = [];
  const one = (name) => {
    const values = tagValues(html, name);
    if (values.length !== 1)
      problems.push(`${name}: ${values.length} tags, expected 1`);
    const [value = ''] = values;
    if (!value.trim() || /\b(undefined|null)\b/.test(value))
      problems.push(`${name}: "${value}"`);
    return value;
  };

  one('title');
  one('description');
  one('og:title');
  one('og:description');

  const url = `${site}${path}`;
  if (one('og:url') !== url) problems.push(`og:url differs from ${url}`);
  if (one('canonical') !== url) problems.push(`canonical differs from ${url}`);

  const image = one('og:image');
  if (!/^https?:\/\//.test(image))
    problems.push(`og:image is relative: "${image}"`);
  else if (!image.startsWith(`${site}/`))
    problems.push(`og:image outside the site: "${image}"`);
  else if (!exists(image.slice(site.length)))
    problems.push(`og:image not found in dist: ${image.slice(site.length)}`);

  return problems;
}

/** Problems of _routes.json, or an empty list. */
export function checkRoutes(text) {
  let routes;
  try {
    routes = JSON.parse(text);
  } catch {
    return ['not valid JSON'];
  }
  return routes.version === 1 &&
    JSON.stringify(routes.include) === '["/api/*"]' &&
    JSON.stringify(routes.exclude) === '[]'
    ? []
    : ['must include only /api/*'];
}

async function main() {
  if (!siteUrl) {
    console.log(
      'ERROR  SITE_URL is empty: previews come out with relative URLs',
    );
    process.exit(1);
  }

  const graph = await load();
  const ids = (type) =>
    [...graph.nodes.values()].filter((n) => n.type === type).map((n) => n.id);
  const paths = [
    ...PAGES.filter((page) => page.preview).map((page) => page.path),
    ...ids('project').map((id) => `/projects/${id}`),
    ...ids('photo').map((id) => `/gallery/${id}`),
  ];

  const exists = (path) => existsSync(join(DIST, decodeURI(path)));
  let errors = 0;
  for (const path of paths) {
    const file =
      path === '/' ? join(DIST, 'index.html') : join(DIST, `${path}.html`);
    const problems = existsSync(file)
      ? checkPage(await readFile(file, 'utf-8'), path, {
          site: siteUrl,
          exists,
        })
      : ['page not built'];
    for (const problem of problems) console.log(`ERROR  ${path}: ${problem}`);
    errors += problems.length;
  }

  for (const node of graph.nodes.values()) {
    for (const file of Object.keys(node.assets)) {
      const to = fixedPath(node.type, node.id, file);
      if (to && !exists(`/${to}`)) {
        console.log(`ERROR  /${to}: not copied to dist`);
        errors += 1;
      }
    }
  }

  const read = async (file) =>
    existsSync(join(DIST, file)) ? readFile(join(DIST, file), 'utf-8') : null;
  const fileProblems = {
    'robots.txt': (text) => checkRobots(text, siteUrl),
    'sitemap.xml': (text) => checkSitemap(text, siteUrl, paths),
    '404.html': (html) =>
      html.includes('<meta name="robots" content="noindex" />')
        ? []
        : ['not marked noindex'],
    _headers: (text) => [
      ...(text.includes('/certificates/*\n  X-Robots-Tag: noindex')
        ? []
        : ['certificates not marked noindex']),
      ...(text.includes(`/${CATALOG_FILE}\n  Access-Control-Allow-Origin: *`)
        ? []
        : [`${CATALOG_FILE} not readable from another origin`]),
    ],
    [CATALOG_FILE]: (text) => checkContentIndex(text, graph),
    '_routes.json': checkRoutes,
  };
  for (const [file, check] of Object.entries(fileProblems)) {
    const text = await read(file);
    const problems = text === null ? ['not built'] : check(text);
    for (const problem of problems) console.log(`ERROR  ${file}: ${problem}`);
    errors += problems.length;
  }

  console.log(`dist: ${paths.length} pages with preview; ${errors} error(s)`);
  process.exit(errors ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
