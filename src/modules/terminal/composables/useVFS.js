import { ref, computed } from 'vue';
import { createVfsManifest } from '../core/vfs/manifest.ts';
import { VfsEngine, formatDisplayPath } from '../core/vfs/engine.ts';

/**
 * VFS with a reactive current directory, for the prompt and the window title.
 *
 * @returns {{ vfs: VfsEngine, currentPath: import('vue').Ref<string>, displayPath: import('vue').ComputedRef<string> }}
 */
export function useVFS() {
  const currentPath = ref('/');
  const vfs = new VfsEngine(createVfsManifest(), {
    onChange: (path) => {
      currentPath.value = path;
    },
  });
  const displayPath = computed(() => formatDisplayPath(currentPath.value));

  return { vfs, currentPath, displayPath };
}
