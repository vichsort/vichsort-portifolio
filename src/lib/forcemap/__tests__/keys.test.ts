import { describe, expect, it } from 'vitest';
import { directionOf, nodeNearest, nodeToward } from '../keys.ts';
import { adjacency } from '../topology.ts';

//        n (0,-50)
// w (-50,0)   o (0,0)   e (50,0)   far (120,0)
//                 s (10,60)
// o is linked to n and far, not to e
const points = [
  { id: 'o', x: 0, y: 0 },
  { id: 'n', x: 0, y: -50 },
  { id: 'w', x: -50, y: 0 },
  { id: 'e', x: 50, y: 0 },
  { id: 'far', x: 120, y: 0 },
  { id: 's', x: 10, y: 60 },
];
const adj = adjacency(
  points.map((p) => p.id),
  [
    { source: 'o', target: 'n' },
    { source: 'o', target: 'far' },
  ],
);
const o = points[0];

describe('keyboard navigation', () => {
  it('reads the arrow keys', () => {
    expect(directionOf('ArrowLeft')).toBe('left');
    expect(directionOf('ArrowDown')).toBe('down');
    expect(directionOf('Enter')).toBeNull();
  });

  it('a neighbor that way wins over a closer node', () => {
    expect(nodeToward(points, adj, o, 'right')).toBe('far');
  });

  it('with no neighbor that way, the closest node', () => {
    expect(nodeToward(points, adj, o, 'left')).toBe('w');
    expect(nodeToward(points, adj, o, 'down')).toBe('s');
    expect(nodeToward(points, adj, o, 'up')).toBe('n');
  });

  it('nothing that way: null', () => {
    expect(nodeToward(points, adj, points[2], 'left')).toBeNull();
  });

  it('the start is the node closest to a point', () => {
    expect(nodeNearest(points, { x: 40, y: 5 })).toBe('e');
    expect(nodeNearest([], { x: 0, y: 0 })).toBeNull();
  });
});
