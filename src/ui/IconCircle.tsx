import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, layout } from './theme';

/** `raised` stands out on a surface, e.g. in a dialog. */
export type IconCircleVariant = 'surface' | 'raised' | 'solid';

type IconCircleProps = {
  icon: LucideIcon;
  variant?: IconCircleVariant;
  /** Pressed state of the pressable that owns this circle. */
  pressed?: boolean;
};

type VariantStyle = {
  container: ViewStyle;
  pressedContainer: ViewStyle;
  iconColor: string;
};

/**
 * The round icon visual used by header buttons, the workout bar and dialogs.
 * Not interactive by itself, so it can sit inside a larger pressable.
 */
export function IconCircle({ icon: Icon, variant = 'surface', pressed = false }: IconCircleProps) {
  const { container, pressedContainer, iconColor } = variants[variant];
  return (
    <View style={[styles.base, container, pressed && pressedContainer]}>
      <Icon color={iconColor} size={layout.iconSize} strokeWidth={layout.iconStrokeWidth} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    width: layout.iconButtonSize,
    height: layout.iconButtonSize,
    borderRadius: layout.iconButtonSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const variants: Record<IconCircleVariant, VariantStyle> = {
  surface: {
    container: {
      backgroundColor: colors.surface,
      borderWidth: layout.hairline,
      borderColor: colors.border,
    },
    pressedContainer: { backgroundColor: colors.surfacePressed },
    iconColor: colors.textPrimary,
  },
  raised: {
    container: { backgroundColor: colors.surfaceRaised },
    pressedContainer: { backgroundColor: colors.surfacePressed },
    iconColor: colors.textPrimary,
  },
  solid: {
    container: { backgroundColor: colors.solid },
    pressedContainer: { backgroundColor: colors.solidPressed },
    iconColor: colors.background,
  },
};
