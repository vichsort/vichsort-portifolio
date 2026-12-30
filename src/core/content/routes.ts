/**
 * Site page of each node type. Types without a page (techs, topics, roles...)
 * are left out: a wikilink to them opens the node menu (see markdown.js).
 *
 * Types listed on a single screen (certifications, research, timeline) lead to
 * the card by anchor: the node id is the card id (see src/router/scrollToHash.ts).
 *
 * Does not depend on the loaded graph: it takes the node already resolved.
 */
import type { NodeType } from './types.ts';

const ROUTES: Partial<Record<NodeType, (id: string) => string>> = {
  project: (id) => `/projects/${id}`,
  photo: (id) => `/gallery/${id}`,
  research: (id) => `/researches#${id}`,
  certification: (id) => `/certifications#${id}`,
  timeline: (id) => `/overview#${id}`,
};

/** Listings that accept the ?ref=<id> filter (see shared/composables/useRefFilter.js). */
const LISTINGS: Partial<Record<NodeType, string>> = {
  project: '/projects',
  research: '/researches',
  certification: '/certifications',
};

/**
 * Path of the node page, or null if the type has no page.
 *
 */
export function nodeRoute(
  node: { id: string; type: NodeType } | null | undefined,
): string | null {
  const route = node ? ROUTES[node.type] : undefined;
  return node && route ? route(node.id) : null;
}

/**
 * Listing of a type filtered by the nodes that point to refId, or null if the
 * type has no listing with that filter.
 *
 */
export function listingRoute(type: NodeType, refId: string): string | null {
  const path = LISTINGS[type];
  return path ? `${path}?ref=${encodeURIComponent(refId)}` : null;
}
