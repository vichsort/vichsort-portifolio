import cowTemplate from '@/modules/terminal/ascii/cowsay.txt?raw';
import type { Command } from '../../types.ts';

/** Wraps the text into lines of at most maxLen, breaking at words. */
function wrapText(text: string, maxLen = 40): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= maxLen) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines.length ? lines : ['Moo!'];
}

/** Speech bubble sized to the message, followed by the cow from cowsay.txt. */
export function formatCowsay(message: string): string {
  const lines = wrapText(
    message || "vsh: exploring Vitor's engineering portfolio!",
  );
  const maxLen = Math.max(...lines.map((l) => l.length));
  const topBorder = ' ' + '_'.repeat(maxLen + 2);
  const bottomBorder = ' ' + '-'.repeat(maxLen + 2);

  const bubble = [];

  if (lines.length === 1) {
    bubble.push(`< ${lines[0]} >`);
  } else {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].padEnd(maxLen);
      if (i === 0) {
        bubble.push(`/ ${line} \\`);
      } else if (i === lines.length - 1) {
        bubble.push(`\\ ${line} /`);
      } else {
        bubble.push(`| ${line} |`);
      }
    }
  }

  const cowBody = (cowTemplate || '').trimEnd();

  return [topBorder, ...bubble, bottomBorder, cowBody].join('\n');
}

/** The cow comes from ascii/cowsay.txt. */
export const cowsayCommand: Command = {
  name: 'cowsay',
  aliases: ['cow'],
  async execute(args) {
    return { type: 'text', payload: formatCowsay(args.join(' ')) };
  },
};
