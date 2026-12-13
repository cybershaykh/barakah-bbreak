// Quran Foundation Content API client (server-side only: the client secret must never ship in the app).
// Docs: https://api-docs.quran.foundation/docs/quickstart/manual-authentication/

const HOSTS = {
  production: { auth: 'https://oauth2.quran.foundation', api: 'https://apis.quran.foundation' },
  prelive: { auth: 'https://prelive-oauth2.quran.foundation', api: 'https://apis-prelive.quran.foundation' },
};
const USER_AGENT = 'waqfah-server/0.1';
const SCOPE_CANDIDATES = ['content', 'content.quran.read content.translations.read'];

const env = process.env.QF_ENV === 'prelive' ? 'prelive' : 'production';
const hosts = HOSTS[env];
let cached = null; // { token, expiresAt }

function credentials() {
  const id = process.env.QF_CLIENT_ID;
  const secret = process.env.QF_CLIENT_SECRET;
  if (!id || !secret) throw new Error('Set QF_CLIENT_ID and QF_CLIENT_SECRET in server/.env');
  return { id, secret };
}

async function requestToken(scope) {
  const { id, secret } = credentials();
  const res = await fetch(`${hosts.auth}/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': USER_AGENT,
    },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope }),
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

export async function getToken() {
  if (cached && Date.now() < cached.expiresAt) return cached.token;
  const scopes = process.env.QF_SCOPE ? [process.env.QF_SCOPE] : SCOPE_CANDIDATES;
  let last;
  for (const scope of scopes) {
    last = await requestToken(scope);
    if (last.ok) {
      const ttl = (last.body.expires_in ?? 3600) * 1000;
      cached = { token: last.body.access_token, expiresAt: Date.now() + ttl - 60_000 };
      return cached.token;
    }
    if (last.body?.error !== 'invalid_scope') break;
  }
  throw new Error(`Quran Foundation token request failed (${last.status}): ${JSON.stringify(last.body)}`);
}

export async function qfGet(path, params = {}) {
  const token = await getToken();
  const url = new URL(`${hosts.api}/content/api/v4${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const res = await fetch(url, {
    headers: {
      'x-auth-token': token,
      'x-client-id': credentials().id,
      Accept: 'application/json',
      'User-Agent': USER_AGENT,
    },
  });
  if (!res.ok) throw new Error(`GET ${url.pathname} failed (${res.status}): ${await res.text()}`);
  return res.json();
}

/** Finds a translation's resource id by name, so we never hard-code a guessed id. */
export async function findTranslationId(name) {
  const { translations = [] } = await qfGet('/resources/translations');
  const needle = name.toLowerCase();
  const match = translations.find(
    (t) => t.name?.toLowerCase().includes(needle) || t.author_name?.toLowerCase().includes(needle),
  );
  if (!match) {
    const english = translations.filter((t) => t.language_name === 'english').map((t) => `${t.id}: ${t.name}`);
    throw new Error(`No translation matching "${name}". English options:\n${english.join('\n')}`);
  }
  return match.id;
}

const stripTags = (html) =>
  html
    .replace(/<sup[^>]*>.*?<\/sup>/g, '')
    .replace(/<[^>]+>/g, '')
    .trim();

const cleanArabic = (text) => text.replace(/^۞\s*/, '').trim();

const cleanTranslation = (text) => {
  let out = text.trim();
  // Remove unmatched trailing quote or dangling dash when a single ayah is excerpted from a multi-verse quote.
  if (out.endsWith('"') && (out.match(/"/g)?.length ?? 0) % 2 === 1) out = out.slice(0, -1).trim();
  if (out.endsWith(' -')) out = `${out.slice(0, -2).trim()}.`;
  return out;
};

/** "103:1-3" -> one item with the verses joined, Uthmani Arabic plus translation. */
export async function getPassage(ref, translationId) {
  const [chapter, range] = ref.split(':');
  const [from, to = from] = range.split('-').map(Number);
  const arabic = [];
  const english = [];
  for (let verse = from; verse <= to; verse++) {
    const { verse: v } = await qfGet(`/verses/by_key/${chapter}:${verse}`, {
      translations: translationId,
      fields: 'text_uthmani',
    });
    if (!v?.text_uthmani) throw new Error(`Unexpected response shape for ${chapter}:${verse}`);
    arabic.push(cleanArabic(v.text_uthmani));
    english.push(stripTags(v.translations?.[0]?.text ?? ''));
  }
  return { arabic: arabic.join(' '), english: cleanTranslation(english.join(' ')) };
}
