import { describe, expect, it } from 'vitest';
import { isAllowed, type Circumstances } from '../consent.ts';

const allowed = (changes: Partial<Circumstances> = {}) =>
  isAllowed({
    stored: null,
    gpc: false,
    host: 'vichsort.com',
    automated: false,
    ...changes,
  });

describe('isAllowed', () => {
  it('with no choice, only on the site and its previews', () => {
    expect(allowed()).toBe(true);
    expect(allowed({ host: 'develop.vichsort-portifolio.pages.dev' })).toBe(
      true,
    );
    expect(allowed({ host: 'localhost:5173' })).toBe(false);
    expect(allowed({ host: 'notpages.dev' })).toBe(false);
    expect(allowed({ automated: true })).toBe(false);
  });

  it('the choice wins over the place', () => {
    expect(allowed({ stored: 'false' })).toBe(false);
    expect(
      allowed({ stored: 'true', host: 'localhost:4173', automated: true }),
    ).toBe(true);
  });

  it('nothing wins over Global Privacy Control', () => {
    expect(allowed({ gpc: true })).toBe(false);
    expect(allowed({ gpc: true, stored: 'true' })).toBe(false);
  });
});
