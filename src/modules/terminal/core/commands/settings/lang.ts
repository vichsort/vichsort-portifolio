import { LANGUAGES, isLang } from '@/core/i18n/languages';
import type { Command } from '../../types.ts';

/**
 * Lists the languages or changes the site language. The answer already comes in the
 * new language; what was on screen stays in the language it ran in.
 * Usage: lang | lang en
 */
export const langCommand: Command = {
  name: 'lang',
  aliases: ['language'],
  async execute(args, flags, context) {
    const { globalState, t, locale: current } = context;
    const [value] = args;

    if (!value) {
      const lines = LANGUAGES.map(
        ({ code, label }) =>
          `${code === current ? '*' : ' '} ${code}  ${label}`,
      );
      return {
        type: 'text',
        payload: [t('terminal.output.lang.list'), ...lines].join('\n'),
      };
    }

    const code = value.toLowerCase();
    if (!isLang(code)) {
      return {
        type: 'error',
        payload: t('terminal.output.lang.invalid', {
          value,
          codes: LANGUAGES.map((l) => l.code).join(', '),
        }),
      };
    }

    globalState.setLocale(code);
    const label = LANGUAGES.find((l) => l.code === code)?.label || code;
    return {
      type: 'text',
      payload: t('terminal.output.lang.changed', { lang: label }),
    };
  },
};
