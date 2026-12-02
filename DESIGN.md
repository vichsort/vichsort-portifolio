# Design System & Visual Guidelines /// vichsort-portifolio

Este documento consolida os princípios visuais, o sistema de tokens, as camadas de superfícies e os padrões de componentes do projeto.

---

## 1. Filosofia Visual & Identidade de Marca

* **Assinatura Visual**: Estilo *Cyber-Minimalista / Retrô-Futurista* focado em alta densidade de informação, performance e nitidez tipográfica.
* **Cores de Marca (Preservadas)**:
  - **Primária**: Azul Royal Intenso (`#3a31d8` no tema escuro / `#2f27ce` no tema claro).
  - **Acento**: Roxo Neon Vibrante (`#5d1de7` no tema escuro / `#5818e2` no tema claro).
* **Camadas de Superfície (Layered Surfaces)**:
  - Em vez de fundos pretos chapados (`#000000`), o tema escuro utiliza o tom ultra-escuro e sutilmente pigmentado `#080711` (*Canvas*), sobreposto por `#110f22` (*Surface 1*) e `#191632` (*Surface 2*).
  - Isso garante **profundidade tridimensional**, alto contraste sem agressão ocular e valorização dos elementos interativos.

---

## 2. Paleta de Tokens (CSS Custom Properties)

### Cores & Superfícies

| Token CSS | Dark Theme | Light Theme | Finalidade |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#080711` | `#f8f9fe` | Fundo principal da aplicação |
| `--bg-surface-1` | `#110f22` | `#ffffff` | Fundo dos cards primários e seções |
| `--bg-surface-2` | `#191632` | `#f0f2fa` | Superfícies internas de hover, inputs e tags |
| `--bg-glass` | `rgba(17, 15, 34, 0.7)` | `rgba(255, 255, 255, 0.8)` | Painéis com desfoque (`.glass-panel`) |
| `--bg-surface-elevated` | `rgba(17, 15, 34, 0.85)` | `rgba(255, 255, 255, 0.9)` | Navbar flutuante, modais e gavetas |
| `--primary` | `#3a31d8` | `#2f27ce` | Cor primária para botões, destaques e foco |
| `--primary-subtle` | `rgba(58, 49, 216, 0.15)` | `rgba(47, 39, 206, 0.08)` | Fundo de tags, pills e seleções suaves |
| `--primary-hover` | `#4f46e5` | `#261fa8` | Botão primário no hover |
| `--primary-border` | `rgba(94, 86, 240, 0.35)` | `rgba(47, 39, 206, 0.2)` | Borda de badges e de cards no hover |
| `--primary-glow` | `rgba(58, 49, 216, 0.4)` | `rgba(47, 39, 206, 0.25)` | Brilho do item ativo e de destaques |
| `--accent` | `#5d1de7` | `#5818e2` | Cor de acento para interações secundárias |
| `--accent-hover` / `--accent-glow` | `#7433ff` / `rgba(93, 29, 231, 0.35)` | `#4812be` / `rgba(88, 24, 226, 0.2)` | Acento no hover e brilho do acento |
| `--accent-subtle` | `rgba(93, 29, 231, 0.15)` | `rgba(88, 24, 226, 0.08)` | Fundo de badges de acento |
| `--text-primary` | `#f8fafc` | `#0f172a` | Texto de alta ênfase (títulos e conteúdo principal) |
| `--text-secondary` | `rgba(248, 250, 252, 0.75)` | `#475569` | Texto de ênfase média (descrições e legendas) |
| `--text-muted` | `rgba(248, 250, 252, 0.45)` | `#94a3b8` | Texto de baixa ênfase (datas e rodapés) |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | `rgba(15, 23, 42, 0.08)` | Bordas delicadas de cards e divisores |
| `--border-medium` | `rgba(255, 255, 255, 0.15)` | `rgba(15, 23, 42, 0.15)` | Bordas de botões e inputs |
| `--border-accent` | `rgba(93, 29, 231, 0.4)` | `rgba(88, 24, 226, 0.3)` | Destaques de borda no hover |
| `--text-on-primary` | `#ffffff` | `#ffffff` | Texto sobre fundos em `--primary` (botões e pills ativos) |
| `--logo-purple` / `--logo-blue` | `#5d1de7` / `#3a31d8` | iguais | Quadrados do logo NEAT na tela de carregamento (os mesmos do `index.html`) |
| `--mac-close` / `--mac-minimize` / `--mac-maximize` | `#ff5f56` / `#ffbd2e` / `#27c93f` | iguais | Botões da janela (`MacWindowFrame`), nas cores do macOS; o brilho é a mesma cor a 40% (`color-mix`) |
| `--on-photo-text` / `--on-photo-text-secondary` / `--on-photo-text-muted` | `#ffffff` / `rgba(248, 250, 252, 0.8)` / `rgba(248, 250, 252, 0.6)` | iguais | Texto sobre foto (cards da galeria do Sobre): a foto não muda com o tema |
| `--on-photo-scrim` / `--on-photo-pill` | degradê de `rgba(8, 7, 17, 0.95)` a `0.1` / `rgba(8, 7, 17, 0.7)` | iguais | Degradê que garante a leitura sobre a foto / fundo da data sobre a foto |
| `--backdrop` | `rgba(0, 0, 0, 0.65)` | igual | Escurece a página atrás de um painel aberto (ajustes, menu do celular, janela em tela cheia) |
| `--danger` | `#f87171` | `#dc2626` | Erros e estados destrutivos |
| `--neon-cyan` | `#00e5ff` | `#0086a3` | Neon: campos ASCII, prompt e links do terminal |
| `--neon-magenta` | `#c51bff` | `#8a12d6` | Neon: campos ASCII, diretório do prompt e ênfases do terminal |
| `--neon-pink` / `--neon-yellow` / `--neon-orange` | `#ff2e97` / `#ffd23f` / `#ff7a1a` | `#d1006b` / `#b97700` / `#d9480f` | Neon: campos ASCII; `--neon-pink` também no código inline do terminal |
| `--viz-accent` | `#7a72f0` | `#2f27ce` | Gráficos: marca de tom único (adoção, matriz). No escuro é mais claro que o `--primary`, que fica abaixo de 3:1 na superfície |
| `--viz-project` / `--viz-tech` / `--viz-research` | `#3987e5` / `#d95926` / `#199e70` | `#2a78d6` / `#eb6834` / `#1baf7a` | Gráficos: paleta categórica dos tipos de nó, validada para todos os pares nos dois temas. Sempre com forma ou rótulo junto (o verde do claro fica abaixo de 3:1) |

**Cor só existe em `tokens.css`, sem exceção.** Toda cor vem de um token, inclusive no terminal, que segue o tema do site. Os neons têm valores próprios no tema claro, escurecidos para manter contraste. O que não muda com o tema (botões do macOS, texto e degradê sobre foto, preto translúcido de overlays e sombras) também é token, no bloco do `:root` que vale para os dois. Uma variação de um token (a mesma cor mais transparente) se faz com `color-mix(in srgb, var(--token) 40%, transparent)`, sem escrever a cor de novo.

---

## 3. Sistema Tipográfico

* **Fonte de Títulos**: `Arcade Gamer` (monospace display).
* **Fonte de Leitura**: `Montserrat` (100–900 com variação itálica).
* **Fonte mono**: `--font-mono` (pilha do sistema), no terminal e em código.
* **Base Web**: `100%` do tamanho do navegador (`1rem = 16px` no padrão). Nada de `px` na raiz: quem aumentou a fonte no navegador continua com ela, e o ajuste das configurações soma 12,5% por nível (de −1 a +3, ou seja, 14px a 22px sobre a base padrão).
* **Tudo em `rem`**: fontes, espaçamentos e alturas que contêm texto acompanham o ajuste. `px` só em ícones, bordas, decoração e larguras máximas de layout.

### Escala de Tamanhos

| Token | Tamanho em Rem | Equivalente em Pixels | Utilização Recomendada |
| :--- | :--- | :--- | :--- |
| `--text-2xs` | `0.6875rem` | `11px` | Título dos grupos no menu de contexto |
| `--text-xs` | `0.75rem` | `12px` | Badges, tags, metadados compactos e banner ASCII do terminal |
| `--text-menu` | `0.8125rem` | `13px` | Itens de menu e abas da navbar (o tamanho dos menus do macOS) |
| `--text-sm` | `0.875rem` | `14px` | Textos auxiliares e botões pequenos |
| `--text-base` | `1rem` | `16px` | Texto de parágrafos padrão e corpo |
| `--text-lg` | `1.125rem` | `18px` | Parágrafos de introdução e links de menu |
| `--text-xl` | `1.25rem` | `20px` | Subtítulos e títulos de cards |
| `--text-2xl` | `1.5rem` | `24px` | Títulos de seção secundários (H3) |
| `--text-3xl` | `2rem` | `32px` | Títulos de seção principais (H2) |
| `--text-4xl` | `2.75rem` | `44px` | Destaques numéricos e títulos de página |
| `--text-5xl` | `3.75rem` | `60px` | Título do Hero e display principal |
| `--text-page-title` | `clamp(2.5rem, 6vw, 4.5rem)` | `40–72px` | Título (h1) das páginas internas, sempre com `v-fit-title` e `font-size: var(--text-page-title-fit)`: no celular, encolhe até a palavra mais longa caber ("Investigaciones" a 24px) |

Fora da escala, só três coisas: títulos de seção fluidos (`clamp` com `vw`, e o valor fixo que os substitui no celular), que ficam no componente; texto decorativo (o ano gigante ao fundo da linha do tempo, `8rem`); e tamanhos relativos em `em` onde o elemento acompanha o texto em volta (código inline no Markdown do terminal, `0.92em`; o sufixo dos números da home, `0.5em`). Num `clamp`, o mínimo em `rem` precisa caber na tela mais estreita com a fonte no máximo; se não couber, use `min(<rem>, <vw>)` no mínimo (ver `HeroAsciiTitle`).

Nada rola para o lado no celular: o `npm run test:e2e` confere todas as rotas a 390px, nos quatro idiomas. Tabela larga rola dentro de um contêiner com `overflow-x: auto` e `position: relative` (sem o `relative`, os `.sr-only` das células escapam do recorte e alargam a página); palavra longa sem espaço (e-mail, URL) leva `overflow-wrap: anywhere`; coluna de grid que encolhe com a tela usa `minmax(0, 1fr)`.

### Espaçamento, raios e layout

| Token | Valor | Uso |
| :--- | :--- | :--- |
| `--spacing-xs` … `--spacing-2xl` | `0.5` · `0.75` · `1` · `2` · `4` · `6rem` | Espaços internos e entre blocos. No celular, o padding lateral das seções é `--spacing-md` |
| `--radius-sm` / `--radius-md` / `--radius-lg` / `--radius-full` | `8` / `14` / `24px` / `9999px` | Botões pequenos / painéis e menus / cards / pílulas |
| `--page-width` | `1100px` | Largura do conteúdo de todas as páginas (listagens, Sobre, grafo e detalhes): o título começa na mesma borda |
| `--control-height` | `2.625rem` | Altura dos campos e selects das listagens |
| `--z-menu` | `1100` | Menus de contexto, acima da navbar (`1000`) |
| `--z-loading` | `10000` | Tela de carregamento, acima de tudo (inclusive da sidebar de ajustes, `9999`) |

### Sombras e movimento

| Token | Uso |
| :--- | :--- |
| `--shadow-card` / `--shadow-card-hover` | Card parado / card `.interactive` no hover |
| `--shadow-glow` | Brilho de botões primários |
| `--shadow-tooltip` / `--shadow-sidebar` / `--shadow-inset` | Tooltip dos gráficos / painel de ajustes / trilho da pílula da navbar (iguais nos dois temas) |
| `--shadow-text-on-neon` | Texto sobre a pílula neon da navbar no hero |
| `--transition-fast` (`0.15s`) | Cor e fundo de links e botões |
| `--transition-base` (`0.25s`, ease-out) | Subida de cards, bordas e sombras |
| `--transition-smooth` (`0.4s`, ease-out) | Zoom de imagens e movimentos maiores |

Animação que não para (`infinite`) só em `transform` (ou `translate`/`scale`), `opacity` e `filter`: são as que o navegador anima no compositor, sem repintar. Cor, `box-shadow` e tamanho repintam a cada quadro, e dentro da navbar fixa (que, em tela de densidade 1, não ganha camada própria) isso é a página inteira. Para trocar a cor de algo em loop, deixe a cor fixa e anime um `filter` (a pílula sobre o hero usa `hue-rotate` + `saturate` + `brightness`). Na troca de página, a saída não anima e a rolagem vai direto (`behavior: 'instant'`); o rolar suave fica para as âncoras.

### Menus e hero

* `--menu-bg`, `--menu-border`, `--menu-separator`, `--menu-active`, `--menu-title`, `--menu-shadow`: o menu de contexto no estilo macOS (`ContextMenu`), translúcido sobre o conteúdo.
* `--hero-bg-top` / `--hero-bg-bottom` (degradê do hero), `--hero-glow` (raio do brilho dos glifos no canvas, em px; `0` desliga no claro), `--hero-title-shadow` (aberração cromática do título) e `--hero-scanline` (linhas de varredura).

---

## 4. Padrões de Componentes & Interação

### A. Cards (`.surface-card`)
- **Fundo**: `--bg-surface-1` com borda `--border-subtle`.
- **Raio de Borda**: `--radius-lg` (`24px`).
- **Estado de Hover** (só com `.interactive`: card clicável ou item de coleção; containers de conteúdo, seções e campos ficam parados):
  - `transform: translateY(-4px);`
  - `border-color: var(--primary-border);`
  - `box-shadow: var(--shadow-card-hover);`

### B. Badges e Tags (`.badge`)
- Pílulas arredondadas com `--radius-full` (`9999px`).
- Fundo translúcido com `--primary-subtle` e borda `--primary-border`.
- Texto em caixa alta (`uppercase`) e letter-spacing refinado (`0.5px`).

### C. Painéis Glassmorphism (`.glass-panel`)
- Fundo semitransparente `--bg-glass` com `backdrop-filter: blur(12px)`.
- Borda sutil de 1px para delimitação luminosa.

### D. Acessibilidade & Movimento Reduzido
- Movimento: o sistema (`prefers-reduced-motion`) decide só na primeira visita; depois vale o interruptor das configurações, que pode ligar as animações mesmo com o sistema pedindo movimento reduzido. Todo o CSS consulta uma classe só, `html.motion-off` (em componente, `:global(.motion-off) .x`), nunca a media query; o JS consulta `isMotionAllowed`. O `npm run test:e2e` confere as duas direções.
- Tamanho de fonte (configurações): nenhum texto pode cortar nem gerar rolagem horizontal em −1, 0 e +3. Alturas com texto dentro ficam em `rem` ou crescem (`minmax(15rem, auto)`, `min-height`), nunca em `height` fixo em `px`. Seção presa na rolagem (`sticky`) cresce com o texto e rola até o fim antes de prender (ver `AboutSection`).
- Navbar: vira o menu mobile quando a pílula não cabe entre o logo e as ações, o que depende do idioma (em espanhol ela é bem mais larga) e do tamanho de fonte, não só de uma largura fixa de tela.
- Todo `aria-label`, `title` e `alt` vem dos dicionários, nunca escrito no componente.
- Seleção de texto: o que é controle não seleciona (botões, filtros, `nav`, `.badge`: regra no `reset.css`); o que é conteúdo seleciona, inclusive títulos e o e-mail. A seleção é ciano (`--neon-cyan`) com o texto na cor do fundo, nos dois temas. Componente que arrasta (carrossel) ou moldura de janela tira a seleção no próprio CSS.

---

## 5. Diretrizes de SVG & Tech Stack
- Todos os ícones de tecnologias mantêm o formato vetorial monocromático oficial com `filter: invert(1)` no tema escuro e opacidade controlada para harmonização estética no grid.
