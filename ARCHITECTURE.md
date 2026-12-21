# Architecture /// vichsort-portifolio

How the code is laid out and which rules hold it together. The visual system is in [docs/design.md](docs/design.md), the content graph in [docs/graph.md](docs/graph.md), and the reasons behind each rule in [docs/adr/](docs/adr/).

## Bird's eye view

A personal portfolio: a single-page app in Vue 3 and Vite, in four languages (pt, en, es, it).

Everything the site says about its owner (projects, researches, certifications, timeline, photos, techs) is a graph of notes in `src/content/`, an Obsidian vault. A Vite plugin reads the vault at build time and hands the site ready modules: the structure in the main bundle, texts and bodies per language, on demand. Pages, the node menus, the graph page and the terminal (a shell whose file system is the same graph) all query that graph.

The build also writes one HTML file per route with its own title, description and image, so link previews work without JavaScript. The site is served by Cloudflare Pages from `master`.

## Code map

```
src/
├── main.js                  # entry: styles, router, i18n with every module's dictionaries; mounts once the first page and language are loaded, then starts the analytics
├── App.vue                  # shell: navbar, settings, RouterView, footer (pages with `bare` get none)
├── router/                  # the router: knows every module's pages, so it sits above the layers
├── content/                 # the vault: one node per folder, with its icon and cover (docs/graph.md)
├── assets/fonts/            # local fonts
├── core/                    # infrastructure, knows no module
│   ├── analytics/           # what a visit records and the contract with the API (ADR 0015)
│   ├── config/              # page table (pages.js) and profile (e-mail, social links, site URL)
│   ├── content/             # the graph: schema, validation, queries, rendering, useContent
│   ├── i18n/                # languages, first-visit language (the browser's), fallback chain, dictionary loading per language
│   └── styles/              # tokens, fonts, reset, utilities
├── lib/                     # code written as a library, to leave the repository one day (ADR 0012)
│   └── forcemap/            # interactive force-directed graph on a canvas (the /graph map)
├── shared/                  # reusable, no domain
│   ├── ascii/               # canvas engine for the ASCII fields (hero, footer)
│   ├── aura/                # WebGL shader of the aura islands (AuraSurface)
│   ├── components/layout/   # navbar, footer, settings sidebar
│   ├── components/node/     # menu of a graph node and tech icons with that menu
│   ├── components/ui/       # inputs, listing toolbar, window frame, NEAT logo and wordmark, notices, closing call to contact
│   ├── components/ui/menu/  # macOS-style context menu: panel, positioning, submenus, keyboard
│   ├── composables/         # theme, settings, listings and filters, scrolling, page transitions
│   ├── directives/          # v-fit-title (page titles), v-content-links (links inside rendered HTML)
│   └── views/               # 404
└── modules/                 # one folder per area: views, components, composables, locales
    ├── home/                # landing: ASCII hero, about, leads, stack; composes other modules' sections
    ├── about/               # /overview: profile, stack, README, timeline, gallery preview
    ├── projects/            # /projects and project detail; exports the home showcase
    ├── researches/          # /researches
    ├── certifications/      # /certifications
    ├── gallery/             # /gallery and photo detail
    ├── graph/               # /graph: counts, knowledge map, tech adoption, matrix; exports the preview
    ├── contact/             # /contact
    ├── testimonials/        # testimonials section, used by home
    └── terminal/            # the shell: parser, dispatcher, commands, file system over the graph; /terminal
functions/                   # the API, on Cloudflare Pages Functions: /api/track, /api/health; _lib/ has what they share
migrations/                  # schema of the analytics database (D1), one numbered file per change
scripts/                     # vault plugin, content CLI, link previews (meta.mjs), build check, OG image
e2e/                         # Playwright: overflow at 390px, motion switch, text selection, projects carousel, first-visit language, analytics, axe
public/                      # served as is: images, default link preview image
docs/adr/                    # architecture decision records
```

## Invariants

Rules marked _checked_ fail `npm run check`, which CI runs on every pull request.

- **Layers.** App (`main.js`, `App.vue`, `router/`) → `modules/` → `shared/` → `core/`. Each imports only the layers below; `core` imports only `core`. _Checked._ ([0005](docs/adr/0005-layers-and-module-public-api.md))
- **Public API.** A module imports another only through its `index.ts`. The router is the one exception: it imports every module's `views/` directly. _Checked._ ([0005](docs/adr/0005-layers-and-module-public-api.md))
- **Libraries stand alone.** `src/lib/<name>/` imports only itself, never Vue or the site; the rest of the code reaches it only through its `index.ts`. _Checked._ ([0012](docs/adr/0012-libraries-in-src-lib.md))
- **The API knows no site code.** `functions/` imports only `core/analytics/contract.ts`, the types and limits both sides share. _Checked._ ([0015](docs/adr/0015-own-analytics.md))
- **Only `main.js` imports the router.** Components use `useRouter()`; anything else receives the router from its caller. ([0004](docs/adr/0004-router-outside-core.md))
- **Content lives in the graph.** Never in a module, a component or a dictionary. Dictionaries hold interface text only. ([0002](docs/adr/0002-content-as-obsidian-vault.md))
- **Content queries are synchronous.** Texts arrive per language before they are read: the app mounts after `loadLocale`, and a page that shows bodies declares `bodies` in `pages.js`. ([0003](docs/adr/0003-vault-read-at-build-time.md))
- **Text comes from dictionaries**, in the four languages, `aria-label`, `title` and `alt` included, and so does terminal output (`terminal.output.*`). _Checked_ in templates.
- **Color exists only in `tokens.css`.** _Checked._ ([0006](docs/adr/0006-color-only-in-tokens.md))
- **Motion goes through `html.motion-off`** in CSS and `isMotionAllowed` in JavaScript, never `prefers-reduced-motion` directly. E2e checks the switch against the system setting. ([0007](docs/adr/0007-motion-switch-wins-over-system.md))
- **Page titles** are `<h1 v-fit-title class="page-title">`, so the longest word fits on a phone.
- **Nothing scrolls sideways at 390px**, in any language. Sizes with text inside are in `rem`. _Checked_ by e2e. (docs/design.md)
- **WCAG 2.2 AA on every route**, in both themes, on a phone and on a desktop. _Checked_ by axe in e2e; the rules the site still fails are listed in `e2e/a11y.spec.ts`, each with its item in docs/todo.md.
- **TypeScript where code is core.** `core/content/`, `core/analytics/`, `functions/` and `modules/terminal/core/` are strict TypeScript with erasable syntax only and `.ts` import extensions, because the scripts in `scripts/` import them and run them in Node directly. _Checked._
- **Comments and documents are written in English.** ([0009](docs/adr/0009-code-and-docs-in-english.md))

## Analytics

`startAnalytics(router)` runs in `main.js` after the mount and is the only thing that turns collection on. The router says when the page changes and `trackEvent(name, { node, target })`, from `core/analytics`, records the rest. A queue sends batches to `/api/track`, which validates them with the same contract and writes to D1. What is recorded, and what never is, is in [docs/analytics.md](docs/analytics.md). ([0015](docs/adr/0015-own-analytics.md))

It sends only from the published site and its previews. To see it work anywhere else: `localStorage.setItem('user-analytics-enabled', 'true')` and reload.

## Recipes

**A page.** A row in `core/config/pages.js` (path, `titleKey`, `preview` if it gets its own link preview, `nav` if it shows in the navbar); the view in the module's `views/`; the component in `VIEWS` in `src/router/index.ts`; the title key in the dictionaries.

**A module.** A folder in `src/modules/` with `views/`, `components/`, `composables/` as needed and `locales/<language>.json` for the four languages, which `main.js` picks up by itself. An `index.ts` only when another module needs something from it.

**A component.** Used by one module: in that module's `components/`. Used by several and free of domain: in `shared/components/`. `<style scoped>`, colors and sizes from tokens, text from dictionaries.

**A node type.** The type in `core/content/types.ts` and its definition in `TYPES` (`core/content/schema.ts`): folder, required fields, links. Templates in `src/content/_templates/` (`<type>.md` and `<type>.texto.md`). If it has a page, its route in `core/content/routes.ts`. Document it in docs/graph.md, section 4.

**A language.** An entry in `core/i18n/languages.js`; `<code>.json` in `core/i18n/locales/` and in every module's `locales/`; a `languages.<code>` key in the global dictionaries. Content texts are optional for languages outside `REQUIRED_LANGS`: they fall back with a notice.

**A database change.** A new numbered file in `migrations/`, never an edit to one already applied, and only adding: the version on the air keeps running against it. Apply it to both databases before the merge (docs/analytics.md, section 6).

**A terminal command.** A file in `modules/terminal/core/commands/<group>/` exporting a `Command` (`modules/terminal/core/types.ts`); an entry in `COMMANDS` (`commands/index.ts`); its description and usage in `terminal.commands.<name>`, and its output text in `terminal.output.*`.

## Build and deploy

`npm run build` runs `vite build`, then `scripts/meta.mjs`, which writes an HTML file per route (fixed pages, projects, photos) with title, description and image in English: what LinkedIn, WhatsApp and search engines read. It also writes `robots.txt`, `sitemap.xml` and `404.html` (`scripts/crawlers.mjs`), and `content-index.json` (`scripts/catalog.mjs`), the node titles and relations the analytics dashboard reads. `check:dist` verifies all of it. The absolute URL comes from `SITE_URL` (`core/config/profile.js` or an environment variable); without it there is no `robots.txt` or `sitemap.xml`.

Cloudflare Pages serves the route's file (`/projects/plante.html` at `/projects/plante`, the URL the router uses: a folder with `index.html` would answer with a redirect to `/projects/plante/`). An unknown path gets `404.html` with a 404 status, and the router shows its own not-found page. `public/_headers` sets the security headers and a year of cache for `/assets/*`, whose names carry a hash. HSTS, HTTPS and TLS settings live in the Cloudflare dashboard, not in the repository.

`functions/` ships in the same deploy and answers under `/api/`. `public/_routes.json` keeps it there: without that file every page would run a Function and count against the daily limit. The database binding (`DB`) comes from `wrangler.toml`. Without it the API answers 503 and the site works as usual.
