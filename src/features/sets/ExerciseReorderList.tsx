import { StyleSheet, View } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { t, tCount } from '@/i18n';
import { DraggableList, Text } from '@/ui';
import { layout, spacing } from '@/ui/theme';

type Entry = { exerciseId: string; sets: readonly unknown[] };

type ExerciseReorderListProps<E extends Entry> = {
  entries: readonly E[];
  keyOf: (entry: E) => string;
  exercises: ReadonlyMap<string, Exercise>;
  onMove: (from: number, to: number) => void;
};

/** The exercises of a plan or workout as compact rows to drag into a new order. */
export function ExerciseReorderList<E extends Entry>({
  entries,
  keyOf,
  exercises,
  onMove,
}: ExerciseReorderListProps<E>) {
  const nameOf = (entry: E) => exercises.get(entry.exerciseId)?.name ?? '';
  return (
    <DraggableList
      items={entries}
      keyOf={keyOf}
      rowHeight={layout.listRowHeight}
      handleLabel={(entry) => t('exerciseList.dragHandle', { name: nameOf(entry) })}
      onMove={onMove}
      renderItem={(entry) => (
        <View style={styles.row}>
          <Text variant="body" numberOfLines={1}>
            {nameOf(entry)}
          </Text>
          <Text variant="caption" tone="secondary">
            {tCount('set.count', entry.sets.length)}
          </Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.xxs,
  },
});
