<script setup>
import { useI18n } from 'vue-i18n';
import { useNodeMenu } from '@/core/content/useNodeMenu';
import ContextMenu from '@/shared/components/ui/menu/ContextMenu.vue';

/**
 * Menu of a graph node (n4/n5): the slot is the trigger and the options are what
 * points to the node (projects, research, certifications...).
 *
 * Usage: <NodeMenu id="vue" placement="bottom" class="..."><img ... /></NodeMenu>
 * Attributes (class, aria-label) go to the trigger button.
 * With no options, the slot shows on its own, without a button.
 */
defineOptions({ inheritAttrs: false });

const props = defineProps({
  id: { type: String, required: true },
  // Group types and order; defaults to NODE_MENU_TYPES (core/content/nodeMenu.ts)
  types: { type: Array, default: undefined },
  placement: { type: String, default: 'bottom-start' },
  // Nodes left out of the menu (e.g. the page the menu is on)
  exclude: { type: Array, default: () => [] },
});

const { t } = useI18n();
const items = useNodeMenu(() => props.id, {
  types: props.types,
  exclude: () => props.exclude,
});
</script>

<template>
  <ContextMenu
    v-if="items.length"
    :items="items"
    :placement="placement"
    :title="t('node_menu.title')"
    v-bind="$attrs"
  >
    <template #default="slotProps"><slot v-bind="slotProps" /></template>
  </ContextMenu>
  <slot v-else :open="false" />
</template>
