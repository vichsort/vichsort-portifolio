import { getRandomHeader } from '../../banner/headers.ts';
import type { Command } from '../../types.ts';

/** One of the portfolio's ASCII banners, picked at random, with a color gradient. */
export const headerCommand: Command = {
  name: 'header',
  aliases: ['banner'],
  async execute() {
    const header = getRandomHeader();
    if (!header?.content)
      return { type: 'text', payload: 'VICHSORT PORTFOLIO' };
    return { type: 'banner', payload: header.content };
  },
};
