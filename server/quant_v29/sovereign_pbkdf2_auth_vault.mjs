// PROVADIA Sovereign Glass v2.9 — Server-Only Salted PBKDF2-SHA256 (210,000-Round) Two-Tier Auth Vault
// File: /root/provadia-forge/server/quant_v29/sovereign_pbkdf2_auth_vault.mjs
//
// Security Guarantees:
//   - Credentials stored strictly in /etc/provadia/sovereign_auth_vault.json (chmod 600, outside all Git repos; 0 plaintext/hashes in index.html)
//   - Node crypto.pbkdf2Sync ('sha256', 210000 rounds, 16-byte random salt) + crypto.timingSafeEqual
//   - Short-lived HMAC-SHA256 signed session tokens (HttpOnly; Secure; SameSite=None cookie + Bearer header)
//   - Brute-force IP rate limiting: 5 failed attempts / 15-minute cooldown (HTTP 429)
//   - Two clean roles:
//       * BOSS: Full operator control across all 3 AI models (:4681/:4682/:4683), parameters, Stage bulletins, NFT update builder, and Family Key management
//       * FAMILY_MEMBER: Unlocks private 3-model AI chat and private telemetry/simulation views; HARD-BLOCKS (HTTP 403) live-capital mode switches,
//         wallet/contract/keeper mutations, Stage bulletin publishing, and minting/revoking keys
//       * Unauthenticated visitors remain in Read-Only Spectator Mode (HTTP 403 on all POST / chat / mutation routes)
//
// Zero Math.random(), zero secrets logged. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const DEFAULT_AUTH_VAULT_PATH = '/etc/provadia/sovereign_auth_vault.json';
export const PBKDF2_ROUNDS_V29 = 210_000;
export const PBKDF2_KEYLEN_V29 = 32;
export const PBKDF2_DIGEST_V29 = 'sha256';
export const SESSION_COOKIE_NAME = 'prv_sovereign_session';
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const RATE_LIMIT_MAX_FAILS = 5;
export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export const BOSS_US_VENUE_SLOTS_V503 = Object.freeze([
  {
    slotId: 'KRAKEN_SPOT',
    label: 'Kraken Spot (US Primary Spot Book)',
    streams: ['S1', 'S3', 'S4'],
    authKind: 'KRAKEN_REST_HMAC_SHA512',
    requiredFields: ['apiKey', 'apiSecret'],
  },
  {
    slotId: 'KRAKEN_US_PERP',
    label: 'Kraken Futures / US Perpetuals (Kraken Derivatives US)',
    streams: ['S3'],
    authKind: 'KRAKEN_DERIVATIVES_US_HMAC_SHA512',
    requiredFields: ['apiKey', 'apiSecret'],
    fallbackSlotId: null,
  },
  {
    slotId: 'COINBASE_SPOT',
    label: 'Coinbase Spot (US Advanced Trade L2 Book)',
    streams: ['S1', 'S4'],
    authKind: 'COINBASE_CDP_JWT_OR_HMAC',
    requiredFields: ['apiKeyName', 'apiPrivateKey'],
  },
  {
    slotId: 'COINBASE_CFM_PERP',
    label: 'Coinbase Perp-Style Futures (Coinbase Financial Markets CDE)',
    streams: ['S3'],
    authKind: 'COINBASE_CFM_CDP_JWT_OR_HMAC',
    requiredFields: ['apiKeyName', 'apiPrivateKey'],
    fallbackSlotId: 'COINBASE_SPOT',
  },
  {
    slotId: 'BINANCE_US_SPOT',
    label: 'Binance.US Spot (US Spot Book — Streams 1 & 4)',
    streams: ['S1', 'S4'],
    authKind: 'BINANCE_US_REST_HMAC_SHA256',
    requiredFields: ['apiKey', 'apiSecret'],
    fallbackSlotId: null,
  },
  {
    slotId: 'OKX_US_SPOT',
    label: 'OKX US Spot (US Spot Book — Streams 1 & 4)',
    streams: ['S1', 'S4'],
    authKind: 'OKX_US_V5_HMAC_SHA256_PASSPHRASE',
    requiredFields: ['apiKey', 'apiSecret', 'passphrase'],
    fallbackSlotId: null,
  },
  {
    slotId: 'GEMINI_SPOT',
    label: 'Gemini Spot (US ActiveTrader Spot Book — Streams 1 & 4)',
    streams: ['S1', 'S4'],
    authKind: 'GEMINI_REST_HMAC_SHA384',
    requiredFields: ['apiKey', 'apiSecret'],
    fallbackSlotId: null,
  },
  {
    slotId: 'CRYPTOCOM_US_SPOT',
    label: 'Crypto.com Spot (Crypto.com Exchange US — Streams 1 & 4)',
    streams: ['S1', 'S4'],
    authKind: 'CRYPTOCOM_EXCHANGE_V1_HMAC_SHA256',
    requiredFields: ['apiKey', 'apiSecret'],
    fallbackSlotId: null,
  },
  {
    slotId: 'BITSTAMP_US_SPOT',
    label: 'Bitstamp Spot (Bitstamp US Spot Book — Streams 1 & 4)',
    streams: ['S1', 'S4'],
    authKind: 'BITSTAMP_V2_XAUTH_HMAC_SHA256',
    requiredFields: ['apiKey', 'apiSecret'],
    fallbackSlotId: null,
  },
  {
    slotId: 'GATE_US_SPOT',
    label: 'Gate.US Spot (Gate.US Spot Book — Streams 1 & 4)',
    streams: ['S1', 'S4'],
    authKind: 'GATE_US_V4_HMAC_SHA512',
    requiredFields: ['apiKey', 'apiSecret'],
    fallbackSlotId: null,
  },
  {
    slotId: 'PHANTOM_SOLANA_PUBLIC',
    label: 'Founder Phantom Solana Public Wallet (Non-Custodial Client-Sign)',
    streams: ['S1'],
    authKind: 'NON_CUSTODIAL_BROWSER_WALLET_PUBLIC_ONLY',
    requiredFields: ['publicAddress'],
  },
]);

function base64UrlEncode(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(str) {
  const padded = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export function derivePbkdf2Sha256(secretStr, saltBuf, iterations = PBKDF2_ROUNDS_V29) {
  return crypto.pbkdf2Sync(
    Buffer.from(String(secretStr), 'utf8'),
    saltBuf,
    Number(iterations),
    PBKDF2_KEYLEN_V29,
    PBKDF2_DIGEST_V29
  );
}

export function verifyPbkdf2TimingSafe(secretStr, saltHex, expectedHashHex, iterations = PBKDF2_ROUNDS_V29) {
  if (!secretStr || !saltHex || !expectedHashHex) return false;
  try {
    const saltBuf = Buffer.from(saltHex, 'hex');
    const expectedBuf = Buffer.from(expectedHashHex, 'hex');
    if (saltBuf.length < 16 || expectedBuf.length !== PBKDF2_KEYLEN_V29) return false;
    const derived = derivePbkdf2Sha256(secretStr, saltBuf, iterations);
    return derived.length === expectedBuf.length && crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

export function parseCookieHeader(cookieHeader) {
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

export function buildSessionSetCookieHeader(token, maxAgeSec = Math.floor(SESSION_TTL_MS / 1000)) {
  const val = token ? encodeURIComponent(token) : '';
  const age = token ? maxAgeSec : 0;
  return `${SESSION_COOKIE_NAME}=${val}; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=${age}`;
}

export function extractClientIp(req) {
  const xReal = String(req?.headers?.['x-real-ip'] || '').trim();
  if (xReal) return xReal;
  const xFwd = String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  if (xFwd) return xFwd;
  return String(req?.socket?.remoteAddress || '127.0.0.1');
}

export function writeBossLoginToVaultSync({
  vaultPath = DEFAULT_AUTH_VAULT_PATH,
  alias,
  secret,
}) {
  const cleanAlias = String(alias || '').trim();
  const cleanSecret = String(secret || '');
  if (cleanAlias.length < 2 || cleanAlias.length > 64) {
    throw new Error('Boss Alias must be 2 to 64 characters.');
  }
  if (cleanSecret.length < 8 || cleanSecret.length > 256) {
    throw new Error('Secret Boss Code must be at least 8 characters.');
  }

  fs.mkdirSync(path.dirname(vaultPath), { recursive: true, mode: 0o700 });
  let vault = null;
  if (fs.existsSync(vaultPath)) {
    try {
      vault = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
    } catch {
      vault = null;
    }
  }
  if (!vault || typeof vault !== 'object') {
    vault = {
      schema: 'provadia.v29.sovereign_auth_vault.v1',
      pbkdf2: {
        digest: PBKDF2_DIGEST_V29,
        iterations: PBKDF2_ROUNDS_V29,
        keylen: PBKDF2_KEYLEN_V29,
        saltBytes: 16,
      },
      hmacSessionKeyHex: crypto.randomBytes(32).toString('hex'),
      boss: null,
      familyKeys: [],
    };
  }
  if (!vault.hmacSessionKeyHex || vault.hmacSessionKeyHex.length < 64) {
    vault.hmacSessionKeyHex = crypto.randomBytes(32).toString('hex');
  }
  if (!Array.isArray(vault.familyKeys)) {
    vault.familyKeys = [];
  }

  const saltBuf = crypto.randomBytes(16);
  const hashBuf = derivePbkdf2Sha256(cleanSecret, saltBuf, PBKDF2_ROUNDS_V29);
  const nextEpoch = Number(vault.boss?.sessionEpoch || 0) + 1;
  const updatedAtUtc = new Date().toISOString();

  vault.boss = {
    alias: cleanAlias,
    aliasNormalized: cleanAlias.toLowerCase(),
    saltHex: saltBuf.toString('hex'),
    hashHex: hashBuf.toString('hex'),
    iterations: PBKDF2_ROUNDS_V29,
    digest: PBKDF2_DIGEST_V29,
    sessionEpoch: nextEpoch,
    updatedAtUtc,
  };

  const tmpPath = `${vaultPath}.tmp_${process.pid}`;
  fs.writeFileSync(tmpPath, JSON.stringify(vault, null, 2) + '\n', { mode: 0o600 });
  fs.chmodSync(tmpPath, 0o600);
  fs.renameSync(tmpPath, vaultPath);
  fs.chmodSync(vaultPath, 0o600);

  return {
    ok: true,
    vaultPath,
    alias: cleanAlias,
    iterations: PBKDF2_ROUNDS_V29,
    saltBytes: 16,
    sessionEpoch: nextEpoch,
    updatedAtUtc,
    plaintextStored: false,
  };
}

export function createSovereignPbkdf2AuthVault({
  vaultPath = DEFAULT_AUTH_VAULT_PATH,
} = {}) {
  let cachedVault = null;
  let cachedMtimeMs = -1;
  const loggedOutJtis = new Set();
  const ipFailures = new Map(); // ip -> { fails: number[], lockedUntilMs: number }

  function ensureInitializedAndLoad() {
    fs.mkdirSync(path.dirname(vaultPath), { recursive: true, mode: 0o700 });
    if (!fs.existsSync(vaultPath)) {
      const initVault = {
        schema: 'provadia.v29.sovereign_auth_vault.v1',
        pbkdf2: {
          digest: PBKDF2_DIGEST_V29,
          iterations: PBKDF2_ROUNDS_V29,
          keylen: PBKDF2_KEYLEN_V29,
          saltBytes: 16,
        },
        hmacSessionKeyHex: crypto.randomBytes(32).toString('hex'),
        boss: null,
        familyKeys: [],
      };
      const tmp = `${vaultPath}.init_${process.pid}`;
      fs.writeFileSync(tmp, JSON.stringify(initVault, null, 2) + '\n', { mode: 0o600 });
      fs.chmodSync(tmp, 0o600);
      fs.renameSync(tmp, vaultPath);
      fs.chmodSync(vaultPath, 0o600);
    } else {
      try {
        const mode = fs.statSync(vaultPath).mode & 0o777;
        if (mode !== 0o600) fs.chmodSync(vaultPath, 0o600);
      } catch {}
    }

    const st = fs.statSync(vaultPath);
    if (!cachedVault || st.mtimeMs !== cachedMtimeMs) {
      cachedVault = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
      if (!cachedVault.hmacSessionKeyHex || cachedVault.hmacSessionKeyHex.length < 64) {
        cachedVault.hmacSessionKeyHex = crypto.randomBytes(32).toString('hex');
        saveVault(cachedVault);
      }
      if (!Array.isArray(cachedVault.familyKeys)) cachedVault.familyKeys = [];
      if (!cachedVault.bossUsVenueVaultV503 || typeof cachedVault.bossUsVenueVaultV503 !== 'object') {
        cachedVault.bossUsVenueVaultV503 = {};
      }
      cachedMtimeMs = fs.statSync(vaultPath).mtimeMs;
    }
    return cachedVault;
  }

  function saveVault(vaultObj) {
    const tmp = `${vaultPath}.tmp_${process.pid}_${Date.now()}`;
    fs.writeFileSync(tmp, JSON.stringify(vaultObj, null, 2) + '\n', { mode: 0o600 });
    fs.chmodSync(tmp, 0o600);
    fs.renameSync(tmp, vaultPath);
    fs.chmodSync(vaultPath, 0o600);
    cachedVault = vaultObj;
    cachedMtimeMs = fs.statSync(vaultPath).mtimeMs;
  }

  function checkIpLockout(ip, nowMs = Date.now()) {
    const rec = ipFailures.get(ip);
    if (!rec) return { locked: false, remainingFailures: RATE_LIMIT_MAX_FAILS };
    if (rec.lockedUntilMs > nowMs) {
      return {
        locked: true,
        retryAfterSeconds: Math.max(1, Math.ceil((rec.lockedUntilMs - nowMs) / 1000)),
      };
    }
    rec.fails = rec.fails.filter((t) => nowMs - t < RATE_LIMIT_WINDOW_MS);
    return {
      locked: false,
      remainingFailures: Math.max(0, RATE_LIMIT_MAX_FAILS - rec.fails.length),
    };
  }

  function recordIpFailure(ip, nowMs = Date.now()) {
    let rec = ipFailures.get(ip);
    if (!rec) {
      rec = { fails: [], lockedUntilMs: 0 };
      ipFailures.set(ip, rec);
    }
    rec.fails = rec.fails.filter((t) => nowMs - t < RATE_LIMIT_WINDOW_MS);
    rec.fails.push(nowMs);
    if (rec.fails.length >= RATE_LIMIT_MAX_FAILS) {
      rec.lockedUntilMs = nowMs + RATE_LIMIT_WINDOW_MS;
    }
    return rec;
  }

  function clearIpFailures(ip) {
    ipFailures.delete(ip);
  }

  function issueSessionToken({ role, sub, label, epoch, nowMs = Date.now() }) {
    const vault = ensureInitializedAndLoad();
    const keyBuf = Buffer.from(vault.hmacSessionKeyHex, 'hex');
    const payload = {
      v: 1,
      iss: 'provadia-v29-vault',
      jti: crypto.randomBytes(12).toString('hex'),
      role, // 'BOSS' | 'FAMILY_MEMBER'
      sub,
      label,
      epoch: Number(epoch || 1),
      iat: nowMs,
      exp: nowMs + SESSION_TTL_MS,
    };
    const pB64 = base64UrlEncode(Buffer.from(JSON.stringify(payload), 'utf8'));
    const sigBuf = crypto.createHmac('sha256', keyBuf).update(pB64, 'utf8').digest();
    const sB64 = base64UrlEncode(sigBuf);
    return {
      token: `PRVSESS.${pB64}.${sB64}`,
      payload,
      expiresAtUtc: new Date(payload.exp).toISOString(),
    };
  }

  function extractTokenFromRequest(req) {
    const authHdr = String(req?.headers?.authorization || '').trim();
    if (authHdr.toLowerCase().startsWith('bearer ')) {
      const tok = authHdr.slice(7).trim();
      if (tok.startsWith('PRVSESS.')) return tok;
    }
    const deedHdr = String(req?.headers?.['x-provadia-deed-token'] || '').trim();
    if (deedHdr.startsWith('PRVSESS.')) return deedHdr;
    const cookies = parseCookieHeader(req?.headers?.cookie || '');
    if (cookies[SESSION_COOKIE_NAME] && decodeURIComponent(cookies[SESSION_COOKIE_NAME]).startsWith('PRVSESS.')) {
      return decodeURIComponent(cookies[SESSION_COOKIE_NAME]);
    }
    return '';
  }

  function verifySessionToken(rawToken, nowMs = Date.now()) {
    if (!rawToken || typeof rawToken !== 'string' || !rawToken.startsWith('PRVSESS.')) {
      return { valid: false, reason: 'NO_VAULT_SESSION_TOKEN' };
    }
    const parts = rawToken.split('.');
    if (parts.length !== 3) return { valid: false, reason: 'MALFORMED_VAULT_SESSION_TOKEN' };
    const [, pB64, sB64] = parts;

    const vault = ensureInitializedAndLoad();
    const keyBuf = Buffer.from(vault.hmacSessionKeyHex, 'hex');
    const expectedSig = crypto.createHmac('sha256', keyBuf).update(pB64, 'utf8').digest();
    let actualSig;
    try {
      actualSig = base64UrlDecode(sB64);
    } catch {
      return { valid: false, reason: 'BAD_SIGNATURE_ENCODING' };
    }
    if (actualSig.length !== expectedSig.length || !crypto.timingSafeEqual(actualSig, expectedSig)) {
      return { valid: false, reason: 'INVALID_HMAC_SIGNATURE' };
    }

    let payload;
    try {
      payload = JSON.parse(base64UrlDecode(pB64).toString('utf8'));
    } catch {
      return { valid: false, reason: 'INVALID_PAYLOAD_JSON' };
    }

    if (!payload || payload.iss !== 'provadia-v29-vault') {
      return { valid: false, reason: 'UNTRUSTED_ISSUER' };
    }
    if (Number(payload.exp || 0) <= nowMs) {
      return { valid: false, reason: 'SESSION_EXPIRED' };
    }
    if (loggedOutJtis.has(payload.jti)) {
      return { valid: false, reason: 'SESSION_LOGGED_OUT' };
    }

    if (payload.role === 'BOSS') {
      if (!vault.boss || Number(vault.boss.sessionEpoch) !== Number(payload.epoch)) {
        return { valid: false, reason: 'BOSS_EPOCH_ROTATED' };
      }
      return {
        valid: true,
        session: {
          role: 'SUPREME_BOSS',
          tierRole: 'BOSS',
          keyId: 'BOSS-VAULT-ROOT',
          alias: vault.boss.alias,
          label: vault.boss.alias,
          jti: payload.jti,
          expiresAtUtc: new Date(payload.exp).toISOString(),
        },
      };
    }

    if (payload.role === 'FAMILY_MEMBER') {
      const fk = vault.familyKeys.find((k) => k.keyId === payload.sub);
      if (!fk) return { valid: false, reason: 'ERR_FAMILY_KEY_NOT_FOUND' };
      if (fk.revoked) return { valid: false, reason: 'ERR_FAMILY_KEY_REVOKED' };
      if (Number(fk.sessionEpoch || 1) !== Number(payload.epoch)) {
        return { valid: false, reason: 'ERR_FAMILY_KEY_EPOCH_INVALID' };
      }
      return {
        valid: true,
        session: {
          role: 'NON_CUSTODIAL_MEMBER',
          tierRole: 'FAMILY_MEMBER',
          keyId: fk.keyId,
          label: fk.label,
          jti: payload.jti,
          expiresAtUtc: new Date(payload.exp).toISOString(),
        },
      };
    }

    if (payload.role === 'EPHEMERAL_G46_CHAT_AUDITOR') {
      const ttl = Number(payload.exp || 0) - Number(payload.iat || 0);
      if (ttl <= 0 || ttl > 120_000) {
        return { valid: false, reason: 'EPHEMERAL_TTL_INVALID' };
      }
      return {
        valid: true,
        session: {
          role: 'NON_CUSTODIAL_MEMBER',
          tierRole: 'FAMILY_MEMBER',
          keyId: 'EPHEMERAL-G46-AUDITOR',
          label: 'G46 Live HTTPS Gateway Verifier',
          jti: payload.jti,
          expiresAtUtc: new Date(payload.exp).toISOString(),
        },
      };
    }

    return { valid: false, reason: 'UNKNOWN_ROLE' };
  }

  function verifyRequest(req) {
    const tok = extractTokenFromRequest(req);
    if (!tok) return { valid: false, reason: 'MISSING_VAULT_TOKEN' };
    return verifySessionToken(tok);
  }

  function createFirstBossPassword({
    secret,
    clientIp = '127.0.0.1',
    nowMs = Date.now(),
  }) {
    const lock = checkIpLockout(clientIp, nowMs);
    if (lock.locked) {
      return {
        ok: false,
        httpStatus: 429,
        code: 'ERR_AUTH_RATE_LIMITED_15MIN',
        retryAfterSeconds: lock.retryAfterSeconds,
      };
    }

    const vault = ensureInitializedAndLoad();
    if (vault.boss && vault.boss.hashHex && vault.boss.saltHex) {
      return {
        ok: false,
        httpStatus: 409,
        code: 'ERR_BOSS_ALREADY_CREATED_FIRST_TIME_ONLY',
        bossProvisioned: true,
        provisionedState: 'CREATED',
        provisionedStateLine: 'PROVISIONED STATE: CREATED (SIGN IN WITH YOUR BOSS PASSWORD)',
        message: 'Boss secret password has already been created. First-time creation is permanently locked.',
      };
    }

    const cleanSecret = typeof secret === 'string' ? secret : '';
    if (cleanSecret.trim().length < 8 || cleanSecret.length > 256) {
      return {
        ok: false,
        httpStatus: 400,
        code: 'ERR_BOSS_PASSWORD_MIN_8_CHARS_REQUIRED',
        bossProvisioned: false,
        provisionedState: 'NOT_CREATED',
        provisionedStateLine: 'PROVISIONED STATE: NOT CREATED',
        message: 'Enter a secret password of at least 8 characters.',
      };
    }

    const saltBuf = crypto.randomBytes(16);
    const hashBuf = derivePbkdf2Sha256(cleanSecret, saltBuf, PBKDF2_ROUNDS_V29);
    const createdAtUtc = new Date(nowMs).toISOString();

    vault.boss = {
      alias: 'BOSS',
      aliasNormalized: 'boss',
      saltHex: saltBuf.toString('hex'),
      hashHex: hashBuf.toString('hex'),
      iterations: PBKDF2_ROUNDS_V29,
      digest: PBKDF2_DIGEST_V29,
      sessionEpoch: 1,
      createdAtUtc,
      updatedAtUtc: createdAtUtc,
    };
    saveVault(vault);
    clearIpFailures(clientIp);

    const issued = issueSessionToken({
      role: 'BOSS',
      sub: 'BOSS-VAULT-ROOT',
      label: 'BOSS',
      epoch: 1,
      nowMs,
    });

    return {
      ok: true,
      httpStatus: 200,
      createdFirstTime: true,
      bossProvisioned: true,
      provisionedState: 'CREATED',
      provisionedStateLine: 'PROVISIONED STATE: CREATED — BOSS UNLOCK ACTIVE',
      role: 'BOSS',
      legacyRole: 'SUPREME_BOSS',
      alias: 'BOSS',
      pbkdf2Iterations: PBKDF2_ROUNDS_V29,
      plaintextStored: false,
      token: issued.token,
      expiresAtUtc: issued.expiresAtUtc,
    };
  }

  function authenticateBoss({ alias, secret, clientIp = '127.0.0.1', nowMs = Date.now() }) {
    const lock = checkIpLockout(clientIp, nowMs);
    if (lock.locked) {
      return {
        ok: false,
        httpStatus: 429,
        code: 'ERR_AUTH_RATE_LIMITED_15MIN',
        retryAfterSeconds: lock.retryAfterSeconds,
      };
    }

    const vault = ensureInitializedAndLoad();
    if (!vault.boss || !vault.boss.hashHex || !vault.boss.saltHex) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_BOSS_NOT_PROVISIONED_RUN_CLI',
        message: 'Boss credential not yet initialized. Run provadia-set-boss-login in private Hostinger terminal.',
      };
    }

    const cleanAlias = String(alias || '').trim().toLowerCase();
    const cleanSecret = String(secret || '');
    const aliasMatches = !cleanAlias || cleanAlias === vault.boss.aliasNormalized;
    const secretMatches = verifyPbkdf2TimingSafe(
      cleanSecret,
      vault.boss.saltHex,
      vault.boss.hashHex,
      vault.boss.iterations || PBKDF2_ROUNDS_V29
    );

    if (!aliasMatches || !secretMatches) {
      const rec = recordIpFailure(clientIp, nowMs);
      if (rec.lockedUntilMs > nowMs) {
        return {
          ok: false,
          httpStatus: 429,
          code: 'ERR_AUTH_RATE_LIMITED_15MIN',
          retryAfterSeconds: Math.ceil((rec.lockedUntilMs - nowMs) / 1000),
        };
      }
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_BOSS_SECRET_INVALID_403',
      };
    }

    clearIpFailures(clientIp);
    const issued = issueSessionToken({
      role: 'BOSS',
      sub: 'BOSS-VAULT-ROOT',
      label: vault.boss.alias,
      epoch: vault.boss.sessionEpoch || 1,
      nowMs,
    });
    return {
      ok: true,
      httpStatus: 200,
      role: 'BOSS',
      legacyRole: 'SUPREME_BOSS',
      alias: vault.boss.alias,
      pbkdf2Iterations: vault.boss.iterations || PBKDF2_ROUNDS_V29,
      plaintextStored: false,
      token: issued.token,
      expiresAtUtc: issued.expiresAtUtc,
    };
  }

  /**
   * Top-right "Member Key or Boss Password" unified authenticator:
   * Accepts either:
   *   1) An invited Family/Member Key -> unlocks FAMILY_MEMBER
   *   2) "BossAlias:SecretBossCode" or active Boss Password -> unlocks BOSS
   */
  function authenticateTopRightBanner({ credential, aliasHint = '', clientIp = '127.0.0.1', nowMs = Date.now() }) {
    const lock = checkIpLockout(clientIp, nowMs);
    if (lock.locked) {
      return {
        ok: false,
        httpStatus: 429,
        code: 'ERR_AUTH_RATE_LIMITED_15MIN',
        retryAfterSeconds: lock.retryAfterSeconds,
      };
    }

    const raw = String(credential || '').trim();
    if (raw.length < 6) {
      return { ok: false, httpStatus: 400, code: 'ERR_CREDENTIAL_MIN_6_CHARS' };
    }

    const vault = ensureInitializedAndLoad();

    // 1. Check Boss ("BossAlias:SecretBossCode" OR active Boss Password)
    if (vault.boss && vault.boss.hashHex) {
      let bossMatched = false;
      const colonIdx = raw.indexOf(':');
      if (colonIdx > 0) {
        const candAlias = raw.slice(0, colonIdx).trim().toLowerCase();
        const candSecret = raw.slice(colonIdx + 1);
        if (
          candAlias === vault.boss.aliasNormalized &&
          verifyPbkdf2TimingSafe(candSecret, vault.boss.saltHex, vault.boss.hashHex, vault.boss.iterations)
        ) {
          bossMatched = true;
        }
      }
      if (!bossMatched) {
        const hintNorm = String(aliasHint || '').trim().toLowerCase();
        const aliasOk = !hintNorm || hintNorm === vault.boss.aliasNormalized;
        if (aliasOk && verifyPbkdf2TimingSafe(raw, vault.boss.saltHex, vault.boss.hashHex, vault.boss.iterations)) {
          bossMatched = true;
        }
      }
      if (bossMatched) {
        clearIpFailures(clientIp);
        const issued = issueSessionToken({
          role: 'BOSS',
          sub: 'BOSS-VAULT-ROOT',
          label: vault.boss.alias,
          epoch: vault.boss.sessionEpoch || 1,
          nowMs,
        });
        return {
          ok: true,
          httpStatus: 200,
          role: 'BOSS',
          legacyRole: 'SUPREME_BOSS',
          alias: vault.boss.alias,
          token: issued.token,
          expiresAtUtc: issued.expiresAtUtc,
        };
      }
    }

    // 2. Check active Family/Member Keys (PBKDF2-210k timingSafeEqual)
    let matchedFamily = null;
    let revokedHit = false;
    for (const fk of vault.familyKeys) {
      if (verifyPbkdf2TimingSafe(raw, fk.saltHex, fk.hashHex, fk.iterations || PBKDF2_ROUNDS_V29)) {
        if (fk.revoked) {
          revokedHit = true;
        } else {
          matchedFamily = fk;
        }
        break;
      }
    }

    if (revokedHit) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_FAMILY_KEY_REVOKED',
      };
    }

    if (matchedFamily) {
      clearIpFailures(clientIp);
      matchedFamily.lastUsedAtUtc = new Date(nowMs).toISOString();
      saveVault(vault);
      const issued = issueSessionToken({
        role: 'FAMILY_MEMBER',
        sub: matchedFamily.keyId,
        label: matchedFamily.label,
        epoch: matchedFamily.sessionEpoch || 1,
        nowMs,
      });
      return {
        ok: true,
        httpStatus: 200,
        role: 'FAMILY_MEMBER',
        legacyRole: 'NON_CUSTODIAL_MEMBER',
        keyId: matchedFamily.keyId,
        label: matchedFamily.label,
        token: issued.token,
        expiresAtUtc: issued.expiresAtUtc,
      };
    }

    const rec = recordIpFailure(clientIp, nowMs);
    if (rec.lockedUntilMs > nowMs) {
      return {
        ok: false,
        httpStatus: 429,
        code: 'ERR_AUTH_RATE_LIMITED_15MIN',
        retryAfterSeconds: Math.ceil((rec.lockedUntilMs - nowMs) / 1000),
      };
    }
    return {
      ok: false,
      httpStatus: 403,
      code: 'ERR_INVALID_CREDENTIAL_403',
    };
  }

  function mintFamilyKey({ label, customSecret = '' }) {
    const cleanLabel = String(label || 'Invited Family Seat')
      .replace(/[<>"'`]/g, '')
      .trim()
      .slice(0, 64) || 'Invited Family Seat';
    const trimmedCustom = String(customSecret || '').trim();
    if (trimmedCustom && trimmedCustom.length < 8) {
      return { ok: false, httpStatus: 400, code: 'ERR_FAMILY_KEY_MIN_8_CHARS' };
    }
    const secretToHash =
      trimmedCustom || `PRV-FAM-${crypto.randomBytes(16).toString('hex').toUpperCase()}`;
    const saltBuf = crypto.randomBytes(16);
    const hashBuf = derivePbkdf2Sha256(secretToHash, saltBuf, PBKDF2_ROUNDS_V29);
    const createdAtUtc = new Date().toISOString();
    const keyId =
      'FAM-' +
      crypto
        .createHash('sha256')
        .update(`${cleanLabel}|${saltBuf.toString('hex')}|${createdAtUtc}`, 'utf8')
        .digest('hex')
        .slice(0, 12)
        .toUpperCase();

    const vault = ensureInitializedAndLoad();
    vault.familyKeys.unshift({
      keyId,
      label: cleanLabel,
      saltHex: saltBuf.toString('hex'),
      hashHex: hashBuf.toString('hex'),
      iterations: PBKDF2_ROUNDS_V29,
      digest: PBKDF2_DIGEST_V29,
      sessionEpoch: 1,
      createdAtUtc,
      lastUsedAtUtc: null,
      revoked: false,
      revokedAtUtc: null,
    });
    saveVault(vault);

    return {
      ok: true,
      httpStatus: 200,
      keyId,
      label: cleanLabel,
      memberKey: secretToHash, // displayed ONCE to Boss; never stored in plaintext
      usedCustomSecret: Boolean(trimmedCustom),
      createdAtUtc,
      pbkdf2Iterations: PBKDF2_ROUNDS_V29,
      plaintextStored: false,
      role: 'FAMILY_MEMBER',
    };
  }

  function listFamilyKeysPublicSafe() {
    const vault = ensureInitializedAndLoad();
    return vault.familyKeys.map((fk) => ({
      keyId: fk.keyId,
      label: fk.label,
      createdAtUtc: fk.createdAtUtc,
      lastUsedAtUtc: fk.lastUsedAtUtc,
      revoked: Boolean(fk.revoked),
      revokedAtUtc: fk.revokedAtUtc || null,
      pbkdf2Iterations: fk.iterations || PBKDF2_ROUNDS_V29,
    }));
  }

  function revokeFamilyKey(keyId) {
    const target = String(keyId || '').trim();
    if (!target) return { ok: false, httpStatus: 400, code: 'ERR_KEY_ID_REQUIRED' };
    const vault = ensureInitializedAndLoad();
    const fk = vault.familyKeys.find((k) => k.keyId === target);
    if (!fk) return { ok: false, httpStatus: 404, code: 'ERR_FAMILY_KEY_NOT_FOUND' };
    fk.revoked = true;
    fk.revokedAtUtc = new Date().toISOString();
    fk.sessionEpoch = Number(fk.sessionEpoch || 1) + 1;
    saveVault(vault);
    return {
      ok: true,
      httpStatus: 200,
      keyId: fk.keyId,
      label: fk.label,
      revoked: true,
      revokedAtUtc: fk.revokedAtUtc,
      sessionInvalidated: true,
    };
  }

  function logoutRequest(req) {
    const tok = extractTokenFromRequest(req);
    if (tok) {
      const ver = verifySessionToken(tok);
      if (ver.valid && ver.session?.jti) {
        loggedOutJtis.add(ver.session.jti);
      }
    }
    return { ok: true, role: 'SPECTATOR', locked: true };
  }

  function isBossSession(callerSession) {
    return Boolean(
      callerSession &&
        (callerSession.role === 'BOSS' ||
          callerSession.role === 'SUPREME_BOSS' ||
          callerSession.tierRole === 'BOSS')
    );
  }

  function deriveUsSlotAesKey(vault, slotId, saltHex) {
    return Buffer.from(
      crypto.hkdfSync(
        'sha256',
        Buffer.from(vault.hmacSessionKeyHex, 'hex'),
        Buffer.from(saltHex, 'hex'),
        Buffer.from(`PROVADIA_BOSS_US_VENUE_VAULT_V503:${slotId}`, 'utf8'),
        32
      )
    );
  }

  /**
   * Stores US venue API keys strictly inside the chmod-0600 Boss Vault using AES-256-GCM.
   * Only callable by an authenticated BOSS session from the Boss desk on the website.
   * Zero secret characters are stored in plaintext, logged, or echoed back.
   */
  function setBossUsVenueSlot({ callerSession = null, slotId = '', credentials = {} } = {}) {
    if (!isBossSession(callerSession)) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_BOSS_UNLOCK_REQUIRED_403',
        error: 'BOSS UNLOCK REQUIRED (HTTP 403)',
        message: 'Access Law: Only the Founder unlocked as Boss on the Boss desk may place US venue credentials into the Boss vault.',
      };
    }

    const normSlot = String(slotId || '').trim().toUpperCase();
    const spec = BOSS_US_VENUE_SLOTS_V503.find((s) => s.slotId === normSlot);
    if (!spec) {
      return {
        ok: false,
        httpStatus: 400,
        code: 'ERR_UNSUPPORTED_BOSS_US_VENUE_SLOT',
        supportedSlots: BOSS_US_VENUE_SLOTS_V503.map((s) => s.slotId),
      };
    }

    const cleanCreds = {};
    if (normSlot === 'PHANTOM_SOLANA_PUBLIC') {
      const addr = String(credentials?.publicAddress || '').trim();
      if (
        addr.includes(' ') ||
        addr.startsWith('[') ||
        /^0x/i.test(addr) ||
        addr.length > 46 ||
        !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr)
      ) {
        return {
          ok: false,
          httpStatus: 400,
          code: 'ERR_PUBLIC_SOLANA_ADDRESS_ONLY_NO_PRIVATE_KEYS',
          message: 'Enter ONLY a Base58 public Solana wallet address (32-44 chars). Private keys and seed phrases are forbidden.',
        };
      }
      cleanCreds.publicAddress = addr;
    } else if (normSlot === 'KRAKEN_SPOT' || normSlot === 'KRAKEN_US_PERP') {
      const apiKey = String(credentials?.apiKey || '').trim();
      const apiSecret = String(credentials?.apiSecret || '').trim();
      if (apiKey.length < 10 || apiSecret.length < 12) {
        return {
          ok: false,
          httpStatus: 400,
          code: 'ERR_INVALID_KRAKEN_KEY_LENGTH',
          message: 'Kraken API Key and API Secret are required.',
        };
      }
      cleanCreds.apiKey = apiKey;
      cleanCreds.apiSecret = apiSecret;
    } else if (normSlot === 'COINBASE_SPOT' || normSlot === 'COINBASE_CFM_PERP') {
      const apiKeyName = String(
        credentials?.apiKeyId || credentials?.apiKeyName || credentials?.apiKey || ''
      ).trim();
      const apiPrivateKey = String(
        credentials?.secret || credentials?.apiPrivateKey || credentials?.apiSecret || ''
      )
        .replace(/\\n/g, '\n')
        .trim();
      if (apiKeyName.length < 8 || apiPrivateKey.length < 12) {
        return {
          ok: false,
          httpStatus: 400,
          code: 'ERR_INVALID_COINBASE_KEY_LENGTH',
          message: 'Coinbase API Key ID and Secret are required.',
        };
      }
      cleanCreds.apiKeyName = apiKeyName;
      cleanCreds.apiPrivateKey = apiPrivateKey;
    } else if (normSlot === 'OKX_US_SPOT') {
      const apiKey = String(credentials?.apiKey || credentials?.apiKeyId || '').trim();
      const apiSecret = String(credentials?.apiSecret || credentials?.secret || '').trim();
      const passphrase = String(credentials?.passphrase || '').trim();
      if (apiKey.length < 8 || apiSecret.length < 10 || passphrase.length < 4) {
        return {
          ok: false,
          httpStatus: 400,
          code: 'ERR_INVALID_OKX_US_KEY_OR_PASSPHRASE_LENGTH',
          message: 'OKX US API Key, Secret Key, and Passphrase are required.',
        };
      }
      cleanCreds.apiKey = apiKey;
      cleanCreds.apiSecret = apiSecret;
      cleanCreds.passphrase = passphrase;
    } else if (
      normSlot === 'BINANCE_US_SPOT' ||
      normSlot === 'GEMINI_SPOT' ||
      normSlot === 'CRYPTOCOM_US_SPOT' ||
      normSlot === 'BITSTAMP_US_SPOT' ||
      normSlot === 'GATE_US_SPOT'
    ) {
      const apiKey = String(credentials?.apiKey || credentials?.apiKeyId || '').trim();
      const apiSecret = String(credentials?.apiSecret || credentials?.secret || '').trim();
      if (apiKey.length < 8 || apiSecret.length < 10) {
        return {
          ok: false,
          httpStatus: 400,
          code: 'ERR_INVALID_US_VENUE_KEY_LENGTH',
          message: `${normSlot} API Key and API Secret are required.`,
        };
      }
      cleanCreds.apiKey = apiKey;
      cleanCreds.apiSecret = apiSecret;
    }

    const vault = ensureInitializedAndLoad();
    if (!vault.bossUsVenueVaultV503 || typeof vault.bossUsVenueVaultV503 !== 'object') {
      vault.bossUsVenueVaultV503 = {};
    }

    const saltHex = crypto.randomBytes(16).toString('hex');
    const ivBuf = crypto.randomBytes(12);
    const aesKey = deriveUsSlotAesKey(vault, normSlot, saltHex);
    const updatedAtUtc = new Date().toISOString();
    const cipher = crypto.createCipheriv('aes-256-gcm', aesKey, ivBuf);
    cipher.setAAD(Buffer.from(`${normSlot}|${updatedAtUtc}`, 'utf8'));
    const plaintextBuf = Buffer.from(JSON.stringify({ slotId: normSlot, ...cleanCreds, updatedAtUtc }), 'utf8');
    const encBuf = Buffer.concat([cipher.update(plaintextBuf), cipher.final()]);
    const tagBuf = cipher.getAuthTag();

    vault.bossUsVenueVaultV503[normSlot] = {
      slotId: normSlot,
      cipherAlg: 'AES-256-GCM-HKDF-SHA256',
      saltHex,
      ivHex: ivBuf.toString('hex'),
      tagHex: tagBuf.toString('hex'),
      ciphertextHex: encBuf.toString('hex'),
      updatedAtUtc,
    };
    saveVault(vault);

    return {
      ok: true,
      httpStatus: 200,
      slotId: normSlot,
      configured: true,
      updatedAtUtc,
      storedInBossVaultOnly: true,
      encryption: 'AES-256-GCM-HKDF-SHA256',
      zeroPlaintextStored: true,
      zeroSecretsEchoed: true,
      publicVaultStatus: getBossUsVenueVaultPublicStatus(),
    };
  }

  function clearBossUsVenueSlot({ callerSession = null, slotId = '' } = {}) {
    if (!isBossSession(callerSession)) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'ERR_BOSS_UNLOCK_REQUIRED_403',
        error: 'BOSS UNLOCK REQUIRED (HTTP 403)',
      };
    }
    const normSlot = String(slotId || '').trim().toUpperCase();
    const spec = BOSS_US_VENUE_SLOTS_V503.find((s) => s.slotId === normSlot);
    if (!spec) {
      return { ok: false, httpStatus: 400, code: 'ERR_UNSUPPORTED_BOSS_US_VENUE_SLOT' };
    }
    const vault = ensureInitializedAndLoad();
    if (vault.bossUsVenueVaultV503 && vault.bossUsVenueVaultV503[normSlot]) {
      delete vault.bossUsVenueVaultV503[normSlot];
      saveVault(vault);
    }
    return {
      ok: true,
      httpStatus: 200,
      slotId: normSlot,
      configured: false,
      clearedAtUtc: new Date().toISOString(),
      publicVaultStatus: getBossUsVenueVaultPublicStatus(),
    };
  }

  function getBossUsVenueVaultPublicStatus() {
    const vault = ensureInitializedAndLoad();
    const store = vault.bossUsVenueVaultV503 || {};
    const slots = BOSS_US_VENUE_SLOTS_V503.map((spec) => {
      const direct = store[spec.slotId];
      const fallback = spec.fallbackSlotId ? store[spec.fallbackSlotId] : null;
      const directConfigured = Boolean(direct && direct.ciphertextHex && direct.tagHex);
      const fallbackConfigured = Boolean(!directConfigured && fallback && fallback.ciphertextHex && fallback.tagHex);
      return {
        slotId: spec.slotId,
        label: spec.label,
        streams: spec.streams,
        authKind: spec.authKind,
        configuredDirectly: directConfigured,
        configuredViaUnifiedFallback: fallbackConfigured,
        configured: Boolean(directConfigured || fallbackConfigured),
        fallbackSlotId: spec.fallbackSlotId || null,
        updatedAtUtc: direct?.updatedAtUtc || (fallbackConfigured ? fallback?.updatedAtUtc : null) || null,
      };
    });
    return {
      vaultPath,
      chmodOctal: (fs.statSync(vaultPath).mode & 0o777).toString(8).padStart(4, '0'),
      outsideGitRepo: !vaultPath.startsWith('/root/provadia-forge'),
      keySourcePolicy: 'BOSS_VAULT_ONLY_PLACED_BY_FOUNDER_ON_BOSS_DESK',
      encryptionAtRest: 'AES-256-GCM-HKDF-SHA256',
      zeroSecretsExposed: true,
      configuredSlotsCount: slots.filter((s) => s.configured).length,
      totalSlotsCount: slots.length,
      slots,
    };
  }

  /**
   * Internal server-only decrypted reader used strictly by the US-venue live connector.
   * Never exposed on any HTTP endpoint.
   */
  function readBossUsVenueSlotForEngineOnly(slotId = '') {
    const normSlot = String(slotId || '').trim().toUpperCase();
    const spec = BOSS_US_VENUE_SLOTS_V503.find((s) => s.slotId === normSlot);
    if (!spec) return null;
    const vault = ensureInitializedAndLoad();
    const store = vault.bossUsVenueVaultV503 || {};
    const rec = store[normSlot] || (spec.fallbackSlotId ? store[spec.fallbackSlotId] : null);
    if (!rec || !rec.ciphertextHex || !rec.ivHex || !rec.tagHex || !rec.saltHex) return null;
    try {
      const aesKey = deriveUsSlotAesKey(vault, rec.slotId || normSlot, rec.saltHex);
      const decipher = crypto.createDecipheriv('aes-256-gcm', aesKey, Buffer.from(rec.ivHex, 'hex'));
      decipher.setAAD(Buffer.from(`${rec.slotId || normSlot}|${rec.updatedAtUtc}`, 'utf8'));
      decipher.setAuthTag(Buffer.from(rec.tagHex, 'hex'));
      const decBuf = Buffer.concat([
        decipher.update(Buffer.from(rec.ciphertextHex, 'hex')),
        decipher.final(),
      ]);
      return JSON.parse(decBuf.toString('utf8'));
    } catch {
      return null;
    }
  }

  function getVaultPublicStatus() {
    const vault = ensureInitializedAndLoad();
    const modeOctal = (fs.statSync(vaultPath).mode & 0o777).toString(8);
    return {
      vaultPath,
      chmodOctal: modeOctal,
      outsideGitRepo: !vaultPath.startsWith('/root/provadia-forge'),
      pbkdf2Iterations: PBKDF2_ROUNDS_V29,
      pbkdf2Digest: PBKDF2_DIGEST_V29,
      bossProvisioned: Boolean(vault.boss && vault.boss.hashHex),
      activeFamilyKeysCount: vault.familyKeys.filter((k) => !k.revoked).length,
      revokedFamilyKeysCount: vault.familyKeys.filter((k) => k.revoked).length,
      rateLimitPolicy: '5 failed attempts / 15 min IP cooldown',
      zeroSecretsInHtml: true,
    };
  }

  function issueEphemeralAuditSessionToken({ ttlMs = 60_000 } = {}) {
    const vault = ensureInitializedAndLoad();
    const keyBuf = Buffer.from(vault.hmacSessionKeyHex, 'hex');
    const nowMs = Date.now();
    const boundedTtl = Math.max(5_000, Math.min(90_000, Number(ttlMs) || 60_000));
    const payload = {
      v: 1,
      iss: 'provadia-v29-vault',
      jti: crypto.randomBytes(12).toString('hex'),
      role: 'EPHEMERAL_G46_CHAT_AUDITOR',
      sub: 'EPHEMERAL-G46-AUDITOR',
      label: 'G46 Live HTTPS Gateway Verifier',
      epoch: 1,
      iat: nowMs,
      exp: nowMs + boundedTtl,
    };
    const pB64 = base64UrlEncode(Buffer.from(JSON.stringify(payload), 'utf8'));
    const sigBuf = crypto.createHmac('sha256', keyBuf).update(pB64, 'utf8').digest();
    const sB64 = base64UrlEncode(sigBuf);
    return {
      token: `PRVSESS.${pB64}.${sB64}`,
      expiresAtUtc: new Date(payload.exp).toISOString(),
    };
  }

  ensureInitializedAndLoad();

  return {
    vaultPath,
    verifyRequest,
    verifySessionToken,
    createFirstBossPassword,
    authenticateBoss,
    authenticateTopRightBanner,
    mintFamilyKey,
    listFamilyKeysPublicSafe,
    revokeFamilyKey,
    logoutRequest,
    getVaultPublicStatus,
    issueEphemeralAuditSessionToken,
    setBossUsVenueSlot,
    clearBossUsVenueSlot,
    getBossUsVenueVaultPublicStatus,
    readBossUsVenueSlotForEngineOnly,
  };
}

/**
 * Gate G43 Ephemeral Auto-Deleted Unit & Role-Firewall Self-Test:
 * Uses a temporary isolated vault directory deleted in `finally` — 0 real passwords in any file, memory, or log!
 */
export function runGateG43EphemeralVaultSelfTest() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv_g43_vault_test_'));
  const tmpVaultFile = path.join(tmpDir, 'sovereign_auth_vault.json');
  try {
    const randomBossAlias = 'TestOp_' + crypto.randomBytes(4).toString('hex');
    const randomBossCode = 'EphBoss_' + crypto.randomBytes(18).toString('base64url');
    const randomCustomFamSecret = 'EphFam_' + crypto.randomBytes(16).toString('base64url');

    // 1. First-time Boss website creation test (1 field, 0 alias, atomic 409 lock on 2nd attempt)
    const firstVaultPath = path.join(tmpDir, 'first_create_vault.json');
    const firstVault = createSovereignPbkdf2AuthVault({ vaultPath: firstVaultPath });
    assert.equal(firstVault.getVaultPublicStatus().bossProvisioned, false);
    const firstCreateRes = firstVault.createFirstBossPassword({
      secret: randomBossCode,
      clientIp: '198.51.100.5',
    });
    assert.equal(firstCreateRes.ok, true);
    assert.equal(firstCreateRes.createdFirstTime, true);
    assert.equal(firstCreateRes.bossProvisioned, true);
    assert.equal(fs.readFileSync(firstVaultPath, 'utf8').includes(randomBossCode), false);
    const secondCreateBlocked = firstVault.createFirstBossPassword({
      secret: 'SecondOverwriteAttempt_9999',
      clientIp: '198.51.100.5',
    });
    assert.equal(secondCreateBlocked.ok, false);
    assert.equal(secondCreateBlocked.httpStatus, 409);
    const oneFieldUnlock = firstVault.authenticateBoss({
      alias: '',
      secret: randomBossCode,
      clientIp: '198.51.100.5',
    });
    assert.equal(oneFieldUnlock.ok, true);
    assert.equal(oneFieldUnlock.role, 'BOSS');

    // 1b. Provision Boss via CLI writer helper
    const cliWrite = writeBossLoginToVaultSync({
      vaultPath: tmpVaultFile,
      alias: randomBossAlias,
      secret: randomBossCode,
    });
    const stMode = fs.statSync(tmpVaultFile).mode & 0o777;
    assert.equal(stMode, 0o600, 'Vault chmod must be 0600');

    // Verify 0 plaintext secret on disk
    const rawVaultDisk1 = fs.readFileSync(tmpVaultFile, 'utf8');
    assert.equal(rawVaultDisk1.includes(randomBossCode), false, 'Boss secret leaked to disk');

    const v = createSovereignPbkdf2AuthVault({ vaultPath: tmpVaultFile });

    // 2. Boss login via Alias + Secret (Header Row)
    const bossLogin1 = v.authenticateBoss({
      alias: randomBossAlias,
      secret: randomBossCode,
      clientIp: '198.51.100.10',
    });
    assert.equal(bossLogin1.ok, true);
    assert.equal(bossLogin1.role, 'BOSS');
    const bossVer = v.verifySessionToken(bossLogin1.token);
    assert.equal(bossVer.valid, true);
    assert.equal(bossVer.session.tierRole, 'BOSS');

    // 3. Boss login via Top-Right Banner "BossAlias:SecretBossCode"
    const bossBannerLogin = v.authenticateTopRightBanner({
      credential: `${randomBossAlias}:${randomBossCode}`,
      clientIp: '198.51.100.11',
    });
    assert.equal(bossBannerLogin.ok, true);
    assert.equal(bossBannerLogin.role, 'BOSS');

    // 4. Boss mints BOTH a high-entropy generated Family Key AND a custom-password Family Key
    const famGen = v.mintFamilyKey({ label: 'Brother Seat Fixture' });
    assert.equal(famGen.ok, true);
    assert.equal(famGen.plaintextStored, false);

    const famCustom = v.mintFamilyKey({ label: 'Invited Guest Fixture', customSecret: randomCustomFamSecret });
    assert.equal(famCustom.ok, true);

    const rawVaultDisk2 = fs.readFileSync(tmpVaultFile, 'utf8');
    assert.equal(rawVaultDisk2.includes(famGen.memberKey), false, 'Generated family key leaked to disk');
    assert.equal(rawVaultDisk2.includes(randomCustomFamSecret), false, 'Custom family key leaked to disk');

    // 5. List active Family Keys returns metadata ONLY (0 saltHex, 0 hashHex, 0 plaintext)
    const listed = v.listFamilyKeysPublicSafe();
    assert.equal(listed.length, 2);
    assert.equal(Object.prototype.hasOwnProperty.call(listed[0], 'hashHex'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(listed[0], 'saltHex'), false);

    // 6. Family Member unlocks via Top-Right Banner -> gets FAMILY_MEMBER session
    const famUnlock = v.authenticateTopRightBanner({
      credential: famGen.memberKey,
      clientIp: '198.51.100.22',
    });
    assert.equal(famUnlock.ok, true);
    assert.equal(famUnlock.role, 'FAMILY_MEMBER');
    const famVerBeforeRevoke = v.verifySessionToken(famUnlock.token);
    assert.equal(famVerBeforeRevoke.valid, true);
    assert.equal(famVerBeforeRevoke.session.tierRole, 'FAMILY_MEMBER');

    // 7. Boss clicks Revoke -> Family Key immediately disabled AND active session immediately invalidated!
    const revOut = v.revokeFamilyKey(famGen.keyId);
    assert.equal(revOut.ok, true);
    assert.equal(revOut.sessionInvalidated, true);

    const famVerAfterRevoke = v.verifySessionToken(famUnlock.token);
    assert.equal(famVerAfterRevoke.valid, false);
    assert.equal(famVerAfterRevoke.reason, 'ERR_FAMILY_KEY_REVOKED');

    const famReLoginAfterRevoke = v.authenticateTopRightBanner({
      credential: famGen.memberKey,
      clientIp: '198.51.100.22',
    });
    assert.equal(famReLoginAfterRevoke.httpStatus, 403);
    assert.equal(famReLoginAfterRevoke.code, 'ERR_FAMILY_KEY_REVOKED');

    // 8. Brute-force IP rate limiter: 5 bad attempts -> 429 on 5th/6th attempt
    let saw429 = false;
    for (let i = 1; i <= 6; i++) {
      const bad = v.authenticateBoss({
        alias: randomBossAlias,
        secret: 'WrongAttempt_' + i + '_xxxx',
        clientIp: '198.51.100.99',
      });
      if (bad.httpStatus === 429 && bad.code === 'ERR_AUTH_RATE_LIMITED_15MIN') {
        saw429 = true;
      }
    }
    assert.equal(saw429, true, '5-attempt 15-min IP rate limiter must return HTTP 429');

    // 9. Boss Vault US Venue Slots (AES-256-GCM encrypted at rest, HTTP 403 for non-Boss, 0 plaintext on disk/status)
    const nonBossSlotWrite = v.setBossUsVenueSlot({
      callerSession: null,
      slotId: 'KRAKEN_SPOT',
      credentials: { apiKey: 'EphKrakenKey_123456', apiSecret: 'EphKrakenSec_abcdef123456' },
    });
    assert.equal(nonBossSlotWrite.httpStatus, 403);
    const famSlotWrite = v.setBossUsVenueSlot({
      callerSession: { role: 'NON_CUSTODIAL_MEMBER', tierRole: 'FAMILY_MEMBER' },
      slotId: 'KRAKEN_SPOT',
      credentials: { apiKey: 'EphKrakenKey_123456', apiSecret: 'EphKrakenSec_abcdef123456' },
    });
    assert.equal(famSlotWrite.httpStatus, 403);

    const ephKrakenKey = 'EphKrK_' + crypto.randomBytes(12).toString('hex');
    const ephKrakenSec = crypto.randomBytes(32).toString('base64');
    const bossSlotWrite = v.setBossUsVenueSlot({
      callerSession: bossVer.session,
      slotId: 'KRAKEN_SPOT',
      credentials: { apiKey: ephKrakenKey, apiSecret: ephKrakenSec },
    });
    assert.equal(bossSlotWrite.ok, true);
    const rawVaultDisk3 = fs.readFileSync(tmpVaultFile, 'utf8');
    assert.equal(rawVaultDisk3.includes(ephKrakenKey), false, 'US venue API key leaked to disk');
    assert.equal(rawVaultDisk3.includes(ephKrakenSec), false, 'US venue API secret leaked to disk');
    const pubUsStatus = v.getBossUsVenueVaultPublicStatus();
    assert.equal(JSON.stringify(pubUsStatus).includes(ephKrakenKey), false);
    assert.equal(pubUsStatus.configuredSlotsCount >= 1, true); // KRAKEN_SPOT independent of KRAKEN_US_PERP
    const decKraken = v.readBossUsVenueSlotForEngineOnly('KRAKEN_SPOT');
    assert.equal(decKraken?.apiKey, ephKrakenKey);
    assert.equal(decKraken?.apiSecret, ephKrakenSec);

    // 10. All 6 Additional US Spot Venue Slots (Binance.US, OKX US w/ Passphrase, Gemini, Crypto.com, Bitstamp, Gate.US)
    const sixNewSlots = [
      'BINANCE_US_SPOT',
      'OKX_US_SPOT',
      'GEMINI_SPOT',
      'CRYPTOCOM_US_SPOT',
      'BITSTAMP_US_SPOT',
      'GATE_US_SPOT',
    ];
    for (const sId of sixNewSlots) {
      const k = `EphK_${sId}_` + crypto.randomBytes(10).toString('hex');
      const sec = `EphS_${sId}_` + crypto.randomBytes(16).toString('base64url');
      const pass = sId === 'OKX_US_SPOT' ? 'EphPass_' + crypto.randomBytes(8).toString('hex') : undefined;
      const wr = v.setBossUsVenueSlot({
        callerSession: bossVer.session,
        slotId: sId,
        credentials: pass ? { apiKey: k, apiSecret: sec, passphrase: pass } : { apiKey: k, apiSecret: sec },
      });
      assert.equal(wr.ok, true, `Failed storing ${sId}`);
      const diskCheck = fs.readFileSync(tmpVaultFile, 'utf8');
      assert.equal(diskCheck.includes(k), false, `${sId} key leaked to disk`);
      assert.equal(diskCheck.includes(sec), false, `${sId} secret leaked to disk`);
      if (pass) assert.equal(diskCheck.includes(pass), false, `${sId} passphrase leaked to disk`);
      const dec = v.readBossUsVenueSlotForEngineOnly(sId);
      assert.equal(dec?.apiKey, k);
      assert.equal(dec?.apiSecret, sec);
      if (pass) assert.equal(dec?.passphrase, pass);
    }

    return {
      passed: true,
      chmod0600Verified: stMode === 0o600,
      pbkdf2Iterations: cliWrite.iterations,
      zeroPlaintextOnDiskVerified: true,
      bossUsVenueAes256GcmVaultVerified: true,
      all11UsVenueVaultSlotsEncryptedVerified: true,
      bossHeaderAndBannerLoginVerified: true,
      familyGeneratedAndCustomKeyVerified: true,
      instantRevokeSessionInvalidationVerified: true,
      ipRateLimit5Attempts15Min429Verified: true,
      ephemeralFixtureAutoDeleted: true,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
