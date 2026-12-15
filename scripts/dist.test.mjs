import { describe, expect, it } from 'vitest';
import { checkPage, checkRoutes } from './dist.mjs';

const SITE = 'https://vichsort.com';

const head = (tags = {}) => {
  const t = {
    title: 'Plante | Vitor',
    description: 'Resumo',
    'og:title': 'Plante | Vitor',
    'og:description': 'Resumo',
    'og:url': `${SITE}/projects/plante`,
    canonical: `${SITE}/projects/plante`,
    'og:image': `${SITE}/og/projects/plante.jpg`,
    ...tags,
  };
  return [
    t.title !== null && `<title>${t.title}</title>`,
    `<meta name="description" content="${t.description}" />`,
    `<meta property="og:title" content="${t['og:title']}" />`,
    `<meta property="og:description" content="${t['og:description']}" />`,
    `<meta property="og:url" content="${t['og:url']}" />`,
    `<link rel="canonical" href="${t.canonical}" />`,
    `<meta property="og:image" content="${t['og:image']}" />`,
  ]
    .filter(Boolean)
    .join('\n');
};

const check = (html, files = ['/og/projects/plante.jpg']) =>
  checkPage(html, '/projects/plante', {
    site: SITE,
    exists: (p) => files.includes(p),
  });

describe('checkPage', () => {
  it('a complete preview passes', () => {
    expect(check(head())).toEqual([]);
  });

  it.each([
    ['empty title', { title: '' }, 'title: ""'],
    [
      'undefined in the title',
      { 'og:title': 'undefined | Vitor' },
      'og:title: "undefined | Vitor"',
    ],
    ['no title', { title: null }, 'title: 0 tags, expected 1'],
    [
      'relative image',
      { 'og:image': '/og/projects/plante.jpg' },
      'og:image is relative: "/og/projects/plante.jpg"',
    ],
    [
      'image from another site',
      { 'og:image': 'https://cdn.x/plante.jpg' },
      'og:image outside the site: "https://cdn.x/plante.jpg"',
    ],
    [
      'url of another route',
      { 'og:url': `${SITE}/projects` },
      `og:url differs from ${SITE}/projects/plante`,
    ],
  ])('%s', (_, tags, problem) => {
    expect(check(head(tags))).toContain(problem);
  });

  it('image without the file in dist', () => {
    expect(check(head(), [])).toEqual([
      'og:image not found in dist: /og/projects/plante.jpg',
    ]);
  });

  it('repeated title', () => {
    expect(check(`<title>Outro</title>\n${head()}`)).toContain(
      'title: 2 tags, expected 1',
    );
  });
});

describe('checkRoutes', () => {
  const routes = (include, exclude = []) =>
    JSON.stringify({ version: 1, include, exclude });

  it('only the API runs a Function', () => {
    expect(checkRoutes(routes(['/api/*']))).toEqual([]);
  });

  it.each([
    ['every page', routes(['/*'])],
    ['a page besides the API', routes(['/api/*', '/projects'])],
    ['part of the API left out', routes(['/api/*'], ['/api/health'])],
    ['nothing', routes([])],
  ])('%s', (_, text) => {
    expect(checkRoutes(text)).toEqual(['must include only /api/*']);
  });

  it('broken file', () => {
    expect(checkRoutes('{')).toEqual(['not valid JSON']);
  });
});
