<script setup>
import { watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useNodeMenu } from '@/core/content/useNodeMenu';
import { useNodeMenuHost } from '@/shared/composables/useNodeMenuHost';
import ContextMenuPanel from '@/shared/components/ui/menu/ContextMenuPanel.vue';

/**
 * Node menu for the wikilinks in rendered HTML (n10), mounted once in App.vue.
 * Switching node with the menu open recreates the panel (key), which opens again
 * from the new trigger.
 */
const { nodeId, sourceId, anchor, isOpen, session, close } = useNodeMenuHost();

// A language change rebuilds the text HTML: the button the menu was anchored on is gone
const { t, locale } = useI18n();
watch(locale, close);

// The node of the page holding the text does not show in its own menu
const items = useNodeMenu(() => nodeId.value || '', {
  exclude: () => (sourceId.value ? [sourceId.value] : []),
});

// Other text triggers do not count as a click outside: clicking them switches the menu
const IGNORE = ['[data-node]'];
</script>

<template>
  <ContextMenuPanel
    v-if="anchor && items.length"
    :key="session"
    v-model:open="isOpen"
    :anchor="anchor"
    :items="items"
    :ignore="IGNORE"
    :title="t('node_menu.title')"
  />
</template>
