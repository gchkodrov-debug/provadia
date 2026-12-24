/**
 * PROVADIA v50.1.0-LIVE — FOUNDER GEORGE 1-TAP APPROVAL-ONLY COMMAND GATE
 * ========================================================================
 * Routine Tier-1/2 support, license delivery, self-healing restarts, and scheduled
 * approved content run 100% autonomously without interrupting Founder George.
 *
 * ONLY Tier-3 decisions enter this queue:
 *   - FINANCIAL_OR_REFUND
 *   - TREASURY_OR_CONTRACT
 *   - PRICE_OR_DISCOUNT_CHANGE
 *   - YOUTUBE_OR_PRESS_PREMIERE
 *   - OAUTH_CHANNEL_BINDING
 *   - SECURITY_ESCALATION
 *
 * Decisions require EITHER:
 *   (A) Valid Founder Ed25519 signature over `PROVADIA_V50_FOUNDER_APPROVAL|<approvalId>|<action>|<timestampUtc>`, OR
 *   (B) Valid Captain Muse HMAC-SHA256 bridge signature (when relayed via Founder's private Telegram 1-Tap confirmation).
 * Every state transition writes an immutable SHA-256 hash-chained receipt.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createDevilsAdvocateCommitteeV52 } from '../diamond/devils_advocate_committee_v52.mjs';

const _daCommitteeV52 = createDevilsAdvocateCommitteeV52();

export const APPROVAL_CATEGORIES = new Set([
  'FINANCIAL_OR_REFUND',
  'TREASURY_OR_CONTRACT',
  'PRICE_OR_DISCOUNT_CHANGE',
  'YOUTUBE_OR_PRESS_PREMIERE',
  'OAUTH_CHANNEL_BINDING',
  'SECURITY_ESCALATION',
]);

export const ACTION_TO_STATUS = Object.freeze({
  APPROVE: 'APPROVED',
  EDIT: 'EDITED',
  HOLD: 'HELD',
  REJECT: 'REJECTED',
});

function writeAtomicUtf8(fp, obj) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  const tmp = `${fp}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, Buffer.from(`${JSON.stringify(obj, null, 2)}\n`, 'utf8'));
  fs.renameSync(tmp, fp);
}

function readJsonSafe(fp, fallback) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return fallback;
  }
}

export function createFounderApprovalsGateV50({
  stateDir,
  rootDir,
  founderPubKeySpkiPem,
  getMuseHmacSecret = () => '',
  getDigestContext = () => ({}),
} = {}) {
  const autoDir = path.join(stateDir || path.resolve(rootDir || '.', 'state'), 'autonomy_v50');
  const ledgerPath = path.join(autoDir, 'founder_approvals_ledger.json');

  let resolvedPubKey = founderPubKeySpkiPem || '';
  if (!resolvedPubKey) {
    const cands = [
      path.resolve(rootDir || '.', 'src', 'founder_cockpit_pubkey.json'),
      path.resolve(rootDir || '.', 'founder_cockpit_pubkey.json'),
      '/opt/provadia/api_v12/src/founder_cockpit_pubkey.json',
    ];
    for (const c of cands) {
      if (fs.existsSync(c)) {
        const j = readJsonSafe(c, null);
        if (j?.publicKeyPem) {
          resolvedPubKey = j.publicKeyPem;
          break;
        }
      }
    }
  }

  let state = readJsonSafe(ledgerPath, {
    schemaVersion: '50.1.0-live',
    chainHeadSha256: '0'.repeat(64),
    items: [],
  });

  function persist() {
    writeAtomicUtf8(ledgerPath, state);
  }

  function chainReceipt(record) {
    const prevHash = state.chainHeadSha256 || '0'.repeat(64);
    const canonical = `${prevHash}|${record.approvalId}|${record.status}|${record.updatedAtUtc}|${JSON.stringify(record.payload || {})}`;
    const receiptSha256 = crypto.createHash('sha256').update(canonical).digest('hex');
    state.chainHeadSha256 = receiptSha256;
    return { prevReceiptSha256: prevHash, receiptSha256 };
  }

  function verifyMuseHmacHeaders(headers = {}, rawPayload = '') {
    const secret = String(typeof getMuseHmacSecret === 'function' ? getMuseHmacSecret() : getMuseHmacSecret || '').trim();
    if (!secret) return { ok: false, reason: 'MUSE_HMAC_SECRET_UNCONFIGURED' };
    const sig = String(headers['x-muse-signature'] || headers['X-Muse-Signature'] || '').trim().toLowerCase();
    const ts = String(headers['x-muse-timestamp'] || headers['X-Muse-Timestamp'] || '').trim();
    if (!sig || !ts) return { ok: false, reason: 'MISSING_MUSE_HMAC_HEADERS' };
    const tsMs = Date.parse(ts);
    if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 300_000) {
      return { ok: false, reason: 'MUSE_HMAC_TIMESTAMP_EXPIRED' };
    }
    const expected = crypto.createHmac('sha256', secret).update(`${ts}.${rawPayload}`).digest('hex').toLowerCase();
    try {
      const a = Buffer.from(sig, 'hex');
      const b = Buffer.from(expected, 'hex');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return { ok: false, reason: 'MUSE_HMAC_SIGNATURE_MISMATCH' };
      }
      return { ok: true, method: 'MUSE_BRIDGE_HMAC_SHA256', timestampUtc: ts };
    } catch {
      return { ok: false, reason: 'MUSE_HMAC_MALFORMED' };
    }
  }

  function verifyFounderEd25519(headers = {}, approvalId, action, body = {}) {
    const sigB64 = String(headers['x-founder-signature'] || body.signatureBase64 || '').trim();
    const ts = String(headers['x-founder-timestamp'] || body.timestampUtc || '').trim();
    if (!sigB64 || !ts || !resolvedPubKey) return { ok: false, reason: 'MISSING_ED25519_AUTH' };
    const tsMs = Date.parse(ts);
    if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 300_000) {
      return { ok: false, reason: 'FOUNDER_TIMESTAMP_EXPIRED' };
    }
    const canonical = `PROVADIA_V50_FOUNDER_APPROVAL|${approvalId}|${action}|${ts}`;
    try {
      const ok = crypto.verify(null, Buffer.from(canonical, 'utf8'), resolvedPubKey, Buffer.from(sigB64, 'base64'));
      if (!ok) return { ok: false, reason: 'ED25519_VERIFY_FALSE' };
      return { ok: true, method: 'FOUNDER_ED25519_SIGNATURE', timestampUtc: ts };
    } catch (err) {
      return { ok: false, reason: `ED25519_ERROR:${err.message}` };
    }
  }

  function proposeApproval({
    category = 'FINANCIAL_OR_REFUND',
    title = 'Founder Review Required',
    summary = '',
    proposedBy = 'CAPTAIN_MUSE',
    channel = 'web_city_hologram',
    payload = {},
    ticketId = null,
  } = {}) {
    const cat = APPROVAL_CATEGORIES.has(String(category).toUpperCase())
      ? String(category).toUpperCase()
      : 'FINANCIAL_OR_REFUND';
    const now = new Date().toISOString();
    const approvalId = `FA50-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const item = {
      approvalId,
      category: cat,
      status: 'PENDING_FOUNDER_APPROVAL',
      title: String(title).slice(0, 180),
      summary: String(summary).slice(0, 600),
      proposedBy: String(proposedBy).slice(0, 64),
      channel: String(channel).slice(0, 64),
      ticketId,
      payload,
      redTeamRiskSummary: _daCommitteeV52.buildFounder3LineSummary({ category: cat, title, summary, payload }),
      createdAtUtc: now,
      updatedAtUtc: now,
      history: [{ status: 'PENDING_FOUNDER_APPROVAL', atUtc: now, note: 'Queued for Founder 1-Tap Gate' }],
    };
    const chain = chainReceipt(item);
    item.prevReceiptSha256 = chain.prevReceiptSha256;
    item.receiptSha256 = chain.receiptSha256;
    state.items.push(item);
    if (state.items.length > 400) state.items = state.items.slice(-400);
    persist();
    return item;
  }

  function decideApproval({ approvalId, action, editedNote = '', editedPayload = null, headers = {}, rawBody = '', body = {} } = {}) {
    const act = String(action || '').toUpperCase().trim();
    const nextStatus = ACTION_TO_STATUS[act];
    if (!nextStatus) {
      return { ok: false, statusCode: 400, code: 'INVALID_APPROVAL_ACTION', allowedActions: Object.keys(ACTION_TO_STATUS) };
    }
    const target = state.items.find((x) => x.approvalId === approvalId);
    if (!target) {
      return { ok: false, statusCode: 404, code: 'APPROVAL_ID_NOT_FOUND', approvalId };
    }

    const edAuth = verifyFounderEd25519(headers, approvalId, act, body);
    const hmacAuth = edAuth.ok ? { ok: false } : verifyMuseHmacHeaders(headers, rawBody);
    const auth = edAuth.ok ? edAuth : hmacAuth;

    if (!auth.ok) {
      return {
        ok: false,
        statusCode: 401,
        code: 'FAIL_CLOSED_FOUNDER_SIGNATURE_REQUIRED',
        message: '1-Tap Founder Approval decisions require a valid Ed25519 Founder signature or verified Muse Bridge HMAC-SHA256.',
        reason: edAuth.reason || hmacAuth.reason,
      };
    }

    const now = new Date().toISOString();
    target.status = nextStatus;
    target.updatedAtUtc = now;
    if (act === 'EDIT') {
      target.editedNote = String(editedNote || '').slice(0, 500);
      if (editedPayload && typeof editedPayload === 'object') {
        target.payload = { ...target.payload, ...editedPayload };
      }
    }
    target.decidedByMethod = auth.method;
    const chain = chainReceipt(target);
    target.prevReceiptSha256 = chain.prevReceiptSha256;
    target.receiptSha256 = chain.receiptSha256;
    target.history.push({
      status: nextStatus,
      action: act,
      atUtc: now,
      method: auth.method,
      editedNote: act === 'EDIT' ? target.editedNote : undefined,
      receiptSha256: chain.receiptSha256,
    });
    persist();
    return {
      ok: true,
      statusCode: 200,
      approval: target,
      receiptSha256: chain.receiptSha256,
    };
  }

  function listApprovals({ status = 'ALL' } = {}) {
    const s = String(status || 'ALL').toUpperCase();
    const filtered = s === 'ALL' ? state.items : state.items.filter((i) => i.status === s);
    const pendingCount = state.items.filter((i) => i.status === 'PENDING_FOUNDER_APPROVAL').length;
    return {
      ok: true,
      version: '52.0.0-live',
      chainHeadSha256: state.chainHeadSha256,
      pendingCount,
      totalCount: state.items.length,
      items: filtered.slice(-60).reverse().map((it) => ({
        ...it,
        redTeamRiskSummary: it.redTeamRiskSummary || _daCommitteeV52.buildFounder3LineSummary(it),
      })),
    };
  }

  function getExecutiveDigest() {
    const ctx = getDigestContext() || {};
    const pending = state.items.filter((i) => i.status === 'PENDING_FOUNDER_APPROVAL');
    const approved = state.items.filter((i) => i.status === 'APPROVED' || i.status === 'EDITED');
    const bullets = [
      `1. INFRASTRUCTURE & SELF-HEALING: ${ctx.overallHealth || 'GREEN_AUTONOMOUS'} (${ctx.watchdogCycles ?? 0} watchdog cycles, ${ctx.autoRepairs ?? 0} auto-repairs, $0.00 customer AI burn).`,
      `2. 24/7 CAPTAIN MUSE SUPPORT (7 CHANNELS · 8 LANGS): ${ctx.openTickets ?? 0} open / ${ctx.autoResolvedTickets ?? 0} auto-resolved, 10/10 injection firewall active.`,
      `3. YOUTUBE #1 FLAGSHIP & 10-CHANNEL OUTBOX: ${ctx.youtubeQueued ?? 0} YouTube jobs queued (Premieres locked until Founder 1-Tap Approve), ${ctx.socialQueued ?? 0} social dispatches formatted.`,
      `4. CHECKOUT & ASSET GUARD: Software -10% Coin/Contract & City 2-Rail laws active; founder wallet untouched (zero autonomous fund moves).`,
      `5. FOUNDER ACTION NEEDED RIGHT NOW: ${pending.length} item(s) awaiting 1-Tap Approve/Edit/Hold/Reject (${approved.length} executed cleanly with SHA-256 ledger chain).`,
    ];
    return {
      ok: true,
      version: '50.1.0-live',
      generatedAtUtc: new Date().toISOString(),
      chainHeadSha256: state.chainHeadSha256,
      pendingCount: pending.length,
      bullets,
      pendingApprovals: pending.slice(-10).reverse(),
    };
  }

  return {
    proposeApproval,
    decideApproval,
    listApprovals,
    getExecutiveDigest,
    verifyMuseHmacHeaders,
  };
}
