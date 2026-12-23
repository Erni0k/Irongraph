import { StyleSheet, View } from 'react-native';

import { ExerciseLibrary } from '@/features/exercises/ExerciseLibrary';
import { t } from '@/i18n';
import { ScreenFrame, ScreenHeader } from '@/ui';
import { spacing } from '@/ui/theme';

import { MuscleOverview } from './MuscleOverview';

/** Muscle statistics, and every exercise below them. */
export function StatsScreen() {
  return (
    <ScreenFrame>
      <ExerciseLibrary
        header={<ScreenHeader title={t('stats.title')} />}
        overview={
          <View style={styles.overview}>
            <MuscleOverview />
          </View>
        }
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  overview: {
    paddingTop: spacing.lg,
  },
});
