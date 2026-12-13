// Fetches every verse listed in app/src/content/quran-sources.json from the Quran Foundation API
// and writes app/src/content/quran.generated.json, which ships inside the app (works offline).
import { readFile, writeFile } from 'node:fs/promises';

import { findTranslationId, getPassage } from '../src/qf.mjs';

const contentDir = new URL('../../app/src/content/', import.meta.url);
const sources = JSON.parse(await readFile(new URL('quran-sources.json', contentDir), 'utf8'));

// QF_TRANSLATION overrides the default (prelive only has Abdel Haleem).
const translationName = process.env.QF_TRANSLATION || sources.translation;
const translationId = await findTranslationId(translationName);
console.log(`Using translation "${translationName}" (id ${translationId})`);

const items = [];
const skipped = [];
for (const { key, theme } of sources.verses) {
  let passage;
  try {
    passage = await getPassage(key, translationId);
  } catch (err) {
    // Prelive credentials only cover surahs 1-2; keep going and report what's missing.
    skipped.push(key);
    console.warn(`  ✗ ${key}: ${err.message.split('\n')[0].slice(0, 120)}`);
    continue;
  }
  const { arabic, english } = passage;
  items.push({
    id: `quran-${key}`,
    kind: 'quran',
    theme,
    arabic,
    english,
    source: `Qur'an ${key.replace('-', '–')}, tr. ${translationName}`,
  });
  console.log(`  ✓ ${key}`);
}

if (items.length === 0) throw new Error('No passages fetched; leaving quran.generated.json unchanged.');
await writeFile(new URL('quran.generated.json', contentDir), JSON.stringify(items, null, 2) + '\n');
console.log(`Wrote ${items.length} passages to app/src/content/quran.generated.json`);
if (skipped.length) console.log(`Skipped ${skipped.length}: ${skipped.join(', ')} (production access needed)`);
