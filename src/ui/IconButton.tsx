import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { IconCircle } from './IconCircle';

type IconButtonProps = {
  icon: LucideIcon;
  onPress: () => void;
  accessibilityLabel: string;
};

/** Round header button, like the sliders and plus buttons on the mockups. */
export function IconButton({ icon, onPress, accessibilityLabel }: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
    >
      {({ pressed }) => <IconCircle icon={icon} pressed={pressed} />}
    </Pressable>
  );
}
