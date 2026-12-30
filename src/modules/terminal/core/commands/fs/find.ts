import { TerminalError, CommandError } from '../../errors/codes.ts';
import { VfsNodeType } from '../../vfs/types.ts';
import type { Command } from '../../types.ts';

/** VFS files and folders whose name contains the term, in the whole tree below the path. */
export const findCommand: Command = {
  name: 'find',
  aliases: ['search'],
  async execute(args, flags, { vfs, t }) {
    if (!args.length)
      throw new CommandError(TerminalError.MISSING_ARG, {
        arg: t('terminal.args.term'),
      });

    const [term, startPath = '.'] = args;
    const query = term.toLowerCase();
    const matches = vfs
      .walk(startPath)
      .filter(({ name }) => name.toLowerCase().includes(query))
      .map(({ path, type }) => (type === VfsNodeType.DIR ? `${path}/` : path));

    if (!matches.length)
      return {
        type: 'text',
        payload: t('terminal.output.find.no_match', { term }),
      };
    return { type: 'text', payload: matches.join('\n') };
  },
};
