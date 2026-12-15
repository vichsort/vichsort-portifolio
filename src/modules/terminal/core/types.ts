import type { Ref } from 'vue';
import type { Router } from 'vue-router';
import type { VfsEngine } from './vfs/engine.ts';
import type { CommandRegistry } from './commands/registry.ts';

/**
 * Core types of the Vitor Shell (vsh): the command contract, the context
 * every command receives and the shape of the outputs.
 */

/** `t` in the active language. A number in place of the params picks the plural. */
export type Translate = (
  key: string,
  params?: Record<string, unknown> | number,
) => string;

/** What a command hands back to the screen. `type` picks the output component (see TerminalHistory). */
export interface CommandOutput {
  type: 'text' | 'error' | 'markdown' | 'banner' | 'neofetch';
  payload: unknown;
  /** File name shown in the header (markdown outputs of cat). */
  filename?: string;
  /** Markdown outputs: the HTML, filled in by useTerminal after the command. */
  html?: string;
}

/** Parsed flags: `-la` becomes { l: true, a: true }; `--stack vue` becomes { stack: 'vue' }. */
export type Flags = Record<string, string | true>;

export interface GlobalState {
  locale: Ref<string>;
  theme: Ref<string>;
  motionAllowed: Readonly<Ref<boolean>>;
  setTheme: (value: string) => void;
  setLocale: (value: string) => void;
}

export interface ShellHistory {
  list: () => string[];
  clear: () => void;
}

/** Foreground process (matrix, glitch): resolves when it ends or gets Ctrl+C. */
export type Spawn = (
  name: string,
  options?: { duration?: number },
) => Promise<{ interrupted: boolean }>;

export interface CommandContext {
  vfs: VfsEngine;
  registry: CommandRegistry;
  t: Translate;
  globalState: GlobalState;
  router: Router | null;
  user: string;
  host: string;
  clear: () => void;
  spawn: Spawn;
  restart: () => void;
  shellHistory: ShellHistory;
  /**
   * Told of every command about to run: its registered name (never an alias, nor anything
   * else from the line), or null for one that does not exist.
   */
  onCommand: (name: string | null) => void;
  /** Active language, read on access (so `lang en && about` already prints in English). */
  readonly locale: string;
  /** Output of the previous command in a pipe (text), or null outside a pipe. */
  stdin: string | null;
  /** true when the output goes to another command (not the last in the pipe). */
  isPiped: boolean;
}

/**
 * Command contract:
 * - name: primary name; description and usage live in terminal.commands.<name>.{description,usage}
 * - aliases: other names
 * - valueFlags: flags that take a value in the next token (--stack vue, -L 2)
 * - complete: what Tab suggests for the arguments (default: VFS paths)
 * - execute: the output, or null; expected errors are thrown as CommandError.
 *   A foreground process (matrix, glitch) is an `await context.spawn(name)` inside it
 */
export interface Command {
  name: string;
  aliases?: string[];
  valueFlags?: string[];
  complete?: (word: string, context: CommandContext) => string[];
  execute: (
    args: string[],
    flags: Flags,
    context: CommandContext,
  ) => Promise<CommandOutput | null> | CommandOutput | null;
}
