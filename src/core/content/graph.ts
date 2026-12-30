import frontMatter from 'front-matter';
import { LANGS, TYPES, TYPE_BY_FOLDER, LINK_FIELDS } from './schema.ts';
import { parseLink, parseLinkList, extractBodyLinks } from './links.ts';
import { backlinksOf, edgesOf } from './structure.ts';
import type {
  CollectionGroup,
  ContentGraph,
  ContentNode,
  Issue,
  NodeText,
  NodeType,
  Report,
} from './types.ts';

interface ParsedFile {
  attributes: Record<string, unknown>;
  body: string;
}

interface FolderEntry {
  type: NodeType;
  id: string;
  structure: ParsedFile | null;
  texts: Record<string, ParsedFile>;
}

type Link = (
  node: ContentNode,
  field: string,
  target: string,
  expectedType: NodeType | '*' | undefined,
  lang?: string | null,
) => string | null;

/**
 * Builds the content graph from the vault files.
 *
 * Does not depend on Vite: it takes the files already read from disk by
 * scripts/vault.mjs, which the Vite plugin and the scripts share.
 *
 * @param files Markdown, with a path relative to src/content (e.g. 'techs/python/python.md').
 * @param assets Other files in the node folders (icons, covers, images).
 */
export function buildGraph(
  files: Array<{ path: string; raw: string }>,
  assets: Array<{ path: string; url: string }> = [],
): ContentGraph {
  const issues: Issue[] = [];
  const report: Report = (level, code, where, message) =>
    issues.push({ level, code, where, message });

  const nodes = new Map<string, ContentNode>();
  const folders = new Map<string, FolderEntry>(); // 'techs/python' → { type, id, structure, texts }

  // 1. Groups the files by node folder
  for (const { path, raw } of files) {
    const parts = path.split('/');
    if (parts.length === 1) continue; // index.md and other notes at the vault root
    if (parts[0].startsWith('_')) continue; // support folders, like _templates

    if (parts.length !== 3) {
      report(
        'error',
        'bad-path',
        path,
        'files must be in <type>/<id>/<file>.md',
      );
      continue;
    }

    const [folder, id, file] = parts;
    const type = TYPE_BY_FOLDER[folder];
    if (!type) {
      report('error', 'unknown-type', path, `unknown type folder: ${folder}/`);
      continue;
    }

    const key = `${folder}/${id}`;
    let entry = folders.get(key);
    if (!entry) {
      entry = { type, id, structure: null, texts: {} };
      folders.set(key, entry);
    }

    const parsed = parseFrontMatter(raw, path, report);
    if (!parsed) continue;

    if (file === `${id}.md`) {
      entry.structure = parsed;
      continue;
    }

    const lang = LANGS.find((l) => file === `${id}.${l}.md`);
    if (lang) {
      entry.texts[lang] = parsed;
    } else {
      report(
        'warning',
        'stray-file',
        path,
        `ignored file: expected ${id}.md or ${id}.<lang>.md`,
      );
    }
  }

  // 2. Creates the nodes
  for (const [key, entry] of folders) {
    if (!entry.structure) {
      report(
        'error',
        'missing-structure',
        key,
        `missing structure file ${key}/${entry.id}.md`,
      );
      continue;
    }

    const existing = nodes.get(entry.id);
    if (existing) {
      report(
        'error',
        'duplicate-id',
        key,
        `id "${entry.id}" already used in ${existing.path}`,
      );
      continue;
    }

    const { aliases, ...data } = entry.structure.attributes;
    const texts: Record<string, NodeText> = {};
    for (const [lang, { attributes, body }] of Object.entries(entry.texts)) {
      texts[lang] = { ...attributes, body };
    }

    nodes.set(entry.id, {
      id: entry.id,
      type: entry.type,
      path: key,
      data,
      aliases: parseAliases(aliases),
      texts,
      assets: {},
      links: {}, // field → [resolved ids]
      bodyLinks: {}, // language → [resolved ids]
      groups: null, // collections only
    });
  }

  // 3. Attaches the extra files to the nodes
  for (const { path, url } of assets) {
    const parts = path.split('/');
    if (parts.length !== 3) continue;
    const node = nodes.get(parts[1]);
    if (node && node.path === `${parts[0]}/${parts[1]}`)
      node.assets[parts[2]] = url;
  }

  // 4. Resolves the links
  const lookup = new Map<string, string>();
  for (const node of nodes.values()) {
    lookup.set(node.id.toLowerCase(), node.id);
  }
  for (const node of nodes.values()) {
    for (const alias of node.aliases) {
      const k = alias.toLowerCase();
      const taken = lookup.get(k);
      if (taken && taken !== node.id) {
        report(
          'error',
          'duplicate-alias',
          node.path,
          `alias "${alias}" already resolves to "${taken}"`,
        );
        continue;
      }
      lookup.set(k, node.id);
    }
  }

  const resolve = (target: unknown): string | null =>
    lookup.get(String(target).toLowerCase()) || null;

  const link: Link = (node, field, target, expectedType, lang = null) => {
    const id = resolve(target);
    if (!id) {
      report(
        'error',
        'broken-link',
        where(node, lang),
        `[[${target}]] (${field}) does not exist`,
      );
      return null;
    }
    const targetType = nodes.get(id)!.type;
    if (expectedType && expectedType !== '*' && targetType !== expectedType) {
      report(
        'error',
        'wrong-link-type',
        where(node, lang),
        `[[${target}]] in "${field}" is ${targetType}, expected ${expectedType}`,
      );
      return null;
    }
    return id;
  };

  for (const node of nodes.values()) {
    const def = TYPES[node.type];
    const multi = def.links || {};
    const single = def.single || {};

    for (const field of LINK_FIELDS) {
      if (!(field in node.data)) continue;
      const value = node.data[field];
      delete node.data[field];

      if (field in multi) {
        node.links[field] = unique(
          parseLinkList(value).map((t) => link(node, field, t, multi[field])),
        );
      } else if (field in single) {
        const target = parseLink(value);
        node.links[field] = target
          ? link(node, field, target, single[field])
          : null;
      } else if (field === 'items' && node.type === 'collection') {
        node.groups = resolveItems(node, value, link, report);
      } else {
        report(
          'error',
          'field-not-allowed',
          node.path,
          `type ${node.type} does not accept the link field "${field}"`,
        );
      }
    }

    for (const [lang, text] of Object.entries(node.texts)) {
      node.bodyLinks[lang] = unique(
        extractBodyLinks(text.body).map((t) =>
          link(node, 'body', t, '*', lang),
        ),
      );
    }
  }

  // Edges come from the links already resolved, as on the site (structure.ts): a node cited
  // twice in the same text is a single link
  const edges = edgesOf([...nodes.values()]);
  return { nodes, edges, backlinks: backlinksOf(edges), resolve, issues };
}

function parseFrontMatter(
  raw: string,
  path: string,
  report: Report,
): ParsedFile | null {
  try {
    const { attributes, body } = frontMatter<Record<string, unknown>>(
      raw || '',
    );
    return { attributes: attributes || {}, body: body || '' };
  } catch (e) {
    report(
      'error',
      'bad-yaml',
      path,
      `invalid frontmatter: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

function parseAliases(value: unknown): string[] {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value])
    .map((a) => String(a).trim())
    .filter(Boolean);
}

const isGroupEntry = (
  entry: unknown,
): entry is { group?: unknown; items?: unknown } =>
  Boolean(entry) && typeof entry === 'object' && !Array.isArray(entry);

/**
 * Collections accept a list of links or a list of groups
 * ({ group: "[[id]]", items: [...] }). Always returns groups;
 * a plain list becomes a single group with no node.
 */
function resolveItems(
  node: ContentNode,
  value: unknown,
  link: Link,
  report: Report,
): CollectionGroup[] {
  const list: unknown[] = Array.isArray(value) ? value : [];
  const isGrouped = list.some(isGroupEntry);

  if (!isGrouped) {
    return [
      {
        group: null,
        items: unique(
          parseLinkList(list).map((t) => link(node, 'items', t, '*')),
        ),
      },
    ];
  }

  return list.map((entry, i) => {
    if (!isGroupEntry(entry)) {
      report(
        'error',
        'bad-collection',
        node.path,
        `item ${i + 1}: mix of groups and loose links`,
      );
      return { group: null, items: [] };
    }
    const groupTarget = parseLink(entry.group);
    return {
      group: groupTarget ? link(node, 'group', groupTarget, 'group') : null,
      items: unique(
        parseLinkList(entry.items).map((t) => link(node, 'items', t, '*')),
      ),
    };
  });
}

function where(node: ContentNode, lang: string | null | undefined): string {
  return lang
    ? `${node.path}/${node.id}.${lang}.md`
    : `${node.path}/${node.id}.md`;
}

function unique(ids: Array<string | null>): string[] {
  return [...new Set(ids.filter((id): id is string => Boolean(id)))];
}
