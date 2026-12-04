/**
 * Profile data, in one place.
 * Read by the navbar, the footer, the contact page and the terminal.
 * Pages and navigation items sit next door, in pages.js.
 *
 * TODO: replace the placeholders with the real data.
 */

export const EMAIL = 'vitor@example.com';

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
    handle: 'github.com/vitor',
    url: 'https://github.com/vitor',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'linkedin.com/in/vitor',
    url: 'https://linkedin.com/in/vitor',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    handle: '@vitor',
    url: 'https://t.me/vitor',
  },
];

export const getSocial = (id) => SOCIALS.find((social) => social.id === id);
