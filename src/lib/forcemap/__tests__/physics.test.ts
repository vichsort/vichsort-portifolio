import { describe, expect, it } from 'vitest';
import { createPhysics } from '../physics.ts';

const nodes = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, radius: 6 }));
// Two groups, a-b-c and d-e-f, with no link between them
const edges = [
  { source: 'a', target: 'b' },
  { source: 'b', target: 'c' },
  { source: 'c', target: 'a' },
  { source: 'd', target: 'e' },
  { source: 'e', target: 'f' },
  { source: 'f', target: 'd' },
];

const dist = (p: ReturnType<typeof createPhysics>, a: string, b: string) => {
  const pa = p.byId.get(a)!;
  const pb = p.byId.get(b)!;
  return Math.hypot(pa.x - pb.x, pa.y - pb.y);
};

describe('physics', () => {
  it('settles, with linked nodes closer than unlinked ones', () => {
    const p = createPhysics(nodes, edges);
    p.settle();
    expect(p.active()).toBe(false);
    expect(dist(p, 'a', 'b')).toBeLessThan(dist(p, 'a', 'd'));
    expect(dist(p, 'e', 'f')).toBeLessThan(dist(p, 'c', 'e'));
  });

  it('deterministic: the same graph, the same layout', () => {
    const one = createPhysics(nodes, edges);
    const two = createPhysics(nodes, edges);
    one.settle();
    two.settle();
    expect(one.bodies.map(({ x, y }) => [x, y])).toEqual(
      two.bodies.map(({ x, y }) => [x, y]),
    );
  });

  it('nodes nobody overlaps', () => {
    const p = createPhysics(nodes, edges);
    p.settle();
    expect(dist(p, 'a', 'b')).toBeGreaterThanOrEqual(12);
  });

  it('a held node stays put while the rest reacts, then is let go', () => {
    const p = createPhysics(nodes, edges);
    p.settle();
    const before = dist(p, 'a', 'b');
    p.heat(0.3);
    for (let i = 0; i < 50; i++) {
      p.hold('a', { x: 300, y: 0 });
      p.tick();
    }
    expect(p.byId.get('a')).toMatchObject({ x: 300, y: 0 });
    expect(p.active()).toBe(true);
    // b followed a: the link pulled it along
    expect(p.byId.get('b')!.x).toBeGreaterThan(100);
    p.release('a');
    p.heat(0);
    p.settle();
    expect(p.active()).toBe(false);
    expect(dist(p, 'a', 'b')).toBeLessThan(before * 2);
  });

  it('a new layout keeps the places of the nodes it already had', () => {
    const p = createPhysics(nodes, edges);
    p.settle();
    const next = createPhysics(
      [...nodes, { id: 'g', radius: 6 }],
      [...edges, { source: 'g', target: 'a' }],
      {},
      p.byId,
    );
    expect(next.byId.get('d')).toMatchObject({
      x: p.byId.get('d')!.x,
      y: p.byId.get('d')!.y,
    });
    expect(next.active()).toBe(true);
  });

  it('edges to unknown nodes are ignored', () => {
    const p = createPhysics(nodes, [{ source: 'a', target: 'nowhere' }]);
    expect(() => p.settle()).not.toThrow();
  });
});
