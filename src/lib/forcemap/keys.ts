import type { Adjacency } from './topology.ts';
import type { Point } from './types.ts';

export type Direction = 'left' | 'right' | 'up' | 'down';

const VECTORS: Record<Direction, Point> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
};

/** Arrow key → direction, or null for any other key. */
export const directionOf = (key: string): Direction | null =>
  (
    ({
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
    }) as Record<string, Direction>
  )[key] ?? null;

/**
 * The node an arrow key moves to from `from`: the closest one inside a cone
 * of about 60° each side of the arrow, a node straight ahead winning over one
 * off to the side. Neighbors of `from` come first: another node is only
 * reached when no neighbor lies that way. Null when nothing lies that way.
 */
export function nodeToward(
  points: Iterable<Point & { id: string }>,
  adj: Adjacency,
  from: Point & { id: string },
  direction: Direction,
): string | null {
  const d = VECTORS[direction];
  const near = adj.get(from.id) ?? new Set<string>();
  let best: { id: string; cost: number; neighbor: boolean } | null = null;

  for (const p of points) {
    if (p.id === from.id) continue;
    const vx = p.x - from.x;
    const vy = p.y - from.y;
    const along = vx * d.x + vy * d.y;
    const across = Math.abs(vx * d.y - vy * d.x);
    if (along <= 0 || across > along * 1.75) continue;
    const cost = along + across * 2;
    const neighbor = near.has(p.id);
    const better =
      !best ||
      (neighbor && !best.neighbor) ||
      (neighbor === best.neighbor && cost < best.cost);
    if (better) best = { id: p.id, cost, neighbor };
  }
  return best?.id ?? null;
}

/** The node closest to p, or null with none: where the arrows start from. */
export function nodeNearest(
  points: Iterable<Point & { id: string }>,
  p: Point,
): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  for (const { id, x, y } of points) {
    const dist = Math.hypot(x - p.x, y - p.y);
    if (dist < bestDist) {
      best = id;
      bestDist = dist;
    }
  }
  return best;
}
