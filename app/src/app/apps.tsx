import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { Body, Button, Screen, Title } from '@/components/ui';
import { type InstalledApp, Shield } from '@/lib/shield';
import { colors, fonts, type } from '@/theme';

const MAX_APPS = 10;
// Shown near the top so the usual suspects are easy to find.
const COMMON = ['instagram', 'tiktok', 'musically', 'twitter', 'youtube', 'snapchat', 'reddit', 'facebook'];

export default function AppPicker() {
  const { setup } = useLocalSearchParams<{ setup?: string }>();
  const [apps, setApps] = useState<InstalledApp[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState(() => new Set(Shield.getConfig().monitoredPackages));
  const [initialSelected] = useState(() => new Set(Shield.getConfig().monitoredPackages));
  const [limitNotice, setLimitNotice] = useState(false);
  const [query, setQuery] = useState('');

  const loadApps = useCallback(() => {
    let active = true;
    setLoadError(false);
    setApps(null);
    Shield.getInstalledApps()
      .then((list) => {
        if (active) setApps(list);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => loadApps(), [loadApps]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const isCommon = (a: InstalledApp) => COMMON.some((c) => a.packageName.toLowerCase().includes(c));
    return (apps ?? [])
      .filter((a) => !q || a.label.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q))
      .sort((a, b) => {
        const selDiff = Number(initialSelected.has(b.packageName)) - Number(initialSelected.has(a.packageName));
        if (selDiff !== 0) return selDiff;
        const commonDiff = Number(isCommon(b)) - Number(isCommon(a));
        if (commonDiff !== 0) return commonDiff;
        return a.label.localeCompare(b.label);
      });
  }, [apps, initialSelected, query]);

  const toggle = (pkg: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(pkg)) {
        next.delete(pkg);
        setLimitNotice(false);
      } else if (next.size < MAX_APPS) {
        next.add(pkg);
        setLimitNotice(false);
      } else {
        setLimitNotice(true);
      }
      return next;
    });

  const save = () => {
    Shield.setMonitoredPackages([...selected]);
    if (setup) router.push('/trigger?setup=1');
    else router.back();
  };

  return (
    <Screen
      showBack
      footer={
        <Button
          label={`Save ${selected.size} app${selected.size === 1 ? '' : 's'}`}
          disabled={selected.size === 0}
          onPress={save}
        />
      }
    >
      <Title step={setup ? 'Step 2 of 3' : undefined}>Which apps pull you in?</Title>
      <View style={styles.metaRow}>
        <Body style={{ color: colors.muted, flex: 1 }}>Choose up to {MAX_APPS}. You can change this any time.</Body>
        <View style={styles.counterPill}>
          <Text style={styles.counterText}>
            {selected.size} / {MAX_APPS}
          </Text>
        </View>
      </View>

      {limitNotice ? (
        <Text style={styles.limitText}>You've reached {MAX_APPS} apps. Turn one off to pick another.</Text>
      ) : null}

      <View style={styles.searchWrap}>
        <TextInput
          placeholder="Search apps"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          style={styles.search}
          autoCorrect={false}
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => setQuery('')}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={10}
            style={styles.clearBtn}
          >
            <Text style={styles.clearText}>×</Text>
          </Pressable>
        ) : null}
      </View>

      {loadError ? (
        <View style={styles.emptyBox}>
          <Body style={{ color: colors.muted, textAlign: 'center', marginBottom: 12 }}>
            Couldn't read your installed apps.
          </Body>
          <Button label="Try again" variant="quiet" onPress={loadApps} />
        </View>
      ) : apps == null ? (
        <ActivityIndicator color={colors.ink} style={{ marginTop: 28 }} />
      ) : visible.length === 0 ? (
        <View style={styles.emptyBox}>
          <Body style={{ color: colors.muted, textAlign: 'center' }}>No apps match "{query.trim()}".</Body>
        </View>
      ) : (
        visible.map((app) => {
          const on = selected.has(app.packageName);
          return (
            <Pressable key={app.packageName} style={styles.row} onPress={() => toggle(app.packageName)}>
              <View style={[styles.avatar, on && { backgroundColor: colors.ink }]}>
                <Text style={[styles.avatarText, on && { color: colors.paper }]}>
                  {app.label.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.label} numberOfLines={1}>
                {app.label}
              </Text>
              <Switch
                value={on}
                onValueChange={() => toggle(app.packageName)}
                trackColor={{ true: colors.ink, false: colors.rule }}
                thumbColor={colors.paper}
              />
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  counterPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.mist,
  },
  counterText: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.ink },
  limitText: { fontFamily: fonts.uiMedium, fontSize: 13, color: '#9A3B2A', marginTop: 8 },
  searchWrap: {
    marginTop: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: 999,
    backgroundColor: colors.paper,
    paddingHorizontal: 14,
  },
  search: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 16,
    fontFamily: fonts.ui,
    color: colors.ink,
  },
  clearBtn: { paddingLeft: 8, paddingVertical: 4 },
  clearText: { fontFamily: fonts.uiMedium, fontSize: 20, color: colors.muted, lineHeight: 22 },
  emptyBox: { marginTop: 28, alignItems: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.rule,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: { color: colors.ink, fontFamily: fonts.uiMedium, fontSize: 16 },
  label: { ...type.body, flex: 1 },
});
