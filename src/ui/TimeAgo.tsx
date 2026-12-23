import { relativeTimeText } from '@/i18n/labels';
import { relativeTime } from '@/lib/relativeTime';

import { Text, type TextProps } from './Text';
import { useClock } from './useClock';

const MINUTE_MS = 60 * 1000;

const sameTime = (now: number) => now;

type TimeAgoProps = Omit<TextProps, 'children'> & {
  /** UTC ms. */
  time: number;
};

/** "31 min ago", kept up to date on its own so nothing around it renders every minute. */
export function TimeAgo({ time, ...text }: TimeAgoProps) {
  const now = useClock(sameTime, MINUTE_MS);
  return <Text {...text}>{relativeTimeText(relativeTime(time, now))}</Text>;
}
