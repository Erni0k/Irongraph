import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { IconCircle } from './IconCircle';
import { opacities } from './theme';

type IconButtonProps = {
  icon: LucideIcon;
  onPress: () => void;
  accessibilityLabel: string;
  disabled?: boolean;
};

/** Round header button, like the sliders and plus buttons on the mockups. */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  disabled = false,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      hitSlop={6}
      style={disabled && styles.disabled}
    >
      {({ pressed }) => <IconCircle icon={icon} pressed={pressed} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  disabled: {
    opacity: opacities.disabled,
  },
});
