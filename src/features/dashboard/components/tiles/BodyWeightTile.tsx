import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AddBodyWeightDialog } from '@/features/bodyWeight/BodyWeightDialogs';
import { bodyWeightQuantity } from '@/features/bodyWeight/format';
import { useLatestBodyWeight } from '@/features/bodyWeight/useBodyWeight';
import { useSetting } from '@/features/settings/useSettings';
import { t } from '@/i18n';

import { tileTypeLabel } from '../../format';
import { TileCard, TileDetail, TileTimeAgo } from '../TileCard';

/** The latest body weight and when it was added; a tap adds another. */
export function BodyWeightTile() {
  const router = useRouter();
  const latest = useLatestBodyWeight();
  const [unit] = useSetting('weightUnit');
  const [adding, setAdding] = useState(false);
  return (
    <>
      <TileCard
        title={tileTypeLabel('body_weight')}
        metric={latest === null ? null : bodyWeightQuantity(latest.weightKg, unit)}
        detail={
          latest === null ? (
            <TileDetail wrap>{t('tile.noBodyWeight')}</TileDetail>
          ) : (
            <TileTimeAgo time={latest.measuredAt} />
          )
        }
        onPress={() => setAdding(true)}
      />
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
