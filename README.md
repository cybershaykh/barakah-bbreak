# BarakahBreak

Turn autopilot scrolling into a moment of barakah. When you open an app you chose, BarakahBreak pauses you for 5 seconds
with a verse, hadith or scholar's words, then lets you close the app or continue for 1, 2, 5, 7, or 10 minutes.

```
app/      Expo (SDK 58) + Expo Router app
  modules/waqfah-shield/   Android native module (Kotlin): app-launch detection + pause screen
  src/app/                 Screens: onboarding, apps, trigger, dashboard, pause (in-app preview)
  src/content/             quran-sources.json (verse refs), quran.generated.json, quotes.json
server/   Node (no dependencies): Quran Foundation API client, content build script, tiny API
```

## How it works (Android)

1. `ShieldAccessibilityService` gets `TYPE_WINDOW_STATE_CHANGED` events from Android (event-driven, no polling) and only
   reads the package name of the window in front.
2. If it's a monitored app, it shows `PauseActivity` right away (or after 5/10 min of continuous use).
3. The pause screen reads content saved on the phone, so it appears instantly and works offline.
4. "Continue anyway" snoozes that app for 5 minutes; "Close app" goes home and counts as a scroll avoided.
5. All stats live in SharedPreferences on the device. Nothing is sent anywhere.

## Quran content

```powershell
cd server
copy .env.example .env   # then fill in QF_CLIENT_ID / QF_CLIENT_SECRET
npm run content          # writes app/src/content/quran.generated.json
```

Hadith and scholar quotes in `quotes.json` are marked `needsReview: true`: check each wording and reference before
the demo.

## Run it

- **UI in a browser:** `cd app; npm run web` (the shield is simulated).
- **On an Android phone (the real shield):** EAS builds in the cloud, no Android Studio needed:
  ```powershell
  cd app
  npx eas-cli@latest login
  npm run build:android
  ```
  Install the APK from the link, then run `npx expo start` and open the app.
  On the phone: Settings → Accessibility → Waqfah pause shield → On, and allow "Display over other apps"
  (the onboarding screen links to both).

## iOS (later)

iOS can't draw over other apps. The plan: Screen Time API (FamilyControls + ManagedSettings + DeviceActivity)
with a custom shield (`ShieldConfigurationExtension`), and `src/app/pause.tsx` as the in-app reflection screen.
Needs a paid Apple Developer account. Building can happen on EAS without a Mac; Apple must approve the Family
Controls entitlement for the app and each extension before TestFlight.

## qaf.ai

`server/src/qaf.mjs` is a placeholder until we have the API reference. AI output may choose from or reflect on the
verified content, but must never generate verse or hadith text.

## Design

One bold element, everything else quiet: the pause screen is a mihrab arch that fills with light over the
5-second countdown (one breath), then shows a witty nudge from `src/content/nudges.json`. Scripture is set in
Amiri (naskh, close to printed mushaf type); the interface uses Readex Pro (drawn for Arabic and Latin).
Tokens live in `src/theme.ts` and are mirrored in `Palette.kt` for the native pause screen.
