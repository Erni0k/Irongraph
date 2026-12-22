import type { LucideIcon } from 'lucide-react-native';

import { Sheet, SheetRow } from './Sheet';
import { Text } from './Text';
import { colors, layout } from './theme';

export type SheetAction = {
  key: string;
  label: string;
  icon: LucideIcon;
  onPress: () => void;
};

type ActionSheetProps = {
  visible: boolean;
  title: string;
  actions: readonly SheetAction[];
  onClose: () => void;
};

/** A menu in a bottom sheet; a tap closes it, then runs the action. */
export function ActionSheet({ visible, title, actions, onClose }: ActionSheetProps) {
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      <ActionRows actions={actions} onClose={onClose} />
    </Sheet>
  );
}

/** Rows of actions, for a menu of their own or below the options of another sheet. */
export function ActionRows({ actions, onClose }: Pick<ActionSheetProps, 'actions' | 'onClose'>) {
  return actions.map(({ key, label, icon: Icon, onPress }) => (
    <SheetRow
      key={key}
      accessibilityRole="button"
      onPress={() => {
        onClose();
        onPress();
      }}
    >
      <Icon
        color={colors.textPrimary}
        size={layout.iconSize}
        strokeWidth={layout.iconStrokeWidth}
      />
      <Text variant="body">{label}</Text>
    </SheetRow>
  ));
}
