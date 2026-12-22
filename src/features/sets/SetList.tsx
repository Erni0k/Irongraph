import { StyleSheet, View } from 'react-native';

import { setLabelText } from '@/i18n/labels';
import type { SetType } from '@/lib/exerciseCatalog';
import { labelSets } from '@/lib/setLabels';
import { Text } from '@/ui';
import { spacing } from '@/ui/theme';

export type ListedSet = { id: string; setType: SetType };

export type SetListProps<S extends ListedSet> = {
  sets: readonly S[];
  setText: (set: S) => string;
};

/** Sets to read, one per line with its number or letter. The card around it spaces the lines. */
export function SetList<S extends ListedSet>({ sets, setText }: SetListProps<S>) {
  return labelSets(sets).map(({ set, label }) => (
    <View key={set.id} style={styles.set}>
      <Text variant="callout" tone="tertiary" style={styles.label}>
        {setLabelText(label)}
      </Text>
      <Text variant="body" tone="secondary" style={styles.text}>
        {setText(set)}
      </Text>
    </View>
  ));
}

const styles = StyleSheet.create({
  set: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    minWidth: spacing.xl,
  },
  text: {
    flex: 1,
  },
});
