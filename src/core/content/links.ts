/**
 * Wikilinks in the Obsidian format.
 *
 * Accepts "[[id]]", "[[id|label]]" and "[[id#section]]". Also accepts the
 * bare id ("python") and the unquoted form that YAML turns into a nested
 * list ([["python"]]).
 */

const WIKILINK = /^\[\[([^\]|#]+)(?:[#|][^\]]*)?\]\]$/;

// Captures [[target|label]] in the body, skipping embeds (![[...]])
const BODY_WIKILINK = /(!?)\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g;

/**
 * Target of a frontmatter link value, as written (without brackets), or null if empty.
 */
export function parseLink(value: unknown): string | null {
  let v = value;
  while (Array.isArray(v) && v.length === 1) v = v[0];
  if (typeof v !== 'string') return null;

  const text = v.trim();
  if (!text) return null;

  const match = text.match(WIKILINK);
  return (match ? match[1] : text).trim();
}

/**
 * Targets of a multi-link field; accepts a single value and skips empty ones.
 */
export function parseLinkList(value: unknown): string[] {
  if (value === undefined || value === null || value === '') return [];
  const list: unknown[] = Array.isArray(value) ? value : [value];
  return list
    .map(parseLink)
    .filter((target): target is string => Boolean(target));
}

/**
 * Wikilink targets of a Markdown body, as written, without embeds.
 */
export function extractBodyLinks(body: string): string[] {
  const targets: string[] = [];
  for (const match of String(body || '').matchAll(BODY_WIKILINK)) {
    if (match[1] === '!') continue;
    targets.push(match[2].trim());
  }
  return targets;
}

/**
 * Swaps each wikilink in the body for what the replacer returns (embeds included).
 */
export function replaceBodyLinks(
  body: string,
  replacer: (
    target: string,
    label: string | undefined,
    embed: boolean,
  ) => string,
): string {
  return String(body || '').replace(
    BODY_WIKILINK,
    (_, bang: string, target: string, label: string | undefined) =>
      replacer(target.trim(), label?.trim() || undefined, bang === '!'),
  );
}
