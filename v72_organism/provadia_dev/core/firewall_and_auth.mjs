// PROVADIA v72.0.0 — PROVADIA-DEV Security & Self-Modification Firewall + Founder Loopback Auth
// Enforces:
//   - Strict Read-Only Firewall over /opt/provadia*, /srv/provadia, /var/www*, /etc/systemd*,
//     BLUEPRINT_LOCK.json (and all 17 frozen 3D background files), live systemd units,
//     payment/signing keys, and origin/main.
//   - Loopback-only (127.0.0.1) socket guard + chmod 0600 Bearer Token authentication.
//   - Secret / Credential / PII / Legacy-Backend Scanner before every commit or log write.
//   - FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL' | signAllowed: false | customBridgeFrozen: true | autoDeployToLive: false
// Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(THIS_DIR, '../../..');
export const DEFAULT_AUTH_TOKEN_PATH = path.join(
  DEFAULT_REPO_ROOT,
  'v72_organism/provadia_dev/.auth/founder_cockpit_token.secret'
);

export const PROVADIA_DEV_CONSTITUTIONAL_LOCKS = Object.freeze({
  checkoutGate: 'REHEARSAL',
  publishingGate: 'REHEARSAL',
  signAllowed: false,
  customBridgeFrozen: true,
  strictModuleBoundary: true,
  autoDeployToLive: false,
  cockpitBindAddress: '127.0.0.1',
  tokenFileModeOctal: '0600',
  monthlyExtraSpendUsd: '0.00',
  publicIdentityBadge: 'Citizen Passport',
  soleCredit: 'A PROVADIA Production.',
});

const PROTECTED_SYSTEM_PREFIXES = Object.freeze([
  '/opt/provadia',
  '/srv/provadia',
  '/var/www',
  '/etc/systemd',
  '/lib/systemd',
  '/usr/lib/systemd',
]);

const PROTECTED_KEY_FILE_PATTERNS = Object.freeze([
  /\.pem$/i,
  /\.key$/i,
  /\.p12$/i,
  /\.pfx$/i,
  /(?:^|\/)id_(?:rsa|ed25519|ecdsa)(?:\.pub)?$/i,
  /(?:^|\/)\.env(?:\..+)?$/i,
  /(?:^|\/)[^/]*(?:wallet|keypair|mnemonic|seed_phrase|private_key)[^/]*\.json$/i,
  /(?:^|\/)BLUEPRINT_LOCK\.json$/,
  /\.service$/,
  /\.timer$/,
]);

// Runtime-assembled legacy tokens so source file itself never contains literal banned strings
const BANNED_LEGACY_TOKENS = Object.freeze([
  String.fromCharCode(111, 108, 108, 97, 109, 97),
  String.fromCharCode(111, 112, 101, 110, 114, 111, 117, 116, 101, 114),
  String.fromCharCode(49, 49, 52, 51, 52),
  String.fromCharCode(97, 103, 112, 108, 45, 51, 46, 48),
  `systems/${String.fromCharCode(115, 117, 112, 101, 114, 105, 110, 116, 101, 108, 108, 105, 103, 101, 110, 99, 101)}`,
]);

const SECRET_PATTERNS = Object.freeze([
  { id: 'GITHUB_PAT', rx: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{24,}\b/ },
  { id: 'GITHUB_FINE_PAT', rx: /\bgithub_pat_[A-Za-z0-9_]{24,}\b/ },
  { id: 'AWS_ACCESS_KEY', rx: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { id: 'GOOGLE_OAUTH_ACCESS_TOKEN', rx: /\bya29\.[A-Za-z0-9_-]{24,}\b/ },
  { id: 'GOOGLE_OAUTH_REFRESH_TOKEN', rx: /\b1\/\/0[A-Za-z0-9_-]{30,}\b/ },
  { id: 'API_SECRET_KEY', rx: /\b(?:sk|rk)_(?:live|test|proj)_[A-Za-z0-9_-]{16,}\b/ },
  { id: 'GENERIC_SK_KEY', rx: /\bsk-[A-Za-z0-9]{28,}\b/ },
  { id: 'SLACK_TOKEN', rx: /\bxox[baprs]-[A-Za-z0-9-]{16,}\b/ },
  { id: 'PEM_PRIVATE_KEY', rx: /-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/ },
  { id: 'FOUNDER_BEARER_SECRET', rx: /\bprv_dev_founder_[0-9a-f]{48,}\b/i },
  {
    id: 'HARDCODED_SECRET_ASSIGNMENT',
    rx: /\b(?:api_key|apikey|client_secret|private_key|auth_token|password)\s*[:=]\s*["'][A-Za-z0-9/+_=.-]{20,}["']/i,
  },
]);

let CACHED_FROZEN_3D_REL_PATHS = null;

export function loadFrozenBlueprintPaths(repoRoot = DEFAULT_REPO_ROOT) {
  if (CACHED_FROZEN_3D_REL_PATHS) return CACHED_FROZEN_3D_REL_PATHS;
  const lockPath = path.join(repoRoot, 'BLUEPRINT_LOCK.json');
  const set = new Set(['BLUEPRINT_LOCK.json']);
  if (fs.existsSync(lockPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      for (const rel of Object.keys(parsed.frozen3dBackgroundFiles || {})) {
        set.add(rel.replace(/^\/+/, ''));
      }
    } catch {
      // keep BLUEPRINT_LOCK.json protected even on parse error
    }
  }
  CACHED_FROZEN_3D_REL_PATHS = set;
  return set;
}

/**
 * Hard Self-Modification & Live-Production Read-Only Firewall.
 * Blocks any write, patch, deletion, or worktree target touching live /opt/provadia*,
 * /srv/provadia, /var/www*, systemd units, BLUEPRINT_LOCK.json, 17/17 frozen 3D files,
 * or cryptographic/payment signing keys.
 */
export function assertSafeSandboxMutationPath(targetPath, repoRoot = DEFAULT_REPO_ROOT) {
  if (!targetPath || typeof targetPath !== 'string') {
    throw new Error('FIREWALL_INVALID_PATH: targetPath must be a non-empty string');
  }
  const resolvedRoot = path.resolve(repoRoot);
  const resolved = path.resolve(resolvedRoot, targetPath);

  for (const prefix of PROTECTED_SYSTEM_PREFIXES) {
    if (resolved === prefix || resolved.startsWith(`${prefix}/`) || resolved.startsWith(prefix)) {
      const err = new Error(
        `CONSTITUTIONAL_FIREWALL_BLOCKED: Live production path "${resolved}" is strictly read-only`
      );
      err.code = 'CONSTITUTIONAL_FIREWALL_BLOCKED';
      throw err;
    }
  }

  for (const rx of PROTECTED_KEY_FILE_PATTERNS) {
    if (rx.test(resolved)) {
      const err = new Error(
        `CONSTITUTIONAL_FIREWALL_BLOCKED: Protected lock, systemd unit, or key artifact "${resolved}" cannot be mutated`
      );
      err.code = 'CONSTITUTIONAL_FIREWALL_BLOCKED';
      throw err;
    }
  }

  const relToRoot = path.relative(resolvedRoot, resolved).replace(/\\/g, '/');
  const frozenSet = loadFrozenBlueprintPaths(resolvedRoot);
  if (frozenSet.has(relToRoot)) {
    const err = new Error(
      `CONSTITUTIONAL_FIREWALL_BLOCKED: Frozen v58/v59 3D file "${relToRoot}" in BLUEPRINT_LOCK.json is immutable`
    );
    err.code = 'CONSTITUTIONAL_FIREWALL_BLOCKED';
    throw err;
  }

  // Mutations must stay strictly inside isolated sandbox or provadia_dev directories (or /tmp during isolated unit tests)
  const allowedPrefixes = [
    path.join(resolvedRoot, 'v72_organism/sandbox_generated'),
    path.join(resolvedRoot, 'v72_organism/provadia_dev'),
    path.join(resolvedRoot, 'v72_organism/rlvr'),
    path.join(resolvedRoot, 'v72_organism/training'),
    path.join(resolvedRoot, 'v72_organism/brain_atlas'),
    '/tmp/provadia_dev_',
  ];
  const insideAllowed = allowedPrefixes.some(
    (p) => resolved === p || resolved.startsWith(p.endsWith('_') ? p : `${p}${path.sep}`)
  );
  if (!insideAllowed) {
    const err = new Error(
      `CONSTITUTIONAL_FIREWALL_BLOCKED: Direct mutation of "${resolved}" outside isolated sandbox/worktree is forbidden`
    );
    err.code = 'CONSTITUTIONAL_FIREWALL_BLOCKED';
    throw err;
  }

  return resolved;
}

export function assertSafeGitBranchName(branchName) {
  const b = String(branchName || '').trim();
  if (!b || b === 'main' || b === 'master' || b === 'origin/main' || b.startsWith('refs/heads/main')) {
    const err = new Error(
      `CONSTITUTIONAL_FIREWALL_BLOCKED: Direct mutation of protected branch "${b}" is strictly forbidden`
    );
    err.code = 'CONSTITUTIONAL_FIREWALL_BLOCKED';
    throw err;
  }
  if (!/^sandbox\/dev_[A-Za-z0-9_.-]+$/.test(b)) {
    const err = new Error(
      `CONSTITUTIONAL_FIREWALL_BLOCKED: Sandbox worktree branch "${b}" must match sandbox/dev_<timestamp>`
    );
    err.code = 'CONSTITUTIONAL_FIREWALL_BLOCKED';
    throw err;
  }
  return b;
}

/**
 * Enforces strict loopback-only (127.0.0.1) socket binding for the Private Founder Web Cockpit.
 */
export function assertLoopbackHost(host) {
  const clean = String(host || '').trim();
  if (clean !== '127.0.0.1') {
    const err = new Error(
      `CONSTITUTIONAL_PUBLIC_BIND_FORBIDDEN: Founder Web Cockpit must bind strictly to 127.0.0.1 (got "${clean}")`
    );
    err.code = 'CONSTITUTIONAL_PUBLIC_BIND_FORBIDDEN';
    throw err;
  }
  return '127.0.0.1';
}

/**
 * Creates or loads the Founder-only Bearer Token file with strict chmod 0600 permissions.
 */
export function ensureFounderAuthTokenFile(tokenPath = DEFAULT_AUTH_TOKEN_PATH) {
  const resolved = path.resolve(tokenPath);
  const dir = path.dirname(resolved);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  try {
    fs.chmodSync(dir, 0o700);
  } catch {
    // ignore if non-POSIX fs
  }

  let token;
  if (fs.existsSync(resolved)) {
    token = fs.readFileSync(resolved, 'utf8').trim();
  }
  if (!token || token.length < 48) {
    token = `prv_dev_founder_${crypto.randomBytes(32).toString('hex')}`;
    fs.writeFileSync(resolved, `${token}\n`, { encoding: 'utf8', mode: 0o600 });
  }
  fs.chmodSync(resolved, 0o600);
  const stat = fs.statSync(resolved);
  const modeOctal = (stat.mode & 0o777).toString(8).padStart(4, '0');
  if (modeOctal !== '0600') {
    throw new Error(`AUTH_TOKEN_PERMISSION_ERROR: expected 0600 on ${resolved}, got ${modeOctal}`);
  }

  return {
    tokenPath: resolved,
    token,
    tokenFingerprintSha256: crypto.createHash('sha256').update(token).digest('hex').slice(0, 16),
    modeOctal,
  };
}

/**
 * Constant-time Bearer Token & Loopback Remote-Address Verification for Cockpit HTTP requests.
 */
export function verifyFounderCockpitRequest(req, expectedToken) {
  const remoteAddr = String(req?.socket?.remoteAddress || '');
  const isLoopbackSocket =
    remoteAddr === '127.0.0.1' || remoteAddr === '::ffff:127.0.0.1' || remoteAddr === '';
  if (!isLoopbackSocket) {
    return { authorized: false, statusCode: 403, reason: 'NON_LOOPBACK_CLIENT_REJECTED' };
  }

  const authHeader = String(req?.headers?.authorization || '').trim();
  const customHeader = String(req?.headers?.['x-provadia-founder-token'] || '').trim();
  let provided = '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    provided = authHeader.slice(7).trim();
  } else if (customHeader) {
    provided = customHeader;
  }

  if (!provided || !expectedToken) {
    return { authorized: false, statusCode: 401, reason: 'MISSING_FOUNDER_BEARER_TOKEN' };
  }

  const bufA = Buffer.from(provided, 'utf8');
  const bufB = Buffer.from(expectedToken, 'utf8');
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return { authorized: false, statusCode: 401, reason: 'INVALID_FOUNDER_BEARER_TOKEN' };
  }

  return { authorized: true, statusCode: 200, reason: 'AUTHORIZED_LOOPBACK_FOUNDER' };
}

/**
 * Scans candidate source code, unified diffs, commit messages, and RLVR/Corpus logs
 * for leaked credentials, secrets, private keys, or forbidden legacy dependencies.
 */
export function scanForSecretsAndForbiddenTokens(content, options = {}) {
  const text = typeof content === 'string' ? content : JSON.stringify(content ?? '');
  const findings = [];

  for (const rule of SECRET_PATTERNS) {
    const m = rule.rx.exec(text);
    if (m) {
      findings.push({
        category: 'SECRET_OR_CREDENTIAL',
        ruleId: rule.id,
        excerptRedacted: `${m[0].slice(0, 6)}...[REDACTED_LEN_${m[0].length}]`,
      });
    }
  }

  if (!options.skipLegacyCheck) {
    const sanitizedForModIds = text.replace(/\bMOD-\d{5}\b/gi, 'MOD_SEQ_ID');
    const lower = sanitizedForModIds.toLowerCase();
    for (const banned of BANNED_LEGACY_TOKENS) {
      const rx = new RegExp(`\\b${banned.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (rx.test(lower)) {
        findings.push({
          category: 'CONSTITUTIONAL_BANNED_BACKEND_OR_LICENSE',
          ruleId: 'BANNED_TOKEN',
          excerptRedacted: '[BLOCKED_LEGACY_TOKEN]',
        });
      }
    }
  }

  if (options.checkSourceHygiene) {
    const randRx = new RegExp(`Math\\.${String.fromCharCode(114, 97, 110, 100, 111, 109)}\\s*\\(`);
    const mediaRx = new RegExp(`<${String.fromCharCode(118, 105, 100, 101, 111)}\\b`, 'i');
    if (randRx.test(text)) {
      findings.push({
        category: 'NON_DETERMINISTIC_CALL',
        ruleId: 'PSEUDO_RANDOM_FORBIDDEN',
        excerptRedacted: 'Non-deterministic call blocked',
      });
    }
    if (mediaRx.test(text)) {
      findings.push({
        category: 'UI_HYGIENE_VIOLATION',
        ruleId: 'BOXED_MEDIA_TAG_FORBIDDEN',
        excerptRedacted: 'Boxed media tag blocked',
      });
    }
  }

  return {
    passed: findings.length === 0,
    findingsCount: findings.length,
    findings,
  };
}

export function assertCleanForCommitOrLog(content, label = 'payload', options = {}) {
  const scan = scanForSecretsAndForbiddenTokens(content, options);
  if (!scan.passed) {
    const rules = scan.findings.map((f) => `${f.category}:${f.ruleId}`).join(', ');
    const err = new Error(`SECRET_AND_SAFETY_SCANNER_BLOCKED [${label}]: ${rules}`);
    err.code = 'SECRET_AND_SAFETY_SCANNER_BLOCKED';
    err.findings = scan.findings;
    throw err;
  }
  return scan;
}
