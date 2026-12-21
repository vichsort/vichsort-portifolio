<script setup>
import { useI18n } from 'vue-i18n';
import { ArrowUpRight, FolderGit2, Mail } from 'lucide-vue-next';
import AuraSurface from '@/shared/components/ui/AuraSurface.vue';

/** Closing call of a page: an aura island (docs/design.md, 4.E) that leads to the contact form. */
defineProps({
  /** Off on /projects, where the link would lead to the page itself */
  projectsLink: { type: Boolean, default: true },
});

const { t } = useI18n();
</script>

<template>
  <section class="contact-cta">
    <AuraSurface />

    <div class="cta-content" data-aura-core data-aura-safe>
      <h2 class="cta-title">{{ t('cta.title') }}</h2>
      <p class="cta-subtitle">{{ t('cta.subtitle') }}</p>
    </div>

    <div class="cta-actions" data-aura-safe>
      <router-link
        v-if="projectsLink"
        to="/projects"
        class="cta-btn is-primary"
      >
        <FolderGit2 :size="16" aria-hidden="true" />
        <span>{{ t('cta.projects_btn') }}</span>
        <ArrowUpRight :size="14" aria-hidden="true" />
      </router-link>

      <router-link
        to="/contact"
        class="cta-btn"
        :class="{ 'is-primary': !projectsLink }"
      >
        <Mail :size="16" aria-hidden="true" />
        <span>{{ t('cta.contact_btn') }}</span>
      </router-link>
    </div>
  </section>
</template>

<style scoped>
.contact-cta {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--spacing-xl);
  min-height: 20rem;
  margin-top: var(--spacing-2xl);
  padding: var(--spacing-2xl);
  border: 1px solid var(--aura-border);
  border-radius: var(--radius-lg);
  background-color: var(--aura-bg);
}

.cta-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  max-width: 550px;
}

.cta-title {
  font-family: var(--font-heading);
  font-size: var(--text-2xl);
  letter-spacing: -0.5px;
  color: var(--aura-text);
  text-shadow: var(--aura-title-shadow);
}

.cta-subtitle {
  font-size: var(--text-base);
  line-height: 1.6;
  color: var(--aura-text-secondary);
}

.cta-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--spacing-md);
}

.cta-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: 1px solid var(--aura-line);
  border-radius: var(--radius-full);
  background-color: var(--aura-bg);
  color: var(--aura-text);
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all var(--transition-fast);
}

.cta-btn:hover {
  border-color: var(--aura-highlight);
  color: var(--aura-highlight);
  transform: translateY(-2px);
}

.cta-btn.is-primary {
  border-color: transparent;
  background-color: var(--primary);
  color: var(--text-on-primary);
  box-shadow: var(--shadow-glow);
}

.cta-btn.is-primary:hover {
  background-color: var(--primary-hover);
}

@media (max-width: 768px) {
  .contact-cta {
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    padding: var(--spacing-xl) var(--spacing-md);
  }

  .cta-actions,
  .cta-btn {
    width: 100%;
  }
}
</style>
