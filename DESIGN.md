# Design system /// vichsort-portifolio

The visual principles, the tokens, the surface layers and the component patterns.

## 1. Visual identity

- The look aims for dense information, speed and sharp type.
- Brand colors, kept as they are:
  - Primary: royal blue (`#3a31d8` in the dark theme, `#2f27ce` in the light theme).
  - Accent: purple (`#5d1de7` in the dark theme, `#5818e2` in the light theme).
- Layered surfaces: instead of flat black (`#000000`), the dark theme uses a near-black with a slight tint, `#080711` (_Canvas_), with `#110f22` (_Surface 1_) and `#191632` (_Surface 2_) on top.
  - The layers separate planes, keep contrast high without straining the eyes, and let interactive elements stand out.

## 2. Token palette (CSS custom properties)

### Colors and surfaces

| CSS token | Dark theme | Light theme | Purpose |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#080711` | `#f8f9fe` | Main app background |
| `--bg-surface-1` | `#110f22` | `#ffffff` | Background of primary cards and sections |
| `--bg-surface-2` | `#191632` | `#f0f2fa` | Inner surfaces for hover, inputs and tags |
| `--bg-glass` | `rgba(17, 15, 34, 0.7)` | `rgba(255, 255, 255, 0.8)` | Blurred panels (`.glass-panel`) |
| `--bg-surface-elevated` | `rgba(17, 15, 34, 0.85)` | `rgba(255, 255, 255, 0.9)` | Floating navbar, modals and drawers |
| `--primary` | `#3a31d8` | `#2f27ce` | Primary color for buttons, highlights and focus. Not for text: use `--primary-text` |
| `--primary-subtle` | `rgba(58, 49, 216, 0.15)` | `rgba(47, 39, 206, 0.08)` | Background of tags, pills and soft selections |
| `--primary-hover` | `#4f46e5` | `#261fa8` | Primary button on hover |
| `--primary-border` | `rgba(94, 86, 240, 0.35)` | `rgba(47, 39, 206, 0.2)` | Border of badges and of cards on hover |
| `--primary-glow` | `rgba(58, 49, 216, 0.4)` | `rgba(47, 39, 206, 0.25)` | Glow of the active item and of highlights |
| `--accent` | `#5d1de7` | `#5818e2` | Accent color for secondary interactions |
| `--accent-hover` / `--accent-glow` | `#7433ff` / `rgba(93, 29, 231, 0.35)` | `#4812be` / `rgba(88, 24, 226, 0.2)` | Accent on hover and accent glow |
| `--accent-subtle` | `rgba(93, 29, 231, 0.15)` | `rgba(88, 24, 226, 0.08)` | Background of accent badges |
| `--primary-text` / `--accent-text` | `#958ff2` / `#ad86f7` | `--primary` / `--accent` | Brand as text color (badges, links, highlights). In the dark theme `--primary` and `--accent` give ~2.2:1 on the surfaces; these tints pass 4.5:1 |
| `--text-primary` | `#f8fafc` | `#0f172a` | High-emphasis text (titles and main content) |
| `--text-secondary` | `rgba(248, 250, 252, 0.75)` | `#475569` | Medium-emphasis text (descriptions and captions) |
| `--text-muted` | `rgba(248, 250, 252, 0.55)` | `#5b6779` | Low-emphasis text (dates and footers) |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | `rgba(15, 23, 42, 0.08)` | Thin borders of cards and dividers |
| `--border-medium` | `rgba(255, 255, 255, 0.15)` | `rgba(15, 23, 42, 0.15)` | Borders of buttons and inputs |
| `--border-accent` | `rgba(93, 29, 231, 0.4)` | `rgba(88, 24, 226, 0.3)` | Border highlights on hover |
| `--text-on-primary` | `#ffffff` | `#ffffff` | Text on `--primary` backgrounds (buttons and active pills) |
| `--logo-purple` / `--logo-blue` | `#5d1de7` / `#3a31d8` | same | Squares of the NEAT logo on the loading screen (the same ones as in `index.html`) |
| `--mac-close` / `--mac-minimize` / `--mac-maximize` | `#ff5f56` / `#ffbd2e` / `#27c93f` | same | Window buttons (`MacWindowFrame`), in the macOS colors; the glow is the same color at 40% (`color-mix`) |
| `--on-photo-text` / `--on-photo-text-secondary` / `--on-photo-text-muted` | `#ffffff` / `rgba(248, 250, 252, 0.8)` / `rgba(248, 250, 252, 0.6)` | same | Text on a photo (gallery cards on the overview page): the photo does not change with the theme |
| `--on-photo-scrim` / `--on-photo-pill` | gradient from `rgba(8, 7, 17, 0.95)` to `0.1` / `rgba(8, 7, 17, 0.7)` | same | Gradient that keeps text readable on the photo / background of the date on the photo |
| `--aura-bg` / `--aura-cold` / `--aura-mid` / `--aura-warm` / `--aura-hot` | `#080711` / `#22105c` / `#3a31d8` / `#c51bff` / `#00e5ff` | same | Thermal ramp of the aura (`AuraSurface`), cold to hot. A dark island in both themes, so it does not change with the theme |
| `--aura-text` / `--aura-text-secondary` / `--aura-text-muted` / `--aura-highlight` | `#f8fafc` / `rgba(248, 250, 252, 0.8)` / `0.62` / `#a29dff` | same | Text on an aura island (the island is dark in the light theme too) |
| `--aura-line` / `--aura-border` / `--aura-title-shadow` | `rgba(255, 255, 255, 0.14)` / `rgba(94, 86, 240, 0.28)` / cyan and magenta split | same | Track, island edge and the RGB split of titles on the island |
| `--progress-fill` / `--progress-glow` | `--primary` → `--neon-magenta` → `--neon-cyan` | same, with the light-theme neons | Fill and glow of progress tracks (timeline), the gradient of the About section track |
| `--backdrop` | `rgba(0, 0, 0, 0.65)` | same | Darkens the page behind an open panel (settings, mobile menu, full-screen window) |
| `--danger` | `#f87171` | `#dc2626` | Errors and destructive states |
| `--neon-cyan` | `#00e5ff` | `#007590` | Neon: ASCII fields, prompt and terminal links |
| `--neon-magenta` | `#c51bff` | `#8a12d6` | Neon: ASCII fields, prompt directory and terminal emphasis |
| `--neon-pink` / `--neon-yellow` / `--neon-orange` | `#ff2e97` / `#ffd23f` / `#ff7a1a` | `#d1006b` / `#b97700` / `#d9480f` | Neon: ASCII fields; `--neon-pink` also for inline code in the terminal |
| `--viz-accent` | `#7a72f0` | `#2f27ce` | Charts: single-hue mark (adoption, matrix). In the dark theme it is lighter than `--primary`, which falls below 3:1 on the surface |
| `--viz-project` / `--viz-tech` / `--viz-research` | `#3987e5` / `#d95926` / `#199e70` | `#2a78d6` / `#eb6834` / `#1baf7a` | Charts: categorical palette for node types, checked for every pair in both themes. Always paired with a shape or a label (the green in the light theme falls below 3:1) |

**Color exists only in `tokens.css`, no exceptions.** Every color comes from a token, the terminal included, which follows the site theme. The neons have their own values in the light theme, darkened to keep contrast. What does not change with the theme (macOS buttons, text and gradient on photos, translucent black of overlays and shadows) is a token too, in the `:root` block that applies to both. A variant of a token (the same color, more transparent) is written as `color-mix(in srgb, var(--token) 40%, transparent)`, without writing the color again.

## 3. Typography

- Headings: `Arcade Gamer` (monospace display).
- Reading text: `Montserrat` (weights 100 to 900, with italics).
- Mono: `--font-mono` (system stack), in the terminal and in code.
- Base: `100%` of the browser size (`1rem = 16px` by default). No `px` at the root: whoever raised the font size in the browser keeps it, and the settings adjustment adds 12.5% per level (from -1 to +3, that is, 14px to 22px on the default base).
- Everything in `rem`: font sizes, spacing and heights that hold text follow the adjustment. `px` only for icons, borders, decoration and maximum layout widths.

### Size scale

| Token | Size in rem | Pixels | Use |
| :--- | :--- | :--- | :--- |
| `--text-2xs` | `0.6875rem` | `11px` | Group titles in the context menu |
| `--text-xs` | `0.75rem` | `12px` | Badges, tags, compact metadata and the terminal ASCII banner |
| `--text-menu` | `0.8125rem` | `13px` | Menu items and navbar tabs (the size of macOS menus) |
| `--text-sm` | `0.875rem` | `14px` | Secondary text and small buttons |
| `--text-base` | `1rem` | `16px` | Default paragraph and body text |
| `--text-lg` | `1.125rem` | `18px` | Intro paragraphs and menu links |
| `--text-xl` | `1.25rem` | `20px` | Subtitles and card titles |
| `--text-2xl` | `1.5rem` | `24px` | Secondary section titles (H3) |
| `--text-3xl` | `2rem` | `32px` | Main section titles (H2) |
| `--text-4xl` | `2.75rem` | `44px` | Numeric highlights and page titles |
| `--text-5xl` | `3.75rem` | `60px` | Hero title and main display |
| `--text-page-title` | `clamp(2.5rem, 6vw, 4.5rem)` | `40-72px` | Title (h1) of inner pages, always with `v-fit-title` and `font-size: var(--text-page-title-fit)`: on a phone it shrinks until the longest word fits ("Investigaciones" at 24px) |

Only three things sit outside the scale: fluid section titles (`clamp` with `vw`, and the fixed value that replaces them on a phone), which stay in the component; decorative text (the giant year behind the timeline, `8rem`); and relative sizes in `em` where the element follows the surrounding text (inline code in the terminal Markdown, `0.92em`; the suffix of the home page numbers, `0.5em`). In a `clamp`, the `rem` minimum must fit the narrowest screen with the font at its largest; if it does not, use `min(<rem>, <vw>)` as the minimum (see `HeroAsciiTitle`).

Nothing scrolls sideways on a phone: `npm run test:e2e` checks every route at 390px, in the four languages. A wide table scrolls inside a container with `overflow-x: auto` and `position: relative` (without `relative`, the `.sr-only` elements of the cells escape the clip and widen the page); a long word with no spaces (e-mail, URL) gets `overflow-wrap: anywhere`; a grid column that shrinks with the screen uses `minmax(0, 1fr)`.

### Spacing, radii and layout

| Token | Value | Use |
| :--- | :--- | :--- |
| `--spacing-xs` ... `--spacing-2xl` | `0.5`, `0.75`, `1`, `2`, `4`, `6rem` | Inner spacing and space between blocks. On a phone, the side padding of sections is `--spacing-md` |
| `--radius-sm` / `--radius-md` / `--radius-lg` / `--radius-full` | `8` / `14` / `24px` / `9999px` | Small buttons / panels and menus / cards / pills |
| `--page-width` | `1100px` | Content width of every page (listings, overview, graph and details): the title starts at the same edge |
| `--control-height` | `2.625rem` | Height of the fields and selects in listings |
| `--z-menu` | `1100` | Context menus, above the navbar (`1000`) |
| `--z-loading` | `10000` | Loading screen, above everything (the settings sidebar included, `9999`) |

### Shadows and motion

| Token | Use |
| :--- | :--- |
| `--shadow-card` / `--shadow-card-hover` | Card at rest / `.interactive` card on hover |
| `--shadow-glow` | Glow of primary buttons |
| `--shadow-tooltip` / `--shadow-sidebar` / `--shadow-inset` | Chart tooltip / settings panel / track of the navbar pill (the same in both themes) |
| `--shadow-text-on-neon` | Text on the neon navbar pill over the hero |
| `--transition-fast` (`0.15s`) | Color and background of links and buttons |
| `--transition-base` (`0.25s`, ease-out) | Card lift, borders and shadows |
| `--transition-smooth` (`0.4s`, ease-out) | Image zoom and larger movements |

An animation that never stops (`infinite`) uses only `transform` (or `translate`/`scale`), `opacity` and `filter`: the browser animates those on the compositor, without repainting. Color, `box-shadow` and size repaint on every frame, and inside the fixed navbar (which, on a density-1 screen, gets no layer of its own) that means the whole page. To change the color of something in a loop, keep the color fixed and animate a `filter` (the pill over the hero uses `hue-rotate` + `saturate` + `brightness`). On a page change, the exit does not animate and the scroll jumps (`behavior: 'instant'`); smooth scrolling is for anchors.

### Menus and hero

- `--menu-bg`, `--menu-border`, `--menu-separator`, `--menu-active`, `--menu-title`, `--menu-shadow`: the macOS-style context menu (`ContextMenu`), translucent over the content.
- `--hero-bg-top` / `--hero-bg-bottom` (hero gradient), `--hero-glow` (radius of the glyph glow on the canvas, in px; `0` turns it off in the light theme), `--hero-title-shadow` (chromatic aberration of the title) and `--hero-scanline` (scan lines).

## 4. Component and interaction patterns

### A. Cards (`.surface-card`)

- Background `--bg-surface-1`, border `--border-subtle`.
- Radius `--radius-lg` (`24px`).
- Hover only with `.interactive` (a clickable card or a collection item; content containers, sections and fields stay still):
  - `transform: translateY(-4px);`
  - `border-color: var(--primary-border);`
  - `box-shadow: var(--shadow-card-hover);`

### B. Badges and tags (`.badge`)

- Pills with `--radius-full` (`9999px`).
- Translucent `--primary-subtle` background and `--primary-border` border.
- Uppercase text with `0.5px` letter-spacing.

### C. Glass panels (`.glass-panel`)

- Semi-transparent `--bg-glass` background with `backdrop-filter: blur(12px)`.
- A thin 1px border marks the edge.

### D. Accessibility and reduced motion

- Every route meets WCAG 2.2 AA (contrast included) in both themes: `npm run test:e2e` runs axe on each one. A rule the site still fails stays switched off in `e2e/a11y.spec.ts` only until its item in PENDENCIAS.md is done.
- Motion: the system setting (`prefers-reduced-motion`) decides only on the first visit; after that the animations switch in the settings wins, and it can turn animations on even when the system asks for reduced motion. All CSS checks a single class, `html.motion-off` (in a scoped component, plain `.motion-off .x`: the scope goes only on the last selector, while `:global(.motion-off) .x` compiles to `.motion-off` alone and drops the rest), never the media query; JavaScript checks `isMotionAllowed`. `npm run test:e2e` checks both directions.
- Font size (settings): no text may be cut or cause horizontal scrolling at -1, 0 and +3. Heights with text inside are in `rem` or grow (`minmax(15rem, auto)`, `min-height`), never a fixed `height` in `px`. A section stuck while scrolling (`sticky`) grows with the text and scrolls to its end before it sticks (see `AboutSection`).
- Navbar: it turns into the mobile menu when the pill does not fit between the logo and the actions, which depends on the language (in Spanish it is much wider) and on the font size, not only on a fixed screen width.
- Every `aria-label`, `title` and `alt` comes from the dictionaries, never written in the component.
- Text selection: controls do not select (buttons, filters, `nav`, `.badge`: rule in `reset.css`); content does, titles and the e-mail included. The selection is cyan (`--neon-cyan`) with the text in the background color, in both themes. A component that drags (carousel) or a window frame turns selection off in its own CSS.

### E. Aura islands (`AuraSurface`)

A dark panel with a thermal glow and topographic contours that travel outward like sound waves, with a chromatic split on the contours and a grain on top. Used where a section needs a stage (the About section of the home page, the contact form, the 404 page); not on every section, or it stops standing out.

- **Same in both themes**: the island is dark in the light theme too (decided in `n37`). Text on it uses the `--aura-text*` tokens, never `--text-*`.
- **Markup**: the island is `position: relative; isolation: isolate`, with `background-color: var(--aura-bg)` (axe reads the contrast from it) and `<AuraSurface />` inside. `data-aura-core` marks where the rings start (the title); `data-aura-safe` marks text the aura fades away from (at most 4). With no core, the rings rise from the bottom edge.
- **Rendering**: a WebGL2 shader (`shared/aura/`), at 30 fps and below screen density, paused off screen and with the tab hidden. Without WebGL2 (or when the GPU drops the context), a still CSS version with the same composition, and a small `?` in the bottom right corner that explains how to get the animated one (hardware acceleration in the browser). The `?` stays muted on purpose and needs the island padding to be free in that corner. With animations off, a still frame of the shader.
- **Scroll**: `progress` (0..1) opens the rings as the section scrolls; ignored with animations off.
- **WebGL contexts are capped per page**: one aura per screen. For several small panels (cards), use the CSS version, not one shader each.

### F. Dialogs (`BaseDialog`)

A native `<dialog>` opened with `showModal()`: the browser handles focus, Esc, the inert page and the return of focus. Used for the certification details (`n8`) and for the testimonials that do not fit their card.

- **Surface**: `--bg-surface-elevated` with a blur, `--radius-lg`, `--backdrop` behind. At most 640px wide and 85% of the screen tall; the content scrolls inside.
- **Open state from the URL**, when the content has an address of its own (a testimonial has none and uses a `ref`): the page opens the dialog from `#<id>` (`useHashDialog`) and marks the route with `hashDialog` in `pages.js`, so a change of hash alone does not scroll the page. Every way out (Esc, the close button, a click on the backdrop, Back) goes through the route.
- **Trigger on a card**: the title is a link to `#<id>` whose `::after` covers the card; other links in the card sit above it (`position: relative; z-index: 1`), never inside it.

## 5. SVG and tech stack

- Tech icons keep the official monochrome vector shape, with `filter: invert(1)` in the dark theme and a reduced opacity so they sit evenly in the grid.
