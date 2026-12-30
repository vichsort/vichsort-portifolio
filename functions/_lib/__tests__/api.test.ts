import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VIEW_ID, batch } from '../../../src/core/analytics/__tests__/batch.ts';
import { onRequestGet } from '../../api/health.ts';
import { onRequestPost } from '../../api/track.ts';
import type { Database } from '../types.ts';
import { openDatabase } from './database.ts';

const SITE = 'https://vichsort.com';
const FIREFOX =
  'Mozilla/5.0 (X11; Linux x86_64; rv:143.0) Gecko/20100101 Firefox/143.0';

const broken: Database = {
  prepare() {
    throw new Error('daily limit reached');
  },
  batch: () => Promise.reject(new Error('daily limit reached')),
};

let database: ReturnType<typeof openDatabase>;
let waiting: Promise<unknown>[];
beforeEach(() => {
  database = openDatabase();
  waiting = [];
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

/** POST /api/track, answered by the real handler. */
async function track(
  body: unknown,
  {
    headers = {},
    DB = database.db,
  }: { headers?: Record<string, string>; DB?: Database | null } = {},
) {
  const request = new Request(`${SITE}/api/track`, {
    method: 'POST',
    headers: { Origin: SITE, 'User-Agent': FIREFOX, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const response = await onRequestPost({
    request: Object.assign(request, {
      cf: { country: 'BR', city: 'Concórdia' },
    }),
    env: { DB: DB ?? undefined },
    waitUntil: (promise) => waiting.push(promise),
  });
  return response.status;
}

const sessions = () => database.rows('SELECT * FROM sessions');

describe('POST /api/track', () => {
  it('writes a batch, with the location and device the server sees', async () => {
    expect(await track(batch())).toBe(204);
    expect(sessions()).toMatchObject([
      { country: 'BR', region: null, city: 'Concórdia', os: 'Linux' },
    ]);
    expect(database.rows('SELECT seconds FROM views')).toEqual([
      { seconds: 42 },
    ]);
  });

  it('stores neither the IP nor the User-Agent', async () => {
    await track(batch(), { headers: { 'CF-Connecting-IP': '203.0.113.7' } });
    const stored = JSON.stringify([
      sessions(),
      database.rows('SELECT * FROM views'),
      database.rows('SELECT * FROM events'),
    ]);
    expect(stored).not.toContain('203.0.113.7');
    expect(stored).not.toContain('Gecko');
  });

  it.each([
    ['another site', 'https://example.com'],
    ['the same host without TLS', 'http://vichsort.com'],
    ['no origin', ''],
  ])('refuses %s', async (_, origin) => {
    expect(await track(batch(), { headers: { Origin: origin } })).toBe(403);
    expect(sessions()).toEqual([]);
  });

  it.each([
    ['empty', ''],
    ['not JSON', '{'],
    ['malformed', { ...batch(), items: [{ type: 'view', id: VIEW_ID }] }],
    ['over 8 KB', { ...batch(), padding: 'a'.repeat(8 * 1024) }],
  ])('a body that is %s gets 400', async (_, body) => {
    expect(await track(body)).toBe(400);
    expect(sessions()).toEqual([]);
  });

  it.each([
    ['a bot', { 'User-Agent': 'Googlebot/2.1' }],
    ['Global Privacy Control', { 'Sec-GPC': '1' }],
  ])('%s gets 204 and writes nothing', async (_, headers) => {
    expect(await track(batch(), { headers })).toBe(204);
    expect(sessions()).toEqual([]);
  });

  it('answers 503 without the binding, or when the database fails', async () => {
    expect(await track(batch(), { DB: null })).toBe(503);
    expect(await track(batch(), { DB: broken })).toBe(503);
  });

  it('a few requests also delete what expired, after answering', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    await track(batch());
    expect(waiting).toHaveLength(0);
    vi.mocked(Math.random).mockReturnValue(0);
    await track(batch());
    expect(waiting).toHaveLength(1);
    await Promise.all(waiting);
    expect(sessions()).toHaveLength(1);
  });
});

describe('GET /api/health', () => {
  const health = async (DB?: Database) =>
    (await onRequestGet({ env: { DB } })).status;

  it('200 only with the database answering and migrated', async () => {
    expect(await health(database.db)).toBe(200);
    expect(await health(openDatabase({ migrated: false }).db)).toBe(503);
    expect(await health(broken)).toBe(503);
    expect(await health()).toBe(503);
  });
});
