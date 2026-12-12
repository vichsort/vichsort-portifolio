import { describe, expect, it } from 'vitest';
import {
  boundsOf,
  fit,
  lerpCamera,
  panBy,
  toScreen,
  toWorld,
  zoomAt,
} from '../camera.ts';

describe('camera', () => {
  const cam = { x: 100, y: 50, k: 2 };

  it('world and screen are inverse', () => {
    expect(toScreen(cam, { x: 10, y: 5 })).toEqual({ x: 120, y: 60 });
    expect(toWorld(cam, { x: 120, y: 60 })).toEqual({ x: 10, y: 5 });
  });

  it('zoom keeps the point under the cursor in place', () => {
    const p = { x: 200, y: 80 };
    const before = toWorld(cam, p);
    const zoomed = zoomAt(cam, p, 1.5, 0.1, 10);
    expect(zoomed.k).toBe(3);
    expect(toWorld(zoomed, p)).toEqual(before);
  });

  it('zoom stops at the limits', () => {
    expect(zoomAt(cam, { x: 0, y: 0 }, 100, 0.1, 4).k).toBe(4);
    expect(zoomAt(cam, { x: 0, y: 0 }, 0.001, 0.5, 4).k).toBe(0.5);
  });

  it('pan and interpolation', () => {
    expect(panBy(cam, 5, -5)).toEqual({ x: 105, y: 45, k: 2 });
    expect(lerpCamera(cam, { x: 200, y: 150, k: 4 }, 0.5)).toEqual({
      x: 150,
      y: 100,
      k: 3,
    });
  });

  it('bounds include the radius; none without points', () => {
    expect(
      boundsOf([
        { x: 0, y: 0, radius: 5 },
        { x: 10, y: 20 },
      ]),
    ).toEqual({ minX: -5, minY: -5, maxX: 10, maxY: 20 });
    expect(boundsOf([])).toBeNull();
  });

  it('fit centers the box and leaves the padding', () => {
    const b = { minX: 0, minY: 0, maxX: 100, maxY: 50 };
    const c = fit(b, 300, 300, 50, 10);
    expect(c.k).toBe(2);
    expect(toScreen(c, { x: 0, y: 25 })).toEqual({ x: 50, y: 150 });
    expect(toScreen(c, { x: 100, y: 25 })).toEqual({ x: 250, y: 150 });
    expect(fit(b, 300, 300, 50, 1).k).toBe(1);
  });
});
