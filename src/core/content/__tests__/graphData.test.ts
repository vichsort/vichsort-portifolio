import { describe, expect, it } from 'vitest';
import { buildGraph } from '../graph.ts';
import { createBuildQueries } from '../render.ts';
import { md, vault } from './vault.ts';
import {
  fromMonthIndex,
  graphStats,
  knowledgeGraph,
  monthIndex,
  projectSpans,
  techFamilies,
  techUsage,
  topTechs,
  usageByFamily,
  yearDomain,
} from '../graphData.js';

// Three projects in different periods, a real research that cites alpha and a placeholder one
const q = createBuildQueries(
  buildGraph(
    vault({
      'projects/gamma/gamma.md': md(
        'category: "[[app]]"\ndate: 2023\ntechs:\n  - "[[python]]"',
      ),
      'projects/gamma/gamma.pt.md': md('title: Gama\nsummary: Resumo'),
      'projects/gamma/gamma.en.md': md('title: Gamma\nsummary: Summary'),
      'researches/r1/r1.md': md('date: 2025\ntechs:\n  - "[[python]]"'),
      'researches/r1/r1.pt.md': md('title: Pesquisa', 'Base do [[alpha]].'),
      'researches/r1/r1.en.md': md('title: Research', 'Basis for [[alpha]].'),
      'researches/r2/r2.md': md(
        'source: placeholder\ndate: 2025\ntechs:\n  - "[[vue]]"',
      ),
      'researches/r2/r2.pt.md': md('title: Exemplo'),
      'researches/r2/r2.en.md': md('title: Example'),
    }),
  ),
);

const month = (year: number, m: number) => year * 12 + m - 1;

describe('months', () => {
  it('a bare year counts as January, or December at the end of the period', () => {
    expect(monthIndex('2025-10')).toBe(month(2025, 10));
    expect(monthIndex(2023)).toBe(month(2023, 1));
    expect(monthIndex(2023, true)).toBe(month(2023, 12));
    expect(monthIndex('')).toBeNull();
    expect(fromMonthIndex(month(2025, 12))).toEqual({ year: 2025, month: 12 });
  });
});

describe('projectSpans and techUsage', () => {
  const spans = projectSpans(q);

  it('spans from oldest to newest', () => {
    expect(spans).toEqual([
      {
        id: 'gamma',
        start: month(2023, 1),
        end: month(2023, 12),
        techs: ['python'],
      },
      {
        id: 'beta',
        start: month(2024, 1),
        end: month(2024, 6),
        techs: ['vue'],
      },
      {
        id: 'alpha',
        start: month(2025, 3),
        end: month(2025, 3),
        techs: ['python', 'vue'],
      },
    ]);
  });

  it('usage of each tech: projects, first and last month', () => {
    expect(
      techUsage(q).map(({ id, projects, first, last }) => [
        id,
        projects.map((p) => (p as { id: string }).id),
        first,
        last,
      ]),
    ).toEqual([
      ['python', ['gamma', 'alpha'], month(2023, 1), month(2025, 3)],
      ['vue', ['beta', 'alpha'], month(2024, 1), month(2025, 3)],
    ]);
  });

  it('topTechs: ties broken by first use, keeping the order', () => {
    expect(topTechs(techUsage(q), 1).map((t: { id: string }) => t.id)).toEqual([
      'python',
    ]);
  });

  it('yearDomain rounds to whole years', () => {
    expect(yearDomain(spans)).toEqual({
      start: month(2023, 1),
      end: month(2026, 1),
    });
  });
});

describe('knowledgeGraph and graphStats', () => {
  const graph = knowledgeGraph(q);

  it('projects, real research and the techs they use; research → cited project', () => {
    const edges = graph.edges.map(
      (e: { source: string; target: string }) => `${e.source}→${e.target}`,
    );
    expect(edges.sort()).toEqual([
      'alpha→python',
      'alpha→vue',
      'beta→vue',
      'gamma→python',
      'r1→alpha',
      'r1→python',
    ]);
  });

  it('degree of each node; the placeholder research stays out', () => {
    const degrees = Object.fromEntries(
      graph.nodes.map((n: { id: string; degree: number }) => [n.id, n.degree]),
    );
    expect(degrees).toEqual({
      alpha: 3,
      beta: 1,
      gamma: 1,
      r1: 2,
      python: 3,
      vue: 2,
    });
  });

  it('header counts', () => {
    expect(graphStats(q, graph)).toEqual({
      projects: 3,
      techs: 2,
      researches: 1,
      links: 6,
    });
  });
});

describe('techFamilies and usageByFamily', () => {
  const tech = (id: string, ...parents: string[]) => ({
    [`techs/${id}/${id}.md`]: md(
      `name: ${id}` +
        (parents.length
          ? `\ntechs:\n${parents.map((p) => `  - "[[${p}]]"`).join('\n')}`
          : ''),
    ),
  });
  const project = (id: string, date: string, techs: string[]) => ({
    [`projects/${id}/${id}.md`]: md(
      `category: "[[app]]"\ndate: ${date}\ntechs:\n${techs.map((t) => `  - "[[${t}]]"`).join('\n')}`,
    ),
    [`projects/${id}/${id}.pt.md`]: md(`title: ${id}\nsummary: Resumo`),
    [`projects/${id}/${id}.en.md`]: md(`title: ${id}\nsummary: Summary`),
  });

  // javascript ← typescript ← angular (and vue, from the sample vault);
  // python ← flask; celery under python and redis (the first wins);
  // redis and sqlite alone; a and b point to each other
  const families = createBuildQueries(
    buildGraph(
      vault({
        ...tech('typescript', 'javascript'),
        ...tech('angular', 'typescript'),
        ...tech('flask', 'python'),
        ...tech('redis'),
        ...tech('celery', 'python', 'redis'),
        ...tech('sqlite'),
        ...tech('a', 'b'),
        ...tech('b', 'a'),
        ...project('gamma', '2023', ['sqlite', 'flask']),
        ...project('delta', '2024-03', ['angular', 'redis']),
      }),
    ),
  );
  const roots = techFamilies(families);

  it('the root at the top of the chain, the first parent winning', () => {
    expect(roots.get('angular')).toBe('javascript');
    expect(roots.get('typescript')).toBe('javascript');
    expect(roots.get('vue')).toBe('javascript');
    expect(roots.get('javascript')).toBe('javascript');
    expect(roots.get('flask')).toBe('python');
    expect(roots.get('celery')).toBe('python');
  });

  it('a family of one is no family', () => {
    expect(roots.get('sqlite')).toBeNull();
    expect(roots.get('redis')).toBeNull();
  });

  it('a cycle is one family, rooted at its lowest id', () => {
    expect(roots.get('a')).toBe('a');
    expect(roots.get('b')).toBe('a');
  });

  it('adoption rows grouped by family, in order of first use, loose techs last', () => {
    const groups = usageByFamily(techUsage(families), roots).map(
      ({ family, techs }) => [family, techs.map((t) => t.id)],
    );
    expect(groups).toEqual([
      ['python', ['flask', 'python']],
      ['javascript', ['vue', 'angular']],
      [null, ['sqlite', 'redis']],
    ]);
  });
});
