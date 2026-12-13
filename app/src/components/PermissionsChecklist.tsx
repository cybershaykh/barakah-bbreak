import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Rule } from '@/components/ui';
import { hasNativeShield, Shield, type ShieldPermissions } from '@/lib/shield';
import { colors, fonts, type } from '@/theme';

export function usePermissionsLive() {
  const [perms, setPerms] = useState<ShieldPermissions>(() => Shield.getPermissions());

  const refresh = useCallback(() => {
    setPerms(Shield.getPermissions());
  }, []);

  useFocusEffect(refresh);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  // Lightweight polling only while a required permission is missing so returning from
  // split-screen or OEM settings sheets updates immediately.
  useEffect(() => {
    if (!hasNativeShield || (perms.accessibility && perms.overlay)) return;
    const id = setInterval(refresh, 1200);
    return () => clearInterval(id);
  }, [perms.accessibility, perms.overlay, refresh]);

  return { perms, refresh };
}

export function PermissionsChecklist({
  perms,
  onRefresh,
}: {
  perms: ShieldPermissions;
  onRefresh: () => void;
}) {
  const [showRestrictedHelp, setShowRestrictedHelp] = useState(false);
  const grantedRequired = Number(perms.accessibility) + Number(perms.overlay);

  return (
    <View>
      {!hasNativeShield ? (
        <View style={styles.previewBanner}>
          <Text style={type.small}>
            Preview mode ({Platform.OS}): permissions are simulated. The real shield runs in the Android build.
          </Text>
        </View>
      ) : (
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            {grantedRequired === 2
              ? 'All required permissions are on'
              : `${grantedRequired} of 2 required permissions granted`}
          </Text>
          <Pressable onPress={onRefresh} hitSlop={8}>
            <Text style={styles.recheck}>Check again</Text>
          </Pressable>
        </View>
      )}

      <View style={{ marginTop: 14 }}>
        <Rule />
        <PermissionRow
          step="1"
          title="Notice when an app opens"
          detail="Accessibility → Installed apps → BarakahBreak pause shield → On"
          granted={perms.accessibility}
          onGrant={Shield.openAccessibilitySettings}
        />

        {hasNativeShield && !perms.accessibility ? (
          <View style={styles.helpWrap}>
            <Pressable
              onPress={() => setShowRestrictedHelp((v) => !v)}
              accessibilityRole="button"
              style={styles.helpToggle}
            >
              <Text style={styles.helpToggleText}>
                {showRestrictedHelp ? 'Hide Android 13+ restricted setting help' : 'Toggle grayed out? (Android 13+)'}
              </Text>
            </Pressable>
            {showRestrictedHelp ? (
              <View style={styles.helpCard}>
                <Text style={styles.helpBody}>
                  Android blocks Accessibility for apps installed outside Google Play until you allow it once:{'\n'}
                  1. Tap <Text style={styles.bold}>Open App Info</Text> below{'\n'}
                  2. Tap the <Text style={styles.bold}>⋮</Text> menu in the top-right corner{'\n'}
                  3. Tap <Text style={styles.bold}>Allow restricted settings</Text>, then come back and tap Allow above
                </Text>
                <Pressable onPress={Shield.openAppSettings} accessibilityRole="button" style={styles.secondaryBtn}>
                  <Text style={styles.secondaryBtnText}>Open App Info</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        ) : null}

        <Rule />
        <PermissionRow
          step="2"
          title="Show the pause over other apps"
          detail="Display over other apps → Find BarakahBreak → Allow"
          granted={perms.overlay}
          onGrant={Shield.openOverlaySettings}
        />
        <Rule />

        {hasNativeShield ? (
          <>
            <PermissionRow
              step="Optional"
              title="Keep shield active in background"
              detail="Recommended on Samsung, Xiaomi & OnePlus: set Battery to Unrestricted"
              granted={perms.batteryUnrestricted}
              optional
              onGrant={Shield.openBatterySettings}
            />
            <Rule />
          </>
        ) : null}
      </View>
    </View>
  );
}

function PermissionRow(props: {
  step: string;
  title: string;
  detail: string;
  granted: boolean;
  optional?: boolean;
  onGrant: () => void;
}) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <View style={styles.titleRow}>
          <Text style={styles.rowTitle}>{props.title}</Text>
          {props.optional && !props.granted ? <Text style={styles.optTag}>Optional</Text> : null}
        </View>
        <Text style={type.small}>{props.detail}</Text>
      </View>
      {props.granted ? (
        <View style={styles.grantedPill}>
          <Text style={styles.granted}>Allowed</Text>
        </View>
      ) : (
        <Pressable
          onPress={props.onGrant}
          accessibilityRole="button"
          style={({ pressed }) => [
            props.optional ? styles.grantQuiet : styles.grant,
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={props.optional ? styles.grantQuietText : styles.grantText}>
            {props.optional ? 'Optimize' : 'Allow'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  previewBanner: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.mist,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  progressText: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.ink },
  recheck: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.gold },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2, flexWrap: 'wrap' },
  rowTitle: { fontFamily: fonts.uiMedium, fontSize: 16, color: colors.ink },
  optTag: {
    fontFamily: fonts.ui,
    fontSize: 11,
    color: colors.muted,
    backgroundColor: colors.mist,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  grantedPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.mist,
  },
  granted: { fontFamily: fonts.uiMedium, color: colors.ink, fontSize: 13 },
  grant: {
    backgroundColor: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  grantText: { fontFamily: fonts.uiMedium, color: colors.paper, fontSize: 14 },
  grantQuiet: {
    borderWidth: 1,
    borderColor: colors.ink,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  grantQuietText: { fontFamily: fonts.uiMedium, color: colors.ink, fontSize: 13 },
  helpWrap: { paddingBottom: 14 },
  helpToggle: { alignSelf: 'flex-start', paddingVertical: 4 },
  helpToggleText: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.gold },
  helpCard: {
    marginTop: 8,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.mist,
    gap: 12,
  },
  helpBody: { fontFamily: fonts.ui, fontSize: 13, lineHeight: 20, color: colors.ink },
  bold: { fontFamily: fonts.uiSemiBold },
  secondaryBtn: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  secondaryBtnText: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.ink },
});
