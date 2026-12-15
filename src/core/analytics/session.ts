import {
  MAX_TEXT,
  UTM_FIELDS,
  parseSession,
  type Session,
  type Utm,
  type Viewport,
} from './contract.ts';
import { cleanText } from './text.ts';

/** A visit: one per tab, over after this long with no activity. */
export const IDLE_MS = 30 * 60 * 1000;

const STORAGE_KEY = 'analytics-session';

export type Acquisition = Pick<Session, 'referrer' | 'utm'>;

/** Where the visit came from: UTM fields of the address and host of the external referrer. */
export function readAcquisition(url: string, referrer: string): Acquisition {
  const { searchParams, host } = new URL(url);
  const utm: Utm = {};
  for (const field of UTM_FIELDS) {
    const value = cleanText(searchParams.get(`utm_${field}`), MAX_TEXT);
    if (value) utm[field] = value;
  }
  const from = URL.canParse(referrer) ? new URL(referrer).host : '';
  return {
    ...(from && from !== host && { referrer: from }),
    ...(Object.keys(utm).length > 0 && { utm }),
  };
}

/** Window width in steps: the exact one helps to tell a person apart. */
export function viewportStep(width: number): Viewport {
  if (width < 480) return '<480';
  if (width < 768) return '<768';
  if (width < 1024) return '<1024';
  if (width < 1440) return '<1440';
  return '1440+';
}

/** Leaves the optional fields out if one is odd: the API would refuse every batch of the visit. */
export function buildSession(
  required: Omit<Session, 'browserLang' | 'referrer' | 'utm'>,
  optional: Partial<Session>,
): Session {
  return parseSession({ ...required, ...optional }) ?? required;
}

interface Stored {
  session: Session;
  /** Last activity, in ms. */
  last: number;
}

type SessionStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function read(storage: SessionStorage): Stored | null {
  try {
    const stored = JSON.parse(storage.getItem(STORAGE_KEY) ?? 'null');
    const session = parseSession(stored?.session);
    return session && Number.isFinite(stored.last)
      ? { session, last: stored.last }
      : null;
  } catch {
    return null;
  }
}

/**
 * The session of this tab. It lives in sessionStorage, so a reload continues it and closing
 * the tab ends it; with the storage blocked, in memory.
 */
export function createSessionStore(
  storage: SessionStorage,
  now: () => number,
  create: () => Session,
) {
  let current = read(storage);

  const isAlive = () => current !== null && now() - current.last < IDLE_MS;

  const keep = (session: Session) => {
    current = { session, last: now() };
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch {
      // Memory is enough until the page closes
    }
  };

  return {
    isAlive,
    /** The session in progress, or a new one. Counts as activity. */
    open(): Session {
      const session = isAlive() ? current!.session : create();
      keep(session);
      return session;
    },
    /** Activity: puts off the end of the session, if it has not come yet. */
    touch() {
      if (isAlive()) keep(current!.session);
    },
    /** When the session ends with no further activity, in ms. */
    endsAt: () => (current ? current.last + IDLE_MS : 0),
    forget() {
      current = null;
      try {
        storage.removeItem(STORAGE_KEY);
      } catch {
        // Nothing was stored
      }
    },
  };
}

export type SessionStore = ReturnType<typeof createSessionStore>;
