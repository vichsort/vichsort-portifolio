import { TerminalError, CommandError } from '../../errors/codes.ts';
import type { Command } from '../../types.ts';

const GLITCH_MS = 2200;

const isRoot = (path: string) => path === '/' || path === '/*';

/**
 * The VFS is read-only: any removal fails. The exception is the classic
 * `rm -rf /`, which "breaks" the window for a few seconds and restarts the
 * session (with reduced motion, it restarts right away, no animation).
 */
export const rmCommand: Command = {
  name: 'rm',
  async execute(args, flags, { spawn, restart, t, globalState }) {
    if (!args.length)
      throw new CommandError(TerminalError.MISSING_ARG, {
        arg: t('terminal.args.file'),
      });

    const recursive = flags.r || flags.R || flags.recursive;
    const force = flags.f || flags.force;

    if (recursive && force && args.some(isRoot)) {
      if (globalState.motionAllowed?.value)
        await spawn('glitch', { duration: GLITCH_MS });
      restart();
      return { type: 'text', payload: t('terminal.output.rm.restored') };
    }

    throw new CommandError(TerminalError.READ_ONLY, { path: args[0] });
  },
};
