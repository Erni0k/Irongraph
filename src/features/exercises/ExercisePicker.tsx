import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Exercise } from '@/db/repositories/exercises';
import { t } from '@/i18n';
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

export type ExercisePickerProps = {
  visible: boolean;
  /** Called for the close button and Android back. The owner hides the picker. */
  onClose: () => void;
  /**
   * The chosen exercise ids in the order they were tapped. The owner hides the picker; it
   * opens with nothing selected every time.
   */
  onConfirm: (exerciseIds: string[]) => void;
};

/**
 * Full-screen modal to choose exercises for a plan or workout: search, filters, recently
 * used exercises on top. Archived exercises are never offered.
 */
export function ExercisePicker({ visible, onClose, onConfirm }: ExercisePickerProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      {visible ? <PickerContent onClose={onClose} onConfirm={onConfirm} /> : null}
    </Modal>
  );
}

type PickerContentProps = Omit<ExercisePickerProps, 'visible'>;

function PickerContent({ onClose, onConfirm }: PickerContentProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScreenFrame>
      <View style={styles.header}>
        <ScreenHeader
          title={t('picker.title')}
          leading={<IconButton icon={X} accessibilityLabel={t('common.close')} onPress={onClose} />}
        />
      </View>
      <AfterFirstFrame fallback={<ExerciseListPlaceholder />}>
        <PickerList onConfirm={onConfirm} bottomInset={insets.bottom} />
      </AfterFirstFrame>
    </ScreenFrame>
  );
}

type PickerListProps = Pick<PickerContentProps, 'onConfirm'> & {
  bottomInset: number;
};

function PickerList({ onConfirm, bottomInset }: PickerListProps) {
  const exercises = useActiveExercises();
  const recent = useRecentExercises();
  const search = useExerciseFilter(exercises);
  const [selected, setSelected] = useState<string[]>([]);

  const items: ExerciseListItem[] =
    search.active || recent.length === 0
      ? toListItems(search.results)
      : [
          { kind: 'section', key: 'section:recent', title: t('exercises.recent') },
          ...toListItems(recent, 'recent:'),
          { kind: 'section', key: 'section:all', title: t('exercises.all') },
          ...toListItems(search.results),
        ];

  const onPressExercise = (exercise: Exercise) =>
    setSelected((current) =>
      current.includes(exercise.id)
        ? current.filter((id) => id !== exercise.id)
        : [...current, exercise.id],
    );

  return (
    <View style={styles.list}>
      <ExerciseList
        items={items}
        onPressExercise={onPressExercise}
        selectedIds={new Set(selected)}
        header={<ExerciseFilterBar filter={search.filter} onChange={search.update} />}
        empty={<NoMatchState onClearFilters={search.reset} />}
      />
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
