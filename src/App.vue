<script setup>
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useTheme } from '@/shared/composables/useTheme';
import { useSettings } from '@/shared/composables/useSettings';
import TheNavbar from '@/shared/components/layout/TheNavbar.vue';
import SettingsSidebar from '@/shared/components/layout/SettingsSidebar.vue';
import TheFooter from '@/shared/components/layout/TheFooter.vue';
import NodeMenuHost from '@/shared/components/node/NodeMenuHost.vue';
import PartialTranslationNotice from '@/shared/components/ui/PartialTranslationNotice.vue';
import LoadingScreen from '@/shared/components/ui/LoadingScreen.vue';
import { isViewTransitioning } from '@/shared/composables/useViewTransition';

const route = useRoute();

const { initTheme, listenToSystemChanges } = useTheme();
const { initSettings } = useSettings();

onMounted(() => {
  initTheme();
  initSettings();
  listenToSystemChanges();
});
</script>

<template>
  <!-- Routes with meta.bare (the terminal) take the whole screen -->
  <TheNavbar v-if="!route.meta.bare" />
  <SettingsSidebar />

  <!-- In an animated swap (View Transition) the transition itself animates: the page fade
       steps aside (no CSS and no out-in, so the swap is immediate and waits for no frames,
       which the View Transition pauses) -->
  <router-view v-slot="{ Component }">
    <transition
      name="page-fade"
      :mode="isViewTransitioning ? 'default' : 'out-in'"
      :css="!isViewTransitioning"
    >
      <component :is="Component" />
    </transition>
  </router-view>

  <TheFooter v-if="!route.meta.bare" />

  <!-- Node menu for wikilinks inside texts (v-content-links) -->
  <NodeMenuHost />

  <!-- In es and it, a notice that part of the content shows in English (outside the terminal) -->
  <PartialTranslationNotice v-if="!route.meta.bare" />

  <!-- Slow navigation or language change (page chunk, content texts) -->
  <LoadingScreen />
</template>

<style>
/* The old page leaves at once (no transition, so out-in does not wait) and only the new one
   animates in: with an animated exit, every click waited half a second before showing anything */
.page-fade-enter-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
</style>
