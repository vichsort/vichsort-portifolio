# 0007. The animations switch wins over the system

- **Status:** Accepted
- **Date:** 2026-10-13

## Context

The site has an animations switch in its settings, and the system has `prefers-reduced-motion`. A CSS rule turned animations off under the media query, with an exception for an `html.force-motion` class that nothing set: with reduced motion on in the system, CSS animations stayed off even with the site's switch on.

## Decision

The system decides only on the first visit. After the visitor chooses on the site, the switch wins, and it can turn animations on even when the system asks for reduced motion.

- All CSS checks one class, `html.motion-off` (in a scoped component, plain `.motion-off .x`: the scope goes only on the last selector, while `:global(.motion-off) .x` compiles to `.motion-off` alone and drops the rest), never the media query.
- JavaScript checks `isMotionAllowed`.
- The script in `index.html` applies the class before the first frame, so nothing moves before the app loads.

## Consequences

- One source of truth for CSS and JavaScript.
- `npm run test:e2e` checks both directions: the switch against the system setting.
