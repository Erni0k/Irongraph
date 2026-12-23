import { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { type CSSAnimationProperties } from 'react-native-reanimated';
import { useStore } from 'zustand';

import { t } from '@/i18n';

import { Button } from './Button';
import { answerDialog, dialogStore, dismissDialog, type Dialog } from './dialogs';
import { IconCircle } from './IconCircle';
import { Overlay } from './Overlay';
import { Text } from './Text';
import { colors, layout, radii, spacing } from './theme';

// Not an `entering` animation: those hold on to the position measured first, and the window of a
// dialog may still grow to its full height after that.
const cardEntering: CSSAnimationProperties = {
  animationName: {
    from: { opacity: 0, transform: [{ scale: 0.92 }] },
    to: { opacity: 1, transform: [{ scale: 1 }] },
  },
  animationDuration: 180,
  animationTimingFunction: 'ease-out',
};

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
  const { icon, title, message, actions = [], onDismiss } = dialog;
  const { dismissLabel = t(actions.length === 0 ? 'common.ok' : 'common.cancel') } = dialog;
  const buttons =
    dismissLabel === null ? actions : [...actions, { label: dismissLabel, onPress: onDismiss }];
  return (
    <Overlay
      visible
      onClose={() => answerDialog(dialog, onDismiss)}
      backdropLabel={dismissLabel ?? t('common.close')}
      style={styles.root}
    >
      <Animated.View style={[styles.card, cardEntering]}>
        <IconCircle icon={icon} variant="raised" />
        <Text variant="title" accessibilityRole="header" style={styles.text}>
          {title}
        </Text>
        <ScrollView style={styles.message}>
          <Text variant="body" tone="secondary" style={styles.text}>
            {message}
          </Text>
        </ScrollView>
        <View style={styles.buttons}>
          {buttons.map(({ label, onPress }, index) => (
            <Button
              key={label}
              label={label}
              variant={index === 0 ? 'solid' : 'raised'}
              onPress={() => answerDialog(dialog, onPress)}
            />
          ))}
        </View>
      </Animated.View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  root: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: layout.dialogMaxWidth,
    maxHeight: '80%',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  text: {
    textAlign: 'center',
  },
  message: {
    // As tall as the message, and scrolling only when the card has no room for all of it.
    flexGrow: 0,
  },
  buttons: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
