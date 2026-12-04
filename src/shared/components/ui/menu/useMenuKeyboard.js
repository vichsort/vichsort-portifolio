const itemsOf = (list) => [...list.querySelectorAll('[role="menuitem"]')];

/** Focuses the row at the index (negative counts from the end; past the end wraps to the start). */
function focusAt(list, index) {
  const items = itemsOf(list);
  if (!items.length) return;
  items[((index % items.length) + items.length) % items.length].focus({
    preventScroll: true,
  });
}

export const focusFirst = (list) => list && focusAt(list, 0);

/**
 * Keyboard for a menu panel (ARIA menu pattern):
 * ↑↓ Home End move between rows, → enters the submenu, ← goes back, Esc closes, Tab leaves.
 * Enter and Space are the native click of buttons and links.
 *
 * @param {{
 *   onRight?: (el: HTMLElement) => boolean,
 *   onLeft?: () => boolean,
 *   onEscape: () => void,
 *   onTab: () => void
 * }} handlers
 *   onRight and onLeft return false when there is nothing to do, and the key goes on as usual.
 * @returns {(event: KeyboardEvent) => void} for the panel's @keydown
 */
export function useMenuKeyboard({
  onRight = () => false,
  onLeft = () => false,
  onEscape,
  onTab,
}) {
  return (event) => {
    const list = event.currentTarget;
    const current = itemsOf(list).indexOf(document.activeElement);

    switch (event.key) {
      case 'ArrowDown':
        focusAt(list, current + 1);
        break;
      case 'ArrowUp':
        focusAt(list, current < 0 ? -1 : current - 1);
        break;
      case 'Home':
        focusAt(list, 0);
        break;
      case 'End':
        focusAt(list, -1);
        break;
      case 'ArrowRight':
        if (!onRight(document.activeElement)) return;
        break;
      case 'ArrowLeft':
        if (!onLeft()) return;
        break;
      case 'Escape':
        onEscape();
        break;
      case 'Tab':
        onTab();
        return;
      default:
        return;
    }

    event.preventDefault();
    event.stopPropagation();
  };
}
