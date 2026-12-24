import type { LucideIcon } from 'lucide-react-native';

import { answerDialog, dialogButtons, dialogStore, dismissDialog, showDialog } from './dialogs';

// The icons themselves are ES modules, which Jest does not load.
const icon = (() => null) as unknown as LucideIcon;

const show = (title: string, onDismiss?: () => void) =>
  showDialog({ icon, title, message: '', onDismiss });
const shown = () => dialogStore.getState().dialog;

beforeEach(dismissDialog);

describe('dialogs', () => {
  it('closes before the answer runs, so the answer can show the next dialog', () => {
    show('A');
    answerDialog(shown()!, () => {
      expect(shown()).toBeNull();
      show('B');
    });
    expect(shown()?.title).toBe('B');
  });

  it('takes only one answer', () => {
    const answer = jest.fn();
    show('A');
    const dialog = shown()!;
    answerDialog(dialog, answer);
    answerDialog(dialog, answer);
    expect(answer).toHaveBeenCalledTimes(1);
  });

  it('dismisses the open dialog when another one is shown', () => {
    const onDismiss = jest.fn();
    show('A', onDismiss);
    show('B');
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(shown()?.title).toBe('B');
  });

  it('dismisses nothing while no dialog is open', () => {
    const onDismiss = jest.fn();
    show('A', onDismiss);
    dismissDialog();
    dismissDialog();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(shown()).toBeNull();
  });
});

describe('dialogButtons', () => {
  const dialog = { icon, title: '', message: '' };
  const actions = [{ label: 'Delete', onPress: jest.fn() }] as const;
  const labels = (options: Parameters<typeof dialogButtons>[0]) =>
    dialogButtons(options).map(({ label }) => label);

  it('puts the action first, and closing the dialog last', () => {
    expect(labels({ ...dialog, actions })).toEqual(['Delete', 'Cancel']);
    expect(labels({ ...dialog, actions, dismissLabel: null })).toEqual(['Delete']);
    expect(labels(dialog)).toEqual(['OK']);
  });

  it('makes closing the main answer when the action loses something', () => {
    expect(labels({ ...dialog, actions, destructive: true })).toEqual(['Cancel', 'Delete']);
  });
});
