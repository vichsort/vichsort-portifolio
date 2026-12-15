import { ping } from '../_lib/store.ts';
import type { Context } from '../_lib/types.ts';

/** GET /api/health: 200 when the database answers and has its tables, 503 when not. */
export async function onRequestGet({
  env,
}: Pick<Context, 'env'>): Promise<Response> {
  let ok = false;
  try {
    if (env.DB) {
      await ping(env.DB);
      ok = true;
    }
  } catch (error) {
    console.error('analytics: database unavailable', error);
  }
  return Response.json(
    { ok },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
}
