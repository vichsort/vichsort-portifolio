<script setup>
import { ref } from 'vue';

/**
 * macOS window frame: title bar with the three buttons and the content in the
 * slot. It only draws and reports clicks; what each button does is up to the caller
 * (the README on the overview page collapses and maximizes; the terminal restarts, minimizes and expands).
 *
 * Attributes (class, role, aria-*, style) go to the window.
 */
defineProps({
  title: { type: String, default: '' },
  // Accessible labels of each button (aria-label and title)
  closeLabel: { type: String, required: true },
  minimizeLabel: { type: String, required: true },
  maximizeLabel: { type: String, required: true },
  // aria-pressed of the green button, when it toggles a state (e.g. maximized)
  maximizePressed: { type: Boolean, default: undefined },
});

const emit = defineEmits(['close', 'minimize', 'maximize', 'titlebar-click']);

const maximizeButton = ref(null);

defineExpose({
  focusMaximize: () => maximizeButton.value?.focus(),
});
</script>

<template>
  <div class="mac-window">
    <div class="mac-titlebar" @click="emit('titlebar-click')">
      <div class="window-controls">
        <button
          type="button"
          class="control-dot close-dot"
          :aria-label="closeLabel"
          :title="closeLabel"
          @click.stop="emit('close')"
        ></button>
        <button
          type="button"
          class="control-dot minimize-dot"
          :aria-label="minimizeLabel"
          :title="minimizeLabel"
          @click.stop="emit('minimize')"
        ></button>
        <button
          ref="maximizeButton"
          type="button"
          class="control-dot maximize-dot"
          :aria-label="maximizeLabel"
          :title="maximizeLabel"
          :aria-pressed="maximizePressed"
          @click.stop="emit('maximize')"
        ></button>
      </div>

      <div class="window-title">
        <span class="file-name">{{ title }}</span>
      </div>

      <div class="window-actions-spacer" aria-hidden="true"></div>
    </div>

    <slot />
  </div>
</template>

<style scoped>
.mac-window {
  border-radius: var(--radius-lg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-surface-1);
  width: 100%;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.mac-titlebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  padding: 0.85rem 1.25rem;
  background-color: var(--bg-surface-2);
  border-bottom: 1px solid var(--border-subtle);
  user-select: none;
  transition: border-color var(--transition-base);
}

/* Each button is a 24px target (WCAG 2.5.8, n35) with the 11px dot drawn in the
   middle; the negative margins keep the bar's height and the first dot's place */
.window-controls {
  display: flex;
  align-items: center;
  width: 72px;
  margin: -6.5px 0 -6.5px -6.5px;
}

.control-dot {
  --dot: transparent;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: none;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.control-dot::before {
  content: '';
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background-color: var(--dot);
  box-shadow: 0 0 4px color-mix(in srgb, var(--dot) 40%, transparent);
  transition:
    transform var(--transition-fast),
    filter var(--transition-fast);
}

.control-dot:hover::before {
  transform: scale(1.2);
  filter: brightness(1.1);
}

.control-dot:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: -4.5px;
}

.close-dot {
  --dot: var(--mac-close);
}

.minimize-dot {
  --dot: var(--mac-minimize);
}

.maximize-dot {
  --dot: var(--mac-maximize);
}

.window-title {
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  color: var(--text-muted);
  letter-spacing: 0.5px;
  text-align: center;
  flex: 1;
}

.file-name {
  color: var(--text-secondary);
}

.window-actions-spacer {
  width: 65.5px;
}
</style>
