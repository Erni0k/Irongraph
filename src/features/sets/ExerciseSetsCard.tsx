import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { Card, Text } from '@/ui';
import { opacities, spacing } from '@/ui/theme';

import { SetList, type ListedSet, type SetListProps } from './SetList';
import { SupersetBadge } from './SupersetBadge';

type ExerciseSetsCardProps<S extends ListedSet> = SetListProps<S> & {
  exercise: Exercise;
  supersetGroup: number | null;
  /** A line under the name, e.g. the rest time or a note. */
  caption: string | null;
};

/** One exercise of a plan or a finished workout, read-only. The name opens the exercise. */
export function ExerciseSetsCard<S extends ListedSet>({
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
        hitSlop={spacing.md}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Text variant="headline">{exercise.name}</Text>
      </Pressable>
      {caption !== null ? (
        <Text variant="caption" tone="secondary">
          {caption}
        </Text>
      ) : null}
      <SetList sets={sets} setText={setText} />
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
});
