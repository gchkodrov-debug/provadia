// PROVADIA Sovereign Glass v4.4.1 — Unified Access Law Vault Token & Loopback Verifier
// File: /root/provadia-forge/src/security/access_law_vault_verifier_v441.mjs
//
// Enforces Founder George's Access Law across all public HTTP/RPC daemons (:4572, :4575, :4578, :8577):
//   - Nobody enters or signs in unless Founder George gives them the secret password / permission key.
//   - No stranger flips PAPER/LIVE (strictly role === 'BOSS' only).
//   - No stranger invests in any contract or transacts anything else on the site without permission.
//   - The ONLY public transaction open to an unauthenticated visitor is buying Official PROVADIA Coin
//     (Solana Mainnet File 195 Mint: 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump) directly.
//
// Zero secrets logged, printed, or exposed. A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';

export const OFFICIAL_PROVADIA_COIN_MINT = '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump';
export const OFFICIAL_PROVADIA_SOL_MINT = 'So11111111111111111111111111111111111111112';
export const OFFICIAL_PROVADIA_USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const ACCESS_LAW_VAULT_PATH = '/etc/provadia/sovereign_auth_vault.json';
export const ACCESS_LAW_COOKIE_NAME = 'prv_sovereign_session';

let cachedVaultObj = null;
let cachedVaultMtimeMs = -1;

function base64UrlDecodeBuf(str) {
  const padded = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of String(cookieHeader).split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0) {
      const k = part.slice(0, eq).trim();
      const v = part.slice(eq + 1).trim();
      if (k) out[k] = v;
    }
  }
  return out;
}

function loadVaultReadOnly(vaultPath = ACCESS_LAW_VAULT_PATH) {
  try {
    if (!fs.existsSync(vaultPath)) return null;
    const st = fs.statSync(vaultPath);
    if (!cachedVaultObj || st.mtimeMs !== cachedVaultMtimeMs) {
      cachedVaultObj = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
      cachedVaultMtimeMs = st.mtimeMs;
    }
    return cachedVaultObj;
  } catch {
    return null;
  }
}

export function isStrictLocalLoopbackRequest(req) {
  const rawIp = String(req?.socket?.remoteAddress || '');
  const ip = rawIp.startsWith('::ffff:') ? rawIp.slice(7) : rawIp;
  const isLocalIp = ip === '127.0.0.1' || ip === '::1';
  if (!isLocalIp) return false;
  const hasForwarded = Boolean(
    req?.headers?.['x-forwarded-for'] ||
      req?.headers?.['cf-connecting-ip'] ||
      req?.headers?.['x-real-ip']
  );
  return !hasForwarded;
}

export function extractVaultTokenFromHttpRequest(req) {
  const authHdr = String(req?.headers?.authorization || '').trim();
  if (authHdr.toLowerCase().startsWith('bearer ')) {
    const tok = authHdr.slice(7).trim();
    if (tok.startsWith('PRVSESS.')) return tok;
  }
  const deedHdr = String(req?.headers?.['x-provadia-deed-token'] || '').trim();
  if (deedHdr.startsWith('PRVSESS.')) return deedHdr;
  const sessHdr = String(req?.headers?.['x-provadia-session'] || '').trim();
  if (sessHdr.startsWith('PRVSESS.')) return sessHdr;
  const cookies = parseCookies(req?.headers?.cookie || '');
  if (cookies[ACCESS_LAW_COOKIE_NAME]) {
    const decoded = decodeURIComponent(cookies[ACCESS_LAW_COOKIE_NAME]);
    if (decoded.startsWith('PRVSESS.')) return decoded;
  }
  return '';
}

export function verifyAccessLawVaultToken(rawToken, { vaultPath = ACCESS_LAW_VAULT_PATH, nowMs = Date.now() } = {}) {
  if (!rawToken || typeof rawToken !== 'string' || !rawToken.startsWith('PRVSESS.')) {
    return { valid: false, reason: 'MISSING_SECRET_PASSWORD_SESSION' };
  }
  const parts = rawToken.split('.');
  if (parts.length !== 3) return { valid: false, reason: 'MALFORMED_SESSION_TOKEN' };
  const [, pB64, sB64] = parts;

  const vault = loadVaultReadOnly(vaultPath);
  if (!vault || !vault.hmacSessionKeyHex || vault.hmacSessionKeyHex.length < 64) {
    return { valid: false, reason: 'VAULT_NOT_INITIALIZED' };
  }

  const keyBuf = Buffer.from(vault.hmacSessionKeyHex, 'hex');
  const expectedSig = crypto.createHmac('sha256', keyBuf).update(pB64, 'utf8').digest();
  let actualSig;
  try {
    actualSig = base64UrlDecodeBuf(sB64);
  } catch {
    return { valid: false, reason: 'INVALID_SIGNATURE_ENCODING' };
  }
  if (actualSig.length !== expectedSig.length || !crypto.timingSafeEqual(actualSig, expectedSig)) {
    return { valid: false, reason: 'INVALID_HMAC_SIGNATURE' };
  }

  let payload;
  try {
    payload = JSON.parse(base64UrlDecodeBuf(pB64).toString('utf8'));
  } catch {
    return { valid: false, reason: 'INVALID_SESSION_PAYLOAD' };
  }

  if (!payload || payload.iss !== 'provadia-v29-vault') {
    return { valid: false, reason: 'UNTRUSTED_ISSUER' };
  }
  if (Number(payload.exp || 0) <= nowMs) {
    return { valid: false, reason: 'SESSION_EXPIRED' };
  }

  if (payload.role === 'BOSS') {
    if (!vault.boss || Number(vault.boss.sessionEpoch) !== Number(payload.epoch)) {
      return { valid: false, reason: 'BOSS_EPOCH_ROTATED' };
    }
    return {
      valid: true,
      role: 'BOSS',
      sub: payload.sub,
      label: payload.label || vault.boss.alias || 'Boss',
    };
  }

  if (payload.role === 'FAMILY_MEMBER') {
    const fk = Array.isArray(vault.familyKeys)
      ? vault.familyKeys.find((k) => k.keyId === payload.sub && !k.revoked)
      : null;
    if (!fk) {
      return { valid: false, reason: 'PERMISSION_KEY_REVOKED_OR_MISSING' };
    }
    return {
      valid: true,
      role: 'FAMILY_MEMBER',
      sub: fk.keyId,
      label: fk.label || 'Permitted Guest',
    };
  }

  return { valid: false, reason: 'UNKNOWN_ROLE' };
}

export function verifyAccessLawHttpRequest(req, { requireBoss = false, allowLoopback = true, vaultPath = ACCESS_LAW_VAULT_PATH } = {}) {
  if (allowLoopback && isStrictLocalLoopbackRequest(req)) {
    return { allowed: true, via: 'STRICT_LOCAL_LOOPBACK', role: 'LOOPBACK_INTERNAL' };
  }
  const tok = extractVaultTokenFromHttpRequest(req);
  const ver = verifyAccessLawVaultToken(tok, { vaultPath });
  if (!ver.valid) {
    return {
      allowed: false,
      httpStatus: 403,
      code: 'ERR_ACCESS_LAW_SECRET_PASSWORD_REQUIRED',
      reason: ver.reason,
      allowedPublicAction: `DIRECT_BUY_OFFICIAL_PROVADIA_COIN_ONLY (${OFFICIAL_PROVADIA_COIN_MINT})`,
      message:
        'BOSS UNLOCK REQUIRED (HTTP 403) — Nobody enters, signs in, or invests in any contract or service without Founder permission behind the secret password. Public visitors may only buy Official PROVADIA Coin (9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump) directly.',
    };
  }
  if (requireBoss && ver.role !== 'BOSS') {
    return {
      allowed: false,
      httpStatus: 403,
      code: 'ERR_ACCESS_LAW_BOSS_ONLY',
      reason: 'CALLER_IS_NOT_BOSS',
      callerRole: ver.role,
      message: 'BOSS UNLOCK REQUIRED (HTTP 403) — This switch or contract action belongs strictly to the Founder Boss session.',
    };
  }
  return {
    allowed: true,
    via: 'VAULT_SESSION_VERIFIED',
    role: ver.role,
    sub: ver.sub,
    label: ver.label,
  };
}
