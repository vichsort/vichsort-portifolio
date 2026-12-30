import type { Command } from '../../types.ts';

/** Same as Ctrl+L. */
export const clearCommand: Command = {
  name: 'clear',
  aliases: ['cls'],
  async execute(args, flags, { clear }) {
    clear();
    return null;
  },
};
