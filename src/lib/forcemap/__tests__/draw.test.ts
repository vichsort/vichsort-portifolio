import { describe, expect, it } from 'vitest';
import { draw, labelShown, type Scene } from '../draw.ts';
import type { Body } from '../physics.ts';
import type { MapNode } from '../types.ts';
import { recorder, STYLE } from './fakes.ts';

const body = (id: string, x: number): Body => ({ id, x, y: 0, radius: 5 });
const bodies = [body('a', 0), body('b', 20), body('c', 40)];
const nodes = new Map<string, MapNode>([
  ['a', { id: 'a', label: 'A', color: 'red', alwaysLabel: true }],
  ['b', { id: 'b', label: 'B', color: 'blue', shape: 'square' }],
  ['c', { id: 'c', label: 'C', color: 'green', shape: 'diamond' }],
]);

const scene = (over: Partial<Scene> = {}): Scene => ({
  width: 100,
  height: 50,
  dpr: 2,
  camera: { x: 10, y: 25, k: 1 },
  bodies,
  nodes,
  links: [
    [bodies[0], bodies[1]],
    [bodies[1], bodies[2]],
  ],
  style: STYLE,
  selected: null,
  lit: null,
  visible: null,
  ...over,
});

const texts = (calls: ReturnType<typeof recorder>['calls']) =>
  calls.filter((c) => c.name === 'fillText').map((c) => c.args[0]);

describe('draw', () => {
  it('scales to the device pixels and clears the canvas', () => {
    const { ctx, calls } = recorder();
    draw(ctx, scene());
    expect(calls[0]).toMatchObject({
      name: 'setTransform',
      args: [2, 0, 0, 2, 0, 0],
    });
    expect(calls[1]).toMatchObject({
      name: 'clearRect',
      args: [0, 0, 100, 50],
    });
  });

  it('each node in its color and shape', () => {
    const { ctx, calls } = recorder();
    draw(ctx, scene());
    const fills = calls
      .filter((c) => c.name === 'fill')
      .map((c) => c.state.fillStyle);
    expect(fills).toEqual(['red', 'blue', 'green']);
    expect(calls.filter((c) => c.name === 'arc')).toHaveLength(1);
    expect(calls.filter((c) => c.name === 'rect')).toHaveLength(1);
    expect(calls.filter((c) => c.name === 'closePath')).toHaveLength(1);
  });

  it('labels: always-on ones, plus the selection and the highlight', () => {
    const quiet = recorder();
    draw(quiet.ctx, scene());
    expect(texts(quiet.calls)).toEqual(['A']);

    const lit = recorder();
    draw(lit.ctx, scene({ selected: 'b', lit: new Set(['b', 'c']) }));
    expect(texts(lit.calls)).toEqual(['A', 'B', 'C']);
    expect(labelShown(scene({ selected: 'c' }), 'c')).toBe(true);
  });

  it('outside the highlight is dim, and drawn under it', () => {
    const { ctx, calls } = recorder();
    draw(ctx, scene({ lit: new Set(['b', 'c']) }));
    const fills = calls
      .filter((c) => c.name === 'fill')
      .map((c) => [c.state.fillStyle, c.state.globalAlpha]);
    expect(fills).toEqual([
      ['red', 0.15],
      ['blue', 1],
      ['green', 1],
    ]);
    const strokes = calls
      .filter((c) => c.name === 'stroke')
      .map((c) => [c.state.strokeStyle, c.state.globalAlpha]);
    expect(strokes).toEqual([
      ['edge', 0.15],
      ['edge-lit', 1],
    ]);
  });

  it('a ring around the selected node', () => {
    const { ctx, calls } = recorder();
    draw(ctx, scene({ selected: 'a' }));
    const ring = calls.filter(
      (c) => c.name === 'stroke' && c.state.strokeStyle === 'ring',
    );
    expect(ring).toHaveLength(1);
  });

  it('local graph: only the visible nodes and their links', () => {
    const { ctx, calls } = recorder();
    draw(ctx, scene({ visible: new Set(['a', 'b']) }));
    expect(calls.filter((c) => c.name === 'fill')).toHaveLength(2);
    expect(calls.filter((c) => c.name === 'lineTo')).toHaveLength(1);
  });

  it('labels in screen space, under the node', () => {
    const { ctx, calls } = recorder();
    draw(ctx, scene({ camera: { x: 10, y: 25, k: 2 } }));
    const label = calls.find((c) => c.name === 'fillText')!;
    // a at (0, 0), radius 5: x = 10, y = (0 + 5) * 2 + 25 + 4
    expect(label.args).toEqual(['A', 10, 39]);
  });
});
