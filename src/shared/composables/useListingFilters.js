import { ref, reactive, computed, unref } from 'vue';

// Value of a filter with nothing selected ("All categories")
export const ALL = 'ALL';

// Lowercase and without accents: "Computação" and "computacao" match each other in search
const normalize = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

/**
 * Years (YYYY) of a date value: '2024-08', ['2023', '2024-02']... A period counts for
 * every year from start to end: [2024-11, 2026-09] also shows under the 2025 filter.
 */
export function yearsOf(date) {
  const years = (String([date].flat().join(' ')).match(/\b\d{4}\b/g) || []).map(
    Number,
  );
  if (!years.length) return [];
  const first = Math.min(...years);
  return Array.from({ length: Math.max(...years) - first + 1 }, (_, i) =>
    String(first + i),
  );
}

/**
 * Search and filters of a listing (projects, research, certifications).
 *
 * @template T
 * @param {import('vue').MaybeRef<T[]>} itemsSource
 * @param {{
 *   search: (item: T) => Array<string|undefined>,
 *   filters: Record<string, { values: (item: T) => string[], order?: 'asc'|'desc' }>,
 *   predicates?: Array<(item: T) => boolean>
 * }} config
 *   search: the texts of each item the search looks in.
 *   filters: for each filter, the item's values (an item may have several, like techs);
 *   the select options are every value found, in alphabetical order (or descending, for years).
 *   predicates: extra conditions the item must meet, outside the toolbar and "clear"
 *   (e.g. the ?ref= filter of useRefFilter). Selects show only options from items that pass them.
 */
export function useListingFilters(
  itemsSource,
  { search, filters, predicates = [] },
) {
  const keys = Object.keys(filters);

  const searchQuery = ref('');
  const selected = reactive(Object.fromEntries(keys.map((key) => [key, ALL])));

  const items = computed(() =>
    (unref(itemsSource) || []).filter((item) =>
      predicates.every((p) => p(item)),
    ),
  );

  const options = computed(() =>
    Object.fromEntries(
      keys.map((key) => {
        const { values, order = 'asc' } = filters[key];
        const found = [
          ...new Set(
            items.value.flatMap((item) => values(item).filter(Boolean)),
          ),
        ];
        found.sort((a, b) =>
          order === 'desc' ? b.localeCompare(a) : a.localeCompare(b),
        );
        return [key, found];
      }),
    ),
  );

  const hasActiveFilters = computed(
    () =>
      searchQuery.value.trim() !== '' ||
      keys.some((key) => selected[key] !== ALL),
  );

  const clearFilters = () => {
    searchQuery.value = '';
    keys.forEach((key) => (selected[key] = ALL));
  };

  const filtered = computed(() => {
    const query = normalize(searchQuery.value);

    return items.value.filter((item) => {
      const matchesSearch =
        !query || search(item).some((text) => normalize(text).includes(query));
      const matchesFilters = keys.every(
        (key) =>
          selected[key] === ALL ||
          filters[key]
            .values(item)
            .some((v) => normalize(v) === normalize(selected[key])),
      );
      return matchesSearch && matchesFilters;
    });
  });

  return {
    searchQuery,
    selected,
    options,
    filtered,
    hasActiveFilters,
    clearFilters,
    resultsCount: computed(() => filtered.value.length),
    totalCount: computed(() => items.value.length),
  };
}
