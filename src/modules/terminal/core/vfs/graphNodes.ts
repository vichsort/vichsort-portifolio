import { content } from '../../../../core/content/index.ts';
import { TYPES } from '../../../../core/content/schema.ts';
import { translator } from './connectors.ts';
import type { NodesByType } from '../../../../core/content/queries.ts';
import type { NodeType } from '../../../../core/content/types.ts';

// [type label, node names]
type LinkRow = [string, string[]];

// Node types that get their own folder in the VFS, with one <id>.md per node
export const GRAPH_DIR_TYPES: NodeType[] = [
  'tech',
  'topic',
  'role',
  'timeline',
];

/**
 * VFS path where the node shows up, or null if it has no file.
 */
export function nodePath(id: string): string | null {
  const node = content.node(id);
  if (!node) return null;
  if (GRAPH_DIR_TYPES.includes(node.type))
    return `/${TYPES[node.type].folder}/${id}.md`;
  if (node.type === 'project') return `/projects/${id}/README.md`;
  if (node.type === 'certification') return '/certifications/list.txt';
  if (node.type === 'research') return '/researches/list.txt';
  return null;
}

/**
 * Links of the node in both directions, as [type label, names] in the schema's type order.
 */
function linkGroups(
  id: string,
  locale: string,
): { outgoing: LinkRow[]; incoming: LinkRow[] } {
  const t = translator(locale);
  const toRows = (grouped: NodesByType): LinkRow[] =>
    (Object.keys(TYPES) as NodeType[]).flatMap((type) => {
      const nodes = grouped[type];
      return nodes?.length
        ? [
            [
              t(`terminal.output.links.types.${type}`),
              nodes.map((n) => content.label(n.id, locale)),
            ] as LinkRow,
          ]
        : [];
    });

  return {
    outgoing: toRows(content.outlinks(id, { lang: locale })),
    incoming: toRows(content.backlinks(id, { lang: locale })),
  };
}

/**
 * Markdown file of a graph node: name, summary, body and links.
 */
export function getNodeMarkdown(id: string, locale = 'pt'): string {
  const t = translator(locale);
  const node = content.node(id);
  const text = content.text(id, locale);
  const fallback = content.fallback(id, locale);
  const lead = text.definition || text.description || text.summary;
  const meta = [
    [node?.data.date].flat().filter(Boolean).join(' /// '),
    text.organization,
  ]
    .filter(Boolean)
    .join(', ');
  const { outgoing, incoming } = linkGroups(id, locale);

  const section = (title: string, rows: LinkRow[]) =>
    [
      `## ${title}`,
      ...(rows.length
        ? rows.map(([type, names]) => `- **${type}**: ${names.join(', ')}`)
        : [`_${t('terminal.output.links.none')}_`]),
    ].join('\n');

  return [
    `# ${content.label(id, locale)}`,
    fallback
      ? `_${t('common.untranslated', { lang: t(`languages.${fallback}`) })}_`
      : '',
    meta,
    lead ? `> ${lead}` : '',
    text.note || '',
    content.plain(id, locale).trim(),
    section(t('terminal.output.links.outgoing'), outgoing),
    section(t('terminal.output.links.incoming'), incoming),
  ]
    .filter(Boolean)
    .join('\n\n');
}

/**
 * Text output of the links command: where the node points and what points to it.
 */
export function getNodeLinksText(id: string, locale = 'pt'): string {
  const t = translator(locale);
  const { outgoing, incoming } = linkGroups(id, locale);
  const path = nodePath(id);
  const width =
    Math.max(0, ...[...outgoing, ...incoming].map(([type]) => type.length)) + 1;

  const block = (arrow: string, title: string, rows: LinkRow[]) => [
    `${arrow} ${title}`,
    ...(rows.length
      ? rows.map(
          ([type, names]) =>
            `    ${`${type}:`.padEnd(width)} ${names.join(', ')}`,
        )
      : [`    ${t('terminal.output.links.none')}`]),
  ];

  return [
    `${content.label(id, locale)}${path ? `  (${path})` : ''}`,
    '',
    ...block('->', t('terminal.output.links.outgoing'), outgoing),
    '',
    ...block('<-', t('terminal.output.links.incoming'), incoming),
  ].join('\n');
}
