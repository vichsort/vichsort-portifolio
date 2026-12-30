import { version } from 'vue';
import logo from '@/modules/terminal/ascii/neofetch.txt?raw';
import { content } from '@/core/content/index.ts';
import { techUsage } from '@/core/content/graphData.js';
import type { Command, CommandContext } from '../../types.ts';

// Time the site opened: the machine's "uptime"
const bootedAt = Date.now();

/**
 * neofetch info lines, with real data from the site and the graph.
 * No domain (the original's Host): the window resolution instead.
 */
function systemInfo({
  t,
  locale,
  globalState,
}: CommandContext): [string, string][] {
  const o = (key: string, params: number) =>
    t(`terminal.output.neofetch.${key}`, params);
  const usage = techUsage(content);
  const top = [...usage]
    .sort((a, b) => b.projects.length - a.projects.length)
    .slice(0, 3)
    .map((tech) => content.label(tech.id, locale));
  const minutes = Math.max(1, Math.round((Date.now() - bootedAt) / 60000));

  return [
    ['OS', 'VichOS x86_64'],
    [
      'Resolution',
      typeof window !== 'undefined'
        ? `${window.innerWidth}x${window.innerHeight}`
        : '-',
    ],
    ['Kernel', `vue ${version}`],
    ['Uptime', o('uptime', minutes)],
    ['Packages', o('packages', usage.length)],
    ['Shell', 'vsh'],
    ['Theme', globalState.theme.value],
    ['Locale', locale],
    ['Projects', String(content.ofType('project').length)],
    ['Stack', top.join(', ')],
  ];
}

/**
 * "System" info next to the ASCII logo, like the original.
 * In a pipe it comes out as plain text, one "Key: value" line per item.
 */
export const neofetchCommand: Command = {
  name: 'neofetch',
  aliases: ['fastfetch'],
  async execute(args, flags, context) {
    const rows = systemInfo(context);
    const title = `${context.user}@${context.host}`;

    if (context.isPiped) {
      return {
        type: 'text',
        payload: [
          title,
          ...rows.map(([key, value]) => `${key}: ${value}`),
        ].join('\n'),
      };
    }
    return { type: 'neofetch', payload: { logo: logo.trimEnd(), title, rows } };
  },
};
