# Graph module (`src/modules/graph`) /// vichsort-portifolio

Charts built from the content graph (`a4`): the `/graph` page and the preview on the overview page (right after the stack).

## What it shows

The reasons behind the design are in [ADR 0016](../../../docs/adr/0016-graph-page-for-recruiters.md).

- **Knowledge map** (`KnowledgeMap`): projects, real researches and the techs that link them, on the canvas of [`forcemap`](../../lib/forcemap/README.md), in cooperative mode (the wheel and one finger scroll the page). Node type = color + shape (circle, square, diamond), so identity does not depend on color alone; featured projects are larger and always named. Click selects and fills the side panel (HTML: name, summary, links, open); double click opens the page; right click opens the node menu (a tech has no page, so opening it opens the menu too). The panel also switches the local graph (one or two levels out). On a narrow screen the panel is a sheet over the bottom of the map, and the map centers above it. Keyboard: the canvas takes focus, the arrows move between nodes, and an `aria-live` line reads each one.
- **Adoption over time** (`TechAdoptionChart`): one row per tech, a thin bar per project over its period; overlap gets darker. With `grouped`, the rows come in tech families under a header each (`usageByFamily`); with `selectable`, a click selects the tech instead of opening the menu, shared with the map through `v-model:selected` (a selected project lights its bars). With `limit`, only the most used techs (the overview page preview uses 10). A table version sits right below it.
- **Tech x project** (`TechMatrix`): a real `<table>`, which is already the accessible version. Hover highlights the row and the column and writes the reading above. Under 640px it becomes a list per project, so nothing scrolls sideways.

Only structure links (the `techs` field) count, so the result is the same in every language. Researches and certifications with `source: placeholder` are left out; so are nodes with no link at all (they do not show on the map, but they count in the totals at the top).

## Colors

The `--viz-*` tokens in `core/styles/tokens.css` (see [docs/design.md](../../../docs/design.md)):

- `--viz-accent`: the single hue of the adoption chart and the matrix (in the dark theme, lighter than `--primary` to pass 3:1 on the surface).
- `--viz-project`, `--viz-tech`, `--viz-research`: a 3-color categorical palette, checked in both themes for every pair (that is the limit for charts where every pair shows together). A fourth node type gets no new color: it comes in with a shape or goes into "other".

## Files

```
src/modules/graph/
├── index.ts          # public API (a19): GraphPreviewSection, the preview on the overview page
├── composables/
│   └── usePeriod.js      # months and periods in the active language (Intl)
├── components/
│   ├── GraphPreviewSection.vue   # preview on the overview page + "Explore the graph"
│   ├── KnowledgeMap.vue          # the map (forcemap), side panel or sheet, node menu
│   ├── NodeMark.vue              # the shape of a node type, for the legend and the panel
│   ├── TechAdoptionChart.vue
│   ├── TechMatrix.vue
│   └── ChartTooltip.vue          # shared tooltip (value first, label after)
├── views/
│   └── GraphView.vue     # /graph: totals, map, adoption, matrix; holds the shared selection
└── locales/              # pt, en, es, it (key graph.*)
```
