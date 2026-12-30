import { describe, expect, it } from 'vitest';
import { adjacency, neighborhood } from '../topology.ts';
import { nodeAt } from '../hit.ts';

describe('adjacency and neighborhood', () => {
  // a - b - c - d, and e alone; an edge to a node that does not exist
  const adj = adjacency(
    ['a', 'b', 'c', 'd', 'e'],
    [
      { source: 'a', target: 'b' },
      { source: 'c', target: 'b' },
      { source: 'c', target: 'd' },
      { source: 'd', target: 'nowhere' },
      { source: 'e', target: 'e' },
    ],
  );

  it('both ways, without unknown nodes or self links', () => {
    expect([...adj.get('b')!].sort()).toEqual(['a', 'c']);
    expect([...adj.get('d')!]).toEqual(['c']);
    expect(adj.get('e')!.size).toBe(0);
  });

  it('one or two levels out', () => {
    expect([...neighborhood(adj, 'a', 1)].sort()).toEqual(['a', 'b']);
    expect([...neighborhood(adj, 'a', 2)].sort()).toEqual(['a', 'b', 'c']);
    expect([...neighborhood(adj, 'e', 2)]).toEqual(['e']);
    expect(neighborhood(adj, 'nowhere', 1).size).toBe(0);
  });
});

describe('nodeAt', () => {
  const points = [
    { id: 'a', x: 0, y: 0, radius: 5 },
    { id: 'b', x: 8, y: 0, radius: 5 },
  ];

  it('the closest center among the circles that contain the point', () => {
    expect(nodeAt(points, { x: 3, y: 0 })).toBe('a');
    expect(nodeAt(points, { x: 5, y: 0 })).toBe('b');
    expect(nodeAt(points, { x: 0, y: 9 })).toBeNull();
  });

  it('minRadius widens small nodes', () => {
    expect(nodeAt(points, { x: 0, y: 9 }, 10)).toBe('a');
  });
});
