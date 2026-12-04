import type { Command } from '../../types.ts';

/** Silent on success, as in bash. */
export const cdCommand: Command = {
  name: 'cd',
  aliases: ['chdir'],
  async execute(args, flags, { vfs }) {
    vfs.cd(args[0] || '~');
    return null;
  },
};
