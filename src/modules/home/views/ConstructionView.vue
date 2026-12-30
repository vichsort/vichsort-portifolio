<script setup>
import { useI18n } from 'vue-i18n';
import { useTheme } from '@/shared/composables/useTheme';
import HeroSection from '../components/HeroSection.vue';

// The page master served at / while the portfolio was built here. Kept as a route so the
// merge into master stays clean and the page can still be checked
const { t } = useI18n();
const { theme } = useTheme();
</script>

<template>
  <main class="under-construction">
    <HeroSection :current-theme="theme" />

    <div class="construction-badge surface-card" role="status">
      <span class="badge-title"
        >{{ t('construction.title')
        }}<span class="cursor" aria-hidden="true">_</span></span
      >
      <span class="badge-subtitle">{{ t('construction.subtitle') }}</span>
    </div>
  </main>
</template>

<style scoped>
.under-construction {
  position: relative;
}

.construction-badge {
  position: absolute;
  top: var(--spacing-lg, 2rem);
  right: var(--spacing-lg, 2rem);
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem 1.25rem;
  border-radius: var(--radius-lg, 16px);
  max-width: 280px;
}

.badge-title {
  /* The arcade font has no accented capitals (the A with tilde of "construcao") */
  font-family: var(--font-body);
  font-weight: 800;
  font-size: 1.05rem;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--primary-text);
}

.badge-subtitle {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.cursor {
  animation: blink 1s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cursor {
    animation: none;
  }
}

@media (max-width: 640px) {
  .construction-badge {
    top: auto;
    bottom: var(--spacing-md, 1.25rem);
    left: var(--spacing-md, 1.25rem);
    right: var(--spacing-md, 1.25rem);
    max-width: none;
  }
}
</style>
