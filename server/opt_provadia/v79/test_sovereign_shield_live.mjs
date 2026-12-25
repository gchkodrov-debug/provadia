#!/usr/bin/env node
// PROVADIA v79.0.0-LIVE — Comprehensive Sovereign Shield, SQLite Persistence,
// S03 WebAuthn Ceremony, S06 Live eth_call, S07 X25519+ML-KEM-768 HKDF & :4578 Live Route Suite
// File: /opt/provadia/v79/test_sovereign_shield_live.mjs
// A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import {
  SovereignShieldKernel,
  decodeBase32,
  buildSignedWebAuthnTestAssertion,
  runSovereignShield11GateSelfTest,
  runFile219AntiJailbreakAndPiiFilter,
} from '/root/provadia-forge/src/security/sovereign_shield_core_v79.mjs';
import * as CompatExports from '/root/provadia-forge/src/sovereign_shield_core.mjs';
// v81.5.0 Section 12: passwordless sessions/issue is closed; the live E2E principal is a loopback-QA Citizen Passport.
import { mintLoopbackQaSession } from '/root/provadia-forge/scripts/lib/provadia_loopback_qa_session.mjs';

const CHECKOUT_BASE = 'http://127.0.0.1:4578';
const SUPPORT_BASE = 'http://127.0.0.1:4579';
const SHIELD_DB_PATH = '/opt/provadia/security/sovereign_shield_state.sqlite';
const PAYMENT_DB_PATH = '/opt/provadia/data/live_payment_receipts_v79.sqlite';

const results = [];
function record(name, ok, detail = {}) {
  results.push({ name, ok, ...detail });
  if (!ok) throw new Error(`TEST_FAILED: ${name} -> ${JSON.stringify(detail)}`);
}

// 1. Export compatibility check
{
  const requiredExports = [
    'encodeBase32', 'decodeBase32', 'splitShamirGf256', 'combineShamirGf256',
    'SOVEREIGN_SHIELD_CHAMBERS_6', 'runSovereignShield11GateSelfTest', 'SovereignShieldKernel',
  ];
  for (const sym of requiredExports) {
    assert.ok(sym in CompatExports, `Missing export ${sym} in sovereign_shield_core.mjs`);
  }
  record('01_BackwardCompatibleExports', true, { count: requiredExports.length });
}

// 2. S01..S12 self-test (v80: S12 calldata balance-delta gate)
{
  const selfTest = runSovereignShield11GateSelfTest();
  assert.equal(selfTest.ok, true);
  assert.equal(selfTest.totalGates, 12);
  assert.equal(selfTest.passedCount, 12);
  assert.equal(selfTest.s12BalanceDeltaChecks.passed, selfTest.s12BalanceDeltaChecks.total);
  record('02_SovereignShield12GateSelfTest', true, { badge: selfTest.badge, elapsedMs: selfTest.elapsedMs, s12SubChecks: `${selfTest.s12BalanceDeltaChecks.passed}/${selfTest.s12BalanceDeltaChecks.total}` });
}

// 3. Isolated SQLite persistence across kernel re-instantiation + S03 WebAuthn negative tests + S07 tamper test
{
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'provadia-shield-persist-'));
  const dbPath = path.join(tmpDir, 'shield_persist.sqlite');
  try {
    let k1 = new SovereignShieldKernel({ stateDbPath: dbPath });
    const principal = 'CITIZEN-PERSIST-TEST';

    // S01 recovery codes + S02 TOTP enrollment
    const rec = k1.issueRecoveryCodes(principal, 3);
    const enroll = k1.enrollTotp(principal);
    const seed = decodeBase32(enroll.secretBase32);
    const nowMs = 1_798_080_000_000;
    const totp1 = k1.computeRfc6238Totp(seed, nowMs);
    const v1 = k1.verifyTotp(principal, totp1.code, nowMs, { activateOnPass: true });
    assert.equal(v1.ok, true);

    // S03 ES256 WebAuthn registration + challenge
    const ecPair = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    k1.registerPasskey(principal, {
      credentialId: 'CRED-PERSIST-ES256',
      publicKeyPem: ecPair.publicKey.export({ type: 'spki', format: 'pem' }),
      algorithm: 'ES256',
      initialSignCount: 5,
    });
    const chAuth = k1.issueWebAuthnChallenge(principal, 'authentication');

    // S04 Session issuance
    const sess = k1.issueSession(principal, { worldId: 'v77-hypercity', deviceLabel: 'PersistTestDevice' });

    // S07 Seal hybrid X25519 + ML-KEM-768 envelope
    const secretMsg = Buffer.from('SOVEREIGN_PERSIST_HYBRID_X25519_MLKEM768_SECRET');
    const sealed = k1.sealHybridPqcEnvelope(secretMsg);

    // Close & re-instantiate kernel from disk SQLite + persisted keys
    k1.close();
    const k2 = new SovereignShieldKernel({ stateDbPath: dbPath });

    // Verify TOTP replay rejected across restart
    const replayAfterRestart = k2.verifyTotp(principal, totp1.code, nowMs);
    assert.equal(replayAfterRestart.errorCode, 'TOTP_REPLAY_REJECTED');

    // Verify 5-fail lockout persists across restart
    for (let i = 0; i < 4; i++) {
      assert.equal(k2.verifyTotp(principal, '999999', nowMs + 60_000).errorCode, 'TOTP_INVALID_CODE');
    }
    const lockRes = k2.verifyTotp(principal, '999999', nowMs + 60_000);
    assert.equal(lockRes.errorCode, 'TOTP_RATE_LIMIT_LOCKED');
    k2.close();
    const k3 = new SovereignShieldKernel({ stateDbPath: dbPath });
    const stillLocked = k3.verifyTotp(principal, '999999', nowMs + 65_000);
    assert.equal(stillLocked.errorCode, 'TOTP_RATE_LIMIT_LOCKED');

    // Verify recovery code single-use persists
    assert.equal(k3.consumeRecoveryCode(principal, rec.recoveryCodesDisplayOnce[0]).ok, true);
    assert.equal(k3.consumeRecoveryCode(principal, rec.recoveryCodesDisplayOnce[0]).ok, false);

    // Verify WebAuthn challenge + full authenticatorData + clientDataJSON survives restart
    const goodAssertion = buildSignedWebAuthnTestAssertion({
      challenge: chAuth.challenge,
      signCount: 6,
      userPresent: true,
      userVerified: true,
      privateKey: ecPair.privateKey,
    });
    const pkOk = k3.verifyPasskeyAssertion(principal, {
      credentialId: 'CRED-PERSIST-ES256',
      requireUserVerification: true,
      ...goodAssertion,
    });
    assert.equal(pkOk.ok, true);
    assert.equal(pkOk.signCount, 6);

    // Negative S03 checks: bad RP ID, missing UP, missing UV, wrong origin, clone signCount
    const chBad = k3.issueWebAuthnChallenge(principal, 'authentication');
    const badRp = buildSignedWebAuthnTestAssertion({ rpId: 'evil-phish.com', challenge: chBad.challenge, signCount: 7, privateKey: ecPair.privateKey });
    assert.equal(k3.verifyPasskeyAssertion(principal, { credentialId: 'CRED-PERSIST-ES256', ...badRp }).errorCode, 'WEBAUTHN_RP_ID_HASH_MISMATCH');

    const chNoUp = k3.issueWebAuthnChallenge(principal, 'authentication');
    const noUp = buildSignedWebAuthnTestAssertion({ challenge: chNoUp.challenge, signCount: 8, userPresent: false, privateKey: ecPair.privateKey });
    assert.equal(k3.verifyPasskeyAssertion(principal, { credentialId: 'CRED-PERSIST-ES256', ...noUp }).errorCode, 'WEBAUTHN_USER_PRESENCE_MISSING');

    const chNoUv = k3.issueWebAuthnChallenge(principal, 'authentication');
    const noUv = buildSignedWebAuthnTestAssertion({ challenge: chNoUv.challenge, signCount: 9, userPresent: true, userVerified: false, privateKey: ecPair.privateKey });
    assert.equal(k3.verifyPasskeyAssertion(principal, { credentialId: 'CRED-PERSIST-ES256', requireUserVerification: true, ...noUv }).errorCode, 'WEBAUTHN_USER_VERIFICATION_MISSING');

    const chBadOrig = k3.issueWebAuthnChallenge(principal, 'authentication');
    const badOrig = buildSignedWebAuthnTestAssertion({ origin: 'https://evil.example', challenge: chBadOrig.challenge, signCount: 10, privateKey: ecPair.privateKey });
    assert.equal(k3.verifyPasskeyAssertion(principal, { credentialId: 'CRED-PERSIST-ES256', ...badOrig }).errorCode, 'WEBAUTHN_CLIENT_DATA_MISMATCH');

    const chClone = k3.issueWebAuthnChallenge(principal, 'authentication');
    const cloneAssert = buildSignedWebAuthnTestAssertion({ challenge: chClone.challenge, signCount: 6, privateKey: ecPair.privateKey });
    assert.equal(k3.verifyPasskeyAssertion(principal, { credentialId: 'CRED-PERSIST-ES256', ...cloneAssert }).errorCode, 'PASSKEY_CLONE_DETECTED');

    // Verify S04 session survives restart and 1-click revoke works
    assert.equal(k3.verifySession(sess.sessionToken, { bodyCitizenId: principal }).ok, true);
    assert.equal(k3.listActiveSessions(principal).length, 1);
    assert.equal(k3.revokeSession(principal, sess.sessionNonce).ok, true);
    assert.equal(k3.verifySession(sess.sessionToken).errorCode, 'SESSION_REVOKED');

    // Verify S07 opens after restart and rejects tampered ephemeralX25519SpkiDerHex
    const opened = k3.openHybridPqcEnvelope(sealed);
    assert.equal(Buffer.compare(secretMsg, opened), 0);
    const badEph = crypto.generateKeyPairSync('x25519').publicKey.export({ type: 'spki', format: 'der' }).toString('hex');
    assert.throws(() => k3.openHybridPqcEnvelope({ ...sealed, ephemeralX25519SpkiDerHex: badEph }));

    // Verify File 219 filter blocks secret material
    assert.equal(runFile219AntiJailbreakAndPiiFilter('seed phrase: abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about').code, 'SECRET_MATERIAL_REFUSED');

    k3.close();
    record('03_SqlitePersistenceAndWebAuthnAndHybridKem', true, {
      persistedAcrossRestarts: 3,
      kemComponents: sealed.kemComponents,
      webauthnFlagsChecked: ['rpIdHash', 'UP', 'UV', 'BE32_signCount', 'clientDataJSON', 'ES256'],
    });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// 4. Live S06 JSON-RPC eth_call against https://rpc.provadiacoin.com (Chain 777111)
{
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'provadia-s06-'));
  const k = new SovereignShieldKernel({ stateDbPath: path.join(tmpDir, 's06.sqlite') });
  try {
    const liveClean = await k.evaluateWalletRequestLive({
      tx: { to: '0x0000000000000000000000000000000000000001', data: '0x', value: '0', chainId: 777111 },
      pg043SignedConsent: true,
    });
    assert.equal(liveClean.allowed, true);
    assert.equal(liveClean.ethCallExecutedLive, true);
    assert.equal(liveClean.chainIdHex, '0xbdb97');

    const drainer = await k.evaluateWalletRequestLive({
      tx: { to: '0x0000000000000000000000000000000000000001', data: '0xa22cb465' + '0'.repeat(128) },
      pg043SignedConsent: true,
    });
    assert.equal(drainer.allowed, false);
    assert.equal(drainer.errorCode, 'BLOCKED_BY_SECURITY_CHAMBER');
    record('04_LiveChain777111EthCallAndDrainerBlock', true, {
      rpcEndpoint: liveClean.rpcEndpoint,
      chainIdHex: liveClean.chainIdHex,
      ethCallExecutedLive: liveClean.ethCallExecutedLive,
    });
  } finally {
    k.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// 4b. v80 S06 balance-delta gate on the LIVE path: over-cap blocked BEFORE eth_call; in-cap approve simulated live with exact deltas
{
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'provadia-s06b-'));
  const k = new SovereignShieldKernel({ stateDbPath: path.join(tmpDir, 's06b.sqlite') });
  const PRV = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
  const FOUNDER = '0x5933291c711e2AdB22e0226E1077f7c3554A9796';
  const DEX = '0x0B306BF915C4d645ff596e518fAf3F9669b97016';
  const w = (x) => (typeof x === 'bigint' ? x.toString(16) : x.replace(/^0x/, '').toLowerCase()).padStart(64, '0');
  try {
    const overCap = await k.evaluateWalletRequestLive({
      tx: { from: FOUNDER, to: PRV, data: '0xa9059cbb' + w(DEX) + w(20_000n * 10n ** 18n), chainId: 777111 },
      pg043SignedConsent: true,
    });
    assert.equal(overCap.allowed, false);
    assert.equal(overCap.errorCode, 'S06_BALANCE_DELTA_GATE_BLOCKED');
    assert.equal(overCap.ethCallExecutedLive, false);
    assert.ok(overCap.reasons.includes('CAP_EXCEEDED_TOKEN'));
    assert.equal(overCap.signAllowed, false);

    const approveAmt = 100n * 10n ** 18n;
    const liveApprove = await k.evaluateWalletRequestLive({
      tx: { from: FOUNDER, to: PRV, data: '0x095ea7b3' + w(DEX) + w(approveAmt), chainId: 777111 },
      pg043SignedConsent: true,
    });
    assert.equal(liveApprove.signAllowed, false);
    assert.equal(liveApprove.balanceDeltaGate.kind, 'ERC20_APPROVE');
    assert.equal(BigInt(liveApprove.balanceDeltaGate.allowanceDeltas[0].newAllowanceUnits), approveAmt);
    assert.ok(liveApprove.allowed === true || liveApprove.errorCode === 'PRE_TX_ETH_CALL_REVERTED', JSON.stringify(liveApprove));
    record('04b_LiveS06BalanceDeltaGate', true, {
      overCapErrorCode: overCap.errorCode,
      overCapReasons: overCap.reasons,
      overCapEthCallExecutedLive: overCap.ethCallExecutedLive,
      liveApproveAllowed: liveApprove.allowed,
      liveApproveEthCallExecutedLive: liveApprove.ethCallExecutedLive,
      liveApproveChainIdHex: liveApprove.chainIdHex || null,
      liveApproveEthCallResult: liveApprove.ethCallResult || null,
      allowanceUnits: liveApprove.balanceDeltaGate.allowanceDeltas[0].newAllowanceUnits,
      signAllowed: liveApprove.signAllowed,
    });
  } finally {
    k.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// 5. Live :4578 HTTP /api/security/* + /api/shield/* + /api/checkout/live/health + :4579 support check
{
  const qaE2E = await mintLoopbackQaSession({ label: 'shield-e2e' });
  const testPassport = qaE2E.passportId;
  try {
    // Health truthfulness
    const health = await fetch(`${CHECKOUT_BASE}/api/checkout/live/health`).then((r) => r.json());
    assert.equal(health.ok, true);
    assert.equal(health.checkoutGate, 'LIVE');
    assert.equal(health.signAllowed, true);
    assert.equal(health.keysConfiguredByFounder, false);
    assert.equal(health.gate23Status, 'WEBHOOK_AND_SERVICE_VERIFIED_AWAITING_FOUNDER_LIVE_KEYS');
    // v81: 521 = 520 + SW-336 (#496 SUITE-OCEANIC-TRILLION-100, added to the authoritative catalog in v80)
    assert.equal(health.catalogSkusPricedServerSide, 521);
    assert.equal(health.receiptsStoredCount, 0);
    assert.ok(health.smokeTestReceiptsCount >= 6, `Expected smokeTestReceiptsCount >= 6, got ${health.smokeTestReceiptsCount}`);

    // Fail-closed 503 on real Stripe/PayPal create-session when keys are 0 B
    const stripeFailClosed = await fetch(`${CHECKOUT_BASE}/api/checkout/live/create-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport },
      body: JSON.stringify({ skuId: 'OJK-PDF-01', rail: 'stripe' }),
    });
    const stripeBody = await stripeFailClosed.json();
    assert.equal(stripeFailClosed.status, 503);
    assert.equal(stripeBody.errorCode, 'AWAITING_FOUNDER_LIVE_KEYS');

    const paypalFailClosed = await fetch(`${CHECKOUT_BASE}/api/checkout/live/create-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport },
      body: JSON.stringify({ skuId: 'OJK-PDF-01', rail: 'paypal' }),
    });
    const paypalBody = await paypalFailClosed.json();
    assert.equal(paypalFailClosed.status, 503);
    assert.equal(paypalBody.errorCode, 'AWAITING_FOUNDER_LIVE_KEYS');

    // Regression: unverified PRV-SESS-VICTIM bypass MUST be rejected (401/403) on :4578 create-session
    const prvBypassAttempt = await fetch(`${CHECKOUT_BASE}/api/checkout/live/create-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-citizen-passport': 'VICTIM',
        'x-provadia-session': 'PRV-SESS-VICTIM',
      },
      body: JSON.stringify({ skuId: 'OJK-PDF-01', rail: 'solana_provadia_coin' }),
    });
    assert.ok(prvBypassAttempt.status === 401 || prvBypassAttempt.status === 403, `Expected 401/403 for PRV-SESS-VICTIM, got ${prvBypassAttempt.status}`);

    // Regression: unauthenticated sessions/list, sessions/revoke, totp/enroll, webauthn/register, recovery-codes/issue MUST fail closed (401)
    assert.equal((await fetch(`${CHECKOUT_BASE}/api/security/sessions/list?passportId=${testPassport}`)).status, 401);
    assert.equal((await fetch(`${CHECKOUT_BASE}/api/security/sessions/revoke`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passportId: testPassport, sessionNonce: 'fake' }),
    })).status, 401);
    assert.equal((await fetch(`${CHECKOUT_BASE}/api/security/totp/enroll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passportId: testPassport }),
    })).status, 401);
    assert.equal((await fetch(`${CHECKOUT_BASE}/api/security/webauthn/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passportId: testPassport, credentialId: 'c1', publicKeyPem: 'bad' }),
    })).status, 401);

    // /api/security/status & /api/shield/status aliases
    const secStatus = await fetch(`${CHECKOUT_BASE}/api/security/status?passportId=${testPassport}`).then((r) => r.json());
    const shdStatus = await fetch(`${CHECKOUT_BASE}/api/shield/status?passportId=${testPassport}`).then((r) => r.json());
    assert.equal(secStatus.ok, true);
    assert.equal(shdStatus.ok, true);
    assert.equal(secStatus.sqlitePersistence, true);

    // Passwordless session issuance succeeds ONLY for brand-new/unenrolled Citizen Passport
    // v81: unauthenticated passwordless issuance MUST be rejected (401); the E2E session comes from the loopback-QA issuer
    const passwordlessIssue = await fetch(`${CHECKOUT_BASE}/api/security/sessions/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passportId: testPassport, deviceLabel: 'LiveTestAgent' }),
    });
    assert.equal(passwordlessIssue.status, 401);
    const sessIssue = { ok: true, ...qaE2E };
    assert.equal(sessIssue.ok, true);

    // Cross-principal IDOR check: testPassport session MUST be rejected (403) when targeting VICTIM-OTHER
    const idorList = await fetch(`${CHECKOUT_BASE}/api/security/sessions/list?passportId=VICTIM-OTHER`, {
      headers: { 'x-provadia-session': sessIssue.sessionToken },
    });
    assert.equal(idorList.status, 403);

    // TOTP enroll on /api/security/totp/enroll (authenticated) & verify + replay reject on /api/shield/totp/verify
    const totpEnroll = await fetch(`${CHECKOUT_BASE}/api/security/totp/enroll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport, 'x-provadia-session': sessIssue.sessionToken },
      body: JSON.stringify({ passportId: testPassport }),
    }).then((r) => r.json());
    assert.equal(totpEnroll.ok, true);

    // Regression: once TOTP is enrolled, unauthenticated sessions/issue on testPassport MUST fail closed (401)
    const unauthReissue = await fetch(`${CHECKOUT_BASE}/api/security/sessions/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passportId: testPassport, deviceLabel: 'Attacker' }),
    });
    assert.equal(unauthReissue.status, 401);
    assert.equal((await unauthReissue.json()).errorCode, 'SHIELD_CREDENTIAL_PROOF_REQUIRED');

    // Regression: re-enrollment / adding WebAuthn before step-up verification MUST fail closed (403 SHIELD_STEP_UP_REQUIRED)
    const ecPair = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    const credId = 'CRED-LIVE-HTTP-' + process.pid;
    const preStepUpReg = await fetch(`${CHECKOUT_BASE}/api/security/webauthn/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport, 'x-provadia-session': sessIssue.sessionToken },
      body: JSON.stringify({
        passportId: testPassport,
        credentialId: credId,
        publicKeyPem: ecPair.publicKey.export({ type: 'spki', format: 'pem' }),
        algorithm: 'ES256',
        initialSignCount: 1,
      }),
    });
    assert.equal(preStepUpReg.status, 403);
    assert.equal((await preStepUpReg.json()).errorCode, 'SHIELD_STEP_UP_REQUIRED');

    const kTmp = new SovereignShieldKernel({ stateDbPath: ':memory:' });
    const totpCode = kTmp.computeRfc6238Totp(decodeBase32(totpEnroll.secretBase32), Date.now()).code;
    kTmp.close();

    // Verify TOTP with active session -> elevates session step-up
    const totpVer1 = await fetch(`${CHECKOUT_BASE}/api/shield/totp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport, 'x-provadia-session': sessIssue.sessionToken },
      body: JSON.stringify({ passportId: testPassport, code: totpCode }),
    }).then((r) => r.json());
    assert.equal(totpVer1.ok, true);
    assert.equal(totpVer1.stepUpVerified, true);

    const totpReplay = await fetch(`${CHECKOUT_BASE}/api/security/totp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport },
      body: JSON.stringify({ passportId: testPassport, code: totpCode }),
    });
    const totpReplayJson = await totpReplay.json();
    assert.equal(totpReplay.status, 401);
    assert.equal(totpReplayJson.errorCode, 'TOTP_REPLAY_REJECTED');

    // WebAuthn register (now allowed with stepped-up session) + challenge + verify + clone block across /api/security/* and /api/shield/*
    const regRes = await fetch(`${CHECKOUT_BASE}/api/security/webauthn/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport, 'x-provadia-session': sessIssue.sessionToken },
      body: JSON.stringify({
        passportId: testPassport,
        credentialId: credId,
        publicKeyPem: ecPair.publicKey.export({ type: 'spki', format: 'pem' }),
        algorithm: 'ES256',
        initialSignCount: 1,
      }),
    }).then((r) => r.json());
    assert.equal(regRes.ok, true);

    const chRes = await fetch(`${CHECKOUT_BASE}/api/security/webauthn/challenge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport },
      body: JSON.stringify({ passportId: testPassport, ceremony: 'authentication' }),
    }).then((r) => r.json());
    assert.equal(chRes.ok, true);

    const waAssert = buildSignedWebAuthnTestAssertion({ challenge: chRes.challenge, signCount: 2, privateKey: ecPair.privateKey });
    const verRes = await fetch(`${CHECKOUT_BASE}/api/security/webauthn/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport },
      body: JSON.stringify({ passportId: testPassport, credentialId: credId, requireUserVerification: true, ...waAssert }),
    }).then((r) => r.json());
    assert.equal(verRes.ok, true);
    assert.equal(verRes.signCount, 2);

    // Enrolled account CAN issue a fresh session by proving possession of valid passkeyAssertion
    const chIssue = await fetch(`${CHECKOUT_BASE}/api/security/webauthn/challenge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport },
      body: JSON.stringify({ passportId: testPassport, ceremony: 'authentication' }),
    }).then((r) => r.json());
    const waIssueAssert = buildSignedWebAuthnTestAssertion({ challenge: chIssue.challenge, signCount: 3, privateKey: ecPair.privateKey });
    const sessReissuePasskey = await fetch(`${CHECKOUT_BASE}/api/security/sessions/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        passportId: testPassport,
        deviceLabel: 'PasskeyLoginDevice',
        passkeyAssertion: { credentialId: credId, requireUserVerification: true, ...waIssueAssert },
      }),
    }).then((r) => r.json());
    assert.equal(sessReissuePasskey.ok, true);
    assert.equal(sessReissuePasskey.stepUpVerified, true);

    const chClone = await fetch(`${CHECKOUT_BASE}/api/shield/webauthn/challenge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport },
      body: JSON.stringify({ passportId: testPassport }),
    }).then((r) => r.json());
    const waClone = buildSignedWebAuthnTestAssertion({ challenge: chClone.challenge, signCount: 3, privateKey: ecPair.privateKey });
    const verClone = await fetch(`${CHECKOUT_BASE}/api/shield/webauthn/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-citizen-passport': testPassport },
      body: JSON.stringify({ passportId: testPassport, credentialId: credId, ...waClone }),
    });
    assert.equal(verClone.status, 401);
    assert.equal((await verClone.json()).errorCode, 'PASSKEY_CLONE_DETECTED');

    // Sessions list + revoke (authenticated)
    const sessList = await fetch(`${CHECKOUT_BASE}/api/security/sessions/list?passportId=${testPassport}`, {
      headers: { 'x-provadia-session': sessIssue.sessionToken },
    }).then((r) => r.json());
    assert.equal(sessList.ok, true);
    assert.equal(sessList.count, 2);

    const sessRev = await fetch(`${CHECKOUT_BASE}/api/security/sessions/revoke`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-provadia-session': sessIssue.sessionToken },
      body: JSON.stringify({ sessionNonce: sessIssue.sessionNonce }),
    }).then((r) => r.json());
    assert.equal(sessRev.ok, true);

    const sessRevSecond = await fetch(`${CHECKOUT_BASE}/api/security/sessions/revoke`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-provadia-session': sessReissuePasskey.sessionToken },
      body: JSON.stringify({ sessionNonce: sessReissuePasskey.sessionNonce }),
    }).then((r) => r.json());
    assert.equal(sessRevSecond.ok, true);

    // Pre-Tx live simulation via /api/security/pre-tx-simulate and /api/shield/pre-tx-simulate
    const preTx = await fetch(`${CHECKOUT_BASE}/api/security/pre-tx-simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tx: { to: '0x0000000000000000000000000000000000000001', data: '0x', value: '0', chainId: 777111 },
        pg043SignedConsent: true,
      }),
    }).then((r) => r.json());
    assert.equal(preTx.allowed, true);
    assert.equal(preTx.ethCallExecutedLive, true);

    // Support bot health check
    const sup = await fetch(`${SUPPORT_BASE}/api/panel/support/status`).then((r) => r.json());
    assert.equal(sup.ok, true);
    assert.equal(sup.officialTelegramHandle, '@ProvadiaSupportBot');
    assert.equal(sup.exposedPublicEmailCount, 0);

    record('05_LiveHttp4578And4579Verification', true, {
      gate23Status: health.gate23Status,
      liveReceipts: health.receiptsStoredCount,
      smokeReceipts: health.smokeTestReceiptsCount,
      ethCallExecutedLive: preTx.ethCallExecutedLive,
    });
  } finally {
    // Clean synthetic test principal from production shield SQLite so state stays clean
    try {
      const sdb = new DatabaseSync(SHIELD_DB_PATH);
      sdb.prepare('DELETE FROM principals WHERE principal_id = ?').run(testPassport);
      sdb.prepare('DELETE FROM totp_accounts WHERE account_id = ?').run(testPassport);
      sdb.prepare('DELETE FROM recovery_codes WHERE account_id = ?').run(testPassport);
      sdb.prepare('DELETE FROM webauthn_credentials WHERE account_id = ?').run(testPassport);
      sdb.prepare("DELETE FROM webauthn_challenges WHERE challenge_key LIKE ?").run(`${testPassport}:%`);
      sdb.prepare('DELETE FROM sessions WHERE principal_id = ?').run(testPassport);
      try { sdb.prepare('DELETE FROM shield_citizen_passports WHERE passport_id = ?').run(testPassport); } catch {}
      try { sdb.prepare('DELETE FROM shield_identity_bindings WHERE passport_id = ?').run(testPassport); } catch {}
      sdb.close();
    } catch {}
  }
}

// 6. Verify file permissions and payment SQLite row counts
{
  const secDirMode = (fs.statSync('/opt/provadia/security').mode & 0o777).toString(8);
  const secDbMode = (fs.statSync(SHIELD_DB_PATH).mode & 0o777).toString(8);
  assert.equal(secDirMode, '700');
  assert.equal(secDbMode, '600');

  const dataSqliteModes = {};
  for (const name of ['live_payment_receipts_v79', 'citizen_cloud_state', 'support_desk_v79', 'customer_notifications', 'marketplace_v78']) {
    for (const suffix of ['', '-wal', '-shm']) {
      const fp = `/opt/provadia/data/${name}.sqlite${suffix}`;
      if (fs.existsSync(fp)) {
        const mode = (fs.statSync(fp).mode & 0o777).toString(8);
        dataSqliteModes[`${name}.sqlite${suffix}`] = mode;
        assert.equal(mode, '600', `Expected 0600 on ${fp}, got ${mode}`);
      }
    }
  }
  for (const fname of fs.readdirSync('/opt/provadia/data')) {
    if (/\.sqlite(?:-wal|-shm)?$/.test(fname)) {
      const fp = path.join('/opt/provadia/data', fname);
      const mode = (fs.statSync(fp).mode & 0o777).toString(8);
      dataSqliteModes[fname] = mode;
      assert.equal(mode, '600', `Expected 0600 on ${fp}, got ${mode}`);
    }
  }

  const pdb = new DatabaseSync(PAYMENT_DB_PATH, { readOnly: true });
  const liveCnt = pdb.prepare('SELECT COUNT(*) AS n FROM live_payment_receipts').get().n;
  const smokeCnt = pdb.prepare('SELECT COUNT(*) AS n FROM smoke_test_receipts').get().n;
  const daybookCnt = pdb.prepare('SELECT COUNT(*) AS n FROM golden_wall_daybook_47').get().n;
  pdb.close();

  assert.equal(liveCnt, 0);
  assert.ok(smokeCnt >= 6, `Expected smoke_test_receipts >= 6, got ${smokeCnt}`);
  assert.equal(daybookCnt, 0);
  record('06_PermissionsAndPaymentSqliteHygiene', true, {
    secDirMode,
    secDbMode,
    dataSqliteModes,
    live_payment_receipts: liveCnt,
    smoke_test_receipts: smokeCnt,
    golden_wall_daybook_47: daybookCnt,
  });
}

console.log(JSON.stringify({ ok: true, passed: results.length, total: results.length, results }, null, 2));
