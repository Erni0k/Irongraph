import { useState } from 'react';
import { StyleSheet, type KeyboardTypeOptions } from 'react-native';

import { t } from '@/i18n';
import {
  formatTargetInput,
  parseTargetInput,
  TARGETS,
  type TargetContext,
  type TargetField,
  type TargetInputKind,
} from '@/lib/setTargets';
import { TextField } from '@/ui';
import { layout, spacing } from '@/ui/theme';

const KEYBOARDS: Record<TargetInputKind, KeyboardTypeOptions> = {
  decimal: 'decimal-pad',
  // Android's decimal pad has no minus sign; assisted body-weight sets need one.
  signedDecimal: 'numeric',
  integer: 'number-pad',
  duration: 'numbers-and-punctuation',
};

type TargetInputProps = {
  field: TargetField;
  /** Stored value (kg, seconds, meters); null for no target. */
  value: number | null;
  context: TargetContext;
  accessibilityLabel: string;
  onChange: (value: number | null) => void;
};

/**
 * One target of a planned set. Valid text is stored as it is typed; on blur the field shows
 * the stored value again, which also drops text that never parsed.
 */
export function TargetInput({
  field,
  value,
  context,
  accessibilityLabel,
  onChange,
}: TargetInputProps) {
  const [text, setText] = useState(() => formatTargetInput(field, value, context.unit));
  return (
    <TextField
      value={text}
      onChangeText={(next) => {
        setText(next);
        const parsed = parseTargetInput(field, next, context);
        if (parsed !== undefined) {
          onChange(parsed);
        }
      }}
      onBlur={() => setText(formatTargetInput(field, value, context.unit))}
      keyboardType={KEYBOARDS[TARGETS[field].input(context.signedWeight)]}
      placeholder={t('planEditor.emptyTarget')}
      accessibilityLabel={accessibilityLabel}
      selectTextOnFocus
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    flex: 1,
    minHeight: layout.chipHeight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    textAlign: 'center',
  },
});
