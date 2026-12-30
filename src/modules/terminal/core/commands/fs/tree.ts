import type { Command } from '../../types.ts';

/** The VFS tree in ASCII. Depth with -L 2 or --depth 2 (default 4). */
export const treeCommand: Command = {
  name: 'tree',
  valueFlags: ['depth', 'L'],
  async execute(args, flags, { vfs }) {
    const maxDepth = Number(flags.depth || flags.L || 4);
    return { type: 'text', payload: vfs.tree(args[0] || '.', maxDepth) };
  },
};
