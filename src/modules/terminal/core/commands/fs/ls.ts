import { VfsNodeType } from '../../vfs/types.ts';
import type { VfsEntry } from '../../vfs/engine.ts';
import type { Command } from '../../types.ts';

// An ls line: the . and .. entries have no node behind them
type LsEntry = Pick<VfsEntry, 'name' | 'type' | 'mime'>;

const isDir = (entry: LsEntry) => entry.type === VfsNodeType.DIR;
const displayName = (entry: LsEntry) =>
  isDir(entry) ? `${entry.name}/` : entry.name;

// An ls -l line
const longLine = (entry: LsEntry) => {
  const perm = isDir(entry) ? 'drwxr-xr-x' : '-rw-r--r--';
  const info = isDir(entry) ? 'dir ' : entry.mime || 'file';
  return `${perm}  vitor  ${info.padEnd(16)}  ${displayName(entry)}`;
};

/**
 * Lists VFS files and directories (folders first), with -l (details) and -a (. and ..).
 */
export const lsCommand: Command = {
  name: 'ls',
  aliases: ['dir'],
  async execute(args, flags, { vfs, isPiped }) {
    const target = args[0] || '.';
    const entries: LsEntry[] = vfs.list(target);

    // For a file, ls shows only it, without . and ..
    if (!vfs.resolveNode(target).isFile) {
      entries.sort((a, b) =>
        a.type !== b.type ? (isDir(a) ? -1 : 1) : a.name.localeCompare(b.name),
      );
      if (flags.a)
        entries.unshift(
          { name: '.', type: VfsNodeType.DIR },
          { name: '..', type: VfsNodeType.DIR },
        );
    }

    if (flags.l)
      return { type: 'text', payload: entries.map(longLine).join('\n') };

    // Inside a pipe, one name per line (like ls outside a terminal), for grep to filter
    return {
      type: 'text',
      payload: entries.map(displayName).join(isPiped ? '\n' : '  '),
    };
  },
};
