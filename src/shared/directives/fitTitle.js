/**
 * Page title that fits on a phone (n19). The title font is monospaced
 * (1em per character), so the longest word sets the largest size: the directive
 * writes --title-chars on the element, and .page-title (core/styles/utilities.css) does the math.
 * "Investigaciones" shrinks on a phone; "Sobre" keeps its usual size.
 *
 * Usage: <h1 v-fit-title class="page-title">...</h1>
 */
const longestWord = (text) =>
  Math.max(
    1,
    ...text
      .trim()
      .split(/\s+/)
      .map((word) => word.length),
  );

const fit = (el) =>
  el.style.setProperty(
    '--title-chars',
    String(longestWord(el.textContent || '')),
  );

// updated: a language change changes the text
export const vFitTitle = { mounted: fit, updated: fit };
