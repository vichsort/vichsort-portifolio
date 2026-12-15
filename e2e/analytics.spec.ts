import AxeBuilder from '@axe-core/playwright';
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

test.describe('clicks', () => {
  test.beforeEach(async ({ context }) => {
    // Nothing leaves the machine: the links open a tab with an empty page
    await context.route(/^https:\/\/(?!localhost)/, (route) =>
      route.fulfill({ body: '' }),
    );
  });

  test('a repository, on the node of the page; the middle button counts too', async ({
    page,
  }) => {
    const { views, events } = await open(page, '/projects/plante');
    const link = page.locator('main a[href^="https://github.com/"]').first();
    const href = (await link.getAttribute('href'))!;
    await link.click();
    await link.click({ button: 'middle' });
    await flush(page);

    const click = {
      type: 'event',
      view: views()[0].id,
      name: 'github_click',
      node: 'plante',
      target: href.replace('https://', '').replace(/\/$/, ''),
    };
    expect(events()).toEqual([click, click]);
  });

  test('e-mail and social links, without the address', async ({ page }) => {
    const { sent, events } = await open(page, '/contact');
    // The browser has nowhere to open an e-mail: the click is enough
    await page.evaluate(() =>
      document.addEventListener('click', (event) => event.preventDefault()),
    );
    await page.locator('main a[href^="mailto:"]').click();
    await page.locator('main a[href*="linkedin.com"]').click();
    await flush(page);

    expect(events().map(({ name }) => name)).toEqual([
      'email_click',
      'linkedin_click',
    ]);
    expect(events()[0].target).toBeUndefined();
    expect(JSON.stringify(sent)).not.toContain('@');
  });

  test('a certificate, on its own node', async ({ page }) => {
    const { events } = await open(page, '/certifications');
    const link = page.locator('main a[href^="/certificates/"]').first();
    const id = (await link.getAttribute('href'))!.match(/([^/]+)\.pdf$/)![1];
    await link.click();
    await flush(page);
    expect(events()).toMatchObject([{ name: 'certificate_open', node: id }]);
  });

  test('a link inside the site is only the page it opens', async ({ page }) => {
    const { views, events } = await open(page, '/contact');
    await page.locator('footer a[href="/projects"]').click();
    await expect(page).toHaveURL(/\/projects$/);
    await flush(page);
    expect(views().map(({ route }) => route)).toEqual(['contact', 'projects']);
    expect(events()).toEqual([]);
  });

  for (const [accepted, names] of [
    [true, ['contact_sent']],
    [false, []],
  ] as const)
    test(`a message ${accepted ? 'sent' : 'refused'}: ${names.length} event, none of its content`, async ({
      page,
    }) => {
      const { sent, events } = await open(page, '/contact');
      await page.route('https://formspree.io/**', (route) =>
        route.fulfill({ status: accepted ? 200 : 500, json: {} }),
      );
      await page.locator('input[name="email"]').fill('ana@gmail.com');
      await page.locator('input[name="name"]').fill('Ana Secreta');
      await page.locator('textarea[name="message"]').fill('Mensagem privada');
      const answer = page.waitForResponse('https://formspree.io/**');
      await page.locator('form button[type="submit"]').click();
      await answer;
      if (accepted) await expect(page.locator('.letter-sent')).toBeVisible();
      await flush(page);

      expect(events().map(({ name }) => name)).toEqual(names);
      const everything = JSON.stringify(sent);
      for (const typed of ['ana@', 'Secreta', 'privada'])
        expect(everything).not.toContain(typed);
    });
});

test('terminal: the name of each command, and nothing that was typed', async ({
  page,
}) => {
  // A phone gets a recorded session instead of the prompt
  await page.setViewportSize({ width: 1280, height: 800 });
  const { sent, events } = await open(page, '/terminal');
  const prompt = page.locator('.prompt-input');
  for (const line of ['echo segredo-um', 'cv segredo-dois', 'ls | grep tres']) {
    await prompt.fill(line);
    await prompt.press('Enter');
    await expect(page.locator('body')).toContainText(line);
    await expect(prompt).toBeEnabled();
  }
  await flush(page);

  const commands = events().map(({ name, target }) => [name, target]);
  expect(commands).toEqual([
    ['terminal_command', 'echo'],
    ['terminal_command', undefined],
    ['terminal_command', 'ls'],
    ['terminal_command', 'grep'],
  ]);
  const everything = JSON.stringify(sent);
  for (const typed of ['segredo', 'cv', 'tres'])
    expect(everything).not.toContain(typed);
});

test.describe('notice and switch', () => {
  const toggle = (page: Page) => page.getByRole('switch');
  const footerLink = (page: Page) => page.locator('footer .footer-privacy');

  for (const [lang, notice] of [
    ['pt', /^Conto as visitas/],
    ['en', /^I count visits/],
    ['es', /^Cuento las visitas/],
    ['it', /^Conto le visite/],
  ] as const)
    test(`the footer leads to it, in ${lang}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript(
        (value) => localStorage.setItem('user-lang', value),
        lang,
      );
      await open(page, '/contact');
      await footerLink(page).click();

      await expect(page.locator('#privacy-notice')).toHaveText(notice);
      await expect(page.locator('#privacy-notice')).toBeInViewport({
        ratio: 0.95,
      });
      await expect(toggle(page)).toBeInViewport({ ratio: 0.95 });
      await expect(toggle(page)).toHaveAttribute('aria-checked', 'true');

      const { violations } = await new AxeBuilder({ page })
        .include('.privacy-group')
        .analyze();
      expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
    });

  test('off: nothing more is sent or kept, after a reload too', async ({
    page,
  }) => {
    const { sent } = await open(page, '/contact');
    await expect.poll(() => sent.length).toBe(1);
    await footerLink(page).click();
    await toggle(page).click();
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'false');
    expect(await page.evaluate(() => sessionStorage.length)).toBe(0);

    await push(page, '/projects');
    await flush(page);
    await page.reload();
    await ready(page);
    await flush(page);
    expect(sent).toHaveLength(1);

    // Back on: another session, from the page on screen
    await footerLink(page).click();
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'false');
    await toggle(page).click();
    await expect.poll(() => sent.length).toBe(2);
    expect(sent[1].session.id).not.toBe(sent[0].session.id);
    expect(sent[1].items).toMatchObject([{ type: 'view', route: 'projects' }]);
  });

  test('under Global Privacy Control it is off, locked and explained', async ({
    page,
  }) => {
    await page.addInitScript(() =>
      Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', {
        get: () => true,
      }),
    );
    await open(page, '/contact');
    await footerLink(page).click();
    await expect(toggle(page)).toBeDisabled();
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'false');
    await expect(page.locator('.privacy-group')).toContainText(
      'Global Privacy Control',
    );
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
