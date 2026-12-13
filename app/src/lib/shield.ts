import { router } from 'expo-router';

import NativeShield, {
  type InstalledApp,
  type ShieldConfig,
  type ShieldPermissions,
  type ShieldStats,
  type TriggerMode,
} from '../../modules/waqfah-shield';

export type { InstalledApp, ShieldConfig, ShieldPermissions, ShieldStats, TriggerMode };

/** Supported app-usage and snooze durations in minutes. */
export const DURATION_OPTIONS = [1, 2, 5, 7, 10] as const;

export function formatMinutes(minutes: number): string {
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}

/** True when the real Android shield is built into this app (a development build on Android). */
export const hasNativeShield = NativeShield != null;

const STORAGE_KEY = 'waqfah_demo_state_v1';

type DemoState = {
  config: ShieldConfig;
  stats: ShieldStats;
  flags: Record<string, boolean>;
};

const defaultDemo = (): DemoState => ({
  config: {
    monitoredPackages: [],
    triggerMode: 'open',
    triggerMinutes: 5,
    continueMinutes: 5,
  },
  stats: { pausesTaken: 0, sessionsExited: 0, continued: 0, dhikrCount: 0 },
  flags: {},
});

function loadDemo(): DemoState {
  if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) return defaultDemo();
  try {
    const raw = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultDemo();
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    const base = defaultDemo();
    return {
      config: { ...base.config, ...(parsed.config ?? {}) },
      stats: { ...base.stats, ...(parsed.stats ?? {}) },
      flags: { ...(parsed.flags ?? {}) },
    };
  } catch {
    return defaultDemo();
  }
}

const demo: DemoState = loadDemo();

function saveDemo() {
  if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) return;
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

const demoApps: InstalledApp[] = [
  { packageName: 'com.instagram.android', label: 'Instagram' },
  { packageName: 'com.zhiliaoapp.musically', label: 'TikTok' },
  { packageName: 'com.twitter.android', label: 'X' },
  { packageName: 'com.google.android.youtube', label: 'YouTube' },
  { packageName: 'com.snapchat.android', label: 'Snapchat' },
  { packageName: 'com.reddit.frontpage', label: 'Reddit' },
  { packageName: 'com.facebook.katana', label: 'Facebook' },
  { packageName: 'com.whatsapp', label: 'WhatsApp' },
];

export const Shield = {
  getInstalledApps: (): Promise<InstalledApp[]> =>
    NativeShield ? NativeShield.getInstalledApps() : Promise.resolve(demoApps),

  getConfig(): ShieldConfig {
    if (NativeShield) {
      const cfg = NativeShield.getConfig();
      return {
        monitoredPackages: cfg.monitoredPackages ?? [],
        triggerMode: cfg.triggerMode ?? 'open',
        triggerMinutes: cfg.triggerMinutes ?? 5,
        continueMinutes: cfg.continueMinutes ?? demo.config.continueMinutes ?? 5,
      };
    }
    return { ...demo.config, monitoredPackages: [...demo.config.monitoredPackages] };
  },

  setMonitoredPackages(packages: string[]) {
    if (NativeShield) NativeShield.setMonitoredPackages(packages);
    else {
      demo.config.monitoredPackages = [...packages];
      saveDemo();
    }
  },

  setTrigger(mode: TriggerMode, minutes: number) {
    if (NativeShield) NativeShield.setTrigger(mode, minutes);
    else {
      demo.config = { ...demo.config, triggerMode: mode, triggerMinutes: minutes };
      saveDemo();
    }
  },

  setContinueMinutes(minutes: number) {
    demo.config = { ...demo.config, continueMinutes: minutes };
    if (NativeShield) {
      NativeShield.setContinueMinutes?.(minutes);
    } else {
      saveDemo();
    }
  },

  setContentPack(json: string) {
    NativeShield?.setContentPack?.(json);
  },

  getStats: (): ShieldStats => (NativeShield ? NativeShield.getStats() : { ...demo.stats }),

  resetStats() {
    if (NativeShield) {
      NativeShield.resetStats?.();
    } else {
      demo.stats = { pausesTaken: 0, sessionsExited: 0, continued: 0, dhikrCount: 0 };
      saveDemo();
    }
  },

  getPermissions(): ShieldPermissions {
    if (NativeShield) {
      const perms = NativeShield.getPermissions();
      return {
        accessibility: Boolean(perms.accessibility),
        overlay: Boolean(perms.overlay),
        batteryUnrestricted: perms.batteryUnrestricted ?? true,
      };
    }
    return { accessibility: true, overlay: true, batteryUnrestricted: true };
  },

  openAccessibilitySettings: () => NativeShield?.openAccessibilitySettings?.(),
  openOverlaySettings: () => NativeShield?.openOverlaySettings?.(),
  openAppSettings: () => NativeShield?.openAppSettings?.(),
  openBatterySettings: () => NativeShield?.openBatterySettings?.(),

  /** Shows the pause screen now: the native one on Android, the in-app preview elsewhere. */
  showTestPause() {
    if (NativeShield) NativeShield.showTestPause();
    else router.push('/pause?preview=1');
  },

  /** Records the outcome of the in-app pause screen (used where there is no native shield). */
  recordPreviewOutcome(outcome: 'exited' | 'continued' | 'dhikr', isPreview = false) {
    if (NativeShield || isPreview) return;
    if (outcome === 'exited') demo.stats.sessionsExited++;
    if (outcome === 'continued') demo.stats.continued++;
    if (outcome === 'dhikr') demo.stats.dhikrCount++;
    saveDemo();
  },

  getFlag: (key: string): boolean => (NativeShield ? NativeShield.getFlag(key) : !!demo.flags[key]),
  setFlag(key: string, value: boolean) {
    if (NativeShield) NativeShield.setFlag(key, value);
    else {
      demo.flags[key] = value;
      saveDemo();
    }
  },
};

/** Rough estimate shown on the dashboard: an average doomscroll session avoided. */
export const MINUTES_PER_SESSION_AVOIDED = 10;
