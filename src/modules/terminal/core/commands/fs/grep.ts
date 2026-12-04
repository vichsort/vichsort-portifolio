import { TerminalError, CommandError } from '../../errors/codes.ts';
import { VfsNodeType } from '../../vfs/types.ts';
import type { Command } from '../../types.ts';

/**
 * Searches a term in the lines of VFS files, or in a pipe's input.
 * Like the real grep, it is case-sensitive; -i ignores case.
 */
export const grepCommand: Command = {
  name: 'grep',
  async execute(args, flags, { vfs, locale, t, stdin }) {
    if (!args.length)
      throw new CommandError(TerminalError.MISSING_ARG, {
        arg: t('terminal.args.term'),
      });

    const [term, targetPath] = args;
    const fold = flags.i
      ? (text: string) => text.toLowerCase()
      : (text: string) => text;
    const query = fold(term);
    const matchesTerm = (line: string) => fold(line).includes(query);

    let matches: string[];
    if (stdin != null && !targetPath) {
      // In a pipe with no path (e.g. cat a.md | grep vue), filters the input lines
      matches = stdin.split('\n').filter(matchesTerm);
    } else {
      matches = [];
      const files = vfs
        .walk(targetPath || '.')
        .filter(({ type }) => type === VfsNodeType.FILE);
      for (const { path } of files) {
        const { content } = await vfs.readFile(path, locale);
        content.split('\n').forEach((line, i) => {
          if (matchesTerm(line))
            matches.push(`${path}:${i + 1}: ${line.trim()}`);
        });
      }
    }

    if (!matches.length)
      return {
        type: 'text',
        payload: t('terminal.output.grep.no_match', { term }),
      };
    return { type: 'text', payload: matches.join('\n') };
  },
};
