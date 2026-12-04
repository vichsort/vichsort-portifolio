/**
 * Resolves CSS tokens into values the canvas can use.
 *
 * @param {Element} el - element the variables are read from (they inherit from :root)
 * @param {{ colors?: Record<string, string>, numbers?: Record<string, string> }} tokens
 *   maps of `key -> --css-variable`; `numbers` goes through parseFloat.
 * @returns {Record<string, string|number>}
 */
export function readPalette(el, { colors = {}, numbers = {} } = {}) {
  const style = getComputedStyle(el);
  const read = (name) => style.getPropertyValue(name).trim();
  const palette = {};

  for (const [key, name] of Object.entries(colors)) palette[key] = read(name);
  for (const [key, name] of Object.entries(numbers))
    palette[key] = parseFloat(read(name)) || 0;

  return palette;
}
