import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Rule, Screen } from '@/components/ui';
import { contentPack, randomNudge } from '@/lib/content';
import {
  formatMinutes,
  hasNativeShield,
  MINUTES_PER_SESSION_AVOIDED,
  Shield,
  type ShieldConfig,
  type ShieldStats,
} from '@/lib/shield';
import { colors, fonts, type } from '@/theme';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default function Dashboard() {
  const [stats, setStats] = useState<ShieldStats>(() => Shield.getStats());
  const [config, setConfig] = useState<ShieldConfig>(() => Shield.getConfig());
  const [perms, setPerms] = useState(() => Shield.getPermissions());
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [nudge] = useState(randomNudge);

  const refresh = useCallback(() => {
    setStats(Shield.getStats());
    setConfig(Shield.getConfig());
    setPerms(Shield.getPermissions());
  }, []);

  useFocusEffect(refresh);
  useEffect(() => {
    let active = true;
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    Shield.getInstalledApps()
      .then((apps) => {
        if (active) setLabels(Object.fromEntries(apps.map((a) => [a.packageName, a.label])));
      })
      .catch(() => {});
    return () => {
      active = false;
      sub.remove();
    };
  }, [refresh]);

  const confirmReset = () => {
    const runReset = () => {
      Shield.resetStats();
      refresh();
    };
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm('Reset all pause stats to zero?')) {
        runReset();
      }
      return;
    }
    Alert.alert('Reset stats', 'Clear your pause count and saved minutes back to zero?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: runReset },
    ]);
  };

  const minutes = stats.sessionsExited * MINUTES_PER_SESSION_AVOIDED;
  const shieldOn = perms.accessibility && perms.overlay;
  const needsBatteryTip = hasNativeShield && shieldOn && !perms.batteryUnrestricted;
  const appNames = config.monitoredPackages.map((p) => labels[p] ?? p).join(', ') || 'No apps yet';
  const triggerLabel =
    config.triggerMode === 'open' ? 'As soon as they open' : `After ${formatMinutes(config.triggerMinutes)}`;
  const when = `${triggerLabel} · Continue ${config.continueMinutes}m`;

  const shieldStatus = !shieldOn
    ? 'Off: finish permission setup'
    : needsBatteryTip
      ? 'On (battery optimization active)'
      : 'On';

  return (
    <Screen footer={<Button label="Preview a pause" onPress={Shield.showTestPause} />}>
      <View style={styles.brandRow}>
        <Text style={styles.wordmark}>بَرَكَة</Text>
        <Text style={styles.brandName}>BarakahBreak</Text>
      </View>

      {stats.pausesTaken === 0 ? (
        <Text style={styles.headline}>Your first pause is waiting for you, next time you reach for the scroll.</Text>
      ) : (
        <Text style={styles.headline}>
          {plural(stats.pausesTaken, 'pause')} so far, and {plural(stats.sessionsExited, 'time')} you put the phone
          down.
        </Text>
      )}
      <Text style={styles.sub}>
        {minutes > 0
          ? `That's about ${minutes} minutes given back to your day.`
          : 'Every time you close an app from a pause, the minutes add up here.'}
        {stats.dhikrCount > 0 ? ` And ${stats.dhikrCount} × SubhanAllah along the way.` : ''}
      </Text>

      {stats.pausesTaken > 0 ? (
        <Pressable onPress={confirmReset} hitSlop={8} style={styles.resetWrap}>
          <Text style={styles.resetText}>Reset stats</Text>
        </Pressable>
      ) : null}

      <View style={{ marginTop: 26 }}>
        <Rule />
        <Row label="Pausing" value={appNames} action="Change" onPress={() => router.push('/apps')} />
        <Rule />
        <Row label="Timing" value={when} action="Change" onPress={() => router.push('/trigger')} />
        <Rule />
        <Row
          label="Shield"
          value={shieldStatus}
          warn={!shieldOn}
          action={!shieldOn ? 'Fix' : needsBatteryTip ? 'Optimize' : 'Manage'}
          onPress={() => router.push('/permissions')}
        />
        <Rule />
      </View>

      <Text style={styles.nudge}>{nudge}</Text>
      <Text style={[type.small, { textAlign: 'center', marginTop: 20 }]}>
        {contentPack.length} reflections stored on this phone. Your app use never leaves it.
      </Text>
    </Screen>
  );
}

function Row(props: { label: string; value: string; action?: string; warn?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={props.onPress} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
      <Text style={styles.rowLabel}>{props.label}</Text>
      <Text style={[styles.rowValue, props.warn && { color: '#9A3B2A' }]} numberOfLines={2}>
        {props.value}
      </Text>
      {props.action ? <Text style={styles.rowAction}>{props.action}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginBottom: 8 },
  wordmark: {
    fontFamily: fonts.scripture,
    fontSize: 30,
    lineHeight: 54,
    color: colors.gold,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  brandName: {
    fontFamily: fonts.uiMedium,
    fontSize: 14,
    letterSpacing: 0.6,
    color: colors.muted,
  },
  headline: { fontFamily: fonts.scripture, fontSize: 30, lineHeight: 42, color: colors.ink },
  sub: { ...type.body, color: colors.muted, marginTop: 10 },
  resetWrap: { alignSelf: 'flex-start', marginTop: 8, paddingVertical: 2 },
  resetText: { fontFamily: fonts.ui, fontSize: 13, color: colors.muted, textDecorationLine: 'underline' },
  row: { flexDirection: 'row', alignItems: 'baseline', paddingVertical: 16, gap: 12 },
  rowLabel: { ...type.small, width: 64 },
  rowValue: { ...type.body, flex: 1 },
  rowAction: { fontFamily: fonts.uiMedium, fontSize: 15, color: colors.gold },
  nudge: {
    fontFamily: fonts.scriptureItalic,
    fontSize: 19,
    lineHeight: 30,
    color: colors.ink,
    textAlign: 'center',
    marginTop: 36,
    paddingHorizontal: 8,
  },
});
