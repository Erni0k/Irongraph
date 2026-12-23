import { useState, type Ref } from 'react';
import { StyleSheet, type KeyboardTypeOptions } from 'react-native';

import { t } from '@/i18n';
import {
  formatFieldInput,
  parseFieldInput,
  SET_FIELDS,
  type FieldContext,
  type SetField,
  type SetInputKind,
} from '@/lib/setFields';
import { TextField, type TextFieldInstance } from '@/ui';
import { layout, spacing } from '@/ui/theme';

const KEYBOARDS: Record<SetInputKind, KeyboardTypeOptions> = {
  decimal: 'decimal-pad',
  // Android's decimal pad has no minus sign; assisted body-weight sets need one.
  signedDecimal: 'numeric',
  integer: 'number-pad',
  // Digits only: the field's mask adds the colons.
  duration: 'number-pad',
};

type SetFieldInputProps = {
  ref?: Ref<TextFieldInstance>;
  field: SetField;
  /** Stored value (kg, seconds, meters); null for none. */
  value: number | null;
  /** Shown greyed out while there is no value, e.g. the previous result. */
  placeholder?: number | null;
  context: FieldContext;
  accessibilityLabel: string;
  onChange: (value: number | null) => void;
  /** Called for the keyboard's "next" key, which then keeps the keyboard open. */
  onNext?: () => void;
};

/**
 * One value of a set. Valid text is stored as it is typed. The text being typed shows only as
 * long as it stands for the stored value, so a value changed from outside replaces it, and on
 * blur the field shows the stored value again, which also drops text that never parsed.
 */
export function SetFieldInput({
  ref,
  field,
  value,
  placeholder = null,
  context,
  accessibilityLabel,
  onChange,
  onNext,
}: SetFieldInputProps) {
  const [typed, setTyped] = useState<{ text: string; value: number | null } | null>(null);
  const { mask, input } = SET_FIELDS[field];
  return (
    <TextField
      ref={ref}
      value={
        typed !== null && typed.value === value
          ? typed.text
          : formatFieldInput(field, value, context.unit)
      }
      onChangeText={(next) => {
        const text = mask?.(next) ?? next;
        const parsed = parseFieldInput(field, text, context);
        setTyped({ text, value: parsed === undefined ? value : parsed });
        if (parsed !== undefined && parsed !== value) {
          onChange(parsed);
        }
      }}
      onBlur={() => setTyped(null)}
      keyboardType={KEYBOARDS[input(context.signedWeight)]}
      placeholder={formatFieldInput(field, placeholder, context.unit) || t('set.emptyValue')}
      accessibilityLabel={accessibilityLabel}
      selectTextOnFocus
      returnKeyType={onNext ? 'next' : 'done'}
      submitBehavior={onNext ? 'submit' : 'blurAndSubmit'}
      onSubmitEditing={onNext}
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    flex: 1,
    minHeight: layout.touchTarget,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    textAlign: 'center',
  },
});
