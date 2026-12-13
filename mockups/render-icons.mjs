import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const ASSETS = resolve(ROOT, 'app', 'assets');
const WEB_FAVICON = resolve(ROOT, 'web', 'assets', 'favicon.png');
const TMP_DIR = resolve(ROOT, 'mockups', '.tmp-icons');
mkdirSync(TMP_DIR, { recursive: true });

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const CHROME = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!CHROME) throw new Error('Chrome/Edge not found for rendering icons.');

// BarakahBreak brand mark:
// Golden ogee mihrab arch with rising dawn glow, warm-sand twin pause bars (||), and a 4-point star spark.
// Built in a 1024x1024 coordinate space.
// For Android adaptive icons, the safe circle has diameter 66% (676px, radius 338px centered at 512,512).
function markSvg({ scale = 1, mono = false, withBg = false, roundedBg = false } = {}) {
  const cx = 512;
  const cy = 512;

  const bgDef = withBg
    ? `
    <defs>
      <radialGradient id="emeraldBg" cx="50%" cy="32%" r="74%">
        <stop offset="0%" stop-color="#144F43"/>
        <stop offset="58%" stop-color="#0E3B32"/>
        <stop offset="100%" stop-color="#08231D"/>
      </radialGradient>
      <linearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#E6C77A"/>
        <stop offset="50%" stop-color="#C89E44"/>
        <stop offset="100%" stop-color="#A88032"/>
      </linearGradient>
      <linearGradient id="dawnFill" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stop-color="#E6D7B8" stop-opacity="0.28"/>
        <stop offset="65%" stop-color="#E6D7B8" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#E6D7B8" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="sandBar" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#F7F1E1"/>
        <stop offset="100%" stop-color="#DFCFAF"/>
      </linearGradient>
      <clipPath id="archClip">
        <path d="M 272 802 L 272 478 C 272 362 364 308 448 274 C 484 259 506 232 512 200 C 518 232 540 259 576 274 C 660 308 752 362 752 478 L 752 802 Z"/>
      </clipPath>
    </defs>
    <rect x="0" y="0" width="1024" height="1024" rx="${roundedBg ? 224 : 0}" fill="url(#emeraldBg)"/>
    `
    : `
    <defs>
      <linearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#E6C77A"/>
        <stop offset="50%" stop-color="#C89E44"/>
        <stop offset="100%" stop-color="#A88032"/>
      </linearGradient>
      <linearGradient id="dawnFill" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stop-color="#E6D7B8" stop-opacity="0.26"/>
        <stop offset="65%" stop-color="#E6D7B8" stop-opacity="0.09"/>
        <stop offset="100%" stop-color="#E6D7B8" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="sandBar" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#F7F1E1"/>
        <stop offset="100%" stop-color="#DFCFAF"/>
      </linearGradient>
      <clipPath id="archClip">
        <path d="M 272 802 L 272 478 C 272 362 364 308 448 274 C 484 259 506 232 512 200 C 518 232 540 259 576 274 C 660 308 752 362 752 478 L 752 802 Z"/>
      </clipPath>
    </defs>
    `;

  const archPath =
    'M 272 802 L 272 478 C 272 362 364 308 448 274 C 484 259 506 232 512 200 C 518 232 540 259 576 274 C 660 308 752 362 752 478 L 752 802 Z';

  // Four-point star spark above crown
  const starPath =
    'M 512 126 Q 512 156 542 156 Q 512 156 512 186 Q 512 156 482 156 Q 512 156 512 126 Z';

  const markContent = mono
    ? `
      <path d="${archPath}" fill="none" stroke="#FFFFFF" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/>
      <rect x="418" y="454" width="66" height="236" rx="33" fill="#FFFFFF"/>
      <rect x="540" y="454" width="66" height="236" rx="33" fill="#FFFFFF"/>
      <path d="${starPath}" fill="#FFFFFF"/>
    `
    : `
      <rect x="250" y="440" width="524" height="370" fill="url(#dawnFill)" clip-path="url(#archClip)"/>
      <line x1="272" y1="802" x2="752" y2="802" stroke="url(#goldStroke)" stroke-width="26" stroke-linecap="round"/>
      <path d="${archPath}" fill="none" stroke="url(#goldStroke)" stroke-width="26" stroke-linejoin="round"/>
      <rect x="424" y="458" width="62" height="232" rx="31" fill="url(#sandBar)"/>
      <rect x="538" y="458" width="62" height="232" rx="31" fill="url(#sandBar)"/>
      <path d="${starPath}" fill="#E6C77A"/>
    `;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    ${bgDef}
    <g transform="translate(${cx}, ${cy}) scale(${scale}) translate(${-cx}, ${-cy})">
      ${markContent}
    </g>
  </svg>`;
}

function backgroundOnlySvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <defs>
      <radialGradient id="emeraldBg" cx="50%" cy="32%" r="74%">
        <stop offset="0%" stop-color="#144F43"/>
        <stop offset="58%" stop-color="#0E3B32"/>
        <stop offset="100%" stop-color="#08231D"/>
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="1024" height="1024" fill="url(#emeraldBg)"/>
  </svg>`;
}

function wrapHtml(svg, transparent = false) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html, body { width:100%; height:100%; overflow:hidden; background:${transparent ? 'transparent' : '#0E3B32'}; }
  svg { width:100%; height:100%; display:block; }
  </style></head><body>${svg}</body></html>`;
}

const TARGETS = [
  // Main 1024x1024 iOS & default icon (full bleed, generous visual weight)
  { file: resolve(ASSETS, 'icon.png'), size: 1024, svg: markSvg({ scale: 1.02, withBg: true }), transparent: false },
  // Android adaptive icon background layer
  { file: resolve(ASSETS, 'android-icon-background.png'), size: 1024, svg: backgroundOnlySvg(), transparent: false },
  // Android adaptive icon foreground layer (transparent, safely inside 66% safe zone)
  { file: resolve(ASSETS, 'android-icon-foreground.png'), size: 1024, svg: markSvg({ scale: 0.72, withBg: false }), transparent: true },
  // Android 13+ Material You monochrome layer (pure white, transparent, safely inside 66% safe zone)
  { file: resolve(ASSETS, 'android-icon-monochrome.png'), size: 1024, svg: markSvg({ scale: 0.7, mono: true, withBg: false }), transparent: true },
  // Splash screen centered emblem
  { file: resolve(ASSETS, 'splash-icon.png'), size: 1024, svg: markSvg({ scale: 0.86, withBg: false }), transparent: true },
  // Crisp rounded web favicon (512x512 — sharp on Retina tabs and above Windows Chrome min window width)
  { file: resolve(ASSETS, 'favicon.png'), size: 512, svg: markSvg({ scale: 1.06, withBg: true, roundedBg: true }), transparent: true },
];

for (const t of TARGETS) {
  const htmlPath = resolve(TMP_DIR, `icon-${Math.random().toString(36).slice(2)}.html`);
  const profileDir = resolve(TMP_DIR, 'chrome-profile');
  writeFileSync(htmlPath, wrapHtml(t.svg, t.transparent), 'utf8');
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
      '--default-background-color=00000000',
      `--window-size=${t.size},${t.size}`,
      '--force-device-scale-factor=1',
      `--screenshot=${t.file}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: 'pipe' },
  );
  console.log(`Rendered ${t.file} (${t.size}x${t.size})`);
}

copyFileSync(resolve(ASSETS, 'favicon.png'), WEB_FAVICON);
console.log(`Updated ${WEB_FAVICON}`);

rmSync(TMP_DIR, { recursive: true, force: true });
