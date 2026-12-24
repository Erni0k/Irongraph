import type { LucideIcon } from 'lucide-react-native';
import { createStore } from 'zustand/vanilla';

import { t } from '@/i18n';

export type DialogAction = {
  label: string;
  onPress: () => void;
};

type DialogOptions = {
  icon: LucideIcon;
  title: string;
  message: string;
  /**
   * Called when the dialog closes without an action. Back and a tap outside always close it.
   * Must not show another dialog: this one may be making room for the next.
   */
  onDismiss?: () => void;
} & (
  | {
      /** What the user can choose, the main action first. None makes the dialog a notice. */
      actions?: readonly DialogAction[];
      /** The button that only closes the dialog; "Cancel" by default, or "OK" on a notice. */
      dismissLabel?: string;
      /** The actions lose something for good, so closing the dialog is the main answer. */
      destructive?: boolean;
    }
  | {
      /** Every answer there is, so no button is left that only closes the dialog. */
      actions: readonly [DialogAction, ...DialogAction[]];
      dismissLabel: null;
      destructive?: false;
    }
);

export type Dialog = DialogOptions & { id: number };

/** The buttons of a dialog from top to bottom, the main one first. */
export function dialogButtons({
  actions = [],
  dismissLabel = t(actions.length === 0 ? 'common.ok' : 'common.cancel'),
  destructive = false,
  onDismiss,
}: DialogOptions): { label: string; onPress?: () => void }[] {
  if (dismissLabel === null) {
    return [...actions];
  }
  const dismiss = { label: dismissLabel, onPress: onDismiss };
  return destructive ? [dismiss, ...actions] : [...actions, dismiss];
}

let lastId = 0;

/** The dialog on screen, shown by `DialogHost`. */
export const dialogStore = createStore<{ dialog: Dialog | null }>(() => ({ dialog: null }));

/**
 * Closes a dialog, then runs what its answer does, which may show the next one. Does nothing for
 * a dialog that is closed already: a second tap may still arrive while it fades out.
 */
export function answerDialog(dialog: Dialog, answer?: () => void): void {
  if (dialogStore.getState().dialog === dialog) {
    dialogStore.setState({ dialog: null });
    answer?.();
  }
}

/** Closes the dialog on screen, if there is one, without an action. */
export function dismissDialog(): void {
  const { dialog } = dialogStore.getState();
  if (dialog !== null) {
    answerDialog(dialog, dialog.onDismiss);
  }
}

/**
 * Shows a dialog in the style of the app, from anywhere, as `Alert.alert` does in that of the
 * system. It takes the place of one that is still open, so asking twice leaves one question.
 */
export function showDialog(options: DialogOptions): void {
  dismissDialog();
  lastId += 1;
  dialogStore.setState({ dialog: { ...options, id: lastId } });
}
