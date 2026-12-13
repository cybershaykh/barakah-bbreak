import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Body, Button, DurationPills, Rule, Screen, Title } from '@/components/ui';
import { DURATION_OPTIONS, formatMinutes, Shield, type TriggerMode } from '@/lib/shield';
import { colors, fonts, type } from '@/theme';

function nearestOption(value: number): number {
  return DURATION_OPTIONS.reduce((best, opt) => (Math.abs(opt - value) < Math.abs(best - value) ? opt : best), 5);
}

export default function Trigger() {
  const { setup } = useLocalSearchParams<{ setup?: string }>();
  const current = Shield.getConfig();
  const [mode, setMode] = useState<TriggerMode>(current.triggerMode);
  const [triggerMinutes, setTriggerMinutes] = useState<number>(() => nearestOption(current.triggerMinutes));
  const [continueMinutes, setContinueMinutes] = useState<number>(() => nearestOption(current.continueMinutes));

  const save = () => {
    Shield.setTrigger(mode, triggerMinutes);
    Shield.setContinueMinutes(continueMinutes);
    if (setup) {
      Shield.setFlag('onboarded', true);
      router.dismissAll();
      router.replace('/dashboard');
    } else {
      router.back();
    }
  };

  return (
    <Screen showBack footer={<Button label={setup ? 'Start my pauses' : 'Save'} onPress={save} />}>
      <Title step={setup ? 'Step 3 of 3' : undefined}>When should BarakahBreak pause you?</Title>
      <Body style={{ color: colors.muted, marginBottom: 12 }}>
        It's a pause, not a wall. Pick when the reminder appears and how long you can continue afterwards.
      </Body>

      <Rule style={{ marginTop: 8 }} />
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: mode === 'open' }}
        onPress={() => setMode('open')}
        style={styles.option}
      >
        <View style={[styles.radio, mode === 'open' && styles.radioOn]}>
          {mode === 'open' ? <View style={styles.radioDot} /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>When I open the app</Text>
          <Text style={type.small}>A pause every time, right away</Text>
        </View>
      </Pressable>
      <Rule />

      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: mode === 'duration' }}
        onPress={() => setMode('duration')}
        style={styles.option}
      >
        <View style={[styles.radio, mode === 'duration' && styles.radioOn]}>
          {mode === 'duration' ? <View style={styles.radioDot} /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>After continuous use</Text>
          <Text style={type.small}>
            {mode === 'duration'
              ? `Pause after ${formatMinutes(triggerMinutes)} in the app`
              : 'Let me open it, then remind me after a few minutes'}
          </Text>
        </View>
      </Pressable>
      <View style={styles.pillsIndent}>
        <DurationPills
          options={DURATION_OPTIONS}
          value={triggerMinutes}
          disabled={mode !== 'duration'}
          onChange={(mins) => {
            setMode('duration');
            setTriggerMinutes(mins);
          }}
        />
      </View>
      <Rule />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Default "Continue anyway" time</Text>
        <Text style={[type.small, { marginBottom: 12 }]}>
          How long to snooze an app when you choose to continue (you can also switch between 1–10 min right on the pause screen).
        </Text>
        <DurationPills options={DURATION_OPTIONS} value={continueMinutes} onChange={setContinueMinutes} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.rule,
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.ink },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.ink },
  title: { fontFamily: fonts.uiMedium, fontSize: 17, color: colors.ink, marginBottom: 2 },
  pillsIndent: { paddingLeft: 38, paddingBottom: 18 },
  section: { marginTop: 24 },
  sectionTitle: { fontFamily: fonts.uiMedium, fontSize: 17, color: colors.ink, marginBottom: 4 },
});
