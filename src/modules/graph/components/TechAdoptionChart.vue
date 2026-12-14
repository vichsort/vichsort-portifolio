<script setup>
import { computed, ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { useElementSize } from '@vueuse/core';
import { useContent } from '@/core/content/useContent';
import { useNodeMenuHost } from '@/shared/composables/useNodeMenuHost';
import {
  techFamilies,
  techUsage,
  topTechs,
  usageByFamily,
  yearDomain,
} from '@/core/content/graphData';
import { usePeriod } from '../composables/usePeriod';
import ChartTooltip from './ChartTooltip.vue';

/**
 * Tech adoption over time: one row per tech, one thin bar per project that
 * uses it, over the project's period. Overlapping bars get darker: more
 * projects at the same time. Single hue (--viz-accent): each row is told
 * apart by the name on the left, not by color.
 *
 * Focusable row: hover and focus show the projects; click or Enter opens the
 * node menu, or, with `selectable` (the /graph page), selects the tech, shared
 * with the map through v-model:selected. A selected project lights its bars.
 *
 * With `grouped`, rows come in tech families (n21), the oldest family first
 * and the techs with no family last, each group under its own header.
 */
const props = defineProps({
  // Show only the n most used techs (null: all)
  limit: { type: Number, default: null },
  grouped: { type: Boolean, default: false },
  selectable: { type: Boolean, default: false },
});
const selected = defineModel('selected', { type: String, default: null });

const { t } = useI18n();
const { ofType, linked, node, label } = useContent();
const { toggle } = useNodeMenuHost();
const { period } = usePeriod();

const container = useTemplateRef('container');
const { width } = useElementSize(container);

const ROW = 30;
const BAR = 10;
const AXIS = 28;
// Family header: a little taller than a row, with room above it
const HEAD = 34;

const usage = computed(() => {
  const all = techUsage({ ofType, linked, node });
  return props.limit ? topTechs(all, props.limit) : all;
});

// Groups to draw: families, or a single group with no header
const groups = computed(() =>
  props.grouped
    ? usageByFamily(usage.value, techFamilies({ ofType, linked, node })).map(
        (group) => ({
          key: group.family ?? '__loose',
          name: group.family ? label(group.family) : t('graph.adoption.loose'),
          techs: group.techs,
        }),
      )
    : [{ key: '__all', name: null, techs: usage.value }],
);

const domain = computed(() => yearDomain(usage.value));
const labelWidth = computed(() => (width.value < 560 ? 104 : 148));
const plotWidth = computed(() =>
  Math.max(width.value - labelWidth.value - 8, 80),
);

const x = (month) =>
  labelWidth.value +
  ((month - domain.value.start) / (domain.value.end - domain.value.start)) *
    plotWidth.value;

const years = computed(() => {
  const list = [];
  for (let m = domain.value.start; m < domain.value.end; m += 12)
    list.push({ month: m, year: m / 12 });
  return list;
});

// Rows and headers placed one under the other
const layout = computed(() => {
  const heads = [];
  const rows = [];
  let y = 0;
  for (const group of groups.value) {
    if (group.name) {
      heads.push({ key: group.key, name: group.name, y });
      y += HEAD;
    }
    for (const tech of group.techs) {
      rows.push({
        ...tech,
        group: group.key,
        y,
        name: label(tech.id),
        bars: tech.projects.map((p) => ({
          id: p.id,
          x: x(p.start),
          // A one-month project still shows up as a readable mark
          width: Math.max(x(p.end + 1) - x(p.start), 6),
        })),
      });
      y += ROW;
    }
  }
  return { heads, rows, plot: y };
});

const rows = computed(() => layout.value.rows);
const height = computed(() => layout.value.plot + AXIS);

// Tooltip: active row (hover or focus) and position in the container
const active = ref(null);
const tip = ref({ x: 0, y: 0, flip: false });

function show(row, event) {
  active.value = row;
  const box = container.value.getBoundingClientRect();
  const px = event?.clientX ? event.clientX - box.left : x(row.last);
  tip.value = { x: px, y: row.y + ROW / 2, flip: px > box.width * 0.6 };
}

const hide = () => {
  active.value = null;
};

function activate(row, event) {
  if (!props.selectable) toggle(row.id, event.currentTarget);
  else selected.value = selected.value === row.id ? null : row.id;
}
</script>

<template>
  <div ref="container" class="adoption-chart">
    <svg
      v-if="width"
      :width="width"
      :height="height"
      :viewBox="`0 0 ${width} ${height}`"
      role="group"
      :aria-label="t('graph.adoption.aria')"
    >
      <!-- Grid: one line per year -->
      <g class="grid" aria-hidden="true">
        <line
          v-for="year in years"
          :key="year.year"
          :x1="x(year.month)"
          :x2="x(year.month)"
          y1="0"
          :y2="layout.plot"
        />
        <line
          :x1="x(domain.end)"
          :x2="x(domain.end)"
          y1="0"
          :y2="layout.plot"
        />
      </g>

      <g
        v-for="head in layout.heads"
        :key="head.key"
        class="family"
        aria-hidden="true"
        :transform="`translate(0, ${head.y})`"
      >
        <line x1="0" :x2="width" :y1="HEAD - 4" :y2="HEAD - 4" />
        <text x="0" :y="HEAD - 11">{{ head.name }}</text>
      </g>

      <g
        v-for="row in rows"
        :key="row.id"
        class="row"
        :class="{
          'is-active': active?.id === row.id,
          'is-selected': selected === row.id,
        }"
        :transform="`translate(0, ${row.y})`"
        tabindex="0"
        role="button"
        :aria-pressed="selectable ? selected === row.id : undefined"
        :aria-label="`${row.name}: ${t('graph.projects_count', row.projects.length)}`"
        @pointermove="show(row, $event)"
        @pointerleave="hide"
        @focus="show(row)"
        @blur="hide"
        @click="activate(row, $event)"
        @keydown.enter.prevent="activate(row, $event)"
      >
        <rect class="row-hit" x="0" y="0" :width="width" :height="ROW" />
        <text
          class="row-label"
          :x="labelWidth - 12"
          :y="ROW / 2"
          dominant-baseline="central"
          text-anchor="end"
        >
          {{ row.name }}
        </text>
        <rect
          v-for="bar in row.bars"
          :key="bar.id"
          class="bar"
          :class="{ 'is-selected': selected === bar.id }"
          :x="bar.x"
          :y="(ROW - BAR) / 2"
          :width="bar.width"
          :height="BAR"
          rx="4"
        />
      </g>

      <g
        class="axis"
        aria-hidden="true"
        :transform="`translate(0, ${height - AXIS})`"
      >
        <text
          v-for="year in years"
          :key="year.year"
          :x="(x(year.month) + x(year.month + 12)) / 2"
          y="18"
          text-anchor="middle"
        >
          {{ year.year }}
        </text>
      </g>
    </svg>

    <ChartTooltip v-if="active" :x="tip.x" :y="tip.y" :flip="tip.flip">
      <p class="tip-value">
        {{ t('graph.projects_count', active.projects.length) }}
      </p>
      <p class="tip-label">
        {{ active.name }} /// {{ period(active.first, active.last) }}
      </p>
      <ul class="tip-list">
        <li v-for="p in active.projects" :key="p.id">
          <span class="tip-key" aria-hidden="true" />
          {{ label(p.id) }}
        </li>
      </ul>
    </ChartTooltip>

    <!-- Table: the same content without relying on hover or color -->
    <details class="table-view">
      <summary>{{ t('graph.table_view') }}</summary>
      <!-- On mobile the table scrolls inside the card instead of widening the page (n19) -->
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">{{ t('graph.adoption.col_tech') }}</th>
              <th scope="col">{{ t('graph.adoption.col_period') }}</th>
              <th scope="col">{{ t('graph.adoption.col_projects') }}</th>
            </tr>
          </thead>
          <tbody v-for="group in groups" :key="group.key">
            <tr v-if="group.name">
              <th scope="rowgroup" colspan="3" class="table-family">
                {{ group.name }}
              </th>
            </tr>
            <tr
              v-for="row in rows.filter((r) => r.group === group.key)"
              :key="row.id"
            >
              <th scope="row">{{ row.name }}</th>
              <td class="num">{{ period(row.first, row.last) }}</td>
              <td>{{ row.projects.map((p) => label(p.id)).join(', ') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  </div>
</template>

<style scoped>
.adoption-chart {
  position: relative;
  width: 100%;
}

svg {
  display: block;
  overflow: visible;
}

.grid line {
  stroke: var(--border-subtle);
  stroke-width: 1;
}

.row {
  cursor: pointer;
  outline: none;
}

.row-hit {
  fill: transparent;
}

.row.is-active .row-hit,
.row.is-selected .row-hit,
.row:focus-visible .row-hit {
  fill: var(--bg-surface-2);
}

.family text {
  fill: var(--text-primary);
  font-size: var(--text-xs);
  font-weight: 700;
}

.family line {
  stroke: var(--border-medium);
  stroke-width: 1;
}

.row:focus-visible .row-label {
  text-decoration: underline;
}

.row-label {
  fill: var(--text-secondary);
  font-size: var(--text-xs);
  font-weight: 600;
}

.row.is-active .row-label,
.row.is-selected .row-label {
  fill: var(--text-primary);
}

.row.is-selected .row-label {
  text-decoration: underline;
}

.bar {
  fill: var(--viz-accent);
  opacity: 0.45;
  transition: opacity var(--transition-fast);
}

.row.is-active .bar,
.row.is-selected .bar,
.bar.is-selected {
  opacity: 0.9;
}

.axis text {
  fill: var(--text-muted);
  font-size: var(--text-xs);
  font-variant-numeric: tabular-nums;
}

.tip-value {
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--text-primary);
}

.tip-label {
  margin-bottom: 0.35rem;
}

.tip-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.tip-list li {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.tip-key {
  width: 10px;
  height: 2px;
  border-radius: 1px;
  background: var(--viz-accent);
  flex-shrink: 0;
}

.table-view {
  margin-top: var(--spacing-sm);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.table-view summary {
  cursor: pointer;
  width: fit-content;
  color: var(--text-muted);
  font-size: var(--text-xs);
}

.table-view summary:hover {
  color: var(--text-primary);
}

.table-scroll {
  position: relative;
  overflow-x: auto;
  margin-top: var(--spacing-sm);
}

.table-view table {
  width: 100%;
  border-collapse: collapse;
}

.table-view th,
.table-view td {
  text-align: left;
  padding: 0.4rem 0.5rem;
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: top;
}

.table-view thead th {
  color: var(--text-muted);
  font-weight: 600;
  font-size: var(--text-xs);
}

.table-view tbody th {
  color: var(--text-primary);
  font-weight: 600;
  white-space: nowrap;
}

.table-view .table-family {
  padding-top: var(--spacing-sm);
  color: var(--text-primary);
  font-weight: 700;
}

.num {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
</style>
