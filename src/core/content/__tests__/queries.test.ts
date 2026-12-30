import { describe, expect, it } from 'vitest';
import { buildGraph } from '../graph.ts';
import { createBuildQueries } from '../render.ts';
import { buildNodeMenu } from '../nodeMenu.ts';
import { ICONS, md, vault } from './vault.ts';

// alpha gets a Spanish text without the [[web]] citation; beta becomes the most recent
const graph = buildGraph(
  vault({
    'projects/alpha/alpha.es.md': md(
      'title: Alfa\nsummary: Resumen',
      'Sin enlaces.',
    ),
    'projects/beta/beta.md': md(
      'category: "[[app]]"\ndate: [2026-01, 2026-06]\ntechs:\n  - "[[vue]]"\ntopics:\n  - "[[web]]"',
    ),
  }),
  [...ICONS, { path: 'projects/alpha/cover.jpg', url: '/covers/alpha.jpg' }],
);
const q = createBuildQueries(graph);
const ids = (nodes: Array<{ id: string }> = []) =>
  nodes.map((n) => n.id).sort();

describe('language and fallback', () => {
  it('uses the language asked for, then English, then Portuguese', () => {
    expect(q.textLang('alpha', 'es')).toBe('es');
    expect(q.textLang('beta', 'es')).toBe('en');
    expect(q.textLang('vue', 'pt')).toBeNull();
  });

  it('fallback shows up only when the language was swapped', () => {
    expect(q.fallback('alpha', 'es')).toBeNull();
    expect(q.fallback('beta', 'it')).toBe('en');
    expect(q.fallback('vue', 'pt')).toBeNull();
  });

  it('label: structure name, else name or title in the language, else the id', () => {
    expect(q.label('vue', 'pt')).toBe('Vue');
    expect(q.label('app', 'pt')).toBe('Aplicativo');
    expect(q.label('app', 'it')).toBe('App');
    expect(q.label('alpha', 'en')).toBe('Alpha');
    expect(q.label('nada', 'pt')).toBe('nada');
  });

  it('text leaves out the body', () => {
    expect(q.text('alpha', 'pt')).toEqual({ title: 'Alfa', summary: 'Resumo' });
  });
});

describe('queries', () => {
  it('ofType sorts by id or by the start of the period', () => {
    expect(q.ofType('project').map((n) => n.id)).toEqual(['alpha', 'beta']);
    expect(q.ofType('project', { recent: true }).map((n) => n.id)).toEqual([
      'beta',
      'alpha',
    ]);
  });

  it('linked returns a list even for a single link', () => {
    expect(q.linked('alpha', 'category')).toEqual(['app']);
    expect(q.linked('alpha', 'topics')).toEqual([]);
  });

  it('backlinks leaves collections out unless asked', () => {
    expect(ids(q.backlinks('vue').project)).toEqual(['alpha', 'beta']);
    expect(q.backlinks('vue').collection).toBeUndefined();
    expect(
      ids(q.backlinks('vue', { includeCollections: true }).collection),
    ).toEqual(['stack']);
  });

  it('backlinks and outlinks count the body only from the text that will be shown', () => {
    expect(ids(q.backlinks('web', { lang: 'pt' }).project)).toEqual([
      'alpha',
      'beta',
    ]);
    expect(ids(q.backlinks('web', { lang: 'es' }).project)).toEqual(['beta']);
    expect(ids(q.outlinks('alpha', { lang: 'pt' }).topic)).toEqual(['web']);
    expect(q.outlinks('alpha', { lang: 'es' }).topic).toBeUndefined();
  });

  it('relatedTechs works both ways of the techs field', () => {
    expect(ids(q.relatedTechs('vue'))).toEqual(['javascript']);
    expect(ids(q.relatedTechs('javascript'))).toEqual(['vue']);
  });

  it('related counts the structure links in common', () => {
    expect(
      q.related('alpha').map(({ node, shared }) => [node.id, shared]),
    ).toEqual([['beta', 2]]);
  });

  it('collection resolves the groups in declared order', () => {
    const groups = q
      .collection('stack')
      .map(({ group, items }) => [group?.id, items.map((n) => n.id)]);
    expect(groups).toEqual([
      ['frontend', ['vue', 'javascript']],
      ['frontend', ['python']],
    ]);
  });

  it('node files', () => {
    expect(q.icon('vue')).toBe('/icons/vue.svg');
    expect(q.cover('alpha')).toBe('/covers/alpha.jpg');
    expect(q.cover('beta')).toBe('');
  });
});

describe('bodies', () => {
  it('plain swaps wikilinks for the label or name and drops embeds', () => {
    expect(q.plain('alpha', 'pt').trim()).toBe('Feito para a internet.');
    expect(q.plain('alpha', 'en').trim()).toBe('Built for the Web.');
  });

  it('html: a node without a page becomes the menu trigger, if there is something to show', () => {
    expect(q.html('alpha', 'pt')).toContain('data-node="web"');
  });
});

describe('buildNodeMenu', () => {
  it('groups who points to the node, newest first', () => {
    expect(buildNodeMenu(q, 'vue', { lang: 'pt' })).toEqual([
      {
        type: 'project',
        count: 2,
        items: [
          { id: 'beta', label: 'Beta', meta: '2026', to: '/projects/beta' },
          { id: 'alpha', label: 'Alfa', meta: '2025', to: '/projects/alpha' },
        ],
        more: null,
      },
      {
        type: 'tech',
        count: 1,
        items: [{ id: 'javascript', label: 'JavaScript', meta: '', to: null }],
        more: null,
      },
    ]);
  });

  it('past the limit, leads to the filtered listing', () => {
    const [projects] = buildNodeMenu(q, 'vue', { limit: 1 });
    expect(projects.items.map((i) => i.id)).toEqual(['beta']);
    expect(projects.more).toBe('/projects?ref=vue');
  });

  it('exclude and a missing node', () => {
    expect(
      buildNodeMenu(q, 'vue', {
        exclude: ['beta'],
        types: ['project'],
      })[0].items.map((i) => i.id),
    ).toEqual(['alpha']);
    expect(buildNodeMenu(q, 'nada')).toEqual([]);
  });
});
