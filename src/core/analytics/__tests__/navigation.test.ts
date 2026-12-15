import { describe, expect, it } from 'vitest';
import { describePage, eventsWithin, type Route } from '../navigation.ts';

const NODES = new Set(['plante', 'vue', 'aws', 'cert', '2023-foto']);
const isNode = (id: string) => NODES.has(id);

const at = (path: string, rest: Partial<Route> = {}): Route => ({
  name: 'certifications',
  path,
  hash: '',
  query: {},
  params: {},
  ...rest,
});
const CERTS = '/certifications';

// The photo has no text in Italian
const fallback = (id: string, lang: string) =>
  id === '2023-foto' && lang === 'it' ? 'en' : null;
const describeIn = (lang: string, route: Route) =>
  describePage(route, lang, isNode, fallback);

describe('describePage', () => {
  it.each([
    [
      'a project',
      at('/projects/plante', {
        name: 'project-detail',
        params: { slug: 'plante' },
      }),
      { route: 'project-detail', node: 'plante' },
    ],
    [
      'a photo',
      at('/gallery/2023-foto', {
        name: 'gallery-detail',
        params: { id: '2023-foto' },
      }),
      { route: 'gallery-detail', node: '2023-foto' },
    ],
    [
      'a certification by the hash',
      at(CERTS, { hash: '#cert' }),
      { route: 'certifications', node: 'cert' },
    ],
    [
      'a filtered listing',
      at(CERTS, { query: { ref: 'aws' } }),
      { route: 'certifications', ref: 'aws' },
    ],
    [
      'a broken link, without its query',
      at('/old', { name: 'not-found', query: { token: 'x' } }),
      { route: 'not-found', path: '/old' },
    ],
  ])('%s', (_, route, page) => {
    expect(describeIn('pt', route)).toEqual({ lang: 'pt', ...page });
  });

  it('marks the language of a text that fell back', () => {
    const photo = at('/gallery/2023-foto', { params: { id: '2023-foto' } });
    expect(describeIn('it', photo).textLang).toBe('en');
    expect(describeIn('pt', photo).textLang).toBeUndefined();
  });

  it('ids out of the graph are left out', () => {
    const page = describeIn(
      'pt',
      at('/projects/nope', {
        params: { slug: 'nope' },
        hash: '#%E0%A4%A',
        query: { ref: ['aws', 'vue'] },
      }),
    );
    expect(page).toEqual({ lang: 'pt', route: 'certifications' });
  });

  it('an e-mail in a mistyped address stays out', () => {
    const lost = at('/mailto:ana@example.com', { name: 'not-found' });
    expect(describeIn('pt', lost).path).toBe('/(email)');
  });
});

describe('eventsWithin', () => {
  const within = (to: Partial<Route>, from: Partial<Route> = {}) =>
    eventsWithin(at(CERTS, to), at(CERTS, from), isNode);

  it('another path is a page, not an event', () => {
    expect(eventsWithin(at('/graph'), at(CERTS), isNode)).toBeNull();
  });

  it('the hash of a node opens it; closing or another anchor records nothing', () => {
    expect(within({ hash: '#cert' })).toEqual([
      { name: 'node_open', node: 'cert' },
    ]);
    expect(within({}, { hash: '#cert' })).toEqual([]);
    expect(within({ hash: '#top' })).toEqual([]);
  });

  it('a new filter; clearing it records nothing', () => {
    expect(within({ query: { ref: 'vue' } })).toEqual([
      { name: 'ref_filter', node: 'vue' },
    ]);
    expect(within({}, { query: { ref: 'vue' } })).toEqual([]);
    expect(within({ query: { ref: 'nope' } })).toEqual([]);
  });

  it('a dialog opened over a filter is only the dialog', () => {
    const query = { ref: 'aws' };
    expect(within({ hash: '#cert', query }, { query })).toEqual([
      { name: 'node_open', node: 'cert' },
    ]);
  });
});
