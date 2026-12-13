import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, Vibration, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Arch } from '@/components/Arch';
import { randomNudge, randomReflection } from '@/lib/content';
import { DURATION_OPTIONS, formatMinutes, Shield } from '@/lib/shield';
import { colors, fonts } from '@/theme';

const COUNTDOWN_MS = 5000;

function tickHaptic() {
  if (Platform.OS === 'web') return;
  try {
    Vibration.vibrate(12);
  } catch {
    // Ignore devices without vibrator permission/hardware.
  }
}

/**
 * In-app version of the pause screen. Android shows the native PauseActivity over other apps;
 * this one is for the web preview, and for iOS, where the system shield links back into the app.
 * The arch fills with light from the bottom over five seconds: one slow breath.
 */
export default function Pause() {
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const isPreview = preview === '1';
  const { width, height } = useWindowDimensions();
  const [reflection] = useState(randomReflection);
  const [nudge] = useState(randomNudge);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const [dhikr, setDhikr] = useState(0);
  const [selectedMinutes, setSelectedMinutes] = useState(() => Shield.getConfig().continueMinutes);
  const resolvedRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => setElapsed((e) => Math.min(COUNTDOWN_MS, e + 250)), 250);
    return () => clearInterval(timer);
  }, []);

  const onFilled = useCallback(() => {
    setDone(true);
    tickHaptic();
  }, []);

  const finish = (outcome: 'exited' | 'continued') => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    Shield.recordPreviewOutcome(outcome, isPreview);
    router.back();
  };

  const archWidth = Math.max(200, Math.min(width - 48, (height * 0.46 * 100) / 140, 360));
  const breathing = elapsed < COUNTDOWN_MS / 2 ? 'Breathe in' : 'Breathe out';

  const totalLen = (reflection.arabic?.length ?? 0) + reflection.english.length;
  const arabicSize = totalLen > 320 ? 18 : totalLen > 200 ? 21 : 24;
  const englishSize = totalLen > 320 ? 14 : totalLen > 200 ? 15.5 : 17;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.center}>
        <Arch width={archWidth} fillDuration={COUNTDOWN_MS} onFilled={onFilled}>
          <ScrollView
            contentContainerStyle={styles.archScroll}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {reflection.arabic ? (
              <Text style={[styles.arabic, { fontSize: arabicSize, lineHeight: arabicSize * 1.75 }]}>
                {reflection.arabic}
              </Text>
            ) : null}
            <Text style={[styles.english, { fontSize: englishSize, lineHeight: englishSize * 1.5 }]}>
              {reflection.english}
            </Text>
            <Text style={styles.source}>{reflection.source}</Text>
          </ScrollView>
        </Arch>

        <Text style={[styles.status, done && styles.nudge]} accessibilityLiveRegion="polite">
          {done ? nudge : breathing}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.dhikr}
          onPress={() => {
            if (dhikr >= 3) return;
            setDhikr(dhikr + 1);
            Shield.recordPreviewOutcome('dhikr', isPreview);
            tickHaptic();
          }}
        >
          <Text style={styles.dhikrText}>{dhikr < 3 ? `Say SubhanAllah (${dhikr} of 3)` : 'SubhanAllah, 3 of 3'}</Text>
        </Pressable>

        <View style={[styles.choices, !done && { opacity: 0.3 }]} pointerEvents={done ? 'auto' : 'none'}>
          <Pressable style={styles.primary} onPress={() => finish('exited')} accessibilityRole="button">
            <Text style={styles.primaryText}>{isPreview ? 'Close preview' : 'Close the app'}</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={() => finish('continued')} accessibilityRole="button">
            <Text style={styles.secondaryText}>Continue for {formatMinutes(selectedMinutes)}</Text>
          </Pressable>
          <View style={styles.chipRow}>
            {DURATION_OPTIONS.map((mins) => {
              const active = mins === selectedMinutes;
              return (
                <Pressable
                  key={mins}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  onPress={() => {
                    setSelectedMinutes(mins);
                    tickHaptic();
                  }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{mins}m</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingTop: 12 },
  archScroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  arabic: {
    fontFamily: fonts.scripture,
    color: colors.paper,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 10,
  },
  english: { fontFamily: fonts.scripture, color: colors.paper, textAlign: 'center' },
  source: { fontFamily: fonts.ui, fontSize: 12, color: colors.sand, marginTop: 10, opacity: 0.8, textAlign: 'center' },
  status: { fontFamily: fonts.ui, fontSize: 15, color: colors.sand, marginTop: 18, textAlign: 'center', minHeight: 44 },
  nudge: { fontFamily: fonts.scriptureItalic, fontSize: 17, lineHeight: 25, color: colors.gold, paddingHorizontal: 8 },
  actions: { paddingHorizontal: 24, paddingBottom: 16, gap: 12 },
  dhikr: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(184,145,63,0.5)',
  },
  dhikrText: { fontFamily: fonts.ui, fontSize: 14, color: colors.sand },
  choices: { gap: 4 },
  primary: { backgroundColor: colors.sand, borderRadius: 999, paddingVertical: 16, alignItems: 'center' },
  primaryText: { fontFamily: fonts.uiMedium, fontSize: 16, color: colors.ink },
  secondary: { paddingTop: 12, paddingBottom: 6, alignItems: 'center' },
  secondaryText: { fontFamily: fonts.ui, fontSize: 15, color: colors.sand },
  chipRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(184,145,63,0.45)',
    opacity: 0.7,
  },
  chipActive: {
    backgroundColor: colors.dawn,
    borderColor: colors.gold,
    opacity: 1,
  },
  chipText: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.sand },
  chipTextActive: { color: colors.paper },
});
