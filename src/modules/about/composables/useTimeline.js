import { ref, computed, toValue } from 'vue';

/**
 * Filters and groups the timeline of the overview page.
 *
 * @param {import('vue').MaybeRefOrGetter<Array<{ id: string, date: string, type: string }>>} events
 *   milestones already in the card format (TimelineItemCard); date is 'YYYY' or 'YYYY-MM'
 */
export function useTimeline(events) {
  const sortOrder = ref('desc'); // 'desc' = present -> past
  const selectedCategory = ref('ALL');

  const all = computed(() => toValue(events) || []);

  // Only the categories present in the data, in filter order
  const CATEGORY_ORDER = ['project', 'research', 'work', 'education'];
  const availableCategories = computed(() =>
    CATEGORY_ORDER.filter((type) => all.value.some((e) => e.type === type)),
  );

  const filtered = computed(() => {
    const list =
      selectedCategory.value === 'ALL'
        ? [...all.value]
        : all.value.filter((e) => e.type === selectedCategory.value);
    const direction = sortOrder.value === 'desc' ? -1 : 1;
    return list.sort(
      (a, b) => direction * String(a.date).localeCompare(String(b.date)),
    );
  });

  // Groups by year, in list order
  const eventsByYear = computed(() => {
    const groups = [];
    for (const event of filtered.value) {
      const year = String(event.date).slice(0, 4);
      if (groups.at(-1)?.year !== year) groups.push({ year, events: [] });
      groups.at(-1).events.push(event);
    }
    return groups;
  });

  const toggleSortOrder = () => {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  };

  const setCategory = (category) => {
    selectedCategory.value = category;
  };

  return {
    sortOrder,
    selectedCategory,
    availableCategories,
    eventsByYear,
    totalCount: computed(() => all.value.length),
    toggleSortOrder,
    setCategory,
  };
}
