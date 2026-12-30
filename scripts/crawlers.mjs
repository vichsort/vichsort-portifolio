/**
 * What crawlers read besides the pages (a28): robots.txt and sitemap.xml.
 * meta.mjs writes them after the build from the routes it builds, so a new page
 * or project enters the sitemap on its own; dist.mjs checks them.
 */

/**
 * Indexing allowed, training not: the same choice as LICENSE, which does not
 * allow republishing the site. Content-Signal comes from Cloudflare's Content
 * Signals Policy; crawlers that do not know it skip the line.
 */
export const robotsTxt = (site) =>
  [
    'User-agent: *',
    'Content-Signal: search=yes, ai-train=no',
    'Allow: /',
    '',
    `Sitemap: ${site}/sitemap.xml`,
    '',
  ].join('\n');

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/** No lastmod: a date that changes on every deploy is worse than none. */
export const sitemapXml = (site, paths) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((path) => `  <url><loc>${escapeXml(site + path)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');

/** Problems of robots.txt, or an empty list. */
export function checkRobots(text, site) {
  const problems = [];
  if (!/^User-agent: \*$/m.test(text))
    problems.push('no "User-agent: *" group');
  if (/^Disallow: \/\s*$/m.test(text))
    problems.push('"Disallow: /" blocks the whole site');
  if (!text.includes(`Sitemap: ${site}/sitemap.xml`))
    problems.push(`no "Sitemap: ${site}/sitemap.xml"`);
  return problems;
}

/** Problems of sitemap.xml against the routes that must be in it, or an empty list. */
export function checkSitemap(xml, site, paths) {
  const listed = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) =>
    m[1].replace(/&amp;/g, '&'),
  );
  const expected = paths.map((path) => site + path);
  return [
    ...expected
      .filter((url) => !listed.includes(url))
      .map((url) => `missing ${url}`),
    ...listed
      .filter((url) => !expected.includes(url))
      .map((url) => `unknown ${url}`),
  ];
}
