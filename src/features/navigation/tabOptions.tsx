import type { TabsScreenOptions } from 'expo-router/js-tabs';
import type { LucideIcon } from 'lucide-react-native';

import { t, type TranslationKey } from '@/i18n';
import { layout } from '@/ui/theme';

/** Screen options for one tab: translated title plus a thin line icon. */
export function tabOptions(titleKey: TranslationKey, Icon: LucideIcon): TabsScreenOptions {
  return {
    title: t(titleKey),
    tabBarIcon: ({ color, size }) => (
      <Icon color={color} size={size} strokeWidth={layout.iconStrokeWidth} />
    ),
  };
}
