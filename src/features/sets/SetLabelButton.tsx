import { Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { setLabelText, setTypeLabel } from '@/i18n/labels';
import { SET_TYPES, type SetType } from '@/lib/exerciseCatalog';
import type { SetLabel } from '@/lib/setLabels';
import { SingleSelectSheet, Text, type SelectOption } from '@/ui';
import { layout, opacities, spacing } from '@/ui/theme';

/** Width of the label column, for titles above it. */
export const SET_LABEL_WIDTH = layout.chipHeight;

const setTypeOptions: SelectOption<SetType>[] = SET_TYPES.map((value) => ({
  value,
  label: setTypeLabel(value),
}));

type SetLabelButtonProps = {
  label: SetLabel;
  setType: SetType;
  /** The set to do now, in the accent color. */
  active?: boolean;
  onChangeType: (setType: SetType) => void;
  /** Offers removal in the sheet, for rows without a remove button of their own. */
  onRemove?: () => void;
};

/** A set's number or letter; a tap opens a sheet to change its type or remove it. */
export function SetLabelButton({
  label,
  setType,
  active = false,
  onChangeType,
  onRemove,
}: SetLabelButtonProps) {
  const [open, setOpen] = useState(false);
  const labelText = setLabelText(label);
  const tone = label.kind === 'type' ? 'primary' : 'secondary';
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={t('set.options', { label: labelText })}
        hitSlop={spacing.xs}
        style={({ pressed }) => [styles.label, pressed && styles.pressed]}
      >
        <Text variant="callout" tone={active ? 'accent' : tone}>
          {labelText}
        </Text>
      </Pressable>
      <SingleSelectSheet
        visible={open}
        title={t('set.type')}
        options={setTypeOptions}
        selected={setType}
        onSelect={onChangeType}
        onClose={() => setOpen(false)}
        actions={
          onRemove && [
            {
              key: 'remove',
              label: t('set.remove', { label: labelText }),
              icon: Trash2,
              onPress: onRemove,
            },
          ]
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    width: SET_LABEL_WIDTH,
    minHeight: layout.chipHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: opacities.pressed,
  },
});
