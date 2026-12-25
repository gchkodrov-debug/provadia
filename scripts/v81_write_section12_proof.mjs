#!/usr/bin/env node
// Assembles /root/provadia-forge/proofs/v81/V81_SECTION12_GATE00_AUTH_LOCK_PROOF_2026-12-25.json from artifacts produced by
// real runs (no hard-coded PASS values). A PROVADIA Production.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const R = '/root/provadia-forge';
const J = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const sh = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8' }).trim(); } catch (e) { return String(e.stdout || '').trim(); } };

const tests = J(`${R}/proofs/v81/v81_gate00_auth_lock_test_results.json`);
const headless = J(`${R}/proofs/v81/v81_gate00_auth_lock_headless_check.json`);
const live = J('/tmp/v81_live_shield_test.json');
const self = J('/tmp/v81_selftest.json');
const frozen = J('/tmp/v81_frozen.json');
const wall = J('/tmp/v81_wall.json');
const mirror = J('/tmp/v81_mirror.json');
const scan = J('/tmp/v81_secret_scan_all.json');
const parity = J('/tmp/v81_parity.json');
const myFiles = [
  'src/security/gate00_auth_lock_v81.mjs', 'src/security/shield_http_routes_v79.mjs', 'v72_organism/runtime/live_stripe_paypal_4rail_service.mjs',
  'index.html', 'gate00_supreme.html', 'v77-hypercity/index.html', 'captain/index.html', 'provadia_signin_gate_v12.js',
  'v75-hypercity/index.html', 'v76-hypercity/index.html', 'world-01-prototype/index.html', 'worlds/index.html', 'worlds/dimension4_aeterna_verticalis.html', 'dashboard/index.html', 'nervous-system/index.html',
  'scripts/lib/provadia_loopback_qa_session.mjs', 'scripts/test_v81_gate00_auth_lock.mjs', 'scripts/v81_gate00_auth_lock_headless_check.mjs', 'scripts/v81_write_section12_proof.mjs',
  'server/opt_provadia/v79/test_sovereign_shield_live.mjs',
  'scripts/v80_vault_portals_extra_shots_headless.mjs', 'scripts/v80_tools_drawer_and_portals_headless.mjs', 'scripts/v80_remodel_headless_proof.mjs', 'scripts/v80_world_a_headless_capture.mjs', 'scripts/v80_kinetic_headless_proof.mjs', 'scripts/v80_commerce_hud_layout_probe.mjs',
  'server/opt_provadia/v78/run_v78_marketplace_12point_proof.mjs', 'server/opt_provadia/v79/verify_every_page_button_and_495_workstations.mjs', 'server/opt_provadia/v79/verify_vault_videos_and_348_fixes.mjs', 'server/opt_provadia/v79/run_v79_full_civilization_verification.mjs', 'server/opt_provadia/v79/harvest_complete_entity_graph_for_runpod.mjs',
  'server/legacy_live_mirror/opt/provadia/api_v12/vps_api_server/provadia_auth_9doors_v48.mjs', 'server/legacy_live_mirror/opt/provadia/api_v12/vps_api_server/provadia_civilization_api_server_v12.mjs',
];
const myScanFindings = (scan?.details || []).filter((d) => myFiles.includes(d.file) || String(d.file || '').startsWith('proofs/v81/'));
const envPath = '/opt/provadia/secrets/oauth_providers.env';
const bootLines = sh('journalctl', ['-u', 'provadia-live-checkout', '--since', '2026-12-25 01:00:00', '--no-pager']).split('\n').filter((l) => l.includes('legacy unverified sessions revoked at boot')).map((l) => Number((l.match(/boot: (\d+)/) || [])[1]));

const proof = {
  schema: 'PROVADIA_V81_SECTION12_GATE00_AUTH_LOCK_PROOF',
  version: '81.5.0',
  generatedAtUtc: new Date().toISOString(),
  scope: 'Section 12 — GATE-00 sign-in security patch (12.1 zero blank-email/click-through, 12.2 one-citizen-one-account, 12.3 shield_permanent_bans, 12.4 tests)',
  beforeEvidenceObservedThisSession: {
    note: 'Live probes run 2026-12-25 ~00:50Z before any edit (values masked, never printed).',
    publicSessionsIssueForArbitraryAlias: 'POST https://api.provadiacoin.com/api/security/sessions/issue {"passportId":"V81-PROBE-BLANK"} → 200 ok:true with a signed Shield sessionToken (passwordless issuance for any unenrolled principal)',
    publicLegacyEmailOtpPreviewCode: 'POST https://api.provadiacoin.com/api/auth/email/send-code → 200 deliveryMode LOOPBACK_REHEARSAL with rehearsalPreviewCode present (isLoopbackReq trusted the nginx 127.0.0.1 socket) — email-ownership bypass on the legacy :4535 door',
    legacyEmailPasswordSignup: '/api/auth/email auto-created accounts for any unverified email + password',
    clientSideMint: 'GATE-00 completePassportSignIn() stored alias || "CITIZEN-PASSPORT" in sessionStorage and v77 only checked that the string existed',
  },
  implementation: {
    newModule: { file: 'src/security/gate00_auth_lock_v81.mjs', sha256: sha(`${R}/src/security/gate00_auth_lock_v81.mjs`) },
    oidc: 'Server-side RS256 JWKS verification (Google https://www.googleapis.com/oauth2/v3/certs, Apple https://appleid.apple.com/auth/keys, Microsoft https://login.microsoftonline.com/common/discovery/v2.0/keys), cached per Cache-Control max-age (60 s–24 h) with throttled refetch on unknown kid; iss / aud (+azp) / exp / iat / nbf / nonce checked; alg≠RS256 rejected; single-use server state + nonce (10 min); response_mode=form_post → /api/security/sessions/oidc/callback → 303 to GATE-00 with a one-time 120 s handoff code in the URL fragment.',
    passkey: 'S03 WebAuthn: passkey-first Citizen Passport creation (server challenge, clientDataJSON type/challenge/origin, RP-ID hash, UP flag, attested credential ID, COSE→SPKI key, attestation "none" — no CA trust claimed) and usernameless sign-in against a server-held challenge (client-supplied expectedChallenge/expectedOrigin/rpId and the legacy compact path are no longer honoured over HTTP).',
    sessionsIssue: 'POST /api/security/sessions/issue now issues only for a verified, non-banned passport proving possession via an existing valid session (refresh) or a strict passkey assertion; everything else → 401 SHIELD_CREDENTIAL_PROOF_REQUIRED.',
    providerConfig: { envFile: envPath, envFileExists: fs.existsSync(envPath), envFileBytes: fs.existsSync(envPath) ? fs.statSync(envPath).size : 0, contentsRead: false, acceptedVariableNames: { google: ['GOOGLE_OIDC_CLIENT_ID', 'GOOGLE_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_ID', 'OAUTH_GOOGLE_CLIENT_ID'], apple: ['APPLE_OIDC_CLIENT_ID', 'APPLE_CLIENT_ID', 'APPLE_SERVICES_ID', 'OAUTH_APPLE_CLIENT_ID'], microsoft: ['MICROSOFT_OIDC_CLIENT_ID', 'MICROSOFT_CLIENT_ID', 'AZURE_CLIENT_ID', 'MS_CLIENT_ID', 'OAUTH_MICROSOFT_CLIENT_ID'] }, fallback: 'same names from the service process environment' },
    loopbackQa: 'provadia-live-checkout writes a fresh random 0600 HMAC key to /opt/provadia/security/qa_loopback_hmac.key on every boot; POST /api/security/sessions/qa-issue accepts qa1.<ts>.<nonce>.<hmac> tokens (±5 min, single-use) only from a 127.0.0.1 socket with no X-Forwarded-For/X-Real-IP/Forwarded/Via; any request carrying X-Provadia-QA-Token through public ingress → 403 on every route; QA sessions (≤2 h, created_via qa_loopback) are themselves refused through public ingress (403). Helper: scripts/lib/provadia_loopback_qa_session.mjs (env PROVADIA_QA_LOOPBACK_HMAC_KEY_PATH, PROVADIA_QA_LOOPBACK_ISSUER).',
    cityEntry: '/v77-hypercity/ shows a "VERIFYING CITIZEN PASSPORT…" veil and POSTs the Shield token to /api/security/sessions/validate; anything but 200 clears storage and returns to / (fail-closed after 2 network retries). Parked redirect stubs now require passport + Shield session before forwarding (the city re-validates).',
    oneCitizen: 'shield_identity_bindings: HMAC-SHA256 digests (HKDF key from the Shield vault key, S11) of OIDC subjects, canonical emails (lowercase; googlemail→gmail; gmail dots + "+tag" stripped; "+tag" stripped for Outlook/Hotmail/Live/iCloud/Proton/Fastmail/Zoho/Yandex), passkey credential IDs + SPKI keys, signature-proven wallets (EVM personal_sign / Solana Ed25519) and Stripe card fingerprints → 409 ONE_CITIZEN_ACCOUNT_ONLY; linking a secondary provider while signed in is allowed. Emails are bound only when the provider marks them verified.',
    permanentBans: 'shield_permanent_bans (digest PK, kind, ban_id, passport_id, reason_code, source, banned_at_ms): ban revokes all S04 sessions + blacklists every linked digest; checked on OIDC callback/exchange, passkey register/login, sessions/issue + validate (refresh), wallet challenge/link, pre-tx-simulate (tx.from), :4578 create-session and every /api/v80/commerce|moderation request → 403 ACCOUNT_PERMANENTLY_BANNED.',
    autoBanHooks: ['UGC moderation REJECTED with ADULT_NSFW / DRUGS_CANNABIS_CONTROLLED / PHISHING_CRYPTO_DRAINER on a verified-session /api/v80/commerce/* submission (preview /api/v80/moderation/check never bans)', 'Stripe-signed charge.dispute.closed status=lost reason=fraudulent → CONFIRMED_PAYMENT_FRAUD', 'autoBanForCriticalViolation({category:"S06_DRAINER_ATTEMPT"}) API for Layer-D drainer detections'],
    captainBan: 'POST /api/shield/captain/permanent-ban (Authorization: Bearer <owner token from .captain_owner_token, compared timing-safe at runtime; confirm:"PERMANENT BAN") + GET /api/shield/captain/bans; /captain/ panel 5 "[ PERMANENT BAN ]" calls it (nginx /api/shield/ → :4578).',
    legacy4535: 'isLoopbackReq() no longer trusts the nginx socket/Host header (no public rehearsalPreviewCode); /api/auth/email no longer creates accounts for unverified emails (403 EMAIL_OWNERSHIP_VERIFICATION_REQUIRED; existing accounts may still sign in).',
    legacySessionsRevokedAtBoot: bootLines,
  },
  tests: tests ? { file: 'scripts/test_v81_gate00_auth_lock.mjs', results: 'proofs/v81/v81_gate00_auth_lock_test_results.json', ok: tests.ok, passed: tests.passed, total: tests.total, perTest: Object.fromEntries(Object.entries(tests.tests).map(([k, v]) => [k, { passed: v.passed, assertions: `${v.assertionsPassed}/${v.assertionsTotal}`, failures: v.failures }])) } : 'NOT RUN',
  shieldSelfTest: self ? { command: 'node src/security/sovereign_shield_core_v79.mjs --selftest', badge: self.badge, ok: self.ok } : 'NOT RUN',
  liveShieldTest: live ? { command: 'node server/opt_provadia/v79/test_sovereign_shield_live.mjs', ok: live.ok, passed: live.passed, total: live.total, changes: 'E2E principal now minted via loopback QA (passwordless issue asserted 401); expected catalog count 520→521 (SW-336 added in v80)' } : 'NOT RUN',
  headless: headless ? { command: 'provadia-headless-lock node scripts/v81_gate00_auth_lock_headless_check.mjs', ok: headless.ok, checks: headless.checks.map((c) => ({ name: c.name, pass: c.pass })), screenshot: 'proofs/v81/screens/v81_gate00_auth_lock_401_1920x1080.png', screenshotSha256: fs.existsSync(`${R}/proofs/v81/screens/v81_gate00_auth_lock_401_1920x1080.png`) ? sha(`${R}/proofs/v81/screens/v81_gate00_auth_lock_401_1920x1080.png`) : null } : 'NOT RUN',
  services: Object.fromEntries(['provadia-live-checkout', 'provadia-model-agentd', 'provadia-api-v12'].map((u) => [u, { active: sh('systemctl', ['is-active', u]), since: sh('systemctl', ['show', '-p', 'ActiveEnterTimestamp', '--value', u]) }])),
  firewalls: {
    frozen17: frozen ? { frozenFilesInLock: frozen.frozenFilesInLock, failures: frozen.failures, zeroDrift: frozen.zeroDrift } : null,
    blueprintWallFailures: wall ? (wall.failures || []).length : null,
    legacyMirrorCheck: mirror ? mirror.statuses : null,
    secretScanAll: scan ? { findingsTotalRepo: scan.findings, findingsInSection12Files: myScanFindings.length, note: 'remaining findings are pre-existing in unrelated files' } : null,
    gitToLiveParity: parity ? { drift: parity.drift, webDrift: parity.webDrift, legacyMirrorDrift: parity.legacyMirrorDrift, note: 'all drift = this worker\'s uncommitted Section 12 edits (worktree ≠ HEAD); clears when the coordinator commits' } : null,
    spendUsd: 0,
    runpodStarted: false,
  },
  notDone: [
    'Google/Apple/Microsoft OIDC cannot complete live today: /opt/provadia/secrets/oauth_providers.env does not exist, so all three truthfully report "Provider configuration pending — sign in with Google or Passkey". (The legacy :4535 door reports Google configured via its own systemd credentials; those were not read or copied.) Founder action: create the env file (chmod 600) with GOOGLE_CLIENT_ID etc., register redirect URI https://api.provadiacoin.com/api/security/sessions/oidc/callback with each provider, then restart provadia-live-checkout.',
    'Passkey-first accounts are the only live sign-up path until OIDC is configured; software authenticators can mint fresh keys, so 12.2 for passkey-only accounts relies on credential/key digests + a 5-new-passports/IP/day limit (residual Sybil risk documented).',
    'End-to-end real-browser passkey ceremony on provadiacoin.com not exercised (headless origin is 127.0.0.1 ≠ RP ID); server ceremony verified with locally generated P-256 keys + CBOR attestation in the isolated test.',
    'PayPal dispute-based fraud auto-ban not wired (only the Stripe-signed dispute lost/fraudulent event).',
    'Public site (GitHub Pages) still serves the OLD GATE-00/v77 until the coordinator commits + pushes: the old v77 page only checks that a passport string exists, so the client-side click-through still renders the city there until the push lands; the API is already enforcing (sessions/issue → 401, so no Shield session is minted for those visitors and every session-gated/checkout/commerce call treats them as unauthenticated or banned).',
  ],
  credit: 'A PROVADIA Production.',
};
fs.writeFileSync(`${R}/proofs/v81/V81_SECTION12_GATE00_AUTH_LOCK_PROOF_2026-12-25.json`, JSON.stringify(proof, null, 2));
console.log(JSON.stringify({ written: true, tests: proof.tests.passed + '/' + proof.tests.total, self: proof.shieldSelfTest.badge, live: `${proof.liveShieldTest.passed}/${proof.liveShieldTest.total}`, headless: proof.headless.ok, scanMine: proof.firewalls.secretScanAll.findingsInSection12Files }));
