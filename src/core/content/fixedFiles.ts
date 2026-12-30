/**
 * Vault files served at a fixed address, without the build hash. They are linked
 * from outside the site (the CV, LinkedIn), and a new version of the file must keep
 * the link. Every other file in a node folder gets a hashed name, like any Vite asset.
 */
import type { NodeType } from './types.ts';

const FIXED: Partial<Record<NodeType, Record<string, (id: string) => string>>> =
  {
    certification: { 'certificate.pdf': (id) => `certificates/${id}.pdf` },
  };

/** Path in dist/ (and on the site, from the root) of a node file, or null. */
export function fixedPath(
  type: NodeType,
  id: string,
  file: string,
): string | null {
  return FIXED[type]?.[file]?.(id) ?? null;
}
