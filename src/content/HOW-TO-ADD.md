# How to add a node

Each thing in the portfolio (tech, project, research...) is a folder with the structure and one text per language:

```
techs/nova-tech/
├── nova-tech.md       # structure: links, dates, URLs (no language)
├── nova-tech.pt.md    # text in Portuguese (required)
├── nova-tech.en.md    # text in English (required)
├── nova-tech.es.md    # text in Spanish (optional)
└── nova-tech.it.md    # text in Italian (optional)
```

## From the terminal (faster)

```
npm run content:new -- <type> <id>
```

Example: `npm run content:new -- project meu-app` creates `projects/meu-app/` with the structure and the pt and en texts, filled in from the template. For es or it, copy one of the texts and rename it.

Types: `tech`, `topic`, `role`, `category`, `group`, `project`, `certification`, `research`, `timeline`, `photo`, `collection`.

## From Obsidian

1. Create the folder `<type>/<id>/` (e.g. `techs/nova-tech/`).
2. Create the note `<id>` inside it and insert the type's template (`tech`).
3. Create the notes `<id>.pt` and `<id>.en` (and, if you want, `<id>.es` and `<id>.it`) and insert the text template (`tech.texto`).

The templates are in [[_templates/tech|_templates]]. To insert them from Obsidian, turn on the **Templates** plugin (Settings → Core plugins) and set its template folder to `_templates`.

## After creating it

1. Replace the example values. The comments (`# obrigatório`, `# opcional`) say what can stay empty; optional fields can be deleted.
2. Extra files in the folder: `icon.svg` (techs and topics), `cover.jpg` (projects and gallery photos) and `certificate.pdf` (certifications, at `/certificates/<id>.pdf`) are picked up on their own.
3. Run `npm run check:content` to validate and `npm run content:index` to update the index.

## Quick rules

- The `id` is the folder name: lowercase, with hyphens, no accents, unique across the whole vault.
- Links are **quoted** wikilinks: `- "[[python]]"`.
- Text is optional (except titles and names that change per language). Without a language's file, the site shows the English (or Portuguese) text with the "Not translated" notice.
- `source: placeholder` or `source: auto-generated` in the structure marks provisional content or content drafted automatically. Delete the line after reviewing it.
- Loose notes here at the root and folders starting with `_` do not reach the site.

Full reference: `GRAPH.md` at the repository root.
