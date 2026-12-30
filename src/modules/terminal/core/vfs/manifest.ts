import {
  VfsNodeType,
  VfsMimeType,
  type VfsDir,
  type VfsFile,
  type VfsMime,
  type VfsNode,
} from './types.ts';
import type { NodeType } from '../../../../core/content/types.ts';
import {
  getAboutProfile,
  getAboutStack,
  getAboutTimeline,
  getCertificationsList,
  getResearchesList,
  getContact,
} from './connectors.ts';
import {
  getProjectSlugs,
  loadRawMarkdown,
  getProjectMetadataJson,
} from './projectsLoader.ts';
import { GRAPH_DIR_TYPES, getNodeMarkdown } from './graphNodes.ts';
import { content } from '../../../../core/content/index.ts';
import { TYPES } from '../../../../core/content/schema.ts';
// Resume off for now (ADR 0014)
// import { hasResume } from '../resume.ts';

// File with content built in the requested language: getContent(locale) => string
type GetContent = (locale: string) => string;

const file = (mime: VfsMime, getContent: GetContent): VfsFile => ({
  type: VfsNodeType.FILE,
  mime,
  getContent,
});
const text = (getContent: GetContent) =>
  file(VfsMimeType.TEXT_PLAIN, getContent);
const markdown = (getContent: GetContent) =>
  file(VfsMimeType.TEXT_MARKDOWN, getContent);
const dir = (children: Record<string, VfsNode>): VfsDir => ({
  type: VfsNodeType.DIR,
  children,
});

/**
 * Folder of a graph node type (techs/, topics/...): one <id>.md per node, with text and links.
 */
const graphDir = (type: NodeType) =>
  dir(
    Object.fromEntries(
      content
        .ofType(type)
        .map(({ id }) => [
          `${id}.md`,
          markdown((locale) => getNodeMarkdown(id, locale)),
        ]),
    ),
  );

/**
 * Folder of a project in the VFS: README.md (article) and info.json (metadata).
 */
const projectDir = (slug: string) =>
  dir({
    'README.md': markdown((locale) => loadRawMarkdown(slug, locale) || ''),
    'info.json': file(VfsMimeType.APPLICATION_JSON, (locale) =>
      getProjectMetadataJson(slug, locale),
    ),
  });

/** The VFS tree, from the root. Each file's content is only built when read. */
export function createVfsManifest(): VfsDir {
  return dir({
    about: dir({
      'profile.txt': text(getAboutProfile),
      'stack.txt': text(getAboutStack),
      'timeline.txt': text(getAboutTimeline),
    }),
    projects: dir(
      Object.fromEntries(
        getProjectSlugs().map((slug) => [slug, projectDir(slug)]),
      ),
    ),
    certifications: dir({ 'list.txt': text(getCertificationsList) }),
    researches: dir({ 'list.txt': text(getResearchesList) }),
    ...Object.fromEntries(
      GRAPH_DIR_TYPES.map((type) => [TYPES[type].folder, graphDir(type)]),
    ),
    'contact.txt': text(getContact),
    // Resume off for now (ADR 0014)
    // No content: cat says it is binary and points to the resume command. Only listed with some PDF
    // ...(hasResume && {
    //   'resume.pdf': {
    //     type: VfsNodeType.FILE,
    //     mime: VfsMimeType.APPLICATION_PDF,
    //   },
    // }),
  });
}
