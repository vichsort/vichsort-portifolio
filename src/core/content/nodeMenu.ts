import { nodeRoute, listingRoute } from './routes.ts';
import type { Queries } from './queries.ts';
import type { ContentNode, NodeType } from './types.ts';

export interface NodeMenuOptions {
  lang?: string;
  types?: NodeType[];
  limit?: number;
  exclude?: string[];
}

export interface NodeMenuGroup {
  type: NodeType;
  count: number;
  items: Array<{ id: string; label: string; meta: string; to: string | null }>;
  more: string | null;
}

/** Default order of the node menu groups. */
export const NODE_MENU_TYPES: NodeType[] = [
  'project',
  'research',
  'certification',
  'timeline',
  'photo',
  'tech',
];

const startDate = (node: ContentNode) =>
  String([node.data.date].flat()[0] ?? '');

const byRecent = (a: ContentNode, b: ContentNode) =>
  startDate(b).localeCompare(startDate(a)) || a.id.localeCompare(b.id);

/**
 * Node menu groups (n4/n5): who points to the node, by type.
 * Model only: group titles and looks belong to whoever draws the menu.
 *
 * Each group brings at most `limit` items, newest first.
 * Past that, if the type has a filtered listing, `more` leads to it;
 * without a listing, the group shows every item.
 * Techs come in only through the techs field (relatedTechs) and have no target.
 *
 * Takes the graph queries instead of importing them, so render.ts can use this
 * rule to tell whether a body wikilink opens a menu (no circular import).
 *
 * exclude: nodes left out (e.g. the node whose text holds the wikilink)
 */
export function buildNodeMenu(
  queries: Queries,
  id: string,
  options: NodeMenuOptions = {},
): NodeMenuGroup[] {
  const {
    lang = 'pt',
    types = NODE_MENU_TYPES,
    limit = 6,
    exclude = [],
  } = options;
  if (!queries.node(id)) return [];

  const backlinks = queries.backlinks(id, { lang });

  return types
    .map((type) => {
      const nodes = (
        type === 'tech' ? queries.relatedTechs(id) : backlinks[type] || []
      )
        .filter((node) => !exclude.includes(node.id))
        .sort(byRecent);
      const more = nodes.length > limit ? listingRoute(type, id) : null;
      const shown = more ? nodes.slice(0, limit) : nodes;

      return {
        type,
        count: nodes.length,
        items: shown.map((node) => ({
          id: node.id,
          label: queries.label(node.id, lang),
          meta: startDate(node).slice(0, 4),
          to: nodeRoute(node),
        })),
        more,
      };
    })
    .filter((group) => group.count > 0);
}
