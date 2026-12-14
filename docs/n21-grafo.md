# n21 /// Graph page: design document

The `/graph` page rebuilt as an interactive map in the Obsidian style, with the stack's evolution over time right below it. This document is the reference for `n21`; what is not here is out of scope.

## Decisions

Taken with Vitor on 2026-12-12.

- **Audience: a recruiter.** Short texts, no method on display, everything readable without technical background.
- **What the visitor should get, in this order:**
  1. **evolution**: how the stack changed over time;
  2. **breadth**: the areas worked in and how they connect;
  3. **depth**: the strongest projects;
  4. **way of thinking**: left to the map itself; no section of its own.
- **Layout: sections apart.** The map on top, the adoption over time right below as its own section. The map does not change with time: there is no period slider tied to it.
- **No network analyses.** Communities, centrality, project similarity, stack eras and the co-authorship network are out. The page shows the data; it does not compute conclusions about it.
- **First person.** Every text on the page speaks as Vitor ("my projects"), never in the third person.

## The page, top to bottom

### 1. Header and numbers

Title, a one-line subtitle and the four stat tiles of today (projects, techs, researches, links), unchanged.

### 2. The map

Full width, with a side panel for the selected node.

- **Breadth:** the physics does it. Linked nodes pull together, so what is Python gathers around Python and what is JavaScript around JavaScript. Colors stay by node type, as today: one color per tech family would be too many to tell apart.
- **Depth:** `featured` projects are drawn larger, with their name always visible; the rest show the name on hover or selection.
- **Interaction, Obsidian style:**
  - left click selects: highlights the neighbors and opens the side panel (summary, links, an "open" button); it never navigates by itself;
  - double click or the panel button opens the node's page;
  - right click opens the site's node menu;
  - Ctrl + wheel zooms (the wheel alone scrolls the page, with a short hint), dragging the background pans, dragging a node moves it and the simulation reacts and settles;
  - local graph: the selected node and its neighbors one or two levels out;
  - on touch: one finger scrolls the page, tap selects, two fingers pan and zoom, press and hold opens the menu.
- **Mobile:** the map keeps its height and the side panel becomes a sheet at the bottom.
- **Keyboard and screen readers**, all four together:
  - the canvas takes focus with Tab and shows the focus ring; arrows move between nodes (neighbors first), Enter opens, the menu key or Shift+F10 opens the menu;
  - the side panel is real HTML (title, summary, links): where a screen reader reads the node;
  - an `aria-live="polite"` line, visually hidden (`sr-only`), announces each node ("Python, tech, 12 links"); it changes nothing on screen and takes no focus;
  - the adoption chart and the matrix below carry the same links as text.
  No visually hidden list of nodes: it would take focus where a sighted keyboard user cannot see it.

### 3. Adoption over time

Today's chart (one row per tech, one bar per project over its period), fixed:

- rows **grouped by tech family** (see "Tech families" below), with a header per family, instead of 39 loose rows;
- families ordered by when they first appear, so the chart reads as a story from the oldest to the newest; the "Tools and infra" group goes last;
- selecting a tech on the map highlights its row, and the other way round.

### 4. Tech × project matrix

Kept, with today's problems fixed: project names are not cut ("Cemitério Caboclo" stays whole) and, on a phone, it switches to a list per project instead of scrolling sideways.

## Tech families

The adoption chart groups techs by **family**, derived from the links that already exist: a tech's `techs` field points to what it is built on (`flask` → `python`, `angular` → `typescript` → `javascript`). Following those links up to a tech with no parent gives the family. No new field.

- **The family is the root**: the tech reached at the top of the chain. `python`, `javascript`, `postgresql`, `php`, `dart`, `aws`, `linux`, `scratch`, `git` and `google-cloud` are roots today.
- **Two parents**: the first one listed wins (`celery` → `python`, not `redis`; `mblock` → `scratch`, not `arduino`).
- **A cycle** (none today) has no top: the whole cycle goes to its lowest id.
- **Alone**: a family of one tech (tailwindcss, mysql, sqlite, openapi...; also `redis` and `arduino`, whose only child goes to its other parent) goes to a last group, "Tools and infra".
- Computed in `core/content` with the other graph data, and tested there.

The links that were true and missing are already written (`vite` → `javascript`, `github-actions` → `git`, `firebase` → `google-cloud`, `docker` → `linux`, `raspberry-pi` → `linux`). A new tech joins a family by declaring its parent, as the vault already asks.

## Map library

Plain TS, with no Vue and no imports from the site (physics, canvas, zoom and drag, events), written as if it were a library already. Physics from `d3-force` (small, no DOM); the canvas, zoom, events and touch by hand. The Vue component only wraps it.

It stays in this repository, in an isolated folder, while the API changes; once it settles it can move to its own repository and become a portfolio project. A full Obsidian clone (editor, vault, plugins) is out.

## Steps, in this order

1. ~~Vault audit (`c9`)~~: done.
2. ~~Tech families in `core/content`, with tests~~: done (`techFamilies` and `usageByFamily` in `graphData.js`).
3. ~~The map library, with tests~~: done (`src/lib/forcemap/`, [ADR 0012](adr/0012-libraries-in-src-lib.md)).
4. ~~The page~~: done (`KnowledgeMap`, `TechAdoptionChart` with `grouped` and `selectable`, `TechMatrix` as a list under 640px). The library gained what the page asked for: `cooperative` (the wheel and one finger stay the page's), the keyboard, `inset` (the sheet on a phone) and `reveal`.

## Out of scope

- Network analyses of any kind (see "Decisions").
- A period slider or any time filter on the map.
- Editing the vault from the site.
