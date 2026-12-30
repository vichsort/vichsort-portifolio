<script setup>
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

defineProps({
  content: {
    type: String,
    default: '',
  },
});
</script>

<template>
  <!-- Scrolls sideways on narrow screens, so it takes focus (n33); an image to
       screen readers, which would otherwise read the drawing character by character -->
  <div
    class="output-banner"
    tabindex="0"
    role="img"
    :aria-label="t('terminal.banner_label')"
  >
    <pre class="ascii-gradient">{{ content }}</pre>
  </div>
</template>

<style scoped>
.output-banner {
  margin: 0.5rem 0;
  width: 100%;
  overflow-x: auto;
}

.output-banner:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.ascii-gradient {
  margin: 0;
  display: inline-block;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  line-height: 1.15;
  white-space: pre;
  background: linear-gradient(
    135deg,
    var(--neon-cyan) 0%,
    var(--accent) 50%,
    var(--neon-magenta) 100%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  color: transparent;
  font-weight: 700;
  user-select: none;
}
</style>
