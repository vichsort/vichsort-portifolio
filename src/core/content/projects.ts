import { content } from './index.ts';
import type { DateValue } from './types.ts';

/** Project in the shape the screens and the terminal use. */
export interface ProjectView {
  id: string;
  title: string;
  /** Text language when the one asked for is missing (the UntranslatedNote badge), or null. */
  fallback: string | null;
  summary: string;
  /** The summary as HTML (rendered as Markdown at build time). */
  summaryHtml: string;
  /** Display name of the category; the id is in categoryId. */
  category: string;
  categoryId: string;
  /** Display names of the techs; the ids are in techIds. */
  techs: string[];
  techIds: string[];
  date: DateValue | DateValue[];
  image: string;
  github: string;
  live: string;
  featured: boolean;
  /** Body as HTML; empty until the bodies of the language arrive (requireBodies). */
  html: string;
}

/**
 * Project in the shape the screens and the terminal use, built from the graph node.
 * Techs and category come as display names; the ids are in techIds/categoryId.
 */
export function projectView(id: string, lang = 'pt'): ProjectView | null {
  const node = content.node(id);
  if (!node || node.type !== 'project') return null;

  const text = content.text(id, lang);
  const techIds = content.linked(id, 'techs');
  const [categoryId = ''] = content.linked(id, 'category');

  return {
    id,
    title: text.title || id,
    fallback: content.fallback(id, lang),
    summary: text.summary || '',
    summaryHtml: String(text.summaryHtml || ''),
    category: categoryId ? content.label(categoryId, lang) : '',
    categoryId,
    techs: techIds.map((t) => content.label(t, lang)),
    techIds,
    date: node.data.date || [],
    // Empty without cover.jpg in the folder: the card draws the logo (s11), the detail page has no cover
    image: content.cover(id),
    github: node.data.github || '',
    live: node.data.live || '',
    featured: node.data.featured === true,
    html: content.html(id, lang),
  };
}

// The ids come from the graph itself, so the project always exists
const view = (lang: string) => (node: { id: string }) =>
  projectView(node.id, lang)!;

/** All projects, in id order. */
export const allProjects = (lang = 'pt'): ProjectView[] =>
  content.ofType('project').map(view(lang));

/** Featured projects (featured: true), newest first. */
export const featuredProjects = (lang = 'pt'): ProjectView[] =>
  content
    .ofType('project', { recent: true })
    .filter((node) => node.data.featured === true)
    .map(view(lang));
