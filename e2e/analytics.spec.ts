import { expect, test, type Page } from '@playwright/test';
import type {
  Batch,
  EventItem,
  TimeItem,
  ViewItem,
} from '../src/core/analytics/contract.ts';

/**
 * What the browser really sends to /api/track (ADR 0015). Off by default here, as on any
 * address that is not the published site: each test turns it on with the key of the
 * settings switch, and the request is answered before it leaves the browser.
 */

const KEY = 'user-analytics-enabled';

test.use({ locale: 'pt-BR' });

/** Opens the page with collection on and returns everything it sends, as it arrives. */
async function open(
  page: Page,
  url: string,
  {
    enabled = 'true' as string | null,
    status = 204,
    referer = undefined as string | undefined,
  } = {},
) {
  const sent: Batch[] = [];
  await page.route('**/api/track', (route) => {
    sent.push(JSON.parse(route.request().postData() ?? 'null'));
    return route.fulfill({ status });
  });
  if (enabled !== null)
    await page.addInitScript(
      ([key, value]) => {
        // Only the first load: afterwards the switch may have changed it
        if (localStorage.getItem(key) === null)
          localStorage.setItem(key, value);
      },
      [KEY, enabled],
    );
  await page.goto(url, { referer });
  await ready(page);

  const items = () => sent.flatMap((batch) => batch.items);
  return {
    sent,
    views: () =>
      items().filter((item): item is ViewItem => item.type === 'view'),
    events: () =>
      items().filter((item): item is EventItem => item.type === 'event'),
    times: () =>
      items().filter((item): item is TimeItem => item.type === 'time'),
  };
}

async function ready(page: Page) {
  await expect(page.locator('#app .boot')).toHaveCount(0);
  await expect(page.locator('.loading-screen')).toHaveCount(0);
}

/** Navigates as a link inside the site does. Several targets leave together: the last one wins. */
const push = (page: Page, ...targets: string[]) =>
  page.evaluate(async (paths) => {
    const app = document.querySelector('#app') as unknown as {
      __vue_app__: {
        config: {
          globalProperties: {
            $router: { push: (to: string) => Promise<unknown> };
          };
        };
      };
    };
    const { $router } = app.__vue_app__.config.globalProperties;
    await Promise.all(paths.map((path) => $router.push(path)));
  }, targets);

/** Hides or shows the tab. Playwright keeps every tab visible, so the state is overridden. */
const setVisibility = (page: Page, state: 'hidden' | 'visible') =>
  page.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', {
      value,
      configurable: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);

/** Sends what is waiting, so the test can tell that something was not recorded. */
async function flush(page: Page) {
  await setVisibility(page, 'hidden');
  await setVisibility(page, 'visible');
}

test.describe('page views', () => {
  test('first load: one session and one view, with where it came from', async ({
    page,
  }) => {
    const { sent, views } = await open(
      page,
      '/projects/plante?utm_source=linkedin&utm_campaign=launch',
      { referer: 'https://www.linkedin.com/feed/' },
    );
    await expect.poll(() => sent.length).toBe(1);

    expect(views()).toEqual([
      {
        type: 'view',
        id: expect.any(String),
        route: 'project-detail',
        node: 'plante',
        lang: 'pt',
      },
    ]);
    expect(sent[0].session).toEqual({
      id: expect.any(String),
      lang: 'pt',
      langChosen: false,
      theme: expect.stringMatching(/^(dark|light)$/),
      viewport: '<480',
      browserLang: 'pt-BR',
      referrer: 'www.linkedin.com',
      utm: { source: 'linkedin', campaign: 'launch' },
    });
    expect(await page.context().cookies()).toEqual([]);
  });

  test('a stored language is a choice', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('user-lang', 'it'));
    const { sent } = await open(page, '/contact');
    await expect.poll(() => sent.length).toBe(1);
    expect(sent[0].session).toMatchObject({ lang: 'it', langChosen: true });
  });

  test('page change: another view, in the same session', async ({ page }) => {
    const { sent, views } = await open(page, '/projects');
    await push(page, '/contact');
    await expect.poll(() => views().length).toBe(2);

    expect(views().map(({ route }) => route)).toEqual(['projects', 'contact']);
    expect(new Set(sent.map(({ session }) => session.id)).size).toBe(1);
  });

  test('cancelled and repeated navigations record nothing', async ({
    page,
  }) => {
    const { views, events } = await open(page, '/projects');
    await push(page, '/graph', '/contact');
    await push(page, '/contact');
    await flush(page);
    expect(views().map(({ route }) => route)).toEqual(['projects', 'contact']);
    expect(events()).toEqual([]);
  });

  test('a broken link keeps the address', async ({ page }) => {
    const { views } = await open(page, '/no-such-page?token=secret');
    await expect.poll(() => views().length).toBe(1);
    expect(views()[0]).toMatchObject({
      route: 'not-found',
      path: '/no-such-page',
    });
  });

  test('a reload continues the session, another tab starts its own', async ({
    page,
    context,
  }) => {
    const first = await open(page, '/contact');
    await expect.poll(() => first.sent.length).toBe(1);
    await page.reload();
    await ready(page);
    await expect.poll(() => first.views().length).toBe(2);

    const other = await open(await context.newPage(), '/contact');
    await expect.poll(() => other.sent.length).toBe(1);

    const ids = new Set(first.sent.map(({ session }) => session.id));
    expect(ids.size).toBe(1);
    expect(ids).not.toContain(other.sent[0].session.id);
  });
});

test.describe('changes within a page', () => {
  test('a certification dialog is node_open, not a view', async ({ page }) => {
    const id = 'ifc-sepe-2023';
    const { views, events } = await open(page, '/certifications');
    await page.locator(`#${id} .cert-open`).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await flush(page);

    expect(views()).toHaveLength(1);
    expect(events()).toEqual([
      { type: 'event', view: views()[0].id, name: 'node_open', node: id },
    ]);
  });

  test('a filter is ref_filter, and clearing it is nothing', async ({
    page,
  }) => {
    const { views, events } = await open(page, '/projects');
    await push(page, '/projects?ref=vue');
    await push(page, '/projects');
    await flush(page);

    expect(views()).toHaveLength(1);
    expect(events()).toMatchObject([{ name: 'ref_filter', node: 'vue' }]);
  });

  test('opened by the address, they belong to the view', async ({ page }) => {
    const { views, events } = await open(
      page,
      '/certifications?ref=aws#ifc-sepe-2023',
    );
    await expect.poll(() => views().length).toBe(1);
    expect(views()[0]).toMatchObject({ node: 'ifc-sepe-2023', ref: 'aws' });
    expect(events()).toEqual([]);
  });
});

test.describe('visible time', () => {
  test('sent as soon as the tab is hidden', async ({ page }) => {
    const { views, times } = await open(page, '/contact');
    await page.waitForTimeout(1200);
    await setVisibility(page, 'hidden');
    await expect.poll(() => times().length).toBe(1);
    expect(times()[0].view).toBe(views()[0].id);
    expect(times()[0].seconds).toBeGreaterThanOrEqual(1);
  });
});

test.describe('silence', () => {
  test('off outside the published site', async ({ page }) => {
    const { sent } = await open(page, '/projects', { enabled: null });
    await push(page, '/contact');
    await flush(page);
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
  });

  test('Global Privacy Control wins even over the switch', async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', {
        get: () => true,
      }),
    );
    const { sent } = await open(page, '/projects');
    await push(page, '/contact');
    await flush(page);
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
  });

  test('an API that fails changes nothing on the site', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));
    const { sent } = await open(page, '/projects', { status: 503 });
    await expect.poll(() => sent.length).toBe(1);
    await push(page, '/contact');
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.locator('h1')).toBeVisible();
    await expect.poll(() => sent.length).toBe(2);
    expect(errors).toEqual([]);
  });
});
