# 0001. Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-10-13

## Context

Decisions lived inside the items of `PENDENCIAS.md`. When an item was done it left the list, and the reason behind the decision went with it: only the git history kept it, scattered across commits.

## Decision

Every decision that shapes the code is recorded here, one per file, in the format proposed by Michael Nygard: context, decision, consequences.

- Files are numbered in order and never reused.
- A record is not rewritten. When a decision changes, a new record replaces it, and the old one only gets its status changed to `Superseded by NNNN`.
- Records are written in English ([0009](0009-code-and-docs-in-english.md)).
- Decisions taken before this record were written retroactively, from the documents and the git history.

## Consequences

- `PENDENCIAS.md` stays a work list: what to do, not why the code is the way it is.
- `ARCHITECTURE.md` states the rules and points here for the reasons.
