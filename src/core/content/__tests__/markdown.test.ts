import { describe, expect, it } from 'vitest';
import { renderBody, renderMarkdown } from '../markdown.ts';

const options = {
  label: (target: string) =>
    ({ vue: 'Vue', web: 'Web', plante: 'PlantE' })[target] ?? target,
  href: (target: string) => (target === 'plante' ? '/projects/plante' : null),
  menu: (target: string) =>
    target === 'web' || target === 'vue' ? target : null,
  source: 'alpha',
};

describe('renderBody', () => {
  it('a node with a page becomes a link, with the node name or the label', () => {
    expect(renderBody('Veja o [[plante]].', options)).toBe(
      '<p>Veja o <a href="/projects/plante">PlantE</a>.</p>\n',
    );
    expect(renderBody('Veja o [[plante|app]].', options)).toContain(
      '<a href="/projects/plante">app</a>',
    );
  });

  it('a node without a page but with a menu becomes the menu trigger', () => {
    expect(renderBody('Feito em [[vue]].', options)).toContain(
      '<button type="button" class="node-ref" data-node="vue" data-from="alpha" aria-haspopup="menu" aria-expanded="false">Vue</button>',
    );
  });

  it('a node with neither page nor menu leaves only the text', () => {
    expect(renderBody('Sobre [[sql|bancos]].', options)).toBe(
      '<p>Sobre bancos.</p>\n',
    );
  });

  it('brackets in the node name do not break the link', () => {
    const label = () => '[beta] PlantE';
    expect(renderBody('[[plante]]', { ...options, label })).toContain(
      '<a href="/projects/plante">[beta] PlantE</a>',
    );
  });

  it('the label is escaped in the menu trigger', () => {
    expect(renderBody('[[web|<b>x</b>]]', options)).toContain(
      '>&lt;b&gt;x&lt;/b&gt;</button>',
    );
  });

  it('embeds and relative images point to the files in the node folder', () => {
    const assets = {
      'shot.png': '/assets/shot-123.png',
      'a b.png': '/assets/ab.png',
    };
    expect(renderBody('![[shot.png]]', { assets })).toContain(
      '<img src="/assets/shot-123.png" alt="">',
    );
    // Name with a space, as Obsidian saves a pasted image
    expect(renderBody('![[a b.png]]', { assets })).toContain(
      'src="/assets/ab.png"',
    );
    expect(renderBody('![tela](shot.png)', { assets })).toContain(
      '<img src="/assets/shot-123.png" alt="tela">',
    );
    expect(renderBody('![x](https://x.dev/i.png)', { assets })).toContain(
      'src="https://x.dev/i.png"',
    );
  });

  it('line breaks and bare links', () => {
    expect(renderBody('a\nb')).toBe('<p>a<br>\nb</p>\n');
    expect(renderBody('https://planteai.org')).toContain(
      '<a href="https://planteai.org">',
    );
  });
});

describe('renderMarkdown', () => {
  it('empty text does not become a paragraph', () => {
    expect(renderMarkdown('')).toBe('');
    expect(renderMarkdown('**oi**')).toBe('<p><strong>oi</strong></p>\n');
  });
});
