import { TerminalError, CommandError } from '../../errors/codes.ts';
import { VfsMimeType } from '../../vfs/types.ts';
import type { Command } from '../../types.ts';

/**
 * Shows a file's content: Markdown goes to the renderer.
 */
export const catCommand: Command = {
  name: 'cat',
  aliases: ['type'],
  async execute(args, flags, { vfs, locale, t }) {
    if (!args.length)
      throw new CommandError(TerminalError.MISSING_ARG, {
        arg: t('terminal.args.file'),
      });

    const file = await vfs.readFile(args[0], locale);

    if (file.mime === VfsMimeType.TEXT_MARKDOWN) {
      return { type: 'markdown', payload: file.content, filename: file.name };
    }
    // The notice points to the resume command, off for now (ADR 0014)
    // if (file.mime === VfsMimeType.APPLICATION_PDF) {
    //   return { type: 'text', payload: t('terminal.output.cat.binary_pdf') };
    // }
    return { type: 'text', payload: file.content };
  },
};
