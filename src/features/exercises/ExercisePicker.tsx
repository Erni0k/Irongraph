import { X } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Exercise } from '@/db/repositories/exercises';
import { t } from '@/i18n';
import { EXERCISE_TYPES, type ExerciseType } from '@/lib/exerciseCatalog';
import { AfterFirstFrame, Button, IconButton, ScreenFrame, ScreenHeader } from '@/ui';
import { colors, layout, spacing } from '@/ui/theme';

import { ExerciseFilterBar } from './components/ExerciseFilterBar';
import {
  ExerciseList,
  ExerciseListPlaceholder,
  toListItems,
  type ExerciseListItem,
} from './components/ExerciseList';
import { NoMatchState } from './components/NoMatchState';
import { useExerciseFilter } from './useExerciseFilter';
import { useActiveExercises, useRecentExercises } from './useExercises';

type PickerModalProps = {
  visible: boolean;
  /** Called for the close button and Android back. The owner hides the picker. */
  onClose: () => void;
};

type ExercisePickerProps = PickerModalProps & {
  /**
   * The chosen exercise ids in the order they were tapped. The owner hides the picker; it
   * opens with nothing selected every time.
   */
  onConfirm: (exerciseIds: string[]) => void;
};

/**
 * Full-screen modal to choose exercises to add to a plan or workout: search, filters, recently
 * used exercises on top. Archived exercises are never offered.
 */
export function ExercisePicker({ onConfirm, ...modal }: ExercisePickerProps) {
  const insets = useSafeAreaInsets();
  return (
    <PickerModal {...modal} title={t('picker.addTitle')}>
      <MultiPickerList onConfirm={onConfirm} bottomInset={insets.bottom} />
    </PickerModal>
  );
}

type SingleExercisePickerProps = PickerModalProps & {
  title: string;
  /** Offers only exercises of these types. */
  types?: readonly ExerciseType[];
  /** The exercise tapped. The owner hides the picker. */
  onPick: (exercise: Exercise) => void;
};

/** The same modal to choose one exercise with a single tap, e.g. to take another's place. */
export function SingleExercisePicker({ types, onPick, ...modal }: SingleExercisePickerProps) {
  const insets = useSafeAreaInsets();
  return (
    <PickerModal {...modal}>
      <PickerList types={types} onPressExercise={onPick} bottomInset={insets.bottom} />
    </PickerModal>
  );
}

/** The modal around a list, which mounts anew each time it opens. */
function PickerModal({
  visible,
  title,
  onClose,
  children,
}: PickerModalProps & { title: string; children: ReactNode }) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      {visible ? (
        <ScreenFrame>
          <View style={styles.header}>
            <ScreenHeader
              title={title}
              leading={
                <IconButton icon={X} accessibilityLabel={t('common.close')} onPress={onClose} />
              }
            />
          </View>
          <AfterFirstFrame fallback={<ExerciseListPlaceholder />}>{children}</AfterFirstFrame>
        </ScreenFrame>
      ) : null}
    </Modal>
  );
}

type PickerListProps = {
  onPressExercise: (exercise: Exercise) => void;
  types?: readonly ExerciseType[];
  selectedIds?: ReadonlySet<string>;
  bottomInset?: number;
};

/** Searchable exercises with the recently used ones on top. */
function PickerList({
  onPressExercise,
  types = EXERCISE_TYPES,
  selectedIds,
  bottomInset,
}: PickerListProps) {
  const isOffered = ({ type }: Exercise) => types.includes(type);
  const exercises = useActiveExercises().filter(isOffered);
  const recent = useRecentExercises().filter(isOffered);
  const search = useExerciseFilter(exercises);

  const items: ExerciseListItem[] =
    search.active || recent.length === 0
      ? toListItems(search.results)
      : [
          { kind: 'section', key: 'section:recent', title: t('exercises.recent') },
          ...toListItems(recent, 'recent:'),
          { kind: 'section', key: 'section:all', title: t('exercises.all') },
          ...toListItems(search.results),
        ];

  return (
    <ExerciseList
      items={items}
      onPressExercise={onPressExercise}
      selectedIds={selectedIds}
      header={<ExerciseFilterBar filter={search.filter} onChange={search.update} />}
      empty={<NoMatchState onClearFilters={search.reset} />}
      bottomInset={bottomInset}
    />
  );
}

type MultiPickerListProps = Pick<ExercisePickerProps, 'onConfirm'> & { bottomInset: number };

/** The list with checkboxes, and a button that confirms the choice. */
function MultiPickerList({ onConfirm, bottomInset }: MultiPickerListProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (exercise: Exercise) =>
    setSelected((current) =>
      current.includes(exercise.id)
        ? current.filter((id) => id !== exercise.id)
        : [...current, exercise.id],
    );

  return (
    <View style={styles.list}>
      <PickerList onPressExercise={toggle} selectedIds={new Set(selected)} />
      <View style={[styles.footer, { paddingBottom: bottomInset + spacing.md }]}>
        <Button
          label={t('picker.add', { count: selected.length })}
          variant="solid"
          disabled={selected.length === 0}
          onPress={() => onConfirm(selected)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.md,
  },
  list: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    borderTopWidth: layout.hairline,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});
