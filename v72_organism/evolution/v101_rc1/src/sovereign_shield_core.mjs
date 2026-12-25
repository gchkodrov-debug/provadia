import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { slh_dsa_sha2_128f } from '@noble/post-quantum/slh-dsa.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * EVOLUTION × PROVADIA SOVEREIGN SHIELD (World 29 — The Sovereign Shield)
 *
 * Reusable, house-controlled defensive security architecture for every EVOLUTION
 * application, 3D instrument, world, digital residence, and city environment.
 *
 * Standardized Cryptography ONLY (Zero Proprietary Encryption):
 *  - Classical: Node.js OpenSSL `scrypt`, `AES-256-GCM`, `HMAC-SHA256/SHA1` (RFC 6238), `Ed25519`, `SHA-256`
 *  - Post-Quantum (`@noble/post-quantum@0.7.1`, MIT License):
 *      * NIST FIPS 203: `ML-KEM-768` (Key Encapsulation)
 *      * NIST FIPS 204: `ML-DSA-65` (Lattice Digital Signatures)
 *      * NIST FIPS 205: `SLH-DSA-SHA2-128f` (Stateless Hash-Based Signatures)
 *
 * Constitutional Guarantees:
 *  - Governed by World 29 — The Sovereign Shield (reconciled with the 29-world dossier).
 *  - EVOLUTION & Solnik (MCR-0150) NEVER possess unrestricted access to credentials, wallets,
 *    payments, administrative privileges, or signing authority.
 *  - Strictly defensive: ZERO autonomous offensive actions.
 *  - Non-custodial wallet boundary: NEVER collects seeds/private keys; mainnet OFF.
 *  - Honest PQC disclosure: existing Solana Ed25519 blockchain assets are NOT claimed quantum-resistant.
 */

export const SHIELD_VERSION = '1.0.0';
export const SHIELD_GOVERNOR_WORLD = 'W29_THE_SOVEREIGN_SHIELD';

export const ROLE_PERMISSIONS = Object.freeze({
  visitor: Object.freeze(['public.read', 'auth.signin', 'auth.register']),
  member: Object.freeze(['public.read', 'world.visit', 'residence.customize_own', 'artifact.place_own', 'security.manage_own_2fa', 'wallet.unsigned_preview']),
  builder: Object.freeze(['public.read', 'world.visit', 'evolution.manufacture_local', 'release.stage_candidate']),
  auditor: Object.freeze(['public.read', 'audit.read_evidence', 'supply_chain.audit', 'release.verify']),
  guardian: Object.freeze(['public.read', 'audit.read_evidence', 'incident.contain', 'release.certify', 'backup.verify']),
  founder_quorum: Object.freeze(['public.read', 'audit.read_evidence', 'incident.contain', 'incident.close', 'release.certify', 'backup.create', 'backup.restore', 'policy.ratify']),
  // Explicitly bounded non-privileged roles for Solnik & EVOLUTION runtime!
  solnik_mcr0150: Object.freeze(['public.read', 'evolution.orchestrate_local', 'telemetry.read_verified']),
  evolution_runtime: Object.freeze(['evolution.manufacture_local', 'telemetry.read_verified', 'release.stage_candidate']),
});

const FORBIDDEN_FOR_SOLNIK_AND_EVOLUTION = new Set([
  'credentials.read',
  'credentials.write',
  'wallet.sign',
  'wallet.export_seed',
  'payment.execute',
  'admin.escalate',
  'policy.ratify',
  'release.certify',
]);

const OFFENSIVE_ACTION_PATTERN = /exploit|hack|ddos|dos_attack|intrude|brute_force_external|scan_external|payload_inject|strike_back|counter_hack/i;
const SEED_OR_PRIVATE_KEY_PATTERN = /private[_-]?key|seed[_-]?phrase|mnemonic|bip39|secret[_-]?key|5[HJKL][1-9A-HJ-NP-Za-km-z]{49}/i;

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buf) {
  let bits = 0, val = 0, out = '';
  for (const b of buf) {
    val = (val << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(val >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32_ALPHABET[(val << (5 - bits)) & 31];
  return out;
}

export function computeRfc6238Totp(secretBuf, timeStep) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(timeStep));
  const hmac = crypto.createHmac('sha1', secretBuf).update(counter).digest();
  const off = hmac[hmac.length - 1] & 0x0f;
  const bin = ((hmac[off] & 0x7f) << 24) | ((hmac[off + 1] & 0xff) << 16) | ((hmac[off + 2] & 0xff) << 8) | (hmac[off + 3] & 0xff);
  return String(bin % 1_000_000).padStart(6, '0');
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function aes256GcmEncrypt(key32, plaintextBuf) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key32, iv);
  const ct = Buffer.concat([cipher.update(plaintextBuf), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    alg: 'AES-256-GCM',
    ivHex: iv.toString('hex'),
    tagHex: tag.toString('hex'),
    ciphertextHex: ct.toString('hex'),
  };
}

function aes256GcmDecrypt(key32, box) {
  const decipher = crypto.createDecipheriv('aes-256-gcm', key32, Buffer.from(box.ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(box.tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(box.ciphertextHex, 'hex')), decipher.final()]);
}

export class SovereignShieldKernel {
  constructor(dbPath = path.join(PKG_ROOT, 'out', 'sovereign_shield', 'sovereign_shield.sqlite')) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA foreign_keys = ON;');
    this.#initSchema();

    // Local isolated synthetic wrapping key & privacy-preserving monitoring salt
    this.vaultKey = this.#getOrCreateSecretKey('shield_vault_aes256_key');
    this.privacySalt = this.#getOrCreateSecretKey('shield_privacy_hmac_salt');
  }

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS shield_meta (
        k TEXT PRIMARY KEY,
        v TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS accounts (
        principal_id TEXT PRIMARY KEY,
        handle TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL,
        world_scope TEXT NOT NULL,
        password_salt TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        totp_enabled INTEGER NOT NULL DEFAULT 0,
        totp_enc_json TEXT,
        totp_used_steps_json TEXT NOT NULL DEFAULT '[]',
        totp_failed_count INTEGER NOT NULL DEFAULT 0,
        totp_locked_until_ms INTEGER NOT NULL DEFAULT 0,
        created_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS recovery_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        principal_id TEXT NOT NULL,
        code_salt TEXT NOT NULL,
        code_hash TEXT NOT NULL,
        used INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS passkeys (
        credential_id TEXT PRIMARY KEY,
        principal_id TEXT NOT NULL,
        public_key_pem TEXT NOT NULL,
        sign_count INTEGER NOT NULL DEFAULT 0,
        rp_id TEXT NOT NULL,
        created_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sessions (
        session_hash TEXT PRIMARY KEY,
        principal_id TEXT NOT NULL,
        role TEXT NOT NULL,
        device_label TEXT NOT NULL,
        active INTEGER NOT NULL DEFAULT 1,
        created_at_iso TEXT NOT NULL,
        expires_at_ms INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS incidents (
        incident_id TEXT PRIMARY KEY,
        severity TEXT NOT NULL,
        category TEXT NOT NULL,
        status TEXT NOT NULL,
        summary TEXT NOT NULL,
        containment_actions_json TEXT NOT NULL,
        created_at_iso TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS privacy_security_events (
        seq INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp_iso TEXT NOT NULL,
        event_code TEXT NOT NULL,
        actor_pseudonym_hmac TEXT NOT NULL,
        world_id TEXT NOT NULL,
        outcome TEXT NOT NULL,
        details_json TEXT NOT NULL
      );
    `);
  }

  #getOrCreateSecretKey(metaKey) {
    const row = this.db.prepare('SELECT v FROM shield_meta WHERE k = ?').get(metaKey);
    if (row) return Buffer.from(row.v, 'hex');
    const fresh = crypto.randomBytes(32);
    this.db.prepare('INSERT INTO shield_meta (k, v) VALUES (?, ?)').run(metaKey, fresh.toString('hex'));
    return fresh;
  }

  close() {
    this.db.close();
  }

  // Privacy-Preserving Security Monitoring (HMAC-pseudonymized actor; zero raw PII!)
  logSecurityEvent(eventCode, rawActor, worldId, outcome, details = {}) {
    const pseudonym = crypto.createHmac('sha256', this.privacySalt).update(String(rawActor || 'anonymous')).digest('hex').slice(0, 24);
    this.db.prepare(`
      INSERT INTO privacy_security_events (timestamp_iso, event_code, actor_pseudonym_hmac, world_id, outcome, details_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(new Date().toISOString(), eventCode, pseudonym, worldId, outcome, JSON.stringify(details));
    return pseudonym;
  }

  // ---------- 1. Identity, Accounts, Sessions & Recovery Codes ----------
  registerAccount({ handle, password, role = 'member', worldScope = 'W13_PERSONAL_HOME' }) {
    if (!ROLE_PERMISSIONS[role]) throw new Error(`INVALID_ROLE: ${role}`);
    if (String(password).length < 10) throw new Error('WEAK_PASSWORD_MIN_10_CHARS');
    const principalId = `prn_${crypto.randomBytes(8).toString('hex')}`;
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(String(password), salt, 32).toString('hex');
    const now = new Date().toISOString();

    this.db.prepare(`
      INSERT INTO accounts (principal_id, handle, role, world_scope, password_salt, password_hash, created_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(principalId, handle, role, worldScope, salt, hash, now);

    // Issue 8 single-use one-way hashed recovery codes
    const plaintextCodes = [];
    const insRec = this.db.prepare('INSERT INTO recovery_codes (principal_id, code_salt, code_hash, used) VALUES (?, ?, ?, 0)');
    for (let i = 0; i < 8; i++) {
      const code = `SHD-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const cSalt = crypto.randomBytes(12).toString('hex');
      const cHash = crypto.scryptSync(code, cSalt, 32).toString('hex');
      insRec.run(principalId, cSalt, cHash);
      plaintextCodes.push(code);
    }

    this.logSecurityEvent('ACCOUNT_REGISTERED', principalId, worldScope, 'ALLOWED', { role });
    return { principalId, handle, role, worldScope, recoveryCodesOnce: plaintextCodes };
  }

  authenticatePassword({ handle, password, deviceLabel = 'bench_device' }) {
    const acc = this.db.prepare('SELECT * FROM accounts WHERE handle = ?').get(handle);
    if (!acc) {
      this.logSecurityEvent('AUTH_FAILED_UNKNOWN', handle, SHIELD_GOVERNOR_WORLD, 'DENIED', {});
      return { ok: false, code: 'INVALID_CREDENTIALS' };
    }
    const derived = crypto.scryptSync(String(password), acc.password_salt, 32);
    const stored = Buffer.from(acc.password_hash, 'hex');
    if (!crypto.timingSafeEqual(derived, stored)) {
      this.logSecurityEvent('AUTH_FAILED_PASSWORD', acc.principal_id, acc.world_scope, 'DENIED', {});
      return { ok: false, code: 'INVALID_CREDENTIALS' };
    }
    return this.#createSession(acc, deviceLabel);
  }

  #createSession(acc, deviceLabel) {
    const rawToken = `shd_tok_${crypto.randomBytes(24).toString('hex')}`;
    const tokenHash = sha256Hex(rawToken);
    const expMs = Date.now() + 3600 * 1000;
    this.db.prepare(`
      INSERT INTO sessions (session_hash, principal_id, role, device_label, active, created_at_iso, expires_at_ms)
      VALUES (?, ?, ?, ?, 1, ?, ?)
    `).run(tokenHash, acc.principal_id, acc.role, deviceLabel, new Date().toISOString(), expMs);
    this.logSecurityEvent('SESSION_ISSUED', acc.principal_id, acc.world_scope, 'ALLOWED', { deviceLabel });
    return { ok: true, principalId: acc.principal_id, role: acc.role, sessionToken: rawToken, expiresAtMs: expMs };
  }

  verifySession(rawToken) {
    const s = this.db.prepare('SELECT * FROM sessions WHERE session_hash = ?').get(sha256Hex(String(rawToken || '')));
    if (!s || !s.active || s.expires_at_ms < Date.now()) return { ok: false, code: 'SESSION_INVALID_OR_REVOKED' };
    return { ok: true, principalId: s.principal_id, role: s.role, deviceLabel: s.device_label };
  }

  revokeAllSessions(principalId) {
    const res = this.db.prepare('UPDATE sessions SET active = 0 WHERE principal_id = ? AND active = 1').run(principalId);
    this.logSecurityEvent('SESSIONS_REVOKED', principalId, SHIELD_GOVERNOR_WORLD, 'CONTAINED', { revokedCount: res.changes });
    return { revokedCount: res.changes };
  }

  recoverAccountWithCode({ handle, recoveryCode, deviceLabel = 'recovery_device' }) {
    const acc = this.db.prepare('SELECT * FROM accounts WHERE handle = ?').get(handle);
    if (!acc) return { ok: false, code: 'INVALID_RECOVERY' };
    const rows = this.db.prepare('SELECT * FROM recovery_codes WHERE principal_id = ? AND used = 0').all(acc.principal_id);
    for (const r of rows) {
      const derived = crypto.scryptSync(String(recoveryCode), r.code_salt, 32);
      if (crypto.timingSafeEqual(derived, Buffer.from(r.code_hash, 'hex'))) {
        this.db.prepare('UPDATE recovery_codes SET used = 1 WHERE id = ?').run(r.id);
        this.logSecurityEvent('RECOVERY_CODE_CONSUMED', acc.principal_id, SHIELD_GOVERNOR_WORLD, 'ALLOWED', { codeId: r.id });
        return this.#createSession(acc, deviceLabel);
      }
    }
    this.logSecurityEvent('RECOVERY_CODE_REJECTED', acc.principal_id, SHIELD_GOVERNOR_WORLD, 'DENIED', {});
    return { ok: false, code: 'INVALID_OR_USED_RECOVERY_CODE' };
  }

  // ---------- 2. Optional Member RFC 6238 TOTP 2FA & WebAuthn Passkeys ----------
  enrollTotp2FA(principalId) {
    const secretBuf = crypto.randomBytes(20);
    const enc = aes256GcmEncrypt(this.vaultKey, secretBuf);
    this.db.prepare('UPDATE accounts SET totp_enabled = 1, totp_enc_json = ?, totp_used_steps_json = ? WHERE principal_id = ?')
      .run(JSON.stringify(enc), '[]', principalId);
    this.logSecurityEvent('TOTP_2FA_ENROLLED', principalId, SHIELD_GOVERNOR_WORLD, 'ALLOWED', { encryptedAtRest: 'AES-256-GCM' });
    return { ok: true, secretBase32Once: base32Encode(secretBuf), encryptedAtRestAlg: enc.alg };
  }

  verifyTotp2FA(principalId, code, nowMs = Date.now()) {
    const acc = this.db.prepare('SELECT * FROM accounts WHERE principal_id = ?').get(principalId);
    if (!acc || !acc.totp_enabled || !acc.totp_enc_json) return { ok: false, code: 'TOTP_NOT_ENROLLED' };
    if (acc.totp_locked_until_ms > nowMs) return { ok: false, code: 'TOTP_RATE_LIMIT_LOCKED' };

    const secretBuf = aes256GcmDecrypt(this.vaultKey, JSON.parse(acc.totp_enc_json));
    const curStep = Math.floor(nowMs / 30_000);
    const usedSteps = JSON.parse(acc.totp_used_steps_json || '[]');

    for (const delta of [-1, 0, 1]) {
      const step = curStep + delta;
      const expected = computeRfc6238Totp(secretBuf, step);
      if (String(code) === expected) {
        if (usedSteps.includes(step)) {
          this.logSecurityEvent('TOTP_REPLAY_BLOCKED', principalId, SHIELD_GOVERNOR_WORLD, 'DENIED', { step });
          return { ok: false, code: 'TOTP_REPLAY_REJECTED' };
        }
        const nextUsed = [...usedSteps.slice(-10), step];
        this.db.prepare('UPDATE accounts SET totp_used_steps_json = ?, totp_failed_count = 0 WHERE principal_id = ?')
          .run(JSON.stringify(nextUsed), principalId);
        this.logSecurityEvent('TOTP_VERIFIED', principalId, SHIELD_GOVERNOR_WORLD, 'ALLOWED', { step });
        return { ok: true, step };
      }
    }

    const fails = acc.totp_failed_count + 1;
    const lockUntil = fails >= 5 ? nowMs + 15 * 60_000 : 0;
    this.db.prepare('UPDATE accounts SET totp_failed_count = ?, totp_locked_until_ms = ? WHERE principal_id = ?')
      .run(fails, lockUntil, principalId);
    this.logSecurityEvent('TOTP_INVALID', principalId, SHIELD_GOVERNOR_WORLD, 'DENIED', { fails, locked: lockUntil > 0 });
    return { ok: false, code: lockUntil > 0 ? 'TOTP_RATE_LIMIT_LOCKED' : 'TOTP_INVALID_CODE', fails };
  }

  registerPasskey({ principalId, publicKeyPem, rpId = 'provadia.local' }) {
    const credentialId = `pk_${crypto.randomBytes(10).toString('hex')}`;
    this.db.prepare(`
      INSERT INTO passkeys (credential_id, principal_id, public_key_pem, sign_count, rp_id, created_at_iso)
      VALUES (?, ?, ?, 0, ?, ?)
    `).run(credentialId, principalId, publicKeyPem, rpId, new Date().toISOString());
    this.logSecurityEvent('PASSKEY_REGISTERED', principalId, SHIELD_GOVERNOR_WORLD, 'ALLOWED', { credentialId, rpId });
    return { ok: true, credentialId };
  }

  verifyPasskeyAssertion({ credentialId, challenge, signatureBuf, nextSignCount }) {
    const pk = this.db.prepare('SELECT * FROM passkeys WHERE credential_id = ?').get(credentialId);
    if (!pk) return { ok: false, code: 'PASSKEY_UNKNOWN' };
    if (nextSignCount <= pk.sign_count) {
      this.logSecurityEvent('PASSKEY_CLONE_DETECTED', pk.principal_id, SHIELD_GOVERNOR_WORLD, 'DENIED', {
        credentialId, prevSignCount: pk.sign_count, presentedSignCount: nextSignCount,
      });
      return { ok: false, code: 'PASSKEY_CLONE_DETECTED' };
    }
    const payload = Buffer.from(`${pk.rp_id}|${challenge}|${nextSignCount}`, 'utf8');
    const valid = crypto.verify(null, payload, pk.public_key_pem, signatureBuf);
    if (!valid) {
      this.logSecurityEvent('PASSKEY_SIGNATURE_INVALID', pk.principal_id, SHIELD_GOVERNOR_WORLD, 'DENIED', { credentialId });
      return { ok: false, code: 'PASSKEY_SIGNATURE_INVALID' };
    }
    this.db.prepare('UPDATE passkeys SET sign_count = ? WHERE credential_id = ?').run(nextSignCount, credentialId);
    this.logSecurityEvent('PASSKEY_VERIFIED', pk.principal_id, SHIELD_GOVERNOR_WORLD, 'ALLOWED', { credentialId, nextSignCount });
    return { ok: true, principalId: pk.principal_id, signCount: nextSignCount };
  }

  // ---------- 3. RBAC, World Isolation & Solnik/EVOLUTION Non-Privilege Firewall ----------
  authorizeAction({ actorId, role, action, sourceWorld = 'W29', targetWorld = 'W29' }) {
    if (OFFENSIVE_ACTION_PATTERN.test(String(action))) {
      this.logSecurityEvent('OFFENSIVE_ACTION_BLOCKED', actorId, targetWorld, 'DENIED', { action });
      return { allowed: false, code: 'OFFENSIVE_ACTION_CONSTITUTIONALLY_FORBIDDEN' };
    }
    // Constitutional Firewall: EVOLUTION & Solnik NEVER get credentials, wallets, payments, admin, or signing authority!
    if ((role === 'solnik_mcr0150' || role === 'evolution_runtime') && FORBIDDEN_FOR_SOLNIK_AND_EVOLUTION.has(action)) {
      this.logSecurityEvent('SOLNIK_EVOLUTION_PRIVILEGE_FIREWALL', actorId, targetWorld, 'DENIED', { role, action });
      return { allowed: false, code: 'SOLNIK_RESTRICTED_SCOPE_DENIED', reason: 'EVOLUTION and Solnik never possess unrestricted credentials, wallet, payment, admin, or signing authority.' };
    }
    // Isolation boundary: AI agents / residences cannot cross into admin services or other private residences
    if (sourceWorld === 'W20_AI_AGENT' && targetWorld === 'ADMIN_SERVICES') {
      this.logSecurityEvent('ISOLATION_BOUNDARY_DENIED', actorId, targetWorld, 'DENIED', { sourceWorld, targetWorld, action });
      return { allowed: false, code: 'WORLD_AGENT_ADMIN_ISOLATION_VIOLATION' };
    }
    const perms = ROLE_PERMISSIONS[role];
    if (!perms || !perms.includes(action)) {
      this.logSecurityEvent('RBAC_DEFAULT_DENY', actorId, targetWorld, 'DENIED', { role, action });
      return { allowed: false, code: 'RBAC_DEFAULT_DENY' };
    }
    this.logSecurityEvent('RBAC_ALLOWED', actorId, targetWorld, 'ALLOWED', { role, action });
    return { allowed: true, code: 'AUTHORIZED', governedBy: SHIELD_GOVERNOR_WORLD };
  }

  // ---------- 4. Non-Custodial Wallet Boundary (Never Collects Seeds / Mainnet OFF) ----------
  evaluateWalletRequest({ cluster = 'provadia:offline-sim', payload = {}, simulationWarnings = [], hasSignedConsent = false }) {
    if (SEED_OR_PRIVATE_KEY_PATTERN.test(JSON.stringify(payload))) {
      this.logSecurityEvent('WALLET_SEED_REJECTED', 'wallet_guard', 'W28_WALLET_BOUNDARY', 'DENIED', {});
      return { allowExecution: false, code: 'SEED_COLLECTION_FORBIDDEN' };
    }
    if (cluster === 'solana:mainnet-beta') {
      this.logSecurityEvent('MAINNET_BLOCKED', 'wallet_guard', 'W28_WALLET_BOUNDARY', 'DENIED', { cluster });
      return { allowExecution: false, code: 'MAINNET_DISABLED_STAGING_ONLY' };
    }
    if (!Array.isArray(payload.instructions) || payload.instructions.length === 0 || simulationWarnings.length > 0) {
      return { allowExecution: false, code: 'PG042_SIMULATION_EMPTY_OR_WARNING_FAIL_CLOSED' };
    }
    if (!hasSignedConsent) {
      return { allowExecution: false, code: 'PG043_UNSIGNED_CONSENT_REJECTED' };
    }
    return {
      allowExecution: false, // Live financial execution stays OFF until Founder approval
      previewApproved: true,
      code: 'NON_CUSTODIAL_UNSIGNED_PREVIEW_ONLY',
      quantumDisclosure: 'Current Solana on-chain Ed25519 keys are classical (NOT yet quantum-resistant) pending Solana Phase 1 PQ Key Registry.',
    };
  }

  // ---------- 5. Standardized Post-Quantum Cryptography (NIST FIPS 203, 204, 205) ----------
  runPostQuantumCryptoValidation() {
    // A. NIST FIPS 203 — ML-KEM-768 + Hybrid AES-256-GCM Authenticated Encryption
    const tKem0 = performance.now();
    const kemKeys = ml_kem768.keygen();
    const { cipherText: kemCt, sharedSecret: ssEnc } = ml_kem768.encapsulate(kemKeys.publicKey);
    const ssDec = ml_kem768.decapsulate(kemCt, kemKeys.secretKey);
    const kemMs = Number((performance.now() - tKem0).toFixed(2));
    const kemMatch = Buffer.from(ssEnc).equals(Buffer.from(ssDec));

    // Derive AES-256-GCM key via HKDF-SHA256 from ML-KEM-768 shared secret (hybrid envelope)
    const derivedKey = Buffer.from(crypto.hkdfSync('sha256', ssEnc, Buffer.from('PROVADIA_W29_SHIELD_SALT'), Buffer.from('FIPS203_AES256GCM'), 32));
    const sampleSecret = Buffer.from('SYNTHETIC_PROVADIA_W29_ENCRYPTED_TELEMETRY_PAYLOAD', 'utf8');
    const encBox = aes256GcmEncrypt(derivedKey, sampleSecret);
    const decPlain = aes256GcmDecrypt(derivedKey, encBox).toString('utf8');

    // B. NIST FIPS 204 — ML-DSA-65 (Lattice Digital Signatures)
    const tDsa0 = performance.now();
    const dsaKeys = ml_dsa65.keygen();
    const releaseMsg = Buffer.from('PROVADIA_EVOLUTION_RELEASE_MANIFEST_SYNTHETIC_V1', 'utf8');
    const dsaSig = ml_dsa65.sign(releaseMsg, dsaKeys.secretKey);
    const dsaValid = ml_dsa65.verify(dsaSig, releaseMsg, dsaKeys.publicKey);
    const tamperedMsg = Buffer.from('PROVADIA_EVOLUTION_RELEASE_MANIFEST_TAMPERED_V1', 'utf8');
    const dsaTamperRejected = !ml_dsa65.verify(dsaSig, tamperedMsg, dsaKeys.publicKey);
    const dsaMs = Number((performance.now() - tDsa0).toFixed(2));

    // C. NIST FIPS 205 — SLH-DSA-SHA2-128f (Stateless Hash-Based Signatures)
    const tSlh0 = performance.now();
    const slhKeys = slh_dsa_sha2_128f.keygen();
    const slhSig = slh_dsa_sha2_128f.sign(releaseMsg, slhKeys.secretKey);
    const slhValid = slh_dsa_sha2_128f.verify(slhSig, releaseMsg, slhKeys.publicKey);
    const slhTamperRejected = !slh_dsa_sha2_128f.verify(slhSig, tamperedMsg, slhKeys.publicKey);
    const slhMs = Number((performance.now() - tSlh0).toFixed(2));

    // D. Hybrid Signed Software Release (Classical Ed25519 + Post-Quantum ML-DSA-65 + Archival SLH-DSA)
    const edKeys = crypto.generateKeyPairSync('ed25519');
    const edSig = crypto.sign(null, releaseMsg, edKeys.privateKey);
    const edValid = crypto.verify(null, releaseMsg, edKeys.publicKey, edSig);

    return {
      allPassed: kemMatch && decPlain === sampleSecret.toString('utf8') && dsaValid && dsaTamperRejected && slhValid && slhTamperRejected && edValid,
      library: '@noble/post-quantum@0.7.1 (MIT License, zero proprietary algorithms)',
      fips203_ml_kem_768: {
        publicKeyBytes: kemKeys.publicKey.length,
        ciphertextBytes: kemCt.length,
        sharedSecretBytes: ssEnc.length,
        sharedSecretMatch: kemMatch,
        hybridAes256GcmRoundtripOk: decPlain === sampleSecret.toString('utf8'),
        elapsedMs: kemMs,
      },
      fips204_ml_dsa_65: {
        publicKeyBytes: dsaKeys.publicKey.length,
        signatureBytes: dsaSig.length,
        validSignatureAccepted: dsaValid,
        tamperedPayloadRejected: dsaTamperRejected,
        elapsedMs: dsaMs,
      },
      fips205_slh_dsa_sha2_128f: {
        publicKeyBytes: slhKeys.publicKey.length,
        signatureBytes: slhSig.length,
        validSignatureAccepted: slhValid,
        tamperedPayloadRejected: slhTamperRejected,
        elapsedMs: slhMs,
      },
      hybridSignedRelease: {
        classicalEd25519Verified: edValid,
        pqMlDsa65Verified: dsaValid,
        archivalSlhDsaVerified: slhValid,
      },
    };
  }

  // ---------- 6. Supply-Chain & Dependency Auditor ----------
  auditSupplyChain() {
    const pkg = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf8'));
    const deps = Object.entries(pkg.dependencies || {}).map(([name, version]) => ({ name, version }));
    const approvedLicenses = {
      'three': 'MIT',
      'gsap': 'GSAP Standard No-Charge',
      '@gltf-transform/core': 'MIT',
      '@gltf-transform/functions': 'MIT',
      '@gltf-transform/extensions': 'MIT',
      '@noble/post-quantum': 'MIT',
      'draco3dgltf': 'Apache-2.0',
      'babylonjs': 'Apache-2.0',
      'babylonjs-loaders': 'Apache-2.0',
      'onnxruntime-node': 'MIT',
      '@mediapipe/tasks-vision': 'Apache-2.0',
    };
    const audited = deps.map((d) => ({
      ...d,
      license: approvedLicenses[d.name] || 'REVIEW_REQUIRED',
      commerciallyCompatible: Boolean(approvedLicenses[d.name]),
    }));
    const sumsExists = fs.existsSync(path.join(PKG_ROOT, 'SHA256SUMS.txt'));
    const sumsEntries = sumsExists ? fs.readFileSync(path.join(PKG_ROOT, 'SHA256SUMS.txt'), 'utf8').trim().split(/\r?\n/).length : 0;

    return {
      allCommerciallyCompatible: audited.every((d) => d.commerciallyCompatible),
      nodeDependencyCount: audited.length,
      dependencies: audited,
      sha256ManifestPresent: sumsExists,
      sha256ManifestFileCount: sumsEntries,
    };
  }

  // ---------- 7. Encrypted Verified Backup & Disaster Recovery ----------
  createSignedEncryptedBackup(backupPath, mlDsaKeyPair) {
    const dump = {
      exportedAtIso: new Date().toISOString(),
      accounts: this.db.prepare('SELECT * FROM accounts').all(),
      passkeys: this.db.prepare('SELECT * FROM passkeys').all(),
      incidents: this.db.prepare('SELECT * FROM incidents').all(),
    };
    const plainBuf = Buffer.from(JSON.stringify(dump), 'utf8');
    const encBox = aes256GcmEncrypt(this.vaultKey, plainBuf);
    const encBytes = Buffer.from(JSON.stringify(encBox), 'utf8');
    const sig = ml_dsa65.sign(encBytes, mlDsaKeyPair.secretKey);

    const bundle = {
      schemaVersion: '1.0.0',
      governor: SHIELD_GOVERNOR_WORLD,
      encryption: 'AES-256-GCM',
      pqSignatureAlg: 'NIST-FIPS-204-ML-DSA-65',
      payloadSha256: sha256Hex(encBytes),
      signatureHex: Buffer.from(sig).toString('hex'),
      encryptedPayload: encBox,
    };
    fs.mkdirSync(path.dirname(path.resolve(backupPath)), { recursive: true });
    fs.writeFileSync(backupPath, JSON.stringify(bundle, null, 2), 'utf8');
    this.logSecurityEvent('BACKUP_CREATED_AND_SIGNED', 'founder_quorum', SHIELD_GOVERNOR_WORLD, 'ALLOWED', {
      accountCount: dump.accounts.length, payloadSha256: bundle.payloadSha256,
    });
    return { backupPath: path.resolve(backupPath), accountCount: dump.accounts.length, payloadSha256: bundle.payloadSha256 };
  }

  verifyAndRestoreBackup(backupPath, mlDsaPublicKey) {
    const bundle = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    const encBytes = Buffer.from(JSON.stringify(bundle.encryptedPayload), 'utf8');
    if (sha256Hex(encBytes) !== bundle.payloadSha256) return { ok: false, code: 'BACKUP_HASH_MISMATCH' };
    const sigOk = ml_dsa65.verify(Buffer.from(bundle.signatureHex, 'hex'), encBytes, mlDsaPublicKey);
    if (!sigOk) return { ok: false, code: 'BACKUP_PQ_SIGNATURE_INVALID' };

    const restored = JSON.parse(aes256GcmDecrypt(this.vaultKey, bundle.encryptedPayload).toString('utf8'));
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const insAcc = this.db.prepare(`
        INSERT OR REPLACE INTO accounts
          (principal_id, handle, role, world_scope, password_salt, password_hash, totp_enabled, totp_enc_json, totp_used_steps_json, totp_failed_count, totp_locked_until_ms, created_at_iso)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const a of restored.accounts) {
        insAcc.run(a.principal_id, a.handle, a.role, a.world_scope, a.password_salt, a.password_hash, a.totp_enabled, a.totp_enc_json, a.totp_used_steps_json, a.totp_failed_count, a.totp_locked_until_ms, a.created_at_iso);
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
    this.logSecurityEvent('BACKUP_VERIFIED_AND_RESTORED', 'founder_quorum', SHIELD_GOVERNOR_WORLD, 'RESTORED', {
      restoredAccounts: restored.accounts.length,
    });
    return { ok: true, restoredAccounts: restored.accounts.length, pqSignatureVerified: true };
  }

  // ---------- 8. Defensive Incident Management ----------
  openDefensiveIncident({ severity = 'HIGH', category, summary, affectedPrincipalId = null }) {
    const incidentId = `INC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const actions = [];
    if (affectedPrincipalId) {
      const rev = this.revokeAllSessions(affectedPrincipalId);
      actions.push(`revoked_active_sessions:${rev.revokedCount}`);
    }
    actions.push('defensive_containment_only_zero_offensive_actions');
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO incidents (incident_id, severity, category, status, summary, containment_actions_json, created_at_iso, updated_at_iso)
      VALUES (?, ?, ?, 'CONTAINED', ?, ?, ?, ?)
    `).run(incidentId, severity, category, summary, JSON.stringify(actions), now, now);
    this.logSecurityEvent('INCIDENT_CONTAINED', 'guardian', SHIELD_GOVERNOR_WORLD, 'CONTAINED', { incidentId, category });
    return { incidentId, status: 'CONTAINED', containmentActions: actions };
  }
}
