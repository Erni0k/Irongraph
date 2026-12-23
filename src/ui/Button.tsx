import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from './Text';
import { colors, layout, opacities, radii, spacing } from './theme';

export type ButtonVariant = 'solid' | 'surface' | 'raised' | 'plain';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: LucideIcon;
  disabled?: boolean;
  /** For labels that need more words when read aloud. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const variants = {
  solid: {
    container: { backgroundColor: colors.solid },
    pressed: { backgroundColor: colors.solidPressed },
    content: colors.background,
  },
  surface: {
    container: {
      backgroundColor: colors.surface,
      borderWidth: layout.hairline,
      borderColor: colors.border,
    },
    pressed: { backgroundColor: colors.surfacePressed },
    content: colors.textPrimary,
  },
  raised: {
    container: { backgroundColor: colors.surfaceRaised },
    pressed: { backgroundColor: colors.surfacePressed },
    content: colors.textPrimary,
  },
  plain: {
    container: {},
    pressed: { backgroundColor: colors.surfacePressed },
    content: colors.textSecondary,
  },
} satisfies Record<ButtonVariant, { container: ViewStyle; pressed: ViewStyle; content: string }>;

/** Pill-shaped text button. `solid` is the one main action of a screen, `raised` is for dialogs. */
export function Button({
  label,
  onPress,
  variant = 'surface',
  icon: Icon,
  disabled = false,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const { container, pressed: pressedStyle, content } = variants[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        container,
        pressed && pressedStyle,
        disabled && styles.disabled,
        style,
      ]}
    >
      {Icon ? (
        <Icon color={content} size={layout.iconSize} strokeWidth={layout.iconStrokeWidth} />
      ) : null}
      <Text variant="callout" style={{ color: content }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.controlHeight,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  disabled: {
    opacity: opacities.disabled,
  },
});
