import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { t } from '@/i18n';
import { formatElapsed } from '@/lib/duration';
import {
  remainingRestSeconds,
  REST_STEP_SECONDS,
  restProgress,
  type RestTimer,
} from '@/lib/restTimer';
import { Button, Text } from '@/ui';
import { colors, layout, radii, spacing } from '@/ui/theme';

import { useWorkoutState, workoutActions } from '../workoutStore';

/** Short enough that every second of the countdown shows on time. */
const TICK_MS = 250;
const TRACK_HEIGHT = 4;

/** The countdown after a set, with "−15s", "+15s" and "Skip"; nothing while no rest is running. */
export function RestTimerBar() {
  const rest = useWorkoutState((state) => state.rest);
  // A new rest is a new countdown; "+15s" goes on with the same one.
  return rest === null ? null : <Countdown key={rest.startedAt} rest={rest} />;
}

function Countdown({ rest }: { rest: RestTimer }) {
  const { endsAt } = rest;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= endsAt) {
        clearInterval(id);
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [endsAt]);

  const seconds = remainingRestSeconds(rest, now);
  if (seconds === 0) {
    return null;
  }
  return (
    <Animated.View entering={FadeInDown.springify()} exiting={FadeOutDown} style={styles.bar}>
      <View style={styles.row}>
        <View style={styles.time} accessibilityRole="timer">
          <Text variant="label" tone="secondary">
            {t('rest.label')}
          </Text>
          <Text variant="metricCompact">{formatElapsed(seconds)}</Text>
        </View>
        <Button
          label={t('rest.shorten', { seconds: REST_STEP_SECONDS })}
          accessibilityLabel={t('rest.shortenLabel', { seconds: REST_STEP_SECONDS })}
          onPress={() => workoutActions.adjustRest(-REST_STEP_SECONDS)}
          style={styles.button}
        />
        <Button
          label={t('rest.extend', { seconds: REST_STEP_SECONDS })}
          accessibilityLabel={t('rest.extendLabel', { seconds: REST_STEP_SECONDS })}
          onPress={() => workoutActions.adjustRest(REST_STEP_SECONDS)}
          style={styles.button}
        />
        <Button
          label={t('rest.skip')}
          variant="solid"
          onPress={workoutActions.skipRest}
          style={styles.button}
        />
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${restProgress(rest, now) * 100}%` }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    gap: spacing.sm,
    marginHorizontal: layout.screenPadding,
    marginTop: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  time: {
    flex: 1,
  },
  // Narrow enough for three of them next to the time.
  button: {
    paddingHorizontal: spacing.lg,
  },
  track: {
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    backgroundColor: colors.ringTrack,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: TRACK_HEIGHT / 2,
    backgroundColor: colors.textPrimary,
  },
});
