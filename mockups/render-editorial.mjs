import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const OUT_DIR = resolve(ROOT, 'mockups', 'editorial');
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
  font-family: 'Amiri';
  src: url('${fontUrl('amiri/700Bold_Italic/Amiri_700Bold_Italic.ttf')}') format('truetype');
  font-weight: 700; font-style: italic;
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

// Subtle tactile print paper grain SVG overlay (anti-AI-slop materiality)
const GRAIN_OVERLAY = `
<svg class="grain" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <filter id="paperGrain">
    <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  <rect width="100%" height="100%" filter="url(#paperGrain)" opacity="0.038"/>
</svg>`;

function topMetaBar(indexLabel, rightLabel, dark = false) {
  const cls = dark ? 'meta-bar dark' : 'meta-bar light';
  return `
  <div class="${cls}">
    <div class="meta-left">
      <span class="meta-dot"></span>
      <span class="meta-brand">BARAKAHBREAK</span>
      <span class="meta-sep">·</span>
      <span class="meta-ar">بَرَكَة</span>
    </div>
    <div class="meta-right">
      <span>${rightLabel}</span>
      <span class="meta-idx">${indexLabel}</span>
    </div>
  </div>`;
}

function statusBar(dark = false) {
  const fg = dark ? '#F5F2E8' : '#0E3B32';
  return `
  <div class="status-bar" style="color:${fg}">
    <span class="sb-time">9:41</span>
    <div class="dynamic-island"></div>
    <div class="sb-icons">
      <svg width="17" height="12" viewBox="0 0 16 11" fill="none">
        <rect x="0" y="7" width="2.6" height="4" rx="0.8" fill="${fg}"/>
        <rect x="4" y="5" width="2.6" height="6" rx="0.8" fill="${fg}"/>
        <rect x="8" y="2.6" width="2.6" height="8.4" rx="0.8" fill="${fg}"/>
        <rect x="12" y="0" width="2.6" height="11" rx="0.8" fill="${fg}"/>
      </svg>
      <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
        <path d="M8 9.6a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z" fill="${fg}"/>
        <path d="M4.6 7.5a4.9 4.9 0 0 1 6.8 0" stroke="${fg}" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M1.8 4.8a8.9 8.9 0 0 1 12.4 0" stroke="${fg}" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
        <rect x="0.7" y="0.7" width="20.6" height="10.6" rx="2.8" stroke="${fg}" stroke-opacity="0.45" stroke-width="1.2"/>
        <rect x="2.4" y="2.4" width="17.2" height="7.2" rx="1.4" fill="${fg}"/>
        <path d="M23 4.2v3.6a1.4 1.4 0 0 0 0-3.6Z" fill="${fg}" fill-opacity="0.5"/>
      </svg>
    </div>
  </div>`;
}

function phoneFrame(innerHtml, { dark = false, width = 440, height = 890, surfaceLight = true } = {}) {
  const bg = dark ? '#0E3B32' : '#F5F2E8';
  const homeBar = dark ? 'rgba(245,242,232,0.42)' : 'rgba(14,59,50,0.24)';
  const shellCls = surfaceLight ? 'phone-shell on-light' : 'phone-shell on-dark';
  return `
  <div class="${shellCls}" style="width:${width}px;height:${height}px;">
    <div class="phone-screen" style="background:${bg}">
      ${statusBar(dark)}
      <div class="screen-body">${innerHtml}</div>
      <div class="home-indicator" style="background:${homeBar}"></div>
    </div>
  </div>`;
}

// --- High-legibility In-App Screens (larger type scales so every screen reads cleanly in feed) ---

function screenPauseHero({ compact = false } = {}) {
  const archW = compact ? 324 : 338;
  const archH = compact ? 404 : 458;
  const archPad = compact ? '78px 32px 22px' : '94px 34px 28px';
  const arSize = compact ? 23 : 25;
  const enSize = compact ? 16 : 17.5;
  return `
  <div class="scr-pause">
    <div class="pause-center">
      <div class="arch-box" style="width:${archW}px;height:${archH}px;">
        <svg class="arch-svg" viewBox="-1 -1 102 142" preserveAspectRatio="none">
          <defs>
            <clipPath id="archClipH"><path d="${ARCH_PATH}"/></clipPath>
            <linearGradient id="dawnGradH" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="rgba(230,215,184,0.22)"/>
              <stop offset="100%" stop-color="rgba(230,215,184,0.10)"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="100" height="140" fill="url(#dawnGradH)" clip-path="url(#archClipH)"/>
          <path d="${ARCH_PATH}" fill="none" stroke="#C8A04A" stroke-width="0.95"/>
        </svg>
        <div class="arch-inner" style="padding:${archPad};">
          <div class="verse-ar" style="font-size:${arSize}px;line-height:1.9;">وَٱلْعَصْرِ إِنَّ ٱلْإِنسَـٰنَ لَفِى خُسْرٍ إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّـٰلِحَـٰتِ</div>
          <div class="verse-en" style="font-size:${enSize}px;line-height:1.45;margin-top:12px;">By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds…</div>
          <div class="verse-src" style="font-size:12px;margin-top:12px;">Qur'an 103:1–3 · Saheeh International</div>
        </div>
      </div>
      <div class="nudge-gold" style="font-size:${compact ? 17.5 : 19.5}px;margin-top:${compact ? 14 : 18}px;">“The first word revealed was ‘Read.’ Not ‘Refresh.’”</div>
    </div>
    <div class="pause-actions" style="gap:12px;">
      <div class="dhikr-pill done" style="font-size:14.5px;padding:8px 18px;">SubhanAllah · 3 of 3</div>
      <div style="width:100%;">
        <div class="btn-sand" style="font-size:17px;padding:17px 20px;">Close the app</div>
        <div class="btn-ghost-sand" style="font-size:15.5px;padding:13px 0 8px;">Continue for 5 minutes</div>
        <div class="chip-row-dark" style="gap:8px;">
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

function screenPauseBreathing() {
  return `
  <div class="scr-pause">
    <div class="pause-center">
      <div class="arch-box" style="width:368px;height:500px;">
        <svg class="arch-svg" viewBox="-1 -1 102 142" preserveAspectRatio="none">
          <defs>
            <clipPath id="archClipB"><path d="${ARCH_PATH}"/></clipPath>
            <linearGradient id="dawnGradB" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="rgba(230,215,184,0.24)"/>
              <stop offset="100%" stop-color="rgba(230,215,184,0.08)"/>
            </linearGradient>
          </defs>
          <rect x="0" y="64" width="100" height="76" fill="url(#dawnGradB)" clip-path="url(#archClipB)"/>
          <line x1="4" y1="64" x2="96" y2="64" stroke="rgba(230,215,184,0.36)" stroke-width="0.6" clip-path="url(#archClipB)"/>
          <path d="${ARCH_PATH}" fill="none" stroke="#C8A04A" stroke-width="0.95"/>
        </svg>
        <div class="arch-inner" style="padding:100px 36px 30px;">
          <div class="verse-ar" style="font-size:27px;line-height:1.95;">وَٱلْعَصْرِ إِنَّ ٱلْإِنسَـٰنَ لَفِى خُسْرٍ إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّـٰلِحَـٰتِ</div>
          <div class="verse-en" style="font-size:19px;line-height:1.48;margin-top:16px;">By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds…</div>
          <div class="verse-src" style="font-size:13.5px;margin-top:16px;">Qur'an 103:1–3 · Saheeh International</div>
        </div>
      </div>
      <div style="font-size:18px;color:#E6D7B8;margin-top:22px;letter-spacing:0.4px;font-weight:500;">Breathe in…</div>
    </div>
    <div class="pause-actions" style="gap:14px;">
      <div class="dhikr-pill" style="font-size:15.5px;padding:9px 20px;">Say SubhanAllah (1 of 3)</div>
      <div style="opacity:0.35;width:100%;">
        <div class="btn-sand" style="font-size:17.5px;padding:18px 20px;">Close the app</div>
      </div>
    </div>
  </div>`;
}

function screenPauseUnlocked() {
  return `
  <div class="scr-pause">
    <div class="pause-center">
      <div class="arch-box" style="width:350px;height:466px;">
        <svg class="arch-svg" viewBox="-1 -1 102 142" preserveAspectRatio="none">
          <defs>
            <clipPath id="archClipU"><path d="${ARCH_PATH}"/></clipPath>
            <linearGradient id="dawnGradU" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="rgba(230,215,184,0.22)"/>
              <stop offset="100%" stop-color="rgba(230,215,184,0.12)"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="100" height="140" fill="url(#dawnGradU)" clip-path="url(#archClipU)"/>
          <path d="${ARCH_PATH}" fill="none" stroke="#C8A04A" stroke-width="0.95"/>
        </svg>
        <div class="arch-inner" style="padding:96px 40px 26px;">
          <div class="verse-ar" style="font-size:21.5px;line-height:1.92;">ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ</div>
          <div class="verse-en" style="font-size:17px;line-height:1.48;margin-top:14px;">Those who have believed and whose hearts are assured by the remembrance of Allāh. Unquestionably, by the remembrance of Allāh hearts are assured.</div>
          <div class="verse-src" style="font-size:13px;margin-top:14px;">Qur'an 13:28 · Saheeh International</div>
        </div>
      </div>
      <div class="nudge-gold" style="font-size:19.5px;margin-top:18px;">“Hearts find rest in the remembrance of Allah. Not on the For You page.”</div>
    </div>
    <div class="pause-actions" style="gap:12px;">
      <div class="dhikr-pill done" style="font-size:15px;padding:8px 18px;">SubhanAllah, 3 of 3</div>
      <div style="width:100%;">
        <div class="btn-sand" style="font-size:17.5px;padding:17px 20px;">Close the app</div>
        <div class="btn-ghost-sand" style="font-size:15.5px;padding:13px 0 8px;">Continue for 2 minutes</div>
      </div>
    </div>
  </div>`;
}

function screenAppPickerBig() {
  const apps = [
    { name: 'Instagram', letter: 'I', on: true },
    { name: 'TikTok', letter: 'T', on: true },
    { name: 'X', letter: 'X', on: true },
    { name: 'YouTube', letter: 'Y', on: true },
    { name: 'Snapchat', letter: 'S', on: false },
    { name: 'Reddit', letter: 'R', on: false },
  ];
  return `
  <div class="scr-pad" style="padding:18px 28px 18px;">
    <div class="step-label" style="font-size:14px;">Step 2 of 3</div>
    <div class="scr-title" style="font-size:28px;margin-bottom:10px;">Which apps pull you in?</div>
    <div class="meta-row" style="margin-bottom:4px;">
      <span class="scr-muted" style="font-size:15.5px;">Choose up to 10 apps.</span>
      <span class="count-pill" style="font-size:14px;padding:5px 12px;">4 / 10</span>
    </div>
    <div class="search-box" style="font-size:16px;padding:13px 18px;margin:16px 0 10px;">Search apps…</div>
    <div class="app-list">
      ${apps
        .map(
          (a) => `
      <div class="app-row" style="padding:13.5px 0;">
        <div class="avatar ${a.on ? 'on' : ''}" style="width:42px;height:42px;font-size:17px;margin-right:16px;">${a.letter}</div>
        <div class="app-name" style="font-size:18px;font-weight:500;">${a.name}</div>
        <div class="toggle ${a.on ? 'on' : ''}" style="width:52px;height:30px;padding:3px;"><div class="knob" style="width:24px;height:24px;"></div></div>
      </div>`,
        )
        .join('')}
    </div>
    <div style="flex:1"></div>
    <div class="btn-ink" style="font-size:17px;padding:17px 20px;">Save 4 apps</div>
  </div>`;
}

function screenTimingBig() {
  const pillSet = (active) =>
    [1, 2, 5, 7, 10]
      .map((m) => `<span class="dur-pill-lg ${m === active ? 'active' : ''}">${m}m</span>`)
      .join('');
  return `
  <div class="scr-pad" style="padding:18px 28px 18px;">
    <div class="step-label" style="font-size:14px;">Step 3 of 3</div>
    <div class="scr-title" style="font-size:27px;margin-bottom:10px;">When should BarakahBreak pause you?</div>
    <div class="scr-muted" style="font-size:15px;margin-bottom:18px;">Pick when the reminder appears and your default continue time.</div>
    <div class="rule"></div>
    <div class="radio-row" style="padding:17px 0;gap:14px;">
      <div class="radio" style="width:24px;height:24px;"></div>
      <div>
        <div class="row-title" style="font-size:18px;">When I open the app</div>
        <div class="row-sub" style="font-size:14.5px;">A pause every time, right away</div>
      </div>
    </div>
    <div class="rule"></div>
    <div class="radio-row" style="padding:17px 0 12px;gap:14px;">
      <div class="radio on" style="width:24px;height:24px;"><div class="radio-dot" style="width:11px;height:11px;"></div></div>
      <div>
        <div class="row-title" style="font-size:18px;">After continuous use</div>
        <div class="row-sub" style="font-size:14.5px;">Pause after 5 minutes in the app</div>
      </div>
    </div>
    <div class="pills-wrap-lg" style="padding-left:38px;margin-bottom:20px;">${pillSet(5)}</div>
    <div class="rule"></div>
    <div style="margin-top:22px;">
      <div class="row-title" style="font-size:18px;margin-bottom:5px;">Default “Continue anyway” time</div>
      <div class="row-sub" style="font-size:14.5px;margin-bottom:14px;">Also changeable right on the pause screen.</div>
      <div class="pills-wrap-lg">${pillSet(2)}</div>
    </div>
    <div style="flex:1"></div>
    <div class="btn-ink" style="font-size:17px;padding:17px 20px;">Start my pauses</div>
  </div>`;
}

function screenDashboardBig() {
  return `
  <div class="scr-pad" style="padding:18px 28px 18px;">
    <div class="brand-row" style="gap:11px;margin-bottom:8px;">
      <span class="arabic-wordmark" style="font-size:34px;color:#B8913F;line-height:1.35;">بَرَكَة</span>
      <span style="font-size:15.5px;font-weight:500;color:#5E6B66;letter-spacing:0.4px;">BarakahBreak</span>
    </div>
    <div class="dash-headline" style="font-size:33px;line-height:1.28;">18 pauses so far, and 14 times you put the phone down.</div>
    <div class="scr-muted" style="font-size:15.5px;margin-top:12px;line-height:1.5;">
      That's about 140 minutes given back to your day. And 42 × SubhanAllah along the way.
    </div>
    <div style="margin-top:26px;">
      <div class="rule"></div>
      <div class="dash-row" style="padding:17px 0;">
        <span class="dash-k" style="width:72px;font-size:14px;">Pausing</span>
        <span class="dash-v" style="font-size:16.5px;">Instagram, TikTok, X, YouTube</span>
        <span class="dash-a" style="font-size:15.5px;">Change</span>
      </div>
      <div class="rule"></div>
      <div class="dash-row" style="padding:17px 0;">
        <span class="dash-k" style="width:72px;font-size:14px;">Timing</span>
        <span class="dash-v" style="font-size:16.5px;">After 5 min · Continue 2m</span>
        <span class="dash-a" style="font-size:15.5px;">Change</span>
      </div>
      <div class="rule"></div>
      <div class="dash-row" style="padding:17px 0;">
        <span class="dash-k" style="width:72px;font-size:14px;">Shield</span>
        <span class="dash-v" style="font-size:16.5px;">On · Offline</span>
        <span class="dash-a" style="font-size:15.5px;">Manage</span>
      </div>
      <div class="rule"></div>
    </div>
    <div class="dash-nudge" style="font-size:20px;margin-top:26px;">“The first word revealed was ‘Read.’ Not ‘Refresh.’”</div>
    <div style="font-size:13.5px;color:#5E6B66;text-align:center;margin-top:14px;line-height:1.45;">
      32 reflections stored on this phone.<br>Your app use never leaves it.
    </div>
    <div style="flex:1"></div>
    <div class="btn-ink" style="font-size:17px;padding:17px 20px;">Preview a pause</div>
  </div>`;
}

const BASE_CSS = `
${FONT_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
html, body {
  width: 100%; height: 100%; overflow: hidden;
  font-family: 'Readex Pro', system-ui, sans-serif;
}

.canvas {
  position: relative;
  width: 100%; height: 100%;
  overflow: hidden;
  display: flex; flex-direction: column;
}
.canvas.paper { background: #F4EFE3; color: #0D352C; }
.canvas.linen { background: #EAE1CE; color: #0D352C; }
.canvas.emerald {
  background: linear-gradient(175deg, #0E3B32 0%, #092922 65%, #07201A 100%);
  color: #F5F2E8;
}

.grain {
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: 20; mix-blend-mode: multiply;
}
.canvas.emerald .grain { mix-blend-mode: screen; opacity: 0.7; }

/* Swiss Top Metadata Bar */
.meta-bar {
  position: relative; z-index: 6;
  display: flex; align-items: center; justify-content: space-between;
  padding: 36px 56px 20px;
  border-bottom: 1px solid rgba(13, 53, 44, 0.14);
}
.meta-bar.dark { border-bottom-color: rgba(230, 215, 184, 0.16); }

.meta-left { display: flex; align-items: center; gap: 10px; }
.meta-dot { width: 8px; height: 8px; border-radius: 50%; background: #B8913F; }
.meta-brand {
  font-size: 13.5px; font-weight: 600; letter-spacing: 0.14em;
  color: #0D352C;
}
.meta-bar.dark .meta-brand { color: #F5F2E8; }
.meta-sep { opacity: 0.35; font-size: 14px; }
.meta-ar { font-family: 'Amiri', serif; font-size: 20px; color: #B8913F; line-height: 1; direction: rtl; }

.meta-right {
  display: flex; align-items: center; gap: 18px;
  font-size: 13px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase;
  color: rgba(13, 53, 44, 0.56);
}
.meta-bar.dark .meta-right { color: rgba(230, 215, 184, 0.62); }
.meta-idx {
  padding: 4px 10px; border-radius: 999px;
  border: 1px solid rgba(13, 53, 44, 0.18);
  color: #0D352C; font-weight: 600;
}
.meta-bar.dark .meta-idx { border-color: rgba(230, 215, 184, 0.28); color: #E6D7B8; }

/* Editorial Typography */
.ed-h1 {
  font-weight: 600;
  letter-spacing: -0.035em;
  line-height: 1.06;
}
.ed-h1 em {
  font-family: 'Amiri', serif;
  font-style: italic;
  font-weight: 400;
  letter-spacing: -0.01em;
  font-size: 1.12em;
}
.canvas.paper .ed-h1 em, .canvas.linen .ed-h1 em { color: #9C782D; }
.canvas.emerald .ed-h1 em { color: #D8B460; }

.ed-sub {
  font-weight: 400;
  line-height: 1.45;
  color: #465B54;
}
.canvas.emerald .ed-sub { color: rgba(230, 215, 184, 0.78); }

/* Flagship Phone Frame */
.phone-shell {
  border-radius: 58px;
  padding: 13px;
  background: linear-gradient(155deg, #252B29 0%, #121615 48%, #1C2220 100%);
  position: relative;
  flex-shrink: 0;
}
.phone-shell.on-light {
  box-shadow:
    0 0 0 1px rgba(13, 53, 44, 0.16),
    inset 0 0 0 1px rgba(255, 255, 255, 0.08),
    0 34px 70px rgba(13, 40, 32, 0.24),
    0 12px 26px rgba(13, 40, 32, 0.14);
}
.phone-shell.on-dark {
  box-shadow:
    0 0 0 1px rgba(230, 215, 184, 0.18),
    inset 0 0 0 1px rgba(255, 255, 255, 0.07),
    0 42px 90px rgba(0, 0, 0, 0.62),
    0 14px 32px rgba(0, 0, 0, 0.42);
}

.phone-screen {
  width: 100%; height: 100%;
  border-radius: 46px;
  overflow: hidden;
  display: flex; flex-direction: column;
  position: relative;
}

.status-bar {
  height: 54px;
  padding: 16px 30px 0;
  display: flex; align-items: center; justify-content: space-between;
  position: relative; flex-shrink: 0;
}
.sb-time { font-size: 16px; font-weight: 600; letter-spacing: 0.2px; }
.dynamic-island {
  position: absolute; left: 50%; top: 13px; transform: translateX(-50%);
  width: 122px; height: 32px; border-radius: 999px; background: #070908;
}
.sb-icons { display: flex; align-items: center; gap: 7px; }
.screen-body { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.home-indicator {
  width: 138px; height: 5px; border-radius: 999px;
  margin: 0 auto 10px; flex-shrink: 0;
}

/* In-App UI Styles */
.scr-pad { flex: 1; display: flex; flex-direction: column; }
.step-label { color: #5E6B66; margin-bottom: 6px; font-weight: 500; }
.scr-title { font-weight: 600; color: #0E3B32; letter-spacing: -0.03em; line-height: 1.2; }
.scr-muted { color: #5E6B66; line-height: 1.45; }
.btn-ink {
  background: #0E3B32; color: #F5F2E8;
  border-radius: 999px; text-align: center; font-weight: 500;
}
.btn-sand {
  background: #E6D7B8; color: #0E3B32;
  border-radius: 999px; text-align: center; font-weight: 600;
}
.btn-ghost-sand { color: #E6D7B8; text-align: center; }
.arabic-wordmark { font-family: 'Amiri', serif; direction: rtl; }

.scr-pause { flex: 1; display: flex; flex-direction: column; padding: 10px 26px 16px; }
.pause-center { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.arch-box { position: relative; }
.arch-svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.arch-inner {
  position: relative; z-index: 2; width: 100%; height: 100%;
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
}
.verse-ar { font-family: 'Amiri', serif; color: #F5F2E8; direction: rtl; unicode-bidi: isolate; }
.verse-en { font-family: 'Amiri', serif; color: rgba(245,242,232,0.92); }
.verse-src { color: rgba(230,215,184,0.75); }
.nudge-gold {
  font-family: 'Amiri', serif; font-style: italic;
  line-height: 1.38; color: #D8B460; text-align: center; padding: 0 10px;
}
.pause-actions { display: flex; flex-direction: column; align-items: center; }
.dhikr-pill {
  border-radius: 999px; border: 1px solid rgba(200,160,74,0.55);
  color: #E6D7B8;
}
.dhikr-pill.done { background: rgba(200,160,74,0.18); border-color: #C8A04A; }
.chip-row-dark { display: flex; justify-content: center; }
.chip-dark {
  padding: 5.5px 12px; border-radius: 999px;
  border: 1px solid rgba(200,160,74,0.42);
  color: rgba(230,215,184,0.78); font-size: 13px; font-weight: 500;
}
.chip-dark.active { background: rgba(230,215,184,0.2); border-color: #C8A04A; color: #F5F2E8; }

.meta-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.count-pill { background: #DDE5DC; color: #0E3B32; font-weight: 600; border-radius: 999px; white-space: nowrap; }
.search-box { border: 1px solid #D5CCB8; border-radius: 999px; color: #74817C; background: rgba(255,255,255,0.4); }
.app-list { display: flex; flex-direction: column; }
.app-row { display: flex; align-items: center; border-bottom: 1px solid rgba(213,204,184,0.8); }
.avatar {
  border-radius: 50%; background: #DDE5DC; color: #0E3B32;
  display: flex; align-items: center; justify-content: center; font-weight: 600;
}
.avatar.on { background: #0E3B32; color: #F5F2E8; }
.app-name { flex: 1; color: #0E3B32; }
.toggle { border-radius: 999px; background: #D8CFBC; display: flex; align-items: center; }
.toggle.on { background: #0E3B32; justify-content: flex-end; }
.knob { border-radius: 50%; background: #F5F2E8; }

.rule { height: 1px; background: #D8CFBC; width: 100%; }
.radio-row { display: flex; align-items: center; }
.radio {
  border-radius: 50%; border: 2px solid #C5BCA8;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.radio.on { border-color: #0E3B32; }
.radio-dot { border-radius: 50%; background: #0E3B32; }
.row-title { font-weight: 500; color: #0E3B32; }
.row-sub { color: #5E6B66; margin-top: 3px; line-height: 1.38; }

.pills-wrap-lg { display: flex; gap: 8px; flex-wrap: nowrap; }
.dur-pill-lg {
  padding: 8px 15px; border-radius: 999px;
  border: 1.5px solid #CFC6B2; font-size: 14.5px; font-weight: 600; color: #0E3B32;
  white-space: nowrap;
}
.dur-pill-lg.active { background: #0E3B32; border-color: #0E3B32; color: #F5F2E8; }

.brand-row { display: flex; align-items: baseline; }
.dash-headline { font-family: 'Amiri', serif; color: #0E3B32; }
.dash-row { display: flex; align-items: baseline; gap: 12px; }
.dash-k { color: #5E6B66; flex-shrink: 0; }
.dash-v { flex: 1; color: #0E3B32; line-height: 1.35; font-weight: 500; }
.dash-a { font-weight: 600; color: #B8913F; }
.dash-nudge { font-family: 'Amiri', serif; font-style: italic; line-height: 1.45; color: #0E3B32; text-align: center; }
`;

// --- 00. Dedicated 16:9 X Launch Post Hero (1200x675) ---
function xBannerHtml() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${BASE_CSS}
  .meta-bar { padding: 26px 48px 16px; }
  .split {
    flex: 1; display: flex; align-items: stretch;
    padding: 0 48px; gap: 40px; position: relative; z-index: 4;
  }
  .col-left {
    width: 52%; display: flex; flex-direction: column; justify-content: center;
    padding-bottom: 24px;
  }
  .ed-h1 { font-size: 62px; margin-bottom: 18px; }
  .ed-sub { font-size: 20px; max-width: 500px; margin-bottom: 30px; }
  .proof-list { border-top: 1px solid rgba(13, 53, 44, 0.16); max-width: 480px; }
  .proof-item {
    display: flex; align-items: baseline; gap: 14px;
    padding: 13px 0; border-bottom: 1px solid rgba(13, 53, 44, 0.14);
    font-size: 16px; color: #0D352C;
  }
  .proof-num { font-size: 12px; font-weight: 600; letter-spacing: 0.1em; color: #9C782D; width: 22px; }
  .proof-item strong { font-weight: 600; }

  .col-right {
    width: 48%; position: relative;
    display: flex; justify-content: flex-end; padding-right: 6px;
  }
  .phone-crop { position: absolute; top: 20px; right: 0; }
  .floating-stat {
    position: absolute; left: -12px; bottom: 26px; z-index: 8;
    background: #FAF7F0;
    border: 1px solid rgba(13, 53, 44, 0.16);
    border-radius: 18px;
    padding: 15px 20px;
    box-shadow: 0 18px 40px rgba(13, 40, 32, 0.18);
  }
  .fs-kicker { font-size: 11px; font-weight: 600; letter-spacing: 0.12em; color: #9C782D; text-transform: uppercase; }
  .fs-num { font-family: 'Amiri', serif; font-size: 36px; line-height: 1.05; color: #0D352C; margin-top: 2px; }
  .fs-sub { font-size: 13px; color: #465B54; margin-top: 2px; }
  </style></head><body>
    <div class="canvas paper">
      ${GRAIN_OVERLAY}
      ${topMetaBar('ANDROID & iOS', 'BUILDGOOD HACKATHON', false)}
      <div class="split">
        <div class="col-left">
          <h1 class="ed-h1">Stop <em>autopilot</em><br>scrolling.</h1>
          <p class="ed-sub">A five-second Qur’an &amp; dhikr pause before distracting apps open.</p>
          <div class="proof-list">
            <div class="proof-item"><span class="proof-num">01</span><span><strong>Verified Qur’an &amp; hadith</strong> — instant &amp; offline</span></div>
            <div class="proof-item"><span class="proof-num">02</span><span><strong>1, 2, 5, 7, or 10 min</strong> mindful snooze options</span></div>
            <div class="proof-item"><span class="proof-num">03</span><span><strong>100% on-device</strong> — zero tracking or accounts</span></div>
          </div>
        </div>
        <div class="col-right">
          <div class="phone-crop">
            ${phoneFrame(screenPauseHero({ compact: true }), { dark: true, width: 416, height: 830, surfaceLight: true })}
          </div>
          <div class="floating-stat">
            <div class="fs-kicker">Today's Barakah</div>
            <div class="fs-num">+140 min</div>
            <div class="fs-sub">14 doomscrolls avoided</div>
          </div>
        </div>
      </div>
    </div>
  </body></html>`;
}

// --- 01. 4:5 Cover Hero Slide (1080x1350) ---
function slide01Cover() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${BASE_CSS}
  .hero-copy { padding: 48px 56px 0; position: relative; z-index: 4; }
  .ed-h1 { font-size: 76px; margin-bottom: 18px; }
  .ed-sub { font-size: 23px; max-width: 780px; }
  .tag-row { display: flex; gap: 10px; margin-top: 26px; }
  .tag-chip {
    padding: 8px 16px; border-radius: 999px;
    border: 1px solid rgba(13, 53, 44, 0.2);
    background: rgba(255, 255, 255, 0.45);
    font-size: 14.5px; font-weight: 500; color: #0D352C;
  }
  .stage {
    flex: 1; position: relative; margin-top: 38px;
    display: flex; justify-content: center;
  }
  .phone-wrap { position: absolute; top: 0; }
  .right-stack {
    position: absolute; right: 56px; top: 24px; z-index: 8;
    width: 394px; display: flex; flex-direction: column; gap: 22px;
  }
  .floating-badge {
    background: #FAF7F0; border: 1px solid rgba(13, 53, 44, 0.16);
    border-radius: 22px; padding: 22px 24px;
    box-shadow: 0 22px 44px rgba(13, 40, 32, 0.14);
  }
  .fb-k { font-size: 11.5px; font-weight: 600; letter-spacing: 0.13em; color: #9C782D; text-transform: uppercase; }
  .fb-v { font-family: 'Amiri', serif; font-size: 46px; line-height: 1.05; color: #0D352C; margin-top: 6px; }
  .fb-s { font-size: 15px; color: #465B54; margin-top: 6px; line-height: 1.4; }
  .step-card {
    background: rgba(250, 247, 240, 0.72); border: 1px solid rgba(13, 53, 44, 0.14);
    border-radius: 22px; padding: 22px 24px;
  }
  .sc-row {
    display: flex; align-items: baseline; gap: 12px;
    padding: 11px 0; border-bottom: 1px solid rgba(13, 53, 44, 0.11);
    font-size: 15.5px; color: #0D352C;
  }
  .sc-row:last-child { border-bottom: none; padding-bottom: 0; }
  .sc-n { font-size: 12px; font-weight: 600; color: #9C782D; letter-spacing: 0.08em; }
  .shield-pill {
    display: inline-flex; align-items: center; gap: 8px;
    margin-top: 4px; padding: 10px 16px; border-radius: 999px;
    background: #0D352C; color: #F5F2E8; font-size: 14px; font-weight: 500;
    align-self: flex-start;
  }
  .shield-dot { width: 8px; height: 8px; border-radius: 50%; background: #D8B460; }
  </style></head><body>
    <div class="canvas paper">
      ${GRAIN_OVERLAY}
      ${topMetaBar('01 / 06', 'MINDFUL SCREEN SHIELD', false)}
      <div class="hero-copy">
        <h1 class="ed-h1">Turn scrolling<br>into <em>barakah.</em></h1>
        <p class="ed-sub">A five-second Qur’an &amp; dhikr pause before distracting apps open.</p>
        <div class="tag-row">
          <span class="tag-chip">100% On-Device</span>
          <span class="tag-chip">Works Offline</span>
          <span class="tag-chip">1–10 Min Snooze</span>
        </div>
      </div>
      <div class="stage">
        <div class="phone-wrap" style="left:56px;">
          ${phoneFrame(screenPauseHero(), { dark: true, width: 472, height: 960, surfaceLight: true })}
        </div>
        <div class="right-stack">
          <div class="floating-badge">
            <div class="fb-k">Reclaimed Today</div>
            <div class="fb-v">+140 min</div>
            <div class="fb-s">14 doomscrolls avoided &amp; 42× SubhanAllah</div>
          </div>
          <div class="step-card">
            <div class="fb-k" style="margin-bottom:8px;">How it works</div>
            <div class="sc-row"><span class="sc-n">01</span><span>Tap Instagram, TikTok, or X</span></div>
            <div class="sc-row"><span class="sc-n">02</span><span>Breathe 5s with a Qur’an verse</span></div>
            <div class="sc-row"><span class="sc-n">03</span><span>Close the app—or pick 1–10 min</span></div>
          </div>
          <div class="shield-pill"><span class="shield-dot"></span><span>Zero tracking · No account needed</span></div>
        </div>
      </div>
    </div>
  </body></html>`;
}

// --- 02. 4:5 The 5-Second Breath (Deep Emerald Poster) ---
function slide02Breath() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${BASE_CSS}
  .copy { padding: 48px 56px 0; position: relative; z-index: 4; }
  .ed-h1 { font-size: 72px; margin-bottom: 24px; }
  .flow-strip {
    display: flex; align-items: center; gap: 14px;
    padding: 16px 0;
    border-top: 1px solid rgba(230, 215, 184, 0.16);
    border-bottom: 1px solid rgba(230, 215, 184, 0.16);
  }
  .flow-step { display: flex; align-items: center; gap: 10px; font-size: 16px; color: #F5F2E8; font-weight: 500; }
  .flow-num {
    width: 26px; height: 26px; border-radius: 50%;
    border: 1px solid #C8A04A; color: #D8B460;
    display: flex; align-items: center; justify-content: center;
    font-size: 12.5px; font-weight: 600;
  }
  .flow-arr { color: rgba(230, 215, 184, 0.4); font-size: 18px; }
  .stage {
    flex: 1; position: relative; margin-top: 40px;
    display: flex; justify-content: center;
  }
  .phone-wrap { position: absolute; top: 0; }
  </style></head><body>
    <div class="canvas emerald">
      ${GRAIN_OVERLAY}
      ${topMetaBar('02 / 06', 'THE WAQFAH MOMENT', true)}
      <div class="copy">
        <h1 class="ed-h1">Five seconds to <em>breathe.</em></h1>
        <div class="flow-strip">
          <div class="flow-step"><span class="flow-num">1</span><span>Open an app</span></div>
          <span class="flow-arr">→</span>
          <div class="flow-step"><span class="flow-num">2</span><span>Read &amp; breathe (5s)</span></div>
          <span class="flow-arr">→</span>
          <div class="flow-step"><span class="flow-num">3</span><span>Close or continue</span></div>
        </div>
      </div>
      <div class="stage">
        <div class="phone-wrap">
          ${phoneFrame(screenPauseBreathing(), { dark: true, width: 510, height: 1040, surfaceLight: false })}
        </div>
      </div>
    </div>
  </body></html>`;
}

// --- 03. 4:5 A Pause, Not a Wall + Zoomed 1-10m Snooze Callout ---
function slide03Control() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${BASE_CSS}
  .copy { padding: 48px 56px 0; position: relative; z-index: 4; }
  .ed-h1 { font-size: 72px; margin-bottom: 14px; }
  .ed-sub { font-size: 22px; max-width: 780px; }
  .stage { flex: 1; position: relative; margin-top: 34px; }
  .phone-wrap { position: absolute; left: 56px; top: 0; }

  .notes-block {
    position: absolute; right: 56px; top: 44px; width: 440px;
    border-top: 1px solid rgba(13, 53, 44, 0.16);
  }
  .note-row {
    padding: 18px 0; border-bottom: 1px solid rgba(13, 53, 44, 0.14);
  }
  .note-k { font-size: 11.5px; font-weight: 600; letter-spacing: 0.12em; color: #9C782D; text-transform: uppercase; margin-bottom: 4px; }
  .note-t { font-size: 18px; font-weight: 600; color: #0D352C; margin-bottom: 4px; }
  .note-d { font-size: 15px; color: #465B54; line-height: 1.45; }

  /* Magnified UI Callout Card (Behance / Layers.to technique) */
  .callout-card {
    position: absolute; right: 56px; bottom: 54px; z-index: 10;
    width: 440px;
    background: #0D352C;
    border: 1.5px solid #C8A04A;
    border-radius: 26px;
    padding: 26px 28px;
    box-shadow: 0 28px 64px rgba(10, 32, 26, 0.34);
  }
  .cc-kicker {
    font-size: 12px; font-weight: 600; letter-spacing: 0.14em;
    color: #D8B460; text-transform: uppercase; margin-bottom: 10px;
  }
  .cc-title { font-size: 22px; font-weight: 600; color: #F5F2E8; margin-bottom: 18px; }
  .cc-pills { display: flex; gap: 10px; }
  .cc-pill {
    flex: 1; text-align: center;
    padding: 13px 0; border-radius: 999px;
    border: 1.5px solid rgba(200, 160, 74, 0.45);
    color: #E6D7B8; font-size: 18px; font-weight: 600;
  }
  .cc-pill.active {
    background: #E6D7B8; border-color: #E6D7B8; color: #0D352C;
  }
  .cc-foot {
    margin-top: 16px; font-size: 14px; color: rgba(230, 215, 184, 0.72);
  }
  </style></head><body>
    <div class="canvas paper">
      ${GRAIN_OVERLAY}
      ${topMetaBar('03 / 06', 'FLEXIBLE SNOOZE', false)}
      <div class="copy">
        <h1 class="ed-h1">A pause, <em>not a wall.</em></h1>
        <p class="ed-sub">Close the app—or pick 1, 2, 5, 7, or 10 mindful minutes on the spot.</p>
      </div>
      <div class="stage">
        <div class="phone-wrap">
          ${phoneFrame(screenPauseUnlocked(), { dark: true, width: 490, height: 1000, surfaceLight: true })}
        </div>
        <div class="notes-block">
          <div class="note-row">
            <div class="note-k">01 · Gentle Exit</div>
            <div class="note-t">One tap back to real life</div>
            <div class="note-d">Closing the app sends you home and logs your time saved.</div>
          </div>
          <div class="note-row">
            <div class="note-k">02 · Mindful Carry-On</div>
            <div class="note-t">No guilt, no hard lockouts</div>
            <div class="note-d">Need to reply to a message? Pick 1 or 2 minutes—or up to 10.</div>
          </div>
          <div class="note-row">
            <div class="note-k">03 · Instant Dhikr</div>
            <div class="note-t">3× SubhanAllah while you pause</div>
            <div class="note-d">Turn a restless reflex into quiet remembrance.</div>
          </div>
        </div>
        <div class="callout-card">
          <div class="cc-kicker">Pick your window</div>
          <div class="cc-title">Continue for 2 minutes</div>
          <div class="cc-pills">
            <span class="cc-pill">1m</span>
            <span class="cc-pill active">2m</span>
            <span class="cc-pill">5m</span>
            <span class="cc-pill">7m</span>
            <span class="cc-pill">10m</span>
          </div>
          <div class="cc-foot">Change it anytime right before you continue.</div>
        </div>
      </div>
    </div>
  </body></html>`;
}

// --- 04. 4:5 Pick What Pulls You In (Warm Linen) ---
function slide04Apps() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${BASE_CSS}
  .copy { padding: 48px 56px 0; position: relative; z-index: 4; }
  .ed-h1 { font-size: 70px; margin-bottom: 14px; }
  .ed-sub { font-size: 22px; max-width: 780px; }
  .stage {
    flex: 1; position: relative; margin-top: 38px;
    display: flex; justify-content: center;
  }
  .phone-wrap { position: absolute; top: 0; }
  </style></head><body>
    <div class="canvas linen">
      ${GRAIN_OVERLAY}
      ${topMetaBar('04 / 06', '30-SECOND SETUP', false)}
      <div class="copy">
        <h1 class="ed-h1">Pick what <em>pulls you in.</em></h1>
        <p class="ed-sub">Guard up to 10 apps. Flip any switch on or off whenever you want.</p>
      </div>
      <div class="stage">
        <div class="phone-wrap">
          ${phoneFrame(screenAppPickerBig(), { dark: false, width: 520, height: 1040, surfaceLight: true })}
        </div>
      </div>
    </div>
  </body></html>`;
}

// --- 05. 4:5 Your Pace, Your Rules (Deep Emerald) ---
function slide05Pace() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${BASE_CSS}
  .copy { padding: 48px 56px 0; position: relative; z-index: 4; }
  .ed-h1 { font-size: 72px; margin-bottom: 14px; }
  .ed-sub { font-size: 22px; max-width: 780px; }
  .stage {
    flex: 1; position: relative; margin-top: 38px;
    display: flex; justify-content: center;
  }
  .phone-wrap { position: absolute; top: 0; }
  </style></head><body>
    <div class="canvas emerald">
      ${GRAIN_OVERLAY}
      ${topMetaBar('05 / 06', 'CUSTOM TIMING', true)}
      <div class="copy">
        <h1 class="ed-h1">Your pace, <em>your rules.</em></h1>
        <p class="ed-sub">Pause right on open—or after 1, 2, 5, 7, or 10 minutes of continuous use.</p>
      </div>
      <div class="stage">
        <div class="phone-wrap">
          ${phoneFrame(screenTimingBig(), { dark: false, width: 520, height: 1040, surfaceLight: false })}
        </div>
      </div>
    </div>
  </body></html>`;
}

// --- 06. 4:5 Outcome & Privacy Finale (Warm Paper + Swiss 3-Stat Strip) ---
function slide06Privacy() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  ${BASE_CSS}
  .copy { padding: 44px 56px 0; position: relative; z-index: 4; }
  .ed-h1 { font-size: 68px; margin-bottom: 24px; }
  .stat-strip {
    display: grid; grid-template-columns: repeat(3, 1fr);
    border-top: 1px solid rgba(13, 53, 44, 0.16);
    border-bottom: 1px solid rgba(13, 53, 44, 0.16);
  }
  .stat-cell { padding: 16px 20px 16px 0; }
  .stat-cell + .stat-cell {
    padding-left: 24px;
    border-left: 1px solid rgba(13, 53, 44, 0.14);
  }
  .stat-num { font-family: 'Amiri', serif; font-size: 44px; line-height: 1.05; color: #0D352C; }
  .stat-lbl { font-size: 14.5px; color: #465B54; margin-top: 4px; font-weight: 500; }
  .stage {
    flex: 1; position: relative; margin-top: 34px;
    display: flex; justify-content: center;
  }
  .phone-wrap { position: absolute; top: 0; }
  </style></head><body>
    <div class="canvas paper">
      ${GRAIN_OVERLAY}
      ${topMetaBar('06 / 06', 'OFFLINE & PRIVATE', false)}
      <div class="copy">
        <h1 class="ed-h1">Reclaim your day, <em>privately.</em></h1>
        <div class="stat-strip">
          <div class="stat-cell">
            <div class="stat-num">140 min</div>
            <div class="stat-lbl">Given back today</div>
          </div>
          <div class="stat-cell">
            <div class="stat-num">42×</div>
            <div class="stat-lbl">SubhanAllah said</div>
          </div>
          <div class="stat-cell">
            <div class="stat-num">0 KB</div>
            <div class="stat-lbl">Sent to any server</div>
          </div>
        </div>
      </div>
      <div class="stage">
        <div class="phone-wrap">
          ${phoneFrame(screenDashboardBig(), { dark: false, width: 520, height: 870, surfaceLight: true })}
        </div>
      </div>
    </div>
  </body></html>`;
}

const SLIDES = [
  { file: '00-x-launch-banner.png', width: 1200, height: 675, html: xBannerHtml() },
  { file: '01-cover-barakahbreak.png', width: 1080, height: 1350, html: slide01Cover() },
  { file: '02-five-seconds.png', width: 1080, height: 1350, html: slide02Breath() },
  { file: '03-pause-not-wall.png', width: 1080, height: 1350, html: slide03Control() },
  { file: '04-pick-your-apps.png', width: 1080, height: 1350, html: slide04Apps() },
  { file: '05-your-pace.png', width: 1080, height: 1350, html: slide05Pace() },
  { file: '06-reclaim-privately.png', width: 1080, height: 1350, html: slide06Privacy() },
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
console.log('Done! All 7 editorial BarakahBreak mockups saved to mockups/editorial/.');
