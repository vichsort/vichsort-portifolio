/**
 * Pure helpers of the aura field: color parsing, drawing-buffer size and
 * rectangles in buffer pixels. No DOM, so they run in the unit tests.
 */

export type Rgb = [number, number, number];
export type Box = { left: number; top: number; width: number; height: number };
/** x0, y0, x1, y1 in drawing-buffer pixels, origin at the top left */
export type BufferRect = [number, number, number, number];

/**
 * A CSS color as the tokens write it (`#abc`, `#aabbcc`, `rgb()`, `rgba()`),
 * in 0..1 per channel. Alpha is dropped: the aura stops are opaque.
 */
export function parseColor(value: string): Rgb | null {
  const text = value.trim().toLowerCase();

  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(text)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
    return [0, 2, 4].map(
      (i) => parseInt(full.slice(i, i + 2), 16) / 255,
    ) as Rgb;
  }

  const rgb = /^rgba?\(([^)]+)\)$/.exec(text)?.[1];
  if (rgb) {
    const parts = rgb
      .split(/[\s,/]+/)
      .filter(Boolean)
      .slice(0, 3);
    if (parts.length < 3) return null;
    const channels = parts.map((p) =>
      p.endsWith('%') ? parseFloat(p) / 100 : parseFloat(p) / 255,
    );
    if (channels.some((c) => !Number.isFinite(c))) return null;
    return channels.map((c) => Math.min(1, Math.max(0, c))) as Rgb;
  }

  return null;
}

/**
 * Size of the drawing buffer. The aura is soft, so it renders below the screen
 * density (`density`) and never above `maxPixels`: the browser scales it up.
 */
export function renderSize(
  width: number,
  height: number,
  dpr: number,
  { density = 0.75, maxPixels = 1_200_000 } = {},
) {
  const area = Math.max(1, width * height);
  const scale = Math.min(
    Math.min(Math.max(dpr, 1), 2) * density,
    Math.sqrt(maxPixels / area),
  );
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scale,
  };
}

/** A screen rectangle (getBoundingClientRect) in the buffer pixels of the canvas at `origin`. */
export function toBufferRect(box: Box, origin: Box, scale: number): BufferRect {
  const x0 = (box.left - origin.left) * scale;
  const y0 = (box.top - origin.top) * scale;
  return [x0, y0, x0 + box.width * scale, y0 + box.height * scale];
}
