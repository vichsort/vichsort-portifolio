# 0016. The graph page is written for a recruiter

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

The `/graph` page (`n21`) could become many things: an Obsidian clone, a network analysis of the stack, a timeline with a period slider. Each one pulls the page toward a different reader, and most of them toward a technical one who rarely opens a portfolio.

## Decision

- **The reader is a recruiter.** Short texts, no method on display, everything readable without technical background. Every text speaks in the first person ("my projects").
- **What the page shows, in this order:** how the stack changed over time, the areas worked in and how they connect, and the strongest projects. The way of thinking is left to the map itself, with no section of its own.
- **Sections apart.** The map on top, the adoption over time below it as its own section, then the tech x project matrix. The map does not change with time: there is no period slider or time filter tied to it.
- **The page shows the data and draws no conclusions from it.** No communities, centrality, project similarity, stack eras or co-authorship network.
- **The map behaves like Obsidian's.** Physics groups what is linked, featured projects are larger and always named, a click selects and fills a side panel, and opening a page is a double click or the panel's button. The library under it is `forcemap` ([0012](0012-libraries-in-src-lib.md)). A full Obsidian clone (editor, plugins, editing the vault from the site) is out.

## Consequences

- The adoption chart is grouped by tech family, taken from the `techs` links that already exist ([docs/graph.md](../graph.md), section 4.1). A new tech joins a family by declaring its parent.
- The canvas needs a text version for keyboards and screen readers: the side panel is HTML, an `aria-live` line reads each node, and the chart and the matrix below carry the same links as text.
- What the page does today is in the [graph module README](../../src/modules/graph/README.md).
