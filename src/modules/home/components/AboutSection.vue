<script setup>
import { ref, computed } from 'vue';
import { useElementSize, useWindowSize } from '@vueuse/core';
import { useScrollProgress } from '@/shared/composables/useScrollProgress';
import { useI18n } from 'vue-i18n';
import AuraSurface from '@/shared/components/ui/AuraSurface.vue';

const { t } = useI18n();

const containerRef = ref(null);
const { progress } = useScrollProgress(containerRef);

// Text taller than the screen (mobile, enlarged font): the section grows with it,
// scrolls to the end and only then pins (negative top), instead of cutting the text
const stickyRef = ref(null);
const { height: stickyHeight } = useElementSize(stickyRef, undefined, {
  box: 'border-box',
});
const { height: viewportHeight } = useWindowSize();
const stickyStyle = computed(() => ({
  top: `${Math.min(0, viewportHeight.value - stickyHeight.value)}px`,
}));
const containerStyle = computed(() => ({
  height: `max(250vh, ${stickyHeight.value}px + 150vh)`,
}));

const slides = [
  {
    id: 1,
    textKey: 'about.slide1',
    hasAction: false,
  },
  {
    id: 2,
    textKey: 'about.slide2',
    hasAction: true,
  },
];

const currentSlideIndex = computed(() => {
  return progress.value < 0.5 ? 0 : 1;
});

const currentSlide = computed(() => slides[currentSlideIndex.value]);

const barHeight = computed(() => {
  return Math.max(10, Math.min(progress.value * 100, 100)) + '%';
});
</script>

<template>
  <section ref="containerRef" class="scroll-container" :style="containerStyle">
    <div ref="stickyRef" class="sticky-wrapper" :style="stickyStyle">
      <!-- Aura island (docs/design.md, 4.E): the rings start at the title and fade
           away from the text; the scroll opens them -->
      <div class="aura-island">
        <AuraSurface :progress="progress" />

        <div class="content-left">
          <div class="progress-track" aria-hidden="true">
            <div class="progress-fill" :style="{ height: barHeight }"></div>
          </div>

          <div class="text-area" data-aura-safe>
            <transition name="fade" mode="out-in">
              <div :key="currentSlide.id" class="slide-content">
                <p class="bio-text">
                  {{ t(currentSlide.textKey) }}
                </p>

                <router-link
                  v-if="currentSlide.hasAction"
                  to="/gallery"
                  class="action-btn"
                >
                  {{ t('about.button') }} &rarr;
                </router-link>
              </div>
            </transition>
          </div>
        </div>

        <div class="content-right">
          <div class="title-group" data-aura-core data-aura-safe>
            <span class="small-label">{{ t('about.small') }}</span>
            <h2 class="section-title">
              {{ t('about.big')
              }}<span class="highlight">{{ t('about.highlight') }}</span>
            </h2>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.scroll-container {
  height: 250vh;
  position: relative;
}

.sticky-wrapper {
  position: sticky;
  top: 0;
  min-height: 100vh;
  width: 100%;
  display: flex;
  background-color: var(--bg-canvas);
  padding: var(--spacing-md);
}

.aura-island {
  position: relative;
  isolation: isolate;
  flex: 1;
  display: flex;
  overflow: hidden;
  padding: var(--spacing-xl);
  border: 1px solid var(--aura-border);
  border-radius: var(--radius-lg);
  background-color: var(--aura-bg);
}

.content-left {
  flex: 1;
  display: flex;
  align-items: center;
  position: relative;
  padding-right: var(--spacing-lg);
}

.progress-track {
  flex-shrink: 0;
  width: 4px;
  height: 260px;
  background-color: var(--aura-line);
  margin-right: var(--spacing-lg);
  position: relative;
  border-radius: var(--radius-full);
}

.progress-fill {
  width: 100%;
  background: linear-gradient(
    to bottom,
    var(--aura-mid),
    var(--aura-warm),
    var(--aura-hot)
  );
  position: absolute;
  top: 0;
  left: 0;
  border-radius: var(--radius-full);
  box-shadow: 0 0 12px color-mix(in srgb, var(--aura-warm) 60%, transparent);
  transition: height 0.1s linear;
}

.text-area {
  max-width: 580px;
}

.bio-text {
  font-family: var(--font-body);
  font-size: var(--text-lg);
  line-height: 1.7;
  color: var(--aura-text-secondary);
  margin-bottom: var(--spacing-lg);
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background-color: var(--primary);
  color: var(--text-on-primary);
  padding: 0.75rem 2.5rem;
  border-radius: var(--radius-full);
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-glow);
}

.action-btn:hover {
  background-color: var(--primary-hover);
  transform: translateY(-2px);
}

.content-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
}

.title-group {
  text-align: right;
}

.small-label {
  display: block;
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--aura-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: var(--spacing-xs);
}

/* RGB split on the title, like the edges of the rings */
.section-title {
  font-family: var(--font-heading);
  font-size: clamp(2.5rem, 5vw, 4.5rem);
  line-height: 1;
  text-transform: uppercase;
  color: var(--aura-text);
  text-shadow: var(--aura-title-shadow);
}

.highlight {
  color: var(--aura-highlight);
}

.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.4s ease,
    transform 0.4s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(15px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-15px);
}

@media (max-width: 768px) {
  .sticky-wrapper {
    padding: var(--spacing-xs);
  }

  .aura-island {
    flex-direction: column-reverse;
    justify-content: center;
    gap: var(--spacing-xl);
    padding: var(--spacing-xl) var(--spacing-md);
  }

  .content-left {
    flex: 0;
    padding-right: 0;
  }

  .content-right {
    flex: 0;
    align-items: flex-start;
  }

  .title-group {
    text-align: left;
  }

  .section-title {
    font-size: 2.5rem;
  }

  .progress-track {
    height: 120px;
    margin-right: var(--spacing-md);
  }
}
</style>
