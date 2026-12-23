import { ScrollView, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import type { ExerciseFilter } from '@/lib/exerciseFilter';
import { Chip, MultiSelectField, SearchField } from '@/ui';
import { layout, spacing } from '@/ui/theme';

import { equipmentOptions, muscleOptions } from '../options';

type ExerciseFilterBarProps = {
  filter: ExerciseFilter;
  onChange: (patch: Partial<ExerciseFilter>) => void;
  /** Offers the "Archived" chip; pickers never show archived exercises. */
  allowArchived?: boolean;
};

/** Search field and filter chips above an exercise list. */
export function ExerciseFilterBar({
  filter,
  onChange,
  allowArchived = false,
}: ExerciseFilterBarProps) {
  return (
    <View style={styles.root}>
      <SearchField
        value={filter.query}
        onChangeText={(query) => onChange({ query })}
        placeholder={t('exercises.searchPlaceholder')}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chips}
        style={styles.chipScroller}
      >
        <MultiSelectField
          trigger="chip"
          label={t('exercises.filterMuscle')}
          options={muscleOptions}
          selected={filter.muscles}
          onChange={(muscles) => onChange({ muscles })}
        />
        <MultiSelectField
          trigger="chip"
          label={t('exercises.filterEquipment')}
          options={equipmentOptions}
          selected={filter.equipment}
          onChange={(equipment) => onChange({ equipment })}
        />
        <Chip
          label={t('exercises.filterCustom')}
          selected={filter.customOnly}
          onPress={() => onChange({ customOnly: !filter.customOnly })}
        />
        {allowArchived ? (
          <Chip
            label={t('exercises.filterArchived')}
            selected={filter.archivedOnly}
            onPress={() => onChange({ archivedOnly: !filter.archivedOnly })}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  // Lets the chips scroll to the screen edges while the list keeps its padding.
  chipScroller: {
    marginHorizontal: -layout.screenPadding,
    marginVertical: -layout.chipHitSlop,
  },
  chips: {
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    // A scroll view ignores touches outside its bounds, so the chips' hit slop must fit inside.
    paddingVertical: layout.chipHitSlop,
  },
});
