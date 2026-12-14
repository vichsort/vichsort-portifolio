<script setup>
import { computed, ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { useElementSize } from '@vueuse/core';
import { useContent } from '@/core/content/useContent';
import { nodeRoute } from '@/core/content/routes';
import { useNodeMenuHost } from '@/shared/composables/useNodeMenuHost';
import { projectSpans, techUsage } from '@/core/content/graphData';

/**
 * Tech x project matrix: rows are techs (most to least used), columns are
 * projects (oldest to newest). A real <table>, so it is already its own
 * accessible version. Hover and focus highlight the row and column, and the
 * reading shows above the matrix.
 *
 * On a phone the matrix would scroll sideways: it becomes a list per project
 * instead, each with its techs (n21).
 */
const { t } = useI18n();
const { ofType, linked, node, label } = useContent();
const { toggle } = useNodeMenuHost();

const queries = { ofType, linked, node };

const root = useTemplateRef('root');
const { width } = useElementSize(root);
const asList = computed(() => width.value > 0 && width.value < 640);

const projects = computed(() =>
  projectSpans(queries).map((p) => ({
    id: p.id,
    name: label(p.id),
    to: nodeRoute(node(p.id)),
    techs: new Set(p.techs),
  })),
);

const techs = computed(() =>
  [...techUsage(queries)]
    .sort(
      (a, b) =>
        b.projects.length - a.projects.length || a.id.localeCompare(b.id),
    )
    .map((tech) => ({
      id: tech.id,
      name: label(tech.id),
      count: tech.projects.length,
    })),
);

// A project's techs, in the order of the matrix rows
const techsOf = (project) => techs.value.filter((t) => project.techs.has(t.id));

const hover = ref(null);

const readout = computed(() => {
  if (!hover.value) return t('graph.matrix.hint');
  const { tech, project } = hover.value;
  return t(
    project.techs.has(tech.id) ? 'graph.matrix.uses' : 'graph.matrix.not_uses',
    { project: project.name, tech: tech.name },
  );
});
</script>

<template>
  <div ref="root" class="tech-matrix">
    <ol v-if="asList" class="project-list">
      <li v-for="project in projects" :key="project.id" class="project-item">
        <p class="project-head">
          <router-link :to="project.to" class="project-name">{{
            project.name
          }}</router-link>
          <span class="project-count">{{
            t('graph.matrix.techs_count', project.techs.size)
          }}</span>
        </p>
        <ul class="project-techs">
          <li v-for="tech in techsOf(project)" :key="tech.id">
            <button
              type="button"
              class="tech-chip"
              @click="toggle(tech.id, $event.currentTarget)"
            >
              {{ tech.name }}
            </button>
          </li>
        </ul>
      </li>
    </ol>

    <p v-if="!asList" class="readout" aria-live="polite">{{ readout }}</p>

    <div v-if="!asList" class="matrix-scroll">
      <table @pointerleave="hover = null">
        <thead>
          <tr>
            <th scope="col" class="corner">
              <span class="sr-only">{{ t('graph.adoption.col_tech') }}</span>
            </th>
            <th
              v-for="project in projects"
              :key="project.id"
              scope="col"
              class="col-head"
              :class="{ 'is-active': hover?.project.id === project.id }"
            >
              <router-link :to="project.to" class="col-link">{{
                project.name
              }}</router-link>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="tech in techs"
            :key="tech.id"
            :class="{ 'is-active': hover?.tech.id === tech.id }"
          >
            <th scope="row" class="row-head">
              <button
                type="button"
                class="row-button"
                @click="toggle(tech.id, $event.currentTarget)"
              >
                <span class="row-name">{{ tech.name }}</span>
                <span class="row-count">{{ tech.count }}</span>
              </button>
            </th>
            <td
              v-for="project in projects"
              :key="project.id"
              class="cell"
              :class="{ 'is-col-active': hover?.project.id === project.id }"
              @pointerenter="hover = { tech, project }"
            >
              <span v-if="project.techs.has(tech.id)" class="mark" />
              <span class="sr-only">
                {{
                  project.techs.has(tech.id)
                    ? t('graph.matrix.yes')
                    : t('graph.matrix.no')
                }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.tech-matrix {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.readout {
  min-height: 1.5em;
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

/* Only the matrix scrolls horizontally, never the page */
.matrix-scroll {
  /* Containing block for the .sr-only of the cells: without it they escape the
     scroll clipping and widen the page on mobile (n19) */
  position: relative;
  overflow-x: auto;
  max-width: 100%;
}

table {
  border-collapse: separate;
  border-spacing: 2px;
}

.corner,
.row-head {
  position: sticky;
  left: 0;
  z-index: 1;
  background: var(--bg-surface-1);
}

/* The height comes from the longest name: a fixed one cut the long names */
.col-head {
  vertical-align: bottom;
  padding: 0 0 0.4rem;
}

.col-link {
  display: inline-block;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-secondary);
  text-decoration: none;
  white-space: nowrap;
}

.col-head.is-active .col-link,
.col-link:hover,
.col-link:focus-visible {
  color: var(--text-primary);
}

.row-head {
  padding-right: 0.5rem;
  text-align: right;
}

.row-button {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  gap: 0.4rem;
  width: 100%;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font: inherit;
  white-space: nowrap;
}

.row-name {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-secondary);
}

.row-count {
  font-size: var(--text-xs);
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  min-width: 1.2em;
}

tr.is-active .row-name,
.row-button:hover .row-name,
.row-button:focus-visible .row-name {
  color: var(--text-primary);
}

.project-list {
  list-style: none;
  display: flex;
  flex-direction: column;
}

.project-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid var(--border-subtle);
}

.project-item:first-child {
  padding-top: 0;
}

.project-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--spacing-xs);
}

.project-name {
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--text-primary);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.project-name:hover,
.project-name:focus-visible {
  text-decoration: underline;
}

.project-count {
  flex-shrink: 0;
  font-size: var(--text-xs);
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.project-techs {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.tech-chip {
  padding: 0.2rem 0.55rem;
  border-radius: var(--radius-full);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-2);
  color: var(--text-secondary);
  font: inherit;
  font-size: var(--text-xs);
  font-weight: 600;
  cursor: pointer;
}

.tech-chip:hover,
.tech-chip:focus-visible {
  border-color: var(--border-medium);
  color: var(--text-primary);
}

.cell {
  width: 22px;
  height: 22px;
  padding: 0;
  text-align: center;
  vertical-align: middle;
  border-radius: 4px;
}

tr.is-active .cell,
.cell.is-col-active {
  background: var(--bg-surface-2);
}

.mark {
  display: block;
  width: 14px;
  height: 14px;
  margin: auto;
  border-radius: 4px;
  background: var(--viz-accent);
}
</style>
