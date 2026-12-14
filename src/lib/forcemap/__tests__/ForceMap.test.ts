import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ForceMap, type MapEvents } from '../index.ts';
import { fakeCanvas, STYLE } from './fakes.ts';

// A star (a with b and c), a pair (d-e) and f alone
const nodes = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({
  id,
  label: id.toUpperCase(),
  color: 'c',
}));
const edges = [
  { source: 'a', target: 'b' },
  { source: 'a', target: 'c' },
  { source: 'd', target: 'e' },
];

function setup(options: { motion?: boolean; cooperative?: boolean } = {}) {
  const fake = fakeCanvas();
  const map = new ForceMap(fake.canvas, {
    nodes,
    edges,
    style: STYLE,
    requestFrame: fake.requestFrame,
    cancelFrame: () => {},
    ...options,
  });
  map.resize(600, 400, 1);

  const events: Array<[keyof MapEvents, unknown]> = [];
  for (const type of ['select', 'open', 'context', 'hover', 'hint'] as const)
    map.on(type, (value) => events.push([type, value]));

  const pos = (id: string) => map.positionOf(id)!;
  const click = (x: number, y: number, init = {}) => {
    fake.fire('pointerdown', x, y, init);
    fake.fire('pointerup', x, y, init);
  };
  const clickNode = (id: string) => {
    fake.wait(1000);
    click(pos(id).x, pos(id).y);
  };
  const drag = (from: { x: number; y: number }, dx: number, dy: number) => {
    fake.fire('pointerdown', from.x, from.y);
    fake.fire('pointermove', from.x + dx / 2, from.y + dy / 2);
    fake.fire('pointermove', from.x + dx, from.y + dy);
    fake.fire('pointerup', from.x + dx, from.y + dy);
  };
  // A corner far from every node
  const empty = { x: 2, y: 2 };

  return { fake, map, events, pos, click, clickNode, drag, empty };
}

describe('ForceMap', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('the first resize fits the whole graph in the canvas, and draws it', () => {
    const { fake, pos } = setup();
    expect(fake.canvas.width).toBe(600);
    for (const { id } of nodes) {
      const p = pos(id);
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(600);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(400);
    }
    expect(fake.calls.some((c) => c.name === 'fill')).toBe(true);
    expect(fake.style.touchAction).toBe('none');
  });

  it('click selects a node; on the background it clears', () => {
    const { map, events, clickNode, click, empty, fake } = setup();
    clickNode('a');
    expect(map.selected).toBe('a');
    fake.wait(1000);
    click(empty.x, empty.y);
    expect(map.selected).toBeNull();
    expect(events).toEqual([
      ['select', 'a'],
      ['select', null],
    ]);
  });

  it('double click opens, and never selects anything else', () => {
    const { events, clickNode, pos, click } = setup();
    clickNode('b');
    click(pos('b').x, pos('b').y);
    expect(events).toEqual([
      ['select', 'b'],
      ['open', 'b'],
    ]);
  });

  it('right click on a node asks for the menu, in page coordinates', () => {
    const { fake, events, pos } = setup();
    const onNode = fake.fire('contextmenu', pos('d').x, pos('d').y, {
      button: 2,
    });
    expect(onNode.preventDefault).toHaveBeenCalled();
    expect(events).toEqual([
      ['context', { id: 'd', x: pos('d').x + 10, y: pos('d').y + 20 }],
    ]);
    // On the background, the browser keeps its menu
    expect(
      fake.fire('contextmenu', 2, 2).preventDefault,
    ).not.toHaveBeenCalled();
  });

  it('a long press on touch asks for the menu once', () => {
    const { fake, events, pos } = setup();
    const touch = { pointerType: 'touch' };
    fake.fire('pointerdown', pos('e').x, pos('e').y, touch);
    vi.advanceTimersByTime(600);
    const native = fake.fire('contextmenu', pos('e').x, pos('e').y, touch);
    fake.fire('pointerup', pos('e').x, pos('e').y, touch);
    expect(native.preventDefault).toHaveBeenCalled();
    expect(events).toEqual([
      ['context', { id: 'e', x: pos('e').x + 10, y: pos('e').y + 20 }],
    ]);
  });

  it('a touch target is at least 24px', () => {
    const { map, fake, pos } = setup();
    fake.fire('pointerdown', pos('f').x + 11, pos('f').y, {
      pointerType: 'touch',
    });
    fake.fire('pointerup', pos('f').x + 11, pos('f').y, {
      pointerType: 'touch',
    });
    expect(map.selected).toBe('f');
  });

  it('dragging the background pans', () => {
    const { pos, drag, empty } = setup();
    const before = pos('a');
    drag(empty, 30, -20);
    expect(pos('a').x).toBeCloseTo(before.x + 30);
    expect(pos('a').y).toBeCloseTo(before.y - 20);
  });

  it('dragging a node moves it and the layout reacts', () => {
    const { pos, fake, events } = setup();
    const b = pos('b');
    const target = { x: pos('a').x + 150, y: pos('a').y };
    fake.fire('pointerdown', pos('a').x, pos('a').y);
    fake.fire('pointermove', target.x - 50, target.y);
    fake.fire('pointermove', target.x, target.y);
    fake.flush(30);
    expect(pos('a').x).toBeCloseTo(target.x);
    expect(pos('b')).not.toEqual(b);
    fake.fire('pointerup', target.x, target.y);
    fake.flush();
    // a drag selects nothing
    expect(events.filter(([type]) => type === 'select')).toEqual([]);
  });

  it('without motion, only the dragged node moves', () => {
    const { pos, drag } = setup({ motion: false });
    const b = pos('b');
    drag(pos('a'), 100, 0);
    expect(pos('b')).toEqual(b);
  });

  it('the wheel zooms around the pointer', () => {
    const { fake, pos } = setup();
    const a = pos('a');
    const spread = pos('b').x - a.x;
    fake.fire('wheel', a.x, a.y, { deltaY: -200 });
    expect(pos('a').x).toBeCloseTo(a.x);
    expect(pos('a').y).toBeCloseTo(a.y);
    expect(Math.abs(pos('b').x - pos('a').x)).toBeGreaterThan(Math.abs(spread));
  });

  it('hover: event, cursor and a highlight', () => {
    const { fake, events, pos } = setup();
    fake.fire('pointermove', pos('c').x, pos('c').y);
    expect(events).toEqual([['hover', 'c']]);
    expect(fake.style.cursor).toBe('pointer');
    fake.flush();
    const labels = fake.calls
      .filter((call) => call.name === 'fillText')
      .slice(-2)
      .map((call) => call.args[0]);
    expect(labels).toEqual(['A', 'C']);
    fake.fire('pointerleave', 0, 0);
    expect(events.at(-1)).toEqual(['hover', null]);
  });

  it('local graph: what is outside the neighborhood cannot be clicked', () => {
    const { map, clickNode, events } = setup();
    clickNode('a');
    map.setOptions({ local: true });
    clickNode('d');
    expect(events).toEqual([
      ['select', 'a'],
      ['select', null],
    ]);
  });

  it('select from outside emits nothing', () => {
    const { map, events } = setup();
    map.select('c', { center: true });
    map.select('nowhere');
    expect(map.selected).toBeNull();
    expect(events).toEqual([]);
  });

  it('fit and centerOn move the camera, animated', () => {
    const { map, fake, pos } = setup();
    map.centerOn('f');
    fake.flush();
    expect(pos('f').x).toBeCloseTo(300);
    expect(pos('f').y).toBeCloseTo(200);
    map.fit(['d', 'e']);
    fake.flush();
    const mid = (pos('d').x + pos('e').x) / 2;
    expect(mid).toBeCloseTo(300);
  });

  it('setData starts from the places of the nodes that stay', () => {
    const { map, pos, clickNode } = setup();
    clickNode('f');
    const d = pos('d');
    map.setData(
      nodes.filter((n) => n.id !== 'f'),
      edges,
    );
    // The layout settles again without f, but only adjusts
    expect(Math.hypot(pos('d').x - d.x, pos('d').y - d.y)).toBeLessThan(40);
    expect(map.selected).toBeNull();
    expect(map.positionOf('f')).toBeNull();
  });

  it('a resize fits the graph again, until the camera is moved', () => {
    const { map, pos, empty, drag } = setup();
    map.resize(60, 400, 1);
    map.resize(600, 400, 1);
    const spread = () => Math.abs(pos('d').x - pos('a').x);
    // Fitted to the wide canvas, not stuck at the narrow one's zoom
    expect(spread()).toBeGreaterThan(60);
    drag(empty, 10, 0);
    const before = spread();
    map.resize(300, 400, 1);
    expect(spread()).toBeCloseTo(before);
  });

  it('an inset moves the center to what is left visible', () => {
    const { map, fake, pos } = setup();
    map.setOptions({ inset: { bottom: 200 } });
    map.centerOn('f');
    fake.flush();
    expect(pos('f').x).toBeCloseTo(300);
    expect(pos('f').y).toBeCloseTo(100);
    // Already in view: reveal leaves the camera alone
    map.reveal('f');
    fake.flush();
    expect(pos('f').y).toBeCloseTo(100);
    map.setOptions({ inset: { bottom: 380 } });
    map.reveal('f');
    fake.flush();
    expect(pos('f').y).toBeCloseTo(10);
  });

  it('setData with the same nodes and edges only restyles: nothing moves', () => {
    const { map, pos } = setup();
    const before = nodes.map((n) => pos(n.id));
    map.setData(
      nodes.map((n) => ({ ...n, color: 'other', label: n.id })),
      edges,
    );
    expect(nodes.map((n) => pos(n.id))).toEqual(before);
  });

  it("cooperative: the wheel alone is the page's, Ctrl + wheel zooms", () => {
    const { fake, pos, events } = setup({ cooperative: true });
    const b = pos('b');
    const plain = fake.fire('wheel', 300, 200, { deltaY: -200 });
    expect(plain.preventDefault).not.toHaveBeenCalled();
    expect(pos('b')).toEqual(b);
    expect(events).toEqual([['hint', 'wheel']]);
    const ctrl = fake.fire('wheel', 300, 200, { deltaY: -200, ctrlKey: true });
    expect(ctrl.preventDefault).toHaveBeenCalled();
    expect(pos('b')).not.toEqual(b);
    expect(fake.style.touchAction).toBe('pan-x pan-y');
  });

  it('cooperative: one finger does not move the map, two do', () => {
    const { fake, pos, events } = setup({ cooperative: true });
    const a = pos('a');
    const touch = { pointerType: 'touch' };
    fake.fire('pointerdown', a.x, a.y, touch);
    fake.fire('pointermove', a.x + 40, a.y, touch);
    fake.fire('pointerup', a.x + 40, a.y, touch);
    expect(pos('a')).toEqual(a);
    expect(events).toEqual([['hint', 'touch']]);

    const one = fake.fire('touchmove', 0, 0, { touches: [{}] });
    const two = fake.fire('touchmove', 0, 0, { touches: [{}, {}] });
    expect(one.preventDefault).not.toHaveBeenCalled();
    expect(two.preventDefault).toHaveBeenCalled();
  });

  it('keyboard: arrows select, neighbors first; Enter opens; Esc clears', () => {
    const { fake, map, events, pos } = setup();
    const key = (k: string, init = {}) =>
      fake.fire('keydown', 0, 0, { key: k, ...init });
    map.select('a');
    // Toward c or b, whichever lies that way: both are neighbors of a
    const toward = pos('b').x > pos('a').x ? 'ArrowRight' : 'ArrowLeft';
    const arrow = key(toward);
    expect(arrow.preventDefault).toHaveBeenCalled();
    expect(map.selected).not.toBe('a');
    expect(['b', 'c', 'd', 'e', 'f']).toContain(map.selected);
    const picked = map.selected;
    key('Enter');
    const menu = key('F10', { shiftKey: true });
    expect(menu.preventDefault).toHaveBeenCalled();
    key('Escape');
    const p = pos(picked!);
    expect(events).toEqual([
      ['select', picked],
      ['open', picked],
      ['context', { id: picked, x: p.x + 10, y: p.y + 20 }],
      ['select', null],
    ]);
    // Esc with nothing selected, and Ctrl combinations, stay the page's
    expect(key('Escape').preventDefault).not.toHaveBeenCalled();
    expect(key('=', { ctrlKey: true }).preventDefault).not.toHaveBeenCalled();
  });

  it('keyboard: with nothing selected, an arrow starts at the center', () => {
    const { fake, map } = setup();
    fake.fire('keydown', 0, 0, { key: 'ArrowDown' });
    expect(map.selected).not.toBeNull();
  });

  it('destroy lets go of the canvas', () => {
    const { map, fake } = setup();
    map.destroy();
    expect(fake.handlers.size).toBe(0);
  });
});
