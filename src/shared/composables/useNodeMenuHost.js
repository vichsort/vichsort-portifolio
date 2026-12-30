import { ref, shallowRef, watch } from 'vue';

/**
 * A single node menu for triggers that are not Vue components: the wikilinks
 * to techs, topics and roles inside rendered HTML (n10).
 *
 * The v-content-links directive calls toggle(id, button); NodeMenuHost (mounted
 * once in App.vue) shows the menu anchored on the button.
 */
const nodeId = ref(null);
// Node that owns the text holding the trigger: left out of the menu
const sourceId = ref(null);
const anchor = shallowRef(null);
const isOpen = ref(false);
// Counts openings: each new trigger gets a new panel, even for the same node
const session = ref(0);

// The buttons come from v-html, with no binding: aria-expanded is kept here
watch([anchor, isOpen], ([el, open], [previous]) => {
  if (previous && previous !== el)
    previous.setAttribute('aria-expanded', 'false');
  el?.setAttribute('aria-expanded', String(open));
});

/** Opens the node menu on the button; clicking the same open button again closes it. */
function toggle(id, el, source = null) {
  if (isOpen.value && anchor.value === el) {
    isOpen.value = false;
    return;
  }
  nodeId.value = id;
  sourceId.value = source;
  anchor.value = el;
  session.value++;
  isOpen.value = true;
}

const close = () => {
  isOpen.value = false;
};

export function useNodeMenuHost() {
  return { nodeId, sourceId, anchor, isOpen, session, toggle, close };
}
