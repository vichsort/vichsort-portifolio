import { LANGS, REQUIRED_LANGS, SOURCES, TYPES } from './schema.ts';
import type { ContentGraph, ContentNode, Issue, Report } from './types.ts';

const DATE = /^\d{4}(-\d{2})?$/;

/**
 * Content rules from docs/graph.md (section 6) that need the graph already built.
 * Read and link errors come from buildGraph itself.
 *
 */
export function validateGraph(graph: ContentGraph): Issue[] {
  const issues: Issue[] = [];
  const report: Report = (level, code, where, message) =>
    issues.push({ level, code, where, message });

  const collected = new Set<string>();
  for (const node of graph.nodes.values()) {
    if (node.type !== 'collection') continue;
    for (const { items } of node.groups || [])
      items.forEach((id) => collected.add(id));
  }

  for (const node of graph.nodes.values()) {
    const def = TYPES[node.type];
    const file = `${node.path}/${node.id}.md`;

    for (const field of def.required || []) {
      const value = field in node.links ? node.links[field] : node.data[field];
      if (
        isEmpty(value) &&
        !(field === 'items' && node.groups?.some((g) => g.items.length))
      ) {
        report(
          'error',
          'missing-field',
          file,
          `missing required field: ${field}`,
        );
      }
    }

    for (const [field, allowed] of Object.entries(def.enums || {})) {
      const value = node.data[field];
      if (!isEmpty(value) && !allowed.includes(String(value))) {
        report(
          'error',
          'bad-enum',
          file,
          `${field}: "${value}" is not one of ${allowed.join(', ')}`,
        );
      }
    }

    for (const field of def.numbers || []) {
      const value = node.data[field];
      if (!isEmpty(value) && !(typeof value === 'number' && value > 0)) {
        report(
          'error',
          'bad-number',
          file,
          `${field}: "${value}" is not a positive number`,
        );
      }
    }

    const { source } = node.data;
    if (!isEmpty(source) && !SOURCES.includes(String(source))) {
      report(
        'error',
        'bad-enum',
        file,
        `source: "${source}" is not one of ${SOURCES.join(', ')}`,
      );
    }

    if ('date' in node.data) {
      const dates = Array.isArray(node.data.date)
        ? node.data.date
        : [node.data.date];
      for (const d of dates) {
        if (!DATE.test(String(d)))
          report(
            'error',
            'bad-date',
            file,
            `date "${d}" is not in the YYYY or YYYY-MM format`,
          );
      }
    }

    // Optional languages: a missing file is a warning (the site falls back to
    // en), and their fields are only checked when the file exists
    const hasText = REQUIRED_LANGS.some((l) => node.texts[l]);
    for (const lang of LANGS) {
      const text = node.texts[lang];
      if (!text && !REQUIRED_LANGS.includes(lang)) {
        if (hasText)
          report(
            'warning',
            'missing-language',
            `${node.path}/${node.id}.${lang}.md`,
            `no ${lang} text: the site falls back to another language`,
          );
        continue;
      }
      for (const field of def.requiredText || []) {
        if (isEmpty(text?.[field])) {
          report(
            'error',
            'missing-text',
            `${node.path}/${node.id}.${lang}.md`,
            `missing required field: ${field}`,
          );
        }
      }
    }

    checkAsymmetry(node, def.requiredText || [], report);

    if (
      node.type === 'tech' &&
      node.assets['icon.svg'] &&
      !collected.has(node.id)
    ) {
      report(
        'warning',
        'uncollected-tech',
        file,
        'tech with an icon outside any collection',
      );
    }

    // The stacks (home and overview page) show only the icon: without it the image is broken
    if (
      node.type === 'tech' &&
      !node.assets['icon.svg'] &&
      collected.has(node.id)
    ) {
      report(
        'error',
        'missing-icon',
        file,
        'tech in a collection (stack) without icon.svg in its folder',
      );
    }
  }

  return issues;
}

// Optional fields and body wikilinks present in one language and not in another.
// Compares the base language with each of the others (optional ones only if they exist).
function checkAsymmetry(node: ContentNode, required: string[], report: Report) {
  const [base] = REQUIRED_LANGS;
  const others = LANGS.filter(
    (l) => l !== base && (node.texts[l] || REQUIRED_LANGS.includes(l)),
  );
  for (const other of others) compareTexts(node, base, other, required, report);
}

function compareTexts(
  node: ContentNode,
  a: string,
  b: string,
  required: string[],
  report: Report,
) {
  const ta: Record<string, unknown> = node.texts[a] || {};
  const tb: Record<string, unknown> = node.texts[b] || {};
  const fields = new Set([...Object.keys(ta), ...Object.keys(tb)]);

  for (const field of fields) {
    if (required.includes(field)) continue; // already reported as an error
    const inA = !isEmpty(ta[field]);
    const inB = !isEmpty(tb[field]);
    if (inA !== inB) {
      const [has, lacks] = inA ? [a, b] : [b, a];
      report(
        'warning',
        'missing-translation',
        `${node.path}/${node.id}.${lacks}.md`,
        `"${field}" exists in ${has} but not in ${lacks}`,
      );
    }
  }

  const la = new Set(node.bodyLinks[a] || []);
  const lb = new Set(node.bodyLinks[b] || []);
  for (const id of la) {
    if (!lb.has(id))
      report(
        'warning',
        'body-link-asymmetry',
        `${node.path}/${node.id}.${b}.md`,
        `[[${id}]] is cited in ${a} but not in ${b}`,
      );
  }
  for (const id of lb) {
    if (!la.has(id))
      report(
        'warning',
        'body-link-asymmetry',
        `${node.path}/${node.id}.${a}.md`,
        `[[${id}]] is cited in ${b} but not in ${a}`,
      );
  }
}

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}
