/**
 * History of typed lines, browsed with ↑/↓ as in bash: does not repeat
 * the previous command (ignoredups) and keeps the line being edited for
 * ↓ to return after the last one.
 */
export class CommandHistory {
  entries: string[] = [];
  // Position while browsing: null = editing a new line (kept in draft)
  index: number | null = null;
  draft = '';

  /** Records an executed line and leaves browsing. */
  push(line: string): void {
    if (this.entries.at(-1) !== line) this.entries.push(line);
    this.resetNavigation();
  }

  /** ↑: the previous line, or null with no history. On the first ↑, the prompt's content becomes the draft. */
  prev(current: string): string | null {
    if (!this.entries.length) return null;
    if (this.index === null) {
      this.draft = current;
      this.index = this.entries.length - 1;
    } else if (this.index > 0) {
      this.index--;
    }
    return this.entries[this.index];
  }

  /** ↓: the next line; past the last one, the draft. null when not browsing. */
  next(): string | null {
    if (this.index === null) return null;
    if (this.index < this.entries.length - 1) return this.entries[++this.index];
    const draft = this.draft;
    this.resetNavigation();
    return draft;
  }

  resetNavigation(): void {
    this.index = null;
    this.draft = '';
  }

  clear(): void {
    this.entries = [];
    this.resetNavigation();
  }
}
