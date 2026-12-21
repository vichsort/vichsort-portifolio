# 0012. Libraries live in `src/lib/`, apart from the layers

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

The `/graph` map (`n21`, [0016](0016-graph-page-for-recruiters.md)) needs physics, a canvas, zoom, drag and touch handling. None of it is about the site, and once its API settles it should move to its own repository and become a portfolio project. Code inside `shared/` or a module could not leave that easily: imports from the site slip in, and nothing stops them.

## Decision

- Code meant to become a library goes in `src/lib/<name>/`, written as if it were one already: no Vue, no imports from the site, colors and texts passed in by the caller.
- A library imports only itself. Every other layer reaches it through its `index.ts`, never a file inside it.
- Each library has a `README.md` with its API, and its own tests in `__tests__/`.
- The first one is `forcemap`, the graph map, built on `d3-force`.

## Consequences

- `eslint-plugin-boundaries` enforces both directions, and `no-restricted-imports` keeps Vue and `@/` out of `src/lib/`, in `npm run check`.
- Moving a library out is copying its folder: its dependencies are in `package.json` and nothing else needs to change.
- A Vue wrapper for a library (reading tokens, dictionaries, settings) lives in the module that uses it.
