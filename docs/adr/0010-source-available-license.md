# 0010. Source-available license

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

The code is public so people can learn from it, and parts of it (the NEAT tokens and components) are useful elsewhere. But the repository is a personal portfolio: a copy published under someone else's name is exactly what it must not allow. Every open source license, MIT included, allows redistribution, so none of them fits. MIT was the first plan and was dropped before being applied.

## Decision

All rights reserved, with an explicit permission in `LICENSE`:

- **Allowed:** reading, cloning, running and studying the code; using parts of the code and of NEAT in one's own projects, commercial ones included, with credit to Vitor Mignoni and a link to the repository.
- **Not allowed:** republishing the site or the repository, whole or adapted, or using it as one's own portfolio.
- **Outside the permission:** the identity (the logo and the `///`), `src/content/`, the images in `public/` and the personal texts in the dictionaries (about, testimonials).

The project does not accept pull requests; a short `CONTRIBUTING.md` says so and welcomes issues.

## Consequences

- The repository is source-available, not open source.
- The license gives grounds to ask for a copy to be taken down; it does not stop anyone from cloning a public repository.
- `LICENSE` and `CONTRIBUTING.md` are item `a23`; the explanation in the README comes with the new README (`a15`).
