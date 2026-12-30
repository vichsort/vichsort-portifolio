import { describe, expect, it } from 'vitest';
import { load } from '../../../../scripts/vault.mjs';
import { validateGraph } from '../validate.ts';
import {
  hydrateGraph,
  resolveAssets,
  type SerializedNode,
} from '../structure.ts';
import { buildGraph } from '../graph.ts';
import { ICONS, vault } from './vault.ts';

/** What the content plugin sends to the site: the nodes without texts, as JSON. */
const serialize = (
  nodes: Iterable<SerializedNode & { texts?: unknown }>,
): SerializedNode[] =>
  JSON.parse(
    JSON.stringify([...nodes].map(({ texts: _texts, ...node }) => node)),
  );

describe('structure on the site (hydrateGraph)', () => {
  it('rebuilds the same edges, in the same order as the build', () => {
    const graph = buildGraph(vault(), ICONS);
    const site = hydrateGraph({ nodes: serialize(graph.nodes.values()) }, []);
    expect(site.edges).toEqual(graph.edges);
    expect(site.resolve('Py')).toBe('python');
  });

  it('swaps the file marks for the build URL', () => {
    expect(resolveAssets('<img src="@@asset:1@@">', ['/a.svg', '/b.jpg'])).toBe(
      '<img src="/b.jpg">',
    );
  });
});

describe('real vault (src/content)', async () => {
  const graph = await load();

  it('has no errors', () => {
    const errors = [...graph.issues, ...validateGraph(graph)].filter(
      (i) => i.level === 'error',
    );
    expect(errors).toEqual([]);
  });

  it('the serialized structure rebuilds the same edges', () => {
    const site = hydrateGraph({ nodes: serialize(graph.nodes.values()) }, []);
    expect(site.edges).toEqual(graph.edges);
  });
});
