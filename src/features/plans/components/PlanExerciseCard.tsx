import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PlanDetail } from '@/db/repositories/plans';
import { setTargetsText } from '@/features/sets/format';
import { SupersetBadge } from '@/features/sets/SupersetBadge';
import { t } from '@/i18n';
import { setLabelText } from '@/i18n/labels';
import { formatElapsed } from '@/lib/duration';
import { labelSets } from '@/lib/setLabels';
import type { WeightUnit } from '@/lib/units';
import { Card, Text } from '@/ui';
import { opacities, spacing } from '@/ui/theme';

type PlanExerciseCardProps = {
  entry: PlanDetail['exercises'][number];
  unit: WeightUnit;
};

/** One exercise of a plan, read-only: superset, rest override and every set's targets. */
export function PlanExerciseCard({ entry, unit }: PlanExerciseCardProps) {
  const router = useRouter();
  return (
    <Card style={styles.card}>
      <SupersetBadge group={entry.supersetGroup} />
      <Pressable
        onPress={() =>
          router.push({ pathname: '/exercise/[id]', params: { id: entry.exerciseId } })
        }
        accessibilityRole="link"
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Text variant="headline">{entry.exercise.name}</Text>
      </Pressable>
      {entry.restSeconds !== null ? (
        <Text variant="caption" tone="secondary">
          {t('plan.rest', { time: formatElapsed(entry.restSeconds) })}
        </Text>
      ) : null}
      {labelSets(entry.sets).map(({ set, label }) => (
        <View key={set.id} style={styles.set}>
          <Text variant="callout" tone="tertiary" style={styles.setLabel}>
            {setLabelText(label)}
          </Text>
          <Text variant="body" tone="secondary">
            {setTargetsText(set, entry.exercise.type, unit)}
          </Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  set: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  setLabel: {
    minWidth: spacing.xl,
  },
});
