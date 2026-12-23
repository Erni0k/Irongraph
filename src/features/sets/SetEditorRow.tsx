import { X } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { setLabelText } from '@/i18n/labels';
import type { SetType } from '@/lib/exerciseCatalog';
import type { FieldContext, SetField } from '@/lib/setFields';
import type { SetLabel } from '@/lib/setLabels';
import { Text } from '@/ui';
import { colors, layout, opacities, spacing } from '@/ui/theme';

import { fieldTitle } from './format';
import { SetFieldInput } from './SetFieldInput';
import { SET_LABEL_WIDTH, SetLabelButton } from './SetLabelButton';

const REMOVE_ICON_SIZE = 18;

type SetColumns<F extends SetField> = {
  fields: readonly F[];
  context: FieldContext;
};

/** Titles above the set rows, lined up with their columns. */
export function SetEditorHeader({ fields, context }: SetColumns<SetField>) {
  return (
    <View style={styles.row} importantForAccessibility="no-hide-descendants">
      <Text variant="label" tone="tertiary" style={[styles.label, styles.title]}>
        {t('set.column')}
      </Text>
      {fields.map((field) => (
        <Text key={field} variant="label" tone="tertiary" style={[styles.input, styles.title]}>
          {fieldTitle(field, context)}
        </Text>
      ))}
      <View style={styles.remove} />
    </View>
  );
}

type SetEditorRowProps<F extends SetField> = SetColumns<F> & {
  label: SetLabel;
  setType: SetType;
  /** The stored value of a field; planned and logged sets keep them in different columns. */
  valueOf: (field: F) => number | null;
  onChangeType: (setType: SetType) => void;
  onChangeValue: (field: F, value: number | null) => void;
  onRemove: () => void;
};

/** A set in an editor: its label (tap to change the type), one input per field, remove. */
export function SetEditorRow<F extends SetField>({
  label,
  setType,
  fields,
  context,
  valueOf,
  onChangeType,
  onChangeValue,
  onRemove,
}: SetEditorRowProps<F>) {
  const labelText = setLabelText(label);
  return (
    <View style={styles.row}>
      <SetLabelButton label={label} setType={setType} onChangeType={onChangeType} />
      {fields.map((field) => (
        <SetFieldInput
          key={field}
          field={field}
          value={valueOf(field)}
          context={context}
          accessibilityLabel={`${labelText} ${fieldTitle(field, context)}`}
          onChange={(value) => onChangeValue(field, value)}
        />
      ))}
      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={t('set.remove', { label: labelText })}
        hitSlop={layout.chipHitSlop}
        style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
      >
        <X
          color={colors.textTertiary}
          size={REMOVE_ICON_SIZE}
          strokeWidth={layout.iconStrokeWidth}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    width: SET_LABEL_WIDTH,
  },
  input: {
    flex: 1,
  },
  title: {
    textAlign: 'center',
  },
  remove: {
    width: layout.chipHeight,
    minHeight: layout.chipHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: opacities.pressed,
  },
});
