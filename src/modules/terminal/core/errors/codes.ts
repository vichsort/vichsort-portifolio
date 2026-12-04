/**
 * Error codes of the Vitor Shell (vsh): each one is a key in terminal.errors.*
 */
export const TerminalError = {
  COMMAND_NOT_FOUND: 'command_not_found',
  NO_SUCH_FILE: 'no_such_file',
  IS_A_DIRECTORY: 'is_a_directory',
  NOT_A_DIRECTORY: 'not_a_directory',
  MISSING_ARG: 'missing_arg',
  EXECUTION_FAILED: 'execution_failed',
  SYNTAX_ERROR: 'syntax_error',
  READ_ONLY: 'read_only',
} as const;

export type TerminalErrorCode =
  (typeof TerminalError)[keyof typeof TerminalError];

/**
 * Expected error of a command (missing file, missing argument...).
 * The dispatcher turns it into the localized message, with the command name.
 */
export class CommandError extends Error {
  code: TerminalErrorCode;
  params: Record<string, unknown>;

  /** params: those of the message ({ path }, { arg }...). */
  constructor(code: TerminalErrorCode, params: Record<string, unknown> = {}) {
    super(code);
    this.name = 'CommandError';
    this.code = code;
    this.params = params;
  }
}
