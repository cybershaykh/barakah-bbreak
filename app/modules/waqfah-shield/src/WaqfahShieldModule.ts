import { NativeModule, requireOptionalNativeModule } from 'expo';

import type { InstalledApp, ShieldConfig, ShieldPermissions, ShieldStats, TriggerMode } from './WaqfahShield.types';

declare class WaqfahShieldModule extends NativeModule {
  getInstalledApps(): Promise<InstalledApp[]>;
  getConfig(): ShieldConfig;
  setMonitoredPackages(packages: string[]): void;
  setTrigger(mode: TriggerMode, minutes: number): void;
  setContinueMinutes(minutes: number): void;
  setContentPack(json: string): void;
  getStats(): ShieldStats;
  resetStats(): void;
  getPermissions(): ShieldPermissions;
  openAccessibilitySettings(): void;
  openOverlaySettings(): void;
  openAppSettings(): void;
  openBatterySettings(): void;
  showTestPause(): void;
  getFlag(key: string): boolean;
  setFlag(key: string, value: boolean): void;
}

// Null where the native module isn't built in (web preview, iOS for now): see src/lib/shield.ts.
export default requireOptionalNativeModule<WaqfahShieldModule>('WaqfahShield');
