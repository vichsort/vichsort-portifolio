<script setup>
import { useI18n } from 'vue-i18n';
import { isLoading } from '@/shared/composables/useLoading';
import NeatLogo from './NeatLogo.vue';

/**
 * The loading screen from index.html (n18) once the app has mounted: on a slow
 * navigation (page chunk, content bodies) and on a language change. The same
 * NEAT logo lighting up in sequence and the same 0.3s delay, so it does not flash
 * when the wait is short.
 */
const { t } = useI18n();
</script>

<template>
  <!-- duration: without it, Vue would also wait for the enter animation (0.6s) to remove the screen -->
  <Transition name="loading-fade" :duration="{ enter: 0, leave: 150 }">
    <div
      v-if="isLoading"
      class="loading-screen"
      role="status"
      :aria-label="t('common.loading')"
    >
      <NeatLogo pulse />
    </div>
  </Transition>
</template>

<style scoped>
.loading-screen {
  position: fixed;
  inset: 0;
  z-index: var(--z-loading);
  display: grid;
  place-items: center;
  background: var(--bg-canvas);
  /* Hidden (and not catching clicks) for the first 0.3s: a short wait neither flashes nor blocks the page */
  opacity: 0;
  visibility: hidden;
  animation: loading-in 0.3s ease 0.3s forwards;
}

.loading-fade-leave-active {
  transition: opacity 0.15s ease;
  pointer-events: none;
}

.loading-fade-leave-to {
  opacity: 0 !important;
}

@keyframes loading-in {
  to {
    opacity: 1;
    visibility: visible;
  }
}
</style>
