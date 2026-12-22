import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type AccessibilityRole,
  type AccessibilityState,
} from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';

import { Button } from './Button';
import { Overlay } from './Overlay';
import { Text } from './Text';
import { colors, layout, radii, spacing } from './theme';

// Critically damped: an overshoot would lift the sheet off the bottom edge and move its rows
// away from under the finger.
const sheetEntering = SlideInDown.springify().damping(30).stiffness(220).mass(1);

type SheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Extra header button left of Done, e.g. Clear. */
  headerAction?: ReactNode;
  children: ReactNode;
};

/** Modal bottom sheet with a backdrop, a title row with Done, and scrolling content. */
export function Sheet({ visible, title, onClose, headerAction, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Overlay
      visible={visible}
      onClose={onClose}
      backdropLabel={t('common.done')}
      style={styles.root}
    >
      <Animated.View
        entering={sheetEntering}
        style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}
      >
        <View style={styles.header}>
          <Text variant="headline" accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {headerAction}
          <Button label={t('common.done')} variant="surface" onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={styles.rows}>{children}</ScrollView>
      </Animated.View>
    </Overlay>
  );
}

type SheetRowProps = {
  onPress: () => void;
  accessibilityRole: AccessibilityRole;
  accessibilityState?: AccessibilityState;
  children: ReactNode;
};

/** One tappable row of a sheet: an option to pick or an action to run. */
export function SheetRow({
  onPress,
  accessibilityRole,
  accessibilityState,
  children,
}: SheetRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '80%',
    paddingTop: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    gap: spacing.md,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  rows: {
    paddingBottom: spacing.sm,
  },
  row: {
    minHeight: layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
  },
  rowPressed: {
    backgroundColor: colors.surfacePressed,
  },
});
