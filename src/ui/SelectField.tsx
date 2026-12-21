import { useState } from 'react';

import { t } from '@/i18n';

import { Chip } from './Chip';
import { MultiSelectSheet, SingleSelectSheet, type SelectOption } from './SelectSheet';
import { ValueRow } from './ValueRow';

const labelsOf = <V extends string | null>(
  options: readonly SelectOption<V>[],
  values: readonly V[],
): string[] =>
  options.filter((option) => values.includes(option.value)).map((option) => option.label);

type SingleSelectFieldProps<V extends string | null> = {
  label: string;
  options: readonly SelectOption<V>[];
  selected: V;
  onSelect: (value: V) => void;
};

/** A value row showing the chosen option; tapping it opens a sheet to pick another. */
export function SingleSelectField<V extends string | null>({
  label,
  options,
  selected,
  onSelect,
}: SingleSelectFieldProps<V>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ValueRow
        label={label}
        value={labelsOf(options, [selected])[0] ?? ''}
        onPress={() => setOpen(true)}
      />
      <SingleSelectSheet
        visible={open}
        title={label}
        options={options}
        selected={selected}
        onSelect={onSelect}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

type MultiSelectFieldProps<T extends string> = {
  label: string;
  options: readonly SelectOption<T>[];
  selected: readonly T[];
  onChange: (values: T[]) => void;
} & (
  | {
      /** A value row in a form, listing the chosen options or `emptyLabel`. */
      trigger: 'row';
      emptyLabel: string;
    }
  | {
      /** A filter chip reading "Muscle", "Chest" or "Chest +2". */
      trigger: 'chip';
    }
);

/** Opens a sheet to toggle several options, from a value row or a filter chip. */
export function MultiSelectField<T extends string>(props: MultiSelectFieldProps<T>) {
  const { label, options, selected, onChange } = props;
  const [open, setOpen] = useState(false);
  const labels = labelsOf(options, selected);
  const openSheet = () => setOpen(true);

  return (
    <>
      {props.trigger === 'row' ? (
        <ValueRow
          label={label}
          value={labels.length === 0 ? props.emptyLabel : labels.join(', ')}
          onPress={openSheet}
        />
      ) : (
        <Chip
          label={chipLabel(label, labels)}
          selected={labels.length > 0}
          opensMenu
          onPress={openSheet}
        />
      )}
      <MultiSelectSheet
        visible={open}
        title={label}
        options={options}
        selected={selected}
        onChange={onChange}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

function chipLabel(label: string, chosen: readonly string[]): string {
  const [first, ...rest] = chosen;
  if (first === undefined) {
    return label;
  }
  return rest.length === 0 ? first : t('common.firstAndMore', { first, count: rest.length });
}
