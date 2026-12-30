/**
 * The site's pages, in one place (a14). Plain JavaScript, no Vite or Vue:
 * the router, the navbar, the footer and scripts/meta.mjs (in Node) read from here.
 *
 * - name / path: the route; the component lives in the router (src/router/index.ts), by name
 * - titleKey: title of the tab and of the link preview
 * - descriptionKey: link preview description (without it, the site description)
 * - preview: meta.mjs writes an HTML file with the page's own link preview
 *   (detail pages come from the graph, one per node)
 * - nav: 'main' (navbar pill and footer) or 'more' (second page of the pill,
 *   behind the arrow, and end of the mobile menu); navKey is the menu label
 * - bare: only the page content, no navbar or footer
 * - bodies: the page shows the full text of nodes, as 'html' (detail) or 'plain'
 *   (terminal); the router waits for those bodies before opening it (core/content/index.ts)
 * - hashDialog: #<id> opens a dialog instead of scrolling to the card, so a change of
 *   hash alone leaves the page where it is (shared/composables/useHashDialog.js)
 * - props: route params become component props
 */

/** Site title: browser tab and link previews. */
export const SITE_TITLE = 'Vitor Mignoni';

export const PAGES = [
  {
    name: 'home',
    path: '/',
    titleKey: 'nav.home',
    preview: true,
    nav: 'main',
    navKey: 'nav.home',
  },
  {
    name: 'overview',
    path: '/overview',
    titleKey: 'nav.about',
    descriptionKey: 'about_page.subtitle',
    preview: true,
    nav: 'main',
    navKey: 'nav.about',
  },
  {
    name: 'projects',
    path: '/projects',
    titleKey: 'nav.projects',
    descriptionKey: 'projects_page.subtitle',
    preview: true,
    nav: 'main',
    navKey: 'nav.projects',
  },
  {
    name: 'project-detail',
    path: '/projects/:slug',
    titleKey: 'nav.projects',
    props: true,
    bodies: 'html',
  },
  {
    name: 'researches',
    path: '/researches',
    titleKey: 'nav.researches',
    descriptionKey: 'researches_page.subtitle',
    preview: true,
    nav: 'main',
    navKey: 'nav.researches',
  },
  {
    name: 'certifications',
    path: '/certifications',
    titleKey: 'nav.certifications',
    descriptionKey: 'certifications_page.subtitle',
    preview: true,
    nav: 'main',
    navKey: 'nav.certifications',
    bodies: 'html',
    hashDialog: true,
  },
  {
    name: 'gallery',
    path: '/gallery',
    titleKey: 'gallery_page.title',
    descriptionKey: 'gallery_page.subtitle',
    preview: true,
    nav: 'more',
    navKey: 'nav.gallery',
  },
  {
    name: 'gallery-detail',
    path: '/gallery/:id',
    titleKey: 'gallery_page.title',
    props: true,
    bodies: 'html',
  },
  {
    name: 'graph',
    path: '/graph',
    titleKey: 'graph.title',
    descriptionKey: 'graph.subtitle',
    preview: true,
    nav: 'more',
    navKey: 'nav.graph',
  },
  {
    name: 'contact',
    path: '/contact',
    titleKey: 'nav.contact',
    descriptionKey: 'contact_page.subtitle',
    preview: true,
    nav: 'main',
    navKey: 'nav.contact',
  },
  {
    name: 'terminal',
    path: '/terminal',
    titleKey: 'terminal.title',
    preview: true,
    nav: 'more',
    navKey: 'nav.terminal',
    bare: true,
    bodies: 'plain',
  },
  {
    name: 'construction',
    path: '/construction',
    titleKey: 'construction.title',
    bare: true,
  },
  {
    name: 'not-found',
    path: '/:pathMatch(.*)*',
    titleKey: 'not_found.subtitle',
  },
];

const navItems = (group) =>
  PAGES.filter((page) => page.nav === group).map(({ navKey, path }) => ({
    labelKey: navKey,
    path,
  }));

/** Tabs of the navbar pill (and footer columns), in table order. */
export const NAV_ITEMS = navItems('main');

/** Pages outside the main pill: reached by the arrow (desktop) and at the end of the mobile menu. */
export const NAV_MORE_ITEMS = navItems('more');

/** Tab title: the page's followed by the site's; on home (or with no title), only the site's. */
export const pageTitle = (title, name) =>
  title && name !== 'home' ? `${title} | ${SITE_TITLE}` : SITE_TITLE;
