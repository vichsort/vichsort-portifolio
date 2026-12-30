/**
 * Profile data, in one place.
 * Read by the navbar, the footer, the contact page and the terminal.
 * Pages and navigation items sit next door, in pages.js.
 */

export const EMAIL = 'vichsort@proton.me';

/** Formspree endpoint for the contact form (n7). */
export const FORM_ENDPOINT = 'https://formspree.io/f/xbgrqaod';

/**
 * Public address of the site, without a trailing slash (e.g. https://vitor.dev).
 * Link previews (scripts/meta.mjs) need it for the absolute image URL;
 * at build time the SITE_URL environment variable takes precedence.
 */
export const SITE_URL = 'https://vichsort.com';

/** Link preview for every page without its own cover (1200x630, no text; drawn by scripts/og-image.mjs). */
export const DEFAULT_OG_IMAGE = '/images/og-default.png';

/**
 * Social networks. Each component picks its own icons (mapped by `id`), so this
 * file stays plain data, importable outside Vue.
 */
export const SOCIALS = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'github.com/vichsort',
    url: 'https://github.com/vichsort',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'linkedin.com/in/vitormignoni',
    url: 'https://www.linkedin.com/in/vitormignoni/',
  },
];

export const getSocial = (id) => SOCIALS.find((social) => social.id === id);
