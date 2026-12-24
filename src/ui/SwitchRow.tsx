import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Text } from './Text';
import { colors, layout, radii, spacing, springs } from './theme';

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 32;
const THUMB_INSET = 4;
const THUMB_SIZE = TRACK_HEIGHT - THUMB_INSET * 2;
const THUMB_TRAVEL = TRACK_WIDTH - THUMB_SIZE - THUMB_INSET * 2;

type SwitchRowProps = {
  label: string;
  /** What it does, below the label. */
  hint: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

/**
 * An option that is on or off, with its switch at the right edge; a tap on the row turns it. The
 * switch is drawn here, as the native one keeps the shape and the ripple of Material.
 */
export function SwitchRow({ label, hint, value, onChange }: SwitchRowProps) {
  const thumbPlace = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(value ? THUMB_TRAVEL : 0, springs.snappy) }],
  }));
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: value }}
      style={styles.row}
    >
      <View style={styles.texts}>
        <Text variant="body">{label}</Text>
        <Text variant="caption" tone="tertiary">
          {hint}
        </Text>
      </View>
      <View style={[styles.track, value && styles.trackOn]}>
        <Animated.View style={[styles.thumb, value && styles.thumbOn, thumbPlace]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    padding: THUMB_INSET,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePressed,
  },
  trackOn: {
    backgroundColor: colors.solid,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.textTertiary,
  },
  thumbOn: {
    backgroundColor: colors.background,
  },
});
