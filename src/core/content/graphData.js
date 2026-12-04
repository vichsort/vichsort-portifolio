/**
 * Chart data (a4), derived from the content graph.
 *
 * Plain JavaScript: takes the graph queries (content or useContent) and
 * returns structures ready to draw. Only structure links count (techs
 * field), so the result is the same in every language.
 */

/** "2025-10" → month index (year * 12 + month - 1). A bare year counts as its first or last month. */
export function monthIndex(value, end = false) {
  const [year, month] = String(value).split('-').map(Number);
  if (!year) return null;
  return year * 12 + (month ? month - 1 : end ? 11 : 0);
}

/** Month index → { year, month } (month from 1 to 12). */
export const fromMonthIndex = (index) => ({
  year: Math.floor(index / 12),
  month: (index % 12) + 1,
});

/** Placeholder (sample) content stays out of the charts. */
const isReal = (node) => node.data.source !== 'placeholder';

/**
 * Projects with their span in months, oldest first.
 *
 * @returns {{ id: string, start: number, end: number, techs: string[] }[]}
 */
export function projectSpans(queries) {
  return queries
    .ofType('project')
    .map((project) => {
      const [first, last = first] = [project.data.date].flat();
      const start = monthIndex(first);
      const end = Math.max(start, monthIndex(last, true));
      return {
        id: project.id,
        start,
        end,
        techs: queries.linked(project.id, 'techs'),
      };
    })
    .filter((project) => project.start !== null)
    .sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
}

/**
 * How each tech is used across projects: in which ones, since when and until when.
 * Order: first use, then number of projects.
 *
 * @returns {{ id: string, projects: object[], first: number, last: number }[]}
 */
export function techUsage(queries) {
  const usage = new Map();
  for (const project of projectSpans(queries)) {
    for (const tech of project.techs) {
      if (queries.node(tech)?.type !== 'tech') continue;
      if (!usage.has(tech)) usage.set(tech, []);
      usage.get(tech).push(project);
    }
  }
  return [...usage.entries()]
    .map(([id, projects]) => ({
      id,
      projects,
      first: Math.min(...projects.map((p) => p.start)),
      last: Math.max(...projects.map((p) => p.end)),
    }))
    .sort(
      (a, b) =>
        a.first - b.first ||
        b.projects.length - a.projects.length ||
        a.id.localeCompare(b.id),
    );
}

/** The n most used techs, keeping first-use order. */
export function topTechs(usage, n) {
  const keep = new Set(
    [...usage]
      .sort(
        (a, b) => b.projects.length - a.projects.length || a.first - b.first,
      )
      .slice(0, n)
      .map((tech) => tech.id),
  );
  return usage.filter((tech) => keep.has(tech.id));
}

/** Period covered by a list of spans, rounded to whole years. */
export function yearDomain(spans) {
  const start = Math.min(...spans.map((s) => s.start ?? s.first));
  const end = Math.max(...spans.map((s) => s.end ?? s.last));
  return {
    start: Math.floor(start / 12) * 12,
    end: Math.floor(end / 12) * 12 + 12,
  };
}

/** Node types shown in the graph, in the fixed palette order (color follows the type). */
export const GRAPH_TYPES = ['project', 'tech', 'research'];

/**
 * Nodes and edges of the knowledge graph: projects, real research and the
 * techs they use. Edges: project/research → tech (techs field) and
 * research → project (body citation, in any language).
 *
 * @returns {{ nodes: { id: string, type: string, degree: number }[], edges: { source: string, target: string }[] }}
 */
export function knowledgeGraph(queries) {
  const sources = [
    ...queries.ofType('project'),
    ...queries.ofType('research').filter(isReal),
  ];
  const ids = new Set(sources.map((n) => n.id));
  const edges = [];
  const seen = new Set();

  const addEdge = (source, target) => {
    const key = `${source}→${target}`;
    if (seen.has(key)) return;
    seen.add(key);
    edges.push({ source, target });
  };

  for (const node of sources) {
    for (const tech of queries.linked(node.id, 'techs')) {
      if (queries.node(tech)?.type !== 'tech') continue;
      ids.add(tech);
      addEdge(node.id, tech);
    }
    if (node.type === 'research') {
      for (const project of queries.outlinks(node.id).project || [])
        addEdge(node.id, project.id);
    }
  }

  const degree = new Map();
  for (const { source, target } of edges) {
    degree.set(source, (degree.get(source) || 0) + 1);
    degree.set(target, (degree.get(target) || 0) + 1);
  }

  // Nodes without any link (research citing no tech or project) stay out of the drawing
  const nodes = [...ids]
    .map((id) => ({
      id,
      type: queries.node(id).type,
      degree: degree.get(id) || 0,
    }))
    .filter((n) => n.degree > 0);
  return { nodes, edges };
}

/** Counts for the /graph page header: all real content, including what the drawing leaves out. */
export function graphStats(queries, graph) {
  return {
    projects: queries.ofType('project').length,
    techs: graph.nodes.filter((n) => n.type === 'tech').length,
    researches: queries.ofType('research').filter(isReal).length,
    links: graph.edges.length,
  };
}
