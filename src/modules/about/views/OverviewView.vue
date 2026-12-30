<script setup>
import { vFitTitle } from '@/shared/directives/fitTitle';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useContent } from '@/core/content/useContent';
import { nodeRoute } from '@/core/content/routes';
import { useTimeline } from '../composables/useTimeline';
import { allPhotos } from '@/core/content/photos';

import ProfileSummarySection from '../components/ProfileSummarySection.vue';
import CoreStackSection from '../components/CoreStackSection.vue';
import { GraphPreviewSection } from '@/modules/graph';
import DescriptionSection from '../components/DescriptionSection.vue';
import TimelineSection from '../components/TimelineSection.vue';
import GallerySection from '../components/GallerySection.vue';
import ContactCta from '@/shared/components/ui/ContactCta.vue';

const { t } = useI18n();
const { ofType, node, text, fallback, label, linked } = useContent();

// date is 'YYYY', 'YYYY-MM' or [start, end]; the milestone sits at the start
const startDate = (date) => String([date].flat()[0] ?? '');

const event = (item, fields) => {
  const route = nodeRoute(item);
  return {
    id: item.id,
    date: startDate(item.data.date),
    year: startDate(item.data.date).slice(0, 4),
    fallback: fallback(item.id),
    link_type: route ? item.type : '',
    link_url: route || '',
    ...fields,
  };
};

const tagsOf = (id, ...fields) =>
  fields.flatMap((field) => linked(id, field)).map(label);

/**
 * Timeline milestones, all real and taken from the graph: the timeline nodes
 * (education, work), the researches and the featured projects.
 */
const timelineEvents = computed(() => {
  const milestones = ofType('timeline').map((item) => {
    const target = item.links.link ? node(item.links.link) : null;
    const route = nodeRoute(target);
    return {
      ...event(item, {
        type: item.data.kind,
        ...text(item.id),
        tags: tagsOf(item.id, 'techs', 'topics'),
      }),
      link_type: route ? target.type : '',
      link_url: route || '',
    };
  });
  const researches = ofType('research').map((item) => {
    const { title, institution, award, description } = text(item.id);
    return event(item, {
      type: 'research',
      title,
      organization: institution,
      award,
      description,
      tags: tagsOf(item.id, 'topics'),
    });
  });
  const projects = ofType('project')
    .filter((item) => item.data.featured === true)
    .map((item) => {
      const { title, summary } = text(item.id);
      const [category] = linked(item.id, 'category');
      return event(item, {
        type: 'project',
        title,
        organization: category ? label(category) : '',
        description: summary,
        tags: tagsOf(item.id, 'techs').slice(0, 4),
      });
    });
  return [...milestones, ...researches, ...projects];
});

const {
  sortOrder,
  selectedCategory,
  availableCategories,
  eventsByYear,
  totalCount,
  toggleSortOrder,
  setCategory,
} = useTimeline(timelineEvents);

const hasPhotos = allPhotos('pt').length > 0;
</script>

<template>
  <main class="overview-page">
    <div class="page-container">
      <header class="page-header">
        <h1 v-fit-title class="page-title">{{ t('about_page.title') }}</h1>
        <p class="page-subtitle">{{ t('about_page.subtitle') }}</p>
      </header>

      <ProfileSummarySection />

      <CoreStackSection />

      <GraphPreviewSection />

      <DescriptionSection />

      <TimelineSection
        v-if="totalCount > 0"
        :events-by-year="eventsByYear"
        :categories="availableCategories"
        :selected-category="selectedCategory"
        :sort-order="sortOrder"
        @select-category="setCategory"
        @toggle-sort="toggleSortOrder"
      />

      <GallerySection v-if="hasPhotos" />

      <ContactCta />
    </div>
  </main>
</template>

<style scoped>
.overview-page {
  min-height: 100vh;
  padding: var(--page-top) var(--spacing-xl) var(--spacing-2xl)
    var(--spacing-xl);
}

.page-container {
  max-width: var(--page-width);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.page-header {
  margin-bottom: var(--spacing-md);
}

.page-title {
  font-family: var(--font-heading);
  font-size: var(--text-page-title-fit);
  line-height: 1;
  color: var(--text-primary);
  margin-bottom: var(--spacing-xs);
}

.page-subtitle {
  font-size: var(--text-base);
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .overview-page {
    padding: var(--page-top-compact) var(--spacing-md) var(--spacing-xl)
      var(--spacing-md);
  }
}
</style>
