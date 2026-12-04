import { computed } from 'vue';
import { useFloating, autoUpdate, offset, flip, shift } from '@floating-ui/vue';

// Minimum distance from the screen edges
const VIEWPORT_PADDING = 8;

/**
 * Position of a menu panel anchored on an element, with @floating-ui.
 * Flips to the opposite side if it does not fit (below → above, right → left),
 * stays inside the screen edges and follows scroll and resize while open.
 *
 * Positions by top/left (transform: false) so transform stays free
 * for the enter animation.
 *
 * @param {import('vue').Ref<HTMLElement|null>} reference
 * @param {import('vue').Ref<HTMLElement|null>} floating
 * @param {{ placement: string, offset?: number|object, open?: import('vue').Ref<boolean> }} options
 * @returns {{ floatingStyles: import('vue').Ref<object>, side: import('vue').ComputedRef<string> }}
 *   side: the side chosen in the end ('top', 'bottom', 'left', 'right'), for the animation
 */
export function useMenuPosition(
  reference,
  floating,
  { placement, offset: distance = 8, open },
) {
  const { floatingStyles, placement: finalPlacement } = useFloating(
    reference,
    floating,
    {
      placement,
      open,
      strategy: 'fixed',
      transform: false,
      middleware: [
        offset(distance),
        flip({ padding: VIEWPORT_PADDING }),
        shift({ padding: VIEWPORT_PADDING }),
      ],
      whileElementsMounted: autoUpdate,
    },
  );

  const side = computed(() => finalPlacement.value.split('-')[0]);

  return { floatingStyles, side };
}
