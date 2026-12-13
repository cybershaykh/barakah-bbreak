export type InstalledApp = { packageName: string; label: string };

export type TriggerMode = 'open' | 'duration';

export type ShieldConfig = {
  monitoredPackages: string[];
  triggerMode: TriggerMode;
  triggerMinutes: number;
  continueMinutes: number;
};

export type ShieldStats = {
  pausesTaken: number;
  sessionsExited: number;
  continued: number;
  dhikrCount: number;
};

export type ShieldPermissions = {
  accessibility: boolean;
  overlay: boolean;
  batteryUnrestricted: boolean;
};
