import { describe, expect, it } from 'vitest';
import { closeMode, idFromHash, onlyHashChanged } from '../useHashDialog.js';

const CERTS = new Set(['aws-serverless-mindset', '2023-ifc-tecnico']);
const exists = (id: string) => CERTS.has(id);

describe('idFromHash', () => {
  it('a hash with a known id opens that id', () => {
    expect(idFromHash('#aws-serverless-mindset', exists)).toBe(
      'aws-serverless-mindset',
    );
    expect(idFromHash('#2023-ifc-tecnico', exists)).toBe('2023-ifc-tecnico');
  });

  it('no hash, an empty one or an unknown id open nothing', () => {
    expect(idFromHash('', exists)).toBeNull();
    expect(idFromHash('#', exists)).toBeNull();
    expect(idFromHash('#top', exists)).toBeNull();
  });

  it('the hash comes decoded', () => {
    expect(idFromHash('#aws%2Dserverless%2Dmindset', exists)).toBe(
      'aws-serverless-mindset',
    );
  });
});

describe('closeMode', () => {
  it('opened from the page itself: back, so no entry is left over', () => {
    expect(closeMode('/certifications', '/certifications')).toBe('back');
    expect(
      closeMode('/certifications?ref=aws', '/certifications?ref=aws'),
    ).toBe('back');
  });

  it('opened from a link elsewhere or on first load: replace', () => {
    expect(closeMode('/certifications', '/graph')).toBe('replace');
    expect(closeMode('/certifications', null)).toBe('replace');
    expect(closeMode('/certifications', '/certifications#other')).toBe(
      'replace',
    );
  });
});

const at = (path: string, hash = '', query = {}) => ({ path, hash, query });

describe('onlyHashChanged', () => {
  it('same page and query, another hash: a dialog opening or closing', () => {
    expect(
      onlyHashChanged(at('/certifications', '#aws'), at('/certifications')),
    ).toBe(true);
    expect(
      onlyHashChanged(at('/certifications'), at('/certifications', '#aws')),
    ).toBe(true);
    expect(
      onlyHashChanged(
        at('/certifications', '#aws', { ref: 'aws' }),
        at('/certifications', '', { ref: 'aws' }),
      ),
    ).toBe(true);
  });

  it('another page, another query or the same hash: a real navigation', () => {
    expect(onlyHashChanged(at('/certifications', '#aws'), at('/graph'))).toBe(
      false,
    );
    expect(
      onlyHashChanged(
        at('/certifications', '#aws'),
        at('/certifications', '', { ref: 'aws' }),
      ),
    ).toBe(false);
    expect(
      onlyHashChanged(
        at('/certifications', '#aws'),
        at('/certifications', '#aws'),
      ),
    ).toBe(false);
  });
});
