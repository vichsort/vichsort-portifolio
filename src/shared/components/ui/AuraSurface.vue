<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  onClickOutside,
  useDebounceFn,
  useDocumentVisibility,
  useIntersectionObserver,
} from '@vueuse/core';
import { AuraField, measureLayout } from '@/shared/aura/AuraField';
import { AURA_TOKENS } from '@/shared/aura/tokens';
import { readPalette } from '@/shared/ascii/palette';
import { useSettings } from '@/shared/composables/useSettings';

/**
 * Aura background (docs/design.md, 4.E): fills the nearest positioned ancestor,
 * behind its content. The ancestor needs `position: relative` and
 * `isolation: isolate`. Inside the scope, `[data-aura-core]` marks where the
 * rings start and `[data-aura-safe]` the text the aura fades away from.
 *
 * WebGL2 shader when it can; a still CSS gradient otherwise, with a small
 * help button in the corner that says how to get the shader. With animations
 * off, a still frame of the shader.
 */
const props = defineProps({
  /** Scroll progress of the section, 0..1: the rings open as it grows */
  progress: { type: Number, default: 0 },
  /** Selector of the ancestor that holds the markers (default: the parent) */
  scope: { type: String, default: '' },
});

const { t } = useI18n();

const root = ref(null);
const canvas = ref(null);
const fallback = ref(false);
const core = ref({ x: 50, y: 100 });

const help = ref(null);
const helpOpen = ref(false);
const helpId = useId();
onClickOutside(help, () => (helpOpen.value = false));

const { isMotionAllowed: motion } = useSettings();
const documentVisibility = useDocumentVisibility();
const isVisible = ref(false);
const active = computed(
  () => isVisible.value && documentVisibility.value === 'visible',
);

let field = null;
let scopeEl = null;
let resizeObserver = null;

const syncLoop = () => {
  if (!field) return;
  if (motion.value && active.value) field.start();
  else field.stop();
};

const relayout = () => {
  if (!root.value || !scopeEl) return;
  const layout = measureLayout(scopeEl, root.value.getBoundingClientRect());
  core.value = layout.corePercent;
  field?.setup(layout);
};
const relayoutSoon = useDebounceFn(relayout, 100);

const dropField = () => {
  field?.destroy();
  field = null;
  fallback.value = true;
};

onMounted(() => {
  scopeEl =
    (props.scope && root.value.closest(props.scope)) ||
    root.value.parentElement;

  field = new AuraField(canvas.value, {
    palette: readPalette(root.value, AURA_TOKENS),
    motion: motion.value,
  });
  if (field.supported) {
    field.onLost = dropField;
    field.setProgress(props.progress);
  } else {
    dropField();
  }

  relayout();
  syncLoop();

  // The text changes size (slides, language, font size): the safe areas follow
  resizeObserver = new ResizeObserver(relayoutSoon);
  resizeObserver.observe(root.value);
  scopeEl
    .querySelectorAll('[data-aura-safe], [data-aura-core]')
    .forEach((el) => resizeObserver.observe(el));
  document.fonts?.ready.then(relayout);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  field?.destroy();
  field = null;
});

useIntersectionObserver(root, ([entry]) => {
  isVisible.value = entry?.isIntersecting ?? false;
});

watch(
  () => props.progress,
  (value) => field?.setProgress(value),
);
watch(motion, (value) => {
  field?.setMotion(value);
  syncLoop();
});
watch(active, syncLoop);
</script>

<template>
  <div
    ref="root"
    class="aura-surface"
    :class="{ 'is-fallback': fallback }"
    :style="{ '--aura-x': `${core.x}%`, '--aura-y': `${core.y}%` }"
  >
    <div class="aura-art" aria-hidden="true">
      <canvas v-if="!fallback" ref="canvas" class="aura-canvas"></canvas>
      <div v-else class="aura-rings"></div>
    </div>

    <!-- Only without WebGL2: small on purpose, it explains and stays out of the way -->
    <div
      v-if="fallback"
      ref="help"
      class="aura-help"
      @keydown.esc="helpOpen = false"
    >
      <p v-if="helpOpen" :id="helpId" class="aura-help-text">
        {{ t('aura.help_text') }}
      </p>
      <button
        type="button"
        class="aura-help-btn"
        :aria-label="t('aura.help_label')"
        :aria-expanded="helpOpen"
        :aria-controls="helpId"
        @click="helpOpen = !helpOpen"
      >
        ?
      </button>
    </div>
  </div>
</template>

<style scoped>
.aura-surface {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

.aura-art {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  background-color: var(--aura-bg);
}

.aura-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

/* Grain over the aura, at full resolution. Overlay: it shows on the bright
   rings and disappears on the dark background, where the text sits */
.aura-art::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.4 -0.3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 180px;
  mix-blend-mode: overlay;
  opacity: 0.45;
}

/* CSS version (no WebGL2): the same composition, still */
.is-fallback .aura-art::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse 75% 50% at var(--aura-x) var(--aura-y),
    transparent 20%,
    color-mix(in srgb, var(--aura-warm) 50%, transparent) 34%,
    color-mix(in srgb, var(--aura-mid) 45%, transparent) 52%,
    color-mix(in srgb, var(--aura-cold) 60%, transparent) 72%,
    transparent 100%
  );
}

.aura-rings {
  position: absolute;
  inset: 0;
  background: repeating-radial-gradient(
    ellipse 100% 52% at var(--aura-x) var(--aura-y),
    transparent 0 40px,
    color-mix(in srgb, var(--aura-hot) 35%, transparent) 41px 43px,
    transparent 44px 52px
  );
  mask-image: radial-gradient(
    ellipse 75% 50% at var(--aura-x) var(--aura-y),
    transparent 22%,
    var(--aura-bg) 36%,
    transparent 78%
  );
}

/* Help in the bottom right corner, inside the island padding */
.aura-help {
  position: absolute;
  right: var(--spacing-xs);
  bottom: var(--spacing-xs);
  pointer-events: auto;
}

.aura-help-btn {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1px solid var(--aura-line);
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--aura-text-muted);
  font-family: var(--font-body);
  font-size: var(--text-2xs);
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  transition:
    color var(--transition-fast),
    border-color var(--transition-fast);
}

.aura-help-btn:hover,
.aura-help-btn:focus-visible,
.aura-help-btn[aria-expanded='true'] {
  color: var(--aura-text);
  border-color: var(--aura-text-muted);
}

.aura-help-text {
  position: absolute;
  right: 0;
  bottom: calc(100% + var(--spacing-xs));
  width: min(18rem, calc(100vw - 3rem));
  padding: var(--spacing-sm);
  border: 1px solid var(--aura-line);
  border-radius: var(--radius-md);
  background-color: var(--aura-bg);
  box-shadow: var(--shadow-tooltip);
  color: var(--aura-text-secondary);
  font-family: var(--font-body);
  font-size: var(--text-xs);
  line-height: 1.5;
  text-align: left;
}
</style>
