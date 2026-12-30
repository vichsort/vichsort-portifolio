import type { Flags } from '../types.ts';

/**
 * Reading a vsh line, in three steps: splitLine splits the commands (`&&` and `|`),
 * tokenize breaks each one into words and parseArgs separates arguments and flags.
 */

/**
 * Words of a command, as in a shell: quotes group the argument and drop out of the
 * token, and the backslash escapes the next character (except inside single quotes).
 */
export function tokenize(input: string): string[] {
  if (!input || typeof input !== 'string') {
    return [];
  }

  const tokens: string[] = [];
  let current = '';
  let inQuote: string | null = null; // the open quote, or null
  let isEscaped = false;
  let tokenStarted = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (isEscaped) {
      current += char;
      isEscaped = false;
      tokenStarted = true;
      continue;
    }

    if (char === '\\' && inQuote !== "'") {
      isEscaped = true;
      tokenStarted = true;
      continue;
    }

    if (inQuote) {
      if (char === inQuote) {
        inQuote = null;
      } else {
        current += char;
      }
      tokenStarted = true;
    } else {
      if (char === '"' || char === "'") {
        inQuote = char;
        tokenStarted = true;
      } else if (/\s/.test(char)) {
        if (tokenStarted) {
          tokens.push(current);
          current = '';
          tokenStarted = false;
        }
      } else {
        current += char;
        tokenStarted = true;
      }
    }
  }

  if (tokenStarted) {
    tokens.push(current);
  }

  return tokens;
}

/**
 * Splits a command's arguments (the tokens after the name) into positionals and flags.
 * Long flags (--stack=vue, --featured), combined short ones (-la) and with value (-L=2).
 * Flags listed in valueFlags also take the value in the next token (--stack vue, -L 2).
 * After `--`, everything is positional.
 *
 * valueFlags comes from the command contract.
 *
 *   parseArgs(['--stack', 'vue', '-la', 'meu app'], ['stack'])
 *   => { args: ['meu app'], flags: { stack: 'vue', l: true, a: true } }
 */
export function parseArgs(
  tokens: string[],
  valueFlags: string[] = [],
): { args: string[]; flags: Flags } {
  const args: string[] = [];
  const flags: Flags = {};
  // Value in the next token, if the flag takes one and it is not another flag
  const nextValue = (name: string, i: number) =>
    valueFlags.includes(name) &&
    i + 1 < tokens.length &&
    !tokens[i + 1].startsWith('-');

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (token === '--') {
      args.push(...tokens.slice(i + 1));
      break;
    }

    // Long flag: --name, --name=value or --name value
    if (token.startsWith('--') && token.length > 2) {
      const [name, ...value] = token.slice(2).split('=');
      if (value.length) flags[name] = value.join('=');
      else if (nextValue(name, i)) flags[name] = tokens[++i];
      else flags[name] = true;
      continue;
    }

    // Short flag: -a, combined (-la), with value (-L=2 or -L 2)
    if (token.startsWith('-') && token.length > 1) {
      const [letters, ...value] = token.slice(1).split('=');
      for (const letter of letters) flags[letter] = true;
      const last = letters.at(-1);
      if (!last) continue;
      if (value.length) flags[last] = value.join('=');
      else if (letters.length === 1 && nextValue(last, i))
        flags[last] = tokens[++i];
      continue;
    }

    args.push(token);
  }

  return { args, flags };
}

/**
 * Splits a line into commands joined by `&&` and `|`, honoring quotes and escapes
 * (a quoted `|` is text). Each command goes on raw, to the dispatch.
 *
 * chain holds the pipelines in `&&` order, each with its `|` commands; error, the
 * operator missing a command ('ls |').
 *
 *   splitLine('ls && cat a.md | grep vue')
 *   => { chain: [['ls'], ['cat a.md', 'grep vue']] }
 */
export function splitLine(
  input: string,
):
  | { chain: string[][]; error?: undefined }
  | { error: string; chain?: undefined } {
  const line = typeof input === 'string' ? input : '';
  const chain: string[][] = [[]];
  let current = '';
  let inQuote: string | null = null;
  let isEscaped = false;
  let lastOp: string | null = null;

  // Closes the current command; returns false if it is empty
  const closeCommand = () => {
    const text = current.trim();
    current = '';
    if (!text) return false;
    chain[chain.length - 1].push(text);
    return true;
  };

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (isEscaped) {
      current += char;
      isEscaped = false;
      continue;
    }

    // Escapes and quotes stay in the text: tokenize is the one that reads them
    if (char === '\\' && inQuote !== "'") {
      current += char;
      isEscaped = true;
      continue;
    }

    if (inQuote) {
      if (char === inQuote) inQuote = null;
      current += char;
      continue;
    }

    if (char === '"' || char === "'") {
      inQuote = char;
      current += char;
      continue;
    }

    if (char === '&' && line[i + 1] === '&') {
      if (!closeCommand()) return { error: '&&' };
      chain.push([]);
      lastOp = '&&';
      i++;
      continue;
    }

    if (char === '|') {
      if (!closeCommand()) return { error: '|' };
      lastOp = '|';
      continue;
    }

    current += char;
  }

  if (!closeCommand()) {
    // An empty line is valid; an operator with no command after it is not
    if (lastOp) return { error: lastOp };
    return { chain: [] };
  }

  return { chain };
}
