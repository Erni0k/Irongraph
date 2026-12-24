import type { ComponentProps } from 'react';

import { DAYS_PER_WEEK } from '@/lib/calendar';
import { Ring } from '@/ui';
import { layout } from '@/ui/theme';

const SIZES = {
  regular: {},
  /** Fits in a row of text, and is as high as the options button next to that row. */
  small: { size: layout.touchTarget, strokeWidth: 4, labelVariant: 'headline' },
} as const satisfies Record<string, Partial<ComponentProps<typeof Ring>>>;

type WeekRingProps = { workouts: number; size?: keyof typeof SIZES };

/** The workouts of a week in a ring that a workout on each day would fill. */
export function WeekRing({ workouts, size = 'regular' }: WeekRingProps) {
  return <Ring progress={workouts / DAYS_PER_WEEK} label={String(workouts)} {...SIZES[size]} />;
}
