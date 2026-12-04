import { computed, nextTick } from 'vue';
import { useLocalStorage } from '@vueuse/core';
import { useSettings } from './useSettings';

const VIEWS = ['grid', 'list'];

// Class on <html> during the switch: only then do cards get a view-transition-name
// (core/styles/utilities.css), so they stay out of the other page transitions
const MORPH_CLASS = 'listing-morph';

// One preference for every listing: choosing "list" on projects applies to the others too
const stored = useLocalStorage('listing-view', 'grid');

/**
 * Display mode of listings: 'grid' or 'list'.
 * The switch animates each card from its old position to the new one (View Transitions, n24);
 * without browser support or with animations off, it switches at once.
 */
export function useListingView() {
  const { isMotionAllowed } = useSettings();

  const view = computed({
    get: () => (VIEWS.includes(stored.value) ? stored.value : 'grid'),
    set: (value) => {
      if (value === view.value) return;
      if (
        typeof document === 'undefined' ||
        !document.startViewTransition ||
        !isMotionAllowed.value
      ) {
        stored.value = value;
        return;
      }
      const root = document.documentElement;
      root.classList.add(MORPH_CLASS);
      const transition = document.startViewTransition(async () => {
        stored.value = value;
        await nextTick();
      });
      transition.finished.finally(() => root.classList.remove(MORPH_CLASS));
    },
  });

  return { view };
}

/** Transition name of a listing card (prefixed: an id starting with a digit is not a valid name). */
export const listingItemStyle = (id) => ({ '--listing-vt': `listing-${id}` });
