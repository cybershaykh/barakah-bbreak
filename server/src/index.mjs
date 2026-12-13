// Tiny API for the app. Holds the Quran Foundation secret so it never ships in the app.
//   GET /health
//   GET /verse/:ref        e.g. /verse/103:1-3   (live from Quran Foundation)
import { createServer } from 'node:http';

import { findTranslationId, getPassage } from './qf.mjs';
import { qafConfigured } from './qaf.mjs';

const port = Number(process.env.PORT ?? 8787);
let translationId;

const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(body));
};

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/health') return send(res, 200, { ok: true, qaf: qafConfigured });
    const match = url.pathname.match(/^\/verse\/(\d{1,3}:\d{1,3}(?:-\d{1,3})?)$/);
    if (match) {
      translationId ??= await findTranslationId('Saheeh International');
      return send(res, 200, { ref: match[1], ...(await getPassage(match[1], translationId)) });
    }
    send(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error(err);
    send(res, 502, { error: err.message });
  }
}).listen(port, () => console.log(`Waqfah server on http://localhost:${port}`));
