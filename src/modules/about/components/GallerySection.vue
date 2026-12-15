<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { allPhotos } from '@/core/content/photos';
import {
  Camera,
  Sparkles,
  ArrowUpRight,
  Image as ImageIcon,
} from 'lucide-vue-next';

const { t, locale } = useI18n();

// The three most recent photos; the newest one takes the large tile
const photos = computed(() => allPhotos(locale.value).slice(0, 3));

const meta = (photo) =>
  [photo.date, photo.location].filter(Boolean).join(' /// ');
</script>

<template>
  <section class="gallery-section">
    <header class="section-header">
      <div class="header-titles">
        <span class="gallery-badge">
          <Camera :size="13" />
          <span>{{ t('about_page.s6_gallery.photo_badge') }}</span>
        </span>
        <h2 class="section-title">{{ t('about_page.s6_gallery.title') }}</h2>
        <p class="section-subtitle">
          {{ t('about_page.s6_gallery.subtitle') }}
        </p>
      </div>

      <router-link to="/gallery" class="view-gallery-btn">
        <Sparkles :size="14" />
        <span>{{ t('about_page.s6_gallery.view_full_gallery') }}</span>
        <ArrowUpRight :size="14" />
      </router-link>
    </header>

    <div class="mosaic">
      <router-link
        v-for="photo in photos"
        :key="photo.id"
        :to="`/gallery/${photo.id}`"
        class="tile"
      >
        <img
          v-if="photo.image"
          :src="photo.image"
          :alt="photo.title"
          loading="lazy"
          class="tile-img"
        />
        <div v-else class="tile-placeholder" aria-hidden="true">
          <ImageIcon :size="36" />
        </div>

        <div class="tile-text">
          <h3 class="tile-title">{{ photo.title }}</h3>
          <p v-if="photo.caption" class="tile-caption">{{ photo.caption }}</p>
          <p v-if="meta(photo)" class="tile-meta">{{ meta(photo) }}</p>
        </div>
      </router-link>
    </div>
  </section>
</template>

<style scoped>
.gallery-section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
  margin-top: var(--spacing-2xl);
  padding-top: var(--spacing-xl);
  border-top: 1px solid var(--border-subtle);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: var(--spacing-md);
}

.header-titles {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.gallery-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  color: var(--primary-text);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: fit-content;
}

.section-title {
  font-family: var(--font-heading);
  font-size: var(--text-3xl);
  color: var(--text-primary);
  letter-spacing: -0.5px;
}

.section-subtitle {
  font-size: var(--text-base);
  color: var(--text-secondary);
}

.view-gallery-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1.15rem;
  border-radius: var(--radius-full);
  background-color: var(--bg-surface-2);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  text-decoration: none;
  transition: all var(--transition-fast);
}

.view-gallery-btn:hover {
  background-color: var(--primary);
  border-color: var(--primary);
  color: var(--text-on-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-glow);
}

/* Two photos stacked on the left, the newest one large on the right. The rows are uneven
   on purpose, so the seam on the left does not cut the section in half */
.mosaic {
  display: grid;
  grid-template-columns: 2fr 3fr;
  /* rem and auto: the rows follow the font size from the settings and grow if the text needs it */
  grid-template-rows: minmax(15rem, auto) minmax(19rem, auto);
  gap: var(--spacing-sm);
}

.tile {
  position: relative;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
  border-radius: var(--radius-md);
  background-color: var(--bg-surface-2);
  color: var(--on-photo-text);
  text-decoration: none;
  transition: box-shadow var(--transition-base);
}

.tile:first-child {
  grid-column: 2;
  grid-row: 1 / -1;
}

.tile:hover {
  box-shadow: var(--shadow-card-hover);
}

.tile:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 3px;
}

.tile-img,
.tile-placeholder {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.tile-img {
  object-fit: cover;
  transition: transform var(--transition-smooth);
}

.tile:hover .tile-img {
  transform: scale(1.03);
}

.tile-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
}

/* The gradient belongs to the text, not to the tile: the rest of the photo stays clean */
.tile-text {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: var(--spacing-xl) var(--spacing-md) var(--spacing-md);
  background: var(--on-photo-scrim);
}

.tile-title {
  font-family: var(--font-body);
  font-size: var(--text-base);
  font-weight: 700;
  line-height: 1.3;
}

.tile-caption {
  display: none;
  font-size: var(--text-sm);
  line-height: 1.5;
  color: var(--on-photo-text-secondary);
}

.tile-meta {
  font-size: var(--text-xs);
  color: var(--on-photo-text-secondary);
}

/* Only the large tile has room for the caption */
.tile:first-child .tile-text {
  padding: var(--spacing-xl) var(--spacing-lg) var(--spacing-lg);
}

.tile:first-child .tile-title {
  font-size: var(--text-xl);
}

.tile:first-child .tile-caption {
  display: block;
}

/* Phone: the large photo on top, the other two side by side below it */
@media (max-width: 700px) {
  .mosaic {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: minmax(18rem, auto) minmax(13rem, auto);
  }

  .tile:first-child {
    grid-column: 1 / -1;
    grid-row: 1;
  }

  .tile:first-child .tile-text,
  .tile-text {
    padding: var(--spacing-xl) var(--spacing-sm) var(--spacing-sm);
  }

  .tile-title {
    font-size: var(--text-sm);
  }

  .tile:first-child .tile-title {
    font-size: var(--text-lg);
  }
}
</style>
