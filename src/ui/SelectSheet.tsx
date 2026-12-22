import { Check } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n';

import { ActionRows, type SheetAction } from './ActionSheet';
import { Button } from './Button';
import { Divider } from './Divider';
import { Sheet, SheetRow } from './Sheet';
import { Text } from './Text';
import { colors, layout, spacing } from './theme';

/** One choice in a sheet. A `null` value stands for "none", e.g. no equipment. */
export type SelectOption<V extends string | null> = {
  value: V;
  label: string;
  hint?: string;
};

const optionKey = (value: string | null) => value ?? '';

export type SingleSelectSheetProps<V extends string | null> = {
  visible: boolean;
  title: string;
  options: readonly SelectOption<V>[];
  selected: V;
  /** Called with a different value than `selected`; picking the current one only closes. */
  onSelect: (value: V) => void;
  onClose: () => void;
  /** Actions on the same thing, listed below the options. */
  actions?: readonly SheetAction[];
};

/** One value: a tap picks it and closes the sheet. */
export function SingleSelectSheet<V extends string | null>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
  actions = [],
}: SingleSelectSheetProps<V>) {
  const pick = (value: V) => {
    if (value !== selected) {
      onSelect(value);
    }
    onClose();
  };
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      {options.map((option) => (
        <OptionRow
          key={optionKey(option.value)}
          option={option}
          selected={option.value === selected}
          role="radio"
          onPress={() => pick(option.value)}
        />
      ))}
      {actions.length > 0 ? <Divider /> : null}
      <ActionRows actions={actions} onClose={onClose} />
    </Sheet>
  );
}

export type MultiSelectSheetProps<T extends string> = {
  visible: boolean;
  title: string;
  options: readonly SelectOption<T>[];
  selected: readonly T[];
  /** Every tap applies at once; Done only closes the sheet. */
  onChange: (values: T[]) => void;
  onClose: () => void;
};

/** Several values, toggled one by one, with Clear in the header. */
export function MultiSelectSheet<T extends string>({
  visible,
  title,
  options,
  selected,
  onChange,
  onClose,
}: MultiSelectSheetProps<T>) {
  const toggle = (value: T) =>
    onChange(
      selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value],
    );
  return (
    <Sheet
      visible={visible}
      title={title}
      onClose={onClose}
      headerAction={
        <Button
          label={t('common.clear')}
          variant="plain"
          onPress={() => onChange([])}
          disabled={selected.length === 0}
        />
      }
    >
      {options.map((option) => (
        <OptionRow
          key={option.value}
          option={option}
          selected={selected.includes(option.value)}
          role="checkbox"
          onPress={() => toggle(option.value)}
        />
      ))}
    </Sheet>
  );
}

type OptionRowProps = {
  option: SelectOption<string | null>;
  selected: boolean;
  role: 'radio' | 'checkbox';
  onPress: () => void;
};

function OptionRow({ option, selected, role, onPress }: OptionRowProps) {
  return (
    <SheetRow
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={role === 'checkbox' ? { checked: selected } : { selected }}
    >
      <View style={styles.optionText}>
        <Text variant="body" tone={selected ? 'primary' : 'secondary'}>
          {option.label}
        </Text>
        {option.hint !== undefined ? (
          <Text variant="caption" tone="tertiary">
            {option.hint}
          </Text>
        ) : null}
      </View>
      {selected ? (
        <Check
          color={colors.textPrimary}
          size={layout.iconSize}
          strokeWidth={layout.iconStrokeWidth}
        />
      ) : null}
    </SheetRow>
  );
}

const styles = StyleSheet.create({
  optionText: {
    flex: 1,
    gap: spacing.xxs,
  },
});
