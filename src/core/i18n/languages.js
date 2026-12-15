/**
 * The site's languages, in one place for the interface i18n, the content graph
 * and the vault script (hence plain JavaScript, no Vite or Vue).
 */

export const LANGUAGES = [
  { code: 'pt', label: 'Português' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'it', label: 'Italiano' },
];

export const LANGS = LANGUAGES.map((l) => l.code);

export const DEFAULT_LANG = 'pt';

// All content must exist in these; other languages are optional
export const REQUIRED_LANGS = ['pt', 'en'];

export const isLang = (value) => LANGS.includes(value);

/**
 * The site language for a visitor's languages (navigator.languages), most wanted first:
 * the first one the site has, whatever its region (pt-BR, es-419). With none of them on
 * the site, English, as in fallbackChain; with nothing reported, the default.
 *
 * @param {readonly string[]} tags BCP 47 tags
 */
export function matchLang(tags) {
  const asked = tags
    .filter(Boolean)
    .map((tag) => tag.toLowerCase().split('-')[0]);
  if (!asked.length) return DEFAULT_LANG;
  return asked.find(isLang) ?? 'en';
}

/** Lookup order for a text: the requested language, then English, then Portuguese. */
export const fallbackChain = (lang) => [...new Set([lang, 'en', 'pt'])];
