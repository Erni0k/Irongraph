import { Text } from './Text';

type MetricValueProps = {
  value: string;
  unit?: string;
};

/** A large number with its small, dimmed unit; shrinks to stay on one line. */
export function MetricValue({ value, unit }: MetricValueProps) {
  return (
    <Text variant="metric" numberOfLines={1} adjustsFontSizeToFit>
      {value}
      {unit !== undefined ? (
        <Text variant="metricUnit" tone="secondary">
          {` ${unit}`}
        </Text>
      ) : null}
    </Text>
  );
}
