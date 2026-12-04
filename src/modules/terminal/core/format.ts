/**
 * Pieces of the terminal's text outputs (project sheets, VFS listings).
 */

// Line that opens and closes the blocks
export const RULE = '='.repeat(80);

/** "Label:" in a column `width` characters wide (colon included), then the value. */
export const row = (label: string, value: unknown, width = 14): string =>
  `${`${label}:`.padEnd(width)} ${value}`;
