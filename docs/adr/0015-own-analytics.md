# 0015. The site counts its own visits

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

There was no way to know whether anyone visits the site, where they come from or what they open. Off-the-shelf tools count URLs, and this site is a graph: what matters is which project, tech or certificate was opened, in which of the four languages. Most of them also bring a third-party script, and a cookie banner with it.

## Decision

- **Own collection, on Cloudflare's free plan.** A tracker in `core/analytics/` sends to `/api/track`, a Pages Function in this repository (`functions/`) that writes to D1. One deploy, one domain, no CORS.
- **The database stores graph ids, not titles.** Titles, techs and years are joined from the graph when reading.
- **One contract.** `core/analytics/contract.ts` holds the payload types, the limits and the validation. The browser and the Function import the same file, and it is the only site file `functions/` may import.
- **Visits, not people.** A random id per tab, in `sessionStorage`, replaced after 30 minutes idle. No cookie, no name, no e-mail, no IP, no stored User-Agent, nothing typed in the form or the terminal.
- **The city is stored, and never shown.** In a small town, the city plus the hour can point to someone, so anything public uses only the country.
- **Off is one switch away.** A notice and a switch in the settings, with a link in the footer, and no banner. Global Privacy Control turns collection off, and no choice on the site overrides it.
- **The site does not depend on it.** It starts after the app is mounted, swallows every error and never retries.

What is recorded, the API, the database, the deploy and the limits are in [docs/analytics.md](../analytics.md).

## Consequences

- `wrangler.toml` becomes the source of truth for the Pages project settings, dashboard included.
- Pages does not run migrations: one is applied by hand before the merge that needs it, and migrations only add.
- `_routes.json` keeps the Functions to `/api/*`. `check:dist` fails without it, because every page view would then count against the daily requests.
- Blockers stop part of the collection, so the totals are a floor. They are good for comparing, not for absolute numbers.
- Whether a notice with no banner is enough under the LGPD is a legal question this record does not settle.
- Removing `startAnalytics` from `main.js` turns everything off.
