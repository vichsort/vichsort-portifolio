<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useId,
  useTemplateRef,
  watch,
} from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useElementSize, useMediaQuery } from '@vueuse/core';
import { ArrowUpRight, Maximize, X, ZoomIn, ZoomOut } from 'lucide-vue-next';
import { ForceMap } from '@/lib/forcemap';
import { useContent } from '@/core/content/useContent';
import { useNodeMenu } from '@/core/content/useNodeMenu';
import { nodeRoute } from '@/core/content/routes';
import { GRAPH_TYPES } from '@/core/content/graphData';
import { useTheme } from '@/shared/composables/useTheme';
import { useSettings } from '@/shared/composables/useSettings';
import ContextMenuPanel from '@/shared/components/ui/menu/ContextMenuPanel.vue';
import NodeMark from './NodeMark.vue';

/**
 * Knowledge map (n21): projects, researches and the techs that link them, on
 * the forcemap canvas, with an HTML panel for the selected node.
 *
 * Click selects (the panel shows the node), double click opens its page, right
 * click opens the node menu; a tech has no page, so opening it opens the menu.
 * Cooperative gestures: the wheel and one finger scroll the page, Ctrl + wheel
 * and two fingers move the map. With focus on the canvas, arrows move between
 * nodes and an aria-live line reads each one. On a narrow screen the panel is
 * a sheet over the bottom of the map.
 *
 * The selection is a v-model, shared with the adoption chart below.
 */
const props = defineProps({
  graph: { type: Object, required: true },
});
const selected = defineModel('selected', { type: String, default: null });

const { t } = useI18n();
const router = useRouter();
const { node, label, text } = useContent();
const { theme } = useTheme();
const { isMotionAllowed, fontSizeLevel } = useSettings();

const root = useTemplateRef('root');
const canvas = useTemplateRef('canvas');
const panelTitle = useTemplateRef('panelTitle');
const panel = useTemplateRef('panel');
const { width } = useElementSize(root);
const { height: panelHeight } = useElementSize(panel, undefined, {
  box: 'border-box',
});
const narrow = computed(() => width.value > 0 && width.value < 720);
const coarse = useMediaQuery('(pointer: coarse)');
const keysId = useId();

const SHAPES = { project: 'circle', tech: 'square', research: 'diamond' };

const radius = (n) => {
  if (n.type === 'project') return node(n.id)?.data.featured ? 11 : 7;
  if (n.type === 'research') return 6;
  return Math.min(4 + Math.sqrt(n.degree) * 1.6, 11);
};

const typeOf = computed(
  () => new Map(props.graph.nodes.map((n) => [n.id, n.type])),
);

const neighbors = computed(() => {
  const map = new Map(props.graph.nodes.map((n) => [n.id, new Set()]));
  for (const { source, target } of props.graph.edges) {
    map.get(source)?.add(target);
    map.get(target)?.add(source);
  }
  return map;
});

/* Colors and font come from the tokens, read off the canvas */

const colors = ref({});

function readStyle() {
  const css = getComputedStyle(canvas.value);
  const v = (name) => css.getPropertyValue(name).trim();
  colors.value = {
    project: v('--viz-project'),
    tech: v('--viz-tech'),
    research: v('--viz-research'),
  };
  return {
    edge: v('--border-medium'),
    edgeLit: v('--text-secondary'),
    label: v('--text-secondary'),
    halo: v('--bg-surface-1'),
    ring: v('--text-primary'),
    font: `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`,
  };
}

const mapNodes = computed(() =>
  props.graph.nodes.map((n) => ({
    id: n.id,
    label: label(n.id),
    color: colors.value[n.type] || '#888',
    radius: radius(n),
    shape: SHAPES[n.type],
    // Depth: the featured projects are larger and always named
    alwaysLabel: n.type === 'project' && Boolean(node(n.id)?.data.featured),
  })),
);

/* The map */

let map = null;
let observer = null;
const view = ref('all');
const VIEWS = {
  all: { local: false, depth: 1 },
  near: { local: true, depth: 1 },
  far: { local: true, depth: 2 },
};

const restyle = () => map?.setStyle(readStyle());

onMounted(() => {
  map = new ForceMap(canvas.value, {
    nodes: [],
    edges: [],
    style: readStyle(),
    cooperative: true,
    motion: isMotionAllowed.value,
    ...VIEWS[view.value],
  });
  map.setData(mapNodes.value, props.graph.edges);
  map.on('select', (id) => {
    selected.value = id;
  });
  map.on('open', (id) => openNode(id));
  map.on('context', ({ id }) => openMenu(id, pointAnchor(id)));
  map.on('hint', showHint);

  observer = new ResizeObserver(([entry]) => {
    const { width: w, height: h } = entry.contentRect;
    if (w && h) map.resize(w, h);
  });
  observer.observe(canvas.value);

  if (selected.value) map.select(selected.value, { center: true });
  // The label font may arrive after the first frame
  document.fonts?.ready.then(restyle);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  map?.destroy();
  map = null;
  clearTimeout(hintTimer);
});

watch(mapNodes, (nodes) => map?.setData(nodes, props.graph.edges));
watch([theme, fontSizeLevel], () => nextTick(restyle));
watch(isMotionAllowed, (motion) => map?.setOptions({ motion }));

watch(view, (mode) => {
  map?.setOptions(VIEWS[mode]);
  map?.fit();
});

// From outside (the panel, the adoption chart) the map follows; in the local view it refits
watch(selected, (id) => {
  if (!map) return;
  if (map.selected !== id) map.select(id, { center: !VIEWS[view.value].local });
  if (VIEWS[view.value].local) map.fit();
});

// The sheet covers the bottom of the map: the map centers above it, and the node stays in sight
const sheet = computed(() =>
  narrow.value && selected.value ? panelHeight.value : 0,
);
watch(sheet, (bottom) => {
  map?.setOptions({ inset: { bottom } });
  if (bottom && selected.value) map?.reveal(selected.value);
});

const zoomIn = () => map?.zoomBy(1.25);
const zoomOut = () => map?.zoomBy(0.8);
const fitAll = () => map?.fit();

/* Opening and the node menu */

const menu = shallowRef(null);
const menuOpen = ref(false);
const menuSession = ref(0);
const menuItems = useNodeMenu(() => menu.value?.id ?? '');

function openMenu(id, anchor) {
  menu.value = { id, anchor };
  menuSession.value++;
  menuOpen.value = true;
}

// The menu of a node on the canvas hangs from the node itself, and follows the page scroll
const pointAnchor = (id) => ({
  contextElement: canvas.value,
  getBoundingClientRect() {
    const box = canvas.value.getBoundingClientRect();
    const p = map?.positionOf(id) ?? { x: 0, y: 0 };
    const x = box.left + p.x;
    const y = box.top + p.y;
    return { x, y, left: x, top: y, right: x, bottom: y, width: 0, height: 0 };
  },
  focus: (options) => canvas.value?.focus(options),
});

function openNode(id, anchor) {
  const route = nodeRoute(node(id));
  if (route) router.push(route);
  else openMenu(id, anchor ?? pointAnchor(id));
}

/* Gesture hint: the page took the wheel or the finger */

const hint = ref(null);
let hintTimer = null;
const isMac =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function showHint(kind) {
  hint.value = kind;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    hint.value = null;
  }, 1600);
}

const hintText = computed(() =>
  hint.value === 'wheel'
    ? t('graph.network.gesture_wheel', { key: isMac ? '⌘' : 'Ctrl' })
    : t('graph.network.gesture_touch'),
);

/* Keyboard: the key list shows while the canvas has keyboard focus */

const keyboardFocus = ref(false);
const onFocus = () => {
  keyboardFocus.value = canvas.value.matches(':focus-visible');
};

/* The panel */

const current = computed(() => {
  const id = selected.value;
  const type = id && typeOf.value.get(id);
  if (!type) return null;
  const order = (nid) => GRAPH_TYPES.indexOf(typeOf.value.get(nid));
  const links = [...neighbors.value.get(id)]
    .map((nid) => ({ id: nid, type: typeOf.value.get(nid), name: label(nid) }))
    .sort((a, b) => order(a.id) - order(b.id) || a.name.localeCompare(b.name));
  return {
    id,
    type,
    name: label(id),
    summary: text(id).summary,
    route: nodeRoute(node(id)),
    links,
  };
});

// What a screen reader hears on each selection: "Python, Technology, 12 links"
const announcement = computed(() =>
  current.value
    ? [
        current.value.name,
        t(`graph.network.legend.${current.value.type}`),
        t('graph.network.links', current.value.links.length),
      ].join(', ')
    : '',
);

// The list the button was in is replaced: focus goes to the new node's title
async function selectFromPanel(id) {
  selected.value = id;
  await nextTick();
  panelTitle.value?.focus({ preventScroll: true });
}

const clear = () => {
  selected.value = null;
};
</script>

<template>
  <div ref="root" class="knowledge-map">
    <ul class="legend">
      <li v-for="type in GRAPH_TYPES" :key="type">
        <NodeMark :type="type" />
        {{ t(`graph.network.legend.${type}`) }}
      </li>
      <li>
        <NodeMark type="project" :size="20" />
        {{ t('graph.network.legend.featured') }}
      </li>
    </ul>
    <p class="map-hint">
      {{ coarse ? t('graph.network.hint_touch') : t('graph.network.hint') }}
    </p>

    <div class="map-body" :class="{ 'is-narrow': narrow }">
      <div class="stage">
        <canvas
          ref="canvas"
          tabindex="0"
          role="application"
          :aria-label="t('graph.network.aria')"
          :aria-describedby="keysId"
          @focus="onFocus"
          @blur="keyboardFocus = false"
        />

        <div class="zoom-controls">
          <button
            type="button"
            class="map-button"
            :aria-label="t('graph.network.zoom_in')"
            :title="t('graph.network.zoom_in')"
            @click="zoomIn"
          >
            <ZoomIn :size="16" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="map-button"
            :aria-label="t('graph.network.zoom_out')"
            :title="t('graph.network.zoom_out')"
            @click="zoomOut"
          >
            <ZoomOut :size="16" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="map-button"
            :aria-label="t('graph.network.fit')"
            :title="t('graph.network.fit')"
            @click="fitAll"
          >
            <Maximize :size="16" aria-hidden="true" />
          </button>
        </div>

        <p :id="keysId" class="keys" :class="{ 'is-shown': keyboardFocus }">
          {{ t('graph.network.keys') }}
        </p>

        <Transition name="hint-fade">
          <p v-if="hint" class="gesture-hint" aria-hidden="true">
            {{ hintText }}
          </p>
        </Transition>
      </div>

      <aside
        v-if="current || !narrow"
        ref="panel"
        class="panel"
        :class="{ 'is-sheet': narrow }"
        :aria-label="t('graph.network.panel.label')"
      >
        <template v-if="current">
          <div class="panel-head">
            <p class="panel-type">
              <NodeMark :type="current.type" />
              {{ t(`graph.network.legend.${current.type}`) }}
            </p>
            <button
              type="button"
              class="map-button panel-close"
              :aria-label="t('graph.network.panel.close')"
              :title="t('graph.network.panel.close')"
              @click="clear"
            >
              <X :size="16" aria-hidden="true" />
            </button>
          </div>
          <h3 ref="panelTitle" class="panel-title" tabindex="-1">
            {{ current.name }}
          </h3>
          <p v-if="current.summary" class="panel-summary">
            {{ current.summary }}
          </p>

          <router-link
            v-if="current.route"
            :to="current.route"
            class="panel-action"
          >
            {{ t('graph.network.panel.open') }}
            <ArrowUpRight :size="14" aria-hidden="true" />
          </router-link>
          <button
            v-else
            type="button"
            class="panel-action"
            aria-haspopup="menu"
            :aria-expanded="menuOpen && menu?.id === current.id"
            @click="openMenu(current.id, $event.currentTarget)"
          >
            {{ t('graph.network.panel.more') }}
          </button>

          <div
            class="view-switch"
            role="group"
            :aria-label="t('graph.network.view.label')"
          >
            <button
              v-for="mode in ['all', 'near', 'far']"
              :key="mode"
              type="button"
              :aria-pressed="view === mode"
              @click="view = mode"
            >
              {{ t(`graph.network.view.${mode}`) }}
            </button>
          </div>

          <h4 class="panel-subtitle">
            {{ t('graph.network.panel.links') }}
            <span class="panel-count">{{ current.links.length }}</span>
          </h4>
          <ul class="panel-links">
            <li v-for="link in current.links" :key="link.id">
              <button
                type="button"
                class="panel-link"
                @click="selectFromPanel(link.id)"
              >
                <NodeMark :type="link.type" :size="12" />
                {{ link.name }}
              </button>
            </li>
          </ul>
        </template>
        <p v-else class="panel-empty">{{ t('graph.network.panel.empty') }}</p>
      </aside>
    </div>

    <p class="sr-only" aria-live="polite">{{ announcement }}</p>

    <ContextMenuPanel
      v-if="menu && menuItems.length"
      :key="menuSession"
      v-model:open="menuOpen"
      :anchor="menu.anchor"
      :items="menuItems"
      :title="t('node_menu.title')"
    />
  </div>
</template>

<style scoped>
.knowledge-map {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.legend {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.25rem;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-secondary);
}

.legend li {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.map-hint {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.map-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 18rem;
  gap: var(--spacing-md);
}

.map-body.is-narrow {
  grid-template-columns: minmax(0, 1fr);
  position: relative;
}

.stage {
  position: relative;
  height: 600px;
  border-radius: var(--radius-md);
  background: var(--bg-surface-1);
  border: 1px solid var(--border-subtle);
  overflow: hidden;
}

.is-narrow .stage {
  height: 520px;
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
  /* Read by the map for its labels */
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 600;
  outline: none;
}

.stage:has(canvas:focus-visible) {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.zoom-controls {
  position: absolute;
  top: var(--spacing-xs);
  right: var(--spacing-xs);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.map-button {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-2);
  color: var(--text-secondary);
  cursor: pointer;
}

.map-button:hover,
.map-button:focus-visible {
  color: var(--text-primary);
  border-color: var(--border-medium);
}

.keys,
.gesture-hint {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100% - 2 * var(--spacing-md));
  padding: 0.35rem 0.75rem;
  border-radius: var(--radius-sm);
  background: var(--bg-surface-2);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: var(--text-xs);
  text-align: center;
  pointer-events: none;
}

/* Hidden but still read through aria-describedby; shown with keyboard focus */
.keys {
  bottom: var(--spacing-xs);
  opacity: 0;
}

.keys.is-shown {
  opacity: 1;
}

.gesture-hint {
  top: 50%;
  translate: 0 -50%;
  font-size: var(--text-sm);
  font-weight: 600;
}

.hint-fade-enter-active,
.hint-fade-leave-active {
  transition: opacity var(--transition-fast);
}

.hint-fade-enter-from,
.hint-fade-leave-to {
  opacity: 0;
}

/* Not :global(.motion-off) .x, which scoped CSS reduces to .motion-off alone (n38) */
.motion-off .hint-fade-enter-active,
.motion-off .hint-fade-leave-active {
  transition: none;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  min-width: 0;
  max-height: 600px;
  overflow-y: auto;
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  background: var(--bg-surface-2);
  border: 1px solid var(--border-subtle);
}

/* Narrow screen: a sheet over the bottom of the map, which keeps its height */
.panel.is-sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  max-height: 45%;
  border-radius: var(--radius-md) var(--radius-md) 0 0;
  box-shadow: var(--shadow-card);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-xs);
}

.panel-type {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-secondary);
}

.panel-close {
  width: 1.75rem;
  height: 1.75rem;
}

.panel-title {
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--text-primary);
  overflow-wrap: anywhere;
  outline: none;
}

.panel-summary {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.panel-action {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  width: fit-content;
  padding: 0.4rem 0.8rem;
  border-radius: var(--radius-full);
  border: 1px solid var(--border-medium);
  background: none;
  color: var(--text-primary);
  font: inherit;
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.panel-action:hover,
.panel-action:focus-visible {
  background: var(--bg-surface-1);
}

.view-switch {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-top: 0.25rem;
}

.view-switch button {
  padding: 0.2rem 0.6rem;
  border-radius: var(--radius-full);
  border: 1px solid var(--border-subtle);
  background: none;
  color: var(--text-secondary);
  font: inherit;
  font-size: var(--text-xs);
  cursor: pointer;
}

.view-switch button[aria-pressed='true'] {
  border-color: var(--border-medium);
  background: var(--bg-surface-1);
  color: var(--text-primary);
  font-weight: 600;
}

.panel-subtitle {
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
  margin-top: 0.25rem;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-muted);
}

.panel-count {
  font-variant-numeric: tabular-nums;
}

.panel-links {
  list-style: none;
  display: flex;
  flex-direction: column;
}

.panel-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 1.75rem;
  padding: 0.15rem 0.35rem;
  border-radius: var(--radius-sm);
  border: none;
  background: none;
  color: var(--text-secondary);
  font: inherit;
  font-size: var(--text-sm);
  text-align: left;
  cursor: pointer;
}

.panel-link:hover,
.panel-link:focus-visible {
  background: var(--bg-surface-1);
  color: var(--text-primary);
}

.panel-empty {
  font-size: var(--text-sm);
  color: var(--text-muted);
}
</style>
