import { describe, expect, it } from 'vitest';
import { parseArgs, splitLine, tokenize } from '../parser/lexer.ts';

describe('tokenize', () => {
  it('splits on spaces, ignoring repeated ones', () => {
    expect(tokenize('  ls   -la  projects ')).toEqual([
      'ls',
      '-la',
      'projects',
    ]);
  });

  it('quotes group the argument and drop out of the token', () => {
    expect(tokenize('echo "meu app" \'outro app\'')).toEqual([
      'echo',
      'meu app',
      'outro app',
    ]);
    expect(tokenize('cat "a"b')).toEqual(['cat', 'ab']);
  });

  it('empty quotes are an empty argument', () => {
    expect(tokenize('echo ""')).toEqual(['echo', '']);
  });

  it('backslash escapes outside single quotes', () => {
    expect(tokenize('echo meu\\ app "a\\"b"')).toEqual([
      'echo',
      'meu app',
      'a"b',
    ]);
    expect(tokenize("echo 'a\\b'")).toEqual(['echo', 'a\\b']);
  });

  it('empty or invalid input', () => {
    expect(tokenize('')).toEqual([]);
    expect(tokenize(undefined as unknown as string)).toEqual([]);
  });
});

describe('parseArgs', () => {
  it('the contract example', () => {
    expect(parseArgs(['--stack', 'vue', '-la', 'meu app'], ['stack'])).toEqual({
      args: ['meu app'],
      flags: { stack: 'vue', l: true, a: true },
    });
  });

  it('long flag with =, boolean, and the value in the next token only if the flag takes one', () => {
    expect(parseArgs(['--stack=vue=3', '--featured', 'x'])).toEqual({
      args: ['x'],
      flags: { stack: 'vue=3', featured: true },
    });
    expect(parseArgs(['--stack', '--featured'], ['stack'])).toEqual({
      args: [],
      flags: { stack: true, featured: true },
    });
  });

  it('short flag with value', () => {
    expect(parseArgs(['-L=2'])).toEqual({ args: [], flags: { L: '2' } });
    expect(parseArgs(['-L', '2'], ['L'])).toEqual({
      args: [],
      flags: { L: '2' },
    });
    expect(parseArgs(['-aL', '2'], ['L'])).toEqual({
      args: ['2'],
      flags: { a: true, L: true },
    });
  });

  it('after --, everything is positional', () => {
    expect(parseArgs(['-a', '--', '-b', '--c'])).toEqual({
      args: ['-b', '--c'],
      flags: { a: true },
    });
  });

  it('a lone - is positional', () => {
    expect(parseArgs(['-'])).toEqual({ args: ['-'], flags: {} });
  });
});

describe('splitLine', () => {
  it('the contract example', () => {
    expect(splitLine('ls && cat a.md | grep vue')).toEqual({
      chain: [['ls'], ['cat a.md', 'grep vue']],
    });
  });

  it('quoted or escaped operators are text', () => {
    expect(splitLine('echo "a | b && c"')).toEqual({
      chain: [['echo "a | b && c"']],
    });
    expect(splitLine('echo a \\| b')).toEqual({ chain: [['echo a \\| b']] });
  });

  it('an empty line is valid', () => {
    expect(splitLine('   ')).toEqual({ chain: [] });
  });

  it('an operator with no command is an error', () => {
    expect(splitLine('ls |')).toEqual({ error: '|' });
    expect(splitLine('ls &&')).toEqual({ error: '&&' });
    expect(splitLine('| grep x')).toEqual({ error: '|' });
    expect(splitLine('ls && && pwd')).toEqual({ error: '&&' });
  });
});
