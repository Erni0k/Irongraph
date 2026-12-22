import { Trophy } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';

import type { Exercise } from '@/db/repositories/exercises';
import { t } from '@/i18n';
import { joinDetails } from '@/i18n/labels';
import type { NewRecord } from '@/lib/records';
import { fieldContext } from '@/lib/setFields';
import type { WeightUnit } from '@/lib/units';
import { Text } from '@/ui';
import { colors, haloShadow, layout, radii, spacing, useColor } from '@/ui/theme';

import { newRecordTexts } from '../format';

const SHOWN_MS = 5000;

/** A set that was just ticked off and the records it broke, at least one. */
export type RecordNotice = {
  setId: string;
  exercise: Exercise;
  records: readonly NewRecord[];
};

type RecordBannerProps = {
  /** Mount with the set as `key`, so each one has its own time on screen. */
  notice: RecordNotice;
  unit: WeightUnit;
  /** Called when its time is up, and for a tap. */
  onDismiss: () => void;
};

/** Announces new records over the top of the screen, glowing in the accent color. */
export function RecordBanner({ notice, unit, onDismiss }: RecordBannerProps) {
  const accent = useColor('accent');
  const { exercise, records } = notice;

  useEffect(() => {
    const id = setTimeout(onDismiss, SHOWN_MS);
    return () => clearTimeout(id);
  }, [onDismiss]);

  const context = fieldContext(exercise.type, unit);
  const details = records.map((record) => {
    const { label, value } = newRecordTexts(record, context);
    return `${label} ${value}`;
  });
  return (
    <Animated.View
      entering={FadeInUp.springify()}
      exiting={FadeOutUp}
      accessibilityLiveRegion="assertive"
      style={styles.position}
    >
      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityHint={t('records.dismiss')}
        style={[styles.banner, { borderColor: accent, boxShadow: [haloShadow(accent)] }]}
      >
        <Trophy color={accent} size={layout.iconSize} strokeWidth={layout.iconStrokeWidth} />
        <View style={styles.texts}>
          <Text variant="label" tone="accent">
            {t('records.new')}
          </Text>
          <Text variant="headline">{exercise.name}</Text>
          <Text variant="caption" tone="secondary">
            {joinDetails(details)}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  position: {
    position: 'absolute',
    top: spacing.sm,
    left: layout.screenPadding,
    right: layout.screenPadding,
    zIndex: 1,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: layout.hairline,
    backgroundColor: colors.surfaceRaised,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
});
