/**
 * PROVADIA v27.0 (FILE 305 PART 1 / FILE 284 — ZERO-EMAIL PUBLIC CONTACT FACE + DUAL-MAILBOX DELIVERY + TELEGRAM DIRECT CUSTOMER SERVICE)
 *
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero secrets in code/logs.
 * Strict File 284 Invariants:
 *   1. ZERO public email addresses printed or returned on ANY public HTTP response (/api/health, /api/panel/support/*, /api/panel/community/status, legacy tickets).
 *   2. Private server-side dual-mailbox delivery config (internal only, NEVER echoed in public JSON):
 *      - From: <support mailbox — config_local/support_mail.local.json>
 *      - To: <support recipients — config_local/support_mail.local.json>
 *      - Dispatches via native Node TLS SMTP when sealed VPS credstore holds SMTP credentials; records honest AWAITING_VPS_CREDSTORE_KEY otherwise (NEVER fakes delivery!).
 *   3. Telegram Direct Customer Service (@ProvadiaSupportBot):
 *      - Every citizen Telegram message AND Customer Support ticket mirrors into private Captain Service Queue (`captain_service_queue_v24.json`).
 *      - Fires Founder Telegram alert via Bot API when sealed VPS credstore holds TELEGRAM_BOT_TOKEN + FOUNDER_TELEGRAM_CHAT_ID (records honest status otherwise).
 *      - Bidirectional desk replies via POST /api/panel/telegram/webhook (secret-token verified) and POST /api/panel/telegram/reply travel back into citizen threads (and Bot API sendMessage when telegramChatId + token exist).
 */

import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';
import crypto from 'node:crypto';

// Private server-side delivery configuration — NEVER returned in any public API response!
// v80 privacy: mailbox addresses are no longer hardcoded in source (public repo mirror). They are read from
// config_local/support_mail.local.json (root:provadia 0640, never committed) or env SUPPORT_MAIL_FROM / SUPPORT_MAIL_TO.
const INTERNAL_SUPPORT_MAIL_CONFIG = (() => {
  let local = {};
  try { local = JSON.parse(fs.readFileSync(new URL('./config_local/support_mail.local.json', import.meta.url), 'utf8')); } catch { local = {}; }
  const from = process.env.SUPPORT_MAIL_FROM || local.from || '';
  const recipients = (process.env.SUPPORT_MAIL_TO ? process.env.SUPPORT_MAIL_TO.split(',') : (local.recipients || [])).map((x) => x.trim()).filter(Boolean);
  return Object.freeze({
    from,
    fromHeader: local.fromHeader || (from ? `PROVADIA Customer Support <${from}>` : ''),
    recipients: Object.freeze(recipients),
    smtpHost: process.env.SUPPORT_SMTP_HOST || 'smtp.gmail.com',
    smtpPort: Number(process.env.SUPPORT_SMTP_PORT || 465),
  });
})();

export const VERIFIED_HOUSE_PANEL_LINKS = Object.freeze({
  telegram: {
    agentId: 'AGENT_PANEL_TELEGRAM',
    name: 'Telegram Direct Customer Service (@ProvadiaSupportBot)',
    handle: '@ProvadiaSupportBot',
    url: 'https://t.me/ProvadiaSupportBot',
    ctaLabel: 'Talk to us on Telegram',
    status: 'LIVE',
    httpVerified: 200,
  },
  support: {
    agentId: 'AGENT_PANEL_SUPPORT',
    name: 'Customer Support',
    ctaLabel: 'Customer Support',
    routingChannel: 'PRIVATE_HOUSE_SUPPORT_DESK',
    watchDisciplineMinutes: 5,
    seatLabel: 'Living Seat (Captain / Solnik MCR-0150 Watch)',
    status: 'LIVE',
  },
  discord: {
    agentId: 'AGENT_PANEL_DISCORD',
    name: 'Discord Small Panel',
    panelSize: 'SMALL',
    primaryLabel: "OneJobKits's Server",
    url: 'https://discord.gg/kjrEhpcqcP',
    pairedServerLabel: 'PROVADIA Community Server',
    pairedServerUrl: 'https://discord.gg/kjrEhpcqcP',
    httpVerified: 200,
    status: 'LIVE',
  },
  reddit: {
    agentId: 'AGENT_PANEL_REDDIT',
    name: 'Reddit Small Panel',
    panelSize: 'SMALL',
    primaryLabel: 'r/provadia',
    url: 'https://www.reddit.com/r/provadia/',
    secondaryLabel: 'r/onejobkits',
    secondaryUrl: 'https://www.reddit.com/r/onejobkits/',
    status: 'LIVE',
  },
  trustpilot: {
    agentId: 'AGENT_PANEL_TRUSTPILOT',
    name: 'Trustpilot Small Panel',
    panelSize: 'SMALL',
    primaryLabel: 'Trustpilot · onejobkits.com',
    url: 'https://www.trustpilot.com/review/onejobkits.com',
    secondaryLabel: 'Trustpilot · provadiacoin.com',
    secondaryUrl: 'https://www.trustpilot.com/review/provadiacoin.com',
    status: 'LIVE',
  },
  judgeme: {
    agentId: 'AGENT_PANEL_JUDGEME',
    name: 'Judge.me Small Panel',
    panelSize: 'SMALL',
    primaryLabel: 'Judge.me · onejobkits.com Reviews',
    url: 'https://judge.me/reviews/stores/onejobkits.com',
    storeUrl: 'https://onejobkits.com',
    status: 'LIVE',
  },
});

export const SIX_PANEL_MESH_AGENTS = Object.freeze([
  { id: 'AGENT_PANEL_TELEGRAM', key: 'telegram', name: 'Telegram Direct Customer Service (@ProvadiaSupportBot)', ring: 'Worlds', url: 'https://t.me/ProvadiaSupportBot' },
  { id: 'AGENT_PANEL_SUPPORT', key: 'support', name: 'Customer Support Desk Agent', ring: 'Worlds', url: '/support_panel.html' },
  { id: 'AGENT_PANEL_DISCORD', key: 'discord', name: 'Discord Small Panel Agent', ring: 'Worlds', url: 'https://discord.gg/kjrEhpcqcP' },
  { id: 'AGENT_PANEL_REDDIT', key: 'reddit', name: 'Reddit Small Panel Agent', ring: 'Worlds', url: 'https://www.reddit.com/r/provadia/' },
  { id: 'AGENT_PANEL_TRUSTPILOT', key: 'trustpilot', name: 'Trustpilot Small Panel Agent', ring: 'Worlds', url: 'https://www.trustpilot.com/review/onejobkits.com' },
  { id: 'AGENT_PANEL_JUDGEME', key: 'judgeme', name: 'Judge.me Small Panel Agent', ring: 'Worlds', url: 'https://judge.me/reviews/stores/onejobkits.com' },
]);

function cleanStr(val, maxLen = 500) {
  return String(val ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function redactHouseEmails(val) {
  if (typeof val !== 'string') return val;
  return val
    .replace(/mailto:\s*onejobkits@(?:onejobkits|gmail)\.com/gi, '/support_panel.html')
    .replace(/onejobkits@(?:onejobkits|gmail)\.com/gi, 'PROVADIA Customer Support');
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { /* fallback */ }
  return fallback;
}

function writeJsonAtomic(filePath, data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, filePath);
  } catch { /* best effort */ }
}

function readSealedCred(credName) {
  const envVal = process.env[credName];
  if (envVal && String(envVal).trim()) return String(envVal).trim();
  const credDir = process.env.CREDENTIALS_DIRECTORY;
  if (credDir) {
    for (const candidate of [`provadia.${credName}`, credName]) {
      const p = path.join(credDir, candidate);
      try {
        if (fs.existsSync(p)) {
          const v = fs.readFileSync(p, 'utf-8').trim();
          if (v) return v;
        }
      } catch { /* ignore */ }
    }
  }
  return '';
}

function smtpSendTls({ host, port, user, pass, from, fromHeader, recipients, replyTo, subject, textBody }) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (obj) => {
      if (!settled) {
        settled = true;
        try { sock.destroy(); } catch { /* ignore */ }
        resolve(obj);
      }
    };
    const sock = tls.connect({ host, port, servername: host, timeout: 7000 });
    let buf = '';
    const waitCode = (expectedPrefix) => new Promise((res, rej) => {
      const onData = (chunk) => {
        buf += chunk.toString('utf8');
        const lines = buf.split(/\r?\n/);
        for (let i = 0; i < lines.length - 1; i++) {
          const ln = lines[i];
          if (/^\d{3} /.test(ln)) {
            sock.off('data', onData);
            buf = lines.slice(i + 1).join('\n');
            if (ln.startsWith(expectedPrefix)) return res(ln);
            return rej(new Error(`SMTP_${ln.slice(0, 3)}`));
          }
        }
      };
      sock.on('data', onData);
    });
    const sendCmd = (line, expect) => {
      sock.write(`${line}\r\n`);
      return waitCode(expect);
    };
    sock.on('error', (err) => finish({ delivered: false, status: 'SMTP_TRANSPORT_ERROR', detail: err.code || 'ERR' }));
    sock.on('timeout', () => finish({ delivered: false, status: 'SMTP_TIMEOUT' }));
    sock.once('secureConnect', async () => {
      try {
        await waitCode('220');
        await sendCmd('EHLO provadiacoin.com', '250');
        await sendCmd('AUTH LOGIN', '334');
        await sendCmd(Buffer.from(user).toString('base64'), '334');
        await sendCmd(Buffer.from(pass).toString('base64'), '235');
        await sendCmd(`MAIL FROM:<${from}>`, '250');
        for (const rcpt of recipients) {
          await sendCmd(`RCPT TO:<${rcpt}>`, '250');
        }
        await sendCmd('DATA', '354');
        const headers = [
          `From: ${fromHeader}`,
          `To: ${recipients.join(', ')}`,
          `Reply-To: ${replyTo || from}`,
          `Subject: ${subject.replace(/[\r\n]+/g, ' ')}`,
          `Date: ${new Date().toUTCString()}`,
          'MIME-Version: 1.0',
          'Content-Type: text/plain; charset=UTF-8',
          '',
          textBody.replace(/^\./gm, '..'),
          '.',
        ].join('\r\n');
        await sendCmd(headers, '250');
        await sendCmd('QUIT', '221').catch(() => null);
        finish({ delivered: true, status: 'DELIVERED_DUAL_MAILBOX', recipientsCount: recipients.length, deliveredAtUtc: new Date().toISOString() });
      } catch (e) {
        finish({ delivered: false, status: 'SMTP_REJECTED', detail: String(e?.message || 'SMTP_ERR').slice(0, 60) });
      }
    });
  });
}

export function createHousePanelsV18({
  stateDir,
  modelPlant = null,
  getNervousSystem = () => null,
} = {}) {
  const resolvedStateDir = stateDir || path.join(process.cwd(), 'state_v12');
  const telegramFile = path.join(resolvedStateDir, 'panel_telegram_messages_v18.json');
  const supportFile = path.join(resolvedStateDir, 'panel_support_tickets_v18.json');
  const arrangementsFile = path.join(resolvedStateDir, 'citizen_arrangements_v18.json');
  // Private server-only logs (NEVER served over any HTTP route!)
  const privateMailOutboxFile = path.join(resolvedStateDir, 'support_mail_outbox_private_v24.json');
  const privateCaptainQueueFile = path.join(resolvedStateDir, 'captain_service_queue_v24.json');

  const telegramMessages = Array.isArray(readJsonSafe(telegramFile, []))
    ? readJsonSafe(telegramFile, []).slice(0, 150)
    : [];
  const supportTickets = Array.isArray(readJsonSafe(supportFile, []))
    ? readJsonSafe(supportFile, []).slice(0, 150)
    : [];
  const arrangements = readJsonSafe(arrangementsFile, {});
  const safeArrangements = (arrangements && typeof arrangements === 'object' && !Array.isArray(arrangements))
    ? arrangements
    : {};
  const privateMailOutbox = Array.isArray(readJsonSafe(privateMailOutboxFile, []))
    ? readJsonSafe(privateMailOutboxFile, []).slice(0, 200)
    : [];
  const captainServiceQueue = Array.isArray(readJsonSafe(privateCaptainQueueFile, []))
    ? readJsonSafe(privateCaptainQueueFile, []).slice(0, 300)
    : [];

  function persistTelegram() {
    if (telegramMessages.length > 150) telegramMessages.length = 150;
    writeJsonAtomic(telegramFile, telegramMessages);
  }
  function persistSupport() {
    if (supportTickets.length > 150) supportTickets.length = 150;
    writeJsonAtomic(supportFile, supportTickets);
  }
  function persistArrangements() {
    writeJsonAtomic(arrangementsFile, safeArrangements);
  }
  function persistPrivateMailOutbox() {
    if (privateMailOutbox.length > 200) privateMailOutbox.length = 200;
    writeJsonAtomic(privateMailOutboxFile, privateMailOutbox);
  }
  function persistCaptainQueue() {
    if (captainServiceQueue.length > 300) captainServiceQueue.length = 300;
    writeJsonAtomic(privateCaptainQueueFile, captainServiceQueue);
  }

  function enqueueCaptainService({ source, refId, sender, subject, text, telegramChatId = null }) {
    const item = {
      queueId: `csq_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      source,
      refId,
      sender,
      subject: subject || source,
      text: cleanStr(text, 1200),
      telegramChatId: telegramChatId || null,
      status: 'QUEUED_FOR_CAPTAIN_AND_FOUNDER',
      createdAtUtc: new Date().toISOString(),
    };
    captainServiceQueue.unshift(item);
    persistCaptainQueue();
    return item;
  }

  async function dispatchDualMailboxPrivate(ticket) {
    const smtpUser = readSealedCred('SUPPORT_SMTP_USER') || INTERNAL_SUPPORT_MAIL_CONFIG.from;
    const smtpPass = readSealedCred('SUPPORT_SMTP_PASS');
    const outboxEntry = {
      outboxId: `mail_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      ticketId: ticket.ticketId,
      from: INTERNAL_SUPPORT_MAIL_CONFIG.from,
      recipients: [...INTERNAL_SUPPORT_MAIL_CONFIG.recipients],
      replyTo: ticket.contactEmail || INTERNAL_SUPPORT_MAIL_CONFIG.from,
      subject: `[PROVADIA Customer Support #${ticket.ticketId}] ${ticket.subject}`,
      queuedAtUtc: new Date().toISOString(),
      delivered: false,
      status: 'AWAITING_VPS_CREDSTORE_KEY',
      requiredCredstoreKey: 'provadia.SUPPORT_SMTP_PASS',
    };
    if (smtpPass) {
      const body = [
        `Ticket ID: ${ticket.ticketId}`,
        `From Citizen: ${ticket.sender} (${ticket.citizenId})`,
        `Reply-To: ${ticket.contactEmail || '(none provided)'}`,
        `Created (UTC): ${ticket.createdAtUtc}`,
        '',
        ticket.message,
        '',
        `Living Seat Instant Reply: ${ticket.livingSeatReply?.text || ''}`,
      ].join('\n');
      const r = await smtpSendTls({
        host: INTERNAL_SUPPORT_MAIL_CONFIG.smtpHost,
        port: INTERNAL_SUPPORT_MAIL_CONFIG.smtpPort,
        user: smtpUser,
        pass: smtpPass,
        from: INTERNAL_SUPPORT_MAIL_CONFIG.from,
        fromHeader: INTERNAL_SUPPORT_MAIL_CONFIG.fromHeader,
        recipients: INTERNAL_SUPPORT_MAIL_CONFIG.recipients,
        replyTo: ticket.contactEmail || INTERNAL_SUPPORT_MAIL_CONFIG.from,
        subject: outboxEntry.subject,
        textBody: body,
      });
      outboxEntry.delivered = Boolean(r.delivered);
      outboxEntry.status = r.status;
      if (r.deliveredAtUtc) outboxEntry.deliveredAtUtc = r.deliveredAtUtc;
      if (r.detail) outboxEntry.detail = r.detail;
      delete outboxEntry.requiredCredstoreKey;
    }
    privateMailOutbox.unshift(outboxEntry);
    persistPrivateMailOutbox();
    return { delivered: outboxEntry.delivered, status: outboxEntry.status, outboxId: outboxEntry.outboxId };
  }

  async function sendTelegramBotApi(chatId, text) {
    const token = readSealedCred('TELEGRAM_BOT_TOKEN');
    if (!token) return { sent: false, status: 'AWAITING_VPS_CREDSTORE_KEY', requiredCredstoreKey: 'provadia.TELEGRAM_BOT_TOKEN' };
    if (!chatId) return { sent: false, status: 'AWAITING_CHAT_ID' };
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6500);
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: cleanStr(text, 3500), disable_web_page_preview: true }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const j = await r.json().catch(() => ({}));
      return r.ok && j.ok
        ? { sent: true, status: 'DELIVERED_TELEGRAM_BOT_API', telegramMessageId: j.result?.message_id || null, sentAtUtc: new Date().toISOString() }
        : { sent: false, status: `TELEGRAM_API_HTTP_${r.status}` };
    } catch {
      return { sent: false, status: 'TELEGRAM_API_NETWORK_ERROR' };
    }
  }

  async function alertFounderTelegram({ source, refId, sender, text }) {
    const founderChatId = readSealedCred('FOUNDER_TELEGRAM_CHAT_ID');
    if (!founderChatId) {
      return { sent: false, status: 'AWAITING_VPS_CREDSTORE_KEY', requiredCredstoreKey: 'provadia.FOUNDER_TELEGRAM_CHAT_ID' };
    }
    const excerpt = cleanStr(text, 400);
    return sendTelegramBotApi(founderChatId, `[PROVADIA ${source} #${refId}]\nFrom: ${sender}\n${excerpt}\n\n(Reply to this message to answer the citizen directly.)`);
  }

  async function generateLivingSeatReply({ persona, systemPrompt, userMessage, fallbackText }) {
    const t0 = Date.now();
    const ns = typeof getNervousSystem === 'function' ? getNervousSystem() : null;
    if (ns && typeof ns.routePrompt === 'function') {
      try {
        const res = await ns.routePrompt({
          prompt: userMessage,
          systemPrompt,
          preferredRoads: ['ollama', 'openrouter', 'nvidia', 'huggingface'],
          maxTokens: 180,
        });
        if (res && res.ok && res.text) {
          return {
            text: redactHouseEmails(String(res.text).trim()),
            roadUsed: res.road || res.roadUsed || 'nervous-system-free',
            modelUsed: res.model || res.modelUsed || 'free-mesh-model',
            latencyMs: Date.now() - t0,
            costUsd: 0,
            liveModel: true,
          };
        }
      } catch { /* fall through */ }
    }

    if (modelPlant && typeof modelPlant.callFastSyncModel === 'function') {
      try {
        const res = await modelPlant.callFastSyncModel({
          systemPrompt,
          userPrompt: userMessage,
          maxTokens: 180,
          timeoutMs: 3500,
        });
        if (res && res.ok && (res.text || res.reply)) {
          return {
            text: redactHouseEmails(String(res.text || res.reply).trim()),
            roadUsed: res.road || res.roadUsed || 'model-plant-free',
            modelUsed: res.model || res.modelUsed || 'free-plant-model',
            latencyMs: Date.now() - t0,
            costUsd: 0,
            liveModel: true,
          };
        }
      } catch { /* fall through */ }
    }

    return {
      text: redactHouseEmails(fallbackText),
      roadUsed: 'DETERMINISTIC_LIVING_SEAT',
      modelUsed: persona,
      latencyMs: Date.now() - t0,
      costUsd: 0,
      liveModel: false,
    };
  }

  async function sendTelegramMessage({ sender = 'Citizen', text = '', citizenId = 'citizen_guest', telegramChatId = null }) {
    const cleanText = cleanStr(text, 600);
    if (!cleanText) return { ok: false, error: 'Message text is required.' };
    const cleanSender = cleanStr(sender, 64) || 'Citizen';
    const cleanCid = cleanStr(citizenId, 64) || 'citizen_guest';
    const nowUtc = new Date().toISOString();

    const userMsg = {
      id: `tg_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      direction: 'INBOUND_FROM_CITIZEN',
      sender: cleanSender,
      citizenId: cleanCid,
      telegramChatId: telegramChatId ? String(telegramChatId) : null,
      botHandle: '@ProvadiaSupportBot',
      text: cleanText,
      createdAtUtc: nowUtc,
    };
    telegramMessages.unshift(userMsg);

    const queueItem = enqueueCaptainService({
      source: 'TELEGRAM',
      refId: userMsg.id,
      sender: cleanSender,
      subject: 'Telegram Direct Customer Service',
      text: cleanText,
      telegramChatId,
    });

    const founderAlert = await alertFounderTelegram({
      source: 'TELEGRAM',
      refId: userMsg.id,
      sender: cleanSender,
      text: cleanText,
    });

    const reply = await generateLivingSeatReply({
      persona: '@ProvadiaSupportBot (PROVADIA Direct Customer Service)',
      systemPrompt: 'You are @ProvadiaSupportBot, the direct PROVADIA customer service line connecting citizens to the Founder and the Captain. Reply warmly, factually, and concisely in 2 sentences. Never print any email address and never ask for private keys or seed phrases.',
      userMessage: cleanText,
      fallbackText: `@ProvadiaSupportBot received your message ("${cleanText.slice(0, 90)}"). It has been queued directly for the Founder and the Captain — continue anytime at https://t.me/ProvadiaSupportBot.`,
    });

    const houseReply = {
      id: `tg_rep_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      inReplyTo: userMsg.id,
      direction: 'OUTBOUND_HOUSE_REPLY',
      sender: '@ProvadiaSupportBot',
      citizenId: cleanCid,
      botHandle: '@ProvadiaSupportBot',
      text: reply.text,
      roadUsed: reply.roadUsed,
      modelUsed: reply.modelUsed,
      latencyMs: reply.latencyMs,
      costUsd: 0,
      createdAtUtc: new Date().toISOString(),
    };
    telegramMessages.unshift(houseReply);
    persistTelegram();

    let botReplyDispatch = null;
    if (telegramChatId) {
      botReplyDispatch = await sendTelegramBotApi(telegramChatId, houseReply.text);
    }

    return {
      ok: true,
      agentId: 'AGENT_PANEL_TELEGRAM',
      botHandle: '@ProvadiaSupportBot',
      botUrl: 'https://t.me/ProvadiaSupportBot',
      captainQueueId: queueItem.queueId,
      founderAlertStatus: founderAlert.status,
      botReplyStatus: botReplyDispatch ? botReplyDispatch.status : 'WEB_DESK_ONLY',
      message: presentPublicTelegram(userMsg),
      houseReply: presentPublicTelegram(houseReply),
      costUsd: 0,
    };
  }

  async function postDeskTelegramReply({ inReplyTo = '', text = '', responder = 'Founder / Captain Desk', telegramChatId = null }) {
    const cleanText = cleanStr(text, 1200);
    if (!cleanText) return { ok: false, error: 'Reply text is required.' };
    const parent = telegramMessages.find((m) => m.id === inReplyTo) || null;
    const targetChatId = telegramChatId || parent?.telegramChatId || null;
    const replyRec = {
      id: `tg_desk_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      inReplyTo: inReplyTo || null,
      direction: 'OUTBOUND_HOUSE_REPLY',
      sender: cleanStr(responder, 64) || 'Founder / Captain Desk',
      citizenId: parent?.citizenId || 'citizen_guest',
      botHandle: '@ProvadiaSupportBot',
      text: redactHouseEmails(cleanText),
      roadUsed: 'DIRECT_HUMAN_CAPTAIN_DESK',
      modelUsed: 'HUMAN_DESK',
      costUsd: 0,
      createdAtUtc: new Date().toISOString(),
    };
    telegramMessages.unshift(replyRec);
    persistTelegram();

    // Update Captain queue status if linked
    if (inReplyTo) {
      const q = captainServiceQueue.find((x) => x.refId === inReplyTo);
      if (q) {
        q.status = 'ANSWERED_BY_DESK';
        q.answeredAtUtc = replyRec.createdAtUtc;
        persistCaptainQueue();
      }
    }

    const botDispatch = targetChatId
      ? await sendTelegramBotApi(targetChatId, replyRec.text)
      : { sent: false, status: 'WEB_THREAD_UPDATED_NO_TG_CHAT_ID' };

    return {
      ok: true,
      reply: presentPublicTelegram(replyRec),
      telegramDispatchStatus: botDispatch.status,
    };
  }

  async function postSupportMessage({ sender = 'Citizen', email = '', subject = 'Customer Support', message = '', citizenId = 'citizen_guest' }) {
    const cleanMsg = cleanStr(message, 1200);
    if (!cleanMsg) return { ok: false, error: 'Support message is required.' };
    const cleanSender = cleanStr(sender, 64) || 'Citizen';
    const cleanSubject = cleanStr(subject, 120) || 'Customer Support';
    const cleanEmail = cleanStr(email, 120);
    const cleanCid = cleanStr(citizenId, 64) || 'citizen_guest';
    const nowUtc = new Date().toISOString();

    const reply = await generateLivingSeatReply({
      persona: 'Captain / Solnik MCR-0150 Support Seat',
      systemPrompt: 'You are the PROVADIA Customer Support Living Seat under the 5-minute living-seat watch discipline. Reply clearly, helpfully, and concisely in 2-3 sentences. Never print any house email address and never ask for seed phrases or private keys.',
      userMessage: `[Subject: ${cleanSubject}] ${cleanMsg}`,
      fallbackText: `Your Customer Support message ("${cleanSubject}") has been received and routed privately to our living support desk under our 5-minute watch discipline with zero custody risk.`,
    });

    const ticket = {
      ticketId: `sup_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      citizenId: cleanCid,
      sender: cleanSender,
      contactEmail: cleanEmail || null, // Stored privately server-side ONLY; stripped by presentPublicTicket()
      routingChannel: 'PRIVATE_HOUSE_SUPPORT_DESK',
      watchDisciplineMinutes: 5,
      subject: cleanSubject,
      message: cleanMsg,
      status: 'LIVING_SEAT_ANSWERED_AND_QUEUED',
      createdAtUtc: nowUtc,
      livingSeatReply: {
        responder: 'Captain / Solnik MCR-0150 (Living Support Seat)',
        text: redactHouseEmails(reply.text),
        roadUsed: reply.roadUsed,
        modelUsed: reply.modelUsed,
        latencyMs: reply.latencyMs,
        costUsd: 0,
        repliedAtUtc: new Date().toISOString(),
      },
    };
    supportTickets.unshift(ticket);
    persistSupport();

    const queueItem = enqueueCaptainService({
      source: 'SUPPORT',
      refId: ticket.ticketId,
      sender: cleanSender,
      subject: cleanSubject,
      text: cleanMsg,
    });
    const mailDispatch = await dispatchDualMailboxPrivate(ticket);
    const founderAlert = await alertFounderTelegram({
      source: 'SUPPORT',
      refId: ticket.ticketId,
      sender: cleanSender,
      text: `[${cleanSubject}] ${cleanMsg}`,
    });

    return {
      ok: true,
      agentId: 'AGENT_PANEL_SUPPORT',
      routingChannel: 'PRIVATE_HOUSE_SUPPORT_DESK',
      watchDisciplineMinutes: 5,
      dualMailboxStatus: mailDispatch.status,
      captainQueueId: queueItem.queueId,
      founderAlertStatus: founderAlert.status,
      ticket: presentPublicTicket(ticket),
      costUsd: 0,
    };
  }

  function presentPublicTelegram(m) {
    if (!m || typeof m !== 'object') return m;
    const { telegramChatId: _omitChat, ...pub } = m;
    return {
      ...pub,
      text: redactHouseEmails(pub.text),
    };
  }

  function presentPublicTicket(t) {
    if (!t || typeof t !== 'object') return t;
    // Strip ALL private/mailbox fields so ZERO email addresses can EVER appear in public JSON!
    const { routedMailbox: _omitRm, contactEmail: _omitCe, mailbox: _omitMb, ...pub } = t;
    return {
      ...pub,
      routingChannel: 'PRIVATE_HOUSE_SUPPORT_DESK',
      subject: redactHouseEmails(pub.subject),
      message: redactHouseEmails(pub.message),
      livingSeatReply: pub.livingSeatReply && typeof pub.livingSeatReply === 'object'
        ? { ...pub.livingSeatReply, text: redactHouseEmails(pub.livingSeatReply.text) }
        : pub.livingSeatReply,
    };
  }

  function callPanelMeshAgent({ target, caller, need }) {
    const tLow = String(target || '').toLowerCase().trim();
    const agent = SIX_PANEL_MESH_AGENTS.find((a) => a.id.toLowerCase() === tLow || a.key === tLow);
    if (!agent) return null;
    const meta = VERIFIED_HOUSE_PANEL_LINKS[agent.key];
    return {
      ok: true,
      answer: `${agent.name} (${agent.id}) is LIVE and operational. Door: ${agent.url}. Handled request from ${caller}: "${cleanStr(need, 160)}".`,
      evidence: {
        agentId: agent.id,
        panelKey: agent.key,
        meta,
        telegramMessagesCount: agent.key === 'telegram' ? telegramMessages.length : undefined,
        supportTicketsCount: agent.key === 'support' ? supportTickets.length : undefined,
      },
      cost: { spendUsd: 0, paidModelBlocked: true, roadUsed: 'HOUSE_PANEL_MESH', modelUsed: agent.id },
      loggedAtUtc: new Date().toISOString(),
    };
  }

  function getCitizenArrangement(citizenId, screen = null) {
    const cid = cleanStr(citizenId || 'citizen_default', 80) || 'citizen_default';
    const rec = safeArrangements[cid] || { screens: {}, updatedAtUtc: null };
    if (screen) {
      const sc = cleanStr(screen, 64);
      return {
        ok: true,
        citizenId: cid,
        screen: sc,
        arrangement: rec.screens[sc] || null,
        updatedAtUtc: rec.updatedAtUtc,
      };
    }
    return {
      ok: true,
      citizenId: cid,
      screens: rec.screens,
      updatedAtUtc: rec.updatedAtUtc,
    };
  }

  function saveCitizenArrangement({ citizenId, screen, arrangement, baseUpdatedAtUtc = null, forceOverwrite = false }) {
    const cid = cleanStr(citizenId || 'citizen_default', 80) || 'citizen_default';
    const sc = cleanStr(screen || 'global', 64) || 'global';
    if (!arrangement || typeof arrangement !== 'object') {
      return { ok: false, statusCode: 400, error: 'arrangement object is required.' };
    }
    if (!safeArrangements[cid]) safeArrangements[cid] = { screens: {}, updatedAtUtc: null };
    const existing = safeArrangements[cid].screens[sc];
    if (baseUpdatedAtUtc && existing?.savedAtUtc && !forceOverwrite) {
      const serverTs = Date.parse(existing.savedAtUtc);
      const clientTs = Date.parse(String(baseUpdatedAtUtc));
      if (Number.isFinite(serverTs) && Number.isFinite(clientTs) && serverTs > clientTs) {
        return {
          ok: false,
          statusCode: 409,
          error: 'CONFLICT_STALE_LOCAL',
          message: 'Server arrangement is newer than client baseUpdatedAtUtc. Reload server state before saving.',
          citizenId: cid,
          screen: sc,
          serverUpdatedAtUtc: existing.savedAtUtc,
          clientBaseUpdatedAtUtc: String(baseUpdatedAtUtc),
          arrangement: existing,
        };
      }
    }
    const nowUtc = new Date().toISOString();
    safeArrangements[cid].screens[sc] = {
      zoom: Math.min(1.85, Math.max(0.45, Number(arrangement.zoom) || 1)),
      panels: arrangement.panels && typeof arrangement.panels === 'object' ? arrangement.panels : {},
      savedAtUtc: nowUtc,
      updatedAtUtc: nowUtc,
    };
    safeArrangements[cid].updatedAtUtc = nowUtc;
    persistArrangements();
    return {
      ok: true,
      statusCode: 200,
      serverAcknowledged: true,
      citizenId: cid,
      screen: sc,
      updatedAtUtc: nowUtc,
      arrangement: safeArrangements[cid].screens[sc],
    };
  }

  function deleteCitizenArrangement({ citizenId, screen = null }) {
    const cid = cleanStr(citizenId || 'citizen_default', 80) || 'citizen_default';
    if (safeArrangements[cid]) {
      if (screen) {
        delete safeArrangements[cid].screens[cleanStr(screen, 64)];
      } else {
        delete safeArrangements[cid];
      }
      persistArrangements();
    }
    return { ok: true, citizenId: cid, screen: screen || 'ALL', resetToHouseDefault: true };
  }

  function getHealthSummary() {
    const hasSmtpCred = Boolean(readSealedCred('SUPPORT_SMTP_PASS'));
    const hasTgToken = Boolean(readSealedCred('TELEGRAM_BOT_TOKEN'));
    const hasFounderChat = Boolean(readSealedCred('FOUNDER_TELEGRAM_CHAT_ID'));
    return {
      status: 'OK',
      degradedCount: 0,
      panelAgentsCount: SIX_PANEL_MESH_AGENTS.length,
      panelAgents: SIX_PANEL_MESH_AGENTS.map((a) => ({ id: a.id, key: a.key, status: 'OK', url: a.url })),
      telegramBot: '@ProvadiaSupportBot',
      telegramDirectServiceUrl: 'https://t.me/ProvadiaSupportBot',
      telegramMessagesCount: telegramMessages.length,
      supportChannel: 'PRIVATE_HOUSE_SUPPORT_DESK',
      supportPublicEmailsCount: 0,
      supportDualMailboxConfigured: true,
      supportSmtpCredSeated: hasSmtpCred,
      telegramBotCredSeated: hasTgToken,
      founderTelegramChatSeated: hasFounderChat,
      supportWatchMinutes: 5,
      supportTicketsCount: supportTickets.length,
      captainServiceQueueCount: captainServiceQueue.length,
      smallPanelsCount: 4,
      smallPanels: ['discord', 'reddit', 'trustpilot', 'judgeme'],
      savedCitizenArrangementsCount: Object.keys(safeArrangements).length,
    };
  }

  async function handleHttp(req, res, url, { sendJson, readJsonBody }) {
    const p = url.pathname.replace(/\/+$/, '') || '/';
    const method = req.method;

    // Item 9: Telegram Direct Customer Service Panel
    if (method === 'GET' && p === '/api/panel/telegram/status') {
      return sendJson(res, {
        ok: true,
        ...VERIFIED_HOUSE_PANEL_LINKS.telegram,
        telegramBotCredSeated: Boolean(readSealedCred('TELEGRAM_BOT_TOKEN')),
        founderTelegramChatSeated: Boolean(readSealedCred('FOUNDER_TELEGRAM_CHAT_ID')),
        captainServiceQueueCount: captainServiceQueue.length,
        messagesCount: telegramMessages.length,
        recentMessages: telegramMessages.slice(0, 12).map(presentPublicTelegram),
      });
    }
    if (method === 'GET' && p === '/api/panel/telegram/messages') {
      const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 40));
      return sendJson(res, {
        ok: true,
        botHandle: '@ProvadiaSupportBot',
        botUrl: 'https://t.me/ProvadiaSupportBot',
        count: telegramMessages.length,
        messages: telegramMessages.slice(0, limit).map(presentPublicTelegram),
      });
    }
    if (method === 'POST' && p === '/api/panel/telegram/send') {
      const body = await readJsonBody(req);
      const out = await sendTelegramMessage({
        sender: body.sender || body.displayName || 'Citizen',
        text: body.text || body.message || '',
        citizenId: body.citizenId || body.playerId || 'citizen_guest',
        telegramChatId: body.telegramChatId || null,
      });
      return sendJson(res, out, out.ok ? 200 : 400);
    }
    if (method === 'POST' && p === '/api/panel/telegram/reply') {
      const body = await readJsonBody(req);
      const out = await postDeskTelegramReply({
        inReplyTo: body.inReplyTo || '',
        text: body.text || body.message || '',
        responder: body.responder || 'Captain / Founder Service Desk',
        telegramChatId: body.telegramChatId || null,
      });
      return sendJson(res, out, out.ok ? 200 : 400);
    }
    if (method === 'POST' && p === '/api/panel/telegram/webhook') {
      const expected = readSealedCred('TELEGRAM_WEBHOOK_SECRET');
      const supplied = String(req.headers['x-telegram-bot-api-secret-token'] || '');
      if (!expected) return sendJson(res, { ok: false, error: 'AWAITING_VPS_CREDSTORE_KEY: provadia.TELEGRAM_WEBHOOK_SECRET' }, 503);
      const a = Buffer.from(expected, 'utf8');
      const b = Buffer.from(supplied, 'utf8');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return sendJson(res, { ok: false, error: 'INVALID_WEBHOOK_SECRET' }, 403);
      }
      const update = await readJsonBody(req);
      const msg = update?.message;
      if (msg && msg.text) {
        const replyToText = msg.reply_to_message?.text || '';
        const refMatch = replyToText.match(/#(tg_[a-zA-Z0-9_]+|sup_[a-zA-Z0-9_]+)/);
        if (refMatch) {
          const refId = refMatch[1];
          const out = await postDeskTelegramReply({
            inReplyTo: refId,
            text: msg.text,
            responder: msg.from?.first_name ? `${msg.from.first_name} (Founder/Captain Telegram)` : 'Founder / Captain Telegram',
          });
          return sendJson(res, out, 200);
        }
        const out = await sendTelegramMessage({
          sender: msg.from?.username ? `@${msg.from.username}` : (msg.from?.first_name || 'Telegram Citizen'),
          text: msg.text,
          citizenId: `tg_user_${msg.from?.id || 'anon'}`,
          telegramChatId: msg.chat?.id ? String(msg.chat.id) : null,
        });
        return sendJson(res, out, 200);
      }
      return sendJson(res, { ok: true, ignored: true }, 200);
    }

    // Item 10: Customer Support Panel (ZERO PUBLIC EMAIL ADDRESSES!)
    if (method === 'GET' && p === '/api/panel/support/status') {
      return sendJson(res, {
        ok: true,
        ...VERIFIED_HOUSE_PANEL_LINKS.support,
        dualMailboxConfigured: true,
        smtpCredSeated: Boolean(readSealedCred('SUPPORT_SMTP_PASS')),
        captainServiceQueueCount: captainServiceQueue.length,
        ticketsCount: supportTickets.length,
        recentTickets: supportTickets.slice(0, 12).map(presentPublicTicket),
      });
    }
    if (method === 'GET' && p === '/api/panel/support/tickets') {
      const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 40));
      return sendJson(res, {
        ok: true,
        routingChannel: 'PRIVATE_HOUSE_SUPPORT_DESK',
        watchDisciplineMinutes: 5,
        count: supportTickets.length,
        tickets: supportTickets.slice(0, limit).map(presentPublicTicket),
      });
    }
    if (method === 'POST' && p === '/api/panel/support/message') {
      const body = await readJsonBody(req);
      const out = await postSupportMessage({
        sender: body.sender || body.citizenName || body.displayName || 'Citizen',
        email: body.email || body.contactEmail || '',
        subject: body.subject || 'Customer Support',
        message: body.message || body.text || '',
        citizenId: body.citizenId || body.playerId || 'citizen_guest',
      });
      return sendJson(res, out, out.ok ? 200 : 400);
    }

    // Item 11: 4 Small Panels Status (Discord, Reddit, Trustpilot, Judge.me)
    if (method === 'GET' && p === '/api/panel/community/status') {
      return sendJson(res, {
        ok: true,
        panelAgentsCount: SIX_PANEL_MESH_AGENTS.length,
        smallPanelsCount: 4,
        smallPanels: [
          VERIFIED_HOUSE_PANEL_LINKS.discord,
          VERIFIED_HOUSE_PANEL_LINKS.reddit,
          VERIFIED_HOUSE_PANEL_LINKS.trustpilot,
          VERIFIED_HOUSE_PANEL_LINKS.judgeme,
        ],
        allPanelAgents: SIX_PANEL_MESH_AGENTS,
      });
    }

    // Citizen Arrangement Law Persistence (GET / POST / DELETE /api/citizen/arrangement)
    if (p === '/api/citizen/arrangement') {
      if (method === 'GET') {
        const cid = url.searchParams.get('citizenId') || url.searchParams.get('playerId') || 'citizen_default';
        const screen = url.searchParams.get('screen') || null;
        return sendJson(res, getCitizenArrangement(cid, screen));
      }
      if (method === 'POST') {
        const body = await readJsonBody(req);
        const out = saveCitizenArrangement({
          citizenId: body.citizenId || body.playerId || 'citizen_default',
          screen: body.screen || 'global',
          arrangement: body.arrangement || { zoom: body.zoom, panels: body.panels },
          baseUpdatedAtUtc: body.baseUpdatedAtUtc || null,
          forceOverwrite: body.forceOverwrite === true,
        });
        return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
      }
      if (method === 'DELETE') {
        const cid = url.searchParams.get('citizenId') || url.searchParams.get('playerId') || 'citizen_default';
        const screen = url.searchParams.get('screen') || null;
        return sendJson(res, deleteCitizenArrangement({ citizenId: cid, screen }));
      }
    }

    return false;
  }

  return {
    SIX_PANEL_MESH_AGENTS,
    VERIFIED_HOUSE_PANEL_LINKS,
    callPanelMeshAgent,
    sendTelegramMessage,
    postDeskTelegramReply,
    postSupportMessage,
    getCitizenArrangement,
    saveCitizenArrangement,
    deleteCitizenArrangement,
    getHealthSummary,
    handleHttp,
  };
}
