import { beforeEach, describe, expect, it } from 'vitest';
import {
  MAX_BODY_BYTES,
  MAX_ITEMS,
  parseBatch,
  type Batch,
} from '../contract.ts';
import { IDLE_MS, createSessionStore } from '../session.ts';
import { createTracker } from '../tracker.ts';
import { session } from './batch.ts';

/** A tab with a clock of its own: time passes only when the test says so. */
function openTab() {
  const sent: Batch[] = [];
  const stored = new Map<string, string>();
  const timers: Array<() => void> = [];
  let clock = 1_800_000_000_000;
  let ids = 0;
  const newId = () =>
    `00000000-0000-4000-8000-${String(++ids).padStart(12, '0')}`;
  const tab = {
    collecting: true,
    visible: true,
    page: { route: 'home', lang: 'pt' } as {
      route: string;
      lang: string;
      node?: string;
    },
  };

  const tracker = createTracker({
    now: () => clock,
    newId,
    isCollecting: () => tab.collecting,
    isVisible: () => tab.visible,
    sessions: createSessionStore(
      {
        getItem: (key) => stored.get(key) ?? null,
        setItem: (key, value) => stored.set(key, value),
        removeItem: (key) => stored.delete(key),
      },
      () => clock,
      () => session({ id: newId() }),
    ),
    page: () => tab.page,
    send(body) {
      expect(new TextEncoder().encode(body).length).toBeLessThanOrEqual(
        MAX_BODY_BYTES,
      );
      const batch = parseBatch(JSON.parse(body));
      // Whatever leaves the browser is something the API accepts
      expect(batch).not.toBeNull();
      sent.push(batch!);
    },
    later: (run) => timers.push(run),
  });

  return Object.assign(tab, {
    tracker,
    sent,
    stored,
    wait: (seconds: number) => {
      clock += seconds * 1000;
    },
    runTimers: () => timers.splice(0).forEach((run) => run()),
    goTo(route: string, node?: string) {
      tab.page = { route, lang: 'pt', node };
      tracker.page();
    },
    hide() {
      tab.visible = false;
      tracker.hidden();
    },
    show() {
      tab.visible = true;
      tracker.shown();
    },
    items: () => sent.flatMap((batch) => batch.items),
    routes: () =>
      sent
        .flatMap((batch) => batch.items)
        .flatMap((item) => (item.type === 'view' ? [item.route] : [])),
    seconds: () =>
      sent
        .flatMap((batch) => batch.items)
        .flatMap((item) => (item.type === 'time' ? [item.seconds] : [])),
    visits: () => new Set(sent.map((batch) => batch.session.id)).size,
  });
}

let tab: ReturnType<typeof openTab>;
beforeEach(() => {
  tab = openTab();
});

describe('sending', () => {
  it('what happens together goes in one request', () => {
    tab.goTo('projects');
    tab.tracker.event({ name: 'github_click', target: 'github.com/vichsort' });
    expect(tab.sent).toHaveLength(0);
    tab.runTimers();
    expect(tab.sent).toHaveLength(1);
    const [view, event] = tab.items();
    expect(view).toMatchObject({ type: 'view', route: 'projects' });
    expect(event).toMatchObject({
      type: 'event',
      view: (view as { id: string }).id,
      name: 'github_click',
    });
  });

  it('does not wait when the tab is hidden', () => {
    tab.goTo('projects');
    tab.hide();
    expect(tab.routes()).toEqual(['projects']);
    tab.runTimers();
    expect(tab.sent).toHaveLength(1);
  });

  it('never goes over the limits of the API', () => {
    tab.goTo('projects');
    const props = Object.fromEntries(
      ['aa', 'bb', 'cc', 'dd', 'ee'].map((key) => [key, 'é'.repeat(100)]),
    );
    for (let i = 0; i < MAX_ITEMS * 2; i++)
      tab.tracker.event({ name: 'test', target: 'é'.repeat(200), props });
    tab.hide();
    expect(tab.items()).toHaveLength(MAX_ITEMS * 2 + 1);
  });

  it('an event the API would refuse does not take the others down', () => {
    tab.goTo('projects');
    tab.tracker.event({ name: 'Not A Name' });
    tab.tracker.event({ name: 'fine' });
    tab.runTimers();
    expect(tab.items().map(({ type }) => type)).toEqual(['view', 'event']);
  });
});

describe('visible time', () => {
  it('of a page, when the next one opens', () => {
    tab.goTo('home');
    tab.wait(12);
    tab.goTo('projects');
    tab.runTimers();
    const [home, time, projects] = tab.items();
    expect(time).toEqual({
      type: 'time',
      view: (home as { id: string }).id,
      seconds: 12,
    });
    expect(projects).toMatchObject({ type: 'view', route: 'projects' });
  });

  it('hidden time does not count, and the total keeps growing', () => {
    tab.goTo('home');
    tab.wait(10);
    tab.hide();
    tab.wait(300);
    tab.show();
    tab.wait(5);
    tab.hide();
    expect(tab.seconds()).toEqual([10, 15]);
    expect(tab.routes()).toEqual(['home']);
  });

  it('hiding twice (visibilitychange, then pagehide) sends once', () => {
    tab.goTo('home');
    tab.wait(10);
    tab.hide();
    tab.tracker.hidden();
    expect(tab.sent).toHaveLength(1);
  });

  it('a page opened in a background tab counts from when it is seen', () => {
    tab.visible = false;
    tab.goTo('home');
    tab.wait(60);
    tab.show();
    tab.wait(3);
    tab.hide();
    expect(tab.seconds()).toEqual([3]);
  });

  it('a tab forgotten on screen stops at the end of the session', () => {
    tab.goTo('home');
    tab.wait(8 * 60 * 60);
    tab.hide();
    expect(tab.seconds()).toEqual([IDLE_MS / 1000]);
  });
});

describe('session', () => {
  it('the same one across pages', () => {
    tab.goTo('home');
    tab.wait(29 * 60);
    tab.goTo('projects');
    tab.wait(29 * 60);
    tab.goTo('contact');
    tab.hide();
    expect(tab.visits()).toBe(1);
  });

  it('coming back after 30 minutes starts another, with a view of the page', () => {
    tab.goTo('home');
    tab.wait(10);
    tab.hide();
    tab.wait(31 * 60);
    tab.show();
    tab.runTimers();
    expect(tab.visits()).toBe(2);
    expect(tab.routes()).toEqual(['home', 'home']);
  });

  it('a click after 30 idle minutes belongs to the new one, the time to the old one', () => {
    tab.goTo('home');
    tab.runTimers();
    tab.wait(40 * 60);
    tab.tracker.event({ name: 'github_click' });
    tab.runTimers();
    const [first, time, second] = tab.sent;
    expect(time.session.id).toBe(first.session.id);
    expect(time.items).toMatchObject([{ type: 'time', seconds: 30 * 60 }]);
    expect(second.session.id).not.toBe(first.session.id);
    expect(second.items.map(({ type }) => type)).toEqual(['view', 'event']);
  });
});

describe('collection turned off', () => {
  it('sends and stores nothing', () => {
    tab.collecting = false;
    tab.goTo('home');
    tab.tracker.event({ name: 'github_click' });
    tab.hide();
    tab.show();
    tab.runTimers();
    expect(tab.sent).toEqual([]);
    expect(tab.stored.size).toBe(0);
  });

  it('midway: drops what was waiting and forgets the session', () => {
    tab.goTo('home');
    tab.collecting = false;
    tab.runTimers();
    tab.hide();
    expect(tab.sent).toEqual([]);
    expect(tab.stored.size).toBe(0);
  });

  it('turned back on: a new session, from the page on screen', () => {
    tab.goTo('home');
    tab.runTimers();
    tab.collecting = false;
    tab.goTo('projects', undefined);
    tab.collecting = true;
    tab.tracker.page();
    tab.runTimers();
    expect(tab.routes()).toEqual(['home', 'projects']);
    expect(tab.visits()).toBe(2);
  });
});
