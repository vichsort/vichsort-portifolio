# 0014. The resume is off for now

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

The terminal has a `resume` command (also `cv` and `download`) that downloads a PDF in the active language, and a `resume.pdf` in its file system once a PDF exists. No PDF was ever added, so `help` and the autocomplete offered a command that could only answer "not available yet". The resume is on hold, and the site should not announce what it does not have.

## Decision

- The resume leaves the site for now: no command, no file in the terminal, no pending item (`c7`).
- What connects it is commented out, not deleted, with a pointer to this record: the command in `commands/index.ts`, the file in `vfs/manifest.ts`, the PDF notice in `commands/fs/cat.ts` and its test.
- The implementation stays whole, imported by nothing: `modules/terminal/core/resume.ts` and `commands/portfolio/resume.ts`.
- The texts stay in the four dictionaries, unused, because JSON takes no comments.

## Consequences

- `resume`, `cv` and `download` answer "command not found", like any unknown command.
- The two files are still linted and type-checked, so they do not go stale, but they stay out of the bundle.
- To bring it back: add `src/assets/resume/resume.<lang>.pdf`, uncomment what points to this record (`git grep "ADR 0014"`) and mark this record as superseded.
