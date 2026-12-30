import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

/**
 * Id in the route hash (#aws-serverless-mindset), or null when there is none or
 * `exists` does not know it, so other anchors keep working as anchors.
 * @param {string} hash
 * @param {(id: string) => boolean} exists
 */
export function idFromHash(hash, exists) {
  const id = decodeURIComponent(hash.slice(1));
  return id && exists(id) ? id : null;
}

/**
 * The entry before is the page without the hash when the dialog was opened from
 * the page itself: going back then leaves no extra entry. A dialog that came from
 * a link elsewhere (or the first load) replaces its entry with the page alone,
 * so Back still leaves the page.
 * @param {string} page full path of the page without the hash
 * @param {string | null | undefined} back full path of the entry before
 * @returns {'back' | 'replace'}
 */
export function closeMode(page, back) {
  return back === page ? 'back' : 'replace';
}

/**
 * Same page and query with another hash. On a page with meta.hashDialog that is a
 * dialog opening or closing, and the router leaves the page where it is instead of
 * scrolling to the card.
 * @param {{ path: string, hash: string, query: object }} to
 * @param {{ path: string, hash: string, query: object }} from
 */
export function onlyHashChanged(to, from) {
  return (
    to.path === from.path &&
    to.hash !== from.hash &&
    JSON.stringify(to.query) === JSON.stringify(from.query)
  );
}

/**
 * Dialog tied to the route hash: /certifications#id opens the dialog of that id,
 * and links that already point there (graph, node menu, terminal) open it too.
 * Back closes it.
 * @param {(id: string) => boolean} exists
 */
export function useHashDialog(exists) {
  const route = useRoute();
  const router = useRouter();

  const openId = computed(() => idFromHash(route.hash, exists));

  const close = () => {
    if (!openId.value) return;
    const page = router.resolve({ path: route.path, query: route.query });
    const back = router.options.history.state.back;
    if (
      closeMode(page.fullPath, /** @type {string | null} */ (back)) === 'back'
    )
      router.back();
    else router.replace(page);
  };

  return { openId, close };
}
