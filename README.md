<div align="center">

<picture>
  <source media="(prefers-color-scheme: light)" srcset="public/images/neat-logo-light.png">
  <img src="public/images/neat-logo-dark.png" alt="NEAT logo" width="96">
</picture>

# Vitor Mignoni /// vichsort-portifolio

**Web, apps, data science and cloud.**<br>
A portfolio that is a graph of notes, with a terminal to walk through it.

[![CI](https://img.shields.io/github/actions/workflow/status/vichsort/vichsort-portifolio/ci.yml?branch=master&style=flat-square&logo=githubactions&logoColor=white&label=CI)](https://github.com/vichsort/vichsort-portifolio/actions/workflows/ci.yml)
[![Vue](https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Obsidian](https://img.shields.io/badge/Obsidian-vault-7C3AED?style=flat-square&logo=obsidian&logoColor=white)](docs/graph.md)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://pages.cloudflare.com)
[![License: source-available](https://img.shields.io/badge/License-source--available-5d1de7?style=flat-square)](LICENSE)
[![Issues](https://img.shields.io/github/issues/vichsort/vichsort-portifolio?style=flat-square&color=3a31d8)](https://github.com/vichsort/vichsort-portifolio/issues)

<a href="https://vichsort.com">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="docs/images/home-light.webp">
    <img src="docs/images/home-dark.webp" alt="Home page: the name Vitor in ASCII art over a field of colored characters, with the navigation bar on top">
  </picture>
</a>

**[vichsort.com](https://vichsort.com)**

</div>

---

## About the project

This is my personal site: projects, research, certifications, timeline and photos, in Portuguese, English, Spanish and Italian.

The content is not written into the pages. Each project, technology or certificate is a note in `src/content/`, a folder that opens as an Obsidian vault, and the notes link to each other. The site reads those links at build time, so a project knows its technologies and a technology knows every project that uses it.

### Features

- **Knowledge map** at [/graph](https://vichsort.com/graph): projects, research and the technologies they share, plus how the stack changed over time.
- **Terminal** at [/terminal](https://vichsort.com/terminal): a shell whose file system is the same graph. Start with `help`, `ls` or `tree`.
- **Linked icons**: a click on a technology of the stack lists the projects, papers and certificates that point to it.
- **NEAT**, the design system made for this site, in a dark and a light theme.
- **Analytics of its own**: it counts visits, not people. No cookies, no names, e-mails or IPs, and a switch to turn it off in the settings. What it records is in [docs/analytics.md](docs/analytics.md).
- **Accessibility**: font size and animation controls, and axe checks for WCAG 2.2 AA on every route.

---

## Architecture

```
src/
├── main.js, App.vue   # entry and shell
├── router/            # every page of the site
├── modules/           # one folder per area: home, projects, graph, terminal...
├── shared/            # reusable parts with no domain: interface, menus, ASCII fields
├── core/              # infrastructure: content graph, languages, design tokens
├── lib/               # code written as a library (forcemap, the engine of the map)
└── content/           # the Obsidian vault
functions/             # the analytics API (Cloudflare Pages Functions)
migrations/            # the schema of its database (D1)
```

Imports only point down: the app imports `modules/`, which import `shared/`, which imports `core/`. ESLint fails in CI when one points the other way.

| Document | What it covers |
| :--- | :--- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | How the code is laid out, its rules and recipes for common changes |
| [docs/design.md](docs/design.md) | NEAT: tokens, surfaces and component patterns |
| [docs/graph.md](docs/graph.md) | The content graph: node types, links and languages |
| [docs/analytics.md](docs/analytics.md) | What the site records about visits, and how |
| [docs/adr/](docs/adr/) | The decisions behind the architecture, one per file |

---

## Stack

| Part | Technology |
| :--- | :--- |
| Interface | Vue 3, Vue Router, vue-i18n, VueUse |
| Styles | Plain CSS with design tokens |
| Build | Vite 7, with a plugin that reads the vault |
| Language | JavaScript, with strict TypeScript in the content graph, the terminal and the map |
| Graphics | Canvas 2D (ASCII fields, map with d3-force) and WebGL |
| Tests | Vitest, Playwright and axe |
| Code quality | ESLint, Stylelint, Prettier, vue-tsc |
| Hosting | Cloudflare Pages, from `master`, with Pages Functions and D1 for the analytics |

---

## Running it

You need [Node](https://nodejs.org) 22.18 or newer (CI uses the version in `.node-version`). There is no database, API key or `.env` to set up: the analytics stays silent outside the published site.

```bash
git clone https://github.com/vichsort/vichsort-portifolio.git
cd vichsort-portifolio
npm ci
npm run dev
```

The site opens at `http://localhost:5173`.

### Useful commands

```bash
# Production build in dist/, then serve it
npm run build
npm run preview

# Unit tests
npm run test

# Everything CI runs: content, lint, types, tests, build and e2e
npx playwright install chromium   # once, for the e2e tests
npm run check

# New content note from its template, e.g. project my-app
npm run content:new -- <type> <id>
```

---

## License

The code is source-available, not open source. In short:

| You may | You may not |
| :--- | :--- |
| Read, clone, build and run the repository to study it | Publish the site or the repository as your own, whole or adapted |
| Use parts of the code and of NEAT in your projects, commercial ones included, with credit to Vitor Mignoni and a link to this repository | Use the site, or anything derived from it, as your portfolio or personal site |
| | Reuse the logo, the wordmark, the `///` signature, the content, the images, the videos or the personal texts |

[LICENSE](LICENSE) has the full terms, and they are the ones that count.

Pull requests are not accepted, but issues are welcome: a bug, a broken link, a typo in any of the four languages or a question about how something was built. See [CONTRIBUTING.md](CONTRIBUTING.md).

---

<div align="center">
  <sub>Stepping outside the ordinary ///</sub>
</div>
