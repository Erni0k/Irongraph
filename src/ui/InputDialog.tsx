import type { LucideIcon } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';

import { DialogCard } from './DialogCard';
import type { DialogAction } from './dialogs';
import { FieldError } from './Field';
import { Overlay } from './Overlay';
import { Text } from './Text';
import { TextField, type TextFieldInstance, type TextFieldProps } from './TextField';
import { spacing } from './theme';

type InputDialogProps = {
  visible: boolean;
  icon: LucideIcon;
  title: string;
  initialText: string;
  /** How the input behaves, e.g. its keyboard. */
  input?: Pick<
    TextFieldProps,
    'placeholder' | 'keyboardType' | 'autoCapitalize' | 'selectTextOnFocus'
  >;
  /** Shown after the input, e.g. a unit. */
  suffix?: string;
  /** One more thing to do here, below Save. */
  action?: DialogAction;
  /**
   * Takes the trimmed text, after which the owner hides the dialog. Returns the error to show
   * instead when the text cannot be used.
   */
  onSubmit: (text: string) => string | null;
  onClose: () => void;
};

/**
 * Android opens the keyboard only for the window in front, which the dialog becomes a moment after
 * it is shown. `autoFocus` would come too early, and `useFocusAfterSheet` listens to the window
 * of the app, not to this one. After 100 ms the keyboard still failed to open now and then.
 */
const KEYBOARD_DELAY_MS = 250;

/** A dialog that asks for one value, in the middle of what the keyboard leaves of the screen. */
export function InputDialog({ visible, ...dialog }: InputDialogProps) {
  // Mounts anew each time, so that it starts with the initial text.
  return visible ? <OpenInputDialog {...dialog} /> : null;
}

function OpenInputDialog({
  icon,
  title,
  initialText,
  input,
  suffix,
  action,
  onSubmit,
  onClose,
}: Omit<InputDialogProps, 'visible'>) {
  const insets = useSafeAreaInsets();
  const field = useRef<TextFieldInstance>(null);
  const [text, setText] = useState(initialText);
  const [error, setError] = useState<string | null>(null);

  const submit = () => setError(onSubmit(text.trim()));
  const buttons = [
    { label: t('common.save'), onPress: submit },
    ...(action === undefined ? [] : [action]),
    { label: t('common.cancel'), onPress: onClose },
  ];

  return (
    <Overlay
      visible
      onClose={onClose}
      onShow={() => setTimeout(() => field.current?.focus(), KEYBOARD_DELAY_MS)}
      backdropLabel={t('common.cancel')}
    >
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.position, { paddingTop: insets.top + spacing.sm }]}
      >
        <DialogCard icon={icon} title={title} buttons={buttons}>
          <View style={styles.input}>
            <TextField
              {...input}
              ref={field}
              value={text}
              onChangeText={(next) => {
                setText(next);
                setError(null);
              }}
              accessibilityLabel={title}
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
        </DialogCard>
      </KeyboardAvoidingView>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  position: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // Taps beside the dialog reach the backdrop below.
    pointerEvents: 'box-none',
    paddingHorizontal: spacing.xl,
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  field: {
    flex: 1,
  },
});
