import { MAX_PATH } from './contract.ts';
import { cleanText } from './text.ts';

/** A click worth an event, told by the address of the link alone: no component takes part. */
export interface LinkClick {
  name: string;
  /** Only when the address names it; otherwise it is the node of the page. */
  node?: string;
  target?: string;
}

// Fixed address of the certificates (core/content/fixedFiles.ts)
const CERTIFICATE = /^\/certificates\/([^/]+)\.pdf$/;

const isHost = (host: string, domain: string) =>
  host === domain || host.endsWith(`.${domain}`);

/**
 * Event of a link, or null for the ones that record nothing: pages of the site (the router
 * records those), tel: and the like.
 * @param href absolute address (the `href` property of the element)
 * @param site origin of the site
 */
export function classifyLink(href: string, site: string): LinkClick | null {
  if (!URL.canParse(href)) return null;
  const { protocol, origin, host, pathname } = new URL(href);

  // Never with the address
  if (protocol === 'mailto:') return { name: 'email_click' };
  if (protocol !== 'https:' && protocol !== 'http:') return null;

  if (origin === site) {
    const certificate = pathname.match(CERTIFICATE)?.[1];
    return certificate ? { name: 'certificate_open', node: certificate } : null;
  }

  // Host and path: a query may carry anything
  const target = cleanText(`${host}${pathname}`.replace(/\/$/, ''), MAX_PATH);
  if (isHost(host, 'github.com')) return { name: 'github_click', target };
  if (isHost(host, 'linkedin.com')) return { name: 'linkedin_click', target };
  return { name: 'external_link_click', target };
}
