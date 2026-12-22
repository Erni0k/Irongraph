import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import type { ExerciseOccurrence } from '@/db/repositories/workouts';
import { loggedSetText } from '@/features/sets/format';
import { SetList } from '@/features/sets/SetList';
import { dayText } from '@/i18n/dates';
import { dayOf } from '@/lib/calendar';
import type { ExerciseType } from '@/lib/exerciseCatalog';
import type { WeightUnit } from '@/lib/units';
import { Card, Text } from '@/ui';
import { opacities, spacing } from '@/ui/theme';

type SessionCardProps = {
  session: ExerciseOccurrence;
  type: ExerciseType;
  unit: WeightUnit;
};

/** The sets of an exercise in one workout; a tap opens the workout. */
export function SessionCard({ session, type, unit }: SessionCardProps) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/workout/[id]', params: { id: session.workoutId } })}
      accessibilityRole="link"
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card style={styles.card}>
        <Text variant="headline">{session.workoutName}</Text>
        <Text variant="caption" tone="secondary">
          {dayText(dayOf(session.startedAt))}
        </Text>
        <SetList sets={session.sets} setText={(set) => loggedSetText(set, type, unit)} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: opacities.pressed,
  },
  card: {
    gap: spacing.sm,
  },
});
