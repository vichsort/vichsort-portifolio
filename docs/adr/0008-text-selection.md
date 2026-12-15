# 0008. Controls are not selectable, selection is cyan

- **Status:** Superseded by [0013](0013-selection-is-purple.md)
- **Date:** 2026-10-13

## Context

There was a global `::selection` and a few loose `user-select: none`. The first idea was to leave only running text selectable, in the neon color of each area.

## Decision

The rule adopted is simpler:

- What is a control does not select: buttons, filters, `nav`, `.badge`. The rule is in `reset.css`.
- What is content selects, titles and the e-mail included.
- Selection is cyan (`--neon-cyan`) with the text in the background color, in both themes.
- A component that drags (a carousel) or a window frame removes selection in its own CSS.

## Consequences

- `npm run test:e2e` checks what selects and what does not.
