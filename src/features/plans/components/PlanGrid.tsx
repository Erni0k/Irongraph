import { useRouter } from 'expo-router';
import { useState } from 'react';

import type { FolderWithCount } from '@/db/repositories/folders';
import type { PlanSummary } from '@/db/repositories/plans';
import { tileFrame } from '@/lib/tileGrid';
import { TileGrid } from '@/ui';
import { layout } from '@/ui/theme';

import { FolderTile } from './FolderTile';
import { PlanTile } from './PlanTile';

type PlanGridProps = {
  /** Shown before the plans; a folder's own grid has none. */
  folders?: readonly FolderWithCount[];
  plans: readonly PlanSummary[];
};

/** Two columns of tiles: folders first, then plans, each in their stored order. */
export function PlanGrid({ folders = [], plans }: PlanGridProps) {
  const router = useRouter();
  // Read once: "Last done" counts days, so it may wait for the next visit to move on.
  const [now] = useState(() => Date.now());

  return (
    <TileGrid>
      {(gridWidth) => {
        const { width } = tileFrame('small', gridWidth, layout.gridGap);
        return (
          <>
            {folders.map((folder) => (
              <FolderTile
                key={folder.id}
                folder={folder}
                width={width}
                onPress={() => router.push({ pathname: '/folder/[id]', params: { id: folder.id } })}
              />
            ))}
            {plans.map((plan) => (
              <PlanTile
                key={plan.id}
                plan={plan}
                width={width}
                now={now}
                onPress={() => router.push({ pathname: '/plan/[id]', params: { id: plan.id } })}
              />
            ))}
          </>
        );
      }}
    </TileGrid>
  );
}
