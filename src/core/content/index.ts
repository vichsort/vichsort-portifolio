import structure, { assets } from 'virtual:content/structure';
import * as loaders from 'virtual:content/loaders';
import { hydrateGraph, resolveAssets } from './structure.ts';
import { createQueries, type TextSource } from './queries.ts';
import type { NodeText } from './types.ts';

/**
 * The content graph on the site (a13). The vault is read at build time (scripts/contentPlugin.mjs):
 * what arrives here is the structure, in the main bundle, and the texts of each language,
 * loaded only when used.
 *
 * - texts (titles, summaries, captions): loadLanguage, before the first screen and on each
 *   language change (core/i18n);
 * - bodies, with requireBodies: 'html' for the detail pages (project, photo) and
 *   'plain' for the terminal. After the first request, a language change also loads
 *   the bodies of that kind in the new language.
 *
 * Queries are synchronous: asking for a text before it arrives returns empty.
 */

export type BodyKind = 'html' | 'plain';

interface LangTexts {
  text: Record<string, Partial<NodeText>>;
  /** Text language of each node (the one asked for or one from the fallback chain). */
  used: Record<string, string>;
}

export const graph = hydrateGraph(structure, assets);

const texts: Record<string, LangTexts> = {};
const bodies: Record<BodyKind, Record<string, Record<string, string>>> = {
  html: {},
  plain: {},
};
const wanted = new Set<BodyKind>();
const pending = new Map<string, Promise<void>>();

// One fetch per module, even with concurrent requests
function once(key: string, fetch: () => Promise<void>): Promise<void> {
  let promise = pending.get(key);
  if (!promise) {
    promise = fetch().catch((err) => {
      pending.delete(key);
      throw err;
    });
    pending.set(key, promise);
  }
  return promise;
}

const loadTexts = (lang: string) =>
  once(`texts/${lang}`, async () => {
    texts[lang] = (await loaders.texts[lang]()).default;
  });

const loadBodies = (kind: BodyKind, lang: string) =>
  once(`${kind}/${lang}`, async () => {
    const loaded = (await loaders[kind][lang]()).default;
    // The HTML points to the node folder images through the build mark
    bodies[kind][lang] = Object.fromEntries(
      Object.entries(loaded).map(([id, body]) => [
        id,
        resolveAssets(body, assets),
      ]),
    );
  });

/** Texts of the language, plus the bodies some page has already asked for. */
export async function loadLanguage(lang: string): Promise<void> {
  await Promise.all([
    loadTexts(lang),
    ...[...wanted].map((kind) => loadBodies(kind, lang)),
  ]);
}

/** Bodies of the language, for the pages that show the full text. */
export function requireBodies(kind: BodyKind, lang: string): Promise<void> {
  wanted.add(kind);
  return loadBodies(kind, lang);
}

const source: TextSource = {
  textLang: (id, lang) => texts[lang]?.used[id] ?? null,
  text: (id, lang) => texts[lang]?.text[id] ?? {},
  html: (id, lang) => bodies.html[lang]?.[id] ?? '',
  plain: (id, lang) => bodies.plain[lang]?.[id] ?? '',
};

export const content = createQueries(graph, source);
