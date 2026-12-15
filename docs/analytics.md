# Analytics: implementation proposal

- **Status:** Steps 1 to 4 implemented, waiting for the deploy ([section 6](#6-deploy)). The decisions are taken ([section 9](#9-decisions-for-vitor)), and what the code changed is in [section 11](#11-what-changed-while-building).
- **Date:** 2026-12-15

A small analytics of the site's own: where visitors come from, what they open and what they click, on Cloudflare's free plan. The difference from an off-the-shelf tool is the content graph: a visit is recorded against a graph node, so it can be read by tech, category or year, not only by URL.

This proposal starts from the MVP plan and changes it where the code suggested something simpler. The changes are listed in [section 8](#8-what-changed-from-the-original-plan).

## 1. Architecture

```
browser                                  Cloudflare Pages (same project, same domain)
┌──────────────────────────────┐         ┌───────────────────────────┐      ┌─────┐
│ router.afterEach  ─┐         │  POST   │ functions/api/track.ts    │      │     │
│ click listener    ─┼─ tracker├────────►│ validate, add location,   ├─────►│ D1  │
│ trackEvent()      ─┘  (queue)│ /api/   │ parse User-Agent, insert  │      │     │
└──────────────────────────────┘ track   └───────────────────────────┘      └─────┘
```

- **Tracker:** `src/core/analytics/`, in the `core` layer, so modules, `shared` and the app can all call `trackEvent` without breaking the layers (ADR 0005). It receives the router from `main.js` (ADR 0004) and knows no component.
- **Backend:** a Pages Function in this repository, not a separate Worker. It runs on the same runtime, and it ships with the site in one deploy, on the same domain. There is no CORS to configure for collection and no second project to keep.
- **Database:** D1, with versioned SQL migrations.
- **Contract:** payload types and limits live in one file, imported by both sides.

## 2. What is recorded

### Page views

One row per page, with:

- `route`: the page name in `core/config/pages.js` (`project-detail`);
- `node_id`: the graph node, from the route param (`/projects/plante`) or from the hash (`/certifications#aws-serverless-mindset`);
- `ref_id`: the `?ref=` filter of a listing, which shows interest in a tech;
- `lang` and `text_lang`: the language of the site, and the one the node's text was actually shown in when it fell back;
- `seconds`: the time the tab was visible on that page;
- `path`: only for `not-found`, to find broken links.

The page title is not recorded. `project-detail` has one title for every project, and it changes with the language. The node id gives the real title at read time.

`afterEach` needs three rules, because it runs for more than page changes:

| Navigation | Recorded as |
| :-- | :-- |
| Cancelled or failed | nothing |
| Path changed | a page view |
| Same path, hash changed to a node (a certification dialog) | event `node_open` |
| Same path, `?ref=` changed to a node | event `ref_filter` |
| Same path, dialog closed, filter cleared or an anchor that is not a node | nothing |

The tracker starts after the first navigation has ended, so it records that page itself.

### Events

`trackEvent(name, { node, target, ...props })`. The server accepts any name matching `^[a-z][a-z_]{1,39}$`, so a new event needs no change in the tracker or in the API.

| Event | Where it comes from |
| :-- | :-- |
| `github_click`, `linkedin_click`, `email_click`, `certificate_open`, `external_link_click` | one click listener on `document`, which classifies the link by its `href`; no component changes |
| `node_open`, `ref_filter` | the router |
| `contact_sent` | one line in `useContactForm.js`, after Formspree accepts the message; no content |
| `terminal_command` | the dispatcher, with the registered name of the command |

- `project_view` and `certification_view` from the plan are already covered by page views and `node_open`. `contact_click` is a page view of `/contact`.
- A click carries the node of the page, and `certificate_open` the node in the address of the PDF. `target` is the host and path of the link, without the query. `email_click` has no target. The middle button counts too.
- A credential on the issuer's site (Credly and others) is an `external_link_click`: only the PDFs have an address that tells them apart.
- `contact_sent` was not in the plan. It is the closest thing the site has to a conversion.
- **The terminal never sends the typed line.** It is free text (`echo`, `cowsay`, `grep`). Only the name of a known command goes out; an unknown one is counted without its text, as an event with no `target`. In a line with `|` or `&&`, each command that runs is one event.

### Session

A random id in `sessionStorage`: one per tab, replaced after 30 minutes without activity, gone when the tab closes. Activity is a page, an event, or the tab being hidden or shown. What happens after those 30 minutes, in a tab left open, opens another session with a view of the page on screen, and its source is `direct`: nothing brought the visitor back but the tab itself. It does not recognize someone who comes back, on purpose: the numbers are visits, not people.

Recorded once per session:

- **Acquisition:** the five UTM fields and the host of the external referrer (not its full URL). `source` is `utm_source`, or else the referrer host, or else `direct`. Page changes never overwrite it. E-mail addresses, which newsletters put in UTM fields, are taken out here and from the path of a broken link.
- **Location:** `request.cf` country, region and city, available on every plan. Each may be null. The IP is not stored.
- **Device:** category, browser and system, from a short User-Agent parser on the server; the User-Agent itself is not stored. Viewport width goes in steps (`<480`, `<768`, `<1024`, `<1440`, `1440+`).
- **Languages:** the browser's first language, the site's, and whether the visitor picked the site's (`lang_chosen`) or it came from the browser. Only a stored `user-lang` is a choice. Together with the country they answer whether the four languages are worth their upkeep.
- **Theme:** light or dark.

Font size and the animations switch are left out: they can suggest a disability, which is sensitive data under the LGPD.

### Time on page

The tracker counts only while the tab is visible. It sends the running total when the route changes and when the tab is hidden (`visibilitychange`, plus `pagehide` as a backup), with `navigator.sendBeacon` or, without it, `fetch` with `keepalive`. The server keeps the largest value, so a repeated or late message does no harm. `beforeunload` is not used. A tab forgotten on screen stops counting when its session ends. It is an estimate of permanence, not of attention.

## 3. API

| Method | Path | Does |
| :-- | :-- | :-- |
| `POST` | `/api/track` | validates a batch and writes it; answers `204` |
| `GET` | `/api/health` | answers `200` if D1 responds and has its tables, `503` if not |

The payload repeats the session fields in every batch and the server inserts them with `INSERT OR IGNORE`, so a lost first message does not orphan the rest:

```json
{
  "v": 1,
  "session": { "id": "…", "lang": "pt", "langChosen": true, "browserLang": "en-US", "theme": "dark", "viewport": "1440+", "referrer": "www.linkedin.com", "utm": { "source": "linkedin" } },
  "items": [
    { "type": "view", "id": "…", "route": "project-detail", "node": "plante", "lang": "pt" },
    { "type": "time", "view": "…", "seconds": 42 },
    { "type": "event", "view": "…", "name": "github_click", "node": "plante", "target": "github.com/vichsort/plante" }
  ]
}
```

Protection:

- `Origin` must be the site's own; anything else gets `403`.
- Without the `DB` binding, or with D1 failing, the answer is `503` and nothing else happens.
- Body up to 8 KB, up to 20 items, every string with a maximum length, `props` flat with up to 5 short values. Anything malformed rejects the whole batch with `400`.
- The server sets the time of each row; the client clock is not trusted.
- Only prepared statements with bound parameters, in one `db.batch()`.
- Known bots (by User-Agent) and requests with Global Privacy Control (`Sec-GPC: 1`) get `204` and write nothing. The tracker also stays quiet under `navigator.webdriver`.
- One rate limiting rule in the dashboard for `/api/track`. The free plan allows a single rule, counted by IP over 10 seconds.

`Origin` can be forged outside a browser, so a determined person can still send fake visits. The limits above contain the damage; for a portfolio that is enough.

**Reading** has no endpoint in the MVP: queries run in the D1 console or with `wrangler d1 execute`. When a dashboard exists, its endpoints go under `/api/stats/*` behind a login (Cloudflare Access). A key inside a Lovable front end would be public, whatever the code does.

## 4. Database

```sql
-- migrations/0001_init.sql
CREATE TABLE sessions (
  id            TEXT PRIMARY KEY,
  started_at    INTEGER NOT NULL,          -- unix seconds, set by the server
  source        TEXT NOT NULL,             -- utm_source, referrer host or 'direct'
  referrer      TEXT,
  utm_source    TEXT,
  utm_medium    TEXT,
  utm_campaign  TEXT,
  utm_term      TEXT,
  utm_content   TEXT,
  country       TEXT,
  region        TEXT,
  city          TEXT,
  device        TEXT NOT NULL,             -- desktop, mobile, tablet
  browser       TEXT,
  os            TEXT,
  viewport      TEXT,
  lang          TEXT NOT NULL,
  lang_chosen   INTEGER NOT NULL,          -- 1: chosen on the site; 0: came from the browser
  browser_lang  TEXT,
  theme         TEXT
) WITHOUT ROWID;

CREATE TABLE views (
  id          TEXT PRIMARY KEY,
  session_id  TEXT NOT NULL REFERENCES sessions (id) ON DELETE CASCADE,
  at          INTEGER NOT NULL,
  route       TEXT NOT NULL,
  node_id     TEXT,
  ref_id      TEXT,
  path        TEXT,                        -- only for not-found
  lang        TEXT NOT NULL,
  text_lang   TEXT,                        -- only when the text fell back
  seconds     INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;

CREATE TABLE events (
  id          INTEGER PRIMARY KEY,
  session_id  TEXT NOT NULL REFERENCES sessions (id) ON DELETE CASCADE,
  view_id     TEXT,
  at          INTEGER NOT NULL,
  name        TEXT NOT NULL,
  node_id     TEXT,
  target      TEXT,
  props       TEXT                         -- JSON, flat
);

CREATE INDEX sessions_started_at ON sessions (started_at);
CREATE INDEX views_at ON views (at);
CREATE INDEX views_session ON views (session_id);
CREATE INDEX events_at ON events (at);
CREATE INDEX events_session ON events (session_id);
```

- The database stores ids only. Titles, categories, techs and years stay in the graph, and are joined when reading.
- Each index costs one extra written row per insert, so there are only the ones for period and session. `WITHOUT ROWID` saves another on the tables with a text key.
- **Retention: 12 months.** Pages Functions have no scheduled trigger, so 2% of the requests delete up to 50 expired sessions each, after answering, and the cascade takes their views and events.

## 5. Files

**New**

| File | Role |
| :-- | :-- |
| `src/core/analytics/contract.ts` | payload types, limits and validation, shared with the Function |
| `src/core/analytics/consent.ts` | whether to collect: GPC, the switch, the address |
| `src/core/analytics/session.ts` | session id, expiry, acquisition |
| `src/core/analytics/text.ts` | cleans text that came from an address |
| `src/core/analytics/navigation.ts` | what each navigation records |
| `src/core/analytics/links.ts` | classifies a link by its `href` |
| `src/core/analytics/tracker.ts` | queue, visible time, sending |
| `src/core/analytics/index.ts` | `startAnalytics(router)` and `trackEvent` |
| `src/core/analytics/__tests__/` | unit tests |
| `functions/api/track.ts`, `functions/api/health.ts` | the API |
| `functions/_lib/` | User-Agent parser, SQL and the Cloudflare types they use, with tests |
| `migrations/0001_init.sql` | the schema above |
| `wrangler.toml` | output folder and the D1 binding, for production and preview |
| `public/_routes.json` | only `/api/*` runs a Function |
| `e2e/analytics.spec.ts` | what the browser really sends |
| `docs/adr/0015-own-analytics.md` | the decision record |

**Changed**

| File | Change |
| :-- | :-- |
| `src/main.js` | `startAnalytics(router)` after `app.mount` |
| `src/modules/contact/composables/useContactForm.js` | `contact_sent` |
| `src/modules/terminal/core/dispatcher/dispatcher.ts` | reports the command through the context, so the core stays free of analytics |
| `src/modules/terminal/composables/useTerminal.js` | passes that callback |
| `src/shared/components/layout/SettingsSidebar.vue`, `src/shared/composables/useSettings.js` and the global dictionaries | the switch that turns collection off, and the notice, in four languages |
| `src/shared/components/layout/TheFooter.vue` | the link that opens the settings at the notice |
| `tsconfig.json`, `vitest.config.js`, `eslint.config.js` | include `functions/` |
| `scripts/dist.mjs` | `_routes.json` must be in the build and cover only `/api/*` |
| `package.json` | `wrangler` as a dev dependency |
| `ARCHITECTURE.md`, `README.md` | the new folder, the flow, what is collected |

No new runtime dependency.

**Where it runs.** The tracker sends only from the `SITE_URL` host and from `*.pages.dev`. On localhost it is silent, so development, CI and the existing e2e tests send nothing; the analytics e2e turns it on through `localStorage` (`user-analytics-enabled`) and intercepts the request. The same key, which is the one the settings switch writes, turns it off on Vitor's own devices. Nothing overrides Global Privacy Control.

**If it fails.** Every error is swallowed: no retry loop, no message, no effect on navigation. It starts after the app is mounted, so it cannot delay the first page. Items wait up to a second in a queue, so a page and what follows it share a request, and a hidden tab sends at once.

## 6. Deploy

Once, by hand:

1. `npx wrangler login`.
2. Create two databases: `wrangler d1 create vichsort-analytics` and `wrangler d1 create vichsort-analytics-preview`.
3. Run `wrangler pages download config <project>`, to start `wrangler.toml` from the project's current settings, and add the two bindings as `DB`. In the file it writes, the top level is the preview (and the local one) and `[env.production]` is production, so the preview database goes at the top and the real one under `env.production`. **From then on that file is the source of truth**: the dashboard shows the same fields but no longer edits them.
4. Apply the migrations to both databases: `wrangler d1 migrations apply vichsort-analytics-preview --remote` and `wrangler d1 migrations apply vichsort-analytics --remote --env production`. Wrangler only finds a database in the environment it is listed in.
5. Create the rate limiting rule in the dashboard. It belongs to the domain, so it covers the site and not the `*.pages.dev` previews.

After that, the usual flow: a push to `develop` publishes a preview that writes to the preview database (the Pages default for other branches; to confirm in the dashboard), and merging into `master` publishes the site. Pages does not run migrations, so **a pull request with a new migration has it applied before the merge**. Migrations only add, never rename or drop, so the version already live keeps working.

To turn everything off: remove the `startAnalytics` call. The site does not depend on the rest.

## 7. Limits and cost

Free plan, checked on 2026-12-15:

| Resource | Limit | Estimated use per visit | Room for |
| :-- | :-- | :-- | :-- |
| Rows written in D1 | 100,000 a day | about 35 | about 2,800 visits a day |
| Function requests | 100,000 a day | about 8 | about 12,000 visits a day |
| Database size | 500 MB | about 3 KB | about 160,000 visits stored |
| Rows read in D1 | 5 million a day | 0 (only when reading) | |

The estimate takes a visit as 5 pages and 3 events. Pages and images do not count as requests, as long as `_routes.json` covers only `/api/*`; without it every page would run the Function.

Past a daily limit D1 answers with errors until midnight UTC. Nothing is charged: the visits of those hours are lost, and the site works as usual.

Limits of the measurement itself:

- Ad blockers may stop part of the collection, so the totals are a floor.
- City and region are approximate, and wrong behind a VPN.
- A visit that opens two tabs counts as two sessions.

## 8. What changed from the original plan

| Plan | Proposal | Why |
| :-- | :-- | :-- |
| Separate Worker | Pages Function | one deploy, same domain, no CORS |
| Page title | route name and node id | one title for every project, translated |
| `project_view`, `certification_view`, `contact_click` | derived from navigation | they would record the same thing twice |
| Events fired by components | one click listener | no component knows about analytics |
| Location from headers | `request.cf` | region and city come ready, with no setup |
| Restricted CORS | `Origin` check | same domain |
| | `contact_sent`, browser language, text fallback, terminal commands | signals only this site has |

## 9. Decisions for Vitor

1. **Notice and consent (LGPD): decided on 2026-12-15.** A short notice with a switch to turn collection off, and no banner. The site collects no name, e-mail, IP or lasting identifier, uses no cookie, and respects Global Privacy Control. Whether that is enough is a legal question this document does not settle.
2. **City: decided on 2026-12-15.** It is kept, and never shown publicly: in a small town, the city plus the hour can point to someone.
3. **When: decided on 2026-12-15.** The site launches complete, with steps 1 to 4 live. The knowledge map mode, `top` and the dashboard come later, once there is data.

Where the dashboard lives (Lovable or the site itself) can wait: nothing above depends on it.

## 10. Steps

Each one is a pull request that passes `npm run check` on its own.

1. **API and database.** Migration, Function, validation, `_routes.json`. Tested against a real SQLite (`node:sqlite`, already in Node) with the migration applied.
2. **Page views.** Tracker, session, acquisition, time, device, location. Unit tests for the navigation rules; e2e for first load, page change, hash, filter and hidden tab.
3. **Clicks, notice and switch.** The click listener, `contact_sent` and the settings switch.
4. **Terminal.** `terminal_command`.

Done when the ten criteria of the plan pass, checked on a preview deploy against the preview database.

**After the MVP, in order of value:**

- **"Most visited" on the knowledge map.** `KnowledgeMap` already computes each node's radius and the map already accepts new data live: the mode swaps that number for the visits. Public, so it shows relative size and never counts.
- **`top` in the terminal**, with the most visited nodes.
- **Interest in techs.** Opening a tech's node menu leaves no trace in the URL, so it needs its own event.
- **Dashboard.** `/api/stats/*` behind a login.

## 11. What changed while building

| Proposal | Code | Why |
| :-- | :-- | :-- |
| `lang` and `browser_lang` | `lang_chosen` too | the two alone cannot tell a choice from a default: a browser in German, then Italian, opens the site in Italian with nobody choosing it |
| GPC respected by the tracker | by the Function too | a browser with it on sends `Sec-GPC: 1`, so nothing is stored whoever sends the request |
| `/api/health` checks that D1 answers | and that the tables exist | a forgotten migration is the likeliest failure after a deploy |
| e2e for a text that fell back | unit test | today every node has its text in the four languages, so no page falls back |
| `certificate_open` for any certificate | only for the PDFs of the site | the `href` of a credential elsewhere looks like any external link; its `target` still tells which |
| a switch in the settings | also a "Privacy" link in the footer | the notice is at the end of the settings, and has to be easy to find |
| `wrangler.toml` in step 1 | added by hand at deploy time | it needs the real ids, and from then on it rules the project settings |

## Sources

Cloudflare documentation, read on 2026-12-15: [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/), [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/), [Functions routing](https://developers.cloudflare.com/pages/functions/routing/), [Pages configuration file](https://developers.cloudflare.com/pages/functions/wrangler-configuration/), [`request.cf`](https://developers.cloudflare.com/workers/runtime-apis/request/), [rate limiting rules](https://developers.cloudflare.com/waf/rate-limiting-rules/).
