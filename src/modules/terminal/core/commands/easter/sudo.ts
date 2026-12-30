import type { Command } from '../../types.ts';

/** Always refuses, with the real sudo message. */
export const sudoCommand: Command = {
  name: 'sudo',
  aliases: ['su', 'admin'],
  async execute(args, flags, { user }) {
    return {
      type: 'error',
      payload: `${user} is not in the sudoers file. This incident will be reported.`,
    };
  },
};
