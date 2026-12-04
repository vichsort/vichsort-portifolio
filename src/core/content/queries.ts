import type {
  ContentNode,
  GraphStructure,
  NodeText,
  NodeType,
} from './types.ts';

const startDate = (node: ContentNode) =>
  String([node.data.date].flat()[0] ?? '');

/** Nodes grouped by type (result of backlinks and outlinks). */
export type NodesByType = Partial<Record<NodeType, ContentNode[]>>;

/**
 * Where node texts come from. In the build (render.ts), the whole vault; on the
 * site (index.ts), the per-language modules, loaded on demand.
 */
export interface TextSource {
  /** Language the node text will be shown in: the one asked for or the first in the fallback chain. */
  textLang(id: string, lang: string): string | null;
  /** Text fields (without the body), already in the textLang language. */
  text(id: string, lang: string): Partial<NodeText>;
  /** Body rendered as HTML, with wikilinks resolved in the language asked for. */
  html(id: string, lang: string): string;
  /** Body as Markdown with wikilinks swapped for the node name and no embeds (terminal). */
  plain(id: string, lang: string): string;
}

/**
 * Queries on the graph, with the language passed explicitly.
 * The useContent composable wraps them with the active language.
 */
export function createQueries(graph: GraphStructure, texts: TextSource) {
  const node = (id: string | null | undefined): ContentNode | null =>
    id ? graph.nodes.get(id) || null : null;

  // Ids from links already resolved always exist in the graph
  const existing = (id: string): ContentNode => graph.nodes.get(id)!;

  const { textLang, text, html, plain } = texts;

  /** Fallback language when the node has no text in the one asked for; null if not needed. */
  const fallback = (id: string, lang: string): string | null => {
    const used = textLang(id, lang);
    return used && used !== lang ? used : null;
  };

  /** Display name: the proper name from the structure, or the name/title in the language. */
  const label = (id: string, lang: string): string => {
    const n = node(id);
    if (!n) return id;
    const t = text(id, lang);
    return n.data.name || t.name || t.title || id;
  };

  /**
   * Nodes of a type, in id order; with { recent: true }, newest to oldest by
   * the date field (start of the period), then by id.
   */
  const ofType = (
    type: NodeType,
    { recent = false }: { recent?: boolean } = {},
  ): ContentNode[] => {
    const list = [...graph.nodes.values()].filter((n) => n.type === type);
    list.sort((a, b) => a.id.localeCompare(b.id));
    if (recent) list.sort((a, b) => startDate(b).localeCompare(startDate(a)));
    return list;
  };

  /** Ids linked by a field (always a list, even for a single link). */
  const linked = (id: string, field: string): string[] => {
    const value = node(id)?.links[field];
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  };

  /**
   * Who points to the node, grouped by type.
   * Collections are left out by default: listing a node in a stack is not "using" it.
   *
   * lang: counts body wikilinks only from the text that will be shown in that language
   */
  const backlinks = (
    id: string,
    {
      lang,
      includeCollections = false,
    }: { lang?: string; includeCollections?: boolean } = {},
  ): NodesByType => {
    const grouped: NodesByType = {};
    const seen = new Set<string>();
    for (const edge of graph.backlinks.get(id) || []) {
      if (seen.has(edge.from)) continue;
      if (edge.lang && lang && edge.lang !== textLang(edge.from, lang))
        continue;
      const source = existing(edge.from);
      if (source.type === 'collection' && !includeCollections) continue;
      seen.add(edge.from);
      (grouped[source.type] ||= []).push(source);
    }
    return grouped;
  };

  /**
   * Where the node points to (structure and body), grouped by target type.
   * The reverse of backlinks, with the same language rule for the body.
   */
  const outlinks = (
    id: string,
    { lang }: { lang?: string } = {},
  ): NodesByType => {
    const grouped: NodesByType = {};
    const seen = new Set<string>();
    for (const edge of graph.edges) {
      if (edge.from !== id || seen.has(edge.to)) continue;
      if (edge.lang && lang && edge.lang !== textLang(id, lang)) continue;
      const target = existing(edge.to);
      seen.add(edge.to);
      (grouped[target.type] ||= []).push(target);
    }
    return grouped;
  };

  /**
   * Techs related through the techs field, both ways: Vue lists JavaScript,
   * and JavaScript gets Vue as related. Body citations do not count.
   */
  const relatedTechs = (id: string): ContentNode[] => {
    const ids = new Set(linked(id, 'techs'));
    for (const edge of graph.backlinks.get(id) || []) {
      if (edge.field === 'techs' && existing(edge.from).type === 'tech')
        ids.add(edge.from);
    }
    ids.delete(id);
    return [...ids].map(existing).filter((n) => n.type === 'tech');
  };

  /** Nodes that share structure links, most similar first. */
  const related = (
    id: string,
  ): Array<{ node: ContentNode; shared: number }> => {
    const own = new Set(
      Object.values(node(id)?.links || {})
        .flat()
        .filter((target): target is string => Boolean(target)),
    );
    const scores = new Map<string, number>();
    for (const target of own) {
      for (const edge of graph.backlinks.get(target) || []) {
        if (
          edge.from === id ||
          edge.lang ||
          edge.field === 'items' ||
          edge.field === 'group'
        )
          continue;
        scores.set(edge.from, (scores.get(edge.from) || 0) + 1);
      }
    }
    return [...scores.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([from, shared]) => ({ node: existing(from), shared }));
  };

  /** Groups of a collection, with nodes resolved and in declared order. */
  const collection = (
    id: string,
  ): Array<{ group: ContentNode | null; items: ContentNode[] }> =>
    (node(id)?.groups || []).map(({ group, items }) => ({
      group: group ? existing(group) : null,
      items: items.map(existing),
    }));

  const asset = (id: string, file: string): string =>
    node(id)?.assets[file] || '';
  const icon = (id: string): string => asset(id, 'icon.svg');
  const cover = (id: string): string => {
    const assets = node(id)?.assets || {};
    const file = Object.keys(assets).find((f) => f.startsWith('cover.'));
    return file ? assets[file] : '';
  };

  // resolve: id of a wikilink target (id or alias, case-insensitive), or null
  const queries = {
    resolve: graph.resolve,
    node,
    text,
    textLang,
    fallback,
    label,
    ofType,
    linked,
    backlinks,
    outlinks,
    relatedTechs,
    related,
    collection,
    asset,
    icon,
    cover,
    html,
    plain,
  };
  return queries;
}

/** The graph queries (the `content` object and what useContent wraps). */
export type Queries = ReturnType<typeof createQueries>;
