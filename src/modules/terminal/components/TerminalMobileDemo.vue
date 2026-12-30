<script setup>
import { computed, onMounted, ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettings } from '@/shared/composables/useSettings';
import { Link, Share2, ArrowLeft, Check } from 'lucide-vue-next';

/**
 * The terminal on phones (768px and below, t13): instead of the shell, which needs
 * a physical keyboard, a video of a recorded session and an invite to open it on a computer.
 *
 * The video autoplays, muted and looping; with reduced motion it stays paused,
 * with controls. Sharing uses the phone's native sheet when there is one;
 * otherwise it copies the link.
 */
const props = defineProps({
  // On the /terminal page (no navbar) the link back to the site shows
  showBack: { type: Boolean, default: false },
});

const emit = defineEmits(['back']);

const { t } = useI18n();
const { isMotionAllowed } = useSettings();

const base = import.meta.env.BASE_URL;
const canShare = typeof navigator !== 'undefined' && !!navigator.share;
const copied = ref(false);

// Vue sets muted as a property, not an attribute: some mobile browsers only allow
// autoplay with the video actually muted, so set it and call play
const video = useTemplateRef('video');
onMounted(() => {
  if (!video.value) return;
  video.value.muted = true;
  if (isMotionAllowed.value) video.value.play().catch(() => {});
});

const terminalUrl = computed(
  () => new URL(`${base}terminal`, window.location.origin).href,
);
// The address shows in the text: even without copying, it can be read and typed on a computer
const shownUrl = computed(() => terminalUrl.value.replace(/^https?:\/\//, ''));

async function share() {
  if (canShare) {
    try {
      await navigator.share({ title: 'VSH', url: terminalUrl.value });
    } catch {
      // Cancelled by the visitor: nothing to do
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(terminalUrl.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  } catch {
    // No clipboard permission: the address stays visible in the text
  }
}
</script>

<template>
  <figure class="mobile-demo">
    <video
      ref="video"
      class="demo-video"
      :poster="`${base}videos/terminal-demo-poster.jpg`"
      :autoplay="isMotionAllowed"
      :controls="!isMotionAllowed"
      muted
      loop
      playsinline
      preload="metadata"
      :aria-label="t('terminal.mobile.video_label')"
    >
      <source :src="`${base}videos/terminal-demo.webm`" type="video/webm" />
      <source :src="`${base}videos/terminal-demo.mp4`" type="video/mp4" />
    </video>

    <figcaption class="demo-text">
      <strong class="demo-title">{{ t('terminal.mobile.title') }}</strong>
      <span>{{ t('terminal.mobile.text', { url: shownUrl }) }}</span>
    </figcaption>

    <div class="demo-actions">
      <button type="button" class="action-primary" @click="share">
        <Check v-if="copied" :size="16" />
        <Share2 v-else-if="canShare" :size="16" />
        <Link v-else :size="16" />
        <span>{{
          t(
            copied
              ? 'terminal.mobile.copied'
              : canShare
                ? 'terminal.mobile.share'
                : 'terminal.mobile.copy',
          )
        }}</span>
      </button>
      <button
        v-if="props.showBack"
        type="button"
        class="action-secondary"
        @click="emit('back')"
      >
        <ArrowLeft :size="16" />
        <span>{{ t('terminal.mobile.back') }}</span>
      </button>
    </div>
  </figure>
</template>

<style scoped>
.mobile-demo {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  margin: 0;
  width: 100%;
}

.demo-video {
  display: block;
  width: 100%;
  aspect-ratio: 960 / 600;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-canvas);
  object-fit: cover;
}

.demo-text {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: var(--text-sm);
  line-height: 1.6;
  color: var(--text-secondary);
}

.demo-title {
  font-size: var(--text-base);
  color: var(--text-primary);
}

.demo-actions {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.action-primary,
.action-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 44px;
  padding: 0.6rem 1.25rem;
  border-radius: var(--radius-full);
  font: inherit;
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.action-primary {
  border: none;
  background: var(--primary);
  color: var(--text-on-primary);
}

.action-secondary {
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-2);
  color: var(--text-primary);
}
</style>
