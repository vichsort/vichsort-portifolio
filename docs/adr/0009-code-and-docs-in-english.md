# 0009. Code and documentation in English

- **Status:** Accepted
- **Date:** 2026-10-13

## Context

Comments (about 800 blocks) and documents (ARCHITECTURE, DESIGN, GRAPH, folder READMEs) were written in Portuguese, while commit messages and identifiers were already in English. The repository is public and part of the portfolio: whoever opens it should be able to read it, and English is the common language of code.

## Decision

Code comments and documentation are written in English, records like this one included.

- The site's content stays in its four languages (pt, en, es, it).
- `PENDENCIAS.md` stays in Portuguese: it is a work list, not documentation.
- The comment rules do not change: say why, never repeat the code.

## Consequences

- The migration is item `a22`. Until it ends, the repository mixes both languages.
- New comments and documents are written in English from now on.
