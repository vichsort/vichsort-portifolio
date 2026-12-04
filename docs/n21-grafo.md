# n21 /// Graph page: draft of the design document

Starting point for the `n21` design document, to be approved before any code. Still open: what matters most to show (it sets the hierarchy) and which analyses are most "Vitor".

## Goal

The page does not only show what was done: it shows that Vitor thinks outside the box, as in Obsidian. It has to be a data source and impress. Three layers on the same page:

- **art**: the live map, in the site's identity (neon, the ASCII look of the hero);
- **source**: everything navigable down to the node;
- **science**: analyses that reveal what you do not see reading the projects one by one, with the method in view.

## Problems today

- A click goes to the page when the node has one and opens the menu when it does not (tech, topic): the user cannot predict it.
- The layout is computed once and drawn still, with no zoom, drag or movement: it looks frozen.
- Everything depends on hover and does not work on touch.
- In the tech x project matrix, the columns rotate and cut names ("Cemitério Caboclo" becomes "Cemitério") and, on a phone, it only fits by scrolling sideways.
- Adoption over time has 39 rows with no grouping.
- The charts do not talk to each other.

## Interaction, Obsidian style

- Left click selects (highlights the neighbors and opens a side panel with a summary, links and "open"), never navigates directly.
- Double click or the panel button opens the page.
- Right click opens the site's node menu.
- The wheel zooms, dragging the background pans the view, dragging a node moves it and the simulation reacts and settles.
- Local graph: the node and its neighbors 1 or 2 levels out.
- On touch: tap selects, pinch zooms, press and hold opens the menu.

## Map library

Plain TS, with no Vue and no imports from the site (physics, canvas, zoom and drag, events), written as if it were a library already. Proposal: physics from `d3-force` (small, no DOM) and the rest by hand (canvas, zoom, events, touch), which is the part that shows the work; the Vue component only wraps it.

It stays in this repository, in an isolated folder, while the API changes; it moves to its own repository (and gets published) once it settles, and becomes a portfolio project on its own. A full Obsidian clone (editor, vault, plugins) is out: that is another product.

## Steps, in this order

1. **Vault audit** (`c9`): the analyses are only worth something if the links are right.
2. **Analyses at build time**, delivered and tested before the new page exists. The content plugin (`scripts/contentPlugin.mjs`) computes them and hands over a ready module (`virtual:content/analytics`): light in the browser, reproducible and up to date with the content. Each analysis answers a question someone would ask about Vitor and carries a "how it was computed" note. The data is descriptive (about 140 nodes, 18 projects), not statistical; it suits network analysis well. Candidates, from strongest to simplest:
   - communities: the algorithm finds the areas of work by itself, to compare with the manual topics;
   - betweenness centrality: the techs and themes that bridge areas (Python between web and data, maybe);
   - stack eras: when each tech comes in and goes out, projects in parallel (peak of 9 in Oct 2025);
   - project similarity (Jaccard over the links), projected in 2D: the map of look-alikes;
   - co-authorship network: 32 co-authors in 9 researches.

   Communities and centrality also draw the map: communities become regions and centrality, the node size.
3. **The map library**, with tests.
4. **The page.** The interactive map as the lead, full width, with the side panel; below it, the analyses, which filter along with the selection on the map. Period and type as filters; techs grouped by area, in the stack colors.
