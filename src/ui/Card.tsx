import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, layout, radii, spacing } from './theme';

type CardProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const GRADIENT = [colors.tileGradientTop, colors.tileGradientBottom] as const;

/** Graphite surface with a vertical gradient, a thin lighter edge and large corners. */
export function Card({ children, style }: CardProps) {
  return (
    <LinearGradient colors={GRADIENT} style={[styles.card, style]}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    padding: spacing.lg,
    overflow: 'hidden',
  },
});
