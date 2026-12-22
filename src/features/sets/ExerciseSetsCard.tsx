import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { setLabelText } from '@/i18n/labels';
import type { SetType } from '@/lib/exerciseCatalog';
import { labelSets } from '@/lib/setLabels';
import { Card, Text } from '@/ui';
import { opacities, spacing } from '@/ui/theme';

import { SupersetBadge } from './SupersetBadge';

type ExerciseSetsCardProps<S> = {
  exercise: Exercise;
  supersetGroup: number | null;
  /** A line under the name, e.g. the rest time or a note. */
  caption: string | null;
  sets: readonly S[];
  setText: (set: S) => string;
};

/** One exercise of a plan or a finished workout, read-only. The name opens the exercise. */
export function ExerciseSetsCard<S extends { id: string; setType: SetType }>({
  exercise,
  supersetGroup,
  caption,
  sets,
  setText,
}: ExerciseSetsCardProps<S>) {
  const router = useRouter();
  return (
    <Card style={styles.card}>
      <SupersetBadge group={supersetGroup} />
      <Pressable
        onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } })}
        accessibilityRole="link"
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Text variant="headline">{exercise.name}</Text>
      </Pressable>
      {caption !== null ? (
        <Text variant="caption" tone="secondary">
          {caption}
        </Text>
      ) : null}
      {labelSets(sets).map(({ set, label }) => (
        <View key={set.id} style={styles.set}>
          <Text variant="callout" tone="tertiary" style={styles.setLabel}>
            {setLabelText(label)}
          </Text>
          <Text variant="body" tone="secondary" style={styles.setText}>
            {setText(set)}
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
  setText: {
    flex: 1,
  },
});
