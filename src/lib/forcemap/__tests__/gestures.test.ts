import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGestures, type Intent } from '../gestures.ts';

const at = (x: number, y: number, time = 0, id = 1, kind = 'mouse') => ({
  id,
  x,
  y,
  time,
  kind,
  button: 0,
});

describe('gestures', () => {
  let intents: Intent[];
  let g: ReturnType<typeof createGestures>;
  const types = () => intents.map((i) => i.type);

  beforeEach(() => {
    vi.useFakeTimers();
    intents = [];
    g = createGestures((i) => intents.push(i));
  });
  afterEach(() => vi.useRealTimers());

  it('press and release without moving is a tap where the press began', () => {
    g.down(at(10, 10));
    g.move(at(12, 11));
    g.up(at(13, 11, 100));
    expect(intents).toEqual([{ type: 'tap', x: 10, y: 10, kind: 'mouse' }]);
    expect(g.busy()).toBe(false);
  });

  it('two quick taps close together: tap, then double tap', () => {
    g.down(at(10, 10, 0));
    g.up(at(10, 10, 50));
    g.down(at(14, 10, 200));
    g.up(at(14, 10, 250));
    expect(types()).toEqual(['tap', 'doubletap']);
  });

  it('two taps too far apart in time or space are two taps', () => {
    g.down(at(10, 10, 0));
    g.up(at(10, 10, 50));
    g.down(at(10, 10, 600));
    g.up(at(10, 10, 650));
    g.down(at(80, 10, 700));
    g.up(at(80, 10, 750));
    expect(types()).toEqual(['tap', 'tap', 'tap']);
  });

  it('moving past the slop is a drag, starting where the press began', () => {
    g.down(at(10, 10));
    g.move(at(20, 10));
    g.move(at(25, 12));
    g.up(at(25, 12));
    expect(intents).toEqual([
      { type: 'dragstart', x: 10, y: 10, kind: 'mouse' },
      { type: 'drag', x: 20, y: 10, dx: 10, dy: 0 },
      { type: 'drag', x: 25, y: 12, dx: 5, dy: 2 },
      { type: 'dragend' },
    ]);
  });

  it('touch has a wider slop than the mouse', () => {
    g.down(at(10, 10, 0, 1, 'touch'));
    g.move(at(16, 10, 0, 1, 'touch'));
    g.up(at(16, 10, 50, 1, 'touch'));
    expect(types()).toEqual(['tap']);
  });

  it('holding a touch is a long press, and the release is not a tap', () => {
    g.down(at(10, 10, 0, 1, 'touch'));
    vi.advanceTimersByTime(500);
    g.up(at(10, 10, 600, 1, 'touch'));
    expect(intents).toEqual([
      { type: 'longpress', x: 10, y: 10, kind: 'touch' },
    ]);
  });

  it('a long press needs a still finger, and the mouse has none', () => {
    g.down(at(10, 10, 0, 1, 'touch'));
    g.move(at(30, 10, 0, 1, 'touch'));
    vi.advanceTimersByTime(1000);
    g.up(at(30, 10, 0, 1, 'touch'));
    g.down(at(10, 10, 2000));
    vi.advanceTimersByTime(1000);
    g.up(at(10, 10, 3000));
    expect(types()).toEqual(['dragstart', 'drag', 'dragend', 'tap']);
  });

  it('a second finger ends the drag and pinches; nothing until all fingers lift', () => {
    g.down(at(0, 0, 0, 1, 'touch'));
    g.move(at(20, 0, 0, 1, 'touch'));
    g.down(at(120, 0, 0, 2, 'touch'));
    g.move(at(220, 0, 0, 2, 'touch'));
    g.up(at(220, 0, 0, 2, 'touch'));
    g.move(at(40, 0, 0, 1, 'touch'));
    g.up(at(40, 0, 0, 1, 'touch'));
    expect(intents).toEqual([
      { type: 'dragstart', x: 0, y: 0, kind: 'touch' },
      { type: 'drag', x: 20, y: 0, dx: 20, dy: 0 },
      { type: 'dragend' },
      // fingers from 20 and 120 (distance 100) to 20 and 220 (distance 200)
      { type: 'pinch', x: 120, y: 0, scale: 2, dx: 50, dy: 0 },
    ]);
    expect(g.busy()).toBe(false);
  });

  it('other mouse buttons are left to the contextmenu event', () => {
    g.down({ ...at(10, 10), button: 2 });
    g.up({ ...at(10, 10), button: 2 });
    expect(intents).toEqual([]);
  });

  it('a cancelled drag ends', () => {
    g.down(at(10, 10));
    g.move(at(30, 10));
    g.cancel(at(30, 10));
    expect(types()).toEqual(['dragstart', 'drag', 'dragend']);
    expect(g.busy()).toBe(false);
  });
});
