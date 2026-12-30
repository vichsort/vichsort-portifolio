<script setup>
import { onMounted, ref, useId, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useResizeObserver } from '@vueuse/core';
import { Quote } from 'lucide-vue-next';

const props = defineProps({
  testimonial: { type: Object, required: true },
  /** In the dialog: the whole text, larger, with no surface of its own. */
  expanded: { type: Boolean, default: false },
  /** Id of the name, when something outside the card points to it. */
  nameId: { type: String, default: undefined },
});

defineEmits(['expand']);

const { t, rt } = useI18n();

const ownId = useId();
const moreId = useId();

// A text of up to 4 lines fits whole; a longer one shows 3 and the button takes the
// fourth, so every card keeps the same height
const MAX_LINES = 4;
const quote = ref(null);
const isLong = ref(false);

const measure = () => {
  const el = quote.value;
  if (!el || props.expanded) return;
  // scrollHeight counts the lines the clamp hides
  const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
  isLong.value = Math.round(el.scrollHeight / lineHeight) > MAX_LINES;
};

useResizeObserver(quote, measure);
watch(() => rt(props.testimonial.text), measure, { flush: 'post' });
// The web font may change the line count without changing the size of the box
onMounted(() => document.fonts?.ready.then(measure));
</script>

<template>
  <article
    class="testimonial-card"
    :class="expanded ? 'is-expanded' : 'surface-card interactive'"
  >
    <div class="card-header">
      <h3 :id="nameId ?? ownId" class="person-name">
        {{ rt(testimonial.name) }}
      </h3>
      <span class="person-role badge">{{ rt(testimonial.role) }}</span>
    </div>

    <div class="card-body">
      <p ref="quote" class="quote-text" :class="{ 'is-long': isLong }">
        {{ rt(testimonial.text) }}
      </p>
      <!-- mousedown.stop: a press here is a click, never the start of a carousel drag -->
      <button
        v-if="isLong"
        :id="moreId"
        type="button"
        class="view-more"
        aria-haspopup="dialog"
        :aria-labelledby="`${moreId} ${nameId ?? ownId}`"
        @mousedown.stop
        @click="$emit('expand')"
      >
        {{ t('common.view_more') }}
      </button>
    </div>

    <div class="quote-watermark" aria-hidden="true">
      <Quote :size="expanded ? 140 : 72" />
    </div>
  </article>
</template>

<style scoped>
.testimonial-card {
  min-width: 380px;
  width: 380px;
  flex-shrink: 0;
  padding: var(--spacing-lg);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  scroll-snap-align: center;
  user-select: none;
}

.card-header {
  margin-bottom: var(--spacing-md);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  position: relative;
  z-index: 2;
}

.person-name {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  color: var(--text-primary);
  letter-spacing: -0.5px;
  text-transform: uppercase;
}

.person-role {
  align-self: flex-start;
}

.card-body {
  position: relative;
  z-index: 2;
  margin-top: 0.5rem;
  /* 4 lines of the quote */
  min-height: calc(4 * 1.6 * var(--text-sm));
}

.quote-text {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  line-height: 1.6;
  color: var(--text-secondary);
  font-style: italic;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  overflow: hidden;
}

.quote-text.is-long {
  -webkit-line-clamp: 3;
  line-clamp: 3;
}

/* 24px tall (the minimum target size), in the space of one 22.4px line */
.view-more {
  display: flex;
  align-items: center;
  min-height: 1.5rem;
  margin-bottom: -0.1rem;
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--primary-text);
}

.view-more:hover {
  text-decoration: underline;
}

.quote-watermark {
  position: absolute;
  bottom: -10px;
  right: 10px;
  color: var(--text-primary);
  opacity: 0.04;
  pointer-events: none;
}

/* In the dialog: isolated, so the close button stays above the text */
.is-expanded {
  min-width: 0;
  width: 100%;
  padding: var(--spacing-xl);
  isolation: isolate;
  user-select: text;
}

.is-expanded .card-header {
  /* Room for the close button, in the corner */
  padding-right: 2rem;
}

.is-expanded .person-name {
  font-size: var(--text-2xl);
}

.is-expanded .quote-text {
  display: block;
  overflow: visible;
  font-size: var(--text-lg);
  line-height: 1.7;
}

@media (max-width: 600px) {
  .testimonial-card:not(.is-expanded) {
    min-width: 85vw;
    width: 85vw;
    padding: var(--spacing-md);
  }

  .is-expanded {
    padding: var(--spacing-lg) var(--spacing-md);
  }

  .is-expanded .quote-text {
    font-size: var(--text-base);
  }
}
</style>
