<script setup>
import { vFitTitle } from '@/shared/directives/fitTitle';
import { vContentLinks } from '@/shared/directives/contentLinks';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { useContent } from '@/core/content/useContent';
import {
  useListingFilters,
  yearsOf,
} from '@/shared/composables/useListingFilters';
import { useRefFilter } from '@/shared/composables/useRefFilter';
import {
  useListingView,
  listingItemStyle,
} from '@/shared/composables/useListingView';
import ListingToolbar from '@/shared/components/ui/ListingToolbar.vue';
import ListingEmpty from '@/shared/components/ui/ListingEmpty.vue';
import ContactCta from '@/shared/components/ui/ContactCta.vue';
import UntranslatedNote from '@/shared/components/ui/UntranslatedNote.vue';
import BaseDialog from '@/shared/components/ui/BaseDialog.vue';
import { useHashDialog } from '@/shared/composables/useHashDialog';
import {
  CheckCircle2,
  ExternalLink,
  Calendar,
  Clock,
  FileText,
  ShieldCheck,
} from 'lucide-vue-next';

const { t, locale } = useI18n();
const route = useRoute();
const { node, ofType, text, fallback, label, linked, html, asset } =
  useContent();

const rawCertifications = computed(() =>
  ofType('certification', { recent: true }).map((node) => ({
    id: node.id,
    name: text(node.id).name,
    description: text(node.id).description || '',
    fallback: fallback(node.id),
    issuer: node.data.issuer,
    date: String(node.data.date),
    hours: node.data.hours || 0,
    credential_url: node.data.credential_url || '',
    // The PDF in the node folder, at a fixed address (core/content/fixedFiles.ts)
    certificate: asset(node.id, 'certificate.pdf'),
    skills: [...linked(node.id, 'techs'), ...linked(node.id, 'topics')].map(
      label,
    ),
  })),
);

const { view } = useListingView();

// #<id> opens the dialog. The lookup is in the full list, not the filtered one:
// a link from the graph or the terminal opens even if a filter hides the card
const { openId, close } = useHashDialog(
  (id) => node(id)?.type === 'certification',
);
const current = computed(() => {
  const cert = rawCertifications.value.find((c) => c.id === openId.value);
  return cert ? { ...cert, html: html(cert.id) } : null;
});

/** The card trigger: the same listing, with the hash of the certification. */
const dialogLink = (id) => ({ hash: `#${id}`, query: route.query });

const formatHours = (hours) =>
  t('certifications_page.hours', {
    n: new Intl.NumberFormat(locale.value).format(hours),
  });

const refFilter = useRefFilter();

const {
  searchQuery,
  selected,
  options,
  filtered,
  hasActiveFilters,
  clearFilters,
  resultsCount,
  totalCount,
} = useListingFilters(rawCertifications, {
  search: (c) => [c.name, c.issuer, ...c.skills],
  filters: {
    skill: { values: (c) => c.skills },
    issuer: { values: (c) => [c.issuer] },
    year: { values: (c) => yearsOf(c.date), order: 'desc' },
  },
  predicates: [refFilter.matches],
});

const toolbarFilters = computed(() => [
  {
    key: 'skill',
    label: t('certifications_page.filter_skill'),
    allLabel: t('certifications_page.all_skills'),
    options: options.value.skill,
  },
  {
    key: 'issuer',
    label: t('certifications_page.filter_issuer'),
    allLabel: t('certifications_page.all_issuers'),
    options: options.value.issuer,
  },
  {
    key: 'year',
    label: t('certifications_page.filter_year'),
    allLabel: t('certifications_page.all_years'),
    options: options.value.year,
  },
]);
</script>

<template>
  <main class="certifications-page">
    <div class="page-container">
      <header class="page-header">
        <h1 v-fit-title class="page-title">
          {{ t('certifications_page.title') }}
        </h1>
        <p class="page-subtitle">{{ t('certifications_page.subtitle') }}</p>

        <ListingToolbar
          v-model:search="searchQuery"
          :search-placeholder="t('certifications_page.search_placeholder')"
          :filters="toolbarFilters"
          :selected="selected"
          :count-text="
            t('certifications_page.showing_count', {
              count: resultsCount,
              total: totalCount,
            })
          "
          :clear-label="t('certifications_page.clear_filters')"
          :has-active-filters="hasActiveFilters"
          :ref-label="refFilter.refLabel.value"
          @select="(key, value) => (selected[key] = value)"
          @clear="clearFilters"
          @clear-ref="refFilter.clear"
        />
      </header>

      <div
        v-if="filtered.length"
        class="certifications-results"
        :class="`view-${view}`"
      >
        <article
          v-for="cert in filtered"
          :id="cert.id"
          :key="cert.id"
          class="cert-card surface-card interactive listing-item"
          :style="listingItemStyle(cert.id)"
        >
          <div class="cert-icon-wrapper">
            <CheckCircle2 :size="24" class="cert-icon" />
          </div>

          <div class="cert-content">
            <div class="cert-meta">
              <span class="issuer">{{ cert.issuer }}</span>
              <span class="when">
                <span v-if="cert.hours" class="hours">
                  <Clock :size="12" aria-hidden="true" />
                  {{ formatHours(cert.hours) }}
                </span>
                <span class="date">
                  <Calendar :size="12" aria-hidden="true" />
                  {{ cert.date }}
                </span>
              </span>
            </div>

            <!-- The link covers the whole card (::after); the credential link sits above it -->
            <h2 class="cert-name">
              <router-link :to="dialogLink(cert.id)" class="cert-open">
                {{ cert.name }}
              </router-link>
            </h2>
            <UntranslatedNote :lang="cert.fallback" />

            <div
              v-if="cert.skills && cert.skills.length > 0"
              class="skills-container"
            >
              <span v-for="skill in cert.skills" :key="skill" class="badge">
                {{ skill }}
              </span>
            </div>

            <!-- The issuer link proves more than our own PDF: it comes first -->
            <a
              v-if="cert.credential_url.trim()"
              :href="cert.credential_url"
              target="_blank"
              rel="noopener noreferrer"
              class="credential-link"
            >
              <span>{{ t('certifications_page.view_credential') }}</span>
              <ExternalLink :size="14" aria-hidden="true" />
            </a>
            <a
              v-else-if="cert.certificate"
              :href="cert.certificate"
              target="_blank"
              rel="noopener"
              class="credential-link"
            >
              <span>{{ t('certifications_page.view_certificate') }}</span>
              <FileText :size="14" aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>

      <ListingEmpty
        v-else
        :text="t('certifications_page.no_certifications_found')"
        :clear-label="t('certifications_page.clear_filters')"
        :can-clear="hasActiveFilters"
        @clear="clearFilters"
      />

      <ContactCta />
    </div>

    <BaseDialog
      :open="Boolean(current)"
      labelledby="cert-dialog-title"
      @close="close"
    >
      <article v-if="current" class="cert-detail">
        <header class="detail-header">
          <span class="issuer">{{ current.issuer }}</span>
          <h2 id="cert-dialog-title" class="detail-title">
            {{ current.name }}
          </h2>
          <UntranslatedNote :lang="current.fallback" />
          <p v-if="current.description" class="detail-description">
            {{ current.description }}
          </p>
        </header>

        <div class="detail-facts">
          <span class="date">
            <Calendar :size="14" aria-hidden="true" />
            {{ current.date }}
          </span>
          <span v-if="current.hours" class="hours">
            <Clock :size="14" aria-hidden="true" />
            {{ formatHours(current.hours) }}
          </span>
        </div>

        <div v-if="current.skills.length" class="skills-container">
          <span v-for="skill in current.skills" :key="skill" class="badge">
            {{ skill }}
          </span>
        </div>

        <section v-if="current.html" class="detail-covered">
          <h3 class="detail-heading">{{ t('certifications_page.covered') }}</h3>
          <div
            v-content-links
            class="markdown-content"
            v-html="current.html"
          ></div>
        </section>

        <div
          v-if="current.credential_url.trim() || current.certificate"
          class="detail-actions"
        >
          <a
            v-if="current.credential_url.trim()"
            :href="current.credential_url"
            target="_blank"
            rel="noopener noreferrer"
            class="detail-action is-primary"
          >
            <ShieldCheck :size="16" aria-hidden="true" />
            <span>{{ t('certifications_page.verify_credential') }}</span>
            <ExternalLink :size="14" aria-hidden="true" />
          </a>
          <a
            v-if="current.certificate"
            :href="current.certificate"
            target="_blank"
            rel="noopener"
            class="detail-action"
          >
            <FileText :size="16" aria-hidden="true" />
            <span>{{ t('certifications_page.view_certificate') }}</span>
          </a>
        </div>
      </article>
    </BaseDialog>
  </main>
</template>

<style scoped>
.certifications-page {
  min-height: 100vh;
  padding: var(--page-top) var(--spacing-xl) var(--spacing-2xl)
    var(--spacing-xl);
}

.page-container {
  max-width: var(--page-width);
  margin: 0 auto;
}

.page-header {
  margin-bottom: var(--spacing-2xl);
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
  margin-bottom: var(--spacing-xl);
}

.certifications-results.view-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(360px, 100%), 1fr));
  gap: var(--spacing-md);
}

.certifications-results.view-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.cert-card {
  position: relative;
  padding: var(--spacing-lg);
  display: flex;
  gap: var(--spacing-md);
  align-items: flex-start;
  border-radius: var(--radius-lg);
  transition:
    transform var(--transition-fast),
    border-color var(--transition-fast);
}

.cert-card:hover {
  transform: translateY(-2px);
  border-color: var(--primary-border);
}

.cert-icon-wrapper {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background-color: var(--primary-subtle);
  color: var(--primary-text);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cert-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.cert-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--text-xs);
  gap: 0.5rem;
}

.issuer {
  font-weight: 700;
  color: var(--primary-text);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.when {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  flex-shrink: 0;
}

.date,
.hours {
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.cert-name {
  font-family: var(--font-body);
  font-weight: 700;
  font-size: var(--text-base);
  color: var(--text-primary);
  line-height: 1.35;
}

.cert-open {
  color: inherit;
}

.cert-open::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
}

.cert-open:focus-visible {
  outline: none;
}

.cert-card:has(.cert-open:focus-visible) {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.skills-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.35rem;
  margin-bottom: 0.2rem;
}

.credential-link {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-muted);
  margin-top: 0.5rem;
  transition: color var(--transition-fast);
}

.credential-link:hover {
  color: var(--primary-text);
}

/* List: one row per certification /// name and issuer | skills | credential */
.view-list .cert-card {
  align-items: center;
  padding: var(--spacing-md) var(--spacing-lg);
}

.view-list .cert-content {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1.5fr) auto;
  column-gap: var(--spacing-lg);
  align-items: center;
}

.view-list .cert-meta {
  justify-content: flex-start;
  gap: var(--spacing-sm);
}

.view-list .cert-meta,
.view-list .cert-name,
.view-list .cert-content > .untranslated-note {
  grid-column: 1;
}

.view-list .skills-container {
  grid-column: 2;
  grid-row: 1 / span 3;
  margin: 0;
}

.view-list .credential-link {
  grid-column: 3;
  grid-row: 1 / span 3;
  margin: 0;
}

/* Dialog */
.cert-detail {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.detail-header {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  /* Room for the close button, in the corner */
  padding-right: calc(2rem + var(--spacing-xs));
}

.detail-header .issuer {
  font-size: var(--text-xs);
  white-space: normal;
}

.detail-title {
  font-family: var(--font-body);
  font-weight: 700;
  font-size: var(--text-xl);
  line-height: 1.3;
  color: var(--text-primary);
}

.detail-description {
  color: var(--text-secondary);
  line-height: 1.6;
}

.detail-facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-md);
  font-size: var(--text-sm);
}

.detail-covered {
  border-top: 1px solid var(--border-subtle);
  padding-top: var(--spacing-md);
}

.detail-heading {
  font-family: var(--font-body);
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
  margin-bottom: var(--spacing-sm);
}

.detail-covered .markdown-content {
  color: var(--text-secondary);
  line-height: 1.7;
}

.detail-covered .markdown-content :deep(p) {
  margin-bottom: var(--spacing-sm);
}

.detail-covered .markdown-content :deep(ul) {
  list-style: disc;
  margin-left: 1.25rem;
}

.detail-covered .markdown-content :deep(li) {
  margin-bottom: 0.4rem;
}

.detail-covered .markdown-content :deep(strong) {
  color: var(--text-primary);
}

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}

.detail-action {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1rem;
  border-radius: var(--radius-full);
  border: 1px solid var(--border-medium);
  color: var(--text-primary);
  font-size: var(--text-sm);
  font-weight: 600;
  transition:
    border-color var(--transition-fast),
    background-color var(--transition-fast);
}

.detail-action.is-primary {
  border-color: var(--primary-border);
  background-color: var(--primary-subtle);
}

.detail-action:hover {
  border-color: var(--primary);
}

@media (max-width: 900px) {
  .view-list .cert-content {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .view-list .skills-container {
    display: none;
  }

  .view-list .credential-link {
    grid-column: 2;
  }
}

@media (max-width: 768px) {
  .certifications-page {
    padding: var(--page-top-compact) var(--spacing-md) var(--spacing-xl)
      var(--spacing-md);
  }

  /* minmax(0, ...): the card shrinks with the screen and the issuer is cut with an ellipsis (n19) */
  .certifications-results.view-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
