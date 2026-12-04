import { content } from '../../../../core/content/index.ts';
import {
  projectView,
  type ProjectView,
} from '../../../../core/content/projects.ts';

// Project fields exposed in the VFS info.json
const INFO_FIELDS: Array<keyof ProjectView> = [
  'title',
  'category',
  'techs',
  'date',
  'image',
  'github',
  'live',
  'summary',
];

export function getProjectSlugs(): string[] {
  return content.ofType('project').map((node) => node.id);
}

/**
 * Project Markdown for the terminal: title, summary and body (wikilinks already
 * replaced by the node name, at build time). The body arrives with requireBodies (useTerminal).
 */
export function loadRawMarkdown(slug: string, locale = 'pt'): string | null {
  const project = projectView(slug, locale);
  if (!project) return null;

  return [
    `# ${project.title}`,
    project.summary ? `> ${project.summary}` : '',
    content.plain(slug, locale).trim(),
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** The project's info.json in the VFS. */
export function getProjectMetadataJson(slug: string, locale = 'pt'): string {
  const project = projectView(slug, locale);
  if (!project) {
    return JSON.stringify(
      { error: `Projeto '${slug}' não encontrado.` },
      null,
      2,
    );
  }

  const info: Record<string, unknown> = { id: slug };
  for (const field of INFO_FIELDS) info[field] = project[field];
  return JSON.stringify(info, null, 2);
}
