<script setup>
import { ref } from 'vue';
import ContextMenuPanel from './ContextMenuPanel.vue';

/**
 * Context menu with a trigger: the slot sits inside a <button> that gets
 * the attributes passed to the component (class, aria-label...). A click opens
 * and closes it; ↓ on the trigger opens it too. The rest is ContextMenuPanel's.
 */
defineOptions({ inheritAttrs: false });

defineProps({
  items: { type: Array, required: true },
  // Preferred side relative to the trigger (flips if it does not fit)
  placement: { type: String, default: 'bottom-start' },
  title: { type: String, default: '' },
});

const triggerEl = ref(null);
const isOpen = ref(false);

const onTriggerKeydown = (event) => {
  if (event.key !== 'ArrowDown' || isOpen.value) return;
  event.preventDefault();
  isOpen.value = true;
};
</script>

<template>
  <button
    ref="triggerEl"
    type="button"
    class="menu-trigger"
    v-bind="$attrs"
    aria-haspopup="menu"
    :aria-expanded="isOpen"
    @click="isOpen = !isOpen"
    @keydown="onTriggerKeydown"
  >
    <slot :open="isOpen" />
  </button>

  <ContextMenuPanel
    v-model:open="isOpen"
    :anchor="triggerEl"
    :items="items"
    :placement="placement"
    :title="title"
  />
</template>

<style scoped>
.menu-trigger {
  appearance: none;
  display: inline-flex;
  margin: 0;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: inherit;
  cursor: pointer;
  border-radius: var(--radius-sm);
}

.menu-trigger:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 3px;
}
</style>
