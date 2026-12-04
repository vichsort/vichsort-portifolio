import { ref } from 'vue';
import { useSettings } from './useSettings';

// Longest wait for the element: the page change (out-in transition) delays the mount
const WAIT_MS = 2000;

/**
 * true during a page change animated by the View Transitions API.
 * App.vue turns off the page fade and the router does not scroll the page:
 * the transition itself animates and positions it.
 */
export const isViewTransitioning = ref(false);

/**
 * Waits for an element with that id to show up in the DOM, or null if it does not in time.
 * Polls with setTimeout, not requestAnimationFrame: inside a View Transition
 * the browser pauses rendering (and the frames with it).
 *
 * @param {string} id
 * @returns {Promise<HTMLElement | null>}
 */
export function waitForElement(id) {
  return new Promise((resolve) => {
    const start = performance.now();
    const check = () => {
      const el = document.getElementById(id);
      if (el) return resolve(el);
      if (performance.now() - start > WAIT_MS) return resolve(null);
      setTimeout(check, 16);
    };
    check();
  });
}

/**
 * Navigates with an animation between the two pages: elements with the same
 * view-transition-name on both (e.g. the terminal window) morph into each
 * other. Without browser support, or with animations off, it is a plain
 * navigation.
 *
 * The router comes from the caller (useRouter() in a component, the context in a
 * terminal command): importing the app's router here would make shared depend on the layer above.
 *
 * @param {import('vue-router').Router} router
 * @param {import('vue-router').RouteLocationRaw} to
 * @param {{ waitFor?: string, center?: boolean }} [options]
 *   waitFor: id of the element that must be on the new page before the capture
 *   center: centers that element on screen (when going back to the middle of a page)
 */
export async function navigateWithTransition(
  router,
  to,
  { waitFor, center = false } = {},
) {
  const { isMotionAllowed } = useSettings();

  const settle = async () => {
    if (!waitFor) return;
    const el = await waitForElement(waitFor);
    if (el && center)
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
  };

  if (
    typeof document === 'undefined' ||
    !document.startViewTransition ||
    !isMotionAllowed.value
  ) {
    await router.push(to);
    await settle();
    return;
  }

  isViewTransitioning.value = true;
  try {
    const transition = document.startViewTransition(async () => {
      await router.push(to);
      await settle();
    });
    await transition.finished;
  } finally {
    isViewTransitioning.value = false;
  }
}
