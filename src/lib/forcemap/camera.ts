import type { Bounds, Camera, Point } from './types.ts';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const toWorld = (c: Camera, p: Point): Point => ({
  x: (p.x - c.x) / c.k,
  y: (p.y - c.y) / c.k,
});

export const toScreen = (c: Camera, p: Point): Point => ({
  x: p.x * c.k + c.x,
  y: p.y * c.k + c.y,
});

export const panBy = (c: Camera, dx: number, dy: number): Camera => ({
  ...c,
  x: c.x + dx,
  y: c.y + dy,
});

/** Zooms by a factor keeping the world point under p in place. */
export function zoomAt(
  c: Camera,
  p: Point,
  factor: number,
  min: number,
  max: number,
): Camera {
  const k = clamp(c.k * factor, min, max);
  const ratio = k / c.k;
  return { k, x: p.x - (p.x - c.x) * ratio, y: p.y - (p.y - c.y) * ratio };
}

/** Box around circles, or null with none. */
export function boundsOf(
  points: Array<Point & { radius?: number }>,
): Bounds | null {
  if (!points.length) return null;
  const b = {
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity,
  };
  for (const { x, y, radius = 0 } of points) {
    b.minX = Math.min(b.minX, x - radius);
    b.minY = Math.min(b.minY, y - radius);
    b.maxX = Math.max(b.maxX, x + radius);
    b.maxY = Math.max(b.maxY, y + radius);
  }
  return b;
}

/** Camera that shows the box centered in width × height, no closer than maxK. */
export function fit(
  b: Bounds,
  width: number,
  height: number,
  padding: number,
  maxK: number,
): Camera {
  const w = Math.max(b.maxX - b.minX, 1);
  const h = Math.max(b.maxY - b.minY, 1);
  const room = (size: number) => Math.max(size - padding * 2, 1);
  const k = Math.min(room(width) / w, room(height) / h, maxK);
  return {
    k,
    x: width / 2 - ((b.minX + b.maxX) / 2) * k,
    y: height / 2 - ((b.minY + b.maxY) / 2) * k,
  };
}

/** Camera t of the way (0 to 1) from a to b. */
export const lerpCamera = (a: Camera, b: Camera, t: number): Camera => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  k: a.k + (b.k - a.k) * t,
});
