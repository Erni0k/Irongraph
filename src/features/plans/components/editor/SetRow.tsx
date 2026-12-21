import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { setLabelText, setTypeLabel } from '@/i18n/labels';
import { SET_TYPES, type SetType } from '@/lib/exerciseCatalog';
import type { PlannedSet } from '@/lib/planContent';
import type { DraftSet } from '@/lib/planDraft';
import type { SetLabel } from '@/lib/setLabels';
import { TARGETS, type TargetContext, type TargetField } from '@/lib/setTargets';
import { SingleSelectSheet, Text, type SelectOption } from '@/ui';
import { colors, layout, opacities, spacing } from '@/ui/theme';

import { targetTitle } from '../../format';
import { TargetInput } from './TargetInput';

const REMOVE_ICON_SIZE = 18;

const setTypeOptions: SelectOption<SetType>[] = SET_TYPES.map((value) => ({
  value,
  label: setTypeLabel(value),
}));

type TargetLayout = {
  fields: readonly TargetField[];
  context: TargetContext;
};

/** Titles above the set rows, lined up with their columns. */
export function SetColumnHeader({ fields, context }: TargetLayout) {
  return (
    <View style={styles.row} importantForAccessibility="no-hide-descendants">
      <Text variant="label" tone="tertiary" style={[styles.label, styles.title]}>
        {t('planEditor.columnSet')}
      </Text>
      {fields.map((field) => (
        <Text key={field} variant="label" tone="tertiary" style={[styles.input, styles.title]}>
          {targetTitle(field, context)}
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
  const [choosingType, setChoosingType] = useState(false);
  const labelText = setLabelText(label);
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => setChoosingType(true)}
        accessibilityRole="button"
        accessibilityLabel={t('planEditor.changeSetType', { label: labelText })}
        hitSlop={spacing.xs}
        style={({ pressed }) => [styles.label, pressed && styles.pressed]}
      >
        <Text variant="callout" tone={label.kind === 'type' ? 'primary' : 'secondary'}>
          {labelText}
        </Text>
      </Pressable>
      {fields.map((field) => {
        const { column } = TARGETS[field];
        return (
          <TargetInput
            key={field}
            field={field}
            value={set[column]}
            context={context}
            accessibilityLabel={`${labelText} ${targetTitle(field, context)}`}
            onChange={(value) => onChange({ [column]: value })}
          />
        );
      })}
      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={t('planEditor.removeSet', { label: labelText })}
        hitSlop={spacing.xs}
        style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
      >
        <X
          color={colors.textTertiary}
          size={REMOVE_ICON_SIZE}
          strokeWidth={layout.iconStrokeWidth}
        />
      </Pressable>
      <SingleSelectSheet
        visible={choosingType}
        title={t('planEditor.setType')}
        options={setTypeOptions}
        selected={set.setType}
        onSelect={(setType) => onChange({ setType })}
        onClose={() => setChoosingType(false)}
      />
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
    width: layout.iconButtonSize,
    minHeight: layout.chipHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
  },
  title: {
    minHeight: 0,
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
