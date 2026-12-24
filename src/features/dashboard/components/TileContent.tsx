import type { History } from '@/features/history/useHistory';
import type { Day } from '@/lib/calendar';

import type { PlacedTile } from '../useDashboardTiles';
import { BodyWeightTile } from './tiles/BodyWeightTile';
import { DotCalendarTile } from './tiles/DotCalendarTile';
import { ExerciseMetricTile } from './tiles/ExerciseMetricTile';
import { LastWorkoutTile } from './tiles/LastWorkoutTile';
import { VolumeTile } from './tiles/VolumeTile';
import { WorkoutsWeekTile } from './tiles/WorkoutsWeekTile';

type TileContentProps = {
  tile: PlacedTile;
  /** Read once for all tiles that need it. */
  history: History;
  today: Day;
  onOptions: () => void;
};

/** What a tile shows, by its type. */
export function TileContent({
  tile,
  history: { workouts, indexByDay },
  today,
  onOptions,
}: TileContentProps) {
  switch (tile.type) {
    case 'last_workout':
      return <LastWorkoutTile workout={workouts[0]} size={tile.size} />;
    case 'body_weight':
      return <BodyWeightTile />;
    case 'dot_calendar':
      return <DotCalendarTile workouts={workouts} trainingDays={indexByDay} today={today} />;
    case 'volume_7d':
      return <VolumeTile workouts={workouts} today={today} shape={tile.shape} />;
    case 'workouts_week':
      return <WorkoutsWeekTile workouts={workouts} today={today} />;
    case 'exercise_metric':
      return <ExerciseMetricTile config={tile.config} onOptions={onOptions} />;
  }
}
