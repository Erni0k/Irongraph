import { X } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { fieldTitle } from '@/features/sets/format';
import { SetFieldInput } from '@/features/sets/SetFieldInput';
import { SET_LABEL_WIDTH, SetLabelButton } from '@/features/sets/SetLabelButton';
import { t } from '@/i18n';
import { setLabelText } from '@/i18n/labels';
import type { PlannedSet } from '@/lib/planContent';
import type { DraftSet } from '@/lib/planDraft';
import type { SetLabel } from '@/lib/setLabels';
import { TARGET_COLUMNS, type FieldContext, type MeasureField } from '@/lib/setFields';
import { Text } from '@/ui';
import { colors, layout, opacities, spacing } from '@/ui/theme';

const REMOVE_ICON_SIZE = 18;

type TargetLayout = {
  fields: readonly MeasureField[];
  context: FieldContext;
};

/** Titles above the set rows, lined up with their columns. */
export function SetColumnHeader({ fields, context }: TargetLayout) {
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

type SetRowProps = TargetLayout & {
  set: DraftSet;
  label: SetLabel;
  onChange: (patch: Partial<PlannedSet>) => void;
  onRemove: () => void;
};

/** A planned set: its label (tap to change the type), one input per target, remove. */
export function SetRow({ set, label, fields, context, onChange, onRemove }: SetRowProps) {
  const labelText = setLabelText(label);
  return (
    <View style={styles.row}>
      <SetLabelButton
        label={label}
        setType={set.setType}
        onChangeType={(setType) => onChange({ setType })}
      />
      {fields.map((field) => {
        const column = TARGET_COLUMNS[field];
        return (
          <SetFieldInput
            key={field}
            field={field}
            value={set[column]}
            context={context}
            accessibilityLabel={`${labelText} ${fieldTitle(field, context)}`}
            onChange={(value) => onChange({ [column]: value })}
          />
        );
      })}
      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={t('set.remove', { label: labelText })}
        hitSlop={spacing.xs}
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
