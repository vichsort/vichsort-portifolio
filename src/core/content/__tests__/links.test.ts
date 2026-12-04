import { describe, expect, it } from 'vitest';
import {
  extractBodyLinks,
  parseLink,
  parseLinkList,
  replaceBodyLinks,
} from '../links.ts';

describe('parseLink', () => {
  it('reads the Obsidian wikilink forms', () => {
    expect(parseLink('[[python]]')).toBe('python');
    expect(parseLink('[[python|Python 3]]')).toBe('python');
    expect(parseLink('[[python#history]]')).toBe('python');
    expect(parseLink('  [[ python ]]  ')).toBe('python');
  });

  it('accepts the bare id and the nested list YAML builds without quotes', () => {
    expect(parseLink('python')).toBe('python');
    expect(parseLink([['python']])).toBe('python');
  });

  it('returns null for an empty or non-string value', () => {
    expect(parseLink('')).toBeNull();
    expect(parseLink('   ')).toBeNull();
    expect(parseLink(null)).toBeNull();
    expect(parseLink(42)).toBeNull();
    expect(parseLink(['a', 'b'])).toBeNull();
  });
});

describe('parseLinkList', () => {
  it('normalizes a single value, a list and empty', () => {
    expect(parseLinkList('[[vue]]')).toEqual(['vue']);
    expect(parseLinkList(['[[vue]]', [['react']], '', null])).toEqual([
      'vue',
      'react',
    ]);
    expect(parseLinkList(undefined)).toEqual([]);
    expect(parseLinkList('')).toEqual([]);
  });
});

describe('extractBodyLinks', () => {
  it('lists the body targets, without embeds', () => {
    const body =
      'Usa [[vue|Vue 3]] e [[python#uso]]. ![[cover.jpg]] De novo: [[vue]].';
    expect(extractBodyLinks(body)).toEqual(['vue', 'python', 'vue']);
  });

  it('accepts an empty body', () => {
    expect(extractBodyLinks('')).toEqual([]);
  });
});

describe('replaceBodyLinks', () => {
  it('passes target, label and whether it is an embed', () => {
    const calls: Array<[string, string | undefined, boolean]> = [];
    const out = replaceBodyLinks(
      '[[a]] [[b| B ]] ![[c.png]]',
      (target, label, embed) => {
        calls.push([target, label, embed]);
        return `<${label ?? target}>`;
      },
    );
    expect(out).toBe('<a> <B> <c.png>');
    expect(calls).toEqual([
      ['a', undefined, false],
      ['b', 'B', false],
      ['c.png', undefined, true],
    ]);
  });
});
