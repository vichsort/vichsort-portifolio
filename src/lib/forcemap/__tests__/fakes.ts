import { vi } from 'vitest';
import type { MapStyle } from '../types.ts';

export interface Call {
  name: string;
  args: unknown[];
  state: Record<string, unknown>;
}

/** A 2d context that records every call, with the properties set at the time. */
export function recorder() {
  const calls: Call[] = [];
  const state: Record<string, unknown> = {};
  const ctx = new Proxy(state, {
    get(target, prop) {
      if (typeof prop === 'symbol' || prop in target)
        return target[prop as string];
      return (...args: unknown[]) => {
        calls.push({ name: prop, args, state: { ...target } });
      };
    },
    set(target, prop, value) {
      target[prop as string] = value;
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

export const STYLE: MapStyle = {
  edge: 'edge',
  edgeLit: 'edge-lit',
  label: 'label',
  halo: 'halo',
  ring: 'ring',
};

/** Canvas at (10, 20) on the page, with its listeners and frames in hand. */
export function fakeCanvas() {
  const handlers = new Map<string, (e: unknown) => void>();
  const { ctx, calls } = recorder();
  const canvas = {
    width: 0,
    height: 0,
    style: {} as Record<string, string>,
    getContext: () => ctx,
    addEventListener: (type: string, handler: (e: unknown) => void) =>
      handlers.set(type, handler),
    removeEventListener: (type: string) => handlers.delete(type),
    getBoundingClientRect: () => ({ left: 10, top: 20 }),
    setPointerCapture: () => {},
  };

  const frames: Array<(time: number) => void> = [];
  let clock = 0;
  /** Runs the pending frames, n times at most, 16ms apart. */
  const flush = (n = 1000) => {
    for (let i = 0; i < n && frames.length; i++) frames.shift()!((clock += 16));
  };

  let time = 0;
  /** Fires an event at canvas point (x, y). */
  const fire = (
    type: string,
    x = 0,
    y = 0,
    init: Record<string, unknown> = {},
  ) => {
    const event = {
      type,
      clientX: x + 10,
      clientY: y + 20,
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      timeStamp: (time += 50),
      deltaMode: 0,
      deltaY: 0,
      preventDefault: vi.fn(),
      ...init,
    };
    handlers.get(type)?.(event);
    return event;
  };

  return {
    canvas: canvas as unknown as HTMLCanvasElement,
    style: canvas.style,
    handlers,
    calls,
    flush,
    fire,
    requestFrame: (cb: (time: number) => void) => frames.push(cb),
    /** Lets the next tap be far in time from the last one. */
    wait: (ms: number) => {
      time += ms;
    },
  };
}
