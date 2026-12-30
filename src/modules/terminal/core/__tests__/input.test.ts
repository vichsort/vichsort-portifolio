import { describe, expect, it } from 'vitest';
import { CommandHistory } from '../input/history.ts';
import {
  findClosestCommand,
  levenshteinDistance,
} from '../dispatcher/similarity.ts';

describe('CommandHistory', () => {
  it('↑ goes back, ↓ goes forward and returns the draft after the last one', () => {
    const h = new CommandHistory();
    h.push('ls');
    h.push('pwd');
    expect(h.prev('cat')).toBe('pwd');
    expect(h.prev('ignorado')).toBe('ls');
    expect(h.prev('')).toBe('ls');
    expect(h.next()).toBe('pwd');
    expect(h.next()).toBe('cat');
    expect(h.next()).toBeNull();
  });

  it('does not repeat the previous command', () => {
    const h = new CommandHistory();
    h.push('ls');
    h.push('ls');
    h.push('pwd');
    h.push('ls');
    expect(h.entries).toEqual(['ls', 'pwd', 'ls']);
  });

  it('with no history, ↑ does nothing; push leaves browsing', () => {
    const h = new CommandHistory();
    expect(h.prev('x')).toBeNull();
    h.push('ls');
    h.prev('');
    h.push('pwd');
    expect(h.index).toBeNull();
    expect(h.next()).toBeNull();
  });
});

describe('command suggestion', () => {
  it('edit distance, case-insensitive', () => {
    expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
    expect(levenshteinDistance('LS', 'ls')).toBe(0);
    expect(levenshteinDistance('', 'abc')).toBe(3);
  });

  it('the closest within the limit, or nothing', () => {
    const names = ['ls', 'cat', 'clear', 'help', 'history'];
    expect(findClosestCommand('cler', names)).toBe('clear');
    expect(findClosestCommand('hlep', names)).toBe('help');
    expect(findClosestCommand('xyzzy', names)).toBeNull();
    expect(findClosestCommand('  ', names)).toBeNull();
  });
});
