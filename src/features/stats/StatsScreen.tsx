import { ChartColumn } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { ExerciseLibrary } from '@/features/exercises/ExerciseLibrary';
import { t } from '@/i18n';
import { PlaceholderCard, ScreenFrame, ScreenHeader } from '@/ui';
import { spacing } from '@/ui/theme';

export function StatsScreen() {
  return (
    <ScreenFrame>
      <ExerciseLibrary
        header={
          <View style={styles.header}>
            <ScreenHeader title={t('stats.title')} />
            {/* The muscle charts and body maps take this place. */}
            <PlaceholderCard
              icon={ChartColumn}
              title={t('stats.overviewTitle')}
              message={t('stats.overviewMessage')}
            />
          </View>
        }
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.lg,
  },
});
