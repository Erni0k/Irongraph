import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type AccessibilityRole,
  type AccessibilityState,
} from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { t } from '@/i18n';

import { Button } from './Button';
import { Overlay } from './Overlay';
import { Text } from './Text';
import { colors, layout, radii, spacing, springs } from './theme';

// Critically damped: an overshoot would lift the sheet off the bottom edge and move its rows
// away from under the finger.
const sheetEntering = SlideInDown.springify().damping(30).stiffness(220).mass(1);

/** How far, or how fast in points a second, the sheet must be pulled down to close. */
const CLOSE_DISTANCE = 96;
const CLOSE_VELOCITY = 800;

const GRABBER_WIDTH = 36;
const GRABBER_HEIGHT = 4;

type SheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Extra header button left of Done, e.g. Clear. */
  headerAction?: ReactNode;
  children: ReactNode;
};

/** Modal bottom sheet with a backdrop, a title row with Done, and scrolling content. */
export function Sheet({ visible, ...sheet }: SheetProps) {
  return (
    <Overlay
      visible={visible}
      onClose={sheet.onClose}
      backdropLabel={t('common.done')}
      style={styles.root}
    >
      <SheetCard {...sheet} />
    </Overlay>
  );
}

/** The sheet itself; pulling its header down closes it. Mounts anew each time it opens. */
function SheetCard({ title, onClose, headerAction, children }: Omit<SheetProps, 'visible'>) {
  const insets = useSafeAreaInsets();
  const pulled = useSharedValue(0);
  const pan = usePanGesture({
    onUpdate: ({ translationY }) => {
      'worklet';
      pulled.set(Math.max(0, translationY));
    },
    onDeactivate: ({ translationY, velocityY }) => {
      'worklet';
      if (translationY > CLOSE_DISTANCE || velocityY > CLOSE_VELOCITY) {
        scheduleOnRN(onClose);
      } else {
        pulled.set(withSpring(0, springs.snappy));
      }
    },
  });
  const pulledStyle = useAnimatedStyle(() => ({ transform: [{ translateY: pulled.get() }] }));

  return (
    // Apart from the sheet, as `entering` animates the transform too.
    <Animated.View style={[styles.position, pulledStyle]}>
      <Animated.View
        entering={sheetEntering}
        style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}
      >
        <GestureDetector gesture={pan}>
          <View style={styles.top}>
            <View style={styles.grabber} />
            <View style={styles.header}>
              <Text variant="headline" accessibilityRole="header" style={styles.title}>
                {title}
              </Text>
              {headerAction}
              <Button label={t('common.done')} onPress={onClose} />
            </View>
          </View>
        </GestureDetector>
        <ScrollView contentContainerStyle={styles.rows}>{children}</ScrollView>
      </Animated.View>
    </Animated.View>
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
  position: {
    maxHeight: '80%',
  },
  sheet: {
    flexShrink: 1,
    paddingHorizontal: layout.screenPadding,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  // The spacing is inside, so that all of it can be pulled.
  top: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  grabber: {
    alignSelf: 'center',
    width: GRABBER_WIDTH,
    height: GRABBER_HEIGHT,
    borderRadius: radii.pill,
    backgroundColor: colors.borderStrong,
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
