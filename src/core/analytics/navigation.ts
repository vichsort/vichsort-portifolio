import { MAX_PATH, type ViewItem } from './contract.ts';
import { cleanText } from './text.ts';

/** What a navigation records (docs/analytics.md, section 2). Pure: the graph comes in as functions. */

/** The part of a vue-router route used here. */
export interface Route {
  name?: unknown;
  path: string;
  hash: string;
  query: Record<string, unknown>;
  params: Record<string, unknown>;
}

type IsNode = (id: string) => boolean;

export type PageView = Omit<ViewItem, 'type' | 'id'>;

const known = (id: unknown, isNode: IsNode) =>
  typeof id === 'string' && id && isNode(id) ? id : undefined;

function hashNode({ hash }: Route, isNode: IsNode) {
  try {
    return known(decodeURIComponent(hash.slice(1)), isNode);
  } catch {
    return undefined; // Malformed escape in the address
  }
}

const refNode = ({ query }: Route, isNode: IsNode) => known(query.ref, isNode);

/**
 * The page view of a route. Ids that are not in the graph are left out.
 * fallback: language a node's text is shown in when it has none in the one asked for, or null
 */
export function describePage(
  route: Route,
  lang: string,
  isNode: IsNode,
  fallback: (id: string, lang: string) => string | null,
): PageView {
  const { name, params, path } = route;
  const node =
    known(params.slug, isNode) ??
    known(params.id, isNode) ??
    hashNode(route, isNode);
  return {
    route: String(name),
    lang,
    textLang: (node && fallback(node, lang)) || undefined,
    node,
    ref: refNode(route, isNode),
    path: name === 'not-found' ? cleanText(path, MAX_PATH) : undefined,
  };
}

/**
 * On the same page, the events of what changed in the address: a node opened by the hash
 * and a ?ref= filter. Closing the dialog and clearing the filter record nothing.
 * Null when the page itself changed, which is a page view.
 */
export function eventsWithin(
  to: Route,
  from: Route,
  isNode: IsNode,
): Array<{ name: string; node: string }> | null {
  if (to.path !== from.path) return null;
  const events = [];
  const opened = hashNode(to, isNode);
  if (opened && to.hash !== from.hash)
    events.push({ name: 'node_open', node: opened });
  const ref = refNode(to, isNode);
  if (ref && ref !== refNode(from, isNode))
    events.push({ name: 'ref_filter', node: ref });
  return events;
}
