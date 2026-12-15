import type {
  Batch,
  Item,
  Session,
} from '../../src/core/analytics/contract.ts';
import type { Database, Location, SqlValue, Statement } from './types.ts';
import type { Device } from './userAgent.ts';

/** The SQL of the API, over the schema in migrations/. Bound parameters only. */

export interface Visit {
  /** Unix seconds, from the server clock. */
  now: number;
  location: Location;
  device: Device;
}

const RETENTION_SECONDS = 365 * 24 * 60 * 60;
const PURGE_LIMIT = 50;
const MAX_PLACE = 100;

const place = (name: string | undefined) => name?.slice(0, MAX_PLACE) || null;

const insert = (
  db: Database,
  table: string,
  row: Record<string, SqlValue | undefined>,
): Statement => {
  const columns = Object.keys(row);
  // Table and column names are the literals below, never input
  return db
    .prepare(
      `INSERT OR IGNORE INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    )
    .bind(...Object.values(row).map((value) => value ?? null));
};

// Every batch brings the session, so a lost first message does not orphan the rest;
// the first one to arrive is the one that stays
const insertSession = (
  db: Database,
  session: Session,
  { now, location, device }: Visit,
) =>
  insert(db, 'sessions', {
    id: session.id,
    started_at: now,
    source: session.utm?.source?.toLowerCase() || session.referrer || 'direct',
    referrer: session.referrer,
    utm_source: session.utm?.source,
    utm_medium: session.utm?.medium,
    utm_campaign: session.utm?.campaign,
    utm_term: session.utm?.term,
    utm_content: session.utm?.content,
    country: place(location.country),
    region: place(location.region),
    city: place(location.city),
    device: device.device,
    browser: device.browser,
    os: device.os,
    viewport: session.viewport,
    lang: session.lang,
    lang_chosen: session.langChosen ? 1 : 0,
    browser_lang: session.browserLang,
    theme: session.theme,
  });

function writeItem(
  db: Database,
  sessionId: string,
  item: Item,
  now: number,
): Statement {
  switch (item.type) {
    case 'view':
      return insert(db, 'views', {
        id: item.id,
        session_id: sessionId,
        at: now,
        route: item.route,
        node_id: item.node,
        ref_id: item.ref,
        path: item.path,
        lang: item.lang,
        text_lang: item.textLang,
      });
    case 'time':
      // Running totals: a late or repeated message never lowers the count
      return db
        .prepare(
          'UPDATE views SET seconds = ?1 WHERE id = ?2 AND session_id = ?3 AND seconds < ?1',
        )
        .bind(item.seconds, item.view, sessionId);
    case 'event':
      return insert(db, 'events', {
        session_id: sessionId,
        view_id: item.view,
        at: now,
        name: item.name,
        node_id: item.node,
        target: item.target,
        props: item.props && JSON.stringify(item.props),
      });
  }
}

/** Writes a batch, whole or not at all. */
export const saveBatch = (
  db: Database,
  { session, items }: Batch,
  visit: Visit,
) =>
  db.batch([
    insertSession(db, session, visit),
    ...items.map((item) => writeItem(db, session.id, item, visit.now)),
  ]);

/** Deletes a few sessions past 12 months; the cascade takes their views and events. */
export const purgeExpired = (db: Database, now: number) =>
  db
    .prepare(
      'DELETE FROM sessions WHERE id IN (SELECT id FROM sessions WHERE started_at < ? LIMIT ?)',
    )
    .bind(now - RETENTION_SECONDS, PURGE_LIMIT)
    .run();

/** Fails when the database does not answer or the migration was not applied. */
export const ping = (db: Database) =>
  db.prepare('SELECT id FROM sessions LIMIT 1').first();
