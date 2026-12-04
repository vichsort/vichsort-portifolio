import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  useDebounceFn,
  useDocumentVisibility,
  useIntersectionObserver,
  useMutationObserver,
  useResizeObserver,
} from '@vueuse/core';
import { AsciiField } from '@/shared/ascii/AsciiField';
import { readPalette } from '@/shared/ascii/palette';
import { useSettings } from '@/shared/composables/useSettings';

/**
 * Ties an AsciiField to the component lifecycle.
 *
 * - Rebuilds the grid when the container resizes or the fonts finish loading.
 * - Rereads the palette when the theme (`data-theme` on <html>) changes.
 * - Pauses the loop off screen or with the tab hidden.
 * - Freezes the drawing (static) when animations are off on the site
 *   or the system asks for reduced motion.
 *
 * @param {import('vue').Ref<HTMLCanvasElement|null>} canvasRef - canvas inside the animated container
 * @param {{ createLayers: () => object[], tokens: object, options?: object }} config
 * @returns {{ active: import('vue').ComputedRef<boolean>, motion: import('vue').ComputedRef<boolean> }}
 */
export function useAsciiField(
  canvasRef,
  { createLayers, tokens, options = {} },
) {
  let field = null;

  const host = computed(() => canvasRef.value?.parentElement ?? null);
  const isVisible = ref(false);
  const documentVisibility = useDocumentVisibility();
  const { isMotionAllowed: motion } = useSettings();
  const active = computed(
    () => isVisible.value && documentVisibility.value === 'visible',
  );

  const syncLoop = () => {
    if (!field) return;
    if (motion.value && active.value) field.start();
    else field.stop();
  };

  onMounted(() => {
    const canvas = canvasRef.value;
    const fontFamily =
      getComputedStyle(canvas).getPropertyValue('--font-mono').trim() ||
      'monospace';

    field = new AsciiField(canvas, {
      layers: createLayers(),
      palette: readPalette(canvas, tokens),
      motion: motion.value,
      fontFamily,
      ...options,
    });
    syncLoop();

    // Protected areas change size when the web fonts finish loading
    document.fonts?.ready.then(() => field?.setup());
  });

  onBeforeUnmount(() => {
    field?.destroy();
    field = null;
  });

  useResizeObserver(
    host,
    useDebounceFn(() => field?.setup(), 150),
  );

  useIntersectionObserver(host, ([entry]) => {
    isVisible.value = entry?.isIntersecting ?? false;
  });

  useMutationObserver(
    document.documentElement,
    () => field?.setPalette(readPalette(canvasRef.value, tokens)),
    { attributes: true, attributeFilter: ['data-theme'] },
  );

  watch(motion, (value) => {
    field?.setMotion(value);
    syncLoop();
  });
  watch(active, syncLoop);

  return { active, motion };
}
