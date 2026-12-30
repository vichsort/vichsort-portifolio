# 0004. The router lives outside `core`

- **Status:** Accepted
- **Date:** 2026-10-13

## Context

The router was in `core/router/`. It imports the page of every module, so `core` depended on `modules`, the layer above it. `useViewTransition`, the `contentLinks` directive and `useTerminal` imported the router file directly, which made a circular import: router → `useViewTransition` → router.

## Decision

The router moves to `src/router/`, next to `main.js` and `App.vue`, above the layers ([0005](0005-layers-and-module-public-api.md)): it assembles the app. Only `main.js` imports it.

- The page table is plain data and stays in `core`: `core/config/pages.js`, read by the router, the navbar, the footer and `scripts/meta.mjs`.
- Components get the router with `useRouter()`. Code that is not a component receives it from the caller: `navigateWithTransition` as an argument, terminal commands through their context, the directive through the instance.

## Consequences

- The circular import is gone, and `core` no longer knows any module.
- A new page is one row in `pages.js` and its component in `VIEWS` (`src/router/index.ts`).
