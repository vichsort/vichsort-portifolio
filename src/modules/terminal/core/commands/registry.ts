import type { Command } from '../types.ts';

/**
 * Command registry of the Vitor Shell (vsh), by name and by alias (case-insensitive).
 * The site's command list lives in index.ts: the registry imports none of them.
 */
export class CommandRegistry {
  commands = new Map<string, Command>();
  aliases = new Map<string, Command>();

  constructor(commands: Command[] = []) {
    commands.forEach((command) => this.register(command));
  }

  register(command: Command): this {
    this.commands.set(command.name.toLowerCase(), command);
    for (const alias of command.aliases ?? [])
      this.aliases.set(alias.toLowerCase(), command);
    return this;
  }

  get(nameOrAlias: string | undefined): Command | null {
    const key = nameOrAlias?.toLowerCase();
    if (!key) return null;
    return this.commands.get(key) || this.aliases.get(key) || null;
  }

  /** Unique commands (no repeats per alias). */
  getAll(): Command[] {
    return [...this.commands.values()];
  }

  /** Primary names and aliases, for suggestions and autocomplete. */
  getAllNames(): string[] {
    return [...this.commands.keys(), ...this.aliases.keys()];
  }
}
