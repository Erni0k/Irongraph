import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { BackupCard } from '@/features/backup/components/BackupCard';
import { AnimationsCard } from '@/features/exerciseMedia/components/AnimationsCard';
import { t } from '@/i18n';
import { formatElapsed } from '@/lib/duration';
import { stepRestSeconds } from '@/lib/rest';
import { E1RM_FORMULAS } from '@/lib/settings';
import { WEIGHT_UNITS } from '@/lib/units';
import {
  BackButton,
  Button,
  Card,
  ChoiceChips,
  Field,
  Screen,
  Stepper,
  SwitchRow,
  Text,
} from '@/ui';
import { spacing } from '@/ui/theme';

import { AccentPicker } from './components/AccentPicker';
import { useSetting } from './useSettings';

const UNIT_OPTIONS = WEIGHT_UNITS.map((value) => ({ value, label: t(`unit.${value}`) }));
const FORMULA_OPTIONS = E1RM_FORMULAS.map((value) => ({ value, label: t(`e1rmFormula.${value}`) }));

/** Everything that can be set (SPEC §11). Every change applies at once, in the whole app. */
export function SettingsScreen() {
  const router = useRouter();
  const [weightUnit, setWeightUnit] = useSetting('weightUnit');
  const [e1rmFormula, setE1rmFormula] = useSetting('e1rmFormula');
  const [accent, setAccent] = useSetting('accent');
  const [defaultRest, setDefaultRest] = useSetting('defaultRestSeconds');

  return (
    <Screen title={t('settings.title')} leading={<BackButton />}>
      <Section title={t('settings.numbers')}>
        <Field label={t('settings.weightUnit')}>
          <ChoiceChips options={UNIT_OPTIONS} selected={weightUnit} onSelect={setWeightUnit} />
        </Field>
        <Field label={t('settings.e1rmFormula')}>
          <ChoiceChips options={FORMULA_OPTIONS} selected={e1rmFormula} onSelect={setE1rmFormula} />
        </Field>
      </Section>
      <Section title={t('settings.accent')}>
        <AccentPicker selected={accent} onSelect={setAccent} />
      </Section>
      <Section title={t('settings.workout')}>
        <Field label={t('settings.defaultRest')}>
          <Stepper
            value={formatElapsed(defaultRest)}
            decreaseLabel={t('common.decreaseRest')}
            increaseLabel={t('common.increaseRest')}
            onStep={(direction) => setDefaultRest(stepRestSeconds(defaultRest, direction))}
          />
        </Field>
        <SettingSwitch setting="rpeColumn" />
        <SettingSwitch setting="restEndSound" />
        <SettingSwitch setting="keepScreenAwake" />
      </Section>
      <BackupCard />
      <AnimationsCard />
      <Section title={t('settings.import')}>
        <Text variant="caption" tone="tertiary">
          {t('settings.importHevyHint')}
        </Text>
        <Button label={t('settings.importHevy')} onPress={() => router.push('/import')} />
      </Section>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card style={styles.section}>
      <Text variant="headline">{title}</Text>
      {children}
    </Card>
  );
}

type SettingSwitchProps = { setting: 'rpeColumn' | 'restEndSound' | 'keepScreenAwake' };

function SettingSwitch({ setting }: SettingSwitchProps) {
  const [value, setValue] = useSetting(setting);
  return (
    <SwitchRow
      label={t(`settings.${setting}`)}
      hint={t(`settings.${setting}Hint`)}
      value={value}
      onChange={setValue}
    />
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.lg,
  },
});
