/**
 * Schema of the content graph (see docs/graph.md, section 4).
 *
 * Each type declares:
 * - folder: folder in src/content/
 * - required: required fields in the structure file (<id>.md)
 * - requiredText: required fields in each language (<id>.<lang>.md)
 * - links: accepted multi-link fields → target type
 * - single: accepted single-link fields → target type ('*' = any)
 * - enums: accepted values per field
 * - numbers: optional fields that, when present, are a positive number
 */

import { LANGS, REQUIRED_LANGS } from '../i18n/languages.js';
import type { NodeType, TypeDef } from './types.ts';

export { LANGS, REQUIRED_LANGS };

const CONCEPT_LINKS: Record<string, NodeType> = {
  techs: 'tech',
  topics: 'topic',
};
const CONTENT_LINKS: Record<string, NodeType> = {
  techs: 'tech',
  topics: 'topic',
  roles: 'role',
};

export const TYPES: Record<NodeType, TypeDef> = {
  tech: {
    folder: 'techs',
    required: ['name'],
    links: CONCEPT_LINKS,
  },
  topic: {
    folder: 'topics',
    requiredText: ['name'],
    links: CONCEPT_LINKS,
  },
  role: {
    folder: 'roles',
    requiredText: ['name'],
    links: CONCEPT_LINKS,
  },
  category: {
    folder: 'categories',
    requiredText: ['name'],
  },
  group: {
    folder: 'groups',
    requiredText: ['name'],
  },
  project: {
    folder: 'projects',
    required: ['category', 'date'],
    requiredText: ['title', 'summary'],
    links: CONTENT_LINKS,
    single: { category: 'category' },
  },
  certification: {
    folder: 'certifications',
    required: ['issuer', 'date'],
    requiredText: ['name'],
    links: CONTENT_LINKS,
    numbers: ['hours'],
  },
  research: {
    folder: 'researches',
    required: ['date'],
    requiredText: ['title'],
    links: CONTENT_LINKS,
  },
  timeline: {
    folder: 'timeline',
    required: ['date', 'kind'],
    requiredText: ['title'],
    links: CONTENT_LINKS,
    single: { link: '*' },
    enums: { kind: ['education', 'work', 'research', 'project'] },
  },
  photo: {
    folder: 'gallery',
    required: ['date'],
    requiredText: ['title'],
    links: CONTENT_LINKS,
    single: { link: '*' },
    // Shape of the photo; no screen reads it today: the overview mosaic goes by position
    // and the gallery page uses the chosen size
    enums: { format: ['portrait', 'landscape', 'square'] },
  },
  collection: {
    folder: 'collections',
    required: ['items'],
  },
};

// Source of a node's content (`source` field, optional in any type).
// placeholder: provisional text, not reviewed yet.
export const SOURCES: string[] = ['placeholder'];

export const TYPE_BY_FOLDER: Record<string, NodeType> = Object.fromEntries(
  Object.entries(TYPES).map(([type, def]) => [def.folder, type as NodeType]),
);

// Every field that carries links in any type. Used to flag links in types
// that do not accept them.
export const LINK_FIELDS: string[] = [
  'techs',
  'topics',
  'roles',
  'category',
  'link',
  'items',
];
