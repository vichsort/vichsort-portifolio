import type { Ref } from 'vue';
import type { Router } from 'vue-router';
import { content } from '../content/index.ts';
import i18n from '../i18n/index.js';
import { isLang } from '../i18n/languages.js';
import { isCollecting } from './consent.ts';
import { ENDPOINT, type Props } from './contract.ts';
import { describePage, eventsWithin } from './navigation.ts';
import {
  buildSession,
  createSessionStore,
  readAcquisition,
  viewportStep,
  type Acquisition,
} from './session.ts';
import { createTracker, type Tracker } from './tracker.ts';

/**
 * The site's own analytics (ADR 0015, docs/analytics.md): what visitors open and click, by
 * graph node. Nothing here may affect the site, so every way in swallows its errors.
 */

// Wait before sending, so a page view and what follows it go in one request
const SEND_DELAY_MS = 1000;

let tracker: Tracker | null = null;

const quietly = (run: () => void) => {
  try {
    run();
  } catch {
    // The visit goes uncounted, and the site goes on
  }
};

// Same cast as in src/router/index.ts: vue-i18n's types do not see legacy: false from here
const locale = () => (i18n.global.locale as unknown as Ref<string>).value;
const isNode = (id: string) => content.node(id) !== null;

/** Only a stored language is a choice; without one, it came from the browser (core/i18n). */
const isLangChosen = () => isLang(localStorage.getItem('user-lang'));

const newSession = (acquisition: Acquisition) =>
  buildSession(
    {
      id: crypto.randomUUID(),
      lang: locale(),
      langChosen: isLangChosen(),
      theme:
        document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
      viewport: viewportStep(window.innerWidth),
    },
    { browserLang: navigator.language, ...acquisition },
  );

function send(body: string) {
  // As text, not a Blob: the API reads the body whatever its type, and tests can see it
  if (navigator.sendBeacon?.(ENDPOINT, body)) return;
  fetch(ENDPOINT, { method: 'POST', body, keepalive: true }).catch(() => {});
}

/** Starts collecting. Called by main.js once the app is mounted, with the first page on screen. */
export function startAnalytics(router: Router) {
  quietly(() => {
    let acquisition = readAcquisition(location.href, document.referrer);

    const started = createTracker({
      now: () => Date.now(),
      newId: () => crypto.randomUUID(),
      isCollecting,
      isVisible: () => document.visibilityState === 'visible',
      sessions: createSessionStore(
        sessionStorage,
        () => Date.now(),
        () => newSession(acquisition),
      ),
      page: () =>
        describePage(
          router.currentRoute.value,
          locale(),
          isNode,
          content.fallback,
        ),
      send,
      later: (run) => setTimeout(() => quietly(run), SEND_DELAY_MS),
    });
    tracker = started;

    // The first navigation ended before this listener existed
    started.page();
    // Only the first session came from outside; one that starts later, in a tab left open, did not
    acquisition = {};

    // Also runs for cancelled navigations and for changes within the page
    router.afterEach((to, from, failure) => {
      if (failure) return;
      quietly(() => {
        const events = eventsWithin(to, from, isNode);
        if (events) events.forEach((event) => started.event(event));
        else started.page();
      });
    });

    document.addEventListener('visibilitychange', () =>
      quietly(() =>
        document.visibilityState === 'hidden'
          ? started.hidden()
          : started.shown(),
      ),
    );
    // Backup for browsers that close a tab without visibilitychange
    window.addEventListener('pagehide', () => quietly(() => started.hidden()));
    window.addEventListener('pageshow', ({ persisted }) => {
      if (persisted) quietly(() => started.shown());
    });
  });
}

/**
 * Records an event on the page on screen. The name is snake_case and needs no registration;
 * never pass anything the visitor typed.
 */
export function trackEvent(
  name: string,
  {
    node,
    target,
    ...props
  }: { node?: string; target?: string } & Partial<Props> = {},
) {
  quietly(() =>
    tracker?.event({
      name,
      node,
      target,
      props: Object.keys(props).length ? (props as Props) : undefined,
    }),
  );
}
