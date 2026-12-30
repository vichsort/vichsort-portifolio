/**
 * The content catalog (a31): ids, titles and relations of the graph, which meta.mjs
 * writes to dist/content-index.json on every build. The analytics stores node ids
 * only; the private dashboard, on another origin, reads this file to show titles
 * and to add up views by tech, category and year. So a new node reaches the
 * dashboard with the deploy that publishes it.
 *
 * Only what the pages already show. Never visit data: that stays behind the token.
 */

export const CATALOG_FILE = 'content-index.json';
export const CATALOG_VERSION = 1;

/** The dashboard is in Portuguese; a node without pt text falls back to en. */
const LANGS = ['pt', 'en'];

// Projects have a [start, end] range; the start is the year they belong to
const yearOf = (date) => {
  const first = Array.isArray(date) ? date[0] : date;
  const year = typeof first === 'string' ? Number(first.slice(0, 4)) : NaN;
  return Number.isInteger(year) ? year : undefined;
};

function titleOf(node) {
  for (const lang of LANGS) {
    const text = node.texts?.[lang];
    if (text?.title || text?.name) return text.title || text.name;
  }
  return node.data?.name || node.data?.title || null;
}

/** The catalog of a graph, as written to dist. */
export function contentIndex(graph) {
  const nodes = [...graph.nodes.values()]
    .map((node) => {
      const links = node.links ?? {};
      const entry = { id: node.id, type: node.type, title: titleOf(node) };
      const year = yearOf(node.data?.date);
      if (year) entry.year = year;
      if (links.category) entry.category = links.category;
      if (links.techs?.length && node.type !== 'tech')
        entry.techs = links.techs;
      if (links.topics?.length && node.type !== 'topic')
        entry.topics = links.topics;
      if (node.data?.featured) entry.featured = true;
      return entry;
    })
    .sort((a, b) => a.type.localeCompare(b.type) || a.id.localeCompare(b.id));
  return { version: CATALOG_VERSION, nodes };
}

/** Problems of the catalog in dist against the graph, or an empty list. */
export function checkContentIndex(text, graph) {
  let catalog;
  try {
    catalog = JSON.parse(text);
  } catch {
    return ['not valid JSON'];
  }
  if (catalog.version !== CATALOG_VERSION || !Array.isArray(catalog.nodes))
    return [`expected version ${CATALOG_VERSION} with a nodes list`];

  const listed = new Map(catalog.nodes.map((node) => [node.id, node]));
  const problems = [];
  for (const id of graph.nodes.keys()) {
    if (!listed.has(id)) problems.push(`missing ${id}`);
    else if (!listed.get(id).title) problems.push(`${id} has no title`);
  }
  for (const id of listed.keys())
    if (!graph.nodes.has(id)) problems.push(`unknown ${id}`);
  return problems;
}
