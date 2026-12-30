import { describe, expect, it } from 'vitest';
import { PAGES } from '@/core/config/pages.js';
import { MAX_ITEMS, parseBatch, parseItem, parseSession } from '../contract.ts';
import { VIEW_ID, batch, session } from './batch.ts';

const view = { type: 'view', id: VIEW_ID, route: 'projects', lang: 'pt' };
const event = { type: 'event', view: VIEW_ID, name: 'github_click' };

describe('parseBatch', () => {
  it('a valid batch comes out as it went in', () => {
    expect(parseBatch(batch())).toEqual(batch());
  });

  it('fields nobody knows are left out', () => {
    const extra = {
      ...batch(),
      session: { ...session(), ip: '10.0.0.1' },
      items: [{ ...view, title: 'Plante' }],
    };
    expect(parseBatch(extra)).toEqual(batch({ items: [view as never] }));
  });

  it.each([
    ['not an object', 'x'],
    ['null', null],
    ['another version', { ...batch(), v: 2 }],
    ['no session', { ...batch(), session: undefined }],
    ['no items', { ...batch(), items: [] }],
    ['items that are not a list', { ...batch(), items: { 0: view } }],
    ['too many items', { ...batch(), items: Array(MAX_ITEMS + 1).fill(view) }],
    [
      'one malformed item among good ones',
      { ...batch(), items: [view, { ...view, route: '' }] },
    ],
  ])('refuses %s', (_, value) => {
    expect(parseBatch(value)).toBeNull();
  });
});

describe('parseSession', () => {
  it('the optional fields may be missing', () => {
    const { id, lang, langChosen, theme, viewport } = session();
    const bare = { id, lang, langChosen, theme, viewport };
    expect(parseSession(bare)).toEqual(bare);
  });

  it.each([
    ['id', 'me'],
    ['lang', 'fr'],
    ['langChosen', 'yes'],
    ['theme', 'sepia'],
    ['viewport', '1920'],
    ['browserLang', '<script>'],
    ['referrer', 'https://www.linkedin.com/feed?x=1'],
    ['utm', { source: 'a'.repeat(101) }],
    ['utm', { source: '' }],
    ['utm', { gclid: 'x' }],
    ['utm', ['linkedin']],
  ])('refuses %s: %j', (field, value) => {
    expect(parseSession({ ...session(), [field]: value })).toBeNull();
  });
});

describe('parseItem', () => {
  it('accepts every page of the site', () => {
    for (const { name } of PAGES)
      expect(parseItem({ ...view, route: name }), name).not.toBeNull();
  });

  it('a path only comes with not-found', () => {
    expect(parseItem({ ...view, path: '/projects' })).toBeNull();
    const lost = { ...view, route: 'not-found', path: '/old' };
    expect(parseItem(lost)).toEqual(lost);
  });

  it('a new event needs no change here', () => {
    expect(parseItem({ ...event, name: 'something_new' })).not.toBeNull();
  });

  it.each([
    ['type', { ...event, type: 'click' }],
    ['type from the prototype', { ...event, type: 'toString' }],
    ['event name', { ...event, name: 'GitHub Click' }],
    ['view id', { ...event, view: 'x' }],
    ['node', { ...event, node: '../etc' }],
    ['long target', { ...event, target: 'a'.repeat(201) }],
    ['negative time', { type: 'time', view: VIEW_ID, seconds: -1 }],
    ['fractional time', { type: 'time', view: VIEW_ID, seconds: 1.5 }],
    ['more than a day', { type: 'time', view: VIEW_ID, seconds: 86401 }],
    ['time as text', { type: 'time', view: VIEW_ID, seconds: '42' }],
  ])('refuses: %s', (_, value) => {
    expect(parseItem(value)).toBeNull();
  });

  it('props are flat, short and few', () => {
    const withProps = (props: unknown) => parseItem({ ...event, props });
    expect(withProps({ from: 'home', count: 2, ok: true })).not.toBeNull();
    expect(withProps({ a_b: { c: 1 } })).toBeNull();
    expect(withProps({ from: 'a'.repeat(101) })).toBeNull();
    expect(withProps({ aa: 1, bb: 1, cc: 1, dd: 1, ee: 1, ff: 1 })).toBeNull();
    expect(withProps({ nan: NaN })).toBeNull();
  });
});
