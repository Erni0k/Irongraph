import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { GlowDot } from '@/ui';
import { colors, dotSizes, layout, spacing, springs, useColor } from '@/ui/theme';

/** Width of the column, for the space above it. */
export const SET_CHECK_WIDTH = layout.chipHeight;

const CIRCLE_SIZE = 28;
const ICON_SIZE = 18;

const checkEntering = ZoomIn.springify()
  .damping(springs.snappy.damping)
  .stiffness(springs.snappy.stiffness)
  .mass(springs.snappy.mass);

type SetCheckButtonProps = {
  done: boolean;
  /** The set to do now glows. */
  active: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

/** The circle that ticks a set off. */
export function SetCheckButton({ done, active, accessibilityLabel, onPress }: SetCheckButtonProps) {
  const accent = useColor('accent');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={spacing.xs}
      style={styles.button}
    >
      <View style={[styles.circle, active && { borderColor: accent }, done && styles.done]}>
        {done ? (
          <Animated.View entering={checkEntering}>
            <Check
              color={colors.background}
              size={ICON_SIZE}
              strokeWidth={layout.iconStrokeWidth * 2}
            />
          </Animated.View>
        ) : active ? (
          <GlowDot size={dotSizes.sm} tone="accent" glow />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: SET_CHECK_WIDTH,
    height: layout.controlHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    borderWidth: layout.iconStrokeWidth,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  done: {
    backgroundColor: colors.solid,
    borderColor: colors.solid,
  },
});
