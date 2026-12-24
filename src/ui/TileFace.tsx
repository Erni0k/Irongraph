import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { t } from '@/i18n';
import type { TileShape } from '@/lib/tileGrid';

import { MetricValue, type MetricValueProps } from './MetricValue';
import { Text } from './Text';
import { spacing } from './theme';

export type TileFaceContent = {
  title: string;
  /** Smaller text below the title. */
  detail?: ReactNode;
  /** On a low tile the value goes to the right of the texts instead of above them. */
  shape?: TileShape;
} & (
  | {
      /** The value, which stands out; null shows a dash, as there is none yet. */
      metric: Pick<MetricValueProps, 'value' | 'unit'> | null;
      children?: undefined;
    }
  /** Something else as the value, e.g. a ring. */
  | { metric?: undefined; children: ReactElement }
);

type TileFaceProps = TileFaceContent & { valueStyle?: StyleProp<ViewStyle> };

/** The content of every tile with a value: the value first, then what it is about. */
export function TileFace({ title, detail, shape, metric, children, valueStyle }: TileFaceProps) {
  const low = shape === 'low';
  return (
    <View style={[styles.face, low && styles.low]}>
      <View style={valueStyle}>
        {children ?? <MetricValue {...(metric ?? { value: t('set.emptyValue') })} compact={low} />}
      </View>
      <View style={[styles.texts, low && styles.lowTexts]}>
        <Text variant="headline" numberOfLines={low ? 1 : 2}>
          {title}
        </Text>
        {detail}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  face: {
    flex: 1,
    justifyContent: 'space-between',
  },
  low: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  texts: {
    gap: spacing.xxs,
  },
  lowTexts: {
    flex: 1,
  },
});
