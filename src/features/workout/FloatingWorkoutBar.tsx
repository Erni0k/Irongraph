import { ArrowRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { t } from '@/i18n';
import { formatElapsed } from '@/lib/duration';
import { GlowDot, IconCircle, Text } from '@/ui';
import { colors, dotSizes, layout, radii, spacing } from '@/ui/theme';

import { useElapsedSeconds } from './useElapsedSeconds';

type FloatingWorkoutBarProps = {
  /** Workout start, UTC ms. */
  startedAt: number;
  workoutName: string;
  onPress: () => void;
};

/** Ticking clock kept in its own component so only it re-renders every second. */
function ElapsedTime({ startedAt }: { startedAt: number }) {
  const seconds = useElapsedSeconds(startedAt);
  return <Text variant="timer">{formatElapsed(seconds)}</Text>;
}

/**
 * "Workout in progress" bar shown above the tab bar on every tab.
 * Meant to be passed as the `TabBar` accessory while a workout is active.
 */
export function FloatingWorkoutBar({ startedAt, workoutName, onPress }: FloatingWorkoutBarProps) {
  return (
    <Animated.View entering={FadeInDown.springify()} exiting={FadeOutDown}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={t('workout.resume')}
        style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
      >
        {({ pressed }) => (
          <>
            <View style={styles.details}>
              <View style={styles.row}>
                <ElapsedTime startedAt={startedAt} />
                <Text variant="headline" tone="tertiary">
                  {t('common.separator')}
                </Text>
                <Text variant="headline" numberOfLines={1} style={styles.name}>
                  {workoutName}
                </Text>
              </View>
              <View style={styles.row}>
                <GlowDot size={dotSizes.sm} glow />
                <Text variant="caption" tone="secondary">
                  {t('workout.inProgress')}
                </Text>
              </View>
            </View>
            <IconCircle icon={ArrowRight} variant="solid" pressed={pressed} />
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    borderRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceRaised,
  },
  pressed: {
    backgroundColor: colors.surfacePressed,
  },
  details: {
    flex: 1,
    gap: spacing.xxs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flexShrink: 1,
  },
});
