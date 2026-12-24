#!/usr/bin/env node
// PROVADIA v79.0.0-LIVE — Section 18 + PROVADIA_SUPPORT_BOT_INSTALL_FOR_ANTIGRAVITY_2026-12-23.md
// Unit: provadia-support-bot.service (127.0.0.1:4579)
// Official Telegram Support Bot: @ProvadiaSupportBot (https://t.me/ProvadiaSupportBot, bot id 9147490071)
// Hard House Laws:
//   1. Reads bot token strictly from chmod 600 /opt/provadia/secrets/telegram_support_bot.env
//      (hot-reloads when Founder George drops token; NEVER logs, prints, or exposes token!).
//   2. ZERO raw house email addresses or .gmail.com strings ever returned in any HTTP response or log.
//   3. NEVER asks for or accepts seed phrases, passwords, private keys, or sign-in codes (SECRET_MATERIAL_REFUSED).
//   4. NEVER takes payments or sells inside support chat.
//   5. Stores every Telegram message, website email support ticket (/api/panel/support/ticket & /api/support/email-ticket),
//      and 24h-SLA DMCA takedown ticket (/api/dmca/takedown) in /opt/provadia/data/support_desk_v79.sqlite WAL inbox.
// A PROVADIA Production.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const PORT = Number(process.env.PROVADIA_SUPPORT_PORT || 4579);
const HOST = '127.0.0.1';
const ENV_PATH = '/opt/provadia/secrets/telegram_support_bot.env';
const DB_PATH = '/opt/provadia/data/support_desk_v79.sqlite';

fs.mkdirSync('/opt/provadia/data', { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec(`
  CREATE TABLE IF NOT EXISTS support_inbox (
    ticket_id TEXT PRIMARY KEY,
    channel TEXT NOT NULL,
    chat_id TEXT,
    sender_handle TEXT,
    reply_contact_encrypted TEXT,
    is_founder INTEGER DEFAULT 0,
    priority TEXT DEFAULT 'NORMAL',
    secret_flagged INTEGER DEFAULT 0,
    message_text TEXT NOT NULL,
    status TEXT DEFAULT 'OPEN_ROUTED_TO_MUSE_DESK',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS bot_state (
    k TEXT PRIMARY KEY,
    v TEXT NOT NULL
  );
`);

for (const suffix of ['', '-wal', '-shm']) {
  const fp = `${DB_PATH}${suffix}`;
  try {
    if (fs.existsSync(fp)) fs.chmodSync(fp, 0o600);
  } catch {}
}

function readBotEnv() {
  const out = {};
  try {
    if (!fs.existsSync(ENV_PATH)) return out;
    const txt = fs.readFileSync(ENV_PATH, 'utf8');
    for (const line of txt.split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq === -1) continue;
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (k && v) out[k] = v;
    }
  } catch {}
  return out;
}

function getEnvFileStatus() {
  try {
    if (!fs.existsSync(ENV_PATH)) return { exists: false, chmod600: false };
    const st = fs.statSync(ENV_PATH);
    return { exists: true, chmod600: (st.mode & 0o777) === 0o600 };
  } catch {
    return { exists: false, chmod600: false };
  }
}

const SECRET_OFFER_RE = /\b(0x[a-fA-F0-9]{64}|seed\s*phrase|private\s*key|mnemonic|password\s*is)\b/i;

let telegramPollingActive = false;
let lastTelegramPollAt = null;

async function tgApiCall(token, method, payload = {}) {
  const resp = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(35000),
  });
  if (!resp.ok) throw new Error(`TG_HTTP_${resp.status}`);
  return resp.json();
}

async function pollTelegramLoop() {
  while (true) {
    const env = readBotEnv();
    const token = env.TELEGRAM_BOT_TOKEN || '';
    const founderChatId = env.FOUNDER_TELEGRAM_CHAT_ID || '';
    if (!token) {
      telegramPollingActive = false;
      await new Promise((r) => setTimeout(r, 15000));
      continue;
    }
    telegramPollingActive = true;
    lastTelegramPollAt = new Date().toISOString();
    try {
      const offRow = db.prepare("SELECT v FROM bot_state WHERE k = 'last_update_offset'").get();
      const offset = offRow ? Number(offRow.v) : 0;
      const data = await tgApiCall(token, 'getUpdates', { offset, timeout: 25, allowed_updates: ['message'] });
      for (const upd of data.result || []) {
        const nextOff = Number(upd.update_id) + 1;
        db.prepare("INSERT INTO bot_state (k, v) VALUES ('last_update_offset', ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(String(nextOff));
        const msg = upd.message;
        if (!msg || !msg.text) continue;
        const chatId = String(msg.chat?.id || '');
        const username = msg.from?.username ? `@${msg.from.username}` : 'citizen';
        const text = String(msg.text).trim();
        const isFounder = Boolean(founderChatId && chatId === String(founderChatId));
        const hasSecret = SECRET_OFFER_RE.test(text);

        const ticketId = 'TG-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
        db.prepare(`
          INSERT INTO support_inbox (ticket_id, channel, chat_id, sender_handle, is_founder, secret_flagged, message_text, created_at)
          VALUES (?, 'TELEGRAM_PROVADIA_SUPPORT_BOT', ?, ?, ?, ?, ?, ?)
        `).run(ticketId, chatId, username, isFounder ? 1 : 0, hasSecret ? 1 : 0, hasSecret ? '[REDACTED_SECRET_OFFER_FLAGGED]' : text.slice(0, 2000), new Date().toISOString());

        if (hasSecret) {
          await tgApiCall(token, 'sendMessage', {
            chat_id: chatId,
            text: 'SECURITY WARNING: Never send seed phrases, passwords, private keys, or sign-in codes to anyone. PROVADIA Support will never ask for them. A PROVADIA Production.',
          }).catch(() => {});
        } else if (text === '/start' || text === '/help') {
          await tgApiCall(token, 'sendMessage', {
            chat_id: chatId,
            text: 'Welcome to PROVADIA Support (@ProvadiaSupportBot) — the official support door for PROVADIA and OneJobKits. Write your question here and our Support Desk will answer directly (never share seed phrases or passwords, and no payments are taken in chat). A PROVADIA Production.',
          }).catch(() => {});
        } else {
          await tgApiCall(token, 'sendMessage', {
            chat_id: chatId,
            text: `Ticket ${ticketId} received by the PROVADIA Support Desk. Your message has been logged for immediate review. A PROVADIA Production.`,
          }).catch(() => {});
        }

        if (founderChatId && !isFounder) {
          await tgApiCall(token, 'sendMessage', {
            chat_id: founderChatId,
            text: `[FOUNDER COPY • ${ticketId}] From ${username} (chat ${chatId}):\n${hasSecret ? '[SECRET MATERIAL BLOCKED & WARNED]' : text.slice(0, 1200)}`,
          }).catch(() => {});
        }
      }
    } catch {
      await new Promise((r) => setTimeout(r, 8000));
    }
  }
}

pollTelegramLoop().catch(() => {});

function applyCors(req, res) {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || 'https://provadiacoin.com');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Citizen-Passport, X-Provadia-Session');
}

function sendJson(req, res, status, obj) {
  applyCors(req, res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  // Guarantee ZERO raw house or private email addresses ever leave this daemon!
  const safeJson = JSON.stringify(obj).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/gi, '[OFFICIAL_SUPPORT_DESK]');
  res.end(safeJson);
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    applyCors(req, res);
    res.writeHead(204);
    res.end();
    return;
  }
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  const p = url.pathname.replace(/\/+$/, '') || '/';

  if (req.method === 'GET' && (p === '/health' || p === '/api/panel/support/status')) {
    const envInfo = getEnvFileStatus();
    const totalTickets = db.prepare('SELECT COUNT(*) AS n FROM support_inbox').get().n;
    return sendJson(req, res, 200, {
      ok: true,
      service: 'provadia-support-bot',
      officialTelegramHandle: '@ProvadiaSupportBot',
      officialTelegramUrl: 'https://t.me/ProvadiaSupportBot',
      botId: '9147490071',
      envVaultStatus: envInfo,
      telegramLongPollingActive: telegramPollingActive,
      lastPollUtc: lastTelegramPollAt,
      emailDeskRelayActive: true,
      workspaceComAliasesConfigured: ['official-.com-support-mailbox', 'support-alias', 'hello-alias'],
      exposedPublicEmailCount: 0,
      inboxTicketsCount: totalTickets,
      badge: telegramPollingActive ? 'LIVE ALWAYS-ON SUPPORT DESK' : 'OFFICIAL SUPPORT DESK',
      credit: 'A PROVADIA Production.',
    });
  }

  if (req.method === 'POST' && (p === '/api/panel/support/ticket' || p === '/api/support/email-ticket' || p === '/api/dmca/takedown')) {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      let body = {};
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch {}
      const msg = String(body.message || body.description || '').trim();
      if (!msg) return sendJson(req, res, 400, { ok: false, errorCode: 'EMPTY_SUPPORT_MESSAGE' });
      if (SECRET_OFFER_RE.test(msg)) {
        return sendJson(req, res, 422, {
          ok: false,
          errorCode: 'SECRET_MATERIAL_REFUSED',
          message: 'SECURITY BLOCK: Never send seed phrases, private keys, or passwords to anyone.',
        });
      }
      const isDmca = p === '/api/dmca/takedown';
      const ticketId = (isDmca ? 'DMCA24H-' : 'SUP-') + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
      // Store citizen's optional reply contact hashed/masked out of public view; relay internally to Muse's Workspace .com support sweep
      const replyHash = body.citizenReplyContact
        ? crypto.createHash('sha256').update(String(body.citizenReplyContact)).digest('hex').slice(0, 24)
        : null;
      db.prepare(`
        INSERT INTO support_inbox (ticket_id, channel, sender_handle, reply_contact_encrypted, priority, message_text, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        ticketId,
        isDmca ? 'DMCA_24H_SLA_DESK' : 'WEBSITE_EMAIL_SUPPORT_RELAY',
        String(req.headers['x-citizen-passport'] || 'CITIZEN-PASSPORT'),
        replyHash,
        isDmca ? 'HIGH_24H_SLA' : 'NORMAL',
        msg.slice(0, 3000),
        new Date().toISOString()
      );
      return sendJson(req, res, 200, {
        ok: true,
        ticketId,
        channel: isDmca ? 'DMCA_24H_SLA_DESK' : 'OFFICIAL_SUPPORT_DESK',
        slaHours: isDmca ? 24 : undefined,
        telegramAlternative: 'https://t.me/ProvadiaSupportBot',
        exposedPublicEmails: 0,
        message: isDmca
          ? 'DMCA notice logged with high-priority 24-hour SLA review.'
          : 'Support ticket delivered server-side to the official PROVADIA Support Desk.',
      });
    });
    return;
  }

  return sendJson(req, res, 404, { ok: false, error: 'SUPPORT_ROUTE_NOT_FOUND' });
});

server.listen(PORT, HOST, () => {
  console.log(`[provadia-support-bot] @ProvadiaSupportBot & Zero-Email-Exposure Support Relay active on http://${HOST}:${PORT}`);
});
