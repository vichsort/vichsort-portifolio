import { useNodeMenuHost } from '@/shared/composables/useNodeMenuHost';

/**
 * Clicks in the HTML rendered from node bodies (v-html):
 * - internal links go through the router, without reloading the page, like a router-link
 *   (Ctrl/Cmd/Shift or the middle button still open another tab);
 * - wikilinks to nodes without a page (<button data-node>, see core/content/markdown.ts)
 *   open the node menu (NodeMenuHost); ↓ opens it too.
 *
 * Usage: <section v-content-links v-html="html" />
 */
const { toggle } = useNodeMenuHost();

// Router of each element, taken from the component instance on mount: the app installs
// only one, but importing it here would make shared depend on the layer above
const routers = new WeakMap();

function handleClick(event) {
  if (event.defaultPrevented || event.button !== 0) return;

  const trigger = event.target.closest('[data-node]');
  if (trigger) {
    event.preventDefault();
    toggle(trigger.dataset.node, trigger, trigger.dataset.from);
    return;
  }

  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest('a[href]');
  const href = link?.getAttribute('href') || '';
  // Internal: a path on this site ("/projects/x"), not "//other-domain"
  if (
    !href.startsWith('/') ||
    href.startsWith('//') ||
    link.target === '_blank'
  )
    return;

  event.preventDefault();
  routers.get(event.currentTarget).push(href);
}

function handleKeydown(event) {
  const trigger =
    event.key === 'ArrowDown' && event.target.closest('[data-node]');
  if (!trigger || trigger.getAttribute('aria-expanded') === 'true') return;
  event.preventDefault();
  toggle(trigger.dataset.node, trigger, trigger.dataset.from);
}

export const vContentLinks = {
  mounted(el, { instance }) {
    routers.set(el, instance.$router);
    el.addEventListener('click', handleClick);
    el.addEventListener('keydown', handleKeydown);
  },
  unmounted(el) {
    el.removeEventListener('click', handleClick);
    el.removeEventListener('keydown', handleKeydown);
  },
};
