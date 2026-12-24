'use strict';
/*
 * PROVADIA MEMBERS — the Bricklayer registry's front door (ground floor).
 *
 * Zero-dependency Node service on node:sqlite.
 * A member account is the identity behind a Bricklayer's signature and
 * ticket; the 30-days-in-record clock runs on the account's created_at.
 *
 * Working today (email accounts, end to end):
 *   GET  /health            -> { status, members }
 *   POST /register          -> { email, password } -> member + registry view
 *   POST /login             -> { email, password } -> { token, member }
 *   GET  /me                -> Bearer token -> member + registry view
 *   POST /wallet            -> Bearer token, { address } -> link wallet
 *   GET  /registry/:id      -> Bearer token -> that member's registry face
 *
 * Social logins are STUBS ONLY: they need OAuth apps the founder must
 * create in his own name. The stub routes answer 501 not_configured and
 * are linked from NO public page (no dead doors).
 *
 * Tickets: the table exists (the machinery), but no ticket is issued
 * while the Knock gate stands closed (0 of 100 Bricklayers). /me
 * reports ticket: null until the founder opens intake.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = parseInt(process.env.PORT || '8731', 10);
const DATA_DIR = process.env.DATA_DIR || '/var/lib/provadia-members';
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'members.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    pass_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    member_id INTEGER NOT NULL REFERENCES members(id),
    expires_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS wallets (
    member_id INTEGER PRIMARY KEY REFERENCES members(id),
    address TEXT NOT NULL,
    linked_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS tickets (
    member_id INTEGER PRIMARY KEY REFERENCES members(id),
    number INTEGER NOT NULL,
    issued_at TEXT NOT NULL
  );
`);

/* ---------------- helpers ---------------- */

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}
function sha256(s) {
  return crypto.createHash('sha256').update(s).digest('hex');
}
function daysInRecord(createdAt) {
  return Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 86400000));
}
function registryView(member) {
  const wallet = db.prepare('SELECT address, linked_at FROM wallets WHERE member_id = ?').get(member.id);
  const ticket = db.prepare('SELECT number, issued_at FROM tickets WHERE member_id = ?').get(member.id);
  return {
    member_id: member.id,
    email: member.email,
    bricklayer_since: member.created_at,
    days_in_record: daysInRecord(member.created_at),
    thirty_day_mark: daysInRecord(member.created_at) >= 30,
    wallet: wallet ? { address: wallet.address, linked_at: wallet.linked_at } : null,
    ticket: ticket ? { number: ticket.number, issued_at: ticket.issued_at } : null,
  };
}
function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}
function readBody(req, limit = 16384) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new Error('too_large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 10;
}
function authedMember(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) return null;
  const row = db
    .prepare('SELECT m.* FROM sessions s JOIN members m ON m.id = s.member_id WHERE s.token_hash = ? AND s.expires_at > ?')
    .get(sha256(token), new Date().toISOString());
  return row || null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* CORS — the town's pages (provadiacoin.com) call this door cross-origin,
   exactly as the Keeper's service already allows. Mirrors solnik/server.js,
   plus Authorization (the /me and /wallet doors carry a Bearer token). */
const ALLOWED_ORIGINS = new Set([
  'https://provadiacoin.com',
  'https://www.provadiacoin.com',
  'https://gchkodrov-debug.github.io',
]);
function applyCors(req, res) {
  const origin = req.headers.origin || '';
  res.setHeader('Vary', 'Origin');
  if (ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
}
const SOLANA_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/* ---------------- routes ---------------- */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').toString().split(',')[0].trim();

  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    if (req.method === 'GET' && url.pathname === '/health') {
      const n = db.prepare('SELECT COUNT(*) AS n FROM members').get().n;
      return sendJson(res, 200, { status: 'live', service: 'members', members: n });
    }

    if (req.method === 'GET' && url.pathname === '/') {
      return sendJson(res, 200, {
        service: 'members',
        door: 'The Bricklayer registry\u2019s front door.',
        accounts: 'email',
        social_logins: 'not_configured',
      });
    }

    if (req.method === 'POST' && url.pathname === '/register') {
      if (rateLimited(ip)) return sendJson(res, 429, { error: 'rate_limited' });
      const body = JSON.parse(await readBody(req));
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!EMAIL_RE.test(email)) return sendJson(res, 400, { error: 'bad_email' });
      if (password.length < 8) return sendJson(res, 400, { error: 'weak_password', detail: 'At least 8 characters.' });
      const salt = crypto.randomBytes(16).toString('hex');
      const created = new Date().toISOString();
      try {
        const info = db
          .prepare('INSERT INTO members (email, pass_hash, salt, created_at) VALUES (?, ?, ?, ?)')
          .run(email, hashPassword(password, salt), salt, created);
        const member = db.prepare('SELECT * FROM members WHERE id = ?').get(Number(info.lastInsertRowid));
        return sendJson(res, 201, { member: registryView(member) });
      } catch (e) {
        if (String(e.message).includes('UNIQUE')) return sendJson(res, 409, { error: 'already_registered' });
        throw e;
      }
    }

    if (req.method === 'POST' && url.pathname === '/login') {
      if (rateLimited(ip)) return sendJson(res, 429, { error: 'rate_limited' });
      const body = JSON.parse(await readBody(req));
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const member = db.prepare('SELECT * FROM members WHERE email = ?').get(email);
      if (!member) return sendJson(res, 401, { error: 'bad_credentials' });
      const candidate = Buffer.from(hashPassword(password, member.salt), 'hex');
      const stored = Buffer.from(member.pass_hash, 'hex');
      if (candidate.length !== stored.length || !crypto.timingSafeEqual(candidate, stored)) {
        return sendJson(res, 401, { error: 'bad_credentials' });
      }
      const token = crypto.randomBytes(32).toString('hex');
      const expires = new Date(Date.now() + 30 * 86400000).toISOString();
      db.prepare('INSERT INTO sessions (token_hash, member_id, expires_at) VALUES (?, ?, ?)').run(sha256(token), member.id, expires);
      return sendJson(res, 200, { token, member: registryView(member) });
    }

    if (req.method === 'GET' && url.pathname === '/me') {
      const member = authedMember(req);
      if (!member) return sendJson(res, 401, { error: 'not_signed_in' });
      return sendJson(res, 200, { member: registryView(member) });
    }

    if (req.method === 'POST' && url.pathname === '/wallet') {
      const member = authedMember(req);
      if (!member) return sendJson(res, 401, { error: 'not_signed_in' });
      const body = JSON.parse(await readBody(req));
      const address = String(body.address || '').trim();
      if (!SOLANA_RE.test(address)) return sendJson(res, 400, { error: 'bad_address', detail: 'A Solana address is 32 to 44 base58 characters.' });
      const linked = new Date().toISOString();
      db.prepare(
        'INSERT INTO wallets (member_id, address, linked_at) VALUES (?, ?, ?) ON CONFLICT(member_id) DO UPDATE SET address = excluded.address, linked_at = excluded.linked_at'
      ).run(member.id, address, linked);
      return sendJson(res, 200, { member: registryView(member) });
    }

    const regMatch = url.pathname.match(/^\/registry\/(\d+)$/);
    if (req.method === 'GET' && regMatch) {
      // PRIVACY AMENDMENT — BLIND VERIFIER FIX (2026-11-23, verdict EXTRACTED;
      // ported to production 2026-11-24): this handler previously returned
      // ANY member's registry view (wallet address, join timestamp,
      // Bricklayer ticket number) to ANY signed-in account — an IDOR that
      // published the exact wallet<->member mapping the founder decision
      // forbids in any payload. Now: rate-limited like the auth routes, and
      // a member can read ONLY their own registry face. Every other id —
      // real or not — returns the identical 404 not_found, so the route is
      // no longer an existence oracle either.
      if (rateLimited(ip)) return sendJson(res, 429, { error: 'rate_limited' });
      const member = authedMember(req);
      if (!member) return sendJson(res, 401, { error: 'not_signed_in' });
      if (parseInt(regMatch[1], 10) !== member.id) return sendJson(res, 404, { error: 'not_found' });
      const view = registryView(member);
      delete view.email; // the registry face shows standing, not addresses
      return sendJson(res, 200, { registry: view });
    }

    if (req.method === 'GET' && /^\/auth\/(google|x|facebook)$/.test(url.pathname)) {
      return sendJson(res, 501, {
        error: 'not_configured',
        detail:
          'Social sign-in needs an OAuth app the founder creates in his own name. Email accounts work today. This door is a stub and is linked from no public page.',
      });
    }

    return sendJson(res, 404, { error: 'not_found' });
  } catch (e) {
    console.error('members error:', e.message);
    return sendJson(res, 500, { error: 'server_error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`members listening on 127.0.0.1:${PORT}`);
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
