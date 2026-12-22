import { Link2, Unlink2 } from 'lucide-react-native';

import { t } from '@/i18n';
import { linkedWithNext, linkWithNext, unlinkFromSuperset } from '@/lib/exerciseOrder';
import type { SheetAction } from '@/ui';

/**
 * Menu entries that link the exercise at `index` with the next one or take it out of its
 * superset, whichever apply. `onChange` gets the update to run on the current list.
 */
export function supersetActions<E extends { supersetGroup: number | null }>(
  exercises: readonly E[],
  index: number,
  onChange: (update: (current: readonly E[]) => E[]) => void,
): SheetAction[] {
  const actions: SheetAction[] = [];
  if (index < exercises.length - 1 && !linkedWithNext(exercises, index)) {
    actions.push({
      key: 'link',
      label: t('superset.linkNext'),
      icon: Link2,
      onPress: () => onChange((current) => linkWithNext(current, index)),
    });
  }
  if ((exercises[index]?.supersetGroup ?? null) !== null) {
    actions.push({
      key: 'unlink',
      label: t('superset.unlink'),
      icon: Unlink2,
      onPress: () => onChange((current) => unlinkFromSuperset(current, index)),
    });
  }
  return actions;
}
