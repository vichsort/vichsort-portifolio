# 0005. Layers and a public API per module

- **Status:** Accepted
- **Date:** 2026-10-13

## Context

Folders suggested layers (`core`, `shared`, `modules`) but nothing held them. Modules imported files from inside each other, `core/i18n` loaded the dictionaries of every module, and a calculation over the graph (`graphData.js`) lived in the `graph` module while the terminal's `neofetch` reached into it as an exception.

## Decision

- **Layers**, top to bottom: the app (`main.js`, `App.vue`, `router/`), `modules/`, `shared/`, `core/`. Each layer imports only the ones below it, and `core` imports only `core`.
- **Public API.** A module imports another only through that module's `index.ts`, never from inside its folder. A module without `index.ts` exports nothing.
- **Page modules.** `home` and `about` compose the area modules (project showcase, testimonials, terminal, graph preview) through their public API. The reverse is not allowed.
- **The one exception** is the router, which imports each module's `views/` directly so every page becomes its own chunk.
- Calculations over the graph used by more than one module live in `core/content/`.
- Module dictionaries reach i18n from `main.js` (`addLocaleFiles`), so `core` knows no module.

A `widgets/` layer was considered and rejected: it would split the project showcase from the rest of `projects`.

## Consequences

- `eslint-plugin-boundaries` enforces layers and public APIs in `npm run check`.
- What a module offers is read in one file. Moving code inside a module breaks nobody outside it.
