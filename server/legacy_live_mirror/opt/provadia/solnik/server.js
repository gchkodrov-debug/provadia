'use strict';
/*
 * SOLNIK — the Keeper's seat on the town host.
 *
 * Zero-dependency Node service.
 *   GET  /health  -> 200 only when the brain is truly wired (key present).
 *                    Otherwise 503 with the honest offline state, so the
 *                    town seat keeps its input disabled (Receipt Law).
 *   POST /chat    -> { message, history? } in, { reply, mode } out,
 *                    exactly the switch-on contract in the Captain module.
 *
 * The brain key is read from ANTHROPIC_API_KEY in the process environment
 * (systemd EnvironmentFile, root-only on disk). No key -> no fake brain.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = parseInt(process.env.PORT || '8730', 10);
const MODEL = process.env.SOLNIK_MODEL || 'claude-sonnet-5-5';
const API_KEY = (process.env.ANTHROPIC_API_KEY || '').trim();
const API_BASE = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/+$/, '');
const DATA_DIR = process.env.DATA_DIR || '/var/lib/solnik';
const MAX_TOKENS = 900;
const UPSTREAM_TIMEOUT_MS = 30000;

const ALLOWED_ORIGINS = new Set([
  'https://provadiacoin.com',
  'https://www.provadiacoin.com',
  'https://gchkodrov-debug.github.io',
]);

const OFFLINE_LINE =
  "The Captain's living voice is being wired to this seat. Until it speaks, his tales are true, and told.";
const DOOR_CLOSED_LINE =
  'The warning was given, and the words did not change. The door of the Captain\u2019s house is closed to you now. ' +
  'What you paid to this project through any rail that allows return will be returned through that same rail \u2014 ' +
  'the house keeps no banned man\u2019s money. Your path back runs through the founder himself, and no other door.';

/* ---------------- corpus ---------------- */

function readText(p) {
  return fs.readFileSync(p, 'utf8');
}

const personaText = readText(path.join(__dirname, 'persona.md'));
const factsText = readText(path.join(__dirname, 'facts.md'));
const corpusDir = path.join(__dirname, 'corpus');
const corpusText = fs
  .readdirSync(corpusDir)
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((f) => `\n\n===== ${f} =====\n\n${readText(path.join(corpusDir, f))}`)
  .join('');

const SYSTEM_BLOCKS = [
  { type: 'text', text: personaText, cache_control: { type: 'ephemeral' } },
  {
    type: 'text',
    text: `# THE FACTS OF THE HOUSE\n\n${factsText}\n\n# THE CORPUS — THE WHOLE BOOK YOU CARRY\n${corpusText}`,
    cache_control: { type: 'ephemeral' },
  },
];

/* ---------------- data: wants + bans ---------------- */

fs.mkdirSync(DATA_DIR, { recursive: true });
const WANTS_LOG = path.join(DATA_DIR, 'wants.jsonl');
const WANTS_COUNTS = path.join(DATA_DIR, 'wants-counts.json');
const BANS_LOG = path.join(DATA_DIR, 'bans.jsonl');

let wantCounts = {};
try {
  wantCounts = JSON.parse(readText(WANTS_COUNTS));
} catch (_) {
  wantCounts = {};
}

const bans = new Map(); // ip -> { ts, phrase }
try {
  for (const line of readText(BANS_LOG).split('\n')) {
    if (!line.trim()) continue;
    const b = JSON.parse(line);
    if (b && b.ip) bans.set(b.ip, b);
  }
} catch (_) {
  /* no bans yet */
}

const warnings = new Map(); // ip -> ts of the one warning

function redact(text) {
  return String(text)
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
    .replace(/https?:\/\/\S+/g, '[link]')
    .replace(/@[A-Za-z0-9_]{2,}/g, '[handle]')
    .replace(/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/g, '[address]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

const WANT_THEMES = [
  ['join-registry', /\b(join|registry|bricklayer|sign up|register|member)\b/i],
  ['knock-umbrella', /\b(knock|umbrella|my own coin|build (me|my)|create a coin|launch)\b/i],
  ['buy-trade', /\b(buy|sell|trade|swap|dex|pump\.fun|where (can|do) i)\b/i],
  ['gold-wall', /\b(gold|wall|brick|vault)\b/i],
  ['story-history', /\b(story|stories|history|varna|provadia|salt|secret|archaeolog)/i],
  ['fees-price', /\b(fee|fees|price|cost|charge|how much)\b/i],
  ['support', /\b(support|help|contact|email|problem|issue|broken)\b/i],
  ['want-other', /\b(want|wish|looking for|do you have|can i get|need)\b/i],
];

function logWant(message) {
  const hit = WANT_THEMES.find(([, re]) => re.test(message));
  if (!hit) return;
  const theme = hit[0];
  const entry = { ts: new Date().toISOString(), theme, phrase: redact(message) };
  fs.appendFile(WANTS_LOG, JSON.stringify(entry) + '\n', () => {});
  wantCounts[theme] = (wantCounts[theme] || 0) + 1;
  fs.writeFile(WANTS_COUNTS, JSON.stringify(wantCounts, null, 2), () => {});
}

/* ---------------- rate limiting ---------------- */

const hits = new Map(); // ip -> [ts,...]
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 24 * 3600 * 1000);
  const lastMinute = arr.filter((t) => now - t < 60 * 1000).length;
  arr.push(now);
  hits.set(ip, arr);
  return lastMinute >= 12 || arr.length > 200;
}

/* ---------------- http plumbing ---------------- */

function corsHeaders(req) {
  const origin = req.headers.origin || '';
  const h = { Vary: 'Origin' };
  if (ALLOWED_ORIGINS.has(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

function sendJson(req, res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...corsHeaders(req),
  });
  res.end(body);
}

function readBody(req, limit = 16384) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('body_too_large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function clientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length) return xff.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

/* ---------------- the brain ---------------- */

async function askBrain(ip, message, history) {
  const dynamic = {
    type: 'text',
    text:
      `# HOUSE NOTES FOR THIS MESSAGE\nToday's date: ${new Date().toISOString().slice(0, 10)}. ` +
      (warnings.has(ip)
        ? 'This guest has ALREADY received the one warning in an earlier sitting. If profanity or abuse continues in this message, the door closes: set "conduct":"ban". Honest conversation, however sharp, is protected and is never an offense.'
        : 'This guest has not been warned. A first profanity/abuse offense earns the one calm warning: set "conduct":"warn".'),
  };
  const messages = [];
  if (Array.isArray(history)) {
    for (const h of history.slice(-10)) {
      if (h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string') {
        messages.push({ role: h.role, content: h.content.slice(0, 1200) });
      }
    }
  }
  messages.push({ role: 'user', content: message });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let resp;
  try {
    resp = await fetch(`${API_BASE}/v1/messages`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: [...SYSTEM_BLOCKS, dynamic],
        messages,
      }),
    });
  } finally {
    clearTimeout(timer);
  }
  if (!resp.ok) {
    const detail = await resp.text().catch(() => '');
    throw new Error(`upstream_${resp.status}:${detail.slice(0, 200)}`);
  }
  const data = await resp.json();
  const text = (data.content || [])
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();
  return parseReply(text);
}

function parseReply(text) {
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) t = fence[1].trim();
  try {
    const obj = JSON.parse(t);
    if (obj && typeof obj.reply === 'string' && obj.reply.trim()) {
      return {
        reply: obj.reply.trim(),
        mode: obj.mode === 'guard' ? 'guard' : 'host',
        conduct: obj.conduct === 'warn' || obj.conduct === 'ban' ? obj.conduct : null,
      };
    }
  } catch (_) {
    /* fall through: treat the raw words as the reply */
  }
  return { reply: t || 'The Keeper is silent a moment. Ask again, traveller.', mode: 'host', conduct: null };
}

/* ---------------- routes ---------------- */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const ip = clientIp(req);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(req));
    res.end();
    return;
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    if (!API_KEY) {
      return sendJson(req, res, 503, {
        status: 'offline',
        service: 'solnik',
        reason: 'keeper_not_wired',
        detail: 'The brain key has not been placed on this host yet. The seat stays honestly dark.',
        wall: { bricks: 0, of: 47 },
      });
    }
    return sendJson(req, res, 200, {
      status: 'live',
      service: 'solnik',
      model: MODEL,
      wall: { bricks: 0, of: 47 },
      wants_logged: Object.values(wantCounts).reduce((a, b) => a + b, 0),
    });
  }

  if (req.method === 'GET' && url.pathname === '/') {
    return sendJson(req, res, 200, {
      service: 'solnik',
      keeper: 'Solnik, Keeper of the Wall',
      state: API_KEY ? 'live' : 'offline',
      line: 'One claim, one Witness, or it never happened.',
    });
  }

  if (req.method === 'POST' && url.pathname === '/chat') {
    if (bans.has(ip)) {
      return sendJson(req, res, 403, {
        error: 'door_closed',
        reply: DOOR_CLOSED_LINE,
        mode: 'guard',
      });
    }
    if (rateLimited(ip)) {
      return sendJson(req, res, 429, {
        error: 'rate_limited',
        reply: 'The gate is busy, traveller. A breath, then ask again.',
      });
    }
    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch (e) {
      return sendJson(req, res, 400, { error: 'bad_request', detail: 'JSON body with a "message" string is required.' });
    }
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 1200) {
      return sendJson(req, res, 400, {
        error: 'bad_request',
        detail: 'message must be 1 to 1200 characters.',
      });
    }

    logWant(message);

    if (!API_KEY) {
      return sendJson(req, res, 503, {
        error: 'keeper_offline',
        state: 'offline',
        reply: OFFLINE_LINE,
      });
    }

    let out;
    try {
      out = await askBrain(ip, message, body.history);
    } catch (e) {
      console.error('brain error:', e.message);
      return sendJson(req, res, 502, {
        error: 'upstream_unavailable',
        reply: 'The Keeper\u2019s voice faltered \u2014 the line to his seat is down. His tales remain true, and told.',
      });
    }

    if (out.conduct === 'warn') {
      if (warnings.has(ip)) {
        out.conduct = 'ban'; // the warning already stood; the words did not change
      } else {
        warnings.set(ip, Date.now());
      }
    }
    if (out.conduct === 'ban') {
      const record = { ts: new Date().toISOString(), ip, phrase: redact(message), warning_given: warnings.has(ip) };
      bans.set(ip, record);
      fs.appendFile(BANS_LOG, JSON.stringify(record) + '\n', () => {});
      console.log('BAN recorded:', JSON.stringify(record));
      return sendJson(req, res, 200, { reply: DOOR_CLOSED_LINE, mode: 'guard', banned: true });
    }

    return sendJson(req, res, 200, { reply: out.reply, mode: out.mode });
  }

  return sendJson(req, res, 404, { error: 'not_found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`solnik listening on 127.0.0.1:${PORT} model=${MODEL} brain=${API_KEY ? 'wired' : 'NOT WIRED (no key)'}`);
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
