import type { Point } from './types.ts';

/**
 * The node under p: the closest center among those whose circle contains it.
 * minRadius widens small nodes into a usable target (a fingertip).
 */
export function nodeAt(
  points: Iterable<Point & { id: string; radius: number }>,
  p: Point,
  minRadius = 0,
): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  for (const { id, x, y, radius } of points) {
    const dist = Math.hypot(x - p.x, y - p.y);
    if (dist <= Math.max(radius, minRadius) && dist < bestDist) {
      best = id;
      bestDist = dist;
    }
  }
  return best;
}
