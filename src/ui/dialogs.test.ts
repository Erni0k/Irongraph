import type { LucideIcon } from 'lucide-react-native';

import { answerDialog, dialogStore, dismissDialog, showDialog } from './dialogs';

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
