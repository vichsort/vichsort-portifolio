<script setup>
import { nextTick, useTemplateRef, watch } from 'vue';
import { useScrollLock, onKeyStroke } from '@vueuse/core';
import { useSettings } from '@/shared/composables/useSettings';
import { useTheme } from '@/shared/composables/useTheme';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { X, Sun, Moon, Minus, Plus, SquareTerminal } from 'lucide-vue-next';
import { hasPrivacyControl } from '@/core/analytics';
import { LANGUAGES } from '@/core/i18n/languages';

const {
  isSidebarOpen,
  sidebarGroup,
  closeSidebar,
  currentLang,
  setLanguage,
  areAnimationsEnabled,
  toggleAnimations,
  changeFontSize,
  fontSizeLevel,
  isAnalyticsOn,
  toggleAnalytics,
} = useSettings();

const { theme, toggleTheme } = useTheme();

// With the sidebar open, the page behind does not scroll
const isLocked = useScrollLock(
  typeof document !== 'undefined' ? document.body : null,
);
const privacyNotice = useTemplateRef('privacyNotice');
watch(isSidebarOpen, async (open) => {
  isLocked.value = open;
  // From the footer link: straight to the notice, at the end of the list
  if (!open || sidebarGroup.value !== 'privacy') return;
  await nextTick();
  privacyNotice.value?.focus();
});

// The browser's request not to be tracked wins over the switch
const privacyControl = hasPrivacyControl();

onKeyStroke('Escape', (e) => {
  if (isSidebarOpen.value) {
    e.preventDefault();
    closeSidebar();
  }
});

const { t } = useI18n();
const year = new Date().getFullYear();
const router = useRouter();

const openTerminal = () => {
  closeSidebar();
  router.push('/terminal');
};
</script>

<template>
  <teleport to="body">
    <transition name="slide-fade">
      <div
        v-if="isSidebarOpen"
        class="sidebar-overlay"
        @click.self="closeSidebar"
      >
        <aside class="sidebar-panel">
          <header class="sidebar-header">
            <h3 class="sidebar-title">{{ t('settings.title') }}</h3>

            <button
              class="close-btn"
              :aria-label="t('settings.close_menu')"
              @click="closeSidebar"
            >
              <X :size="22" />
            </button>
          </header>

          <div class="sidebar-content">
            <div class="setting-group">
              <label class="group-label">{{
                t('settings.appearance.label')
              }}</label>
              <button
                class="theme-toggle-btn"
                :class="theme"
                @click="toggleTheme"
              >
                <div class="theme-icon">
                  <Sun v-if="theme === 'light'" :size="18" />
                  <Moon v-else :size="18" />
                </div>
                <span>
                  {{
                    theme === 'dark'
                      ? t('settings.appearance.dark')
                      : t('settings.appearance.light')
                  }}
                </span>
              </button>
            </div>

            <hr class="divider" />

            <div class="setting-group">
              <label class="group-label">{{ t('settings.language') }}</label>
              <div class="lang-grid">
                <button
                  v-for="lang in LANGUAGES"
                  :key="lang.code"
                  class="lang-btn"
                  :class="{ active: currentLang === lang.code }"
                  @click="setLanguage(lang.code)"
                >
                  <span class="lang-code">{{ lang.code }}</span>
                  <span class="lang-name">{{ lang.label }}</span>
                </button>
              </div>
            </div>

            <hr class="divider" />

            <div class="setting-group">
              <label class="group-label">{{
                t('settings.accessibility.label')
              }}</label>

              <div class="control-row">
                <span class="control-label">{{
                  t('settings.accessibility.font_size')
                }}</span>
                <div class="stepper">
                  <button
                    :disabled="fontSizeLevel <= -1"
                    :aria-label="t('settings.accessibility.font_decrease')"
                    @click="changeFontSize('down')"
                  >
                    <Minus :size="14" />
                  </button>
                  <span class="stepper-value">
                    {{ fontSizeLevel > 0 ? '+' : '' }}{{ fontSizeLevel }}
                  </span>
                  <button
                    :disabled="fontSizeLevel >= 3"
                    :aria-label="t('settings.accessibility.font_increase')"
                    @click="changeFontSize('up')"
                  >
                    <Plus :size="14" />
                  </button>
                </div>
              </div>

              <div class="control-row">
                <span class="control-label">{{
                  t('settings.accessibility.animations')
                }}</span>
                <button
                  class="toggle-btn"
                  :class="{ active: areAnimationsEnabled }"
                  :aria-pressed="areAnimationsEnabled"
                  @click="toggleAnimations"
                >
                  {{
                    areAnimationsEnabled
                      ? t('settings.accessibility.on')
                      : t('settings.accessibility.off')
                  }}
                </button>
              </div>
            </div>

            <hr class="divider" />

            <div class="setting-group">
              <label class="group-label">{{
                t('settings.terminal.label')
              }}</label>
              <button
                type="button"
                class="theme-toggle-btn"
                @click="openTerminal"
              >
                <div class="theme-icon">
                  <SquareTerminal :size="18" />
                </div>
                <span>{{ t('settings.terminal.open') }}</span>
              </button>
            </div>

            <hr class="divider" />

            <div
              ref="privacyNotice"
              class="setting-group privacy-group"
              role="group"
              aria-labelledby="privacy-label"
              tabindex="-1"
            >
              <span id="privacy-label" class="group-label">{{
                t('settings.privacy.label')
              }}</span>
              <p id="privacy-notice" class="setting-note">
                {{ t('settings.privacy.notice') }}
              </p>
              <div class="control-row">
                <span id="privacy-switch-label" class="control-label">{{
                  t('settings.privacy.count_me')
                }}</span>
                <button
                  type="button"
                  role="switch"
                  class="toggle-btn"
                  :class="{ active: isAnalyticsOn }"
                  :aria-checked="isAnalyticsOn"
                  aria-labelledby="privacy-switch-label"
                  aria-describedby="privacy-notice"
                  :disabled="privacyControl"
                  @click="toggleAnalytics"
                >
                  {{
                    isAnalyticsOn
                      ? t('settings.accessibility.on')
                      : t('settings.accessibility.off')
                  }}
                </button>
              </div>
              <p v-if="privacyControl" class="setting-note">
                {{ t('settings.privacy.browser_refused') }}
              </p>
            </div>
          </div>

          <footer class="sidebar-footer">
            <i18n-t keypath="footer.rights" tag="p" class="copyright">
              <template #year>{{ year }}</template>
              <template #brand><a>NEAT</a></template>
            </i18n-t>
          </footer>
        </aside>
      </div>
    </transition>
  </teleport>
</template>

<style scoped>
.sidebar-overlay {
  position: fixed;
  inset: 0;
  background-color: var(--backdrop);
  z-index: 9999;
  display: flex;
  justify-content: flex-end;
}

.sidebar-panel {
  width: 100%;
  max-width: 380px;
  height: 100%;
  background-color: var(--bg-surface-1);
  border-left: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-sidebar);
  padding: var(--spacing-md);
  position: relative;
  overflow: hidden;
  will-change: transform;
}

.sidebar-header {
  padding: var(--spacing-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border-subtle);
}

.sidebar-title {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  color: var(--text-primary);
  letter-spacing: 0.5px;
}

.close-btn {
  color: var(--text-secondary);
  padding: 0.4rem;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.close-btn:hover {
  color: var(--primary-text);
  background-color: var(--primary-subtle);
  transform: rotate(90deg);
}

.sidebar-content {
  padding: var(--spacing-md);
  flex: 1;
  overflow-y: auto;
}

.setting-group {
  margin-bottom: var(--spacing-lg);
}

.group-label {
  display: block;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-muted);
  margin-bottom: var(--spacing-sm);
}

.divider {
  border: 0;
  height: 1px;
  background-color: var(--border-subtle);
  margin: 0 0 var(--spacing-lg) 0;
}

.theme-toggle-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  background-color: var(--bg-surface-2);
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
  font-size: var(--text-sm);
  font-weight: 500;
  transition: all var(--transition-fast);
}

.theme-toggle-btn:hover {
  border-color: var(--primary-border);
  background-color: var(--primary-subtle);
}

.theme-icon {
  color: var(--primary-text);
  display: flex;
  align-items: center;
}

.lang-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.lang-btn {
  background-color: var(--bg-surface-2);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  padding: 0.75rem 0.5rem;
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  transition: all var(--transition-fast);
}

.lang-btn:hover {
  border-color: var(--primary-border);
  color: var(--text-primary);
}

.lang-btn.active {
  background-color: var(--primary);
  color: var(--text-on-primary);
  border-color: var(--primary);
}

.lang-code {
  font-family: var(--font-heading);
  font-size: var(--text-lg);
  text-transform: uppercase;
}

.lang-name {
  font-size: var(--text-xs);
  font-weight: 600;
}

.control-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.control-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.stepper {
  display: flex;
  align-items: center;
  background-color: var(--bg-surface-2);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.stepper button {
  color: var(--text-primary);
  padding: 0.4rem 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--transition-fast);
}

.stepper button:hover:not(:disabled) {
  background-color: var(--primary-subtle);
  color: var(--primary-text);
}

.stepper button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.stepper-value {
  min-width: 28px;
  text-align: center;
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--text-primary);
}

.toggle-btn {
  background-color: var(--bg-surface-2);
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
  padding: 0.35rem 1rem;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.5px;
  transition: all var(--transition-fast);
}

.setting-note {
  margin-bottom: var(--spacing-sm);
  font-size: var(--text-sm);
  line-height: 1.5;
  color: var(--text-secondary);
}

/* Focused by the footer link, only to be read: the ring is for controls */
.privacy-group:focus {
  outline: none;
}

.privacy-group {
  scroll-margin-bottom: var(--spacing-lg);
}

.toggle-btn:disabled {
  cursor: not-allowed;
}

.toggle-btn.active {
  background-color: var(--primary);
  border-color: var(--primary);
  color: var(--text-on-primary);
}

.sidebar-footer {
  margin-top: auto;
  border-top: 1px solid var(--border-subtle);
  padding-top: var(--spacing-sm);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.copyright a {
  font-weight: bold;
  color: var(--accent-text);
}

/* Transitions */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: opacity var(--transition-base);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
}

.slide-fade-enter-active .sidebar-panel {
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-fade-leave-active .sidebar-panel {
  transition: transform 0.22s ease-in;
}

.slide-fade-enter-from .sidebar-panel,
.slide-fade-leave-to .sidebar-panel {
  transform: translate3d(100%, 0, 0);
}
</style>
