import { onBeforeUnmount, unref } from 'vue';

// Wait before switching the submenu when hovering a row
const HOVER_DELAY = 60;
// Wait when the mouse seems headed for the open submenu
const AIM_DELAY = 280;
// Vertical slack of the triangle past the submenu edges
const AIM_SLACK = 12;

const sign = (p, a, b) => (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);

function inTriangle(p, a, b, c) {
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  const negative = d1 < 0 || d2 < 0 || d3 < 0;
  const positive = d1 > 0 || d2 > 0 || d3 > 0;
  return !(negative && positive);
}

/**
 * Diagonal tolerance for the submenu: the mouse can cross other rows on its way
 * to the open submenu without switching it.
 *
 * Keeps the last two mouse positions. If the current one is in the triangle between
 * the previous one and the nearest submenu edge, the mouse is headed there:
 * the switch waits longer. If the mouse stops on a row, the switch happens anyway.
 *
 * @param {import('vue').Ref<HTMLElement|null>} submenuEl
 */
export function useSubmenuAim(submenuEl) {
  let previous = null;
  let last = null;
  let timer = null;

  const track = (event) => {
    previous = last;
    last = { x: event.clientX, y: event.clientY };
  };

  const aiming = () => {
    const el = unref(submenuEl);
    if (!el || !previous || !last) return false;
    const rect = el.getBoundingClientRect();
    // Submenu to the right or left of the menu (the placement may flip)
    const edge = rect.left >= last.x ? rect.left : rect.right;
    return inTriangle(
      last,
      previous,
      { x: edge, y: rect.top - AIM_SLACK },
      { x: edge, y: rect.bottom + AIM_SLACK },
    );
  };

  const cancel = () => {
    clearTimeout(timer);
    timer = null;
  };

  /** Schedules the submenu switch, waiting longer if the mouse is headed for it. */
  const defer = (fn) => {
    cancel();
    timer = setTimeout(fn, aiming() ? AIM_DELAY : HOVER_DELAY);
  };

  onBeforeUnmount(cancel);

  return { track, defer, cancel };
}
