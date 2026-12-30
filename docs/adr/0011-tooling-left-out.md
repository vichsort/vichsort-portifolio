# 0011. No pre-commit hooks, Lighthouse CI or coverage target

- **Status:** Accepted
- **Date:** 2026-10-13

## Context

The technical foundation followed market practice, cut down to a portfolio kept by one person. Some common pieces were weighed against that.

## Decision

Left out:

- **Pre-commit hooks (husky).** CI already blocks what matters; working alone, a pre-commit hook only slows each commit down.
- **Lighthouse CI.** On GitHub's runners the score fluctuates. What it would block reliably is already covered by `check:dist`, Playwright and axe.
- **A coverage target.** It becomes a vanity number.

## Consequences

- `npm run check` is the single gate. CI runs the same scripts split into parallel jobs (a25), so a script added to `check` goes into `.github/workflows/ci.yml` too.
- Pinia was discussed in the same session and left undecided.
