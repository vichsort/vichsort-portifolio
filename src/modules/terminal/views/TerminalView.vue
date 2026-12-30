<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useFullscreen, useMediaQuery } from '@vueuse/core';
import TerminalWindow from '../components/TerminalWindow.vue';
import TerminalMobileDemo from '../components/TerminalMobileDemo.vue';
import { useTerminal } from '../composables/useTerminal';
import { navigateWithTransition } from '@/shared/composables/useViewTransition';

/**
 * /terminal: only the window, filling the screen (route with meta.bare, no navbar or footer).
 * Red ends the session and goes back to the terminal section on the home page; yellow
 * goes back keeping the session; green toggles the browser's full screen.
 * Theme and language change through the theme and lang commands.
 * On phones, the demo video and the way back to the site (t13).
 */
const { t } = useI18n();
const router = useRouter();
const { reset } = useTerminal();
const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();
const isMobile = useMediaQuery('(max-width: 768px)');

// The window "shrinks" back to its place on the home page
const backToHome = () =>
  navigateWithTransition(
    router,
    { path: '/', hash: '#terminal' },
    { waitFor: 'terminal', center: true },
  );

const endSession = () => {
  reset();
  backToHome();
};

const maximizeLabel = computed(() =>
  t(
    isFullscreen.value
      ? 'terminal.window.exit_fullscreen'
      : 'terminal.window.fullscreen',
  ),
);
</script>

<template>
  <main
    id="terminal-page"
    class="terminal-page"
    :class="{ 'is-mobile': isMobile }"
  >
    <template v-if="isMobile">
      <!-- The window has its own title; the demo has none (n36) -->
      <h1 class="sr-only">{{ t('nav.terminal') }}</h1>
      <TerminalMobileDemo show-back @back="backToHome" />
    </template>
    <TerminalWindow
      v-else
      :close-label="t('terminal.window.end_session')"
      :minimize-label="t('terminal.window.minimize')"
      :maximize-label="maximizeLabel"
      @close="endSession"
      @minimize="backToHome"
      @maximize="toggleFullscreen"
    />
  </main>
</template>

<style scoped>
.terminal-page {
  position: fixed;
  inset: 0;
  display: flex;
  padding: clamp(0.5rem, 2vw, 1.5rem);
  background-color: var(--bg-canvas);
  box-sizing: border-box;
}

.terminal-page.is-mobile {
  position: static;
  min-height: 100vh;
  align-items: center;
  padding: var(--spacing-lg) var(--spacing-md);
}
</style>
