import type { MapEdge } from './types.ts';

export type Adjacency = Map<string, Set<string>>;

/** Neighbors of each node, both ways. Edges to unknown nodes are left out. */
export function adjacency(ids: Iterable<string>, edges: MapEdge[]): Adjacency {
  const adj: Adjacency = new Map();
  for (const id of ids) adj.set(id, new Set());
  for (const { source, target } of edges) {
    if (source === target) continue;
    const a = adj.get(source);
    const b = adj.get(target);
    if (!a || !b) continue;
    a.add(target);
    b.add(source);
  }
  return adj;
}

/** The node and everything up to depth links away. */
export function neighborhood(
  adj: Adjacency,
  id: string,
  depth: number,
): Set<string> {
  const found = new Set<string>();
  if (!adj.has(id)) return found;
  found.add(id);
  let ring = [id];
  for (let level = 0; level < depth && ring.length; level++) {
    const next: string[] = [];
    for (const node of ring) {
      for (const neighbor of adj.get(node)!) {
        if (found.has(neighbor)) continue;
        found.add(neighbor);
        next.push(neighbor);
      }
    }
    ring = next;
  }
  return found;
}
