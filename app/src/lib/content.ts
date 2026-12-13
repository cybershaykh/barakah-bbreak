import nudgesJson from '@/content/nudges.json';
import generatedQuran from '@/content/quran.generated.json';
import quotes from '@/content/quotes.json';

import { Shield } from './shield';

export type ContentItem = {
  id: string;
  kind: 'quran' | 'hadith' | 'scholar';
  theme: 'time' | 'heart' | 'ramadan';
  arabic?: string;
  english: string;
  source: string;
  needsReview?: boolean;
};

/** Quran verses (fetched from the Quran Foundation API at build time) plus hadith and quotes. */
export const contentPack: ContentItem[] = [
  ...(generatedQuran as ContentItem[]),
  ...(quotes as ContentItem[]),
];

/** The pause screen reads content from the phone, so it shows instantly and works offline. */
export function syncContentToShield() {
  Shield.setContentPack(JSON.stringify({ reflections: contentPack, nudges }));
}

/** Witty, gentle "get off your phone" lines shown once the pause countdown ends. */
export const nudges: string[] = nudgesJson;

export function randomNudge(): string {
  return nudges[Math.floor(Math.random() * nudges.length)];
}

export function randomReflection(): ContentItem {
  return contentPack[Math.floor(Math.random() * contentPack.length)];
}
