import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { type CSSAnimationProperties } from 'react-native-reanimated';

import { Button } from './Button';
import type { DialogAction } from './dialogs';
import { IconCircle } from './IconCircle';
import { Text } from './Text';
import { colors, layout, radii, spacing } from './theme';

// Not an `entering` animation: those hold on to the position measured first, and the window of a
// dialog may still grow to its full height after that.
const cardEntering: CSSAnimationProperties = {
  animationName: {
    from: { opacity: 0, transform: [{ scale: 0.92 }] },
    to: { opacity: 1, transform: [{ scale: 1 }] },
  },
  animationDuration: 180,
  animationTimingFunction: 'ease-out',
};

type DialogCardProps = {
  icon: LucideIcon;
  title: string;
  /** From top to bottom, the main one first. */
  buttons: readonly DialogAction[];
  /** Between the title and the buttons. */
  children: ReactNode;
};

/** What every dialog looks like: an icon, a title, its content and buttons below each other. */
export function DialogCard({ icon, title, buttons, children }: DialogCardProps) {
  return (
    <Animated.View style={[styles.card, cardEntering]}>
      <IconCircle icon={icon} />
      <Text variant="title" accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
      <View style={styles.buttons}>
        {buttons.map(({ label, onPress }, index) => (
          <Button
            key={label}
            label={label}
            variant={index === 0 ? 'solid' : 'raised'}
            onPress={onPress}
          />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: layout.dialogMaxWidth,
    // The rest is for the screen behind it, which a tap returns to.
    maxHeight: '90%',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: {
    textAlign: 'center',
  },
  buttons: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
