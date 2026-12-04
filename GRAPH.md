# Content graph /// vichsort-portifolio

> **Status: migration done.** The vault is in `src/content/` and every page and the terminal read from it. Not done yet: the test in Obsidian (section 10). All data are examples (the current portfolio content is fictional).

This document defines how the portfolio content (techs, topics, roles, categories, projects, certifications, researches, timeline events and collections) becomes a **graph of linked notes**, in the Obsidian model: each thing is a node, nodes cite each other by `id`, and the reverse links (_backlinks_) are computed.

It settles discussion `d1` in [PENDENCIAS.md](PENDENCIAS.md) and is a prerequisite for `n4` (clickable techs) and `n5` (clickable hero roles).

## 1. Principles

1. **One node = one folder.** Each tech, topic, project and so on has its own folder, named after its `id`. Inside it go the structure, the texts per language and the node's files (icon, cover, images).
2. **Structure and text apart.** What the node _is_ (links, dates, URLs) goes in a file with no language. What is _said_ about it (title, definition, long text) goes in one file per language.
3. **Links are declared once**, in the structure file (or in the body of a text, see 3.3). Writing a text in another language never creates or breaks a structure link.
4. **Backlinks are computed.** The "uses" of a tech and the "examples" of a role are whatever points to them; nobody keeps those lists by hand.
5. **Text is allowed, not required.** A node can exist with structure only. The site hides what does not exist instead of making it up. When the text for the active language is missing, it shows another language's text with a notice (section 6).
6. **Obsidian-compatible.** The content folder opens as a _vault_, and Obsidian's graph shows the same links the site uses.

## 2. Where it lives

```
src/content/                         # Obsidian vault root
├── index.md                         # overall index, written by a script (see 2.2)
├── HOW-TO-ADD.md                    # short guide to creating nodes
├── _templates/                      # templates per type: <type>.md and <type>.texto.md (see 2.3)
├── techs/
│   ├── python/
│   │   ├── python.md                # structure
│   │   ├── python.pt.md             # text in Portuguese (optional)
│   │   ├── python.en.md             # text in English (optional)
│   │   └── icon.svg
│   └── vue/
│       └── ...
├── topics/                          # areas and concepts: gis, agritech, edge-computing
├── roles/                           # hero roles
├── categories/                      # project categories: app, cli, website
├── groups/                          # collection groups: languages, frontend, backend
├── projects/
│   └── plante/
│       ├── plante.md
│       ├── plante.pt.md             # title, summary and the full article (body)
│       ├── plante.en.md
│       └── cover.jpg
├── certifications/
├── researches/
├── timeline/
├── gallery/                         # gallery photos (type photo)
└── collections/                     # ordered lists: stacks, hero roles
```

### 2.1 Node folder rules

- **The main file has the same name as the folder** (`python/python.md`, the _folder note_ convention). That is what makes `[[python]]` work in Obsidian, which resolves links by file name. An `index.md` per folder would break the links.
- **The node type is the parent folder.** There is no `type` field: everything in `techs/` is a tech.
- **Texts use the language suffix**: `.pt.md`, `.en.md`, `.es.md`, `.it.md` (list in `src/core/i18n/languages.js`). The name of `python.pt.md` is `python.pt`, so it does not compete with `[[python]]`.
- **Node files have a fixed name when the site depends on them:** `icon.svg` (techs, topics) and `cover.*` (projects, researches, certifications, and the photo itself in the gallery). The site finds these files on its own, with no frontmatter field. Other files (article images) can have any name and are cited from the body.
- **`.obsidian/`** (Obsidian's local settings) goes in `.gitignore`.

- **Loose notes at the root and folders starting with `_`** (like `_templates/`) are not content: the site and the validation ignore them.

### 2.2 Overall index

`src/content/index.md` lists every node, grouped by type, as wikilinks. In Obsidian it is the entry point of the vault and the center of the graph.

It is **written by a script** (`npm run content:index`), not by hand: by hand, it would be out of date with the first new tech. The site does not depend on it (it finds nodes by their folders), and the validation warns when it is out of date.

### 2.3 Templates

`_templates/` has two templates per type: `<type>.md` (structure) and `<type>.texto.md` (text, the same for every language), with comments marking what is required and what is optional.

```
npm run content:new -- project meu-app
```

creates `projects/meu-app/` with `meu-app.md`, `meu-app.pt.md` and `meu-app.en.md` from the templates. The optional languages (es, it) are not created: a forgotten template would show up as a real text, while a missing file falls back with a notice. In Obsidian, the same files serve the **Templates** plugin (template folder: `_templates`).

## 3. Conventions

### 3.1 Ids

- Name of the folder and of the main file, in `kebab-case`, lowercase, no accents: `python`, `web-development`, `aws-cloud-practitioner`.
- **Unique across the whole vault**, not only within the type. A project and a tech with the same id would be ambiguous for Obsidian. The validation reports duplicates.

### 3.2 Links in the structure

They go in the frontmatter, as **quoted wikilinks**, one per line:

```yaml
techs:
  - "[[python]]"
  - "[[vue]]"
```

- The quotes are required. Without them, YAML reads `[[python]]` as a list inside a list.
- The site strips the brackets and uses the id (`python`). Obsidian sees a real link. _(To be confirmed in the installed Obsidian version: links in properties show up in the graph.)_
- `[[vue|Vue 3]]` (link with a label) is accepted; for the link, only the part before the `|` counts.

**Link fields:**

| Field | Points to | Who can declare it |
| :--- | :--- | :--- |
| `techs` | `techs/` | every type except categories and collections |
| `topics` | `topics/` | every type except categories and collections |
| `roles` | `roles/` | projects, certifications, researches, timeline |
| `category` | `categories/` (one only) | projects |
| `items` | any type, ordered | collections |
| `group` | `groups/` (one only, inside `items`) | collections |

Links between concepts are allowed: `flask` declares `techs: [[python]]`, `gis` declares `techs: [[postgis]]`. A link is always written one way, and the backlink shows up on the other side.

### 3.3 Wikilinks in the body

`[[plante]]` or `[[plante|o app]]` inside a language's text becomes a link to the cited node's page (`core/content/routes.ts`: projects and photos have their own page; researches, certifications and timeline lead to the card in the listing, by anchor: `/certifications#id`). Nodes without a page (techs, topics, roles...) become a name with a dotted underline that opens the node menu (section 5.6); the node that owns the text stays out of that menu, and if nothing is left the name stays plain text. A link to the page the text is already on also stays plain text. On the pages, the `v-content-links` directive makes links navigate through the router, without a reload, and opens the menu of the dotted names.

- They count as links in the graph, like the structure ones. Since the body is per language, the link can exist in pt and not in en. The validation warns when that happens.
- A link to an id that does not exist is an error, as in the structure.

### 3.4 Aliases

The `aliases` field is Obsidian's own. With `aliases: [Vue 3, Vue.js]` in `vue.md`, both Obsidian and the site resolve `[[Vue 3]]` to `vue`. This covers the current `Vue 3` vs `Vue.js` problem.

### 3.5 Body of the structure file

The site ignores the body of `python.md`. It can hold notes for Obsidian, for example `![Python](icon.svg)` to see the icon in the note. It does not reach the site, but the repository is public: nothing private there.

### 3.6 Content source

The optional `source` field, in any type, says where the node's content came from:

- `placeholder`: provisional text, not reviewed yet. This is the case for all the initial vault content.
- `auto-generated`: drafted automatically from the GitHub repositories.

Without the field, the content counts as written by hand. When you review a node, delete the line. Any other value is a validation error.

## 4. Node types

For each type: what goes in the structure and what goes in the text. Fields marked with `*` are required.

### 4.1 `techs/` /// technology

| Structure | Text |
| :--- | :--- |
| `name`* /// proper name, the same in every language | `definition` /// what it is (short) |
| `aliases` | `note` /// how I use it (short) |
| `techs`, `topics` /// links between concepts | body /// free text |
| `icon.svg` file | |

### 4.2 `topics/` /// area or concept

Same format as a tech, but the name changes per language ("Análise Espacial" / "Spatial Analysis"). So the name goes in the text.

| Structure | Text |
| :--- | :--- |
| `aliases` | `name`* |
| `techs`, `topics` | `definition`, `note`, body |
| `icon.svg` file (optional) | |

### 4.3 `roles/` /// hero role

| Structure | Text |
| :--- | :--- |
| `techs`, `topics` | `name`* /// "Desenvolvimento Web" / "Web Development" |
| | `description`, body |

The order in the hero comes from the `hero-roles` collection, not from a field in the role.

### 4.4 `categories/` /// project category

| Structure | Text |
| :--- | :--- |
| _(empty)_ | `name`* /// "Aplicativo" / "App" |
| | `description` |

### 4.5 `projects/` /// project

| Structure | Text |
| :--- | :--- |
| `category`* /// link | `title`* |
| `date`* /// `[start, end]` as `YYYY-MM` | `summary`* |
| `techs`, `topics`, `roles` | body /// full article |
| `github`, `live` | |
| `featured` /// `true` to feature it | |
| `cover.*` file | |

### 4.6 `certifications/` /// certification or course

| Structure | Text |
| :--- | :--- |
| `issuer`* /// institution | `name`* |
| `date`* /// `YYYY-MM` | `description` |
| `credential_url` | |
| `techs`, `topics`, `roles` | |
| `cover.*` file (image of the credential) | |

### 4.7 `researches/` /// research or award

| Structure | Text |
| :--- | :--- |
| `date`* | `title`* |
| `authors` | `institution` /// per language ("Universidade Federal" / "Federal University") |
| `paper_url` | `award` /// "1st Place /// Technical Presentation" |
| `techs`, `topics`, `roles` | `description`, body |

The old research `category` ("Iniciação Científica & GIS") is replaced by `topics`. The researches page uses the first topic as the category.

### 4.8 `timeline/` /// career event

| Structure | Text |
| :--- | :--- |
| `date`* | `title`* |
| `kind`* /// `education`, `work`, `research`, `project` | `organization` |
| `link` /// a node (project, research, certification) | `description` |
| `techs`, `topics`, `roles` | |

`link` becomes the card's "View Project" / "View Research" button, with the route of the cited node.

### 4.8b `gallery/` /// gallery photo (type `photo`)

| Structure | Text |
| :--- | :--- |
| `date`* | `title`* |
| `format` /// `portrait`, `landscape`, `square` (fit in the overview page grid) | `caption` /// caption under the photo |
| `link` /// a node (project, research, certification, milestone) | `location` |
| `techs`, `topics`, `roles` | body /// the story of the photo, on the detail page |
| `cover.*` file /// the photo itself | |

The `/gallery` page lists photos from newest to oldest; `/gallery/<id>` shows the full photo, the body, the links and the `link` as "Related". The overview page section shows the four most recent. The page format comes from `core/content/photos.ts` (`photoView`, `allPhotos`).

### 4.9 `groups/` /// collection group

The stack groups ("Languages", "Backend & Data") are nodes of their own, so they can be explained like anything else.

| Structure | Text |
| :--- | :--- |
| `lucide` /// Lucide icon name (optional) | `name`* |
| `icon.svg` file (optional, instead of Lucide) | `description`, body |

The same group can appear in more than one collection (`frontend` on the home page and on the overview page).

### 4.10 `collections/` /// ordered list

A collection says **which nodes appear in a place on the site, and in what order**. The stacks and the hero are collections.

| Structure | Text |
| :--- | :--- |
| `items`* /// links, or groups of links (see 5.4) | `title` |

Planned collections: `home-stack`, `about-stack`, `hero-roles`.

## 5. Full examples

### 5.1 A tech with a definition and a link to another tech

`techs/python/python.md`
```markdown
---
name: Python
aliases:
  - python3
---
![Python](icon.svg)
```

`techs/python/python.pt.md`
```markdown
---
definition: Linguagem de programação interpretada, de tipagem dinâmica e propósito geral.
note: Minha escolha para scripts, ciência de dados e APIs pequenas.
---
```

`techs/flask/flask.md`
```markdown
---
name: Flask
techs:
  - "[[python]]"
---
```

### 5.2 A tech with no text at all

`techs/redis/redis.md` + `techs/redis/icon.svg`
```markdown
---
name: Redis
---
```

No `redis.pt.md` and no `redis.en.md`. That is valid: the card shows the name, the icon and the uses, with no definition.

### 5.3 A project

`projects/plante/plante.md`
```markdown
---
category: "[[app]]"
date: [2024-03, 2024-08]
github: https://github.com/vitor/plante
techs:
  - "[[vue]]"
  - "[[python]]"
  - "[[flask]]"
topics:
  - "[[agritech]]"
roles:
  - "[[web-development]]"
  - "[[data-science]]"
---
```

`projects/plante/plante.pt.md`
```markdown
---
title: PlantE
summary: Gestão agrícola com diagnóstico de pragas por IA.
---

## Sobre o PlantE

A API foi escrita em [[flask|Flask]] e o diagnóstico roda sobre [[gemini]].

![Tela inicial](screenshot-home.png)
```

The `[[gemini]]` in the body creates a `plante → gemini` link in pt only. If `plante.en.md` does not cite `gemini`, the validation warns.

### 5.4 A collection with groups

`collections/home-stack/home-stack.md`
```markdown
---
items:
  - group: "[[languages]]"
    items:
      - "[[typescript]]"
      - "[[python]]"
  - group: "[[frontend]]"
    items:
      - "[[vue]]"
      - "[[react]]"
---
```

`groups/languages/languages.md`
```markdown
---
lucide: code-2
---
```

`groups/languages/languages.pt.md`
```markdown
---
name: Linguagens
description: As linguagens em que escrevo no dia a dia.
---
```

`collections/hero-roles/hero-roles.md` (no groups)
```markdown
---
items:
  - "[[web-development]]"
  - "[[app-development]]"
  - "[[data-science]]"
  - "[[software-architecture]]"
---
```

### 5.5 What the graph computes

Assuming also `tera` (techs: python) and the event `2023-fullstack` (techs: vue, python):

| Query | Result |
| :--- | :--- |
| `backlinks('python')` | techs: `flask`; projects: `plante`, `tera`; timeline: `2023-fullstack`; collections: `home-stack` |
| `backlinks('redis')` | collections only → the card shows "in the stack, no public use yet" |
| `backlinks('data-science')` | projects: `plante` |
| `backlinks('app')` | projects: `plante` (this is how the listing filters by category) |
| `related('plante')` | nodes that share links, ordered by how many they have in common |

Backlinks from collections serve the validation and Obsidian, but do not show on the site's card.

### 5.6 What the visitor sees

**`n4` /// clicking Vue.js in the stack (language pt):** a context menu, macOS style, with what points to the node. No counters and no titles; the label follows the number of items.
```
 [Vue]
┌──────────────────────┐   ┌───────────────────┐
│ Ver projetos       › │ → │ PlantE            │
│ Ver pesquisa         │   │ Cemitério Caboclo │
│ Ver certificado      │   └───────────────────┘
│ Ver na trajetória  › │
│ Relacionadas       › │  (JavaScript, Pinia: grayed out, no target)
└──────────────────────┘
```

- The groups come from `backlinks(id)` by type, without collections; the related techs, from `relatedTechs(id)` (the `techs` field only).
- A single item: the row itself is the link. More than 6: the 6 most recent and "See all", which opens the listing with `?ref=<id>`.
- Certifications, researches and timeline have no page of their own: the link goes to the card, by anchor (`/certifications#id`).
- Hovering opens the submenu; a click pins it. On mobile, the submenu slides into the menu.

**`n5` /// clicking "Data Science" in the hero:** the same menu, with what points to `[[data-science]]`.

**Wikilink in the body:** "Python" in the PlantE text opens the same menu, without PlantE itself (the page you are on). The HTML carries `<button class="node-ref" data-node="python" data-from="plante">`; the `v-content-links` directive opens `NodeMenuHost`, a single menu mounted in `App.vue`.

## 6. Validation

Runs on load in dev (a warning in the console) and in a script, `npm run check:content` (exits with a non-zero code, to run before the build).

| Level | Case | Example |
| :--- | :--- | :--- |
| error | link to an id that does not exist (structure or body) | `"[[pyhton]]"` in `plante.md` |
| error | duplicate id in the vault | `projects/vue/` and `techs/vue/` |
| error | main file named differently from the folder | `techs/python/index.md` |
| error | required field missing | `plante.pt.md` without `title` |
| error | link in the wrong field | `category: "[[python]]"` (python is not a category) |
| error | link field the type does not accept | `roles` in `techs/python/python.md` |
| warning | optional text in one language only | `definition` in `python.pt.md` but not in `python.en.md` |
| warning | body wikilink in one language only | `[[gemini]]` in `plante.pt.md` but not in `plante.en.md` |
| error | tech in a collection (stack) without `icon.svg` | `fastapi` in `home-stack` without the icon in its folder |
| warning | tech with an icon outside every collection | `techs/sass/` with `icon.svg` and outside the stacks |
| warning | `index.md` out of date | new node without running `content:index` |

**Required and optional languages.** pt and en are required: the `requiredText` fields must exist in both. es and it are optional: they are validated only when the file exists, and the asymmetry is always checked against pt.

**Fallback per file, with a notice.** If the node has no text file for the active language, the site uses the first one that exists in the order _active language → en → pt_ and shows the "Not translated" badge (`UntranslatedNote`) on the node's cards and pages. The fallback covers the whole file, not a field: if the language's file exists and an optional field is missing from it, the field does not show. The asymmetry warnings exist so that this does not go unnoticed.

## 7. How the site consumes it

The vault is read at **build** time, not in the browser (a13): the `scripts/contentPlugin.mjs` plugin builds the graph in Node, validates it, renders the Markdown and hands over ready modules. The site never receives the YAML or the Markdown parser.

| Built module | What it holds | When the site downloads it |
| :--- | :--- | :--- |
| `virtual:content/structure` | nodes (data, links, aliases, collections) and the file URLs | in the main bundle |
| `virtual:content/texts/<language>` | each node's text fields (without the body), language fallback already applied | before the first page and on each language change (`loadLocale`, in `core/i18n`) |
| `virtual:content/html/<language>` | bodies in HTML, with wikilinks resolved | when a page with `bodies: 'html'` opens (project and photo detail) |
| `virtual:content/plain/<language>` | bodies in plain Markdown, without wikilinks or embeds | in the terminal (`bodies: 'plain'` on the page; in the home section, on the first command) |

Edges do not travel: the site recomputes them from each node's links (`edgesOf`). Files (`icon.svg`, `cover.*`, article images) are imported by the structure only; the HTML carries a marker (`@@asset:<i>@@`) swapped for the URL when it arrives.

**Contract:** queries stay synchronous. A text asked for before its module arrives comes back empty; so the app mounts only after `loadLocale` for the saved language, a language change only switches the `locale` after the new one is downloaded, and pages that show the body declare `bodies` in the page table (`core/config/pages.js`), which the router waits for. In dev, editing any vault file rebuilds the modules and reloads the page.

```
src/core/content/
├── index.ts         # the graph on the site: structure + texts per language (loadLanguage, requireBodies)
├── structure.ts     # rebuilds the graph from the built structure (hydrateGraph, edgesOf)
├── render.ts        # queries with the whole vault and the rendered Markdown: build only (plugin, meta.mjs)
├── schema.ts        # types, required fields and link fields (section 4)
├── links.ts         # reads "[[id|label]]" in the frontmatter and in the body
├── graph.ts         # builds nodes, resolves ids and aliases, edges and backlinks (in Node)
├── validate.ts      # the rules in section 6
├── queries.ts       # queries with an explicit language, over a text source (TextSource)
├── projects.ts      # project shape used by the pages and the terminal (projectView, allProjects)
├── photos.ts        # gallery photo shape (photoView, allPhotos)
├── graphData.js     # computations over the graph: project periods, tech usage, nodes and edges (graph page, neofetch)
├── routes.ts        # target of each node (nodeRoute) and listing filtered by ?ref= (listingRoute)
├── nodeMenu.ts      # node menu groups (n4/n5): backlinks by type, up to 6 items, "see all"
├── useNodeMenu.ts   # nodeMenu in the active language, turned into ContextMenu items
├── markdown.ts      # renders the body (at build) and the terminal Markdown (downloaded on demand)
└── useContent.ts    # the same queries in the active language, for components
scripts/contentPlugin.mjs  # Vite plugin: the virtual:content/* modules (table above)
scripts/content.mjs  # npm run check:content / content:index / content:new
scripts/vault.mjs    # reads the vault from disk in Node (without Vite), for the scripts and the plugin
scripts/meta.mjs     # after vite build: one index.html per route with the link preview (s10)
```

API for components:

```js
const { node, text, fallback, label, ofType, linked, collection, backlinks, outlinks, related, icon, cover, html } = useContent()

node('python')                     // { id, type, data, aliases, assets, links } (texts stays empty on the site)
text('python')                     // { definition, note } in the active language (or the fallback one), or {}
fallback('python')                 // language used instead of the active one, or null if not needed
label('python')                    // display name in the active language
ofType('research', { recent: true }) // nodes of the type; recent sorts by date, newest first
linked('plante', 'techs')          // ids linked through a field
collection('home-stack')           // [{ group, items }] already resolved, in order
backlinks('python')                // { tech: [...], project: [...], timeline: [...] }
outlinks('python')                 // the reverse: where the node points, grouped by target type
relatedTechs('vue')                // techs linked through the techs field, both ways
related('plante')                  // [{ node, shared }] from most to least similar
icon('python'), cover('plante')    // URLs of the files in the node's folder
html('plante')                     // body in HTML; empty until the language's bodies arrive
```

Outside components (terminal), `content` from `@/core/content` has the same functions, taking the language as the last argument.

For `n4` and `n5`, `<NodeMenu id="...">trigger</NodeMenu>` (`shared/components/node/`) builds the menu of any node on top of the generic `ContextMenu` (`shared/components/ui/menu/`); `TechIcon` is the stacks' tech icon with the menu already attached.

## 8. What changed in the code

| Before | Now |
| :--- | :--- |
| `projects/content/*.{pt,en}.md` with duplicated frontmatter | `content/projects/<id>/` |
| project `category` as text (`App`, `CLI`, `Website`) | `content/categories/` |
| `certifications_page.list` in `certifications/locales/*.json` | `content/certifications/` |
| `researches_page.list` in `researches/locales/*.json` | `content/researches/` |
| `tags` of researches and timeline (free text) | `techs` + `topics` |
| `s5_timeline.events` in `about/locales/*.json` | `content/timeline/` |
| fixed lists in `TechStackSection.vue` and `CoreStackSection.vue` | `collections/home-stack` and `collections/about-stack` |
| `hero.roles` in `home/locales/*.json` | `content/roles/` + `collections/hero-roles` |
| `src/assets/techs/*.svg` | `icon.svg` in each tech's folder |
| fixed stack text in `terminal/core/vfs/connectors.js` | built from `collections/about-stack` |

The `locales/*.json` files keep interface text only: labels, buttons, placeholders.

Since the content is fictional, the migration means rewriting examples, not converting data.

## 9. Out of scope (later gains)

- **Testimonials** (`modules/testimonials`) and the **gallery** (`about/GallerySection.vue`) stay as they are. They can become graph types later: a testimonial linked to the project the person worked on, a photo linked to a timeline event.
- **Graph view on the site**, Obsidian style (maybe in ASCII, with the `AsciiField` engine).
- **Graph navigation from the terminal** (`ls /techs/python` listing backlinks).

## 10. Open questions

1. **Loading.** Implemented as "all at once": the whole vault goes into the initial JavaScript. If the content grows, the long bodies can move to on-demand loading without changing the `useContent` API.
2. **Confirm in Obsidian** that links in properties show up in the graph, with a test vault of 2 or 3 nodes, before migrating.
