# Graph module (`src/modules/graph`) /// vichsort-portifolio

Charts built from the content graph (`a4`): the `/graph` page and the preview on the overview page (right after the stack).

## What it shows

- **Knowledge map** (`KnowledgeGraph`): projects, real researches and the techs that link them. Node type = color + shape (circle, square, diamond), so identity does not depend on color alone. Selective labels: projects always (except on narrow screens); the rest on hover or focus, together with their neighbors. A click goes to the node's page or opens the node menu (techs). On touch, the first tap selects and the second opens.
- **Adoption over time** (`TechAdoptionChart`): one row per tech, a thin bar per project over its period; overlap gets darker. With `limit`, only the most used techs (the overview page preview uses 10). A table version sits right below it.
- **Tech x project** (`TechMatrix`): a real `<table>`, which is already the accessible version. Hover highlights the row and the column and writes the reading above.

Only structure links (the `techs` field) count, so the result is the same in every language. Researches and certifications with `source: placeholder` are left out; so are nodes with no link at all (they do not show on the map, but they count in the totals at the top).

## Colors

The `--viz-*` tokens in `core/styles/tokens.css` (see [DESIGN.md](../../../DESIGN.md)):

- `--viz-accent`: the single hue of the adoption chart and the matrix (in the dark theme, lighter than `--primary` to pass 3:1 on the surface).
- `--viz-project`, `--viz-tech`, `--viz-research`: a 3-color categorical palette, checked in both themes for every pair (that is the limit for charts where every pair shows together). A fourth node type gets no new color: it comes in with a shape or goes into "other".

## Files

```
src/modules/graph/
├── index.ts          # public API (a19): GraphPreviewSection, the preview on the overview page
├── core/
│   └── forceLayout.js    # deterministic force layout (same input, same drawing)
├── composables/
│   └── usePeriod.js      # months and periods in the active language (Intl)
├── components/
│   ├── GraphPreviewSection.vue   # preview on the overview page + "Explore the graph"
│   ├── KnowledgeGraph.vue
│   ├── TechAdoptionChart.vue
│   ├── TechMatrix.vue
│   └── ChartTooltip.vue          # shared tooltip (value first, label after)
├── views/
│   └── GraphView.vue     # /graph: totals, map, adoption, matrix
└── locales/              # pt, en, es, it (key graph.*)
```
