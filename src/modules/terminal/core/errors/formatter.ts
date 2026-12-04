import { TerminalError, type TerminalErrorCode } from './codes.ts';
import type { Translate } from '../types.ts';

/**
 * Error message ready for the screen: "vsh: <localized text>",
 * with the suggestion of a similar command when there is one.
 */
export function formatError(
  code: TerminalErrorCode,
  params: Record<string, unknown>,
  t: Translate,
): string {
  const message = `vsh: ${t(`terminal.errors.${code}`, params)}`;

  if (code === TerminalError.COMMAND_NOT_FOUND && params.suggestion) {
    return `${message}\n${t('terminal.errors.did_you_mean', params)}`;
  }
  return message;
}
