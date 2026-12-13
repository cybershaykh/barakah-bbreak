import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const OUT_DIR = resolve(ROOT, 'mockups');
const TMP_DIR = resolve(OUT_DIR, '.tmp');
mkdirSync(TMP_DIR, { recursive: true });

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const CHROME = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!CHROME) throw new Error('Could not find Chrome or Edge to render PNG mockups.');

const fontUrl = (rel) => pathToFileURL(resolve(ROOT, 'app/node_modules/@expo-google-fonts', rel)).href;

const FONT_CSS = `
@font-face {
  font-family: 'Amiri';
  src: url('${fontUrl('amiri/400Regular/Amiri_400Regular.ttf')}') format('truetype');
  font-weight: 400; font-style: normal;
}
@font-face {
  font-family: 'Amiri';
  src: url('${fontUrl('amiri/400Regular_Italic/Amiri_400Regular_Italic.ttf')}') format('truetype');
  font-weight: 400; font-style: italic;
}
@font-face {
  font-family: 'Amiri';
  src: url('${fontUrl('amiri/700Bold/Amiri_700Bold.ttf')}') format('truetype');
  font-weight: 700; font-style: normal;
}
@font-face {
  font-family: 'Readex Pro';
  src: url('${fontUrl('readex-pro/300Light/ReadexPro_300Light.ttf')}') format('truetype');
  font-weight: 300; font-style: normal;
}
@font-face {
  font-family: 'Readex Pro';
  src: url('${fontUrl('readex-pro/400Regular/ReadexPro_400Regular.ttf')}') format('truetype');
  font-weight: 400; font-style: normal;
}
@font-face {
  font-family: 'Readex Pro';
  src: url('${fontUrl('readex-pro/500Medium/ReadexPro_500Medium.ttf')}') format('truetype');
  font-weight: 500; font-style: normal;
}
@font-face {
  font-family: 'Readex Pro';
  src: url('${fontUrl('readex-pro/600SemiBold/ReadexPro_600SemiBold.ttf')}') format('truetype');
  font-weight: 600; font-style: normal;
}
@font-face {
  font-family: 'Readex Pro';
  src: url('${fontUrl('readex-pro/700Bold/ReadexPro_700Bold.ttf')}') format('truetype');
  font-weight: 700; font-style: normal;
}
`;

const ARCH_PATH =
  'M 4 140 L 4 52 C 4 30 22 20 38 14 C 45 11 49 6 50 0 C 51 6 55 11 62 14 C 78 20 96 30 96 52 L 96 140 Z';

function statusBar(dark = false) {
  const fg = dark ? '#F5F2E8' : '#0E3B32';
  return `
  <div class="status-bar" style="color:${fg}">
    <span class="sb-time">9:41</span>
    <div class="dynamic-island"></div>
    <div class="sb-icons">
      <svg width="16" height="11" viewBox="0 0 16 11" fill="none">
        <rect x="0" y="7" width="2.6" height="4" rx="0.8" fill="${fg}"/>
        <rect x="4" y="5" width="2.6" height="6" rx="0.8" fill="${fg}"/>
        <rect x="8" y="2.6" width="2.6" height="8.4" rx="0.8" fill="${fg}"/>
        <rect x="12" y="0" width="2.6" height="11" rx="0.8" fill="${fg}"/>
      </svg>
      <svg width="15" height="11" viewBox="0 0 16 12" fill="none">
        <path d="M8 9.6a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z" fill="${fg}"/>
        <path d="M4.6 7.5a4.9 4.9 0 0 1 6.8 0" stroke="${fg}" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M1.8 4.8a8.9 8.9 0 0 1 12.4 0" stroke="${fg}" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      <svg width="24" height="11" viewBox="0 0 25 12" fill="none">
        <rect x="0.7" y="0.7" width="20.6" height="10.6" rx="2.8" stroke="${fg}" stroke-opacity="0.45" stroke-width="1.2"/>
        <rect x="2.4" y="2.4" width="17.2" height="7.2" rx="1.4" fill="${fg}"/>
        <path d="M23 4.2v3.6a1.4 1.4 0 0 0 0-3.6Z" fill="${fg}" fill-opacity="0.5"/>
      </svg>
    </div>
  </div>`;
}

function phoneFrame(innerHtml, { dark = false, extraClass = '' } = {}) {
  const bg = dark ? '#0E3B32' : '#F5F2E8';
  const homeBar = dark ? 'rgba(245,242,232,0.45)' : 'rgba(14,59,50,0.28)';
  return `
  <div class="phone-shell ${extraClass}">
    <div class="phone-screen" style="background:${bg}">
      ${statusBar(dark)}
      <div class="screen-body">${innerHtml}</div>
      <div class="home-indicator" style="background:${homeBar}"></div>
    </div>
  </div>`;
}

// --- Screen 1: Welcome ---
function screenWelcome() {
  return `
  <div class="scr-pad scr-welcome">
    <div class="arch-box" style="width:196px;height:274px;margin:28px auto 26px;">
      <svg class="arch-svg" viewBox="-1 -1 102 142" preserveAspectRatio="none">
        <path d="${ARCH_PATH}" fill="rgba(184,145,63,0.06)" stroke="#B8913F" stroke-width="0.9"/>
      </svg>
      <div class="arch-inner" style="padding-top:54px;">
        <div class="arabic-wordmark" style="font-size:48px;color:#0E3B32;line-height:1.45;">بَرَكَة</div>
        <div style="font-size:13px;letter-spacing:1.2px;color:#B8913F;font-weight:500;margin-top:4px;">BarakahBreak</div>
      </div>
    </div>
    <div style="font-size:23px;font-weight:600;color:#0E3B32;text-align:center;letter-spacing:-0.4px;line-height:1.25;">A pause before the scroll</div>
    <div style="font-size:13.5px;color:#5E6B66;text-align:center;line-height:1.55;margin-top:10px;padding:0 6px;">
      Turn autopilot scrolling into a moment of barakah. Five seconds with a verse or hadith before your chosen apps open.
    </div>
    <div style="flex:1"></div>
    <div class="btn-ink">Set up my pauses</div>
  </div>`;
}

// --- Screen 2: Pause Mid-Breath ---
function screenPauseBreathing() {
  return `
  <div class="scr-pause">
    <div class="pause-center">
      <div class="arch-box" style="width:274px;height:384px;">
        <svg class="arch-svg" viewBox="-1 -1 102 142" preserveAspectRatio="none">
          <defs>
            <clipPath id="archClipB"><path d="${ARCH_PATH}"/></clipPath>
            <linearGradient id="dawnGradB" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="rgba(230,215,184,0.22)"/>
              <stop offset="100%" stop-color="rgba(230,215,184,0.08)"/>
            </linearGradient>
          </defs>
          <rect x="0" y="62" width="100" height="78" fill="url(#dawnGradB)" clip-path="url(#archClipB)"/>
          <line x1="4" y1="62" x2="96" y2="62" stroke="rgba(230,215,184,0.28)" stroke-width="0.5" clip-path="url(#archClipB)"/>
          <path d="${ARCH_PATH}" fill="none" stroke="#C59B43" stroke-width="0.9"/>
        </svg>
        <div class="arch-inner" style="padding:78px 22px 26px;">
          <div class="verse-ar" style="font-size:20px;line-height:1.9;">وَٱلْعَصْرِ إِنَّ ٱلْإِنسَـٰنَ لَفِى خُسْرٍ إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّـٰلِحَـٰتِ</div>
          <div class="verse-en" style="font-size:14px;line-height:1.5;margin-top:10px;">By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds…</div>
          <div class="verse-src">Qur'an 103:1–3, tr. Saheeh International</div>
        </div>
      </div>
      <div style="font-size:14px;color:#E6D7B8;margin-top:18px;letter-spacing:0.3px;">Breathe in</div>
    </div>
    <div class="pause-actions">
      <div class="dhikr-pill">Say SubhanAllah (1 of 3)</div>
      <div style="opacity:0.34;width:100%;">
        <div class="btn-sand">Close the app</div>
        <div class="btn-ghost-sand">Continue for 5 minutes</div>
        <div class="chip-row-dark">
          <span class="chip-dark">1m</span>
          <span class="chip-dark">2m</span>
          <span class="chip-dark active">5m</span>
          <span class="chip-dark">7m</span>
          <span class="chip-dark">10m</span>
        </div>
      </div>
    </div>
  </div>`;
}

// --- Screen 3: Pause Completed + Nudge + 1/2/5/7/10m ---
function screenPauseComplete({
  arabic = 'ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ',
  english = 'Those who have believed and whose hearts are assured by the remembrance of Allāh. Unquestionably, by the remembrance of Allāh hearts are assured.',
  source = "Qur'an 13:28, tr. Saheeh International",
  nudge = 'Hearts find rest in the remembrance of Allah (13:28). Not on the For You page.',
  dhikr = 'SubhanAllah, 3 of 3',
  selectedMin = 2,
} = {}) {
  const chips = [1, 2, 5, 7, 10]
    .map((m) => `<span class="chip-dark ${m === selectedMin ? 'active' : ''}">${m}m</span>`)
    .join('');
  const contText = selectedMin === 1 ? 'Continue for 1 minute' : `Continue for ${selectedMin} minutes`;
  return `
  <div class="scr-pause">
    <div class="pause-center">
      <div class="arch-box" style="width:274px;height:372px;">
        <svg class="arch-svg" viewBox="-1 -1 102 142" preserveAspectRatio="none">
          <defs>
            <clipPath id="archClipC"><path d="${ARCH_PATH}"/></clipPath>
            <linearGradient id="dawnGradC" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="rgba(230,215,184,0.22)"/>
              <stop offset="100%" stop-color="rgba(230,215,184,0.12)"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="100" height="140" fill="url(#dawnGradC)" clip-path="url(#archClipC)"/>
          <path d="${ARCH_PATH}" fill="none" stroke="#C59B43" stroke-width="0.95"/>
        </svg>
        <div class="arch-inner" style="padding:78px 28px 24px;">
          <div class="verse-ar" style="font-size:18px;line-height:1.9;">${arabic}</div>
          <div class="verse-en" style="font-size:13.5px;line-height:1.48;margin-top:10px;">${english}</div>
          <div class="verse-src">${source}</div>
        </div>
      </div>
      <div class="nudge-gold">${nudge}</div>
    </div>
    <div class="pause-actions">
      <div class="dhikr-pill done">${dhikr}</div>
      <div style="width:100%;">
        <div class="btn-sand">Close the app</div>
        <div class="btn-ghost-sand">${contText}</div>
        <div class="chip-row-dark">${chips}</div>
      </div>
    </div>
  </div>`;
}

// --- Screen 4: App Picker ---
function screenAppPicker() {
  const apps = [
    { name: 'Instagram', letter: 'I', on: true },
    { name: 'TikTok', letter: 'T', on: true },
    { name: 'X', letter: 'X', on: true },
    { name: 'YouTube', letter: 'Y', on: true },
    { name: 'Snapchat', letter: 'S', on: false },
    { name: 'Reddit', letter: 'R', on: false },
    { name: 'Facebook', letter: 'F', on: false },
  ];
  return `
  <div class="scr-pad">
    <div class="back-link">← Back</div>
    <div class="step-label">Step 2 of 3</div>
    <div class="scr-title">Which apps pull you in?</div>
    <div class="meta-row">
      <span class="scr-muted">Choose up to 10. Change any time.</span>
      <span class="count-pill">4 / 10</span>
    </div>
    <div class="search-box">Search apps</div>
    <div class="app-list">
      ${apps
        .map(
          (a) => `
      <div class="app-row">
        <div class="avatar ${a.on ? 'on' : ''}">${a.letter}</div>
        <div class="app-name">${a.name}</div>
        <div class="toggle ${a.on ? 'on' : ''}"><div class="knob"></div></div>
      </div>`,
        )
        .join('')}
    </div>
    <div style="flex:1"></div>
    <div class="btn-ink">Save 4 apps</div>
  </div>`;
}

// --- Screen 5: Timing Options (1, 2, 5, 7, 10 min) ---
function screenTiming() {
  const pillSet = (active, muted = false) =>
    [1, 2, 5, 7, 10]
      .map(
        (m) =>
          `<span class="dur-pill ${m === active ? 'active' : ''}" style="${muted ? 'opacity:0.55' : ''}">${m} min</span>`,
      )
      .join('');
  return `
  <div class="scr-pad">
    <div class="back-link">← Back</div>
    <div class="step-label">Step 3 of 3</div>
    <div class="scr-title">When should BarakahBreak pause you?</div>
    <div class="scr-muted" style="margin-bottom:14px;">It's a pause, not a wall. Pick when the reminder appears and how long you can continue.</div>
    <div class="rule"></div>
    <div class="radio-row">
      <div class="radio"></div>
      <div>
        <div class="row-title">When I open the app</div>
        <div class="row-sub">A pause every time, right away</div>
      </div>
    </div>
    <div class="rule"></div>
    <div class="radio-row">
      <div class="radio on"><div class="radio-dot"></div></div>
      <div>
        <div class="row-title">After continuous use</div>
        <div class="row-sub">Pause after 5 minutes in the app</div>
      </div>
    </div>
    <div class="pills-wrap" style="padding-left:28px;margin-bottom:16px;">${pillSet(5)}</div>
    <div class="rule"></div>
    <div style="margin-top:18px;">
      <div class="row-title" style="margin-bottom:4px;">Default "Continue anyway" time</div>
      <div class="row-sub" style="margin-bottom:12px;">You can also switch between 1–10 min right on the pause screen.</div>
      <div class="pills-wrap">${pillSet(2)}</div>
    </div>
    <div style="flex:1"></div>
    <div class="btn-ink">Start my pauses</div>
  </div>`;
}

// --- Screen 6: Dashboard ---
function screenDashboard() {
  return `
  <div class="scr-pad">
    <div class="brand-row">
      <span class="arabic-wordmark" style="font-size:28px;color:#B8913F;line-height:1.4;">بَرَكَة</span>
      <span style="font-size:13px;font-weight:500;color:#5E6B66;letter-spacing:0.5px;">BarakahBreak</span>
    </div>
    <div class="dash-headline">18 pauses so far, and 14 times you put the phone down.</div>
    <div class="scr-muted" style="margin-top:10px;line-height:1.5;">
      That's about 140 minutes given back to your day. And 42 × SubhanAllah along the way.
    </div>
    <div style="margin-top:22px;">
      <div class="rule"></div>
      <div class="dash-row">
        <span class="dash-k">Pausing</span>
        <span class="dash-v">Instagram, TikTok, X, YouTube</span>
        <span class="dash-a">Change</span>
      </div>
      <div class="rule"></div>
      <div class="dash-row">
        <span class="dash-k">Timing</span>
        <span class="dash-v">After 5 min · Continue 2m</span>
        <span class="dash-a">Change</span>
      </div>
      <div class="rule"></div>
      <div class="dash-row">
        <span class="dash-k">Shield</span>
        <span class="dash-v">On</span>
        <span class="dash-a">Manage</span>
      </div>
      <div class="rule"></div>
    </div>
    <div class="dash-nudge">“The first word revealed was ‘Read.’ Not ‘Refresh.’”</div>
    <div class="dash-foot">32 reflections stored on this phone. Your app use never leaves it.</div>
    <div style="flex:1"></div>
    <div class="btn-ink">Preview a pause</div>
  </div>`;
}

const BASE_CSS = `
${FONT_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
html, body {
  width: 100%; height: 100%; overflow: hidden;
  font-family: 'Readex Pro', system-ui, sans-serif;
  background: #060E0C;
}

.canvas {
  position: relative;
  width: 100%; height: 100%;
  display: flex; flex-direction: column; align-items: center;
  overflow: hidden;
  background:
    radial-gradient(ellipse 72% 48% at 50% 14%, rgba(20, 76, 63, 0.52) 0%, rgba(11, 35, 29, 0.24) 48%, rgba(6, 12, 10, 0) 100%),
    radial-gradient(ellipse 65% 45% at 50% 82%, rgba(184, 145, 63, 0.08) 0%, rgba(6, 12, 10, 0) 70%),
    linear-gradient(180deg, #0A1512 0%, #070C0B 52%, #050807 100%);
}

/* Subtle decorative architectural mihrab line in the dark studio background */
.bg-motif {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.42;
}

.header {
  position: relative; z-index: 5;
  text-align: center;
  display: flex; flex-direction: column; align-items: center;
}

.badge-pill {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 7px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid rgba(230, 215, 184, 0.16);
  color: rgba(230, 215, 184, 0.9);
  font-size: 14px; font-weight: 500; letter-spacing: 0.2px;
  margin-bottom: 18px;
}

.slide-h1 {
  color: #F7F5EF;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.12;
}

.slide-sub {
  color: rgba(215, 222, 218, 0.62);
  font-weight: 400;
  letter-spacing: -0.005em;
  line-height: 1.45;
}

/* Phone Shell */
.phone-shell {
  width: 368px;
  height: 756px;
  border-radius: 52px;
  padding: 11px;
  background: linear-gradient(160deg, #2C3331 0%, #141716 42%, #1D2220 100%);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.13),
    inset 0 0 0 1px rgba(255, 255, 255, 0.07),
    0 46px 96px rgba(0, 0, 0, 0.78),
    0 14px 32px rgba(0, 0, 0, 0.55);
  position: relative;
  flex-shrink: 0;
}

.phone-screen {
  width: 100%; height: 100%;
  border-radius: 42px;
  overflow: hidden;
  display: flex; flex-direction: column;
  position: relative;
}

.status-bar {
  height: 48px;
  padding: 14px 24px 0;
  display: flex; align-items: center; justify-content: space-between;
  position: relative; flex-shrink: 0;
}
.sb-time { font-size: 14px; font-weight: 600; letter-spacing: 0.2px; }
.dynamic-island {
  position: absolute; left: 50%; top: 11px; transform: translateX(-50%);
  width: 104px; height: 28px; border-radius: 999px; background: #050606;
}
.sb-icons { display: flex; align-items: center; gap: 6px; }

.screen-body { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.home-indicator {
  width: 122px; height: 4.5px; border-radius: 999px;
  margin: 0 auto 8px; flex-shrink: 0;
}

/* In-App Styles */
.scr-pad {
  flex: 1; display: flex; flex-direction: column;
  padding: 14px 22px 14px;
}
.back-link { font-size: 13px; font-weight: 500; color: #5E6B66; margin-bottom: 10px; }
.step-label { font-size: 11.5px; color: #5E6B66; margin-bottom: 5px; }
.scr-title { font-size: 22px; font-weight: 600; color: #0E3B32; letter-spacing: -0.4px; line-height: 1.22; margin-bottom: 8px; }
.scr-muted { font-size: 13px; color: #5E6B66; line-height: 1.45; }

.btn-ink {
  background: #0E3B32; color: #F5F2E8;
  border-radius: 999px; padding: 14px 18px;
  text-align: center; font-size: 14.5px; font-weight: 500;
}
.btn-sand {
  background: #E6D7B8; color: #0E3B32;
  border-radius: 999px; padding: 14px 18px;
  text-align: center; font-size: 14.5px; font-weight: 600;
}
.btn-ghost-sand {
  color: #E6D7B8; font-size: 13.5px; text-align: center;
  padding: 11px 0 6px;
}

.arabic-wordmark { font-family: 'Amiri', serif; direction: rtl; }

/* Pause Screen */
.scr-pause {
  flex: 1; display: flex; flex-direction: column;
  padding: 8px 20px 14px;
}
.pause-center {
  flex: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
}
.arch-box { position: relative; }
.arch-svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.arch-inner {
  position: relative; z-index: 2;
  width: 100%; height: 100%;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center;
}
.verse-ar { font-family: 'Amiri', serif; color: #F5F2E8; direction: rtl; unicode-bidi: isolate; }
.verse-en { font-family: 'Amiri', serif; color: rgba(245,242,232,0.92); }
.verse-src { font-size: 10.5px; color: rgba(230,215,184,0.75); margin-top: 10px; }
.nudge-gold {
  font-family: 'Amiri', serif; font-style: italic;
  font-size: 15.5px; line-height: 1.42; color: #D4AE56;
  text-align: center; margin-top: 14px; padding: 0 6px;
}
.pause-actions { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.dhikr-pill {
  padding: 7px 15px; border-radius: 999px;
  border: 1px solid rgba(184,145,63,0.55);
  color: #E6D7B8; font-size: 12.5px;
}
.dhikr-pill.done {
  background: rgba(184,145,63,0.16);
  border-color: #C59B43;
}
.chip-row-dark { display: flex; justify-content: center; gap: 6px; margin-top: 2px; }
.chip-dark {
  padding: 4.5px 10px; border-radius: 999px;
  border: 1px solid rgba(184,145,63,0.42);
  color: rgba(230,215,184,0.75); font-size: 11.5px; font-weight: 500;
}
.chip-dark.active {
  background: rgba(230,215,184,0.18);
  border-color: #C59B43;
  color: #F5F2E8;
}

/* App Picker */
.meta-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.count-pill {
  background: #DDE5DC; color: #0E3B32; font-size: 11.5px; font-weight: 600;
  padding: 4px 9px; border-radius: 999px; white-space: nowrap;
}
.search-box {
  margin: 12px 0 8px;
  border: 1px solid #DCD5C4; border-radius: 999px;
  padding: 9px 14px; font-size: 13px; color: #7C8782;
}
.app-list { display: flex; flex-direction: column; }
.app-row {
  display: flex; align-items: center; padding: 9.5px 0;
  border-bottom: 1px solid rgba(220,213,196,0.75);
}
.avatar {
  width: 32px; height: 32px; border-radius: 50%;
  background: #DDE5DC; color: #0E3B32;
  display: flex; align-items: center; justify-content: center;
  font-size: 13.5px; font-weight: 600; margin-right: 12px;
}
.avatar.on { background: #0E3B32; color: #F5F2E8; }
.app-name { flex: 1; font-size: 14px; color: #0E3B32; }
.toggle {
  width: 40px; height: 24px; border-radius: 999px; background: #DCD5C4;
  padding: 2.5px; display: flex; align-items: center;
}
.toggle.on { background: #0E3B32; justify-content: flex-end; }
.knob { width: 19px; height: 19px; border-radius: 50%; background: #F5F2E8; }

/* Timing */
.rule { height: 1px; background: #DCD5C4; width: 100%; }
.radio-row { display: flex; align-items: center; gap: 12px; padding: 13px 0; }
.radio {
  width: 20px; height: 20px; border-radius: 50%;
  border: 1.5px solid #C9C1AF;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.radio.on { border-color: #0E3B32; }
.radio-dot { width: 9px; height: 9px; border-radius: 50%; background: #0E3B32; }
.row-title { font-size: 14.5px; font-weight: 500; color: #0E3B32; }
.row-sub { font-size: 11.8px; color: #5E6B66; margin-top: 2px; line-height: 1.38; }
.pills-wrap { display: flex; flex-wrap: nowrap; gap: 5px; }
.dur-pill {
  padding: 6px 8.5px; border-radius: 999px;
  border: 1px solid #D4CCBA; font-size: 11px; font-weight: 500; color: #0E3B32;
  white-space: nowrap;
}
.dur-pill.active { background: #0E3B32; border-color: #0E3B32; color: #F5F2E8; }

/* Dashboard */
.brand-row { display: flex; align-items: baseline; gap: 9px; margin-bottom: 6px; }
.dash-headline { font-family: 'Amiri', serif; font-size: 26px; line-height: 1.32; color: #0E3B32; }
.dash-row { display: flex; align-items: baseline; gap: 10px; padding: 13px 0; }
.dash-k { width: 54px; font-size: 11.5px; color: #5E6B66; flex-shrink: 0; }
.dash-v { flex: 1; font-size: 13.5px; color: #0E3B32; line-height: 1.35; }
.dash-a { font-size: 13px; font-weight: 500; color: #B8913F; }
.dash-nudge {
  font-family: 'Amiri', serif; font-style: italic;
  font-size: 17px; line-height: 1.48; color: #0E3B32;
  text-align: center; margin-top: 24px; padding: 0 8px;
}
.dash-foot { font-size: 11px; color: #5E6B66; text-align: center; margin-top: 12px; }
`;

function bgMotifSvg(width, height) {
  return `
  <svg class="bg-motif" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M ${width * 0.5} ${height * 0.12}
             C ${width * 0.52} ${height * 0.16} ${width * 0.62} ${height * 0.2} ${width * 0.72} ${height * 0.28}
             C ${width * 0.8} ${height * 0.35} ${width * 0.84} ${height * 0.44} ${width * 0.84} ${height * 0.56}
             L ${width * 0.84} ${height}
             M ${width * 0.5} ${height * 0.12}
             C ${width * 0.48} ${height * 0.16} ${width * 0.38} ${height * 0.2} ${width * 0.28} ${height * 0.28}
             C ${width * 0.2} ${height * 0.35} ${width * 0.16} ${height * 0.44} ${width * 0.16} ${height * 0.56}
             L ${width * 0.16} ${height}"
          stroke="rgba(200,160,74,0.12)" stroke-width="1.2"/>
  </svg>`;
}

function heroHtml() {
  const W = 1200;
  const H = 1000;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${BASE_CSS}
  .header { padding-top: 56px; max-width: 820px; }
  .slide-h1 { font-size: 56px; margin-bottom: 14px; }
  .slide-sub { font-size: 20px; }
  .fan-stage {
    position: relative;
    width: 100%; flex: 1;
    margin-top: 26px;
  }
  .fan-item {
    position: absolute;
    left: 50%;
    transform-origin: top center;
  }
  .fan-far-left   { top: 108px; transform: translateX(-50%) translateX(-445px) scale(0.76); z-index: 1; filter: brightness(0.72); }
  .fan-mid-left   { top: 54px;  transform: translateX(-50%) translateX(-250px) scale(0.86); z-index: 2; filter: brightness(0.88); }
  .fan-center     { top: 8px;   transform: translateX(-50%) scale(0.95); z-index: 4; }
  .fan-mid-right  { top: 54px;  transform: translateX(-50%) translateX(250px) scale(0.86); z-index: 2; filter: brightness(0.88); }
  .fan-far-right  { top: 108px; transform: translateX(-50%) translateX(445px) scale(0.76); z-index: 1; filter: brightness(0.72); }
  .bottom-fade {
    position: absolute; left: 0; right: 0; bottom: 0; height: 64px; z-index: 6; pointer-events: none;
    background: linear-gradient(180deg, rgba(6,10,9,0) 0%, rgba(5,8,7,0.42) 100%);
  }
  </style></head><body>
    <div class="canvas">
      ${bgMotifSvg(W, H)}
      <div class="header">
        <div class="badge-pill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M20.2 14.7A8.5 8.5 0 0 1 9.3 3.8a8.8 8.8 0 1 0 10.9 10.9Z" fill="#D4AE56"/>
          </svg>
          <span>BuildGood Hackathon · BarakahBreak</span>
        </div>
        <h1 class="slide-h1">Turn scrolling into barakah.</h1>
        <p class="slide-sub">A five-second Qur'an &amp; dhikr pause before distracting apps open.</p>
      </div>
      <div class="fan-stage">
        <div class="fan-item fan-far-left">${phoneFrame(screenWelcome())}</div>
        <div class="fan-item fan-mid-left">${phoneFrame(screenDashboard())}</div>
        <div class="fan-item fan-center">${phoneFrame(
          screenPauseComplete({
            arabic: 'وَٱلْعَصْرِ إِنَّ ٱلْإِنسَـٰنَ لَفِى خُسْرٍ إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّـٰلِحَـٰتِ',
            english:
              'By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and patience.',
            source: "Qur'an 103:1–3, tr. Saheeh International",
            nudge: "The first word revealed was “Read.” Not “Refresh.”",
            dhikr: 'Say SubhanAllah (2 of 3)',
            selectedMin: 5,
          }),
          { dark: true },
        )}</div>
        <div class="fan-item fan-mid-right">${phoneFrame(screenAppPicker())}</div>
        <div class="fan-item fan-far-right">${phoneFrame(screenTiming())}</div>
      </div>
      <div class="bottom-fade"></div>
    </div>
  </body></html>`;
}

function featureHtml({ title, subtitle, screenHtml, dark = false }) {
  const W = 1080;
  const H = 1350;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${BASE_CSS}
  .header { padding-top: 76px; max-width: 860px; padding-left: 48px; padding-right: 48px; }
  .slide-h1 { font-size: 54px; margin-bottom: 14px; }
  .slide-sub { font-size: 21px; }
  .stage {
    flex: 1; display: flex; align-items: center; justify-content: center;
    position: relative; z-index: 3; padding-bottom: 34px;
  }
  .stage .phone-shell {
    transform: scale(1.24);
  }
  .brand-corner {
    position: absolute; bottom: 32px; left: 50%; transform: translateX(-50%);
    z-index: 5; font-size: 13.5px; letter-spacing: 0.8px;
    color: rgba(230, 215, 184, 0.36); font-weight: 500;
  }
  </style></head><body>
    <div class="canvas">
      ${bgMotifSvg(W, H)}
      <div class="header">
        <h1 class="slide-h1">${title}</h1>
        <p class="slide-sub">${subtitle}</p>
      </div>
      <div class="stage">${phoneFrame(screenHtml, { dark })}</div>
      <div class="brand-corner">BARAKAHBREAK</div>
    </div>
  </body></html>`;
}

const SLIDES = [
  { file: '01-hero-showcase.png', width: 1200, height: 1000, html: heroHtml() },
  {
    file: '02-pause-before-scroll.png',
    width: 1080,
    height: 1350,
    html: featureHtml({
      title: 'Pause before the scroll',
      subtitle: 'Five seconds to breathe with a verified Qur’an verse or hadith.',
      screenHtml: screenPauseBreathing(),
      dark: true,
    }),
  },
  {
    file: '03-gentle-nudge.png',
    width: 1080,
    height: 1350,
    html: featureHtml({
      title: 'A pause, not a wall',
      subtitle: 'Close the app, or choose 1, 2, 5, 7, or 10 mindful minutes.',
      screenHtml: screenPauseComplete(),
      dark: true,
    }),
  },
  {
    file: '04-choose-your-apps.png',
    width: 1080,
    height: 1350,
    html: featureHtml({
      title: 'Choose what pulls you in',
      subtitle: 'Pick up to 10 distracting apps—change them any time.',
      screenHtml: screenAppPicker(),
      dark: false,
    }),
  },
  {
    file: '05-your-pace.png',
    width: 1080,
    height: 1350,
    html: featureHtml({
      title: 'Your pace, your rules',
      subtitle: 'Pause on open or after 1–10 minutes of continuous use.',
      screenHtml: screenTiming(),
      dark: false,
    }),
  },
  {
    file: '06-reclaim-your-day.png',
    width: 1080,
    height: 1350,
    html: featureHtml({
      title: 'Reclaim your day, privately',
      subtitle: 'Works completely offline. Your app use never leaves your phone.',
      screenHtml: screenDashboard(),
      dark: false,
    }),
  },
];

for (const slide of SLIDES) {
  const htmlPath = resolve(TMP_DIR, slide.file.replace('.png', '.html'));
  const outPath = resolve(OUT_DIR, slide.file);
  const profileDir = resolve(TMP_DIR, 'chrome-profile');
  writeFileSync(htmlPath, slide.html, 'utf8');
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-crash-reporter',
      '--disable-dev-shm-usage',
      `--user-data-dir=${profileDir}`,
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      `--window-size=${slide.width},${slide.height}`,
      '--force-device-scale-factor=2',
      '--virtual-time-budget=2000',
      `--screenshot=${outPath}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: 'pipe' },
  );
  console.log(`Rendered ${slide.file} (${slide.width * 2}x${slide.height * 2})`);
}

rmSync(TMP_DIR, { recursive: true, force: true });
console.log('Done! All 6 BarakahBreak mockups saved to mockups/.');
