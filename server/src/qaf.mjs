// qaf.ai integration placeholder. We have access but not the API reference yet:
// once we know the endpoint and request shape, implement getReflection() here.
// Rule for any AI output: it may pick from or comment on our verified content,
// but it must never produce Quran verses or hadith text itself.

export const qafConfigured = Boolean(process.env.QAF_API_URL && process.env.QAF_API_KEY);

export async function getReflection(/* { verseKey, english, theme } */) {
  throw new Error('qaf.ai is not wired up yet: add QAF_API_URL / QAF_API_KEY and implement src/qaf.mjs');
}
