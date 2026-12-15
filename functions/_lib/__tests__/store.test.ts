import { beforeEach, describe, expect, it } from 'vitest';
import {
  SESSION_ID,
  VIEW_ID,
  batch,
  session,
} from '../../../src/core/analytics/__tests__/batch.ts';
import type { Batch } from '../../../src/core/analytics/contract.ts';
import { ping, purgeExpired, saveBatch } from '../store.ts';
import { openDatabase } from './database.ts';

const NOW = 1_800_000_000;
const DAY = 24 * 60 * 60;
const visit = {
  now: NOW,
  location: { country: 'BR', region: 'Santa Catarina', city: 'Concórdia' },
  device: { device: 'desktop', browser: 'Firefox', os: 'Linux' } as const,
};

let database: ReturnType<typeof openDatabase>;
beforeEach(() => {
  database = openDatabase();
});

const save = (changes: Partial<Batch> = {}, when = {}) =>
  saveBatch(database.db, batch(changes), { ...visit, ...when });
const time = (seconds: number, view = VIEW_ID) =>
  ({ type: 'time', view, seconds }) as const;
const seconds = () => database.rows('SELECT seconds FROM views');

describe('saveBatch', () => {
  it('writes the session, the view with its time and the event', async () => {
    await save();
    expect(database.rows('SELECT * FROM sessions')).toEqual([
      {
        id: SESSION_ID,
        started_at: NOW,
        source: 'linkedin',
        referrer: 'www.linkedin.com',
        utm_source: 'linkedin',
        utm_medium: null,
        utm_campaign: 'launch',
        utm_term: null,
        utm_content: null,
        country: 'BR',
        region: 'Santa Catarina',
        city: 'Concórdia',
        device: 'desktop',
        browser: 'Firefox',
        os: 'Linux',
        viewport: '1440+',
        lang: 'pt',
        lang_chosen: 0,
        browser_lang: 'pt-BR',
        theme: 'dark',
      },
    ]);
    expect(database.rows('SELECT * FROM views')).toEqual([
      {
        id: VIEW_ID,
        session_id: SESSION_ID,
        at: NOW,
        route: 'project-detail',
        node_id: 'plante',
        ref_id: null,
        path: null,
        lang: 'pt',
        text_lang: null,
        seconds: 42,
      },
    ]);
    expect(database.rows('SELECT * FROM events')).toEqual([
      {
        id: 1,
        session_id: SESSION_ID,
        view_id: VIEW_ID,
        at: NOW,
        name: 'github_click',
        node_id: 'plante',
        target: 'github.com/vichsort/plante',
        props: null,
      },
    ]);
  });

  it.each([
    ['utm_source first', { utm: { source: 'LinkedIn' } }, 'linkedin'],
    ['then the referrer', { utm: undefined }, 'www.linkedin.com'],
    ['then direct', { utm: undefined, referrer: undefined }, 'direct'],
  ])('source: %s', async (_, changes, source) => {
    await save({ session: session(changes) });
    expect(database.rows('SELECT source FROM sessions')).toEqual([{ source }]);
  });

  it('a later batch never overwrites the session', async () => {
    await save();
    await save(
      { session: session({ lang: 'en', utm: { source: 'other' } }) },
      { now: NOW + 60 },
    );
    expect(
      database.rows('SELECT started_at, source, lang FROM sessions'),
    ).toEqual([{ started_at: NOW, source: 'linkedin', lang: 'pt' }]);
  });

  it('with the first message lost, the next one brings the session', async () => {
    await save({
      items: [{ type: 'event', view: VIEW_ID, name: 'contact_sent' }],
    });
    expect(
      database.rows(
        'SELECT name, source FROM events JOIN sessions ON sessions.id = session_id',
      ),
    ).toEqual([{ name: 'contact_sent', source: 'linkedin' }]);
  });

  it('keeps the largest time, in any order of arrival', async () => {
    await save();
    await save({ items: [time(90)] });
    await save({ items: [time(60)] });
    expect(seconds()).toEqual([{ seconds: 90 }]);
  });

  it('a session does not touch the views of another', async () => {
    await save();
    await save({
      session: session({ id: '11111111-1111-4111-8111-111111111111' }),
      items: [time(9999)],
    });
    expect(seconds()).toEqual([{ seconds: 42 }]);
  });

  it('a view sent twice counts once', async () => {
    const items = batch().items.slice(0, 1);
    await save({ items });
    await save({ items });
    expect(database.rows('SELECT id FROM views')).toHaveLength(1);
  });

  it('a place may be unknown, and props are kept as JSON', async () => {
    await save(
      {
        items: [
          { type: 'event', view: VIEW_ID, name: 'test', props: { n: 1 } },
        ],
      },
      { location: { country: 'BR' } },
    );
    expect(database.rows('SELECT country, region, city FROM sessions')).toEqual(
      [{ country: 'BR', region: null, city: null }],
    );
    expect(database.rows('SELECT props FROM events')).toEqual([
      { props: '{"n":1}' },
    ]);
  });

  it('text is only ever a value', async () => {
    const target = "x'); DROP TABLE sessions; --";
    await save({
      items: [{ type: 'event', view: VIEW_ID, name: 'test', target }],
    });
    expect(database.rows('SELECT target FROM events')).toEqual([{ target }]);
  });
});

describe('purgeExpired', () => {
  it('deletes sessions past 12 months, with their views and events', async () => {
    await save({}, { now: NOW - 366 * DAY });
    const recent = '11111111-1111-4111-8111-111111111111';
    await save(
      { session: session({ id: recent }), items: [time(1)] },
      { now: NOW - 364 * DAY },
    );

    await purgeExpired(database.db, NOW);

    expect(database.rows('SELECT id FROM sessions')).toEqual([{ id: recent }]);
    expect(database.rows('SELECT id FROM views')).toEqual([]);
    expect(database.rows('SELECT id FROM events')).toEqual([]);
  });
});

describe('ping', () => {
  it('fails without the migration', async () => {
    await expect(ping(database.db)).resolves.toBeNull();
    await expect(ping(openDatabase({ migrated: false }).db)).rejects.toThrow();
  });
});
