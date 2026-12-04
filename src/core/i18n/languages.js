/**
 * The site's languages, in one place for the interface i18n, the content graph
 * and the vault script (hence plain JavaScript, no Vite or Vue).
 */

export const LANGUAGES = [
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
];

export const LANGS = LANGUAGES.map((l) => l.code);

export const DEFAULT_LANG = 'pt';

// All content must exist in these; other languages are optional
export const REQUIRED_LANGS = ['pt', 'en'];

export const isLang = (value) => LANGS.includes(value);

/** Language with optional content (es, it): part of the site shows in English (notice in App.vue). */
export const isPartialLang = (value) =>
  isLang(value) && !REQUIRED_LANGS.includes(value);

/** Lookup order for a text: the requested language, then English, then Portuguese. */
export const fallbackChain = (lang) => [...new Set([lang, 'en', 'pt'])];
