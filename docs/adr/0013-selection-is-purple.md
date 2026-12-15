# 0013. Controls are not selectable, selection is purple

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

[0008](0008-text-selection.md) made the selection cyan, the color of the terminal prompt. Outside the terminal, cyan is an accent of the neon scenes, and a selected paragraph looked foreign to the rest of the site, which is purple and blue.

## Decision

Only the color changes; what selects and what does not stays as in 0008:

- What is a control does not select: buttons, filters, `nav`, `.badge`. The rule is in `reset.css`.
- What is content selects, titles and the e-mail included.
- Selection is the brand purple (`--accent`) with white text (`--text-on-primary`), in both themes.
- A component that drags (a carousel) or a window frame removes selection in its own CSS.

## Consequences

- `npm run test:e2e` checks what selects and what does not.
