import { describe, expect, it } from 'vitest';
import {
  checkRobots,
  checkSitemap,
  robotsTxt,
  sitemapXml,
} from './crawlers.mjs';

const SITE = 'https://vichsort.com';
const PATHS = ['/', '/projects', '/projects/plante'];

describe('robots.txt', () => {
  it('what it writes passes its own check', () => {
    expect(checkRobots(robotsTxt(SITE), SITE)).toEqual([]);
  });

  it('allows search and refuses training', () => {
    expect(robotsTxt(SITE)).toContain(
      'Content-Signal: search=yes, ai-train=no',
    );
  });

  it.each([
    [
      'no sitemap',
      'User-agent: *\nAllow: /\n',
      `no "Sitemap: ${SITE}/sitemap.xml"`,
    ],
    [
      'whole site blocked',
      `User-agent: *\nDisallow: /\nSitemap: ${SITE}/sitemap.xml\n`,
      '"Disallow: /" blocks the whole site',
    ],
    [
      'no group for every crawler',
      `Sitemap: ${SITE}/sitemap.xml\n`,
      'no "User-agent: *" group',
    ],
  ])('%s', (_, text, problem) => {
    expect(checkRobots(text, SITE)).toContain(problem);
  });
});

describe('sitemap.xml', () => {
  it('lists every route with the absolute URL', () => {
    const xml = sitemapXml(SITE, PATHS);
    expect(xml).toContain(`<loc>${SITE}/projects/plante</loc>`);
    expect(checkSitemap(xml, SITE, PATHS)).toEqual([]);
  });

  it('a missing route and an unknown one', () => {
    const xml = sitemapXml(SITE, ['/', '/projects', '/old']);
    expect(checkSitemap(xml, SITE, PATHS)).toEqual([
      `missing ${SITE}/projects/plante`,
      `unknown ${SITE}/old`,
    ]);
  });

  it('escapes the URL', () => {
    expect(sitemapXml(SITE, ['/projects?ref=a&b=c'])).toContain(
      `<loc>${SITE}/projects?ref=a&amp;b=c</loc>`,
    );
  });
});
