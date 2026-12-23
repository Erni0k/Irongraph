import { useRouter, useScrollToTop } from 'expo-router';
import { Archive, Dumbbell, Plus } from 'lucide-react-native';
import { useRef, type ReactElement } from 'react';
import { StyleSheet, View, type FlatList } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { t, tCount } from '@/i18n';
import { emptyResultReason } from '@/lib/exerciseFilter';
import { AfterFirstFrame, Button, EmptyState, IconButton, Text } from '@/ui';
import { spacing } from '@/ui/theme';

import { ExerciseFilterBar } from './components/ExerciseFilterBar';
import {
  ExerciseList,
  ExerciseListPlaceholder,
  toListItems,
  type ExerciseListItem,
} from './components/ExerciseList';
import { NoMatchState } from './components/NoMatchState';
import { useExerciseFilter, type ExerciseFilterState } from './useExerciseFilter';
import { useAllExercises } from './useExercises';

type ExerciseLibraryProps = {
  /** Scrolls above everything and is there from the first frame, e.g. the screen title. */
  header: ReactElement;
  /** Scrolls between the header and the library; mounts together with the list. */
  overview: ReactElement;
};

/**
 * The exercise library at the bottom of Stats: search, filters and every exercise. The list
 * mounts one frame late so switching to the tab feels instant even with 800+ exercises.
 */
export function ExerciseLibrary({ header, overview }: ExerciseLibraryProps) {
  return (
    <AfterFirstFrame fallback={<ExerciseListPlaceholder header={header} />}>
      <LibraryList header={header} overview={overview} />
    </AfterFirstFrame>
  );
}

function LibraryList({ header, overview }: ExerciseLibraryProps) {
  const router = useRouter();
  const exercises = useAllExercises();
  const search = useExerciseFilter(exercises);
  const list = useRef<FlatList<ExerciseListItem>>(null);
  // Back up to the statistics with a tap on the tab.
  useScrollToTop(list);

  const openExercise = (exercise: Exercise) =>
    router.push({ pathname: '/exercise/[id]', params: { id: exercise.id } });
  const createExercise = () => router.push('/exercise/new');

  return (
    <ExerciseList
      ref={list}
      items={toListItems(search.results)}
      onPressExercise={openExercise}
      header={
        <View>
          {header}
          {overview}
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
