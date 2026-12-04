import type { Command } from '../../types.ts';

/**
 * Character rain over the whole window, until a Ctrl+C (or a tap).
 * It is a foreground process: the prompt waits for it to end.
 * With reduced motion, it does not animate: it only says so.
 */
export const matrixCommand: Command = {
  name: 'matrix',
  aliases: ['cmatrix'],
  async execute(args, flags, { spawn, t, globalState }) {
    if (!globalState.motionAllowed?.value)
      return { type: 'text', payload: t('terminal.output.matrix.reduced') };

    const { interrupted } = await spawn('matrix');
    return interrupted ? { type: 'text', payload: '^C' } : null;
  },
};
