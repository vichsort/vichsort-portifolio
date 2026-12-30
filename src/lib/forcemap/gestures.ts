/** A pointer event reduced to what the gestures need. x and y relative to the canvas. */
export interface PointerInput {
  id: number;
  x: number;
  y: number;
  /** Milliseconds, as in event.timeStamp. */
  time: number;
  /** 'mouse', 'touch' or 'pen'. */
  kind: string;
  button: number;
}

export type Intent =
  | { type: 'tap'; x: number; y: number; kind: string }
  | { type: 'doubletap'; x: number; y: number; kind: string }
  | { type: 'longpress'; x: number; y: number; kind: string }
  /** x and y: where the press began, to tell a node drag from a pan. */
  | { type: 'dragstart'; x: number; y: number; kind: string }
  | { type: 'drag'; x: number; y: number; dx: number; dy: number }
  | { type: 'dragend' }
  /** Center of the two fingers, distance ratio and center move since the last one. */
  | {
      type: 'pinch';
      x: number;
      y: number;
      scale: number;
      dx: number;
      dy: number;
    };

export interface GestureOptions {
  /** How far a press moves before it is a drag, in px. Default 4 (mouse) or 8. */
  slop?: (kind: string) => number;
  /** Milliseconds a touch press is held to open the menu. Default 500. */
  longPress?: number;
  /** Maximum milliseconds and px between two taps of a double tap. Default 300 and 24. */
  doubleTapTime?: number;
  doubleTapDistance?: number;
}

export interface Gestures {
  down(p: PointerInput): void;
  move(p: PointerInput): void;
  up(p: PointerInput): void;
  cancel(p: PointerInput): void;
  /** True between a press and its release. */
  busy(): boolean;
  destroy(): void;
}

interface Tracked {
  x: number;
  y: number;
  x0: number;
  y0: number;
  kind: string;
}

type Mode = 'idle' | 'press' | 'drag' | 'pinch' | 'spent';

/**
 * Turns pointer events into intents: tap, double tap, long press, drag and
 * pinch, the same for mouse and touch. The right mouse button is left to the
 * contextmenu event.
 */
export function createGestures(
  emit: (intent: Intent) => void,
  {
    slop = (kind) => (kind === 'mouse' ? 4 : 8),
    longPress = 500,
    doubleTapTime = 300,
    doubleTapDistance = 24,
  }: GestureOptions = {},
): Gestures {
  const pointers = new Map<number, Tracked>();
  let mode: Mode = 'idle';
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastTap: { x: number; y: number; time: number } | null = null;
  let pinch: { dist: number; x: number; y: number } | null = null;

  const stopTimer = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };

  const measure = () => {
    const [a, b] = [...pointers.values()];
    return {
      dist: Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1),
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
    };
  };

  // With fingers still down after a pinch or a long press, nothing more
  // happens until all of them are lifted
  const settle = () => {
    mode = pointers.size ? 'spent' : 'idle';
  };

  return {
    down(p) {
      if (p.kind === 'mouse' && p.button !== 0) return;
      pointers.set(p.id, { x: p.x, y: p.y, x0: p.x, y0: p.y, kind: p.kind });

      if (pointers.size === 1) {
        if (mode !== 'idle') return;
        mode = 'press';
        if (p.kind !== 'mouse') {
          timer = setTimeout(() => {
            timer = null;
            if (mode !== 'press') return;
            mode = 'spent';
            lastTap = null;
            emit({ type: 'longpress', x: p.x, y: p.y, kind: p.kind });
          }, longPress);
        }
        return;
      }

      // A second finger: whatever the first was doing ends, a pinch begins
      stopTimer();
      lastTap = null;
      if (mode === 'drag') emit({ type: 'dragend' });
      mode = 'pinch';
      pinch = measure();
    },

    move(p) {
      const tracked = pointers.get(p.id);
      if (!tracked) return;
      const { x: px, y: py } = tracked;
      tracked.x = p.x;
      tracked.y = p.y;

      if (mode === 'press') {
        const moved = Math.hypot(p.x - tracked.x0, p.y - tracked.y0);
        if (moved <= slop(tracked.kind)) return;
        stopTimer();
        mode = 'drag';
        emit({
          type: 'dragstart',
          x: tracked.x0,
          y: tracked.y0,
          kind: tracked.kind,
        });
        emit({
          type: 'drag',
          x: p.x,
          y: p.y,
          dx: p.x - tracked.x0,
          dy: p.y - tracked.y0,
        });
      } else if (mode === 'drag') {
        emit({ type: 'drag', x: p.x, y: p.y, dx: p.x - px, dy: p.y - py });
      } else if (mode === 'pinch' && pinch) {
        const now = measure();
        emit({
          type: 'pinch',
          x: now.x,
          y: now.y,
          scale: now.dist / pinch.dist,
          dx: now.x - pinch.x,
          dy: now.y - pinch.y,
        });
        pinch = now;
      }
    },

    up(p) {
      const tracked = pointers.get(p.id);
      if (!tracked) return;
      pointers.delete(p.id);

      if (mode === 'press') {
        stopTimer();
        mode = 'idle';
        const { x0: x, y0: y, kind } = tracked;
        const double =
          lastTap &&
          p.time - lastTap.time <= doubleTapTime &&
          Math.hypot(x - lastTap.x, y - lastTap.y) <= doubleTapDistance;
        if (double) {
          lastTap = null;
          emit({ type: 'doubletap', x, y, kind });
        } else {
          lastTap = { x, y, time: p.time };
          emit({ type: 'tap', x, y, kind });
        }
      } else if (mode === 'drag') {
        mode = 'idle';
        emit({ type: 'dragend' });
      } else if (mode === 'pinch') {
        if (pointers.size >= 2) pinch = measure();
        else {
          pinch = null;
          settle();
        }
      } else {
        settle();
      }
    },

    cancel(p) {
      if (!pointers.delete(p.id)) return;
      stopTimer();
      if (mode === 'drag') emit({ type: 'dragend' });
      pinch = null;
      settle();
    },

    busy: () => mode !== 'idle',

    destroy: stopTimer,
  };
}
