import { useState, type ReactElement, type Ref } from 'react';
import { FlatList, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import type { Exercise } from '@/db/repositories/exercises';
import { LoadingState, Text } from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { ExerciseRow } from './ExerciseRow';

export type ExerciseListItem =
  | { kind: 'section'; key: string; title: string }
  | { kind: 'exercise'; key: string; exercise: Exercise };

/** List items for plain exercises, keyed by id. */
export const toListItems = (exercises: readonly Exercise[], keyPrefix = ''): ExerciseListItem[] =>
  exercises.map((exercise) => ({ kind: 'exercise', key: keyPrefix + exercise.id, exercise }));

type ExerciseListProps = {
  ref?: Ref<FlatList<ExerciseListItem>>;
  items: readonly ExerciseListItem[];
  onPressExercise: (exercise: Exercise) => void;
  /** Turns rows into checkboxes with these ids checked; omit for plain navigation rows. */
  selectedIds?: ReadonlySet<string>;
  header?: ReactElement;
  empty: ReactElement;
  /** Space below the last row, e.g. for a bottom bar or the system navigation area. */
  bottomInset?: number;
};

const itemHeight = (item: ExerciseListItem) =>
  item.kind === 'section' ? layout.listSectionHeight : layout.listRowHeight;

// Enough rows for a screen and a half on a tall phone; the rest mount while scrolling.
const INITIAL_ROWS = 14;
// Screens of rows kept mounted around the visible one; lower than the default to save memory.
const WINDOW_SIZE = 9;

/**
 * Virtualized exercise list. Rows and section titles have fixed heights, so offsets are
 * computed rather than measured; only the header is measured, because offsets include it.
 */
export function ExerciseList({
  ref,
  items,
  onPressExercise,
  selectedIds,
  header,
  empty,
  bottomInset = 0,
}: ExerciseListProps) {
  const [headerHeight, setHeaderHeight] = useState(0);

  const offsets: number[] = [];
  let offset = 0;
  for (const item of items) {
    offsets.push(offset);
    offset += itemHeight(item);
  }

  const onHeaderLayout = (event: LayoutChangeEvent) => {
    setHeaderHeight(event.nativeEvent.layout.height);
  };

  return (
    <FlatList
      ref={ref}
      data={items}
      keyExtractor={(item) => item.key}
      extraData={selectedIds}
      renderItem={({ item }) =>
        item.kind === 'section' ? (
          <View style={styles.section}>
            <Text variant="label" tone="tertiary" accessibilityRole="header">
              {item.title.toUpperCase()}
            </Text>
          </View>
        ) : (
          <ExerciseRow
            exercise={item.exercise}
            onPress={onPressExercise}
            selected={selectedIds?.has(item.exercise.id)}
          />
        )
      }
      getItemLayout={(_, index) => {
        const item = items[index];
        return {
          length: item === undefined ? 0 : itemHeight(item),
          offset: headerHeight + (offsets[index] ?? 0),
          index,
        };
      }}
      ListHeaderComponent={header ? <View onLayout={onHeaderLayout}>{header}</View> : undefined}
      ListEmptyComponent={empty}
      initialNumToRender={INITIAL_ROWS}
      maxToRenderPerBatch={INITIAL_ROWS}
      windowSize={WINDOW_SIZE}
      removeClippedSubviews
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset + spacing.xl }]}
    />
  );
}

/** Stands in for the list while it gets ready: the same header and padding, and a spinner. */
export function ExerciseListPlaceholder({ header }: { header?: ReactElement }) {
  return (
    <View style={styles.content}>
      {header}
      <LoadingState />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPadding,
  },
  section: {
    height: layout.listSectionHeight,
    justifyContent: 'flex-end',
    paddingBottom: spacing.sm,
  },
});
