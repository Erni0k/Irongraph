import { dayOf, type Day } from '@/lib/calendar';

import { useClock } from './useClock';

/** The current day. */
export const useToday = (): Day => useClock(dayOf);
