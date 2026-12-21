# Researches module (`src/modules/researches`) /// vichsort-portifolio

The listing, filters and display of academic papers, awards and undergraduate research projects in the portfolio.

## How it works

- Researches are content graph nodes, in `src/content/researches/<id>/` (see [docs/graph.md](../../../docs/graph.md)). The `locales/` files hold interface text only.
- The central i18n setup merges this module's dictionaries on its own, under the `researches_page` namespace key.
- Search and filters come from `useListingFilters` and the `ListingToolbar` bar (in `src/shared/`), shared by projects, researches and certifications; the grid/list choice is global (`useListingView`). With `?ref=<id>` in the URL (`useRefFilter`), the listing shows only what points to that node, with a removable chip in the bar. The category, award and year options come from the list itself. In the grid, researches sit in two columns, with a shortened summary (`ResearchCard` with `compact`).

## Files

```
src/modules/researches/
├── components/
│   └── ResearchCard.vue          # card for each research, with metadata and badges
├── locales/
│   └── <language>.json           # UI text (pt, en, es, it)
├── views/
│   └── ResearchesView.vue        # the '/researches' route (search bar and filters + grid or list)
└── README.md                     # this file
```

## Adding a research

Researches are content graph nodes. Create the folder `src/content/researches/<id>/` with:

1. `<id>.md` /// structure: `date`, `authors`, `paper_url`, `techs`, `topics`, `roles`
2. `<id>.pt.md` and `<id>.en.md` /// `title`, `institution`, `award`, `description`

The full format is in [docs/graph.md](../../../docs/graph.md) (section 4.7). The old `category` is now the first topic (`topics`), and the `tags` are the names of the linked techs and topics. Then run `npm run check:content` and `npm run content:index`.

## Maintenance

1. `npm run check:content` reports texts that exist in one language and not in the other.
2. When a paper has no public link or active DOI, leave out `paper_url`, so no empty or broken button is rendered.
3. Research titles use **Montserrat** (`var(--font-body)`); the arcade font (`var(--font-heading)`) is kept for the page header.
