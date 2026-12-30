import { describe, expect, it } from 'vitest';
import { checkContentIndex, contentIndex } from './catalog.mjs';

const graphOf = (...nodes) => ({
  nodes: new Map(nodes.map((node) => [node.id, node])),
});

const plante = {
  id: 'plante',
  type: 'project',
  data: { featured: true, date: ['2025-03', '2025-11'] },
  texts: { pt: { title: 'PlantE' }, en: { title: 'PlantE (en)' } },
  links: { category: 'app', techs: ['flutter'], topics: ['botany'] },
};
const flutter = {
  id: 'flutter',
  type: 'tech',
  data: { name: 'Flutter' },
  texts: {},
  links: { techs: ['dart'] },
};
const cert = {
  id: 'aws-iam',
  type: 'certification',
  data: { date: '2025-05' },
  texts: { en: { name: 'IAM Deep Dive' } },
  links: {},
};

describe('content-index.json', () => {
  it('keeps ids, titles and relations, nothing else', () => {
    const { nodes } = contentIndex(graphOf(plante, flutter, cert));
    expect(nodes).toEqual([
      {
        id: 'aws-iam',
        type: 'certification',
        title: 'IAM Deep Dive',
        year: 2025,
      },
      {
        id: 'plante',
        type: 'project',
        title: 'PlantE',
        year: 2025,
        category: 'app',
        techs: ['flutter'],
        topics: ['botany'],
        featured: true,
      },
      { id: 'flutter', type: 'tech', title: 'Flutter' },
    ]);
  });

  it('what it writes passes its own check', () => {
    const graph = graphOf(plante, flutter, cert);
    const text = JSON.stringify(contentIndex(graph));
    expect(checkContentIndex(text, graph)).toEqual([]);
  });

  it('a missing node, an unknown one and one without a title', () => {
    const text = JSON.stringify(
      contentIndex(
        graphOf(plante, { ...flutter, data: {} }, { ...cert, id: 'old' }),
      ),
    );
    expect(checkContentIndex(text, graphOf(plante, flutter, cert))).toEqual([
      'flutter has no title',
      'missing aws-iam',
      'unknown old',
    ]);
  });

  it('refuses a file that is not the catalog', () => {
    expect(checkContentIndex('<html>', graphOf())).toEqual(['not valid JSON']);
    expect(checkContentIndex('[]', graphOf())).toEqual([
      'expected version 1 with a nodes list',
    ]);
  });
});
