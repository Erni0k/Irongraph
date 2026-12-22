import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from './Text';
import { spacing } from './theme';

type FieldProps = {
  label: string;
  /** What is wrong with the value, shown below it. */
  error?: string | null;
  style?: StyleProp<ViewStyle>;
  /** The input. */
  children: ReactNode;
};

/** A form input with its label above and its error below. */
export function Field({ label, error = null, style, children }: FieldProps) {
  return (
    <View style={[styles.field, style]}>
      <Text variant="callout" tone="secondary">
        {label}
      </Text>
      {children}
      {error !== null ? <FieldError message={error} /> : null}
    </View>
  );
}

/** Why a form cannot be saved; read out as soon as it shows. */
export function FieldError({ message }: { message: string }) {
  return (
    <Text variant="caption" tone="accent" accessibilityLiveRegion="polite">
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
});
