import { LINK_FIELDS } from './schema.ts';
import type { ContentNode, Edge, GraphStructure } from './types.ts';

/**
 * Rebuilds the graph from the structure serialized at build time (virtual:content/structure).
 * No YAML or Markdown parser: the site gets the data ready.
 */

/** Node as it leaves the build: without the texts, which load per language. */
export type SerializedNode = Omit<ContentNode, 'texts'>;

/** Nodes only: edges come from each node's links (edgesOf) and stay out of the file. */
export interface SerializedGraph {
  nodes: SerializedNode[];
}

/** Mark for a vault file in the built content: its index in the structure's URL list. */
const ASSET_MARK = /@@asset:(\d+)@@/g;

/** Swaps the file marks for the final URL (with the build hash). */
export const resolveAssets = (text: string, urls: string[]): string =>
  text.replace(ASSET_MARK, (_, i) => urls[Number(i)] ?? '');

/** Edges grouped by target. */
export function backlinksOf(edges: Edge[]): Map<string, Edge[]> {
  const backlinks = new Map<string, Edge[]>();
  for (const edge of edges) {
    let list = backlinks.get(edge.to);
    if (!list) {
      list = [];
      backlinks.set(edge.to, list);
    }
    list.push(edge);
  }
  return backlinks;
}

/**
 * Edges from the nodes' resolved links, in the build (graph.ts) and on the site:
 * fields in LINK_FIELDS order (in a collection, the group and then the items of each group)
 * and, last, the body citations of each language.
 */
export function edgesOf(nodes: SerializedNode[]): Edge[] {
  const edges: Edge[] = [];
  for (const { id: from, links, groups, bodyLinks } of nodes) {
    for (const field of LINK_FIELDS) {
      if (field === 'items' && groups) {
        for (const { group, items } of groups) {
          if (group)
            edges.push({ from, to: group, field: 'group', lang: null });
          for (const to of items)
            edges.push({ from, to, field: 'items', lang: null });
        }
        continue;
      }
      for (const to of [links[field] ?? []].flat())
        edges.push({ from, to, field, lang: null });
    }
    for (const [lang, ids] of Object.entries(bodyLinks)) {
      for (const to of ids) edges.push({ from, to, field: 'body', lang });
    }
  }
  return edges;
}

export function hydrateGraph(
  { nodes }: SerializedGraph,
  assetUrls: string[],
): GraphStructure {
  const edges = edgesOf(nodes);
  const map = new Map<string, ContentNode>(
    nodes.map((n) => [
      n.id,
      {
        ...n,
        texts: {},
        assets: Object.fromEntries(
          Object.entries(n.assets).map(([file, mark]) => [
            file,
            resolveAssets(mark, assetUrls),
          ]),
        ),
      },
    ]),
  );

  // Same rule as the build (graph.ts): id or alias, case-insensitive; on a conflict,
  // which validation already reports, the first one wins (ids, then aliases)
  const lookup = new Map<string, string>();
  for (const n of nodes) lookup.set(n.id.toLowerCase(), n.id);
  for (const n of nodes) {
    for (const alias of n.aliases) {
      const key = alias.toLowerCase();
      if (!lookup.has(key)) lookup.set(key, n.id);
    }
  }

  return {
    nodes: map,
    edges,
    backlinks: backlinksOf(edges),
    resolve: (target) => lookup.get(String(target).toLowerCase()) || null,
  };
}
