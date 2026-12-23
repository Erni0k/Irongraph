import { StyleSheet, Switch, View } from 'react-native';

import { Text } from './Text';
import { colors, layout, spacing } from './theme';

const TRACK_COLORS = { false: colors.surfacePressed, true: colors.solid };

type SwitchRowProps = {
  label: string;
  /** What it does, below the label. */
  hint: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

/** An option that is on or off, with its switch at the right edge. */
export function SwitchRow({ label, hint, value, onChange }: SwitchRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <Text variant="body">{label}</Text>
        <Text variant="caption" tone="tertiary">
          {hint}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={TRACK_COLORS}
        thumbColor={value ? colors.background : colors.textSecondary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
});
