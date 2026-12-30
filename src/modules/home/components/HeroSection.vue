<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useContent } from '@/core/content/useContent';
import { useIntersectionObserver } from '@vueuse/core';
import { useAsciiField } from '@/shared/composables/useAsciiField';
import { useHeroPresence } from '@/shared/composables/useHeroPresence';
import { NEON_TOKENS } from '@/shared/ascii/neonTokens';
import { createHeroLayers } from '../hero/heroField';
import HeroAsciiTitle from './hero/HeroAsciiTitle.vue';
import NodeMenu from '@/shared/components/node/NodeMenu.vue';
import NeatWordmark from '@/shared/components/ui/NeatWordmark.vue';
import vitorArt from '../ascii/vitor.txt?raw';

// The period of "VITOR." in the 4max style
const TITLE_DOT = 'db\nYP';

const { t } = useI18n();
const { collection, label } = useContent();

// Roles in collection order; the punctuation belongs to the presentation, not the content
// (and stays outside the role menu trigger)
const roles = computed(() => {
  const items = collection('hero-roles').flatMap((g) => g.items);
  return items.map((role, i) => ({
    id: role.id,
    name: label(role.id),
    punctuation: i === items.length - 1 ? '.' : ',',
  }));
});

const props = defineProps({
  currentTheme: {
    type: String,
    default: 'dark',
  },
});

const logoSrc = computed(() => {
  return props.currentTheme === 'dark'
    ? '/images/neat-logo-dark.png'
    : '/images/neat-logo-light.png';
});

const fieldCanvas = ref(null);
const { active, motion } = useAsciiField(fieldCanvas, {
  tokens: NEON_TOKENS,
  createLayers: createHeroLayers,
});

// Tells the navbar while the hero is behind it (the top 5% band of the screen)
const heroSection = ref(null);
const { setHeroActive } = useHeroPresence();
useIntersectionObserver(
  heroSection,
  ([entry]) => setHeroActive(entry?.isIntersecting ?? false),
  { rootMargin: '0px 0px -95% 0px' },
);
onBeforeUnmount(() => setHeroActive(false));
</script>

<template>
  <section ref="heroSection" class="hero-container">
    <canvas ref="fieldCanvas" class="hero-field" aria-hidden="true"></canvas>

    <div class="hero-branding" data-ascii-safe>
      <img :src="logoSrc" :alt="t('common.logo_alt')" class="brand-logo" />
    </div>

    <div class="hero-content">
      <p class="intro-text" data-ascii-safe>{{ t('hero.introduction') }}</p>

      <h1 class="main-title" data-ascii-safe>
        <NeatWordmark class="sr-only" />
        <HeroAsciiTitle
          :art="vitorArt"
          :accent="TITLE_DOT"
          :active="active"
          :motion="motion"
        />
      </h1>

      <div class="roles-container" data-ascii-safe>
        <p v-for="role in roles" :key="role.id" class="role-line">
          <NodeMenu :id="role.id" class="role-trigger">{{
            role.name
          }}</NodeMenu>{{ role.punctuation }}
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-container {
  position: relative;
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: var(--spacing-xl);
  overflow: hidden;
  background:
    radial-gradient(
      circle at 10% 20%,
      var(--primary-subtle) 0%,
      transparent 40%
    ),
    radial-gradient(
      circle at 90% 80%,
      var(--accent-subtle) 0%,
      transparent 50%
    ),
    linear-gradient(180deg, var(--hero-bg-top) 0%, var(--hero-bg-bottom) 100%);
}

/* CRT scanlines: above the canvas, below the content */
.hero-container::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: repeating-linear-gradient(
    to bottom,
    transparent 0 2px,
    var(--hero-scanline) 2px 3px
  );
}

.hero-field {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}

.hero-branding {
  position: relative;
  z-index: 2;
  align-self: flex-start;
}

.brand-logo {
  width: 120px;
  height: auto;
  display: block;
}

.hero-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  flex: 1;
  z-index: 10;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.intro-text {
  font-family: var(--font-body);
  font-size: var(--text-lg);
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-sm);
  letter-spacing: 0.5px;
}

.main-title {
  margin: 0;
  line-height: 1;
}

.roles-container {
  margin-top: var(--spacing-md);
  font-family: var(--font-body);
  font-size: clamp(1.1rem, 2.5vw, 1.6rem);
  font-style: italic;
  color: var(--text-secondary);
  line-height: 1.3;
}

.role-line {
  margin-bottom: 0.2rem;
}

/* Clickable role (n5): subtle underline that lights up on hover and while the menu is open */
.role-line :deep(.role-trigger) {
  text-decoration: underline;
  text-decoration-color: transparent;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
  transition:
    color var(--transition-fast),
    text-decoration-color var(--transition-fast);
}

.role-line :deep(.role-trigger:hover),
.role-line :deep(.role-trigger[aria-expanded='true']) {
  color: var(--text-primary);
  text-decoration-color: var(--primary);
}

@media (max-width: 768px) {
  .hero-container {
    padding: var(--spacing-md);
  }
}
</style>
