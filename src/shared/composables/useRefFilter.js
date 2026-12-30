import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useContent } from '@/core/content/useContent';

/**
 * The ?ref=<id> filter of listings: only the items that point to that node.
 * It is where "See all" in the node menu (core/content/nodeMenu.ts) leads, and it uses
 * the same backlinks, so the listing shows exactly what the menu counted.
 *
 * Usage: useListingFilters(items, { ..., predicates: [refFilter.matches] })
 */
export function useRefFilter() {
  const route = useRoute();
  const router = useRouter();
  const { node, label, backlinks } = useContent();

  // A node id in the URL that does not exist is ignored, as if there were no filter
  const refId = computed(() => {
    const id = String(route.query.ref || '');
    return node(id) ? id : null;
  });

  const refLabel = computed(() => (refId.value ? label(refId.value) : ''));

  const ids = computed(() => {
    if (!refId.value) return null;
    return new Set(
      Object.values(backlinks(refId.value))
        .flat()
        .map((n) => n.id),
    );
  });

  /** @param {{ id: string }} item */
  const matches = (item) => !ids.value || ids.value.has(item.id);

  const clear = () => {
    const { ref, ...query } = route.query;
    router.replace({ query });
  };

  return { refId, refLabel, matches, clear };
}
