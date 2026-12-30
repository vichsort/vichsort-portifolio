/**
 * Vite plugin that hands the vault (src/content) to the site ready to use (a13).
 *
 * YAML and Markdown are read here, at build time; the browser gets neither
 * parser. Modules it serves:
 *
 * - virtual:content/structure      nodes, links and files (goes in the main bundle)
 * - virtual:content/texts/<lang>   text fields of each node, with the language fallback applied
 * - virtual:content/html/<lang>    bodies as HTML (project and photo detail)
 * - virtual:content/plain/<lang>   bodies as plain Markdown, without wikilinks (terminal)
 * - virtual:content/loaders        import() of each, so the site loads only what it uses
 *
 * The texts of a language load before the first screen and on each language change;
 * the bodies, only when a page needs them (core/content/index.ts).
 *
 * Files with a fixed address (core/content/fixedFiles.ts) are not imported: the build
 * writes them under their own name and the dev server serves them from the vault.
 */
import { readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { load, ROOT } from './vault.mjs';
import { validateGraph } from '../src/core/content/validate.ts';
import { createBuildQueries } from '../src/core/content/render.ts';
import { renderMarkdown } from '../src/core/content/markdown.ts';
import { fixedPath } from '../src/core/content/fixedFiles.ts';
import { LANGS } from '../src/core/i18n/languages.js';

const PREFIX = 'virtual:content/';
const KINDS = ['texts', 'html', 'plain'];
const RESOLVED = '\0' + PREFIX;

const MIME = { pdf: 'application/pdf' };

// Mark for a vault file in the built content: its index in the structure's `assets` list
// (core/content/structure.ts, ASSET_MARK)
const ASSET = (i) => `@@asset:${i}@@`;

/**
 * The structure imports the URL (with hash) of every vault file and exports them in a
 * list; the other modules carry only the mark, swapped for the URL when they arrive. This
 * keeps the file imports in the main bundle, not in the first body module Rollup comes
 * across (which made every page load the bodies of a language).
 */
function structureModule(structure, assetPaths) {
  const imports = assetPaths.map(
    (path, i) =>
      `import a${i} from ${JSON.stringify('/src/content/' + path + '?url')}`,
  );
  const list = assetPaths.map((_, i) => `a${i}`).join(', ');
  return `${imports.join('\n')}\nexport const assets = [${list}]\nexport default ${JSON.stringify(structure)}\n`;
}

async function buildContent() {
  const graph = await load();
  const issues = [...graph.issues, ...validateGraph(graph)];
  const queries = createBuildQueries(graph);

  // vault.mjs hands over the files with their path relative to the vault as url
  const assetPaths = [];
  const assetRef = (path) => {
    let i = assetPaths.indexOf(path);
    if (i < 0) i = assetPaths.push(path) - 1;
    return ASSET(i);
  };

  // Fixed address in dist/ → path in the vault, and the reverse for the body links
  const fixed = new Map();
  const fixedUrl = new Map();
  for (const node of graph.nodes.values()) {
    for (const [file, path] of Object.entries(node.assets)) {
      const to = fixedPath(node.type, node.id, file);
      if (!to) continue;
      fixed.set(to, path);
      fixedUrl.set(path, `/${to}`);
    }
  }
  const fileRef = (path) => fixedUrl.get(path) ?? assetRef(path);

  const nodes = [...graph.nodes.values()].map(
    ({ texts: _texts, assets, ...node }) => ({
      ...node,
      assets: Object.fromEntries(
        Object.entries(assets).map(([file, path]) => [file, fileRef(path)]),
      ),
    }),
  );

  // The body HTML points to the node folder images by their path in the vault
  const vaultFiles = new Set(
    [...graph.nodes.values()].flatMap((n) => Object.values(n.assets)),
  );
  const withAssets = (html) =>
    html.replace(/(src|href)="([^"]+)"/g, (match, attr, url) => {
      const path = decodeURI(url);
      return vaultFiles.has(path) ? `${attr}="${fileRef(path)}"` : match;
    });

  const texts = {};
  const html = {};
  const plain = {};
  for (const lang of LANGS) {
    const text = {};
    const used = {};
    html[lang] = {};
    plain[lang] = {};
    for (const node of graph.nodes.values()) {
      const from = queries.textLang(node.id, lang);
      if (!from) continue;
      used[node.id] = from;
      text[node.id] = queries.text(node.id, lang);
      // The project card summary also goes through Markdown (typographic quotes and apostrophes)
      if (node.type === 'project' && text[node.id].summary)
        text[node.id].summaryHtml = renderMarkdown(
          String(text[node.id].summary),
        );
      const rendered = queries.html(node.id, lang);
      if (rendered) {
        html[lang][node.id] = withAssets(rendered);
        plain[lang][node.id] = queries.plain(node.id, lang);
      }
    }
    texts[lang] = { text, used };
  }

  return {
    issues,
    structure: { nodes },
    modules: { texts, html, plain },
    assetPaths,
    fixed,
  };
}

export function contentPlugin() {
  let content = null;
  let server = null;
  const get = () => (content ||= buildContent());

  return {
    name: 'vichsort:content',

    resolveId(id) {
      if (id.startsWith(PREFIX)) return '\0' + id;
    },

    async load(id) {
      if (!id.startsWith(RESOLVED)) return;
      const name = id.slice(RESOLVED.length);

      if (name === 'loaders') {
        const entries = (kind) =>
          LANGS.map(
            (lang) => `  ${lang}: () => import('${PREFIX}${kind}/${lang}')`,
          ).join(',\n');
        return KINDS.map(
          (kind) => `export const ${kind} = {\n${entries(kind)}\n}\n`,
        ).join('');
      }

      const { structure, modules, assetPaths, issues } = await get();
      if (server && name === 'structure') {
        for (const { level, where, message } of issues)
          server.config.logger[level === 'error' ? 'error' : 'warn'](
            `[content] ${where}: ${message}`,
          );
      }
      if (name === 'structure') return structureModule(structure, assetPaths);

      const [kind, lang] = name.split('/');
      if (modules[kind]?.[lang])
        return `export default ${JSON.stringify(modules[kind][lang])}\n`;
    },

    async generateBundle() {
      const { fixed } = await get();
      for (const [fileName, path] of fixed)
        this.emitFile({
          type: 'asset',
          fileName,
          source: await readFile(join(ROOT, path)),
        });
    },

    // In dev, any vault file rebuilds the content and reloads the page
    configureServer(devServer) {
      server = devServer;
      devServer.middlewares.use(async (req, res, next) => {
        const name = decodeURIComponent((req.url || '').split('?')[0]).slice(1);
        const path = (await get()).fixed.get(name);
        if (!path) return next();
        res.setHeader(
          'Content-Type',
          MIME[name.split('.').pop()] || 'application/octet-stream',
        );
        res.end(await readFile(join(ROOT, path)));
      });
      devServer.watcher.add(ROOT);
      const reload = (file) => {
        const path = relative(ROOT, file);
        if (path.startsWith('..')) return;
        content = null;
        const graph = devServer.environments.client.moduleGraph;
        for (const mod of graph.idToModuleMap.values()) {
          if (mod.id?.startsWith(RESOLVED)) graph.invalidateModule(mod);
        }
        devServer.ws.send({ type: 'full-reload' });
      };
      devServer.watcher.on('add', reload);
      devServer.watcher.on('change', reload);
      devServer.watcher.on('unlink', reload);
    },
  };
}
