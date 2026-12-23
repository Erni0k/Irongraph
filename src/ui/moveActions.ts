import type { ViewProps } from 'react-native';

import { t } from '@/i18n';

/** Props that let screen readers move something, for lists and grids sorted by dragging. */
export type MoveActions = Pick<ViewProps, 'accessibilityActions' | 'onAccessibilityAction'>;

/** "Move up" and "Move down" for the item at `index` out of `count`, as far as it can go. */
export const moveActions = (
  index: number,
  count: number,
  onMove: (from: number, to: number) => void,
): MoveActions => ({
  accessibilityActions: [
    ...(index > 0 ? [{ name: 'moveUp', label: t('common.moveUp') }] : []),
    ...(index < count - 1 ? [{ name: 'moveDown', label: t('common.moveDown') }] : []),
  ],
  onAccessibilityAction: ({ nativeEvent }) =>
    onMove(index, nativeEvent.actionName === 'moveUp' ? index - 1 : index + 1),
});
