import { describe, expect, it } from 'vitest';
import { parseColor, renderSize, toBufferRect } from '../math';

describe('parseColor', () => {
  it('reads long and short hex', () => {
    expect(parseColor('#ff0000')).toEqual([1, 0, 0]);
    expect(parseColor(' #0F0 ')).toEqual([0, 1, 0]);
  });

  it('reads rgb and rgba, dropping alpha', () => {
    expect(parseColor('rgb(255, 0, 255)')).toEqual([1, 0, 1]);
    expect(parseColor('rgba(0, 0, 255, 0.5)')).toEqual([0, 0, 1]);
    expect(parseColor('rgb(0 255 0 / 40%)')).toEqual([0, 1, 0]);
  });

  it('returns null for what it does not know', () => {
    expect(parseColor('')).toBeNull();
    expect(parseColor('var(--aura-bg)')).toBeNull();
    expect(parseColor('#12345')).toBeNull();
  });
});

describe('renderSize', () => {
  it('renders below the screen density', () => {
    expect(renderSize(1000, 500, 1)).toEqual({
      width: 750,
      height: 375,
      scale: 0.75,
    });
  });

  it('caps the density at 2 and the area at maxPixels', () => {
    const { width, height } = renderSize(2000, 1000, 3);
    expect(width * height).toBeLessThanOrEqual(1_200_000 + 2000);
  });

  it('never returns an empty buffer', () => {
    expect(renderSize(0, 0, 1)).toMatchObject({ width: 1, height: 1 });
  });
});

describe('toBufferRect', () => {
  it('moves the rectangle to the canvas origin and scales it', () => {
    const origin = { left: 100, top: 50, width: 800, height: 600 };
    const box = { left: 150, top: 80, width: 200, height: 40 };
    expect(toBufferRect(box, origin, 0.5)).toEqual([25, 15, 125, 35]);
  });
});
