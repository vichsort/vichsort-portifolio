# Projects module (`src/modules/projects`) /// vichsort-portifolio

The listing, filters, home showcase and detail pages of every project in the portfolio.

## Where the data comes from

- Projects are content graph nodes, in `src/content/projects/<id>/`. Format, fields and links are in [docs/graph.md](../../../docs/graph.md).
- A new project needs no route and no JSON edit. `useProjects.js` reads the projects from the graph and hands them to the views in the shape below.
- The `locales/*.json` files hold interface labels only (placeholders, section titles, action buttons and counters).

## Files

```
src/modules/projects/
├── index.ts          # public API (a19): ProjectShowcaseSection, the home showcase
├── components/
│   ├── ProjectCard.vue             # card with 'grid' and 'list' variants (catalog) and 'carousel' (home)
│   ├── ProjectPagination.vue       # symmetric navigation (Previous / Next) for the detail page
│   └── ProjectShowcaseSection.vue  # horizontal carousel on the home page, with drag to scroll
├── composables/
│   └── useProjects.js              # graph projects in the views' shape + date formatter
├── locales/
│   └── <language>.json             # UI text (pt, en, es, it)
└── views/
    ├── ProjectsListView.vue        # the '/projects' route (grid or list, with the search bar and filters)
    └── ProjectDetailView.vue       # the '/projects/:slug' route (full project article)
```

## Adding a project

Create the folder `src/content/projects/<id>/` with:

1. `<id>.md` /// structure: `category`, `date`, `techs`, `topics`, `roles`, `github`, `live`
2. `<id>.pt.md` and `<id>.en.md` /// `title`, `summary` and the full article in the body
3. `cover.jpg` (optional) /// cover image

The full format, with an example, is in [docs/graph.md](../../../docs/graph.md) (sections 4.5 and 5.3). Then run `npm run check:content` and `npm run content:index`.

## Composables and helpers

### 1. `useProjects()`

- `loadAllProjects(locale = 'pt')`: array with every project in the graph. `category` and `techs` come as display names; the ids are in `categoryId` and `techIds`.
- `loadProject(id, locale = 'pt')`: one project, with its compiled HTML in `.html`.
- `getAdjacentProjects(currentId, locale = 'pt')`: `{ prev, next }` with the neighboring projects, for circular pagination.
- `formatDateRange(dateVal)`: formats `["2024-08", "2024-12"]` as `"08/2024 /// 12/2024"`.

### 2. Search and filters

- In the listing, search and filters come from `useListingFilters` and the `ListingToolbar` bar (in `src/shared/`), shared by projects, researches and certifications; the grid/list choice is global (`useListingView`). With `?ref=<id>` in the URL (`useRefFilter`), the listing shows only what points to that node, with a removable chip in the bar. The page only declares where the search looks (title, summary, category, techs) and the filters (category, technology, year).

## Maintenance

1. `npm run check:content` reports missing required fields and texts that exist in one language and not in the other.
2. Dates are `YYYY-MM` (or `YYYY` alone); the validation rejects any other format.
3. For closed-source projects or projects with no live demo, keep `github: ""` or `live: ""`. Do not add fake links (`#`).
4. Project titles use **Montserrat** (`var(--font-body)`). The arcade font (`var(--font-heading)`) is kept for the app's global titles.
