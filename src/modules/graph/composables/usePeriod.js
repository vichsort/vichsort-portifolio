import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { fromMonthIndex } from '@/core/content/graphData';

/** Formats month indexes (see graphData.monthIndex) in the active language: "Oct 2025", "May 2025 - Sep 2026". */
export function usePeriod() {
  const { locale } = useI18n();
  const formatter = computed(
    () =>
      new Intl.DateTimeFormat(locale.value, {
        month: 'short',
        year: 'numeric',
      }),
  );

  const month = (index) => {
    const { year, month } = fromMonthIndex(index);
    return formatter.value.format(new Date(year, month - 1, 1));
  };

  const period = (start, end) =>
    start === end ? month(start) : `${month(start)} /// ${month(end)}`;

  return { month, period };
}
