import { Text } from './Text';

export type MetricValueProps = {
  value: string;
  unit?: string;
  /** Smaller, for a metric that shares its row with other text. */
  compact?: boolean;
};

/** A large number with its small, dimmed unit; shrinks to stay on one line. */
export function MetricValue({ value, unit, compact = false }: MetricValueProps) {
  return (
    <Text variant={compact ? 'metricCompact' : 'metric'} numberOfLines={1} adjustsFontSizeToFit>
      {value}
      {unit !== undefined ? (
        <Text variant="metricUnit" tone="secondary">
          {` ${unit}`}
        </Text>
      ) : null}
    </Text>
  );
}
