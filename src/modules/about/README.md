# About module (`src/modules/about`) /// vichsort-portifolio

The overview page (`/overview`): profile, development stack, engineering approach, interactive timeline and a mosaic of field photos.

## How it works

- Each section of the page is its own component, in the order of `OverviewView`: profile, stack, chart preview, description, timeline and gallery.
- The timeline (`TimelineSection`) keeps the left column fixed on screen (title, year track and filters) while the milestones scroll on the right, grouped by year; the active year follows the scroll (`IntersectionObserver`). No scroll lock: it behaves the same with reduced motion, and becomes a single column on a phone.
- The milestones are all real and come from the graph: timeline nodes (education, work), researches and featured projects (`featured: true`), put together in `OverviewView`.
- The gallery (`GallerySection`, only when there are photos) is a mosaic of the three most recent photos: two stacked on the left and the newest one large on the right (on a phone, large on top and the two side by side below), with a link to the full gallery (`/gallery`, `gallery` module).
- Right after the stack comes a preview of the charts (`GraphPreviewSection`, from the [graph](../graph/README.md) module), with the link to `/graph`.
- Data sources: the timeline milestones (`src/content/timeline/`, researches and featured projects) and the stack come from the content graph (the `about-stack` collection, see [docs/graph.md](../../../docs/graph.md)). The gallery photos come from `src/content/gallery/`. The profile and the README texts are in `src/modules/about/locales/`, one file per language.

## Files

```
src/modules/about/
├── components/
│   ├── ProfileSummarySection.vue    # profile, studies at UFSM, status and contact
│   ├── CoreStackSection.vue         # main stack and everyday tools
│   ├── DescriptionSection.vue       # grid with the personal narrative and a macOS window
│   ├── MacWindow.vue                # frame with macOS window controls
│   ├── GithubReadmeContent.vue      # content styled as GitHub Markdown
│   ├── TimelineSection.vue          # timeline: fixed column (years, filters) and milestones by year
│   ├── TimelineItemCard.vue         # card for a timeline event, reused
│   └── GallerySection.vue           # mosaic of field and behind-the-scenes photos
├── composables/
│   └── useTimeline.js               # filter by category, ordering and grouping by year
├── locales/
│   └── <language>.json              # UI and profile text (pt, en, es, it)
├── views/
│   └── OverviewView.vue             # the '/overview' route and the closing CTA block
└── README.md                        # this file
```

## Gallery photos

Photos are content graph nodes, in `src/content/gallery/<id>/` (type `photo`): the image sits in the folder as `cover.*`, and each language has a title, a caption and a location. The overview page shows the four most recent; the full page is in the `gallery` module (`/gallery`).

```
npm run content:new -- photo minha-foto
```

The `format` field of the structure sets how the photo fits the overview page grid:

- `portrait`: vertical photo, 2 rows tall (`grid-row: span 2`).
- `landscape`: horizontal photo, 2 columns wide (`grid-column: span 2`).
- `square`: default photo, 1 column by 1 row (`1x1`).

## Maintenance

1. Keep the keys in sync across every language file in `locales/`.
2. When a photo node has no `cover.*` yet, the card renders a geometric pattern and a placeholder icon without breaking the layout.
3. Titles use `Montserrat` (`var(--font-body)`); the arcade font is only for section headings.
