<script setup>
/**
 * The NEAT logo: a 3x3 grid of squares in the theme colors. Drawn in CSS so it
 * follows the light and dark themes. The same drawing is in index.html (loading
 * screen before the JavaScript) and in scripts/og-image.mjs (link preview).
 *
 * size: side of each square (any CSS length)
 * pulse: the squares light up in sequence (loading screen)
 */
defineProps({
  size: { type: String, default: '18px' },
  pulse: { type: Boolean, default: false },
});

// p (purple), b (blue), k (theme ink), empty
const CELLS = ['', 'p', 'k', 'k', '', 'k', 'p', 'b', ''];
</script>

<template>
  <div
    class="neat-logo"
    :class="{ pulse }"
    :style="{ '--cell': size }"
    aria-hidden="true"
  >
    <span v-for="(cell, i) in CELLS" :key="i" :class="cell" />
  </div>
</template>

<style scoped>
.neat-logo {
  display: grid;
  grid-template-columns: repeat(3, var(--cell));
  grid-template-rows: repeat(3, var(--cell));
}

.p {
  background: var(--logo-purple);
}
.b {
  background: var(--logo-blue);
}
.k {
  background: var(--text-primary);
}

.pulse span {
  animation: neat-pulse 1.2s ease-in-out infinite;
}

.pulse span:nth-child(2) {
  animation-delay: 0.1s;
}
.pulse span:nth-child(3) {
  animation-delay: 0.2s;
}
.pulse span:nth-child(4) {
  animation-delay: 0.3s;
}
.pulse span:nth-child(6) {
  animation-delay: 0.5s;
}
.pulse span:nth-child(7) {
  animation-delay: 0.6s;
}
.pulse span:nth-child(8) {
  animation-delay: 0.7s;
}

@keyframes neat-pulse {
  50% {
    opacity: 0.35;
  }
}

:global(.motion-off) .pulse span {
  animation: none !important;
}
</style>
