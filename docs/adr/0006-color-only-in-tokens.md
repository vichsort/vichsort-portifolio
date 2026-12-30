# 0006. Color exists only in `tokens.css`

- **Status:** Accepted
- **Date:** 2026-10-13

## Context

Most colors already came from tokens, but some were written in components as exceptions: the macOS window buttons, text and gradient over photos, translucent black in shadows and overlays. Each exception was a color the theme could not reach and a rule nobody could check.

## Decision

Every color comes from a token in `core/styles/tokens.css`, with no exceptions, the terminal included.

- Colors that do not change with the theme are tokens too, in the `:root` block that applies to both themes.
- A variation of a token (the same color, more transparent) is `color-mix(in srgb, var(--token) 40%, transparent)`, never the color written again.

## Consequences

- Stylelint with `stylelint-declaration-strict-value` enforces it in `npm run check`.
- A new color is a new token, with its values in both themes and a row in [docs/design.md](../design.md).
