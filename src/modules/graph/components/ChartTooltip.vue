<script setup>
/**
 * Chart tooltip: positioned in the coordinates of the chart container
 * (which must be position: relative). Flips to the left near the right edge.
 *
 * Content comes through the slot: the highlighted value first, then the label.
 */
defineProps({
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  flip: { type: Boolean, default: false },
});
</script>

<template>
  <div
    class="chart-tooltip"
    :class="{ 'is-flipped': flip }"
    :style="{ left: `${x}px`, top: `${y}px` }"
    role="tooltip"
  >
    <slot />
  </div>
</template>

<style scoped>
.chart-tooltip {
  position: absolute;
  z-index: 5;
  transform: translate(12px, -50%);
  min-width: 160px;
  max-width: 280px;
  padding: 0.6rem 0.75rem;
  border-radius: var(--radius-md);
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-medium);
  box-shadow: var(--shadow-tooltip);
  backdrop-filter: blur(12px);
  pointer-events: none;
  font-size: var(--text-xs);
  color: var(--text-secondary);
  line-height: 1.5;
}

.chart-tooltip.is-flipped {
  transform: translate(calc(-100% - 12px), -50%);
}
</style>
