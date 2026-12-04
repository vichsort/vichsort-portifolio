import { readonly, ref } from 'vue';

// Global state: true while the home hero is behind the navbar
const isHeroActive = ref(false);

/**
 * Shares across components whether the navbar is over the hero section.
 * The hero reports (setHeroActive); the navbar reacts (isHeroActive).
 */
export function useHeroPresence() {
  const setHeroActive = (value) => {
    isHeroActive.value = value;
  };

  return {
    isHeroActive: readonly(isHeroActive),
    setHeroActive,
  };
}
