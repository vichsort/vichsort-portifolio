import { computed, ref, watch } from 'vue';

// The open menu across the whole site: opening one closes the other
const activeMenu = ref(null);

/**
 * State of a context menu: open or not, which submenu is open
 * and whether a click locked it.
 *
 * As on macOS: hovering a row opens its submenu, and a click
 * locks the submenu open (hovering other rows no longer switches it).
 * Only one submenu level, which is what the node menu uses.
 */
export function useMenuState() {
  const id = Symbol('menu');

  const isOpen = computed(() => activeMenu.value === id);
  const submenu = ref(null); // key of the group with an open submenu
  const locked = ref(false);

  const closeSubmenu = () => {
    submenu.value = null;
    locked.value = false;
  };

  const open = () => {
    activeMenu.value = id;
  };

  const close = () => {
    if (isOpen.value) activeMenu.value = null;
  };

  const toggle = () => (isOpen.value ? close() : open());

  /** Opens the group's submenu; with lock, it stays until another click. */
  const openSubmenu = (key, { lock = false } = {}) => {
    submenu.value = key;
    locked.value = lock;
  };

  /** Click on a group: opens and locks; clicking the locked group again closes it. */
  const clickSubmenu = (key) => {
    if (submenu.value === key && locked.value) closeSubmenu();
    else openSubmenu(key, { lock: true });
  };

  watch(isOpen, (value) => {
    if (!value) closeSubmenu();
  });

  return {
    isOpen,
    submenu,
    locked,
    open,
    close,
    toggle,
    openSubmenu,
    closeSubmenu,
    clickSubmenu,
  };
}
