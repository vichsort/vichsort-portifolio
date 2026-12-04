import { computed, ref } from 'vue';

/**
 * Global loading state: the loading screen (LoadingScreen) shows while anything is
 * pending. Two sources:
 *
 * - the navigation in progress (the router sets it in beforeEach and clears it when done),
 *   which waits for the page chunk and, on pages with bodies, the content bodies;
 * - one-off work passed to trackLoading (the language change, in useSettings).
 *
 * The screen itself shows only if the wait goes past 0.3s, like the one in index.html.
 */
const navigating = ref(false);
const pending = ref(0);

export const isLoading = computed(() => navigating.value || pending.value > 0);

export function setNavigating(value) {
  navigating.value = value;
}

/** Shows the loading screen until the promise settles, and returns it. */
export async function trackLoading(promise) {
  pending.value++;
  try {
    return await promise;
  } finally {
    pending.value--;
  }
}
