import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AddBodyWeightDialog } from '@/features/bodyWeight/BodyWeightDialogs';
import { bodyWeightQuantity } from '@/features/bodyWeight/format';
import { useLatestBodyWeight } from '@/features/bodyWeight/useBodyWeight';
import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';
import { MetricValue, TimeAgo } from '@/ui';

import { tileTypeLabel } from '../../format';
import { TileCard, TileHint } from '../TileCard';

/** The latest body weight and when it was added; a tap adds another. */
export function BodyWeightTile() {
  const router = useRouter();
  const latest = useLatestBodyWeight();
  const [unit] = useSetting('weightUnit');
  const [adding, setAdding] = useState(false);
  return (
    <>
      <TileCard title={tileTypeLabel('body_weight')} onPress={() => setAdding(true)}>
        {latest === null ? (
          <TileHint>{t('tile.noBodyWeight')}</TileHint>
        ) : (
          <View>
            <MetricValue {...bodyWeightQuantity(latest.weightKg, unit)} />
            <TimeAgo
              time={latest.measuredAt}
              variant="caption"
              tone="secondary"
              numberOfLines={1}
            />
          </View>
        )}
      </TileCard>
      <AddBodyWeightDialog
        visible={adding}
        onClose={() => setAdding(false)}
        onShowHistory={() => {
          setAdding(false);
          router.push('/body-weight');
        }}
      />
    </>
  );
}
