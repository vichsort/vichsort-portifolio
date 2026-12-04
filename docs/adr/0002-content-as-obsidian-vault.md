# 0002. Content as an Obsidian vault

- **Status:** Accepted
- **Date:** 2026-10-06

## Context

Content was spread across the code: projects as Markdown files with duplicated frontmatter per language, certifications, researches and the timeline inside module dictionaries, project categories and tags as free text, and the stacks and hero roles as lists written by hand in components. The same tech was named in several places, and nothing knew which projects used it.

## Decision

Content is a graph of linked notes in `src/content/`, in the Obsidian model. The full specification is in [GRAPH.md](../../GRAPH.md).

- One node per folder, named after its `id`. The main file has the folder's name (`python/python.md`), so `[[python]]` resolves in Obsidian.
- The node type is the parent folder; there is no `type` field.
- Structure (links, dates, URLs) lives in a file without language. Text lives in one file per language (`python.pt.md`). Translating never creates or breaks a link.
- Links are declared once. Backlinks are computed: the uses of a tech are whoever points to it.
- Text is allowed, not required. The site hides what does not exist; a missing translation falls back with a notice.

## Consequences

- `src/content/` opens as a vault, and Obsidian's graph shows the same links the site uses (still to be confirmed for links in properties: `c4`).
- Module dictionaries hold only interface text. Content never lives in a module.
- `npm run check:content` validates the graph; `content:new` creates a node from `_templates/`; `content:index` regenerates `index.md`.
- The terminal's file system, the node menus and the graph page all read the same graph.
