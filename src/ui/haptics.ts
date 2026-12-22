import * as Haptics from 'expo-haptics';

/** Touch feedback by meaning. Phones without a vibrator reject the calls, which is fine. */
const play = (feedback: Promise<void>) => void feedback.catch(() => {});

export const haptics = {
  /** A light tap: something was ticked off. */
  tick: () => play(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** A strong tap: a new record. */
  record: () => play(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  /** A double buzz: the tap could not do what it asked for. */
  refuse: () => play(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
