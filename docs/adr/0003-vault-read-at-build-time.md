# 0003. The vault is read at build time

- **Status:** Accepted
- **Date:** 2026-10-09

## Context

The first version of the graph ([0002](0002-content-as-obsidian-vault.md)) shipped the whole vault to the browser. The file every page downloaded had about 718 kB (243 kB compressed): about 350 kB of libraries, 143 kB of vault content in pt and en, including the full text of every project for someone who only opens the home page, and 96 kB of dictionaries in all four languages. The YAML and Markdown parsers went along.

## Decision

The Vite plugin `scripts/contentPlugin.mjs` builds the graph in Node, validates it, renders the Markdown and hands the site ready modules:

- `virtual:content/structure`: nodes, links and file URLs, in the main bundle;
- `virtual:content/texts/<language>`: text fields with the language fallback applied, loaded before the first screen and on each language change;
- `virtual:content/html/<language>` and `virtual:content/plain/<language>`: bodies, loaded only by the pages that show them.

Only the active language is downloaded, for dictionaries and content alike. Libraries go in a separate chunk, so their cache survives deploys.

## Consequences

- The browser receives no YAML or Markdown parser, and edges are recomputed from each node's links instead of being shipped.
- Queries stay synchronous. A text asked for before its module arrives comes back empty, so the app mounts only after `loadLocale`, the language changes only after the new one is downloaded, and pages that show a body declare `bodies` in `core/config/pages.js`, which the router waits for.
- In dev, editing any vault file rebuilds the modules and reloads the page.
