import { describe, expect, it } from 'vitest';
import { DEFAULT_LANG, matchLang } from '../languages.js';

describe('matchLang', () => {
  it('ignores the region and the case', () => {
    expect(matchLang(['pt-BR'])).toBe('pt');
    expect(matchLang(['es-419'])).toBe('es');
    expect(matchLang(['IT-it'])).toBe('it');
    expect(matchLang(['en'])).toBe('en');
  });

  it('follows the order of preference, skipping what the site does not have', () => {
    expect(matchLang(['it', 'en-US', 'pt-BR'])).toBe('it');
    expect(matchLang(['de-DE', 'fr', 'es-MX', 'en'])).toBe('es');
  });

  it('compares the whole primary subtag', () => {
    expect(matchLang(['est', 'ita', 'pt'])).toBe('pt');
  });

  it('answers in English when no language is on the site', () => {
    expect(matchLang(['de'])).toBe('en');
    expect(matchLang(['ja-JP', 'zh-Hant-TW'])).toBe('en');
  });

  it('answers in the default when nothing is reported', () => {
    expect(matchLang([])).toBe(DEFAULT_LANG);
    // navigator.language may be missing or empty
    expect(matchLang([undefined, ''] as string[])).toBe(DEFAULT_LANG);
  });
});
