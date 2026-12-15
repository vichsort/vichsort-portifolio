import { computed, ref, watch } from 'vue';
import { useLocalStorage, usePreferredReducedMotion } from '@vueuse/core';
import i18n, { initialLang, loadLocale } from '@/core/i18n';
import { isCollecting, setCollecting } from '@/core/analytics';
import { trackLoading } from './useLoading';
import { DEFAULT_LANG, isLang } from '@/core/i18n/languages';

const isSidebarOpen = ref(false);
// Group of the sidebar to show when it opens ('privacy'), or null for the top
const sidebarGroup = ref(null);
const isAnalyticsOn = ref(isCollecting());
// The choice may have been made in another tab
watch(isSidebarOpen, (open) => {
  if (open) isAnalyticsOn.value = isCollecting();
});
// Only a choice made by the visitor is stored: null until then, and the site stays in the
// language it opened in (the browser's, see core/i18n)
const chosenLang = useLocalStorage('user-lang', null);
const currentLang = computed(() =>
  isLang(chosenLang.value) ? chosenLang.value : initialLang,
);
// writeDefaults: false /// without it the default is stored at once and initSettings
// never notices it is the first visit (and does not apply the system preference)
const areAnimationsEnabled = useLocalStorage('user-animations-enabled', true, {
  writeDefaults: false,
});
const systemMotion = usePreferredReducedMotion();

// The system decides only on the first visit (initSettings, and the script in index.html);
// after that the animations switch wins, also to turn animations on (n28)
const isMotionAllowed = computed(() => areAnimationsEnabled.value);
const fontSizeLevel = useLocalStorage('user-font-size-level', 0);
// Back-to-back language changes: the last one wins, even if an earlier one finishes downloading later
let languageRequest = 0;

export function useSettings() {
  const toggleSidebar = () => {
    sidebarGroup.value = null;
    isSidebarOpen.value = !isSidebarOpen.value;
  };

  const openPrivacy = () => {
    sidebarGroup.value = 'privacy';
    isSidebarOpen.value = true;
  };

  const toggleAnalytics = () => {
    isAnalyticsOn.value = setCollecting(!isAnalyticsOn.value);
  };

  const closeSidebar = () => {
    isSidebarOpen.value = false;
  };

  // The language changes only once its dictionary and texts have arrived (a13)
  const showLanguage = async (lang) => {
    const request = ++languageRequest;
    await trackLoading(loadLocale(lang));
    if (request !== languageRequest) return;
    i18n.global.locale.value = lang;

    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('lang', lang);
    }
  };

  /** The visitor's choice: stored, even when it is the language already on screen. */
  const setLanguage = (value) => {
    chosenLang.value = isLang(value) ? value : DEFAULT_LANG;
    return showLanguage(chosenLang.value);
  };

  const toggleAnimations = () => {
    areAnimationsEnabled.value = !areAnimationsEnabled.value;
    updateAnimationClass();
  };

  // html.motion-off: the class all CSS checks (utilities.css and components)
  const updateAnimationClass = () => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle(
        'motion-off',
        !isMotionAllowed.value,
      );
    }
  };

  const changeFontSize = (direction) => {
    if (direction === 'up' && fontSizeLevel.value < 3) fontSizeLevel.value++;
    if (direction === 'down' && fontSizeLevel.value > -1) fontSizeLevel.value--;
    applyFontSize();
  };

  const applyFontSize = () => {
    if (typeof document !== 'undefined') {
      // In % of the browser size, not px: whoever already uses a larger system font
      // keeps it, and each level adds 12.5% (2px over the 16px base)
      document.documentElement.style.fontSize = `${100 + fontSizeLevel.value * 12.5}%`;
    }
  };

  const initSettings = () => {
    showLanguage(currentLang.value);

    if (
      systemMotion.value === 'reduce' &&
      localStorage.getItem('user-animations-enabled') === null
    ) {
      areAnimationsEnabled.value = false;
    }

    updateAnimationClass();
    applyFontSize();
  };

  watch(areAnimationsEnabled, () => {
    updateAnimationClass();
  });

  return {
    isSidebarOpen,
    sidebarGroup,
    toggleSidebar,
    openPrivacy,
    closeSidebar,
    currentLang,
    setLanguage,
    areAnimationsEnabled,
    isMotionAllowed,
    toggleAnimations,
    isAnalyticsOn,
    toggleAnalytics,
    changeFontSize,
    fontSizeLevel,
    initSettings,
  };
}
