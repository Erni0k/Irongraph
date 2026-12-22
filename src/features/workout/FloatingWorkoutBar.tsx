import { useRouter } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { t } from '@/i18n';
import { GlowDot, IconCircle, Text } from '@/ui';
import { colors, dotSizes, layout, radii, spacing } from '@/ui/theme';

import { ElapsedTime } from './components/ElapsedTime';
import { useWorkoutState } from './workoutStore';

/** "Workout in progress" above the tab bar on every tab, while there is one (SPEC §3). */
export function FloatingWorkoutBar() {
  const router = useRouter();
  const workout = useWorkoutState((state) => state.workout);
  if (workout === null) {
    return null;
  }
  return (
    <Animated.View entering={FadeInDown.springify()} exiting={FadeOutDown}>
      <Pressable
        onPress={() => router.push('/workout')}
        accessibilityRole="button"
        accessibilityLabel={t('workout.resume')}
        style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
      >
        {({ pressed }) => (
          <>
            <View style={styles.details}>
              <View style={styles.row}>
                <ElapsedTime startedAt={workout.startedAt} />
                <Text variant="headline" tone="tertiary">
                  {t('common.separator')}
                </Text>
                <Text variant="headline" numberOfLines={1} style={styles.name}>
                  {workout.name}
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
