import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';

import { Button } from './Button';
import { Text } from './Text';
import { colors, layout, radii, spacing } from './theme';

/** One choice in a sheet. A `null` value stands for "none", e.g. no equipment. */
export type SelectOption<V extends string | null> = {
  value: V;
  label: string;
  hint?: string;
};

const sheetEntering = SlideInDown.springify().damping(20).stiffness(220);

type SheetFrameProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Extra header button left of Done, e.g. Clear. */
  headerAction?: ReactNode;
  children: ReactNode;
};

/** Modal bottom sheet with a backdrop, a title row with Done, and scrolling content. */
function SheetFrame({ visible, title, onClose, headerAction, children }: SheetFrameProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.done')}
        />
        <Animated.View
          entering={sheetEntering}
          style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}
        >
          <View style={styles.header}>
            <Text variant="headline" accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            {headerAction}
            <Button label={t('common.done')} variant="surface" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={styles.options}>{children}</ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const optionKey = (value: string | null) => value ?? '';

export type SingleSelectSheetProps<V extends string | null> = {
  visible: boolean;
  title: string;
  options: readonly SelectOption<V>[];
  selected: V;
  /** Called with a different value than `selected`; picking the current one only closes. */
  onSelect: (value: V) => void;
  onClose: () => void;
};

/** One value: a tap picks it and closes the sheet. */
export function SingleSelectSheet<V extends string | null>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: SingleSelectSheetProps<V>) {
  const pick = (value: V) => {
    if (value !== selected) {
      onSelect(value);
    }
    onClose();
  };
  return (
    <SheetFrame visible={visible} title={title} onClose={onClose}>
      {options.map((option) => (
        <OptionRow
          key={optionKey(option.value)}
          option={option}
          selected={option.value === selected}
          role="radio"
          onPress={() => pick(option.value)}
        />
      ))}
    </SheetFrame>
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
    <SheetFrame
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
    </SheetFrame>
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
    <Pressable
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={role === 'checkbox' ? { checked: selected } : { selected }}
      style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },
  sheet: {
    maxHeight: '80%',
    paddingTop: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    gap: spacing.md,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  options: {
    paddingBottom: spacing.sm,
  },
  option: {
    minHeight: layout.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
  },
  optionPressed: {
    backgroundColor: colors.surfacePressed,
  },
  optionText: {
    flex: 1,
    gap: spacing.xxs,
  },
});
