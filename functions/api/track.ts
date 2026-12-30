import {
  MAX_BODY_BYTES,
  parseBatch,
} from '../../src/core/analytics/contract.ts';
import { purgeExpired, saveBatch } from '../_lib/store.ts';
import type { Context } from '../_lib/types.ts';
import { isBot, parseUserAgent } from '../_lib/userAgent.ts';

// Share of the requests that also delete expired sessions: Pages has no scheduled trigger.
// Each takes up to 50, so on average one per request, and a visit is at least one request
const PURGE_SHARE = 0.02;

const answer = (status: number) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

/** The body as text, or null past the limit, without reading the rest of it. */
async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return body + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
}

function parseJson(body: string): unknown {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

/** POST /api/track: validates a batch and writes it (docs/analytics.md, section 3). */
export async function onRequestPost(context: Context): Promise<Response> {
  const { request, env } = context;
  const { headers } = request;
  if (headers.get('Origin') !== new URL(request.url).origin) return answer(403);

  const body = await readBody(request);
  const batch = body ? parseBatch(parseJson(body)) : null;
  if (!batch) return answer(400);

  // The tracker already stays quiet under Global Privacy Control; this holds it for any sender
  const userAgent = headers.get('User-Agent');
  if (!userAgent || isBot(userAgent) || headers.get('Sec-GPC') === '1')
    return answer(204);

  const { DB } = env;
  if (!DB) return answer(503);

  const now = Math.floor(Date.now() / 1000);
  try {
    await saveBatch(DB, batch, {
      now,
      location: request.cf ?? {},
      device: parseUserAgent(userAgent),
    });
  } catch (error) {
    // Past a daily limit of the free plan, D1 fails until midnight UTC
    console.error('analytics: batch not written', error);
    return answer(503);
  }

  if (Math.random() < PURGE_SHARE)
    context.waitUntil(purgeExpired(DB, now).catch(() => {}));
  return answer(204);
}
