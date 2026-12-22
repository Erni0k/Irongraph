import type { ComponentRef, Ref } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { colors, layout, radii, spacing, textVariants } from './theme';

/** What a `ref` to a text field holds, e.g. to focus it. */
export type TextFieldInstance = ComponentRef<typeof TextInput>;

export type TextFieldProps = Omit<TextInputProps, 'placeholderTextColor' | 'selectionColor'> & {
  ref?: Ref<TextFieldInstance>;
};

/** Text input on a raised surface, in the body text style. */
export function TextField({ style, multiline, ...rest }: TextFieldProps) {
  return (
    <TextInput
      {...rest}
      multiline={multiline}
      placeholderTextColor={colors.textTertiary}
      selectionColor={colors.textSecondary}
      cursorColor={colors.textPrimary}
      style={[styles.field, multiline && styles.multiline, style]}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    ...textVariants.body,
    color: colors.textPrimary,
    minHeight: layout.controlHeight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
  multiline: {
    textAlignVertical: 'top',
  },
});
