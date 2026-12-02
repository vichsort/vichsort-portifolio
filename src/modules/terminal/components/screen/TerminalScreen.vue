<script setup>
import { ref, watch, nextTick } from 'vue';
import TerminalHistory from './TerminalHistory.vue';
import TerminalPrompt from './TerminalPrompt.vue';
import OutputBanner from '../outputs/OutputBanner.vue';

const props = defineProps({
  history: {
    type: Array,
    default: () => [],
  },
  cwd: {
    type: String,
    required: true,
  },
  user: {
    type: String,
    required: true,
  },
  host: {
    type: String,
    required: true,
  },
  modelValue: {
    type: String,
    default: '',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  welcomeMessage: {
    type: String,
    default: '',
  },
  // Banner ASCII do topo (sorteado pela sessão)
  banner: {
    type: String,
    default: '',
  },
  // Foca o prompt ao montar; desligado na janela da home, para não rolar a página até ela
  autofocus: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits([
  'submit',
  'update:modelValue',
  'history-prev',
  'history-next',
  'complete',
  'interrupt',
  'clear-screen',
]);

const screenRef = ref(null);
const promptRef = ref(null);

const scrollToBottom = () => {
  nextTick(() => {
    if (screenRef.value) {
      screenRef.value.scrollTop = screenRef.value.scrollHeight;
    }
  });
};

const handleScreenClick = () => {
  // Clicar para selecionar texto não pode devolver o foco ao prompt
  const selection = window.getSelection();
  if (selection && selection.toString().length > 0) {
    return;
  }
  promptRef.value?.focus();
};

watch(
  () => props.history.length,
  () => {
    scrollToBottom();
  },
);

defineExpose({
  focus: () => promptRef.value?.focus(),
  scrollToBottom,
});
</script>

<template>
  <div
    ref="screenRef"
    class="terminal-screen"
    tabindex="-1"
    @click="handleScreenClick"
  >
    <div class="terminal-welcome">
      <OutputBanner v-if="banner" :content="banner" />
      <pre v-if="welcomeMessage" class="welcome-text">{{ welcomeMessage }}</pre>
    </div>

    <TerminalHistory :history="history" />

    <TerminalPrompt
      ref="promptRef"
      :cwd="cwd"
      :user="user"
      :host="host"
      :model-value="modelValue"
      :disabled="disabled"
      :autofocus="autofocus"
      @update:model-value="(val) => emit('update:modelValue', val)"
      @submit="(cmd) => emit('submit', cmd)"
      @history-prev="emit('history-prev')"
      @history-next="emit('history-next')"
      @complete="emit('complete')"
      @interrupt="emit('interrupt')"
      @clear-screen="emit('clear-screen')"
    />
  </div>
</template>

<style scoped>
.terminal-screen {
  flex: 1;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  padding: 1.5rem;
  background-color: var(--bg-canvas);
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-sizing: border-box;
  scroll-behavior: smooth;
}

.terminal-welcome {
  margin-bottom: 0.5rem;
}

.welcome-text {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--text-muted);
  white-space: pre-wrap;
  line-height: 1.6;
}
</style>
