// PROVADIA v81.5.0 Section 12.1 — Loopback-only headless QA session helper.
// File: /root/provadia-forge/scripts/lib/provadia_loopback_qa_session.mjs
//
// Since v81.5.0 the city (/v77-hypercity/) only opens for a server-validated Sovereign Shield session
// (verified OIDC / passkey passport). Headless QA scripts obtain a short-lived QA session instead of
// writing a fake 'provadia_citizen_passport' into sessionStorage:
//
//   import { mintLoopbackQaSession, qaSessionInitSource } from './lib/provadia_loopback_qa_session.mjs';
//   const qa = await mintLoopbackQaSession({ label: 'tools-drawer' });
//   await page.evaluateOnNewDocument(qaSessionInitSource(qa));      // puppeteer
//   // or CDP: Page.addScriptToEvaluateOnNewDocument({ source: qaSessionInitSource(qa) })
//
// How it works: provadia-live-checkout (:4578) writes a fresh random HMAC key (0600) to
//   $PROVADIA_QA_LOOPBACK_HMAC_KEY_PATH (default /opt/provadia/security/qa_loopback_hmac.key)
// on every boot. This helper (run as root on the host) signs a 5-minute single-use token
// `qa1.<ts>.<nonce>.<hmac>` and POSTs it DIRECTLY to http://127.0.0.1:4578 (never through nginx).
// The Shield rejects the token with HTTP 403 whenever X-Forwarded-For / X-Real-IP / Forwarded / Via
// is present, and QA sessions themselves are refused on public ingress (403) — so they only work
// for local static servers whose /api/security/* proxy targets 127.0.0.1:4572 or :4578.
// A PROVADIA Production.

import fs from 'node:fs';
import { computeQaLoopbackToken } from '../../src/security/gate00_auth_lock_v81.mjs';

export const QA_KEY_PATH = process.env.PROVADIA_QA_LOOPBACK_HMAC_KEY_PATH || '/opt/provadia/security/qa_loopback_hmac.key';
export const QA_ISSUER_BASE = process.env.PROVADIA_QA_LOOPBACK_ISSUER || 'http://127.0.0.1:4578';

export function readQaKey(keyPath = QA_KEY_PATH) {
  const hex = fs.readFileSync(keyPath, 'utf8').trim();
  if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error('QA_LOOPBACK_KEY_MALFORMED');
  return Buffer.from(hex, 'hex');
}

export function mintQaToken(keyPath = QA_KEY_PATH) {
  return computeQaLoopbackToken(readQaKey(keyPath));
}

export async function mintLoopbackQaSession({ label = 'qa', worldId = 'v77-hypercity', ttlMs = 2 * 3600 * 1000, keyPath = QA_KEY_PATH, issuerBase = QA_ISSUER_BASE } = {}) {
  const r = await fetch(`${issuerBase}/api/security/sessions/qa-issue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Provadia-QA-Token': mintQaToken(keyPath) },
    body: JSON.stringify({ label, worldId, ttlMs }),
  });
  const d = await r.json().catch(() => ({}));
  if (r.status !== 200 || !d.ok || !d.sessionToken) {
    throw new Error(`QA_LOOPBACK_SESSION_FAILED HTTP ${r.status} ${d.errorCode || ''}`.trim());
  }
  return { sessionToken: d.sessionToken, passportId: d.passportId, sessionNonce: d.sessionNonce, expiresAt: d.expiresAt };
}

// Source string for evaluateOnNewDocument / Page.addScriptToEvaluateOnNewDocument
export function qaSessionInitSource(qa, extraJs = '') {
  return `try{sessionStorage.setItem('provadia_citizen_passport',${JSON.stringify(String(qa.passportId))});` +
    `sessionStorage.setItem('provadia_shield_session',${JSON.stringify(String(qa.sessionToken))});${extraJs}}catch(e){}`;
}
