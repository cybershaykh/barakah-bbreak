// ============================================================================
// BarakahBreak Landing Page Config
// Update these 4 links once you publish your GitHub Release & VirusTotal scan.
// ============================================================================
const CONFIG = {
  version: '1.0.0',
  // Hosted via Vercel rewrite to the latest GitHub Release APK (query busts old browser cache).
  apkUrl: './downloads/BarakahBreak.apk?v=2',
  repoUrl: 'https://github.com/cybershaykh/BarakahBreak',
  virusTotalUrl: '', // Paste your VirusTotal scan link after uploading the APK
  waitlistEndpoint: '', // Optional: Formspree / Loops / Tally JSON endpoint (e.g. 'https://formspree.io/f/xxxxxx')
};

const REFLECTIONS = [
  {
    arabic: 'وَٱلْعَصْرِ إِنَّ ٱلْإِنسَـٰنَ لَفِى خُسْرٍ إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّـٰلِحَـٰتِ',
    english:
      'By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds…',
    source: "Qur'an 103:1–3 · Saheeh International",
    nudge: '“The first word revealed was ‘Read.’ Not ‘Refresh.’”',
  },
  {
    arabic: 'ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ',
    english:
      'Those who have believed and whose hearts are assured by the remembrance of Allāh. Unquestionably, by the remembrance of Allāh hearts are assured.',
    source: "Qur'an 13:28 · Saheeh International",
    nudge: '“Hearts find rest in the remembrance of Allah (13:28). Not on the For You page.”',
  },
  {
    arabic: 'فَإِذَا فَرَغْتَ فَٱنصَبْ وَإِلَىٰ رَبِّكَ فَٱرْغَب',
    english: 'So when you have finished [your duties], then stand up [for worship]. And to your Lord direct [your] longing.',
    source: "Qur'an 94:7–8 · Saheeh International",
    nudge: '“Two rak‘ahs take less time than this reel and last a lot longer.”',
  },
  {
    arabic: 'فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ',
    english: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    source: "Qur'an 2:152 · Saheeh International",
    nudge: '“‘Remember Me; I will remember you’ (2:152). That’s the follow-back that matters.”',
  },
  {
    arabic: 'وَٱلَّذِينَ هُمْ عَنِ ٱللَّغْوِ مُعْرِضُونَ',
    english: 'And they who turn away from ill speech and idle distraction.',
    source: "Qur'an 23:3 · Saheeh International",
    nudge: '“A thousand engineers built this app to keep you here. Be braver than a thousand engineers.”',
  },
];

// --- Wire up download & verification links ---
const isPlaceholderUrl = (url) => !url || url.includes('YOUR_USERNAME');

function wireLinks() {
  const versionLabel = document.getElementById('version-label');
  const dlBoxMeta = document.getElementById('dl-box-meta');
  if (versionLabel) versionLabel.textContent = `v${CONFIG.version} · Android 8–16`;
  if (dlBoxMeta) dlBoxMeta.textContent = `Signed Release APK · v${CONFIG.version} · Android 8–16`;

  const repoLinks = [document.getElementById('repo-link'), document.getElementById('dl-github-link')];
  for (const link of repoLinks) {
    if (!link) continue;
    if (!isPlaceholderUrl(CONFIG.repoUrl)) {
      link.href = CONFIG.repoUrl;
    } else {
      link.removeAttribute('target');
      link.addEventListener('click', (e) => {
        e.preventDefault();
        showDownloadNote('Set CONFIG.repoUrl in web/app.js to link straight to your GitHub repository.');
      });
    }
  }

  const vtLinks = [document.getElementById('vt-link'), document.getElementById('dl-vt-link')];
  for (const link of vtLinks) {
    if (!link) continue;
    if (CONFIG.virusTotalUrl) {
      link.href = CONFIG.virusTotalUrl;
    } else {
      link.removeAttribute('target');
      link.addEventListener('click', (e) => {
        e.preventDefault();
        showDownloadNote('Upload your APK at virustotal.com and paste the report URL into CONFIG.virusTotalUrl in web/app.js.');
      });
    }
  }

  let apkAvailable = true;

  // On HTTP(S), check if the APK is uploaded and display its real file size automatically.
  if (window.location.protocol.startsWith('http')) {
    fetch(CONFIG.apkUrl, { method: 'HEAD' })
      .then((res) => {
        if (!res.ok) {
          apkAvailable = false;
          return;
        }
        const bytes = Number(res.headers.get('content-length') || 0);
        if (bytes > 0 && dlBoxMeta) {
          const mb = (bytes / (1024 * 1024)).toFixed(1);
          dlBoxMeta.textContent = `Signed Release APK · v${CONFIG.version} · ${mb} MB · Android 8–16`;
        }
      })
      .catch(() => {
        // Leave native download link enabled if HEAD is blocked by network/extension.
      });
  }

  document.querySelectorAll('[data-download-apk]').forEach((el) => {
    el.setAttribute('href', CONFIG.apkUrl);
    el.setAttribute('download', `BarakahBreak-v${CONFIG.version}.apk`);
    el.addEventListener('click', (e) => {
      if (!apkAvailable) {
        e.preventDefault();
        showDownloadNote(
          'APK release not published yet: upload BarakahBreak.apk to GitHub Releases (v1.0.0) and this button will download it directly.',
        );
      }
    });
  });
}

function showDownloadNote(msg) {
  const note = document.getElementById('download-feedback');
  if (!note) return;
  note.textContent = msg;
  note.hidden = false;
  note.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// --- Live 5-Second Mihrab Arch Interactive Pause Demo ---
const COUNTDOWN_MS = 5000;
let verseIndex = 0;
let dhikrCount = 0;
let selectedMinutes = 5;
let animFrame = null;
let countdownDone = false;

const elArabic = document.getElementById('demo-arabic');
const elEnglish = document.getElementById('demo-english');
const elSource = document.getElementById('demo-source');
const elStatus = document.getElementById('demo-status');
const elArchFill = document.getElementById('arch-fill-rect');
const elDhikr = document.getElementById('demo-dhikr');
const elChoices = document.getElementById('demo-choices');
const elContinue = document.getElementById('demo-continue');
const elClose = document.getElementById('demo-close');
const elReplay = document.getElementById('demo-replay');
const elNextVerse = document.getElementById('demo-next-verse');
const elTryPause = document.getElementById('try-pause-btn');

function updateContinueLabel() {
  if (!elContinue) return;
  elContinue.textContent = selectedMinutes === 1 ? 'Continue for 1 minute' : `Continue for ${selectedMinutes} minutes`;
}

function renderVerse() {
  const item = REFLECTIONS[verseIndex % REFLECTIONS.length];
  if (elArabic) elArabic.textContent = item.arabic;
  if (elEnglish) elEnglish.textContent = item.english;
  if (elSource) elSource.textContent = item.source;
}

function setArchProgress(p) {
  if (!elArchFill) return;
  const clamped = Math.max(0, Math.min(1, p));
  const h = 140 * clamped;
  elArchFill.setAttribute('y', String(140 - h));
  elArchFill.setAttribute('height', String(h));
}

function startLivePause() {
  if (animFrame) cancelAnimationFrame(animFrame);
  countdownDone = false;
  dhikrCount = 0;
  if (elDhikr) {
    elDhikr.textContent = 'Say SubhanAllah (0 of 3)';
    elDhikr.classList.remove('is-done');
  }
  if (elChoices) elChoices.classList.add('is-locked');
  if (elStatus) {
    elStatus.classList.remove('is-nudge');
    elStatus.textContent = 'Breathe in…';
  }
  if (elReplay) elReplay.textContent = 'Restart 5s breath';
  setArchProgress(0);

  const startTime = performance.now();
  const item = REFLECTIONS[verseIndex % REFLECTIONS.length];

  function tick(now) {
    const elapsed = now - startTime;
    const raw = Math.min(1, elapsed / COUNTDOWN_MS);
    const eased = 0.5 * (1 - Math.cos(Math.PI * raw));
    setArchProgress(eased);

    if (raw < 0.5) {
      if (elStatus) elStatus.textContent = 'Breathe in…';
    } else if (raw < 1) {
      if (elStatus) elStatus.textContent = 'Breathe out…';
    }

    if (raw < 1) {
      animFrame = requestAnimationFrame(tick);
    } else {
      animFrame = null;
      countdownDone = true;
      if (elStatus) {
        elStatus.textContent = item.nudge;
        elStatus.classList.add('is-nudge');
      }
      if (elChoices) elChoices.classList.remove('is-locked');
    }
  }

  animFrame = requestAnimationFrame(tick);
}

function initDemo() {
  renderVerse();
  updateContinueLabel();
  // Start in a welcoming mid-breath state on initial load, then run live when tapped.
  setArchProgress(0.55);
  if (elStatus) elStatus.textContent = 'Breathe in… (tap “Start 5s breath” to try)';

  elReplay?.addEventListener('click', startLivePause);
  elTryPause?.addEventListener('click', () => {
    document.querySelector('.hero-demo')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    startLivePause();
  });

  elNextVerse?.addEventListener('click', () => {
    verseIndex = (verseIndex + 1) % REFLECTIONS.length;
    renderVerse();
    startLivePause();
  });

  elDhikr?.addEventListener('click', () => {
    if (dhikrCount >= 3) return;
    dhikrCount += 1;
    if (dhikrCount >= 3) {
      elDhikr.textContent = 'SubhanAllah, 3 of 3';
      elDhikr.classList.add('is-done');
    } else {
      elDhikr.textContent = `Say SubhanAllah (${dhikrCount} of 3)`;
    }
  });

  document.querySelectorAll('.chip-dark[data-min]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedMinutes = Number(btn.getAttribute('data-min')) || 5;
      document.querySelectorAll('.chip-dark[data-min]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      updateContinueLabel();
    });
  });

  elClose?.addEventListener('click', () => {
    if (!countdownDone) return;
    if (elStatus) {
      elStatus.classList.remove('is-nudge');
      elStatus.textContent = 'Scroll avoided — +10 min given back to your day.';
    }
  });

  elContinue?.addEventListener('click', () => {
    if (!countdownDone) return;
    if (elStatus) {
      elStatus.classList.remove('is-nudge');
      elStatus.textContent = `Snoozed for ${selectedMinutes === 1 ? '1 minute' : `${selectedMinutes} minutes`}. Pause returns gently after.`;
    }
  });
}

// --- iPhone (iOS) Waitlist Form ---
function initWaitlist() {
  const form = document.getElementById('waitlist-form');
  const emailInput = document.getElementById('waitlist-email');
  const statusEl = document.getElementById('waitlist-status');
  if (!form || !emailInput || !statusEl) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      statusEl.textContent = 'Please enter a valid email address.';
      return;
    }

    if (CONFIG.waitlistEndpoint) {
      statusEl.textContent = 'Saving your spot…';
      try {
        const res = await fetch(CONFIG.waitlistEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email, platform: 'ios', source: 'barakahbreak-web' }),
        });
        if (!res.ok) throw new Error('Request failed');
        statusEl.textContent = `You’re on the iOS TestFlight list (${email}). We’ll email you once it opens.`;
        emailInput.value = '';
      } catch {
        statusEl.textContent = 'Couldn’t submit right now—please try again in a moment.';
      }
      return;
    }

    // Works cleanly offline / before a backend form endpoint is hooked up.
    try {
      const saved = JSON.parse(localStorage.getItem('barakahbreak_ios_waitlist') || '[]');
      if (!saved.includes(email)) saved.push(email);
      localStorage.setItem('barakahbreak_ios_waitlist', JSON.stringify(saved));
    } catch {
      // Ignore private mode errors.
    }
    statusEl.textContent = `Saved locally (${email}). Connect CONFIG.waitlistEndpoint in web/app.js (e.g. Formspree) before deploying to collect live signups.`;
    emailInput.value = '';
  });
}

wireLinks();
initDemo();
initWaitlist();
