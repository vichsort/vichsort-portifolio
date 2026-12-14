<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import {
  useScrollLock,
  onKeyStroke,
  useElementSize,
  useWindowSize,
} from '@vueuse/core';
import { useSmartScroll } from '@/shared/composables/useSmartScroll';
import { useSettings } from '@/shared/composables/useSettings';
import { useHeroPresence } from '@/shared/composables/useHeroPresence';
import { useI18n } from 'vue-i18n';
import {
  Github,
  Linkedin,
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next';
import { getSocial } from '@/core/config/profile';
import { NAV_ITEMS, NAV_MORE_ITEMS } from '@/core/config/pages';
import NeatWordmark from '@/shared/components/ui/NeatWordmark.vue';

const route = useRoute();
const { t } = useI18n();
const { isVisible, isAtTop } = useSmartScroll();
const { toggleSidebar, fontSizeLevel } = useSettings();
const { isHeroActive } = useHeroPresence();

const isMobileNavOpen = ref(false);

const mobileItems = [...NAV_ITEMS, ...NAV_MORE_ITEMS];
const github = getSocial('github');
const linkedin = getSocial('linkedin');
const year = new Date().getFullYear();

const toggleMobileNav = () => {
  isMobileNavOpen.value = !isMobileNavOpen.value;
};

const closeMobileNav = () => {
  isMobileNavOpen.value = false;
};

// Desktop pill in two pages: the main tabs and the rest (NAV_MORE_ITEMS).
// The arrow switches page and changes side; the pill animates its width between the two,
// centered. The page out of view is absolute and inert, but still measured.
const navPages = [NAV_ITEMS, NAV_MORE_ITEMS];
// Active tab by prefix: /projects/<id> marks Projects (detail routes are siblings, not children)
const isUnder = (path, base) =>
  path === base || (base !== '/' && path.startsWith(`${base}/`));
const isActive = (item) => isUnder(route.path, item.path);
const isMorePath = (path) =>
  NAV_MORE_ITEMS.some((item) => isUnder(path, item.path));
const navPage = ref(isMorePath(route.path) ? 1 : 0);

const pageEls = [ref(null), ref(null)];
const pageSizes = pageEls.map((el) =>
  useElementSize(el, undefined, { box: 'border-box' }),
);

// Before any measure, the pill takes the natural width of the page in view
const pillStyle = computed(() => {
  const width = pageSizes[navPage.value].width.value;
  return width ? { width: `${width}px` } : {};
});

// Compact (mobile menu) when the pill does not fit between the logo and the actions: it
// depends on the language (much wider in Spanish) and on the font size setting, not only
// on the screen. The pill is still measured while hidden (see .is-compact).
// 26.5rem = logo and socials (~16.5) + desktop paddings (8) + slack (2)
const MOBILE_BREAKPOINT = 860;
const { width: viewportWidth } = useWindowSize();
const isCompact = computed(() => {
  void fontSizeLevel.value; // recomputes when the level changes
  const rem =
    parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const pill = pageSizes[0].width.value + 0.8 * rem;
  return (
    viewportWidth.value <= MOBILE_BREAKPOINT ||
    pill + 26.5 * rem > viewportWidth.value
  );
});
watch(isCompact, (compact) => {
  if (!compact) closeMobileNav();
});

// The arrow goes away with its page: focus moves to the other page's arrow
const showNavPage = async (page) => {
  navPage.value = page;
  await nextTick();
  pageEls[page].value?.querySelector('.nav-pill-arrow')?.focus();
};

// With the menu open, the page behind does not scroll
const isLocked = useScrollLock(
  typeof document !== 'undefined' ? document.body : null,
);
watch(isMobileNavOpen, (open) => {
  isLocked.value = open;
});

// Every navigation closes the menu and moves the pill to the active route's page
watch(
  () => route.path,
  (path) => {
    closeMobileNav();
    navPage.value = isMorePath(path) ? 1 : 0;
  },
);

onKeyStroke('Escape', (e) => {
  if (isMobileNavOpen.value) {
    e.preventDefault();
    closeMobileNav();
  }
});
</script>

<template>
  <header
    class="smart-navbar"
    :class="{
      hidden: !isVisible && !isMobileNavOpen,
      scrolled: !isAtTop || isMobileNavOpen,
      'is-compact': isCompact,
      'on-hero': isHeroActive,
    }"
  >
    <div class="navbar-container">
      <!-- Left: logo and socials -->
      <div class="brand-group">
        <!-- The name the link reads starts with the visible text (n32) -->
        <router-link to="/" class="brand-logo">
          <NeatWordmark />
          <span class="sr-only">, {{ t('nav.home') }}</span>
        </router-link>

        <div class="social-links desktop-only">
          <a
            :href="github.url"
            target="_blank"
            rel="noopener noreferrer"
            class="icon-btn social-btn"
            :aria-label="github.label"
          >
            <Github :size="17" />
          </a>

          <a
            :href="linkedin.url"
            target="_blank"
            rel="noopener noreferrer"
            class="icon-btn social-btn"
            :aria-label="linkedin.label"
          >
            <Linkedin :size="17" />
          </a>
        </div>
      </div>

      <!-- Center: desktop nav pill -->
      <nav
        class="desktop-nav"
        :aria-label="t('nav.main_label')"
        :inert="isCompact"
      >
        <div class="nav-pill" :style="pillStyle">
          <ul
            v-for="(items, page) in navPages"
            :key="page"
            :ref="(el) => (pageEls[page].value = el)"
            class="nav-pill-list"
            :class="{ 'is-away': page !== navPage }"
            :inert="page !== navPage"
          >
            <li v-if="page === 1" class="nav-pill-arrow-item">
              <button
                type="button"
                class="nav-pill-arrow"
                :aria-label="t('nav.back')"
                :title="t('nav.back')"
                @click="showNavPage(0)"
              >
                <ChevronLeft :size="16" />
              </button>
            </li>
            <li v-for="item in items" :key="item.path">
              <router-link
                :to="item.path"
                class="nav-pill-link"
                :class="{ 'is-active': isActive(item) }"
              >
                {{ t(item.labelKey) }}
              </router-link>
            </li>
            <li v-if="page === 0" class="nav-pill-arrow-item">
              <button
                type="button"
                class="nav-pill-arrow"
                :aria-label="t('nav.more')"
                :title="t('nav.more')"
                @click="showNavPage(1)"
              >
                <ChevronRight :size="16" />
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <!-- Right: settings and mobile toggle -->
      <div class="actions-group">
        <button
          class="icon-btn settings-btn"
          :aria-label="t('nav.settings')"
          :title="t('nav.settings')"
          @click="toggleSidebar"
        >
          <Settings :size="19" />
        </button>

        <button
          class="icon-btn mobile-toggle-btn"
          :aria-label="
            isMobileNavOpen ? t('nav.close_menu') : t('nav.open_menu')
          "
          :aria-expanded="isMobileNavOpen"
          @click="toggleMobileNav"
        >
          <X v-if="isMobileNavOpen" :size="22" />
          <Menu v-else :size="22" />
        </button>
      </div>
    </div>

    <transition name="mobile-sheet">
      <div
        v-if="isMobileNavOpen"
        class="mobile-menu-overlay"
        @click.self="closeMobileNav"
      >
        <div class="mobile-menu-card">
          <ul class="mobile-nav-list">
            <li v-for="item in mobileItems" :key="item.path">
              <router-link
                :to="item.path"
                class="mobile-nav-link"
                :class="{ 'is-active': isActive(item) }"
                @click="closeMobileNav"
              >
                <span>{{ t(item.labelKey) }}</span>
                <span class="mobile-arrow">&rarr;</span>
              </router-link>
            </li>
          </ul>

          <div class="mobile-footer">
            <div class="mobile-socials">
              <a
                :href="github.url"
                target="_blank"
                rel="noopener noreferrer"
                class="mobile-social-link"
                :aria-label="github.label"
              >
                <Github :size="18" />
                <span>{{ github.label }}</span>
              </a>

              <a
                :href="linkedin.url"
                target="_blank"
                rel="noopener noreferrer"
                class="mobile-social-link"
                :aria-label="linkedin.label"
              >
                <Linkedin :size="18" />
                <span>{{ linkedin.label }}</span>
              </a>
            </div>

            <p class="mobile-copyright">
              {{ t('footer.rights', { year, brand: 'NEAT' }) }}
            </p>
          </div>
        </div>
      </div>
    </transition>
  </header>
</template>

<style scoped>
.smart-navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  padding: 1.1rem var(--spacing-xl);
  transition:
    transform var(--transition-base),
    background-color var(--transition-base),
    border-color var(--transition-base),
    padding var(--transition-base),
    box-shadow var(--transition-base);
}

.smart-navbar.hidden {
  transform: translateY(-100%);
}

.smart-navbar.scrolled {
  background-color: var(--bg-surface-elevated);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--border-subtle);
  padding: 0.75rem var(--spacing-xl);
  box-shadow: var(--shadow-card);
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1300px;
  margin: 0 auto;
}

/* Logo */
.brand-group {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.brand-logo {
  font-size: var(--text-lg);
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  transition: opacity var(--transition-fast);
}

.brand-logo:hover {
  opacity: 0.85;
}

.social-links {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding-left: 0.85rem;
  border-left: 1px solid var(--border-subtle);
}

/* Nav pill */
.desktop-nav {
  display: flex;
  align-items: center;
}

.nav-pill {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  /* width (inline) is that of the page in view; the padding sits outside it */
  box-sizing: content-box;
  padding: 0.3rem 0.4rem;
  background-color: var(--bg-surface-2);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-inset);
  transition: width 0.45s cubic-bezier(0.32, 0.72, 0, 1);
}

/* max-content: the measure is the same in or out of the flow */
.nav-pill-list {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  width: max-content;
  flex-shrink: 0;
  transition:
    opacity 0.25s ease 0.12s,
    visibility 0s;
}

.nav-pill-list.is-away {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.15s ease,
    visibility 0s 0.15s;
}

.nav-pill-arrow-item {
  display: flex;
}

.nav-pill-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-block: -0.4rem;
  padding: 0.4rem 0.45rem;
  border-radius: var(--radius-full);
  color: var(--text-secondary);
  transition:
    color var(--transition-fast),
    background-color var(--transition-fast);
}

.nav-pill-arrow:hover {
  color: var(--text-primary);
  background-color: var(--primary-subtle);
}

.nav-pill-link {
  /* inline-block so the active item's ::before sits over the link background;
     the negative margin cancels the vertical padding in the height, as in inline mode */
  display: inline-block;
  margin-block: -0.4rem;
  font-size: var(--text-menu);
  font-weight: 600;
  letter-spacing: 0.4px;
  color: var(--text-secondary);
  padding: 0.4rem 0.95rem;
  border-radius: var(--radius-full);
  transition: all var(--transition-fast);
  white-space: nowrap;
}

.nav-pill-link:hover {
  color: var(--text-primary);
  background-color: var(--primary-subtle);
}

.nav-pill-link.is-active {
  color: var(--text-on-primary);
  background-color: var(--primary);
  box-shadow: 0 2px 10px var(--primary-glow);
}

/* Over the hero: the active item cycles through the hero's neon colors, one at
   a time (A -> B -> C -> A), with ease-in-out on each step.
   The color sits on a ::before so the fade in/out of the hero stays smooth
   without fighting the animation. */
.nav-pill-link.is-active,
.mobile-nav-link.is-active {
  position: relative;
  isolation: isolate;
}

.nav-pill-link.is-active::before,
.mobile-nav-link.is-active::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background-color: var(--neon-pink);
  opacity: 0;
  transition: opacity 0.6s ease;
}

.on-hero .nav-pill-link.is-active,
.on-hero .mobile-nav-link.is-active {
  text-shadow: var(--shadow-text-on-neon);
  box-shadow: 0 2px 14px var(--neon-pink);
  animation: hero-pill-cycle 6s ease-in-out infinite;
}

:root[data-theme='light'] .on-hero .nav-pill-link.is-active,
:root[data-theme='light'] .on-hero .mobile-nav-link.is-active {
  animation-name: hero-pill-cycle-light;
}

.on-hero .nav-pill-link.is-active::before,
.on-hero .mobile-nav-link.is-active::before {
  opacity: 1;
}

/* The pill and its glow stay pink and a filter takes both to magenta and cyan.
   Filter animates on the compositor; background-color and box-shadow do not, and
   repainted the page every frame. The values reproduce the --neon-magenta and --neon-cyan
   tokens from each theme's --neon-pink; the white text does not change */
@keyframes hero-pill-cycle {
  0%,
  100% {
    filter: hue-rotate(0deg) saturate(1) brightness(1);
  }
  33.333% {
    filter: hue-rotate(-58deg) saturate(2.6) brightness(1);
  }
  66.666% {
    filter: hue-rotate(-91deg) saturate(1.9) brightness(2.3);
  }
}

@keyframes hero-pill-cycle-light {
  0%,
  100% {
    filter: hue-rotate(0deg) saturate(1) brightness(1);
  }
  33.333% {
    filter: hue-rotate(-44deg) saturate(0.9) brightness(1.15);
  }
  66.666% {
    filter: hue-rotate(-141deg) saturate(1.5) brightness(1.3);
  }
}

.motion-off .on-hero .nav-pill-link.is-active,
.motion-off .on-hero .mobile-nav-link.is-active,
:root.motion-off[data-theme='light'] .on-hero .nav-pill-link.is-active,
:root.motion-off[data-theme='light'] .on-hero .mobile-nav-link.is-active {
  animation: none;
}

/* Actions */
.actions-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.icon-btn {
  color: var(--text-secondary);
  padding: 0.5rem;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.icon-btn:hover {
  color: var(--primary-text);
  background-color: var(--primary-subtle);
  transform: translateY(-1px);
}

.settings-btn:hover {
  transform: rotate(30deg);
}

.mobile-toggle-btn {
  display: none;
  color: var(--text-primary);
}

/* Mobile menu */
.mobile-menu-overlay {
  position: fixed;
  top: 100%;
  left: 0;
  width: 100%;
  min-height: calc(100vh - 65px);
  background-color: var(--backdrop);
  z-index: 999;
  padding: var(--spacing-sm) var(--spacing-md) var(--spacing-xl)
    var(--spacing-md);
  display: flex;
  flex-direction: column;
}

.mobile-menu-card {
  background-color: var(--bg-surface-1);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  max-width: 500px;
  width: 100%;
  margin: 0 auto;
  will-change: transform, opacity;
}

.mobile-nav-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.mobile-nav-link {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  font-family: var(--font-heading);
  font-size: var(--text-base);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all var(--transition-fast);
}

.mobile-nav-link:hover {
  color: var(--text-primary);
  background-color: var(--bg-surface-2);
  padding-left: 1.25rem;
}

.mobile-nav-link.is-active {
  color: var(--text-on-primary);
  background-color: var(--primary);
}

.mobile-arrow {
  opacity: 0.6;
  font-size: var(--text-base);
}

.mobile-footer {
  border-top: 1px solid var(--border-subtle);
  padding-top: var(--spacing-sm);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.mobile-socials {
  display: flex;
  gap: var(--spacing-md);
}

.mobile-social-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: var(--text-xs);
  color: var(--text-secondary);
  padding: 0.4rem 0.6rem;
  border-radius: var(--radius-sm);
  background-color: var(--bg-surface-2);
  transition: all var(--transition-fast);
}

.mobile-social-link:hover {
  color: var(--primary-text);
}

.mobile-copyright {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

/* Transitions */
.mobile-sheet-enter-active,
.mobile-sheet-leave-active {
  transition: opacity var(--transition-fast);
}

.mobile-sheet-enter-active .mobile-menu-card {
  transition:
    transform 0.28s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.28s ease;
}

.mobile-sheet-leave-active .mobile-menu-card {
  transition:
    transform 0.2s ease-in,
    opacity 0.2s ease;
}

.mobile-sheet-enter-from,
.mobile-sheet-leave-to {
  opacity: 0;
}

.mobile-sheet-enter-from .mobile-menu-card {
  transform: translate3d(0, -16px, 0);
  opacity: 0;
}

.mobile-sheet-leave-to .mobile-menu-card {
  transform: translate3d(0, -16px, 0);
  opacity: 0;
}

/* Compact: decided in the script (isCompact), not by a fixed width. The pill
   leaves the view but stays in the layout, so its measure stays valid. */
.is-compact .desktop-only {
  display: none !important;
}

.is-compact .desktop-nav {
  position: absolute;
  visibility: hidden;
  pointer-events: none;
}

.is-compact .mobile-toggle-btn {
  display: flex;
}

.smart-navbar.is-compact {
  padding: 0.9rem var(--spacing-md);
}

.smart-navbar.is-compact.scrolled {
  padding: 0.75rem var(--spacing-md);
}
</style>
