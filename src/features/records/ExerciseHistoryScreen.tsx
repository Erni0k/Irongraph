import { useLocalSearchParams } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Exercise } from '@/db/repositories/exercises';
import { ExerciseNotFound } from '@/features/exercises/components/ExerciseNotFound';
import { useExercise } from '@/features/exercises/useExercises';
import { useSetting } from '@/features/settings/useSettings';
import { BackButton, ScreenFrame, ScreenHeader } from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { SessionCard } from './components/SessionCard';
import { useExerciseHistory } from './useRecords';

/** Every workout with an exercise and the sets done there, newest first. */
export function ExerciseHistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = useExercise(id);
  return exercise === null ? <ExerciseNotFound /> : <SessionList exercise={exercise} />;
}

function SessionList({ exercise }: { exercise: Exercise }) {
  const insets = useSafeAreaInsets();
  const [unit] = useSetting('weightUnit');
  const history = useExerciseHistory(exercise.id);
  return (
    <ScreenFrame>
      <FlatList
        data={history}
        keyExtractor={(session) => session.workoutExerciseId}
        renderItem={({ item }) => <SessionCard session={item} type={exercise.type} unit={unit} />}
        ListHeaderComponent={
          <ScreenHeader title={exercise.name} titleLines={3} leading={<BackButton />} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
  },
});
