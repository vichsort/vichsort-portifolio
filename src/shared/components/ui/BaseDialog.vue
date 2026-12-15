<script setup>
import { onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { X } from 'lucide-vue-next';

// Native <dialog> opened with showModal(): the browser moves focus inside, makes the
// page inert, closes on Esc and returns focus to what opened it. The parent owns the
// open state (a ref, or the route hash in useHashDialog), so every way out goes through `close`
const props = defineProps({
  open: { type: Boolean, default: false },
  /** Id of the element that names the dialog (its title). */
  labelledby: { type: String, required: true },
  /** No padding: the content brings its own and reaches the edges. */
  flush: { type: Boolean, default: false },
});

const emit = defineEmits(['close']);

const { t } = useI18n();
const dialog = ref(null);

const sync = (open) => {
  const el = dialog.value;
  if (!el) return;
  if (open && !el.open) el.showModal();
  if (!open && el.open) el.close();
};

onMounted(() => sync(props.open));
watch(() => props.open, sync, { flush: 'post' });

// Esc: the parent closes it, so the route and the dialog never disagree. Chrome may
// still close it on a second Esc without asking (close watcher); `close` catches that
const onClosed = () => {
  if (props.open) emit('close');
};
</script>

<template>
  <!-- The click on the dialog itself is the backdrop: the content fills the box -->
  <dialog
    ref="dialog"
    class="base-dialog"
    :aria-labelledby="labelledby"
    @cancel.prevent="emit('close')"
    @close="onClosed"
    @click.self="emit('close')"
  >
    <div class="dialog-box" :class="{ 'is-flush': flush }">
      <button
        type="button"
        class="dialog-close"
        :aria-label="t('common.close')"
        :title="t('common.close')"
        @click="emit('close')"
      >
        <X :size="18" aria-hidden="true" />
      </button>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
.base-dialog {
  width: min(640px, calc(100% - 2 * var(--spacing-md)));
  max-height: min(85dvh, 760px);
  margin: auto;
  padding: 0;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  background-color: var(--bg-surface-elevated);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  color: var(--text-primary);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.base-dialog[open] {
  display: flex;
  animation: dialog-in var(--transition-base);
}

.base-dialog::backdrop {
  background-color: var(--backdrop);
}

.base-dialog[open]::backdrop {
  animation: backdrop-in var(--transition-base);
}

.dialog-box {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: var(--spacing-lg);
}

.dialog-close {
  position: absolute;
  z-index: 1;
  top: var(--spacing-md);
  right: var(--spacing-md);
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  transition:
    color var(--transition-fast),
    background-color var(--transition-fast);
}

.dialog-close:hover {
  color: var(--primary);
  background-color: var(--primary-subtle);
}

/* The global no-motion rule does not reach ::backdrop */
.motion-off .base-dialog::backdrop {
  animation: none;
}

@keyframes dialog-in {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
}

@keyframes backdrop-in {
  from {
    opacity: 0;
  }
}

@media (max-width: 768px) {
  .dialog-box {
    padding: var(--spacing-lg) var(--spacing-md);
  }
}

.dialog-box.is-flush {
  padding: 0;
}
</style>
