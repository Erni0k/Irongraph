import { StyleSheet, View } from 'react-native';

import { Chip } from './Chip';
import type { SelectOption } from './SelectSheet';
import { spacing } from './theme';

type ChoiceChipsProps<V extends string> = {
  options: readonly SelectOption<V>[];
  selected: V;
  onSelect: (value: V) => void;
};

/** One value out of a few, all in view as chips. */
export function ChoiceChips<V extends string>({
  options,
  selected,
  onSelect,
}: ChoiceChipsProps<V>) {
  return (
    <View style={styles.chips}>
      {options.map(({ value, label }) => (
        <Chip
          key={value}
          label={label}
          selected={value === selected}
          onPress={() => onSelect(value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
