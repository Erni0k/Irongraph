import { useRouter } from 'expo-router';
import { Archive, Dumbbell, Plus } from 'lucide-react-native';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { t, tCount } from '@/i18n';
import { emptyResultReason } from '@/lib/exerciseFilter';
import { AfterFirstFrame, Button, EmptyState, IconButton, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { ExerciseFilterBar } from './components/ExerciseFilterBar';
import { ExerciseList, ExerciseListPlaceholder, toListItems } from './components/ExerciseList';
import { NoMatchState } from './components/NoMatchState';
import { useExerciseFilter, type ExerciseFilterState } from './useExerciseFilter';
import { useAllExercises } from './useExercises';

type ExerciseLibraryProps = {
  /** Content scrolling above the library, e.g. the screen title. */
  header: ReactElement;
};

/**
 * The exercise library at the bottom of Stats: search, filters and every exercise. The list
 * mounts one frame late so switching to the tab feels instant even with 800+ exercises.
 */
export function ExerciseLibrary({ header }: ExerciseLibraryProps) {
  return (
    <AfterFirstFrame fallback={<ExerciseListPlaceholder header={header} />}>
      <LibraryList header={header} />
    </AfterFirstFrame>
  );
}

function LibraryList({ header }: ExerciseLibraryProps) {
  const router = useRouter();
  const exercises = useAllExercises();
  const search = useExerciseFilter(exercises);

  const openExercise = (exercise: Exercise) =>
    router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } });
  const createExercise = () => router.push('/exercise/new');

  return (
    <ExerciseList
      items={toListItems(search.results)}
      onPressExercise={openExercise}
      header={
        <View>
          {header}
          <View style={styles.titleRow}>
            <View style={styles.title}>
              <Text variant="title" accessibilityRole="header">
                {t('exercises.title')}
              </Text>
              <Text variant="caption" tone="secondary">
                {tCount('exercises.count', search.results.length)}
              </Text>
            </View>
            <IconButton
              icon={Plus}
              accessibilityLabel={t('exercises.create')}
              onPress={createExercise}
            />
          </View>
          <ExerciseFilterBar filter={search.filter} onChange={search.update} allowArchived />
        </View>
      }
      empty={<LibraryEmpty search={search} onCreate={createExercise} />}
    />
  );
}

type LibraryEmptyProps = {
  search: ExerciseFilterState;
  onCreate: () => void;
};

/** Explains an empty result: nothing archived, no custom exercises yet, or no match. */
function LibraryEmpty({ search, onCreate }: LibraryEmptyProps) {
  switch (emptyResultReason(search.filter)) {
    case 'noArchived':
      return (
        <EmptyState
          icon={Archive}
          title={t('exercises.noArchivedTitle')}
          message={t('exercises.noArchivedMessage')}
        />
      );
    case 'noCustom':
      return (
        <EmptyState
          icon={Dumbbell}
          title={t('exercises.noCustomTitle')}
          message={t('exercises.noCustomMessage')}
          action={<Button label={t('exercises.create')} icon={Plus} onPress={onCreate} />}
        />
      );
    case 'noMatch':
      return <NoMatchState onClearFilters={search.reset} />;
  }
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  title: {
    flex: 1,
  },
});
