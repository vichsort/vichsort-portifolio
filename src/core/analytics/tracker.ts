import {
  MAX_BODY_BYTES,
  MAX_ITEMS,
  MAX_SECONDS,
  VERSION,
  parseItem,
  type EventItem,
  type Item,
  type Session,
} from './contract.ts';
import type { PageView } from './navigation.ts';
import type { SessionStore } from './session.ts';

const bytes = (text: string) => new TextEncoder().encode(text).length;

/** The browser, as the tracker sees it. Comes from index.ts, or from a test. */
export interface Surroundings {
  now(): number;
  newId(): string;
  isCollecting(): boolean;
  isVisible(): boolean;
  sessions: SessionStore;
  /** The page on screen, in the language of the moment. */
  page(): PageView;
  send(body: string): void;
  /** Runs soon, not now: what happens together goes in one request. */
  later(run: () => void): void;
}

interface OpenView {
  id: string;
  /** Visible time already counted, in ms. */
  total: number;
  /** Start of the current stretch on screen, or null while hidden. */
  since: number | null;
  /** Seconds in the last message. */
  sent: number;
}

/**
 * Queue, visible time and sending. Knows no DOM and no router: who calls it says what
 * happened (a page, an event, the tab hidden or shown).
 */
export function createTracker(env: Surroundings) {
  let queue: Item[] = [];
  let session: Session | null = null;
  let view: OpenView | null = null;

  function post(items: Item[]) {
    const body = JSON.stringify({ v: VERSION, session, items });
    if (items.length > 1 && bytes(body) > MAX_BODY_BYTES) {
      const half = Math.ceil(items.length / 2);
      post(items.slice(0, half));
      post(items.slice(half));
    } else env.send(body);
  }

  function flush() {
    if (!session || !queue.length) return;
    const items = queue;
    queue = [];
    post(items);
  }

  function push(value: Item) {
    // Whole batches are refused, so what the API would not take stays out
    const item = parseItem(value);
    if (!item) return;
    queue.push(item);
    if (queue.length >= MAX_ITEMS) flush();
    else if (queue.length === 1) env.later(() => canCollect() && flush());
  }

  /** Checked on every call: the switch may have been turned off, here or in another tab. */
  function canCollect(): boolean {
    if (env.isCollecting()) return true;
    queue = [];
    view = null;
    session = null;
    env.sessions.forget();
    return false;
  }

  /** Adds the stretch on screen to the view and queues the new total. */
  function settle() {
    if (!view || view.since === null) return;
    // A tab left open on screen stops counting when its session ends
    const until = Math.min(env.now(), env.sessions.endsAt());
    view.total += Math.max(0, until - view.since);
    view.since = null;
    const seconds = Math.min(Math.round(view.total / 1000), MAX_SECONDS);
    if (seconds <= view.sent) return;
    view.sent = seconds;
    push({ type: 'time', view: view.id, seconds });
  }

  /** Records the page on screen, in the session in progress or in a new one. */
  function begin() {
    settle();
    const next = env.sessions.open();
    // What is queued belongs to the session that ended
    if (next.id !== session?.id) flush();
    session = next;
    view = {
      id: env.newId(),
      total: 0,
      since: env.isVisible() ? env.now() : null,
      sent: 0,
    };
    push({ type: 'view', id: view.id, ...env.page() });
  }

  /** Activity on the page. After 30 idle minutes it is another visit, which starts with a view. */
  function resume() {
    if (view && env.sessions.isAlive()) env.sessions.touch();
    else begin();
  }

  return {
    /** The page changed, or collection was turned back on. */
    page() {
      if (canCollect()) begin();
    },
    event(event: Omit<EventItem, 'type' | 'view'>) {
      if (!canCollect()) return;
      resume();
      push({ type: 'event', view: view!.id, ...event });
    },
    /** The tab was hidden or is closing: possibly the last chance to send. */
    hidden() {
      if (!canCollect()) return;
      settle();
      env.sessions.touch();
      flush();
    },
    shown() {
      if (!canCollect()) return;
      resume();
      view!.since ??= env.now();
    },
  };
}

export type Tracker = ReturnType<typeof createTracker>;
