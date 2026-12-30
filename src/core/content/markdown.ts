import MarkdownIt from 'markdown-it';
import { replaceBodyLinks } from './links.ts';

const md = new MarkdownIt({
  html: true,
  breaks: true,
  linkify: true,
  typographer: true,
});

// Relative images (![](screenshot.png)) point to the files in the node folder.
// markdown-it encodes the path: "Pasted image.png", as Obsidian saves it, arrives as "Pasted%20image.png"
const defaultImage = md.renderer.rules.image!;
md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const src = token.attrGet('src');
  const url = src
    ? (env?.assets?.[src] ?? env?.assets?.[safeDecode(src)])
    : undefined;
  if (url) token.attrSet('src', url);
  // The alt text skips escaped characters (\[, \*), which markdown-it keeps as text_special
  token.children?.forEach((child) => {
    if (child.type === 'text_special') child.type = 'text';
  });
  return defaultImage(tokens, idx, options, env, self);
};

export interface RenderBodyOptions {
  assets?: Record<string, string>;
  label?: (target: string) => string;
  href?: (target: string) => string | null;
  menu?: (target: string) => string | null;
  source?: string;
}

const safeDecode = (path: string) => {
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
};

// Brackets in the link text would close the [label] too early
const escapeLinkText = (text: string) => text.replace(/[[\]]/g, '\\$&');

// Obsidian reads a number after the pipe (![[shot.png|300]], |300x200) as the image size
const EMBED_SIZE = /^\d+(x\d+)?$/;

// The embed label is the alt text; without one the image stays alt="", read as decorative
const embedImage = (target: string, text: string | undefined) => {
  const alt = text && !EMBED_SIZE.test(text) ? escapeLinkText(text) : '';
  return `![${alt}](<${target}>)`;
};

/**
 * Node menu trigger inside the text (n10). The click is handled by the
 * v-content-links directive (shared/directives/contentLinks.js), which opens NodeMenuHost.
 */
const nodeTrigger = (id: string, text: string, source: string | undefined) => {
  const from = source ? ` data-from="${md.utils.escapeHtml(source)}"` : '';
  return `<button type="button" class="node-ref" data-node="${md.utils.escapeHtml(id)}"${from} aria-haspopup="menu" aria-expanded="false">${md.utils.escapeHtml(text)}</button>`;
};

/**
 * Wikilinks become links to the page of the cited node. If it has no page but
 * has a menu (techs, topics, roles with uses), they become the node menu trigger;
 * otherwise only the label text (or the node name) is left. Embeds (![[file.png]])
 * become Markdown images.
 *
 * Options:
 * - href: path of the target page, or null
 * - menu: node id, if the target (without a page) opens the node menu; or null
 * - source: id of the node that owns the text, which a menu opened from here leaves out
 */
export function renderBody(
  body: string,
  options: RenderBodyOptions = {},
): string {
  const {
    assets = {},
    label = (t: string) => t,
    href = () => null,
    menu = () => null,
    source,
  } = options;
  const markdown = replaceBodyLinks(body, (target, text, embed) => {
    if (embed) return embedImage(target, text);
    const shown = text || label(target);
    const path = href(target);
    if (path) return `[${escapeLinkText(shown)}](<${path}>)`;
    const node = menu(target);
    return node ? nodeTrigger(node, shown, source) : shown;
  });
  return md.render(markdown, { assets });
}

/**
 * Markdown outside a node (summaries, terminal output).
 */
export function renderMarkdown(text: string): string {
  return text ? md.render(text) : '';
}
