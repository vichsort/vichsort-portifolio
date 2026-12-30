import { waitForElement } from '@/shared/composables/useViewTransition';

// Height of the fixed navbar plus some room, so the card is not hidden behind it
const NAVBAR_OFFSET = 96;

const FLASH_MS = 1600;

/** Highlights the element for a moment (class .is-flash in utilities.css). */
function flash(el: HTMLElement) {
  el.classList.remove('is-flash');
  void el.offsetWidth; // restarts the transition if the same card is highlighted again
  el.classList.add('is-flash');
  setTimeout(() => el.classList.remove('is-flash'), FLASH_MS);
}

/**
 * Scroll position for a route with an anchor (/certifications#aws-serverless-mindset):
 * the card with that id, below the navbar, highlighted. Without the card, the page top.
 * Uses getElementById because node ids may start with a digit (2023-ifc-tecnico),
 * which is not a valid CSS selector.
 */
export async function scrollToHash(hash: string) {
  const el = await waitForElement(decodeURIComponent(hash.slice(1)));
  if (!el) return { top: 0, behavior: 'smooth' } as const;

  flash(el);
  return { el, top: NAVBAR_OFFSET, behavior: 'smooth' } as const;
}
