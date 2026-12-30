<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import MacWindowFrame from '@/shared/components/ui/MacWindowFrame.vue';
import TerminalScreen from './screen/TerminalScreen.vue';
import MatrixRain from './screen/MatrixRain.vue';
import GlitchOverlay from './screen/GlitchOverlay.vue';
import { useTerminal } from '../composables/useTerminal';

/**
 * The terminal inside the macOS window, bound to the single session (useTerminal):
 * the home window and the /terminal page window show the same terminal.
 *
 * The buttons are only passed up (close, minimize, maximize), with labels from
 * the parent: what each one does depends on where the window is.
 * The view-transition-name links both windows in the animated page change.
 *
 * Foreground processes (session.running) cover the screen: the matrix rain
 * and the rm -rf / glitch. When they end, focus goes back to the prompt.
 */
const props = defineProps({
  closeLabel: { type: String, required: true },
  minimizeLabel: { type: String, required: true },
  maximizeLabel: { type: String, required: true },
  // Focuses the prompt on mount (off on the home page, so the page does not scroll)
  autofocus: { type: Boolean, default: true },
});

const emit = defineEmits(['close', 'minimize', 'maximize']);

const session = useTerminal();
const {
  user,
  host,
  input,
  history,
  displayPath,
  isExecuting,
  running,
  banner,
  welcome,
} = session;

const title = computed(() => `${user}@${host}: ${displayPath.value}`);

const screen = ref(null);

// After a process, focus goes back to the prompt; only once the command ends, because
// until then the prompt is disabled and takes no focus
let hadProcess = false;
watch(running, (current) => {
  if (current) hadProcess = true;
});
watch(isExecuting, (executing) => {
  if (executing || !hadProcess) return;
  hadProcess = false;
  nextTick(() => screen.value?.focus());
});

defineExpose({ focus: () => screen.value?.focus() });
</script>

<template>
  <MacWindowFrame
    class="terminal-window"
    :title="title"
    :close-label="props.closeLabel"
    :minimize-label="props.minimizeLabel"
    :maximize-label="props.maximizeLabel"
    @close="emit('close')"
    @minimize="emit('minimize')"
    @maximize="emit('maximize')"
  >
    <div
      class="screen-stack"
      :class="{ 'is-glitching': running?.name === 'glitch' }"
    >
      <TerminalScreen
        ref="screen"
        v-model="input"
        class="terminal-window-screen"
        :history="history"
        :cwd="displayPath"
        :user="user"
        :host="host"
        :disabled="isExecuting"
        :banner="banner"
        :welcome-message="welcome"
        :autofocus="props.autofocus"
        @submit="session.execute"
        @history-prev="session.historyPrev"
        @history-next="session.historyNext"
        @complete="session.complete"
        @interrupt="session.interrupt"
        @clear-screen="session.clear"
      />
      <MatrixRain v-if="running?.name === 'matrix'" @exit="session.kill()" />
      <GlitchOverlay v-if="running?.name === 'glitch'" />
    </div>
  </MacWindowFrame>
</template>

<style scoped>
.terminal-window {
  height: 100%;
  view-transition-name: terminal-window;
}

.screen-stack {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

.terminal-window-screen {
  flex: 1;
  min-height: 0;
}

/* rm -rf /: the screen shakes and the colors split (only runs with motion allowed) */
.screen-stack.is-glitching {
  animation: glitch-shake 0.18s steps(2) infinite;
}

.screen-stack.is-glitching::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 11;
  pointer-events: none;
  mix-blend-mode: screen;
  background:
    linear-gradient(
      transparent 0 46%,
      var(--neon-magenta) 46% 48%,
      transparent 48% 100%
    ),
    linear-gradient(
      transparent 0 71%,
      var(--neon-cyan) 71% 72%,
      transparent 72% 100%
    );
  opacity: 0.35;
  animation: glitch-bands 0.4s steps(3) infinite;
}

@keyframes glitch-shake {
  0% {
    transform: translate(0, 0);
    filter: none;
  }
  25% {
    transform: translate(-3px, 1px);
    filter: hue-rotate(40deg);
  }
  50% {
    transform: translate(2px, -2px);
    filter: invert(0.08);
  }
  75% {
    transform: translate(-1px, 2px);
    filter: hue-rotate(-30deg);
  }
  100% {
    transform: translate(0, 0);
    filter: none;
  }
}

@keyframes glitch-bands {
  0% {
    transform: translateY(-30%);
  }
  50% {
    transform: translateY(20%);
  }
  100% {
    transform: translateY(45%);
  }
}
</style>
