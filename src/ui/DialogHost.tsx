import { useEffect } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useStore } from 'zustand';

import { t } from '@/i18n';

import { DialogCard } from './DialogCard';
import { answerDialog, dialogButtons, dialogStore, dismissDialog, type Dialog } from './dialogs';
import { Overlay } from './Overlay';
import { Text } from './Text';
import { spacing } from './theme';

/** Shows what `showDialog` asks for. Rendered once, above the navigation. */
export function DialogHost() {
  const dialog = useStore(dialogStore, (state) => state.dialog);
  // The process may outlive the window during a workout. Answers belong to the screens of the
  // window they were asked in, so no question may stay for the next one.
  useEffect(() => dismissDialog, []);
  // The key gives each dialog a window of its own, so a double tap cannot answer the next one.
  return dialog === null ? null : <DialogOverlay key={dialog.id} dialog={dialog} />;
}

function DialogOverlay({ dialog }: { dialog: Dialog }) {
  const { icon, title, message, onDismiss } = dialog;
  return (
    <Overlay
      visible
      onClose={() => answerDialog(dialog, onDismiss)}
      backdropLabel={t('common.close')}
      style={styles.root}
    >
      <DialogCard
        icon={icon}
        title={title}
        buttons={dialogButtons(dialog).map(({ label, onPress }) => ({
          label,
          onPress: () => answerDialog(dialog, onPress),
        }))}
      >
        <ScrollView style={styles.message}>
          <Text variant="body" tone="secondary" style={styles.text}>
            {message}
          </Text>
        </ScrollView>
      </DialogCard>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  root: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  text: {
    textAlign: 'center',
  },
  message: {
    // As tall as the message, and scrolling only when the card has no room for all of it.
    flexGrow: 0,
  },
});
