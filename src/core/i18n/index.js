import { createI18n } from 'vue-i18n';
import { LANGS, isLang, matchLang } from './languages.js';
import { loadLanguage } from '../content/index.ts';

function deepMerge(target, source) {
  if (!source) return target;
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key])
    ) {
      if (!target[key] || typeof target[key] !== 'object') {
        target[key] = {};
      }
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

const loadersByLang = Object.fromEntries(LANGS.map((lang) => [lang, []]));

/**
 * Registers dictionaries (file name: <language>.json), downloaded per language: the build
 * joins a language's dictionaries into one file (manualChunks in vite.config.js). The global
 * ones come in here; module ones through main.js, before the first loadLocale: core knows no module.
 *
 * @param {Record<string, () => Promise<object>>} files result of an import.meta.glob
 */
export function addLocaleFiles(files) {
  for (const [path, loader] of Object.entries(files)) {
    const lang = path.split('/').pop().replace('.json', '');
    if (isLang(lang)) loadersByLang[lang].push(loader);
    else if (import.meta.env?.DEV)
      console.warn(`[i18n] unknown language ignored: ${path}`);
  }
}

addLocaleFiles(import.meta.glob('./locales/*.json', { import: 'default' }));

const stored =
  typeof localStorage !== 'undefined'
    ? localStorage.getItem('user-lang')
    : null;

function browserLangs() {
  if (typeof navigator === 'undefined') return [];
  return navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
}

/** The language the site opens in: the visitor's choice or, without one, the browser's. */
export const initialLang = isLang(stored) ? stored : matchLang(browserLangs());

const i18n = createI18n({
  legacy: false,
  locale: initialLang,
  fallbackLocale: ['en', 'pt'],
  globalInjection: true,
  messages: {},
});

const loadedMessages = new Map();

function loadMessages(lang) {
  if (!loadedMessages.has(lang)) {
    const promise = Promise.all(loadersByLang[lang].map((load) => load())).then(
      (dictionaries) => {
        const merged = {};
        for (const dictionary of dictionaries) deepMerge(merged, dictionary);
        i18n.global.setLocaleMessage(lang, merged);
      },
    );
    promise.catch(() => loadedMessages.delete(lang));
    loadedMessages.set(lang, promise);
  }
  return loadedMessages.get(lang);
}

/**
 * Downloads what a language needs to be shown: the interface dictionary and the
 * content texts. Dictionaries are complete in all four languages, so
 * fallbackLocale is only a safety net and English is not downloaded along.
 */
export function loadLocale(lang) {
  return Promise.all([loadMessages(lang), loadLanguage(lang)]);
}

export default i18n;
