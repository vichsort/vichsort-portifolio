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
    // Escaped characters stay in the alt text
    expect(renderBody('![a \\* b](shot.png)', { assets })).toContain(
      'alt="a * b"',
    );
  });

  it('the embed label becomes the image alt text', () => {
    const assets = { 'shot.png': '/assets/shot-123.png' };
    expect(renderBody('![[shot.png|Painel de vendas]]', { assets })).toContain(
      '<img src="/assets/shot-123.png" alt="Painel de vendas">',
    );
    // A loose bracket in the label would break the Markdown image syntax
    expect(renderBody('![[shot.png|Tela [beta]]', { assets })).toContain(
      'alt="Tela [beta"',
    );
    expect(renderBody('![[shot.png|<b>x</b>]]', { assets })).toContain(
      'alt="&lt;b&gt;x&lt;/b&gt;"',
    );
  });

  it('a number after the pipe is the Obsidian size, not alt text', () => {
    const assets = { 'shot.png': '/assets/shot-123.png' };
    expect(renderBody('![[shot.png|300]]', { assets })).toContain('alt=""');
    expect(renderBody('![[shot.png|300x200]]', { assets })).toContain('alt=""');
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
