<script setup>
/**
 * The mark of a node type, as the map draws it: circle (project), square
 * (tech), diamond (research), same area for all three. Decorative: the text
 * beside it names the type.
 */
defineProps({
  type: { type: String, required: true },
  // Side of the box, in px
  size: { type: Number, default: 14 },
});

// Same area as a circle of radius 5 (forcemap's draw.ts)
const R = 5;
const SQUARE = (R * Math.sqrt(Math.PI)) / 2;
const DIAMOND = R * Math.sqrt(Math.PI / 2);
</script>

<template>
  <svg
    class="node-mark"
    :width="size"
    :height="size"
    viewBox="-7 -7 14 14"
    aria-hidden="true"
  >
    <circle v-if="type === 'project'" :r="R" :class="`fill-${type}`" />
    <rect
      v-else-if="type === 'tech'"
      :x="-SQUARE"
      :y="-SQUARE"
      :width="SQUARE * 2"
      :height="SQUARE * 2"
      :class="`fill-${type}`"
    />
    <polygon
      v-else
      :points="`0,${-DIAMOND} ${DIAMOND},0 0,${DIAMOND} ${-DIAMOND},0`"
      :class="`fill-${type}`"
    />
  </svg>
</template>

<style scoped>
.node-mark {
  flex-shrink: 0;
}

.fill-project {
  fill: var(--viz-project);
}

.fill-tech {
  fill: var(--viz-tech);
}

.fill-research {
  fill: var(--viz-research);
}
</style>
