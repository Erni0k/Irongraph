import { StyleSheet, View } from 'react-native';

import { Text } from '@/ui';
import { spacing, type TextTone } from '@/ui/theme';

type RecordRowProps = {
  label: string;
  value: string;
  tone?: TextTone;
};

/** What a record is about and its value, as a line in a card. */
export function RecordRow({ label, value, tone }: RecordRowProps) {
  return (
    <View style={styles.row} accessible>
      <Text variant="body" tone="secondary" style={styles.label}>
        {label}
      </Text>
      <Text variant="body" tone={tone}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  label: {
    flex: 1,
  },
});
