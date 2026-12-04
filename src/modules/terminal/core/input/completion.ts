import type { CommandContext } from '../types.ts';

/**
 * Tab: completes the last word of the line. At the start of the line or after
 * `|` / `&&`, completes command names; in arguments, whatever the command
 * suggests (complete in the contract) or, by default, VFS paths.
 * One candidate: completes it. Several: advances to the common prefix; if there
 * is nothing to advance, returns the candidates to list below the line, like bash.
 */
export function completeLine(
  line: string,
  context: CommandContext,
): { line: string } | { options: string[] } | null {
  const { registry, vfs } = context;
  const start = line.lastIndexOf(' ') + 1;
  const word = line.slice(start);
  const before = line.slice(0, start);
  const isCommand = /(^|\||&&)\s*$/.test(before);
  const command = registry.get(
    (before.split(/\||&&/).pop() || '').trim().split(/\s+/)[0],
  );

  const candidates = (
    isCommand
      ? registry.getAllNames().filter((name) => name.startsWith(word))
      : command?.complete
        ? command.complete(word, context)
        : vfs.getCompletions(word)
  ).sort();

  if (!candidates.length) return null;

  if (candidates.length === 1) {
    const [match] = candidates;
    // A directory stays open for the next level; anything else gets a space
    return { line: before + match + (match.endsWith('/') ? '' : ' ') };
  }

  const prefix = commonPrefix(candidates);
  if (prefix.length > word.length) return { line: before + prefix };

  // Only the last segment of each path, as bash shows it
  return {
    options: candidates.map(
      (c) =>
        c.replace(/\/$/, '').split('/').pop() + (c.endsWith('/') ? '/' : ''),
    ),
  };
}

function commonPrefix(words: string[]): string {
  let prefix = words[0];
  for (const word of words) {
    while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}
