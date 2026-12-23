import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';

import { Button } from './Button';
import { FieldError } from './Field';
import { Overlay } from './Overlay';
import { Text } from './Text';
import { TextField, type TextFieldProps } from './TextField';
import { colors, layout, radii, spacing } from './theme';

type InputDialogProps = {
  visible: boolean;
  title: string;
  initialText: string;
  /** How the input behaves, e.g. its keyboard. */
  input?: Pick<
    TextFieldProps,
    'placeholder' | 'keyboardType' | 'autoCapitalize' | 'selectTextOnFocus'
  >;
  /** Shown after the input, e.g. a unit. */
  suffix?: string;
  /** One more thing to do here, on the left of the buttons. */
  action?: { label: string; onPress: () => void };
  /**
   * Takes the trimmed text, after which the owner hides the dialog. Returns the error to show
   * instead when the text cannot be used.
   */
  onSubmit: (text: string) => string | null;
  onClose: () => void;
};

/** A small dialog near the top of the screen, above the keyboard, that asks for one value. */
export function InputDialog({ visible, onClose, ...rest }: InputDialogProps) {
  return (
    <Overlay visible={visible} onClose={onClose} backdropLabel={t('common.cancel')}>
      {visible ? <DialogContent onClose={onClose} {...rest} /> : null}
    </Overlay>
  );
}

function DialogContent({
  title,
  initialText,
  input,
  suffix,
  action,
  onSubmit,
  onClose,
}: Omit<InputDialogProps, 'visible'>) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState(initialText);
  const [error, setError] = useState<string | null>(null);

  const submit = () => setError(onSubmit(text.trim()));

  return (
    <View style={[styles.position, { paddingTop: insets.top + spacing.xxxl }]}>
      <View style={styles.dialog}>
        <Text variant="headline" accessibilityRole="header">
          {title}
        </Text>
        <View style={styles.input}>
          <TextField
            {...input}
            value={text}
            onChangeText={(next) => {
              setText(next);
              setError(null);
            }}
            accessibilityLabel={title}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={submit}
            style={styles.field}
          />
          {suffix !== undefined ? (
            <Text variant="metricUnit" tone="secondary">
              {suffix}
            </Text>
          ) : null}
        </View>
        {error !== null ? <FieldError message={error} /> : null}
        <View style={styles.buttons}>
          {action !== undefined ? (
            <Button
              label={action.label}
              variant="plain"
              onPress={action.onPress}
              style={styles.button}
            />
          ) : null}
          <View style={styles.spacer} />
          <Button
            label={t('common.cancel')}
            variant="plain"
            onPress={onClose}
            style={styles.button}
          />
          <Button label={t('common.save')} variant="solid" onPress={submit} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  position: {
    // Taps beside the dialog reach the backdrop below.
    pointerEvents: 'box-none',
    paddingHorizontal: layout.screenPadding,
  },
  dialog: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  field: {
    flex: 1,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  // Narrow enough for three buttons in a row.
  button: {
    paddingHorizontal: spacing.lg,
  },
  spacer: {
    flex: 1,
  },
});
