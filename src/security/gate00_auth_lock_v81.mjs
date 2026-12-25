// PROVADIA v81.5.0 — Section 12: GATE-00 Sign-In Security Patch (server-enforced)
// File: /root/provadia-forge/src/security/gate00_auth_lock_v81.mjs
//
// 12.1  Zero blank-email / click-through entry. A Sovereign Shield S04 session is issued ONLY after:
//         (a) server-side JWKS (RS256) verification of a real OIDC ID token (Google / Apple / Microsoft)
//             with iss / aud / exp / iat / nonce checks, client IDs read at runtime from
//             /opt/provadia/secrets/oauth_providers.env (values never logged or returned), or
//         (b) an S03 WebAuthn passkey ceremony (server-issued challenge, origin + RP-ID hash + UP flag,
//             COSE key parsed from the attestation object, signature verified against the stored key).
//       Providers without a configured client ID answer the truthful notice
//       "Provider configuration pending — sign in with Google or Passkey" and never mint a session.
//       Headless QA: 127.0.0.1-only requests carrying an ephemeral HMAC token minted from a 0600 key
//       file that is regenerated on every :4578 boot; any request bearing that token through public
//       ingress (X-Forwarded-For / X-Real-IP / Forwarded / Via) is rejected with HTTP 403.
// 12.2  One person = one account: canonical-email HMAC-SHA256 digests (S11 pseudonymous, 0 raw PII),
//       OIDC subject digests, passkey credential + public-key digests, wallet digests and payment
//       fingerprint digests are bound to exactly one Citizen Passport → HTTP 409 ONE_CITIZEN_ACCOUNT_ONLY.
// 12.3  shield_permanent_bans: a ban revokes every S04 session and blacklists every linked digest;
//       checked on sign-in, OIDC callback, session refresh/validate, wallet link and checkout
//       → HTTP 403 ACCOUNT_PERMANENTLY_BANNED.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export const GATE00_AUTH_LOCK_VERSION = '81.5.0-gate00-auth-lock';
export const PROVIDER_PENDING_MESSAGE = 'Provider configuration pending — sign in with Google or Passkey';
export const DEFAULT_OAUTH_ENV_PATH = '/opt/provadia/secrets/oauth_providers.env';
export const DEFAULT_QA_KEY_PATH = process.env.PROVADIA_QA_LOOPBACK_HMAC_KEY_PATH || '/opt/provadia/security/qa_loopback_hmac.key';
export const DEFAULT_CAPTAIN_TOKEN_PATH = '/root/provadia-forge/.captain_owner_token';
export const DEFAULT_OIDC_CALLBACK_URL = process.env.PROVADIA_OAUTH_REDIRECT_URI || 'https://api.provadiacoin.com/api/auth/oauth/callback';
export const LEGACY_API_V12_ORIGIN = 'http://127.0.0.1:4535';
export const DEFAULT_RETURN_ORIGINS = Object.freeze(['https://provadiacoin.com', 'https://www.provadiacoin.com']);
export const MS_CONSUMER_TENANT_ID = '9188040d-6c67-4c5b-b112-36a304b66dad';
export const QA_TOKEN_MAX_SKEW_MS = 5 * 60 * 1000;
export const QA_SESSION_MAX_TTL_MS = 2 * 3600 * 1000;

// Auto-ban categories (12.3). Moderation hard-block categories map 1:1 from the v80 UGC gate.
export const CRITICAL_AUTO_BAN_CATEGORIES = Object.freeze({
  ADULT_NSFW: 'UGC_HARD_BLOCK_ADULT',
  DRUGS_CANNABIS_CONTROLLED: 'UGC_HARD_BLOCK_DRUGS',
  PHISHING_CRYPTO_DRAINER: 'S06_DRAINER_ATTEMPT',
  S06_DRAINER_ATTEMPT: 'S06_DRAINER_ATTEMPT',
  CONFIRMED_PAYMENT_FRAUD: 'CONFIRMED_PAYMENT_FRAUD',
});

export const OIDC_PROVIDERS = Object.freeze({
  google: Object.freeze({
    id: 'google',
    label: 'Google',
    authorizeEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenEndpoint: 'https://oauth2.googleapis.com/token',
    tokenInfoEndpoint: 'https://oauth2.googleapis.com/tokeninfo',
    userinfoEndpoint: 'https://openidconnect.googleapis.com/v1/userinfo',
    jwksUri: 'https://www.googleapis.com/oauth2/v3/certs',
    issuers: ['https://accounts.google.com', 'accounts.google.com'],
    responseType: 'id_token',
    scope: 'openid email profile',
    envNames: ['GOOGLE_OIDC_CLIENT_ID', 'GOOGLE_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_ID', 'OAUTH_GOOGLE_CLIENT_ID'],
    secretEnvNames: ['GOOGLE_OIDC_CLIENT_SECRET', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_OAUTH_CLIENT_SECRET', 'OAUTH_GOOGLE_CLIENT_SECRET'],
  }),
  apple: Object.freeze({
    id: 'apple',
    label: 'Apple',
    authorizeEndpoint: 'https://appleid.apple.com/auth/authorize',
    jwksUri: 'https://appleid.apple.com/auth/keys',
    issuers: ['https://appleid.apple.com'],
    responseType: 'code id_token',
    scope: 'email',
    envNames: ['APPLE_OIDC_CLIENT_ID', 'APPLE_CLIENT_ID', 'APPLE_SERVICES_ID', 'OAUTH_APPLE_CLIENT_ID'],
  }),
  microsoft: Object.freeze({
    id: 'microsoft',
    label: 'Microsoft',
    authorizeEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    jwksUri: 'https://login.microsoftonline.com/common/discovery/v2.0/keys',
    issuers: null, // per-tenant: https://login.microsoftonline.com/{tid}/v2.0 (validated against the tid claim)
    responseType: 'id_token',
    scope: 'openid email profile',
    envNames: ['MICROSOFT_OIDC_CLIENT_ID', 'MICROSOFT_CLIENT_ID', 'AZURE_CLIENT_ID', 'MS_CLIENT_ID', 'OAUTH_MICROSOFT_CLIENT_ID'],
  }),
});

// Mailbox providers whose "+tag" sub-addresses deliver to the same mailbox.
const PLUS_ALIAS_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com',
  'icloud.com', 'me.com', 'mac.com', 'protonmail.com', 'proton.me', 'pm.me',
  'fastmail.com', 'fastmail.fm', 'zoho.com', 'yandex.com', 'yandex.ru',
]);

// 12.2 — canonical email (lowercase; googlemail→gmail; gmail dots stripped; +tag stripped where supported)
export function canonicalizeEmail(raw) {
  const s = String(raw || '').normalize('NFKC').trim().toLowerCase();
  const m = s.match(/^([^@\s]+)@([^@\s]+\.[^@\s]+)$/);
  if (!m) return null;
  let local = m[1];
  let domain = m[2].replace(/\.+$/, '');
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (PLUS_ALIAS_DOMAINS.has(domain)) local = local.split('+')[0];
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  if (!local) return null;
  return `${local}@${domain}`;
}

// ---------------------------------------------------------------------------------------------
// Minimal CBOR decoder (RFC 8949 subset used by WebAuthn attestation objects + COSE keys)
// ---------------------------------------------------------------------------------------------
export function decodeCbor(buf, offset = 0, depth = 0) {
  if (depth > 16) throw new Error('CBOR_TOO_DEEP');
  if (offset >= buf.length) throw new Error('CBOR_TRUNCATED');
  const ib = buf[offset];
  const major = ib >> 5;
  const ai = ib & 0x1f;
  let p = offset + 1;
  let len;
  if (ai < 24) len = ai;
  else if (ai === 24) { len = buf.readUInt8(p); p += 1; }
  else if (ai === 25) { len = buf.readUInt16BE(p); p += 2; }
  else if (ai === 26) { len = buf.readUInt32BE(p); p += 4; }
  else if (ai === 27) { const big = buf.readBigUInt64BE(p); if (big > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('CBOR_INT_TOO_LARGE'); len = Number(big); p += 8; }
  else throw new Error('CBOR_INDEFINITE_UNSUPPORTED');
  switch (major) {
    case 0: return [len, p];
    case 1: return [-1 - len, p];
    case 2: if (p + len > buf.length) throw new Error('CBOR_TRUNCATED'); return [Buffer.from(buf.subarray(p, p + len)), p + len];
    case 3: if (p + len > buf.length) throw new Error('CBOR_TRUNCATED'); return [buf.subarray(p, p + len).toString('utf8'), p + len];
    case 4: {
      const arr = [];
      for (let i = 0; i < len; i++) { const [v, np] = decodeCbor(buf, p, depth + 1); arr.push(v); p = np; }
      return [arr, p];
    }
    case 5: {
      const map = new Map();
      for (let i = 0; i < len; i++) {
        const [k, kp] = decodeCbor(buf, p, depth + 1);
        const [v, vp] = decodeCbor(buf, kp, depth + 1);
        map.set(k, v); p = vp;
      }
      return [map, p];
    }
    case 6: return decodeCbor(buf, p, depth + 1); // tag: return the tagged item
    case 7:
      if (ai === 20) return [false, p];
      if (ai === 21) return [true, p];
      if (ai === 22 || ai === 23) return [null, p];
      throw new Error('CBOR_SIMPLE_UNSUPPORTED');
    default: throw new Error('CBOR_MAJOR_UNSUPPORTED');
  }
}

export function parseWebAuthnAuthData(authData) {
  if (!Buffer.isBuffer(authData) || authData.length < 37) throw new Error('WEBAUTHN_AUTHDATA_TOO_SHORT');
  const out = {
    rpIdHash: authData.subarray(0, 32),
    flags: authData[32],
    signCount: authData.readUInt32BE(33),
    up: (authData[32] & 0x01) !== 0,
    uv: (authData[32] & 0x04) !== 0,
    at: (authData[32] & 0x40) !== 0,
  };
  if (out.at) {
    let p = 37;
    out.aaguid = authData.subarray(p, p + 16); p += 16;
    const credLen = authData.readUInt16BE(p); p += 2;
    out.credentialId = authData.subarray(p, p + credLen); p += credLen;
    const [cose, np] = decodeCbor(authData, p);
    out.cosePublicKey = cose;
    out.coseBytes = authData.subarray(p, np);
  }
  return out;
}

export function coseKeyToKeyObject(cose) {
  if (!(cose instanceof Map)) throw new Error('COSE_KEY_NOT_MAP');
  const kty = cose.get(1);
  const alg = cose.get(3);
  if (kty === 2) {
    if (cose.get(-1) !== 1) throw new Error('COSE_EC2_CURVE_UNSUPPORTED');
    const jwk = { kty: 'EC', crv: 'P-256', x: Buffer.from(cose.get(-2)).toString('base64url'), y: Buffer.from(cose.get(-3)).toString('base64url') };
    return { keyObject: crypto.createPublicKey({ key: jwk, format: 'jwk' }), algorithm: 'ES256', coseAlg: alg };
  }
  if (kty === 1) {
    if (cose.get(-1) !== 6) throw new Error('COSE_OKP_CURVE_UNSUPPORTED');
    const jwk = { kty: 'OKP', crv: 'Ed25519', x: Buffer.from(cose.get(-2)).toString('base64url') };
    return { keyObject: crypto.createPublicKey({ key: jwk, format: 'jwk' }), algorithm: 'EdDSA', coseAlg: alg };
  }
  if (kty === 3) {
    const jwk = { kty: 'RSA', n: Buffer.from(cose.get(-1)).toString('base64url'), e: Buffer.from(cose.get(-2)).toString('base64url') };
    return { keyObject: crypto.createPublicKey({ key: jwk, format: 'jwk' }), algorithm: 'RS256', coseAlg: alg };
  }
  throw new Error('COSE_KTY_UNSUPPORTED');
}

// ---------------------------------------------------------------------------------------------
// Wallet signature helpers (EVM personal_sign via @noble/curves + keccak; Solana Ed25519 native)
// ---------------------------------------------------------------------------------------------
let nobleCache = null;
function loadNoble() {
  if (nobleCache) return nobleCache;
  const req = createRequire('/opt/provadia/v79/package.json');
  const { secp256k1 } = req('@noble/curves/secp256k1.js');
  const { keccak_256 } = req('@noble/hashes/sha3.js');
  nobleCache = { secp256k1, keccak_256 };
  return nobleCache;
}

const B58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function base58Decode(str) {
  const s = String(str || '');
  if (!s || /[^1-9A-HJ-NP-Za-km-z]/.test(s)) return null;
  let n = 0n;
  for (const ch of s) n = n * 58n + BigInt(B58_ALPHABET.indexOf(ch));
  let hex = n.toString(16);
  if (hex.length % 2) hex = '0' + hex;
  const body = n === 0n ? Buffer.alloc(0) : Buffer.from(hex, 'hex');
  let zeros = 0;
  while (zeros < s.length && s[zeros] === '1') zeros++;
  return Buffer.concat([Buffer.alloc(zeros), body]);
}

export function canonicalWalletAddress(chain, address) {
  const c = String(chain || '').toLowerCase();
  const a = String(address || '').trim();
  if (/^0x[0-9a-fA-F]{40}$/.test(a) && (c === '' || c === 'evm' || c.includes('777111') || c === 'ethereum' || c === 'chain_777111')) {
    return { family: 'evm', address: a.toLowerCase() };
  }
  if ((c === '' || c.startsWith('sol')) && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a)) {
    const raw = base58Decode(a);
    if (raw && raw.length === 32) return { family: 'solana', address: a };
  }
  return null;
}

export function evmAddressFromPersonalSign(message, signatureHex) {
  const { secp256k1, keccak_256 } = loadNoble();
  const sig = Buffer.from(String(signatureHex || '').replace(/^0x/, ''), 'hex');
  if (sig.length !== 65) return null;
  const msgBytes = Buffer.from(String(message), 'utf8');
  const prefixed = Buffer.concat([Buffer.from(`\x19Ethereum Signed Message:\n${msgBytes.length}`, 'utf8'), msgBytes]);
  const digest = keccak_256(prefixed);
  let v = sig[64];
  if (v >= 27) v -= 27;
  if (v !== 0 && v !== 1) return null;
  const recovered = Buffer.concat([Buffer.from([v]), sig.subarray(0, 64)]);
  try {
    const pubCompressed = secp256k1.recoverPublicKey(recovered, digest, { prehash: false });
    const unc = secp256k1.Point.fromBytes(pubCompressed).toBytes(false);
    return '0x' + Buffer.from(keccak_256(unc.subarray(1))).subarray(12).toString('hex');
  } catch {
    return null;
  }
}

export function verifySolanaSignature(message, signatureB58OrB64, addressB58) {
  const pub = base58Decode(addressB58);
  if (!pub || pub.length !== 32) return false;
  let sig = base58Decode(signatureB58OrB64);
  if (!sig || sig.length !== 64) {
    try { sig = Buffer.from(String(signatureB58OrB64 || ''), 'base64'); } catch { sig = null; }
  }
  if (!sig || sig.length !== 64) return false;
  const spki = Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), pub]);
  try {
    return crypto.verify(null, Buffer.from(String(message), 'utf8'), crypto.createPublicKey({ key: spki, format: 'der', type: 'spki' }), sig);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------------------------
// Request helpers
// ---------------------------------------------------------------------------------------------
export function isLoopbackSocket(req) {
  const ip = String(req?.socket?.remoteAddress || '');
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
}

// Public ingress = anything nginx proxied (it always sets X-Real-IP + X-Forwarded-For) or a non-loopback socket.
export function isPublicIngress(req) {
  const h = req?.headers || {};
  if (h['x-forwarded-for'] || h['x-real-ip'] || h['forwarded'] || h['via'] || h['x-forwarded-host'] || h['x-forwarded-proto']) return true;
  return !isLoopbackSocket(req);
}

function clientIpKey(req) {
  const h = req?.headers || {};
  return String(h['x-real-ip'] || String(h['x-forwarded-for'] || '').split(',')[0] || req?.socket?.remoteAddress || 'unknown').trim();
}

export function computeQaLoopbackToken(keyBuf, tsMs = Date.now(), nonceHex = crypto.randomBytes(12).toString('hex')) {
  const mac = crypto.createHmac('sha256', keyBuf).update(`qa1|${tsMs}|${nonceHex}`).digest('hex');
  return `qa1.${tsMs}.${nonceHex}.${mac}`;
}

function safeEqualHex(a, b) {
  const ab = Buffer.from(String(a || ''), 'utf8');
  const bb = Buffer.from(String(b || ''), 'utf8');
  return ab.length === bb.length && ab.length > 0 && crypto.timingSafeEqual(ab, bb);
}

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function b64urlJson(seg) {
  return JSON.parse(Buffer.from(String(seg || ''), 'base64url').toString('utf8'));
}

function parseEnvText(text) {
  const out = {};
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

const ERR = (httpStatus, errorCode, extra = {}) => ({ ok: false, httpStatus, errorCode, ...extra });

// ---------------------------------------------------------------------------------------------
// GateAuthLockV81
// ---------------------------------------------------------------------------------------------
export class GateAuthLockV81 {
  constructor({
    kernel,
    providersEnvPath = DEFAULT_OAUTH_ENV_PATH,
    providerOverrides = null, // tests only: { google: { clientId, jwksUri, issuers? }, ... } — env file is then NOT read
    fetchImpl = (...a) => fetch(...a),
    qaKeyPath = DEFAULT_QA_KEY_PATH,
    captainTokenPath = DEFAULT_CAPTAIN_TOKEN_PATH,
    captainTokenVerifier = null, // tests only
    oidcCallbackUrl = DEFAULT_OIDC_CALLBACK_URL,
    returnOrigins = DEFAULT_RETURN_ORIGINS,
    newPassportsPerIpPerDay = 5,
  } = {}) {
    if (!kernel || !kernel.db) throw new Error('GATE00_AUTH_LOCK_REQUIRES_SHIELD_KERNEL');
    this.kernel = kernel;
    this.db = kernel.db;
    this.providersEnvPath = providersEnvPath;
    this.providerOverrides = providerOverrides;
    this.fetchImpl = fetchImpl;
    this.qaKeyPath = qaKeyPath;
    this.captainTokenPath = captainTokenPath;
    this.captainTokenVerifier = captainTokenVerifier;
    this.oidcCallbackUrl = oidcCallbackUrl;
    this.returnOrigins = new Set(returnOrigins);
    this.newPassportsPerIpPerDay = newPassportsPerIpPerDay;
    this.identityKey = Buffer.from(crypto.hkdfSync('sha256', kernel.vaultKey32, Buffer.from('provadia-v81-gate00'), Buffer.from('s11-identity-digest-v1'), 32));
    this.envCache = { mtimeMs: -1, size: -1, values: {} };
    this.jwksCache = new Map();
    this.handoffs = new Map();
    this.qaKey = null;
    this.qaIssuerActive = false;
    this.qaUsedNonces = new Map();
    this.usedGisTokens = new Map();
    this.ipCreationBuckets = new Map();
    this._initSchema();
  }

  _initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS shield_citizen_passports (
        passport_id TEXT PRIMARY KEY,
        created_via TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        created_at_ms INTEGER NOT NULL,
        last_sign_in_at_ms INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS shield_identity_bindings (
        digest TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        passport_id TEXT NOT NULL,
        created_at_ms INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_identity_bindings_passport ON shield_identity_bindings(passport_id);
      CREATE TABLE IF NOT EXISTS shield_permanent_bans (
        digest TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        ban_id TEXT NOT NULL,
        passport_id TEXT NOT NULL,
        reason_code TEXT NOT NULL,
        source TEXT NOT NULL,
        banned_at_ms INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_permanent_bans_ban ON shield_permanent_bans(ban_id);
      CREATE INDEX IF NOT EXISTS idx_permanent_bans_passport ON shield_permanent_bans(passport_id);
      CREATE TABLE IF NOT EXISTS shield_oidc_states (
        state_hash TEXT PRIMARY KEY,
        provider TEXT NOT NULL,
        nonce TEXT NOT NULL,
        link_passport_id TEXT,
        return_origin TEXT NOT NULL,
        created_at_ms INTEGER NOT NULL,
        expires_at_ms INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS shield_auth_challenges (
        challenge_id TEXT PRIMARY KEY,
        purpose TEXT NOT NULL,
        challenge TEXT NOT NULL,
        link_passport_id TEXT,
        meta_json TEXT,
        expires_at_ms INTEGER NOT NULL
      );
    `);
    try {
      const cols = this.db.prepare('PRAGMA table_info(shield_oidc_states)').all().map((c) => c.name);
      if (!cols.includes('code_verifier')) this.db.exec('ALTER TABLE shield_oidc_states ADD COLUMN code_verifier TEXT');
    } catch {}
  }

  // ---------------- S11 pseudonymous digests ----------------
  digest(kind, value) {
    return crypto.createHmac('sha256', this.identityKey).update(`${kind}|${value}`).digest('hex');
  }

  passportDigest(passportId) {
    return this.digest('passport', String(passportId));
  }

  // ---------------- provider configuration (runtime env read; values never logged) ----------------
  _loadProviderEnv() {
    try {
      const st = fs.statSync(this.providersEnvPath);
      if (st.mtimeMs !== this.envCache.mtimeMs || st.size !== this.envCache.size) {
        this.envCache = { mtimeMs: st.mtimeMs, size: st.size, values: parseEnvText(fs.readFileSync(this.providersEnvPath, 'utf8')) };
      }
    } catch {
      this.envCache = { mtimeMs: -1, size: -1, values: {} };
    }
    return this.envCache.values;
  }

  getProviderConfig(providerId) {
    const base = OIDC_PROVIDERS[String(providerId || '').toLowerCase()];
    if (!base) return null;
    if (this.providerOverrides) {
      const ov = this.providerOverrides[base.id];
      const cid = String(ov?.clientId || '').trim();
      const csec = String(ov?.clientSecret || '').trim();
      return { ...base, ...(ov || {}), clientId: cid, clientSecret: csec, hasClientSecret: Boolean(csec), configured: Boolean(cid) };
    }
    const env = this._loadProviderEnv();
    // env file first (Founder-managed, chmod 600), then the process environment (e.g. a systemd LoadCredential / ImportCredential)
    const clientId = base.envNames.map((n) => env[n]).find((v) => typeof v === 'string' && v.trim())
      || base.envNames.map((n) => process.env[n]).find((v) => typeof v === 'string' && v.trim()) || '';
    const secretNames = base.secretEnvNames || [];
    const clientSecret = secretNames.map((n) => env[n]).find((v) => typeof v === 'string' && v.trim())
      || secretNames.map((n) => process.env[n]).find((v) => typeof v === 'string' && v.trim()) || '';
    return {
      ...base,
      clientId: clientId.trim(),
      clientSecret: clientSecret.trim(),
      hasClientSecret: Boolean(clientSecret.trim()),
      configured: Boolean(clientId.trim()),
    };
  }

  providersStatus() {
    const providers = {};
    for (const id of Object.keys(OIDC_PROVIDERS)) {
      const cfg = this.getProviderConfig(id);
      const entry = {
        label: cfg.label,
        configured: cfg.configured,
        status: cfg.configured ? 'LIVE_JWKS_VERIFIED' : 'PROVIDER_CONFIGURATION_PENDING',
      };
      if (id === 'google' && cfg.configured) {
        entry.gisEnabled = true;
        entry.gisInitEndpoint = '/api/security/sessions/google-gis-init';
        entry.gisVerifyEndpoint = '/api/security/sessions/google-verify';
        entry.pkceRedirectEnabled = cfg.hasClientSecret;
        entry.redirectUri = this.oidcCallbackUrl;
      }
      providers[id] = entry;
    }
    providers.passkey = {
      label: 'Passkey (Built-In Device / WebAuthn)',
      configured: true,
      status: 'LIVE_S03_WEBAUTHN_PLATFORM_PREFERRED',
      authenticatorAttachment: 'platform',
    };
    const pending = Object.entries(providers).filter(([, v]) => !v.configured).map(([k]) => k);
    return {
      ok: true,
      version: GATE00_AUTH_LOCK_VERSION,
      providers,
      pendingProviders: pending,
      pendingNotice: pending.length ? PROVIDER_PENDING_MESSAGE : null,
      guestEntryAllowed: false,
      blankEmailEntryAllowed: false,
      rpId: this.kernel.rpId,
      envFileNamesAccepted: Object.fromEntries(Object.values(OIDC_PROVIDERS).map((p) => [p.id, p.envNames])),
    };
  }

  googleGisInit() {
    const cfg = this.getProviderConfig('google');
    if (!cfg || !cfg.configured) return ERR(503, 'OIDC_PROVIDER_CONFIGURATION_PENDING', { provider: 'google', message: PROVIDER_PENDING_MESSAGE, sessionIssued: false });
    const ch = this._storeChallenge('google_gis', { ttlMs: 15 * 60 * 1000 });
    return {
      ok: true,
      provider: 'google',
      configured: true,
      clientId: cfg.clientId,
      challengeId: ch.challengeId,
      nonce: ch.challenge,
      verifyEndpoint: '/api/security/sessions/google-verify',
      expiresAtMs: ch.expiresAtMs,
    };
  }

  // ---------------- JWKS cache + RS256 ID-token verification ----------------
  async _fetchJwks(cfg) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const r = await this.fetchImpl(cfg.jwksUri, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(`JWKS_HTTP_${r.status}`);
      const j = await r.json();
      const cc = String(r.headers?.get?.('cache-control') || '');
      const m = cc.match(/max-age=(\d+)/);
      const maxAgeMs = Math.min(Math.max((m ? Number(m[1]) : 3600) * 1000, 60_000), 24 * 3600 * 1000);
      const entry = { keys: Array.isArray(j.keys) ? j.keys : [], fetchedAt: Date.now(), maxAgeMs };
      this.jwksCache.set(cfg.id + '|' + cfg.jwksUri, entry);
      return entry;
    } finally {
      clearTimeout(timer);
    }
  }

  async _getJwk(cfg, kid) {
    const cacheKey = cfg.id + '|' + cfg.jwksUri;
    let entry = this.jwksCache.get(cacheKey);
    const fresh = entry && Date.now() - entry.fetchedAt < entry.maxAgeMs;
    let jwk = entry?.keys.find((k) => k.kid === kid);
    if (jwk && fresh) return jwk;
    // refetch when stale or on unknown kid (rotation), throttled to once per 30 s
    if (!entry || !fresh || (!jwk && Date.now() - entry.fetchedAt > 30_000)) {
      try { entry = await this._fetchJwks(cfg); } catch (err) { if (!entry) throw err; }
      jwk = entry.keys.find((k) => k.kid === kid);
    }
    return jwk || null;
  }

  async verifyIdToken(providerId, idToken, { expectedNonce, allowMissingNonce = false, nowMs = Date.now() } = {}) {
    const cfg = this.getProviderConfig(providerId);
    if (!cfg) return ERR(400, 'OIDC_PROVIDER_UNKNOWN');
    if (!cfg.configured) return ERR(503, 'OIDC_PROVIDER_CONFIGURATION_PENDING', { provider: cfg.id, message: PROVIDER_PENDING_MESSAGE, sessionIssued: false });
    const parts = String(idToken || '').split('.');
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return ERR(401, 'OIDC_TOKEN_MALFORMED');
    let header; let claims;
    try { header = b64urlJson(parts[0]); claims = b64urlJson(parts[1]); } catch { return ERR(401, 'OIDC_TOKEN_MALFORMED'); }
    if (header.alg !== 'RS256') return ERR(401, 'OIDC_ALG_NOT_ALLOWED', { alg: String(header.alg || '') });
    let jwk;
    try { jwk = await this._getJwk(cfg, header.kid); } catch { return ERR(503, 'OIDC_JWKS_UNREACHABLE'); }
    if (!jwk || jwk.kty !== 'RSA') return ERR(401, 'OIDC_UNKNOWN_SIGNING_KEY');
    let sigOk = false;
    try {
      const pub = crypto.createPublicKey({ key: { kty: 'RSA', n: jwk.n, e: jwk.e }, format: 'jwk' });
      sigOk = crypto.verify('RSA-SHA256', Buffer.from(`${parts[0]}.${parts[1]}`), pub, Buffer.from(parts[2], 'base64url'));
    } catch { sigOk = false; }
    if (!sigOk) return ERR(401, 'OIDC_SIGNATURE_INVALID');
    // issuer
    if (cfg.id === 'microsoft' && !cfg.issuers) {
      const tid = String(claims.tid || '');
      if (!/^[0-9a-f-]{36}$/i.test(tid) || claims.iss !== `https://login.microsoftonline.com/${tid}/v2.0`) return ERR(401, 'OIDC_ISSUER_INVALID');
    } else if (!(cfg.issuers || []).includes(claims.iss)) {
      return ERR(401, 'OIDC_ISSUER_INVALID');
    }
    // audience (+ azp when multiple audiences)
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!aud.includes(cfg.clientId)) return ERR(401, 'OIDC_AUDIENCE_INVALID');
    if (aud.length > 1 && claims.azp !== cfg.clientId) return ERR(401, 'OIDC_AZP_INVALID');
    const nowSec = Math.floor(nowMs / 1000);
    const skew = 60;
    if (!Number.isFinite(Number(claims.exp)) || Number(claims.exp) < nowSec - skew) return ERR(401, 'OIDC_TOKEN_EXPIRED');
    if (Number.isFinite(Number(claims.iat)) && Number(claims.iat) > nowSec + skew) return ERR(401, 'OIDC_TOKEN_ISSUED_IN_FUTURE');
    if (Number.isFinite(Number(claims.nbf)) && Number(claims.nbf) > nowSec + skew) return ERR(401, 'OIDC_TOKEN_NOT_YET_VALID');
    if (expectedNonce) {
      if (typeof claims.nonce !== 'string' || !safeEqualHex(claims.nonce, expectedNonce)) return ERR(401, 'OIDC_NONCE_MISMATCH');
    } else if (!allowMissingNonce) {
      return ERR(401, 'OIDC_NONCE_MISMATCH');
    }
    const sub = String(claims.sub || '');
    if (!sub) return ERR(401, 'OIDC_SUBJECT_MISSING');
    let emailVerified = false;
    if (cfg.id === 'google') emailVerified = claims.email_verified === true;
    else if (cfg.id === 'apple') emailVerified = claims.email_verified === true || claims.email_verified === 'true';
    else if (cfg.id === 'microsoft') emailVerified = claims.tid === MS_CONSUMER_TENANT_ID || claims.xms_edov === true || claims.xms_edov === '1';
    const rawEmail = claims.email || (cfg.id === 'microsoft' ? claims.preferred_username : null);
    const canonicalEmail = emailVerified ? canonicalizeEmail(rawEmail) : null;
    // subject namespace: Microsoft subjects are pairwise per app; scope by tenant to avoid cross-tenant collisions
    const subjectKey = cfg.id === 'microsoft' ? `${claims.tid}|${sub}` : sub;
    return { ok: true, provider: cfg.id, subjectKey, canonicalEmail, emailVerified };
  }

  // ---------------- bans ----------------
  findBan(digests) {
    const list = [...new Set((digests || []).filter(Boolean))];
    if (!list.length) return null;
    const q = this.db.prepare(`SELECT ban_id, kind, reason_code, banned_at_ms FROM shield_permanent_bans WHERE digest IN (${list.map(() => '?').join(',')}) LIMIT 1`);
    return q.get(...list) || null;
  }

  isPassportBanned(passportId) {
    return Boolean(passportId && this.findBan([this.passportDigest(passportId)]));
  }

  bannedResponse(ban, context) {
    this.kernel.logSecurityEvent('BANNED_IDENTITY_REJECTED', ban?.ban_id || 'ban', { context, matchedKind: ban?.kind || null });
    return ERR(403, 'ACCOUNT_PERMANENTLY_BANNED', {
      message: 'This Citizen Passport (or an identity linked to it) is permanently banned from PROVADIA.',
      matchedKind: ban?.kind || null,
    });
  }

  _digestsForPassport(passportId) {
    const rows = this.db.prepare('SELECT digest, kind FROM shield_identity_bindings WHERE passport_id = ?').all(passportId);
    const out = rows.map((r) => ({ digest: r.digest, kind: r.kind }));
    // Passkeys registered through the legacy session-bound /webauthn/register route are covered too.
    for (const c of this.db.prepare('SELECT credential_id, public_key_pem FROM webauthn_credentials WHERE account_id = ?').all(passportId)) {
      out.push({ digest: this.digest('passkey_cred', c.credential_id), kind: 'passkey_cred' });
      try {
        const der = crypto.createPublicKey(c.public_key_pem).export({ type: 'spki', format: 'der' });
        out.push({ digest: this.digest('passkey_key', sha256Hex(der)), kind: 'passkey_key' });
      } catch {}
    }
    out.push({ digest: this.passportDigest(passportId), kind: 'passport' });
    return out;
  }

  banPassport(passportId, { reasonCode = 'FOUNDER_PERMANENT_BAN', source = 'captain', note = '' } = {}) {
    const pid = String(passportId || '').trim();
    if (!pid) return ERR(400, 'PASSPORT_ID_REQUIRED');
    const banId = 'BAN-' + crypto.randomUUID();
    const now = Date.now();
    const digests = this._digestsForPassport(pid);
    const result = this.kernel._runInTx(() => {
      const ins = this.db.prepare(`INSERT OR IGNORE INTO shield_permanent_bans (digest, kind, ban_id, passport_id, reason_code, source, banned_at_ms) VALUES (?, ?, ?, ?, ?, ?, ?)`);
      let inserted = 0;
      for (const d of digests) inserted += Number(ins.run(d.digest, d.kind, banId, pid, String(reasonCode), String(source), now).changes || 0);
      const revoked = Number(this.db.prepare('UPDATE sessions SET revoked = 1 WHERE principal_id = ? AND revoked = 0').run(pid).changes || 0);
      this.db.prepare(`UPDATE shield_citizen_passports SET status = 'BANNED' WHERE passport_id = ?`).run(pid);
      return { inserted, revoked };
    });
    const kinds = {};
    for (const d of digests) kinds[d.kind] = (kinds[d.kind] || 0) + 1;
    this.kernel.logSecurityEvent('PERMANENT_BAN_APPLIED', pid, { banId, reasonCode, source, digestsBlacklisted: result.inserted, sessionsRevoked: result.revoked, note: String(note || '').slice(0, 200) });
    return { ok: true, banId, passportId: pid, reasonCode, source, digestsBlacklisted: result.inserted, digestKinds: kinds, sessionsRevoked: result.revoked };
  }

  autoBanForCriticalViolation({ passportId, category, source = 'auto', evidence = {} } = {}) {
    const reason = CRITICAL_AUTO_BAN_CATEGORIES[String(category || '').toUpperCase()];
    if (!reason) return { ok: false, banned: false, errorCode: 'CATEGORY_NOT_CRITICAL' };
    const pid = String(passportId || '').trim();
    const row = pid ? this.db.prepare('SELECT passport_id FROM shield_citizen_passports WHERE passport_id = ?').get(pid) : null;
    if (!row) return { ok: false, banned: false, errorCode: 'NO_VERIFIED_PASSPORT_TO_BAN' };
    const out = this.banPassport(pid, { reasonCode: reason, source: `auto:${source}`, note: JSON.stringify(evidence).slice(0, 200) });
    return { ...out, banned: out.ok };
  }

  listBans(limit = 50) {
    const bans = this.db.prepare(`
      SELECT ban_id, passport_id, reason_code, source, MIN(banned_at_ms) AS banned_at_ms, COUNT(*) AS digests
      FROM shield_permanent_bans GROUP BY ban_id ORDER BY banned_at_ms DESC LIMIT ?
    `).all(Math.max(1, Math.min(500, Number(limit) || 50)));
    return bans.map((b) => ({ banId: b.ban_id, passportId: b.passport_id, reasonCode: b.reason_code, source: b.source, bannedAtMs: Number(b.banned_at_ms), digestsBlacklisted: Number(b.digests) }));
  }

  // ---------------- passports + one-citizen binding ----------------
  getPassport(passportId) {
    return this.db.prepare('SELECT * FROM shield_citizen_passports WHERE passport_id = ?').get(String(passportId || '')) || null;
  }

  _newPassportId(prefix = 'CP') {
    return `${prefix}-${crypto.randomBytes(9).toString('hex').toUpperCase()}`;
  }

  _createPassport(createdVia, passportId = this._newPassportId()) {
    this.db.prepare('INSERT INTO shield_citizen_passports (passport_id, created_via, status, created_at_ms) VALUES (?, ?, ?, ?)').run(passportId, createdVia, 'ACTIVE', Date.now());
    this.kernel.registerCitizenPrincipal(passportId);
    return passportId;
  }

  _bind(digests, passportId) {
    const ins = this.db.prepare('INSERT OR IGNORE INTO shield_identity_bindings (digest, kind, passport_id, created_at_ms) VALUES (?, ?, ?, ?)');
    for (const d of digests) ins.run(d.digest, d.kind, passportId, Date.now());
  }

  _ownersOf(digests) {
    const list = digests.map((d) => d.digest);
    if (!list.length) return new Map();
    const rows = this.db.prepare(`SELECT digest, passport_id FROM shield_identity_bindings WHERE digest IN (${list.map(() => '?').join(',')})`).all(...list);
    return new Map(rows.map((r) => [r.digest, r.passport_id]));
  }

  _rateLimitNewPassport(req) {
    const key = clientIpKey(req);
    const day = Math.floor(Date.now() / 86_400_000);
    const rec = this.ipCreationBuckets.get(key) || { day, n: 0 };
    if (rec.day !== day) { rec.day = day; rec.n = 0; }
    if (rec.n >= this.newPassportsPerIpPerDay) return false;
    rec.n += 1;
    this.ipCreationBuckets.set(key, rec);
    return true;
  }

  // mode: 'signin' (primary digest may already own a passport) | 'register' (no digest may be bound elsewhere)
  resolvePassportForDigests({ digests, primaryKind, linkPassportId = null, createdVia, mode = 'signin', req = null }) {
    const banProbe = digests.map((d) => d.digest);
    if (linkPassportId) banProbe.push(this.passportDigest(linkPassportId));
    const ban = this.findBan(banProbe);
    if (ban) return this.bannedResponse(ban, `resolve:${createdVia}`);
    const owners = this._ownersOf(digests);
    const conflict = () => {
      this.kernel.logSecurityEvent('ONE_CITIZEN_ACCOUNT_ONLY_BLOCKED', linkPassportId || 'new', { createdVia, boundKinds: digests.filter((d) => owners.has(d.digest)).map((d) => d.kind) });
      return ERR(409, 'ONE_CITIZEN_ACCOUNT_ONLY', { message: 'An identity, passkey, wallet or payment method in this request is already bound to another Citizen Passport. One person = one account; sign in with your original login and link additional providers from there.' });
    };
    if (linkPassportId) {
      const link = this.getPassport(linkPassportId);
      if (!link || link.status !== 'ACTIVE') return ERR(401, 'PASSPORT_NOT_VERIFIED');
      for (const [, owner] of owners) if (owner !== linkPassportId) return conflict();
      this._bind(digests, linkPassportId);
      return { ok: true, passportId: linkPassportId, created: false, linked: true };
    }
    const primary = digests.find((d) => d.kind === primaryKind);
    const primaryOwner = primary ? owners.get(primary.digest) : null;
    if (primaryOwner && mode === 'signin') {
      for (const [, owner] of owners) if (owner !== primaryOwner) return conflict();
      const p = this.getPassport(primaryOwner);
      if (!p || p.status !== 'ACTIVE') return ERR(403, 'ACCOUNT_PERMANENTLY_BANNED');
      this._bind(digests, primaryOwner);
      return { ok: true, passportId: primaryOwner, created: false, linked: false };
    }
    if (owners.size > 0) return conflict();
    if (req && !this._rateLimitNewPassport(req)) return ERR(429, 'NEW_PASSPORT_RATE_LIMITED', { message: 'Too many new Citizen Passports from this network today.' });
    const pid = this._createPassport(createdVia);
    this._bind(digests, pid);
    this.kernel.logSecurityEvent('CITIZEN_PASSPORT_CREATED', pid, { createdVia, boundKinds: digests.map((d) => d.kind) });
    return { ok: true, passportId: pid, created: true, linked: false };
  }

  // ---------------- sessions ----------------
  issueVerifiedSession(passportId, req, { worldId = 'v77-hypercity', deviceLabel = 'Web Browser', ttlMs = 24 * 3600 * 1000, bindUserAgent = true, stepUp = false } = {}) {
    if (this.isPassportBanned(passportId)) return this.bannedResponse(this.findBan([this.passportDigest(passportId)]), 'issue');
    const p = this.getPassport(passportId);
    if (!p || p.status !== 'ACTIVE') return ERR(401, 'PASSPORT_NOT_VERIFIED');
    const out = this.kernel.issueSession(passportId, {
      worldId: String(worldId || 'v77-hypercity').slice(0, 64),
      deviceLabel: String(deviceLabel || 'Web Browser').slice(0, 64),
      userAgent: bindUserAgent ? String(req?.headers?.['user-agent'] || '') : '',
      ttlMs: Math.min(Math.max(Number(ttlMs) || 0, 60_000), 7 * 24 * 3600 * 1000),
    });
    if (stepUp) { this.kernel.elevateSessionStepUp(out.sessionNonce); out.stepUpVerified = true; }
    this.db.prepare('UPDATE shield_citizen_passports SET last_sign_in_at_ms = ? WHERE passport_id = ?').run(Date.now(), passportId);
    return { ...out, ok: true, passportId, createdVia: p.created_via };
  }

  _principalFromSignedToken(token) {
    try {
      const parts = Buffer.from(String(token), 'base64url').toString('utf8').split('|');
      if (parts.length !== 7) return null;
      const canonical = parts.slice(0, 6).join('|');
      const ok = crypto.verify(null, Buffer.from(canonical, 'utf8'), this.kernel.ed25519Keys.publicKey, Buffer.from(parts[6], 'hex'));
      return ok ? parts[3] : null;
    } catch {
      return null;
    }
  }

  // Server truth for "is this browser a signed-in citizen?" (session refresh / city entry / checkout)
  validateSession(token, req, { bodyCitizenId = null } = {}) {
    const tok = String(token || '').trim();
    if (!tok) return ERR(401, 'SHIELD_SESSION_REQUIRED');
    const v = this.kernel.verifySession(tok, { bodyCitizenId, userAgent: String(req?.headers?.['user-agent'] || '') });
    if (!v.ok) {
      const pid = this._principalFromSignedToken(tok);
      if (pid && this.isPassportBanned(pid)) return this.bannedResponse(this.findBan([this.passportDigest(pid)]), 'validate');
      return ERR(v.errorCode === 'IDOR_PRINCIPAL_MISMATCH_DENIED' ? 403 : 401, v.errorCode || 'SESSION_INVALID');
    }
    if (this.isPassportBanned(v.principalId)) return this.bannedResponse(this.findBan([this.passportDigest(v.principalId)]), 'validate');
    const p = this.getPassport(v.principalId);
    if (!p) return ERR(401, 'PASSPORT_NOT_VERIFIED', { message: 'Session predates verified sign-in; sign in again with Google or Passkey.' });
    if (p.status !== 'ACTIVE') return ERR(403, 'ACCOUNT_PERMANENTLY_BANNED');
    if (p.created_via === 'qa_loopback' && req && isPublicIngress(req)) return ERR(403, 'QA_SESSION_PUBLIC_INGRESS_FORBIDDEN');
    const row = this.db.prepare('SELECT expires_at_ms, step_up_verified_at_ms FROM sessions WHERE session_nonce = ?').get(v.sessionNonce);
    return { ok: true, passportId: v.principalId, sessionNonce: v.sessionNonce, worldId: v.worldId, createdVia: p.created_via, expiresAt: Number(row?.expires_at_ms || 0), stepUpVerifiedAtMs: Number(row?.step_up_verified_at_ms || 0) };
  }

  revokeUnverifiedLegacySessions() {
    const n = Number(this.db.prepare(`
      UPDATE sessions SET revoked = 1
      WHERE revoked = 0 AND principal_id NOT IN (SELECT passport_id FROM shield_citizen_passports)
    `).run().changes || 0);
    if (n > 0) this.kernel.logSecurityEvent('LEGACY_UNVERIFIED_SESSIONS_REVOKED', 'gate00', { revoked: n });
    return n;
  }

  // ---------------- OIDC ----------------
  _cleanReturnOrigin(raw) {
    try {
      const o = new URL(String(raw || '')).origin;
      if (this.returnOrigins.has(o)) return o;
    } catch {}
    return [...this.returnOrigins][0] || 'https://provadiacoin.com';
  }

  startOidc({ provider, returnTo, linkPassportId = null }) {
    const cfg = this.getProviderConfig(provider);
    if (!cfg) return ERR(503, 'OIDC_PROVIDER_CONFIGURATION_PENDING', { provider: String(provider || ''), message: PROVIDER_PENDING_MESSAGE, sessionIssued: false });
    if (!cfg.configured) return ERR(503, 'OIDC_PROVIDER_CONFIGURATION_PENDING', { provider: cfg.id, message: PROVIDER_PENDING_MESSAGE, sessionIssued: false });
    const usePkceCodeFlow = Boolean(cfg.id === 'google' && cfg.hasClientSecret && cfg.tokenEndpoint);
    const rawState = crypto.randomBytes(28).toString('base64url');
    const state = usePkceCodeFlow ? `prv81_${rawState}` : rawState;
    const nonce = crypto.randomBytes(24).toString('base64url');
    const codeVerifier = usePkceCodeFlow ? crypto.randomBytes(32).toString('base64url') : null;
    const now = Date.now();
    this.db.prepare('DELETE FROM shield_oidc_states WHERE expires_at_ms < ?').run(now);
    this.db.prepare('INSERT INTO shield_oidc_states (state_hash, provider, nonce, link_passport_id, return_origin, code_verifier, created_at_ms, expires_at_ms) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(sha256Hex(state), cfg.id, nonce, linkPassportId, this._cleanReturnOrigin(returnTo), codeVerifier, now, now + 10 * 60 * 1000);
    const u = new URL(cfg.authorizeEndpoint);
    u.searchParams.set('client_id', cfg.clientId);
    u.searchParams.set('redirect_uri', this.oidcCallbackUrl);
    if (usePkceCodeFlow) {
      const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
      u.searchParams.set('response_type', 'code');
      u.searchParams.set('scope', cfg.scope);
      u.searchParams.set('state', state);
      u.searchParams.set('nonce', nonce);
      u.searchParams.set('code_challenge', codeChallenge);
      u.searchParams.set('code_challenge_method', 'S256');
      u.searchParams.set('access_type', 'online');
      u.searchParams.set('prompt', 'select_account');
    } else {
      u.searchParams.set('response_type', cfg.responseType);
      u.searchParams.set('response_mode', 'form_post');
      u.searchParams.set('scope', cfg.scope);
      u.searchParams.set('state', state);
      u.searchParams.set('nonce', nonce);
      if (cfg.id !== 'apple') u.searchParams.set('prompt', 'select_account');
    }
    return {
      ok: true,
      provider: cfg.id,
      flow: usePkceCodeFlow ? 'authorization_code_pkce' : 'oidc_form_post',
      redirectUri: this.oidcCallbackUrl,
      authorizeUrl: u.toString(),
      state,
      expiresInSec: 600,
      linking: Boolean(linkPassportId),
    };
  }

  peekOidcStateExists(state) {
    if (!state) return false;
    const h = sha256Hex(String(state));
    const row = this.db.prepare('SELECT expires_at_ms FROM shield_oidc_states WHERE state_hash = ?').get(h);
    return Boolean(row && Date.now() <= Number(row.expires_at_ms));
  }

  _consumeOidcState(state) {
    const h = sha256Hex(String(state || ''));
    const row = this.db.prepare('SELECT * FROM shield_oidc_states WHERE state_hash = ?').get(h);
    if (!row) return null;
    this.db.prepare('DELETE FROM shield_oidc_states WHERE state_hash = ?').run(h);
    if (Date.now() > Number(row.expires_at_ms)) return null;
    return row;
  }

  async completeOidc({ provider, idToken, code = null, state, req, worldId = 'v77-hypercity' }) {
    const st = this._consumeOidcState(state);
    if (!st) return ERR(401, 'OIDC_STATE_INVALID_OR_EXPIRED');
    if (provider && String(provider).toLowerCase() !== st.provider) return ERR(401, 'OIDC_STATE_PROVIDER_MISMATCH');
    let resolvedIdToken = String(idToken || '').trim();
    if (!resolvedIdToken && code) {
      const cfg = this.getProviderConfig(st.provider);
      if (!cfg || !cfg.configured || !cfg.hasClientSecret || !cfg.tokenEndpoint) {
        return { ...ERR(503, 'OIDC_PROVIDER_CONFIGURATION_PENDING'), returnOrigin: st.return_origin };
      }
      try {
        const form = new URLSearchParams();
        form.set('grant_type', 'authorization_code');
        form.set('code', String(code));
        form.set('client_id', cfg.clientId);
        form.set('client_secret', cfg.clientSecret);
        form.set('redirect_uri', this.oidcCallbackUrl);
        if (st.code_verifier) form.set('code_verifier', st.code_verifier);
        const tr = await this.fetchImpl(cfg.tokenEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
          body: form.toString(),
          signal: AbortSignal.timeout(8000),
        });
        const tj = await tr.json().catch(() => ({}));
        if (!tr.ok || !tj.id_token) {
          this.kernel.logSecurityEvent('OIDC_CODE_EXCHANGE_REJECTED', 'oidc', { provider: st.provider, status: tr.status });
          return { ...ERR(401, 'OIDC_CODE_EXCHANGE_FAILED'), returnOrigin: st.return_origin };
        }
        resolvedIdToken = String(tj.id_token);
      } catch {
        return { ...ERR(503, 'OIDC_TOKEN_ENDPOINT_UNREACHABLE'), returnOrigin: st.return_origin };
      }
    }
    const ver = await this.verifyIdToken(st.provider, resolvedIdToken, { expectedNonce: st.nonce });
    if (!ver.ok) {
      this.kernel.logSecurityEvent('OIDC_ID_TOKEN_REJECTED', 'oidc', { provider: st.provider, errorCode: ver.errorCode });
      return { ...ver, returnOrigin: st.return_origin };
    }
    if (st.provider === 'google' && (!ver.emailVerified || !ver.canonicalEmail)) {
      return { ...ERR(401, 'GOOGLE_EMAIL_NOT_VERIFIED'), returnOrigin: st.return_origin };
    }
    const digests = [{ kind: 'oidc_sub', digest: this.digest('oidc_sub', `${ver.provider}|${ver.subjectKey}`) }];
    if (ver.canonicalEmail) digests.push({ kind: 'email', digest: this.digest('email', ver.canonicalEmail) });
    let linkPassportId = st.link_passport_id || null;
    if (linkPassportId && this.isPassportBanned(linkPassportId)) return { ...this.bannedResponse(this.findBan([this.passportDigest(linkPassportId)]), 'oidc-link'), returnOrigin: st.return_origin };
    const res = this.resolvePassportForDigests({ digests, primaryKind: 'oidc_sub', linkPassportId, createdVia: `oidc_${ver.provider}`, mode: 'signin', req });
    if (!res.ok) return { ...res, returnOrigin: st.return_origin };
    const sess = this.issueVerifiedSession(res.passportId, req, { worldId, deviceLabel: `OIDC ${ver.provider}` });
    if (!sess.ok) return { ...sess, returnOrigin: st.return_origin };
    this.kernel.logSecurityEvent('OIDC_SIGN_IN_VERIFIED', res.passportId, { provider: ver.provider, created: res.created, linked: res.linked, emailBound: Boolean(ver.canonicalEmail) });
    return { ...sess, provider: ver.provider, created: res.created, linked: res.linked, emailDigestBound: Boolean(ver.canonicalEmail), returnOrigin: st.return_origin };
  }

  // Google Identity Services (accounts.google.com/gsi/client popup / One-Click) RS256 JWKS verification
  async verifyGoogleGis({ idToken = null, credential = null, accessToken = null, challengeId = null, linkPassportId = null, req = null, worldId = 'v77-hypercity' } = {}) {
    const cfg = this.getProviderConfig('google');
    if (!cfg || !cfg.configured) return ERR(503, 'OIDC_PROVIDER_CONFIGURATION_PENDING', { provider: 'google', message: PROVIDER_PENDING_MESSAGE, sessionIssued: false });
    const jwt = String(idToken || credential || '').trim();
    const now = Date.now();
    for (const [k, exp] of this.usedGisTokens) if (exp < now) this.usedGisTokens.delete(k);

    let subjectKey = null;
    let canonicalEmail = null;
    let emailVerified = false;

    if (jwt) {
      let expectedNonce = null;
      if (challengeId) {
        const ch = this._consumeChallenge(challengeId, 'google_gis');
        if (!ch) return ERR(401, 'GOOGLE_GIS_CHALLENGE_EXPIRED');
        expectedNonce = ch.challenge;
      }
      const tokenHash = sha256Hex(jwt);
      if (this.usedGisTokens.has(tokenHash)) return ERR(401, 'GOOGLE_ID_TOKEN_REPLAYED');
      const ver = await this.verifyIdToken('google', jwt, { expectedNonce, allowMissingNonce: !expectedNonce });
      if (!ver.ok) {
        this.kernel.logSecurityEvent('GOOGLE_GIS_TOKEN_REJECTED', 'google_gis', { errorCode: ver.errorCode });
        return ver;
      }
      if (!ver.emailVerified || !ver.canonicalEmail) return ERR(401, 'GOOGLE_EMAIL_NOT_VERIFIED');
      this.usedGisTokens.set(tokenHash, now + 2 * 3600 * 1000);
      subjectKey = ver.subjectKey;
      canonicalEmail = ver.canonicalEmail;
      emailVerified = true;
    } else if (accessToken && cfg.tokenInfoEndpoint && cfg.userinfoEndpoint) {
      const at = String(accessToken).trim();
      const tokenHash = sha256Hex(`at:${at}`);
      if (this.usedGisTokens.has(tokenHash)) return ERR(401, 'GOOGLE_ACCESS_TOKEN_REPLAYED');
      try {
        const [tiRes, uiRes] = await Promise.all([
          this.fetchImpl(`${cfg.tokenInfoEndpoint}?access_token=${encodeURIComponent(at)}`, { signal: AbortSignal.timeout(6000) }),
          this.fetchImpl(cfg.userinfoEndpoint, { headers: { Authorization: `Bearer ${at}`, Accept: 'application/json' }, signal: AbortSignal.timeout(6000) }),
        ]);
        const ti = await tiRes.json().catch(() => ({}));
        const ui = await uiRes.json().catch(() => ({}));
        if (!tiRes.ok || !uiRes.ok) return ERR(401, 'GOOGLE_TOKENINFO_INVALID');
        if (String(ti.aud || '') !== cfg.clientId) return ERR(401, 'OIDC_AUDIENCE_INVALID');
        if (!(Number(ti.expires_in) > 0)) return ERR(401, 'OIDC_TOKEN_EXPIRED');
        if (ui.email_verified !== true || !ui.sub) return ERR(401, 'GOOGLE_EMAIL_NOT_VERIFIED');
        canonicalEmail = canonicalizeEmail(ui.email);
        if (!canonicalEmail) return ERR(401, 'GOOGLE_EMAIL_NOT_VERIFIED');
        subjectKey = String(ui.sub);
        emailVerified = true;
        this.usedGisTokens.set(tokenHash, now + 3600 * 1000);
      } catch {
        return ERR(503, 'GOOGLE_VERIFICATION_UNREACHABLE');
      }
    } else {
      return ERR(401, 'GOOGLE_CREDENTIAL_REQUIRED', { message: 'A real Google-signed RS256 credential is required.' });
    }

    const digests = [
      { kind: 'oidc_sub', digest: this.digest('oidc_sub', `google|${subjectKey}`) },
      { kind: 'email', digest: this.digest('email', canonicalEmail) },
    ];
    if (linkPassportId && this.isPassportBanned(linkPassportId)) return this.bannedResponse(this.findBan([this.passportDigest(linkPassportId)]), 'google-gis-link');
    const res = this.resolvePassportForDigests({ digests, primaryKind: 'oidc_sub', linkPassportId, createdVia: 'oidc_google', mode: 'signin', req });
    if (!res.ok) return res;
    const sess = this.issueVerifiedSession(res.passportId, req, { worldId, deviceLabel: 'Google Sign-In' });
    if (!sess.ok) return sess;
    this.kernel.logSecurityEvent('GOOGLE_GIS_SIGN_IN_VERIFIED', res.passportId, { created: res.created, linked: res.linked, emailVerified });
    return { ...sess, provider: 'google', created: res.created, linked: res.linked, emailDigestBound: true };
  }

  createHandoff(sessionResult) {
    const code = crypto.randomBytes(24).toString('base64url');
    const now = Date.now();
    for (const [k, v] of this.handoffs) if (v.expiresAt < now) this.handoffs.delete(k);
    this.handoffs.set(sha256Hex(code), { expiresAt: now + 120_000, payload: { sessionToken: sessionResult.sessionToken, passportId: sessionResult.passportId, expiresAt: sessionResult.expiresAt, provider: sessionResult.provider || null, created: Boolean(sessionResult.created) } });
    return code;
  }

  redeemHandoff(code) {
    const h = sha256Hex(String(code || ''));
    const rec = this.handoffs.get(h);
    if (!rec) return ERR(401, 'HANDOFF_CODE_INVALID');
    this.handoffs.delete(h);
    if (Date.now() > rec.expiresAt) return ERR(401, 'HANDOFF_CODE_EXPIRED');
    if (this.isPassportBanned(rec.payload.passportId)) return this.bannedResponse(this.findBan([this.passportDigest(rec.payload.passportId)]), 'handoff');
    return { ok: true, ...rec.payload };
  }

  // ---------------- S03 passkeys ----------------
  _storeChallenge(purpose, { linkPassportId = null, meta = null, ttlMs = 5 * 60 * 1000 } = {}) {
    const challengeId = crypto.randomBytes(16).toString('hex');
    const challenge = crypto.randomBytes(32).toString('base64url');
    const now = Date.now();
    this.db.prepare('DELETE FROM shield_auth_challenges WHERE expires_at_ms < ?').run(now);
    this.db.prepare('INSERT INTO shield_auth_challenges (challenge_id, purpose, challenge, link_passport_id, meta_json, expires_at_ms) VALUES (?, ?, ?, ?, ?, ?)')
      .run(challengeId, purpose, challenge, linkPassportId, meta ? JSON.stringify(meta) : null, now + ttlMs);
    return { challengeId, challenge, expiresAtMs: now + ttlMs };
  }

  _consumeChallenge(challengeId, purpose) {
    const row = this.db.prepare('SELECT * FROM shield_auth_challenges WHERE challenge_id = ? AND purpose = ?').get(String(challengeId || ''), purpose);
    if (!row) return null;
    this.db.prepare('DELETE FROM shield_auth_challenges WHERE challenge_id = ?').run(row.challenge_id);
    if (Date.now() > Number(row.expires_at_ms)) return null;
    return row;
  }

  passkeyRegisterChallenge({ linkPassportId = null } = {}) {
    const userHandle = crypto.randomBytes(16).toString('base64url');
    const ch = this._storeChallenge('passkey_register', { linkPassportId, meta: { userHandle } });
    return {
      ok: true,
      challengeId: ch.challengeId,
      publicKey: {
        challenge: ch.challenge,
        rp: { id: this.kernel.rpId, name: 'PROVADIA Citizen Passport' },
        user: { id: userHandle, name: 'citizen-passport', displayName: 'Citizen Passport' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -8 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          residentKey: 'preferred',
          requireResidentKey: false,
          userVerification: 'preferred',
        },
        hints: ['client-device'],
        attestation: 'none',
        timeout: 300000,
      },
      expiresAtMs: ch.expiresAtMs,
      linking: Boolean(linkPassportId),
    };
  }

  _verifyClientData(clientDataJSONBase64Url, expectedType, expectedChallenge) {
    let clientData;
    try { clientData = JSON.parse(Buffer.from(String(clientDataJSONBase64Url || ''), 'base64url').toString('utf8')); } catch { return ERR(401, 'WEBAUTHN_INVALID_CLIENT_DATA_JSON'); }
    if (clientData.type !== expectedType) return ERR(401, 'WEBAUTHN_CLIENT_DATA_TYPE_MISMATCH');
    if (!safeEqualHex(clientData.challenge, expectedChallenge)) return ERR(401, 'WEBAUTHN_CHALLENGE_MISMATCH');
    if (!this.kernel.allowedOrigins.has(clientData.origin)) return ERR(401, 'WEBAUTHN_ORIGIN_NOT_ALLOWED');
    return { ok: true, clientData };
  }

  passkeyRegister({ challengeId, credentialId, attestationObjectBase64Url, clientDataJSONBase64Url, req, linkPassportId = null, worldId = 'v77-hypercity' }) {
    const ch = this._consumeChallenge(challengeId, 'passkey_register');
    if (!ch) return ERR(401, 'WEBAUTHN_REGISTRATION_CHALLENGE_EXPIRED');
    const effectiveLink = linkPassportId || ch.link_passport_id || null;
    if (ch.link_passport_id && linkPassportId && ch.link_passport_id !== linkPassportId) return ERR(403, 'SHIELD_IDOR_FORBIDDEN');
    const cd = this._verifyClientData(clientDataJSONBase64Url, 'webauthn.create', ch.challenge);
    if (!cd.ok) return cd;
    let auth;
    try {
      const [att] = decodeCbor(Buffer.from(String(attestationObjectBase64Url || ''), 'base64url'));
      if (!(att instanceof Map) || !Buffer.isBuffer(att.get('authData'))) return ERR(400, 'WEBAUTHN_ATTESTATION_MALFORMED');
      auth = parseWebAuthnAuthData(att.get('authData'));
    } catch (err) {
      return ERR(400, 'WEBAUTHN_ATTESTATION_MALFORMED', { detail: String(err.message || err) });
    }
    const expectedRpHash = crypto.createHash('sha256').update(this.kernel.rpId).digest();
    if (!crypto.timingSafeEqual(expectedRpHash, auth.rpIdHash)) return ERR(401, 'WEBAUTHN_RP_ID_HASH_MISMATCH');
    if (!auth.up) return ERR(401, 'WEBAUTHN_USER_PRESENCE_MISSING');
    if (!auth.at || !auth.credentialId || !auth.cosePublicKey) return ERR(400, 'WEBAUTHN_ATTESTED_CREDENTIAL_MISSING');
    const credIdB64u = Buffer.from(auth.credentialId).toString('base64url');
    if (String(credentialId || '') !== credIdB64u) return ERR(401, 'WEBAUTHN_CREDENTIAL_ID_MISMATCH');
    let key;
    try { key = coseKeyToKeyObject(auth.cosePublicKey); } catch (err) { return ERR(400, 'WEBAUTHN_COSE_KEY_UNSUPPORTED', { detail: String(err.message || err) }); }
    const spkiDer = key.keyObject.export({ type: 'spki', format: 'der' });
    const digests = [
      { kind: 'passkey_cred', digest: this.digest('passkey_cred', credIdB64u) },
      { kind: 'passkey_key', digest: this.digest('passkey_key', sha256Hex(spkiDer)) },
    ];
    const res = this.resolvePassportForDigests({ digests, primaryKind: 'passkey_cred', linkPassportId: effectiveLink, createdVia: 'passkey', mode: 'register', req: effectiveLink ? null : req });
    if (!res.ok) return res;
    const reg = this.kernel.registerPasskey(res.passportId, {
      credentialId: credIdB64u,
      publicKeyPem: key.keyObject.export({ type: 'spki', format: 'pem' }),
      algorithm: key.algorithm,
      initialSignCount: auth.signCount,
      label: 'Citizen Passport Passkey',
    });
    if (!reg.ok) return ERR(400, reg.errorCode || 'WEBAUTHN_REGISTER_FAILED');
    const sess = this.issueVerifiedSession(res.passportId, req, { worldId, deviceLabel: 'Passkey', stepUp: true });
    if (!sess.ok) return sess;
    return { ...sess, created: res.created, linked: res.linked, credentialId: credIdB64u, algorithm: key.algorithm, attestationFormatAccepted: 'none/self (no attestation CA trust claimed)' };
  }

  passkeyLoginChallenge() {
    const ch = this._storeChallenge('passkey_login');
    return {
      ok: true,
      challengeId: ch.challengeId,
      publicKey: { challenge: ch.challenge, rpId: this.kernel.rpId, userVerification: 'preferred', hints: ['client-device'], timeout: 300000 },
      expiresAtMs: ch.expiresAtMs,
    };
  }

  // Strict assertion verification against a server-held challenge (client-supplied challenge/origin/rpId ignored)
  verifyPasskeyAssertionStrict(principalId, assertion, serverChallenge, challengeExpiresAtMs) {
    const a = assertion || {};
    if (!a.credentialId || !a.authenticatorDataBase64Url || !a.clientDataJSONBase64Url || !a.signatureBase64Url) return ERR(401, 'WEBAUTHN_FULL_ASSERTION_REQUIRED');
    if (serverChallenge) {
      this.db.prepare(`
        INSERT INTO webauthn_challenges (challenge_key, challenge, expires_at_ms) VALUES (?, ?, ?)
        ON CONFLICT(challenge_key) DO UPDATE SET challenge = excluded.challenge, expires_at_ms = excluded.expires_at_ms
      `).run(`${principalId}:authentication`, serverChallenge, Number(challengeExpiresAtMs) || Date.now() + 300_000);
    }
    const out = this.kernel.verifyPasskeyAssertion(principalId, {
      credentialId: String(a.credentialId),
      authenticatorDataBase64Url: String(a.authenticatorDataBase64Url),
      clientDataJSONBase64Url: String(a.clientDataJSONBase64Url),
      signatureBase64Url: String(a.signatureBase64Url),
      requireUserVerification: Boolean(a.requireUserVerification),
    });
    return out.ok ? out : ERR(401, out.errorCode || 'PASSKEY_ASSERTION_INVALID');
  }

  passkeyLogin({ challengeId, assertion, req, worldId = 'v77-hypercity' }) {
    const ch = this._consumeChallenge(challengeId, 'passkey_login');
    if (!ch) return ERR(401, 'WEBAUTHN_CHALLENGE_EXPIRED');
    const credId = String(assertion?.credentialId || '');
    const cred = credId ? this.db.prepare('SELECT account_id, public_key_pem FROM webauthn_credentials WHERE credential_id = ?').get(credId) : null;
    if (!cred) return ERR(401, 'WEBAUTHN_UNKNOWN_CREDENTIAL');
    const probe = [this.passportDigest(cred.account_id), this.digest('passkey_cred', credId)];
    try { probe.push(this.digest('passkey_key', sha256Hex(crypto.createPublicKey(cred.public_key_pem).export({ type: 'spki', format: 'der' })))); } catch {}
    const ban = this.findBan(probe);
    if (ban) return this.bannedResponse(ban, 'passkey-login');
    const p = this.getPassport(cred.account_id);
    if (!p || p.status !== 'ACTIVE') return ERR(401, 'PASSPORT_NOT_VERIFIED');
    const v = this.verifyPasskeyAssertionStrict(cred.account_id, assertion, ch.challenge, ch.expires_at_ms);
    if (!v.ok) return v;
    return this.issueVerifiedSession(cred.account_id, req, { worldId, deviceLabel: 'Passkey', stepUp: true });
  }

  // ---------------- wallet + payment fingerprints ----------------
  walletDigestsFor(address) {
    const out = [];
    for (const chain of ['evm', 'solana']) {
      const c = canonicalWalletAddress(chain, address);
      if (c) out.push({ kind: 'wallet', digest: this.digest('wallet', `${c.family}|${c.address}`) });
    }
    return out;
  }

  walletChallenge({ passportId, chain, address }) {
    const c = canonicalWalletAddress(chain, address);
    if (!c) return ERR(400, 'WALLET_ADDRESS_INVALID');
    const ch = this._storeChallenge('wallet_link', { linkPassportId: passportId, meta: { family: c.family, address: c.address } });
    const message = `PROVADIA Citizen Passport wallet link\nPassport: ${passportId}\nWallet: ${c.address}\nNonce: ${ch.challenge}\nNo transaction. No gas. signAllowed:false for AI.`;
    this.db.prepare('UPDATE shield_auth_challenges SET meta_json = ? WHERE challenge_id = ?').run(JSON.stringify({ family: c.family, address: c.address, message }), ch.challengeId);
    return { ok: true, challengeId: ch.challengeId, family: c.family, message, expiresAtMs: ch.expiresAtMs };
  }

  linkWallet({ passportId, challengeId, signature }) {
    const ch = this._consumeChallenge(challengeId, 'wallet_link');
    if (!ch || ch.link_passport_id !== passportId) return ERR(401, 'WALLET_CHALLENGE_INVALID_OR_EXPIRED');
    const meta = JSON.parse(ch.meta_json || '{}');
    let proven = false;
    if (meta.family === 'evm') proven = evmAddressFromPersonalSign(meta.message, signature) === meta.address;
    else if (meta.family === 'solana') proven = verifySolanaSignature(meta.message, signature, meta.address);
    if (!proven) return ERR(401, 'WALLET_SIGNATURE_INVALID');
    const digests = [{ kind: 'wallet', digest: this.digest('wallet', `${meta.family}|${meta.address}`) }];
    const res = this.resolvePassportForDigests({ digests, primaryKind: 'wallet', linkPassportId: passportId, createdVia: 'wallet_link', mode: 'register' });
    if (!res.ok) return res;
    this.kernel.logSecurityEvent('WALLET_LINKED_TO_PASSPORT', passportId, { family: meta.family });
    return { ok: true, passportId, family: meta.family, walletDigestBound: true, signAllowed: false };
  }

  checkWalletBan(address) {
    const ban = this.findBan(this.walletDigestsFor(address).map((d) => d.digest));
    return ban ? this.bannedResponse(ban, 'wallet') : null;
  }

  bindPaymentFingerprint(passportId, fingerprint) {
    const fp = String(fingerprint || '').trim();
    if (!passportId || !fp) return ERR(400, 'PAYMENT_FINGERPRINT_REQUIRED');
    const digests = [{ kind: 'payment_fp', digest: this.digest('payment_fp', fp) }];
    if (!this.getPassport(passportId)) return ERR(401, 'PASSPORT_NOT_VERIFIED');
    return this.resolvePassportForDigests({ digests, primaryKind: 'payment_fp', linkPassportId: passportId, createdVia: 'payment_fp', mode: 'register' });
  }

  checkPaymentFingerprintBan(fingerprint) {
    const fp = String(fingerprint || '').trim();
    if (!fp) return null;
    const ban = this.findBan([this.digest('payment_fp', fp)]);
    return ban ? this.bannedResponse(ban, 'payment_fp') : null;
  }

  // Checkout / commerce gate: any identifier present in the request that is banned → 403.
  checkoutBanGate({ sessionToken = '', passportHeader = '', walletAddresses = [], req = null } = {}) {
    const probe = [];
    let passportId = null;
    if (sessionToken) {
      const v = this.validateSession(sessionToken, req);
      if (!v.ok && v.httpStatus === 403 && v.errorCode === 'ACCOUNT_PERMANENTLY_BANNED') return v;
      if (v.ok) passportId = v.passportId;
    }
    if (passportId) probe.push(this.passportDigest(passportId));
    if (passportHeader) probe.push(this.passportDigest(String(passportHeader).trim()));
    for (const w of walletAddresses) for (const d of this.walletDigestsFor(w)) probe.push(d.digest);
    const ban = this.findBan(probe);
    return ban ? this.bannedResponse(ban, 'checkout') : null;
  }

  // ---------------- headless QA (loopback-only ephemeral HMAC) ----------------
  initQaLoopbackKey() {
    const key = crypto.randomBytes(32);
    const dir = path.dirname(this.qaKeyPath);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    const tmp = `${this.qaKeyPath}.tmp.${process.pid}`;
    fs.writeFileSync(tmp, key.toString('hex') + '\n', { mode: 0o600 });
    fs.renameSync(tmp, this.qaKeyPath);
    try { fs.chmodSync(this.qaKeyPath, 0o600); } catch {}
    this.qaKey = key;
    this.qaIssuerActive = true;
    return { ok: true, keyPath: this.qaKeyPath, rotatedAtMs: Date.now() };
  }

  verifyQaToken(token, nowMs = Date.now()) {
    if (!this.qaIssuerActive || !this.qaKey) return ERR(404, 'QA_ISSUER_INACTIVE_ON_THIS_PORT');
    const m = String(token || '').match(/^qa1\.(\d{10,16})\.([0-9a-f]{16,64})\.([0-9a-f]{64})$/);
    if (!m) return ERR(401, 'QA_TOKEN_INVALID');
    const ts = Number(m[1]);
    if (Math.abs(nowMs - ts) > QA_TOKEN_MAX_SKEW_MS) return ERR(401, 'QA_TOKEN_EXPIRED');
    const expected = crypto.createHmac('sha256', this.qaKey).update(`qa1|${ts}|${m[2]}`).digest('hex');
    if (!safeEqualHex(expected, m[3])) return ERR(401, 'QA_TOKEN_INVALID');
    for (const [k, exp] of this.qaUsedNonces) if (exp < nowMs) this.qaUsedNonces.delete(k);
    if (this.qaUsedNonces.has(m[2])) return ERR(401, 'QA_TOKEN_REPLAYED');
    this.qaUsedNonces.set(m[2], nowMs + QA_TOKEN_MAX_SKEW_MS * 2);
    return { ok: true };
  }

  issueQaSession({ token, req, label = 'qa', worldId = 'v77-hypercity', ttlMs = QA_SESSION_MAX_TTL_MS }) {
    if (isPublicIngress(req)) {
      this.kernel.logSecurityEvent('QA_TOKEN_PUBLIC_INGRESS_BLOCKED', 'qa', { hasForwardedHeaders: true });
      return ERR(403, 'QA_TOKEN_PUBLIC_INGRESS_FORBIDDEN');
    }
    const v = this.verifyQaToken(token);
    if (!v.ok) return v;
    // QA passports are disposable: purge those older than 24 h (their ≤2 h sessions are long expired)
    const cutoff = Date.now() - 24 * 3600 * 1000;
    this.db.prepare(`UPDATE sessions SET revoked = 1 WHERE revoked = 0 AND principal_id IN (SELECT passport_id FROM shield_citizen_passports WHERE created_via = 'qa_loopback' AND created_at_ms < ?)`).run(cutoff);
    this.db.prepare(`DELETE FROM shield_citizen_passports WHERE created_via = 'qa_loopback' AND created_at_ms < ?`).run(cutoff);
    const cleanLabel = String(label || 'qa').toUpperCase().replace(/[^A-Z0-9-]/g, '-').slice(0, 24) || 'QA';
    const pid = this._createPassport('qa_loopback', `QA-LOOPBACK-${cleanLabel}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`);
    const sess = this.issueVerifiedSession(pid, req, { worldId, deviceLabel: 'Headless QA (loopback)', ttlMs: Math.min(Number(ttlMs) || QA_SESSION_MAX_TTL_MS, QA_SESSION_MAX_TTL_MS), bindUserAgent: false });
    this.kernel.logSecurityEvent('QA_LOOPBACK_SESSION_ISSUED', pid, { label: cleanLabel });
    return { ...sess, qaLoopbackOnly: true };
  }

  // ---------------- captain (Founder owner token) ----------------
  verifyCaptain(req) {
    if (typeof this.captainTokenVerifier === 'function') return Boolean(this.captainTokenVerifier(req));
    try {
      if (!fs.existsSync(this.captainTokenPath)) return false;
      const expected = fs.readFileSync(this.captainTokenPath, 'utf8').trim();
      const got = String(req?.headers?.authorization || '').replace(/^Bearer\s+/i, '').trim();
      if (!expected || got.length !== expected.length) return false;
      return crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected));
    } catch {
      return false;
    }
  }

  stats() {
    const one = (sql) => Number(this.db.prepare(sql).get().n || 0);
    return {
      passports: one('SELECT COUNT(*) AS n FROM shield_citizen_passports'),
      passportsQaLoopback: one(`SELECT COUNT(*) AS n FROM shield_citizen_passports WHERE created_via = 'qa_loopback'`),
      identityBindings: one('SELECT COUNT(*) AS n FROM shield_identity_bindings'),
      bannedDigests: one('SELECT COUNT(*) AS n FROM shield_permanent_bans'),
      bans: one('SELECT COUNT(DISTINCT ban_id) AS n FROM shield_permanent_bans'),
    };
  }
}

// ---------------------------------------------------------------------------------------------
// Shared instances (one per kernel)
// ---------------------------------------------------------------------------------------------
const lockByKernel = new WeakMap();
export function getGateAuthLockForKernel(kernel, opts = {}) {
  let lock = lockByKernel.get(kernel);
  if (!lock) {
    lock = new GateAuthLockV81({ kernel, ...opts });
    lockByKernel.set(kernel, lock);
  }
  return lock;
}

// ---------------------------------------------------------------------------------------------
// HTTP routes (mounted inside handleShieldHttpRequest for /api/security/* and /api/shield/*)
// ---------------------------------------------------------------------------------------------
export const GATE_AUTH_RAW_BODY_ROUTES = new Set(['sessions/oidc/callback']);

function redirect(res, location, applyHeaders) {
  if (applyHeaders) applyHeaders();
  res.writeHead(303, { Location: location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  res.end();
}

function sessionTokenFrom(req, body) {
  return String(req?.headers?.['x-provadia-session'] || body?.sessionToken || '').trim();
}

export async function handleGateAuthRoute({ lock, req, res, subPath, method, body = {}, rawBody = null, reply, applyHeaders = null }) {
  const m = String(method || 'GET').toUpperCase();
  const send = (out) => {
    const { httpStatus = out.ok ? 200 : 400, returnOrigin, ...payload } = out;
    reply(httpStatus, payload);
    return true;
  };

  // Global rule: the QA HMAC token is never accepted through public ingress, on ANY route.
  if (req?.headers?.['x-provadia-qa-token'] && isPublicIngress(req)) {
    lock.kernel.logSecurityEvent('QA_TOKEN_PUBLIC_INGRESS_BLOCKED', 'qa', { route: subPath });
    return send(ERR(403, 'QA_TOKEN_PUBLIC_INGRESS_FORBIDDEN'));
  }

  if ((m === 'GET' || m === 'HEAD') && subPath === 'sessions/providers') return send(lock.providersStatus());

  if ((m === 'POST' || m === 'GET') && subPath === 'sessions/google-gis-init') return send(lock.googleGisInit());

  if (m === 'POST' && subPath === 'sessions/oidc/start') {
    let linkPassportId = null;
    const tok = sessionTokenFrom(req, body);
    if (tok) {
      const v = lock.validateSession(tok, req);
      if (!v.ok) return send(v);
      linkPassportId = v.passportId;
    }
    return send(lock.startOidc({ provider: body.provider, returnTo: body.returnTo || req?.headers?.origin || '', linkPassportId }));
  }

  if ((m === 'GET' || m === 'POST') && subPath === 'sessions/oidc/callback') {
    const reqUrl = new URL(req?.url || '/', 'http://127.0.0.1');
    const params = m === 'POST' ? new URLSearchParams(String(rawBody || '')) : reqUrl.searchParams;
    const state = params.get('state') || '';
    const isLegacyCallbackPath = reqUrl.pathname.replace(/\/+$/, '') === '/api/auth/oauth/callback';
    // If arrived on /api/auth/oauth/callback with a non-Shield state (e.g. legacy :4535 door), forward transparently to :4535
    if (isLegacyCallbackPath && state && !state.startsWith('prv81_') && !lock.peekOidcStateExists(state)) {
      try {
        const up = await fetch(`${LEGACY_API_V12_ORIGIN}${req.url}`, {
          method: m,
          redirect: 'manual',
          headers: m === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {},
          body: m === 'POST' ? String(rawBody || '') : undefined,
          signal: AbortSignal.timeout(10000),
        });
        const loc = up.headers.get('location');
        if (loc) {
          redirect(res, loc, applyHeaders);
          return true;
        }
      } catch {}
    }
    const fallbackOrigin = [...lock.returnOrigins][0] || 'https://provadiacoin.com';
    if (params.get('error')) {
      const st = lock._consumeOidcState(state);
      return redirect(res, `${st?.return_origin || fallbackOrigin}/#prv_auth_error=${encodeURIComponent(String(params.get('error')).slice(0, 64))}`, applyHeaders), true;
    }
    const out = await lock.completeOidc({
      provider: null,
      idToken: params.get('id_token') || '',
      code: params.get('code') || null,
      state,
      req,
    });
    const origin = out.returnOrigin || fallbackOrigin;
    if (!out.ok) {
      redirect(res, `${origin}/#prv_auth_error=${encodeURIComponent(out.errorCode)}`, applyHeaders);
      return true;
    }
    redirect(res, `${origin}/#prv_handoff=${lock.createHandoff(out)}`, applyHeaders);
    return true;
  }

  if (m === 'POST' && subPath === 'sessions/google-verify') {
    let linkPassportId = null;
    const tok = sessionTokenFrom(req, body);
    if (tok) {
      const v = lock.validateSession(tok, req);
      if (!v.ok) return send(v);
      linkPassportId = v.passportId;
    }
    return send(await lock.verifyGoogleGis({
      idToken: body.idToken || null,
      credential: body.credential || null,
      accessToken: body.accessToken || null,
      challengeId: body.challengeId || null,
      linkPassportId,
      req,
      worldId: body.worldId || 'v77-hypercity',
    }));
  }

  if (m === 'POST' && subPath === 'sessions/oidc/exchange') {
    if (!body.idToken) return send(ERR(401, 'OIDC_ID_TOKEN_REQUIRED', { message: 'Real provider verification is required; blank or guest sign-in is not accepted.' }));
    return send(await lock.completeOidc({ provider: body.provider, idToken: body.idToken, state: body.state, req, worldId: body.worldId }));
  }

  if (m === 'POST' && subPath === 'sessions/handoff') return send(lock.redeemHandoff(body.code));

  if ((m === 'GET' || m === 'POST') && subPath === 'sessions/validate') {
    return send(lock.validateSession(sessionTokenFrom(req, body), req, { bodyCitizenId: body.citizenId || null }));
  }

  if (m === 'POST' && subPath === 'sessions/sign-out') {
    const v = lock.validateSession(sessionTokenFrom(req, body), req);
    if (!v.ok) return send(v);
    return send(lock.kernel.revokeSession(v.passportId, v.sessionNonce));
  }

  if (m === 'POST' && subPath === 'sessions/passkey/register-challenge') {
    let linkPassportId = null;
    const tok = sessionTokenFrom(req, body);
    if (tok) {
      const v = lock.validateSession(tok, req);
      if (!v.ok) return send(v);
      linkPassportId = v.passportId;
    }
    return send(lock.passkeyRegisterChallenge({ linkPassportId }));
  }

  if (m === 'POST' && subPath === 'sessions/passkey/register') {
    let linkPassportId = null;
    const tok = sessionTokenFrom(req, body);
    if (tok) {
      const v = lock.validateSession(tok, req);
      if (!v.ok) return send(v);
      linkPassportId = v.passportId;
    }
    return send(lock.passkeyRegister({
      challengeId: body.challengeId,
      credentialId: body.credentialId,
      attestationObjectBase64Url: body.attestationObjectBase64Url,
      clientDataJSONBase64Url: body.clientDataJSONBase64Url,
      req,
      linkPassportId,
      worldId: body.worldId,
    }));
  }

  if (m === 'POST' && subPath === 'sessions/passkey/challenge') return send(lock.passkeyLoginChallenge());

  if (m === 'POST' && subPath === 'sessions/passkey/login') {
    return send(lock.passkeyLogin({ challengeId: body.challengeId, assertion: body.assertion || body, req, worldId: body.worldId }));
  }

  if (m === 'POST' && subPath === 'sessions/qa-issue') {
    return send(lock.issueQaSession({ token: req?.headers?.['x-provadia-qa-token'] || body.qaToken, req, label: body.label, worldId: body.worldId, ttlMs: body.ttlMs }));
  }

  if (m === 'POST' && (subPath === 'sessions/wallet/challenge' || subPath === 'sessions/link-wallet')) {
    const v = lock.validateSession(sessionTokenFrom(req, body), req);
    if (!v.ok) return send(v);
    const wb = lock.checkWalletBan(body.address);
    if (wb) return send(wb);
    if (subPath === 'sessions/wallet/challenge') return send(lock.walletChallenge({ passportId: v.passportId, chain: body.chain, address: body.address }));
    return send(lock.linkWallet({ passportId: v.passportId, challengeId: body.challengeId, signature: body.signature }));
  }

  if (subPath === 'captain/permanent-ban' || subPath === 'captain/bans') {
    if (!lock.verifyCaptain(req)) return send(ERR(401, 'CAPTAIN_OWNER_AUTH_REQUIRED'));
    if (m === 'POST' && subPath === 'captain/permanent-ban') {
      if (body.confirm !== 'PERMANENT BAN') return send(ERR(400, 'CONFIRMATION_PHRASE_REQUIRED', { message: 'Send confirm:"PERMANENT BAN".' }));
      return send(lock.banPassport(body.passportId, { reasonCode: body.reasonCode || 'FOUNDER_PERMANENT_BAN', source: 'captain', note: body.note || '' }));
    }
    if (m === 'GET' && subPath === 'captain/bans') return send({ ok: true, bans: lock.listBans(50), stats: lock.stats() });
  }

  if ((m === 'GET' || m === 'HEAD') && subPath === 'gate00/policy') {
    return send({
      ok: true,
      version: GATE00_AUTH_LOCK_VERSION,
      sessionIssueRequires: ['OIDC_ID_TOKEN_JWKS_RS256', 'S03_WEBAUTHN_PASSKEY', 'EXISTING_VALID_SESSION_REFRESH', 'LOOPBACK_QA_HMAC_TOKEN'],
      guestEntryAllowed: false,
      blankEmailEntryAllowed: false,
      oneCitizenAccountOnly: true,
      permanentBanLedger: 'shield_permanent_bans',
      stats: lock.stats(),
    });
  }

  return false;
}
