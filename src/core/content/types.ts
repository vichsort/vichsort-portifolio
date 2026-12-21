/**
 * Types of the content graph (see docs/graph.md).
 *
 * Fields come from YAML frontmatter, so only the known ones get their own
 * type; the rest stay unknown and must be checked before use.
 */

export type NodeType =
  | 'tech'
  | 'topic'
  | 'role'
  | 'category'
  | 'group'
  | 'project'
  | 'certification'
  | 'research'
  | 'timeline'
  | 'photo'
  | 'collection';

/** Date as YYYY or YYYY-MM; YAML may hand over the year as a number. */
export type DateValue = string | number;

/** Structure file (<id>.md) fields that are not links, once the graph has taken the links out. */
export interface NodeData {
  source?: string;
  name?: string;
  date?: DateValue | DateValue[];
  github?: string;
  live?: string;
  featured?: boolean;
  format?: string;
  kind?: string;
  issuer?: string;
  credential_url?: string;
  paper_url?: string;
  authors?: string;
  lucide?: string;
  [field: string]: unknown;
}

/** Text of one language (<id>.<lang>.md): frontmatter + body. */
export interface NodeText {
  body: string;
  name?: string;
  title?: string;
  summary?: string;
  description?: string;
  definition?: string;
  note?: string;
  caption?: string;
  location?: string;
  institution?: string;
  award?: string;
  organization?: string;
  [field: string]: unknown;
}

export interface CollectionGroup {
  group: string | null;
  items: string[];
}

export interface ContentNode {
  id: string;
  type: NodeType;
  /** Node folder, relative to src/content (e.g. 'techs/python'). */
  path: string;
  data: NodeData;
  aliases: string[];
  /** Language → text. Build only: on the site it stays empty, texts load per language (index.ts). */
  texts: Record<string, NodeText>;
  /** Extra files in the folder: name → URL. */
  assets: Record<string, string>;
  /** Link field → resolved ids (list) or id (single link, or null). */
  links: Record<string, string[] | string | null>;
  /** Language → ids cited in the body. */
  bodyLinks: Record<string, string[]>;
  /** Collections only. */
  groups: CollectionGroup[] | null;
}

export interface Edge {
  from: string;
  to: string;
  /** Structure field, or 'body' for citations in the text. */
  field: string;
  /** Body language (citations in the text), or null for structure links. */
  lang: string | null;
}

export type IssueLevel = 'error' | 'warning';

export interface Issue {
  level: IssueLevel;
  code: string;
  where: string;
  message: string;
}

export type Report = (
  level: IssueLevel,
  code: string,
  where: string,
  message: string,
) => void;

/** The graph without the texts: what the site gets in the main bundle. */
export interface GraphStructure {
  nodes: Map<string, ContentNode>;
  edges: Edge[];
  backlinks: Map<string, Edge[]>;
  /** Id of a wikilink target (id or alias, case-insensitive), or null. */
  resolve: (target: unknown) => string | null;
}

export interface ContentGraph extends GraphStructure {
  issues: Issue[];
}

/** A node type in the schema. */
export interface TypeDef {
  folder: string;
  required?: string[];
  requiredText?: string[];
  links?: Record<string, NodeType>;
  single?: Record<string, NodeType | '*'>;
  enums?: Record<string, string[]>;
  /** Fields that, when present, are a positive number. */
  numbers?: string[];
}
