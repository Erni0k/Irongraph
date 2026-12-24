import { Scale, Trash2 } from 'lucide-react-native';

import { data } from '@/db/client';
import {
  addBodyWeight,
  deleteBodyWeight,
  updateBodyWeight,
  type BodyWeightEntry,
} from '@/db/repositories/bodyWeight';
import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { momentText } from '@/i18n/dates';
import { parseBodyWeight } from '@/lib/bodyWeight';
import { formatWeight } from '@/lib/units';
import { InputDialog, showDialog } from '@/ui';

import { bodyWeightText } from './format';
import { useLatestBodyWeight } from './useBodyWeight';

type AddBodyWeightDialogProps = {
  visible: boolean;
  onClose: () => void;
  /** Adds a button that leads to all entries. */
  onShowHistory?: () => void;
};

/** Adds an entry for now, starting from the latest value. */
export function AddBodyWeightDialog({ onShowHistory, ...dialog }: AddBodyWeightDialogProps) {
  const latest = useLatestBodyWeight();
  return (
    <WeightDialog
      {...dialog}
      title={t('bodyWeight.add')}
      currentKg={latest?.weightKg ?? null}
      action={onShowHistory && { label: t('bodyWeight.showHistory'), onPress: onShowHistory }}
      onSave={(kg) => addBodyWeight(data, kg)}
    />
  );
}

type EditBodyWeightDialogProps = {
  /** Null hides the dialog. */
  entry: BodyWeightEntry | null;
  onClose: () => void;
};

/** Changes the value of an entry, or deletes it. */
export function EditBodyWeightDialog({ entry, onClose }: EditBodyWeightDialogProps) {
  const [unit] = useSetting('weightUnit');

  const confirmDelete = ({ id, weightKg, measuredAt }: BodyWeightEntry) =>
    showDialog({
      icon: Trash2,
      title: t('bodyWeight.deleteTitle'),
      message: t('bodyWeight.deleteMessage', {
        weight: bodyWeightText(weightKg, unit),
        when: momentText(measuredAt),
      }),
      destructive: true,
      actions: [
        {
          label: t('bodyWeight.delete'),
          onPress: () => {
            deleteBodyWeight(data, id);
            onClose();
          },
        },
      ],
    });

  return (
    <WeightDialog
      visible={entry !== null}
      onClose={onClose}
      title={t('bodyWeight.edit')}
      currentKg={entry?.weightKg ?? null}
      action={
        entry ? { label: t('bodyWeight.delete'), onPress: () => confirmDelete(entry) } : undefined
      }
      onSave={(weightKg) => entry && updateBodyWeight(data, entry.id, { weightKg })}
    />
  );
}

type WeightDialogProps = {
  visible: boolean;
  title: string;
  currentKg: number | null;
  action?: { label: string; onPress: () => void };
  onSave: (kg: number) => void;
  onClose: () => void;
};

/** Asks for a body weight in the unit of the settings, and closes once it is saved. */
function WeightDialog({ currentKg, onSave, ...dialog }: WeightDialogProps) {
  const [unit] = useSetting('weightUnit');
  return (
    <InputDialog
      {...dialog}
      icon={Scale}
      initialText={currentKg === null ? '' : formatWeight(currentKg, unit)}
      input={{ keyboardType: 'decimal-pad', selectTextOnFocus: true }}
      suffix={t(`unit.${unit}`)}
      onSubmit={(text) => {
        const kg = parseBodyWeight(text, unit, currentKg);
        if (kg === null) {
          return t('bodyWeight.invalid');
        }
        onSave(kg);
        dialog.onClose();
        return null;
      }}
    />
  );
}
