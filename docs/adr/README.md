# Architecture Decision Records

One decision per file: the context that forced it, what was decided and what follows from it. Format and rules in [0001](0001-record-architecture-decisions.md).

| #                                                 | Decision                                          | Status   |
| :------------------------------------------------ | :------------------------------------------------ | :------- |
| [0001](0001-record-architecture-decisions.md)     | Record architecture decisions                     | Accepted |
| [0002](0002-content-as-obsidian-vault.md)         | Content as an Obsidian vault                      | Accepted |
| [0003](0003-vault-read-at-build-time.md)          | The vault is read at build time                   | Accepted |
| [0004](0004-router-outside-core.md)               | The router lives outside `core`                   | Accepted |
| [0005](0005-layers-and-module-public-api.md)      | Layers and a public API per module                | Accepted |
| [0006](0006-color-only-in-tokens.md)              | Color exists only in `tokens.css`                 | Accepted |
| [0007](0007-motion-switch-wins-over-system.md)    | The animations switch wins over the system        | Accepted |
| [0008](0008-text-selection.md)                    | Controls are not selectable, selection is cyan    | Superseded by 0013 |
| [0009](0009-code-and-docs-in-english.md)          | Code and documentation in English                 | Accepted |
| [0010](0010-source-available-license.md)          | Source-available license                          | Accepted |
| [0011](0011-tooling-left-out.md)                  | No pre-commit hooks, Lighthouse CI or coverage target | Accepted |
| [0012](0012-libraries-in-src-lib.md)              | Libraries live in `src/lib/`, apart from the layers | Accepted |
| [0013](0013-selection-is-purple.md)               | Controls are not selectable, selection is purple  | Accepted |
| [0014](0014-resume-off-for-now.md)                | The resume is off for now                         | Accepted |
| [0015](0015-own-analytics.md)                     | The site counts its own visits                    | Accepted |
| [0016](0016-graph-page-for-recruiters.md)          | The graph page is written for a recruiter         | Accepted |

## Writing a new one

Copy the shape of any record: `# NNNN. Title`, then `Status`, `Date`, and the sections `Context`, `Decision` and `Consequences`. Next free number, file name in kebab case, a row in the table above.
