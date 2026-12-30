<script setup>
import { computed, ref, useId } from 'vue';
import { useI18n } from 'vue-i18n';
import { useDraggableScroll } from '@/shared/composables/useDraggableScroll';
import BaseDialog from '@/shared/components/ui/BaseDialog.vue';
import TestimonialCard from './TestimonialCard.vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

const { t, tm } = useI18n();
const { containerRef, isDragging, startDrag, stopDrag, moveDrag } =
  useDraggableScroll();

// The track takes focus, so the keyboard scrolls it too (n33)
const titleId = useId();

const testimonials = computed(() => tm('testimonials_section.list'));
const scrollAmount = 400;

// The position, not the item: the open testimonial follows a change of language
const dialogNameId = useId();
const openIndex = ref(null);
const current = computed(() => testimonials.value[openIndex.value] ?? null);

const scrollLeft = () => {
  containerRef.value?.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
};
const scrollRight = () => {
  containerRef.value?.scrollBy({ left: scrollAmount, behavior: 'smooth' });
};
</script>

<template>
  <section class="testimonials-container">
    <div class="header-wrapper">
      <h2 :id="titleId" class="section-title">
        {{ t('testimonials_section.title') }}
      </h2>

      <div class="controls-top">
        <button
          class="nav-btn"
          :aria-label="t('testimonials_section.prev')"
          @click="scrollLeft"
        >
          <ChevronLeft :size="20" />
        </button>
        <button
          class="nav-btn"
          :aria-label="t('testimonials_section.next')"
          @click="scrollRight"
        >
          <ChevronRight :size="20" />
        </button>
      </div>
    </div>

    <div
      ref="containerRef"
      class="carousel-track"
      :class="{ active: isDragging }"
      tabindex="0"
      role="region"
      :aria-labelledby="titleId"
      @mousedown="startDrag"
      @mouseleave="stopDrag"
      @mouseup="stopDrag"
      @mousemove="moveDrag"
      @touchstart="startDrag"
      @touchmove="moveDrag"
      @touchend="stopDrag"
    >
      <TestimonialCard
        v-for="(item, index) in testimonials"
        :key="item.id"
        :testimonial="item"
        @expand="openIndex = index"
      />
    </div>

    <BaseDialog
      :open="Boolean(current)"
      :labelledby="dialogNameId"
      flush
      @close="openIndex = null"
    >
      <TestimonialCard
        v-if="current"
        :testimonial="current"
        :name-id="dialogNameId"
        expanded
      />
    </BaseDialog>
  </section>
</template>

<style scoped>
.testimonials-container {
  padding: var(--spacing-2xl) 0;
  width: 100%;
}

.header-wrapper {
  max-width: 1400px;
  margin: 0 auto var(--spacing-lg) auto;
  padding: 0 var(--spacing-xl);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  font-family: var(--font-body);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--text-secondary);
  max-width: 600px;
}

.controls-top {
  display: flex;
  gap: 0.75rem;
}

.nav-btn {
  background: var(--bg-surface-1);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  width: 42px;
  height: 42px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.nav-btn:hover {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--text-on-primary);
  transform: scale(1.05);
}

.carousel-track {
  display: flex;
  gap: var(--spacing-lg);
  overflow-x: auto;
  /* Room for the card's lift and shadow on hover: with overflow-x: auto the
     y axis clips too. The negative margin gives the space back to the layout. */
  padding: 1.5rem var(--spacing-xl) 3rem var(--spacing-xl);
  margin: -1.5rem 0 -2rem;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  scrollbar-width: none;
  cursor: grab;
}

.carousel-track.active {
  cursor: grabbing;
  scroll-snap-type: none;
}

.carousel-track::-webkit-scrollbar {
  display: none;
}

@media (max-width: 768px) {
  .header-wrapper {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .controls-top {
    display: none;
  }

  .carousel-track {
    padding: 1.5rem var(--spacing-md) 3rem var(--spacing-md);
  }
}
</style>
