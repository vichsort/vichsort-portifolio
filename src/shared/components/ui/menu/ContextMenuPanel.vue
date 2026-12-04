<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { onClickOutside, useMediaQuery } from '@vueuse/core';
import MenuList from './MenuList.vue';
import { useMenuState } from './useMenuState';
import { useMenuPosition } from './useMenuPosition';
import { useSubmenuAim } from './useSubmenuAim';
import { useMenuKeyboard, focusFirst } from './useMenuKeyboard';

/**
 * macOS-style context menu panel, with no trigger of its own: it opens
 * anchored on any element (anchor). Generic: it takes a tree of items
 * (format in MenuList.vue) and does not know where it came from.
 *
 * Hovering a group opens its submenu alongside, and clicking the group locks it
 * open. On small screens the submenu slides into the menu itself, with a row
 * to go back. The panels go to <body>, so overflow does not clip them.
 *
 * The caller controls opening with v-model:open; the panel reports when it closes
 * by itself (Esc, click outside, route change, another menu opened) and gives
 * focus back to the anchor when closed from the keyboard.
 *
 * Used by ContextMenu (trigger in a <button>) and by NodeMenuHost
 * (triggers inside rendered HTML).
 */
const props = defineProps({
  // Element the menu is anchored on
  anchor: { type: Object, default: null },
  items: { type: Array, required: true },
  open: { type: Boolean, default: false },
  // Preferred side relative to the anchor (flips if it does not fit)
  placement: { type: String, default: 'bottom-start' },
  // Title of the first level (e.g. "Actions"); submenus have none
  title: { type: String, default: '' },
  // Clicks on these elements (refs or selectors) do not count as "outside"
  ignore: { type: Array, default: () => [] },
});

const emit = defineEmits(['update:open']);

const { t } = useI18n();
const route = useRoute();

const anchorEl = computed(() => props.anchor);
const rootEl = ref(null);
const submenuEl = ref(null);
const submenuAnchor = ref(null);

const state = useMenuState();
const drill = useMediaQuery('(max-width: 640px)');

const openGroup = computed(
  () =>
    props.items.find(
      (item) => item.children && item.key === state.submenu.value,
    ) || null,
);

// Side panel on desktop only; on mobile the group opens inside the root panel
const showSubmenu = computed(
  () => state.isOpen.value && !!openGroup.value && !drill.value,
);

const rootItems = computed(() => {
  if (!drill.value || !openGroup.value) return props.items;
  return [
    { key: '__back', label: t('common.back'), back: true },
    ...openGroup.value.children,
  ];
});

const root = useMenuPosition(anchorEl, rootEl, {
  placement: props.placement,
  offset: 8,
  open: state.isOpen,
});
const submenu = useMenuPosition(submenuAnchor, submenuEl, {
  placement: 'right-start',
  // Sits against the menu and aligns the submenu's first row with the group row
  offset: { mainAxis: 6, crossAxis: -5 },
  open: showSubmenu,
});

const aim = useSubmenuAim(submenuEl);

// Direction of the level change on mobile: going in ('forward') or out ('back')
const drillDirection = ref('forward');

// On mobile the new level exists only at the end of the transition (out-in): focus waits for it
let pendingFocus = null;

const focusLater = async (fn) => {
  if (drill.value) {
    pendingFocus = fn;
    return;
  }
  await nextTick();
  fn();
};

const onDrillEntered = () => {
  pendingFocus?.();
  pendingFocus = null;
};

/* Open and close */

const openMenu = async () => {
  state.open();
  await nextTick();
  focusFirst(rootEl.value);
};

const closeMenu = ({ restoreFocus = true } = {}) => {
  aim.cancel();
  state.close();
  if (restoreFocus) props.anchor?.focus({ preventScroll: true });
};

watch(
  () => props.open,
  (open) => (open ? openMenu() : closeMenu({ restoreFocus: false })),
  { immediate: true },
);

// Closed from inside (or because another menu opened): tell the caller
watch(state.isOpen, (open) => {
  if (open) return;
  submenuAnchor.value = null;
  if (props.open) emit('update:open', false);
});

onClickOutside(rootEl, () => closeMenu({ restoreFocus: false }), {
  ignore: computed(() => [anchorEl, submenuEl, ...props.ignore]),
});

watch(
  () => route.fullPath,
  () => closeMenu({ restoreFocus: false }),
);

onBeforeUnmount(() => state.close());

/* Submenu */

const openSubmenu = (item, anchor, { lock = false, focus = false } = {}) => {
  submenuAnchor.value = anchor;
  drillDirection.value = 'forward';
  // 'toggle': click on the group (locks, or unlocks if already locked); true: keyboard, always locks
  if (lock === 'toggle') state.clickSubmenu(item.key);
  else state.openSubmenu(item.key, { lock });
  if (focus)
    focusLater(() => focusFirst(drill.value ? rootEl.value : submenuEl.value));
};

const closeSubmenu = ({ focusGroup = false } = {}) => {
  const key = state.submenu.value;
  drillDirection.value = 'back';
  state.closeSubmenu();
  if (focusGroup) {
    focusLater(() =>
      rootEl.value
        ?.querySelector(`[data-key="${key}"]`)
        ?.focus({ preventScroll: true }),
    );
  }
};

/* Mouse */

const onRootEnter = (item, el) => {
  el.focus({ preventScroll: true });
  if (drill.value || state.locked.value) return;
  aim.defer(() => {
    if (item.children) openSubmenu(item, el);
    else state.closeSubmenu();
  });
};

const onRootActivate = (item, el, event) => {
  // Enter/Space also arrive as a click, but with detail 0
  const byKeyboard = event?.detail === 0;
  aim.cancel();

  if (item.back) {
    closeSubmenu({ focusGroup: byKeyboard });
  } else {
    openSubmenu(item, el, { lock: 'toggle', focus: drill.value && byKeyboard });
  }

  // On mobile the clicked row goes away with the level change: focus stays on the panel
  // (for Esc and the arrows), with no row highlighted
  if (drill.value && !byKeyboard)
    focusLater(() => rootEl.value?.focus({ preventScroll: true }));
};

const onSubmenuEnter = (item, el) => {
  aim.cancel();
  el.focus({ preventScroll: true });
};

const onSelect = () => closeMenu({ restoreFocus: false });

/* Keyboard */

const onRootKeydown = useMenuKeyboard({
  onRight: (el) => {
    const item = props.items.find(
      (i) => i.children && i.key === el?.dataset.key,
    );
    if (!item) return false;
    openSubmenu(item, el, { lock: true, focus: true });
    return true;
  },
  onLeft: () => {
    if (!drill.value || !openGroup.value) return false;
    closeSubmenu({ focusGroup: true });
    return true;
  },
  onEscape: () =>
    drill.value && openGroup.value
      ? closeSubmenu({ focusGroup: true })
      : closeMenu(),
  onTab: () => closeMenu({ restoreFocus: false }),
});

const onSubmenuKeydown = useMenuKeyboard({
  onLeft: () => {
    closeSubmenu({ focusGroup: true });
    return true;
  },
  onEscape: () => closeSubmenu({ focusGroup: true }),
  onTab: () => closeMenu({ restoreFocus: false }),
});
</script>

<template>
  <Teleport to="body">
    <Transition name="menu-pop">
      <div
        v-if="state.isOpen.value"
        ref="rootEl"
        class="menu-panel"
        tabindex="-1"
        :data-side="root.side.value"
        :style="root.floatingStyles.value"
        @mousemove="aim.track"
        @keydown="onRootKeydown"
      >
        <Transition
          :name="`menu-drill-${drillDirection}`"
          mode="out-in"
          @after-enter="onDrillEntered"
        >
          <MenuList
            :key="drill && openGroup ? openGroup.key : '__root'"
            :items="rootItems"
            :title="drill && openGroup ? '' : title"
            :active-key="drill ? null : state.submenu.value"
            @enter="onRootEnter"
            @activate="onRootActivate"
            @select="onSelect"
          />
        </Transition>
      </div>
    </Transition>

    <Transition name="menu-sub">
      <div
        v-if="showSubmenu"
        ref="submenuEl"
        class="menu-panel"
        :data-side="submenu.side.value"
        :style="submenu.floatingStyles.value"
        @keydown="onSubmenuKeydown"
      >
        <MenuList
          :items="openGroup.children"
          @enter="onSubmenuEnter"
          @select="onSelect"
        />
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* macOS-style panel: translucent, 10px corners, diffuse shadow */
.menu-panel {
  z-index: var(--z-menu);
  min-width: 13rem;
  max-width: min(20rem, calc(100vw - 16px));
  padding: 5px;
  border: 1px solid var(--menu-border);
  border-radius: 10px;
  background-color: var(--menu-bg);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  box-shadow: var(--menu-shadow);
  font-family: var(--font-body);
  font-size: var(--text-menu);
  font-weight: 500;
  overflow: hidden;
  outline: none;
}

/* Open: slides down from the trigger, or up when the menu opened above it */
.menu-panel[data-side='bottom'] {
  transform-origin: top center;
}

.menu-panel[data-side='top'] {
  transform-origin: bottom center;
}

.menu-pop-enter-active {
  transition:
    opacity 0.16s ease,
    transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.menu-pop-leave-active {
  transition:
    opacity 0.12s ease,
    transform 0.12s ease;
}

.menu-pop-enter-from,
.menu-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}

.menu-pop-enter-from[data-side='top'],
.menu-pop-leave-to[data-side='top'] {
  transform: translateY(6px) scale(0.97);
}

/* Submenu: slides out of the menu, toward the side it opened on */
.menu-sub-enter-active {
  transition:
    opacity 0.12s ease,
    transform 0.16s cubic-bezier(0.16, 1, 0.3, 1);
}

.menu-sub-leave-active {
  transition: opacity 0.08s ease;
}

.menu-sub-enter-from,
.menu-sub-leave-to {
  opacity: 0;
}

.menu-sub-enter-from[data-side='right'] {
  transform: translateX(-4px);
}

.menu-sub-enter-from[data-side='left'] {
  transform: translateX(4px);
}

/* Mobile: the new level comes in from the right; going back, from the left */
.menu-drill-forward-enter-active,
.menu-drill-forward-leave-active,
.menu-drill-back-enter-active,
.menu-drill-back-leave-active {
  transition:
    opacity 0.1s ease,
    transform 0.14s ease;
}

.menu-drill-forward-enter-from,
.menu-drill-back-leave-to {
  opacity: 0;
  transform: translateX(12px);
}

.menu-drill-forward-leave-to,
.menu-drill-back-enter-from {
  opacity: 0;
  transform: translateX(-12px);
}
</style>
