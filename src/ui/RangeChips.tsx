import { t } from '@/i18n';
import { TIME_RANGES, type TimeRange } from '@/lib/timeRange';

import { ChoiceChips } from './ChoiceChips';

const OPTIONS = TIME_RANGES.map((value) => ({ value, label: t(`timeRange.${value}`) }));

type RangeChipsProps = {
  selected: TimeRange;
  onSelect: (range: TimeRange) => void;
};

/** How far back a chart looks. */
export function RangeChips(props: RangeChipsProps) {
  return <ChoiceChips options={OPTIONS} {...props} />;
}
