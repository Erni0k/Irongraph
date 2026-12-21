import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';

import { Button } from './Button';
import { Overlay } from './Overlay';
import { Text } from './Text';
import { TextField } from './TextField';
import { colors, layout, radii, spacing } from './theme';

type NameDialogProps = {
  visible: boolean;
  title: string;
  initialName: string;
  placeholder: string;
  /** The error to show for the trimmed name, or null when it can be saved. */
  validate: (name: string) => string | null;
  /** Called with the trimmed, valid name. The owner hides the dialog. */
  onSubmit: (name: string) => void;
  onClose: () => void;
};

/** A small dialog near the top of the screen, above the keyboard, that asks for one name. */
export function NameDialog({ visible, onClose, ...rest }: NameDialogProps) {
  return (
    <Overlay visible={visible} onClose={onClose} backdropLabel={t('common.cancel')}>
      {visible ? <DialogContent onClose={onClose} {...rest} /> : null}
    </Overlay>
  );
}

function DialogContent({
  title,
  initialName,
  placeholder,
  validate,
  onSubmit,
  onClose,
}: Omit<NameDialogProps, 'visible'>) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const trimmed = name.trim();
    const problem = validate(trimmed);
    if (problem === null) {
      onSubmit(trimmed);
    } else {
      setError(problem);
    }
  };

  return (
    <View style={[styles.position, { paddingTop: insets.top + spacing.xxxl }]}>
      <View style={styles.dialog}>
        <Text variant="headline" accessibilityRole="header">
          {title}
        </Text>
        <TextField
          value={name}
          onChangeText={(text) => {
            setName(text);
            setError(null);
          }}
          placeholder={placeholder}
          accessibilityLabel={title}
          autoFocus
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={submit}
        />
        {error !== null ? (
          <Text variant="caption" tone="accent" accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
        <View style={styles.buttons}>
          <Button label={t('common.cancel')} variant="plain" onPress={onClose} />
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
  buttons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
});
