import {
  computed,
  toValue,
  type ComputedRef,
  type MaybeRefOrGetter,
} from 'vue';
import { useI18n } from 'vue-i18n';
import { content } from './index.ts';
import { buildNodeMenu, type NodeMenuGroup } from './nodeMenu.ts';
import type { NodeType } from './types.ts';

/** Item of the generic ContextMenu (shared/components/ui/menu). */
export interface MenuItem {
  key: string;
  label: string;
  to?: string | null;
  children?: MenuItem[];
  separator?: boolean;
}

/**
 * ContextMenu items for a node, in the active language: the bridge between the
 * model (buildNodeMenu) and the generic menu (shared/components/ui/menu).
 *
 * - The group title comes from the dictionary (node_menu.<type>), singular or plural.
 * - Group with a single item: the row itself links to it.
 * - Group with more: a submenu with the items and, if cut, "see all" at the end.
 * - Items without a target (related techs) stay in the submenu as information.
 *
 * Options are passed on to buildNodeMenu.
 */
export function useNodeMenu(
  id: MaybeRefOrGetter<string>,
  options: {
    types?: NodeType[];
    limit?: number;
    exclude?: MaybeRefOrGetter<string[]>;
  } = {},
): ComputedRef<MenuItem[]> {
  const { t, locale } = useI18n();

  const toMenuItem = (group: NodeMenuGroup): MenuItem => {
    const label = t(`node_menu.${group.type}`, group.count);
    const [only] = group.items;

    if (group.count === 1 && only.to)
      return { key: group.type, label, to: only.to };

    const children: MenuItem[] = group.items.map((item) => ({
      key: item.id,
      label: item.label,
      to: item.to,
    }));
    if (group.more)
      children.push({
        key: '__more',
        label: t('node_menu.see_all'),
        to: group.more,
        separator: true,
      });

    return { key: group.type, label, children };
  };

  return computed(() =>
    buildNodeMenu(content, toValue(id), {
      ...options,
      exclude: toValue(options.exclude) || [],
      lang: locale.value,
    }).map(toMenuItem),
  );
}
