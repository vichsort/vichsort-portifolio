import { tokenize, parseArgs, splitLine } from '../parser/lexer.ts';
import { TerminalError, CommandError } from '../errors/codes.ts';
import { formatError } from '../errors/formatter.ts';
import { findClosestCommand } from './similarity.ts';
import type { CommandContext, CommandOutput, Translate } from '../types.ts';
import type { TerminalErrorCode } from '../errors/codes.ts';

const errorOutput = (
  code: TerminalErrorCode,
  params: Record<string, unknown>,
  t: Translate,
): CommandOutput => ({
  type: 'error',
  payload: formatError(code, params, t),
});

/**
 * "Command not found" output, with the suggestion of the closest command.
 */
export function commandNotFound(
  name: string,
  { registry, t }: Pick<CommandContext, 'registry' | 't'>,
): CommandOutput {
  const suggestion = findClosestCommand(name, registry.getAllNames(), 2);
  return errorOutput(
    TerminalError.COMMAND_NOT_FOUND,
    { cmd: name, suggestion },
    t,
  );
}

/**
 * Runs a raw command (no `|` or `&&`).
 * Expected errors (CommandError) become the localized message with the command name;
 * any other exception becomes "execution failed".
 */
export async function dispatch(
  input: string,
  context: CommandContext,
): Promise<CommandOutput | null> {
  const [name, ...rest] = tokenize(input);
  if (!name) return null;

  const cmd = context.registry.get(name);
  context.onCommand(cmd?.name ?? null);
  if (!cmd) return commandNotFound(name, context);

  const { args, flags } = parseArgs(rest, cmd.valueFlags);

  try {
    const result = await cmd.execute(args, flags, context);
    if (result == null) return null;
    if (typeof result.type === 'string') return result;
    return { type: 'text', payload: String(result) };
  } catch (err) {
    if (err instanceof CommandError) {
      return errorOutput(err.code, { ...err.params, cmd: cmd.name }, context.t);
    }
    const message = err instanceof Error ? err.message : String(err);
    return errorOutput(
      TerminalError.EXECUTION_FAILED,
      { cmd: cmd.name, message: message || String(err) },
      context.t,
    );
  }
}

// A command's output as text, to become the input of the next one in the pipe
const toText = (result: CommandOutput | null) =>
  result?.payload == null ? '' : String(result.payload);

/**
 * Runs a pipeline: each command's output becomes the next one's `context.stdin`.
 * An error midway stops the pipeline and is what shows.
 */
async function runPipeline(
  commands: string[],
  context: CommandContext,
): Promise<CommandOutput | null> {
  let stdin: string | null = null;
  let result: CommandOutput | null = null;

  for (const [i, command] of commands.entries()) {
    const isPiped = i < commands.length - 1;
    result = await dispatch(command, { ...context, stdin, isPiped });
    if (result?.type === 'error') return result;
    stdin = toText(result);
  }

  return result;
}

/**
 * Runs a full line, with `&&` and `|`, and returns the output of each pipeline.
 * As in a shell, `&&` only goes on if the previous pipeline did not end in an error.
 */
export async function dispatchLine(
  input: string,
  context: CommandContext,
): Promise<CommandOutput[]> {
  const { chain, error } = splitLine(input);

  if (error !== undefined)
    return [
      errorOutput(TerminalError.SYNTAX_ERROR, { token: error }, context.t),
    ];

  const outputs: CommandOutput[] = [];
  for (const pipeline of chain) {
    const result = await runPipeline(pipeline, context);
    if (result) outputs.push(result);
    if (result?.type === 'error') break;
  }
  return outputs;
}
