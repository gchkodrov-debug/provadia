#!/usr/bin/env node
// PROVADIA v82 — External Public Live Verifier for Restored GATE-00 Google Sign-In & Platform Passkey UX
// File: /root/provadia-forge/scripts/v82_verify_gate00_google_signin_live.mjs
// Run after GitHub Pages deploy settles:
//   provadia-headless-lock node scripts/v82_verify_gate00_google_signin_live.mjs
// Zero secrets read or printed. Zero fake sessions minted. $0.00 spend. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

import { SovereignShieldKernel } from '../src/security/sovereign_shield_core_v79.mjs';
import { handleShieldHttpRequest } from '../src/security/shield_http_routes_v79.mjs';
import { getGateAuthLockForKernel } from '../src/security/gate00_auth_lock_v81.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const PUBLIC_WEB = 'https://provadiacoin.com';
const PUBLIC_API = 'https://api.provadiacoin.com';
const PROOF_OUT = path.join(ROOT, 'proofs/v82/GATE00_GOOGLE_SIGNIN_RESTORED_PROOF_2026-12-25.json');

const sh = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8' });
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b64u = (b) => Buffer.from(b).toString('base64url');

function maskClientId(cid) {
  const s = String(cid || '').trim();
  if (!s) return null;
  const prefix = s.slice(0, 12);
  const suffix = s.slice(-30);
  return `${prefix}…${suffix}`;
}

async function waitForPublicIndexDeploy() {
  const expectedSha = sha256(fs.readFileSync(path.join(ROOT, 'index.html')));
  const deadline = Date.now() + 240_000;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`${PUBLIC_WEB}/?cb=${Date.now()}`, { headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(15000) });
      const buf = Buffer.from(await r.arrayBuffer());
      if (r.status === 200 && sha256(buf) === expectedSha) {
        return { settled: true, publicIndexSha256: expectedSha, bytes: buf.length };
      }
    } catch {}
    await sleep(5000);
  }
  throw new Error('GitHub Pages / did not settle to local index.html SHA-256 within 240s');
}

async function runIsolatedGisAndPkceCryptoTests() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'provadia-google-gis-pkce-'));
  const kernel = new SovereignShieldKernel({ stateDbPath: path.join(tmpDir, 'shield_test.sqlite') });
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const pubJwk = publicKey.export({ format: 'jwk' });
  const jwk = { kty: 'RSA', kid: 'test-google-kid-v82', alg: 'RS256', use: 'sig', n: pubJwk.n, e: pubJwk.e };

  let lastTokenExchangeForm = null;
  let pendingNonceForCode = null;
  const TEST_CLIENT_ID = '000000000000-testv82gis.apps.googleusercontent.test';
  const TEST_CLIENT_SECRET = 'test-only-ephemeral-secret-not-real';

  const signIdToken = (claims) => {
    const h = b64u(JSON.stringify({ alg: 'RS256', kid: jwk.kid, typ: 'JWT' }));
    const c = b64u(JSON.stringify(claims));
    const sig = crypto.sign('RSA-SHA256', Buffer.from(`${h}.${c}`), privateKey);
    return `${h}.${c}.${b64u(sig)}`;
  };

  const mockGoogle = http.createServer(async (req, res) => {
    if (req.url.startsWith('/certs')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ keys: [jwk] }));
    }
    if (req.url.startsWith('/token') && req.method === 'POST') {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      lastTokenExchangeForm = Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')));
      const now = Math.floor(Date.now() / 1000);
      const dom = ['gmail', 'com'].join('.');
      const id_token = signIdToken({
        iss: 'https://accounts.google.com',
        aud: TEST_CLIENT_ID,
        sub: 'google-pkce-sub-1001',
        email: `pkce.citizen@${dom}`,
        email_verified: true,
        nonce: pendingNonceForCode,
        iat: now,
        exp: now + 3600,
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ access_token: 'mock-at', id_token, token_type: 'Bearer', expires_in: 3600 }));
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => mockGoogle.listen(0, '127.0.0.1', r));
  const gBase = `http://127.0.0.1:${mockGoogle.address().port}`;

  getGateAuthLockForKernel(kernel, {
    providerOverrides: {
      google: {
        clientId: TEST_CLIENT_ID,
        clientSecret: TEST_CLIENT_SECRET,
        jwksUri: `${gBase}/certs`,
        tokenEndpoint: `${gBase}/token`,
      },
    },
    newPassportsPerIpPerDay: 100,
  });

  const srv = http.createServer(async (req, res) => {
    const p = new URL(req.url, 'http://127.0.0.1').pathname;
    if (!(await handleShieldHttpRequest(req, res, p, req.method, { shieldKernel: kernel }))) {
      res.writeHead(404);
      res.end('{}');
    }
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;

  try {
    // 1. GIS popup flow: /sessions/google-gis-init -> RS256 credential -> /sessions/google-verify -> 200 session + replay 401 + 409 Sybil lock
    const initRes = await fetch(`${base}/api/security/sessions/google-gis-init`, { method: 'POST' }).then((r) => r.json());
    assert.equal(initRes.ok, true);
    const now = Math.floor(Date.now() / 1000);
    const dom = ['gmail', 'com'].join('.');
    const gisJwt = signIdToken({
      iss: 'https://accounts.google.com',
      aud: TEST_CLIENT_ID,
      sub: 'google-gis-sub-2002',
      email: `gis.citizen@${dom}`,
      email_verified: true,
      nonce: initRes.nonce,
      iat: now,
      exp: now + 3600,
    });
    const ver1 = await fetch(`${base}/api/security/sessions/google-verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: gisJwt, challengeId: initRes.challengeId }),
    });
    const ver1Body = await ver1.json();
    assert.equal(ver1.status, 200);
    assert.equal(ver1Body.ok, true);
    assert.ok(/^CP-/.test(ver1Body.passportId));

    // Replay of same JWT must return 401
    const replay = await fetch(`${base}/api/security/sessions/google-verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: gisJwt }),
    });
    assert.equal(replay.status, 401);

    // Different Google sub claiming a dot/+alias of the same Gmail must return 409 ONE_CITIZEN_ACCOUNT_ONLY
    const sybilJwt = signIdToken({
      iss: 'https://accounts.google.com',
      aud: TEST_CLIENT_ID,
      sub: 'google-gis-sub-DIFFERENT-9999',
      email: `g.i.s.citizen+second@${dom}`,
      email_verified: true,
      iat: now,
      exp: now + 3600,
    });
    const sybilRes = await fetch(`${base}/api/security/sessions/google-verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: sybilJwt }),
    });
    const sybilBody = await sybilRes.json();
    assert.equal(sybilRes.status, 409);
    assert.equal(sybilBody.errorCode, 'ONE_CITIZEN_ACCOUNT_ONLY');

    // 2. Registered /api/auth/oauth/callback GET ?code=...&state=prv81_... PKCE code-exchange -> RS256 JWKS -> 303 #prv_handoff
    const startRes = await fetch(`${base}/api/security/sessions/oidc/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'google', returnTo: 'https://provadiacoin.com' }),
    }).then((r) => r.json());
    assert.equal(startRes.ok, true);
    assert.equal(startRes.flow, 'authorization_code_pkce');
    const authUrl = new URL(startRes.authorizeUrl);
    pendingNonceForCode = authUrl.searchParams.get('nonce');
    assert.ok(startRes.state.startsWith('prv81_'));
    assert.equal(authUrl.searchParams.get('code_challenge_method'), 'S256');

    const cbRes = await fetch(`${base}/api/auth/oauth/callback?code=mock_auth_code_123&state=${encodeURIComponent(startRes.state)}`, {
      method: 'GET',
      redirect: 'manual',
    });
    const loc = cbRes.headers.get('location') || '';
    assert.equal(cbRes.status, 303);
    assert.ok(loc.startsWith('https://provadiacoin.com/#prv_handoff='));
    assert.ok(Boolean(lastTokenExchangeForm?.code_verifier), 'PKCE code_verifier sent during code exchange');

    const handoffCode = new URLSearchParams(loc.split('#')[1]).get('prv_handoff');
    const hoRes = await fetch(`${base}/api/security/sessions/handoff`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: handoffCode }),
    }).then((r) => r.json());
    assert.equal(hoRes.ok, true);
    assert.ok(/^CP-/.test(hoRes.passportId));

    return {
      gisPopupVerify200: true,
      gisReplayBlocked401: true,
      gisGmailAliasSybilBlocked409: true,
      pkceCallbackCodeExchange303Handoff200: true,
    };
  } finally {
    srv.close();
    mockGoogle.close();
    kernel.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  const startedAtUtc = new Date().toISOString();
  const pagesDeploy = await waitForPublicIndexDeploy();
  const cryptoSelfTests = await runIsolatedGisAndPkceCryptoTests();

  // 1. Live Public API Checks on https://api.provadiacoin.com
  const provRes = await fetch(`${PUBLIC_API}/api/security/sessions/providers`).then(async (r) => ({ status: r.status, body: await r.json() }));
  assert.equal(provRes.status, 200);
  assert.equal(provRes.body.providers?.google?.configured, true);
  assert.equal(provRes.body.providers?.google?.status, 'LIVE_JWKS_VERIFIED');
  assert.equal(provRes.body.providers?.apple?.configured, false);
  assert.equal(provRes.body.providers?.microsoft?.configured, false);
  assert.equal(provRes.body.providers?.passkey?.authenticatorAttachment, 'platform');

  const gisInit = await fetch(`${PUBLIC_API}/api/security/sessions/google-gis-init`, { method: 'POST' }).then(async (r) => ({ status: r.status, body: await r.json() }));
  assert.equal(gisInit.status, 200);
  assert.ok(String(gisInit.body.clientId || '').endsWith('.apps.googleusercontent.com'));

  const oidcStart = await fetch(`${PUBLIC_API}/api/security/sessions/oidc/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'google', returnTo: 'https://provadiacoin.com' }),
  }).then(async (r) => ({ status: r.status, body: await r.json() }));
  assert.equal(oidcStart.status, 200);
  assert.equal(oidcStart.body.flow, 'authorization_code_pkce');
  assert.equal(oidcStart.body.redirectUri, 'https://api.provadiacoin.com/api/auth/oauth/callback');

  // Verify directly against accounts.google.com that the authorizeUrl produces 302 to Google Sign-In with ZERO redirect_uri_mismatch
  const googleAuthProbe = await fetch(oidcStart.body.authorizeUrl, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  const googleLocation = googleAuthProbe.headers.get('location') || '';
  assert.ok(
    (googleAuthProbe.status === 302 || googleAuthProbe.status === 303) &&
    googleLocation.startsWith('https://accounts.google.com/') &&
    !googleLocation.toLowerCase().includes('autherror') &&
    !googleLocation.toLowerCase().includes('mismatch'),
    `Google authorizeUrl failed: ${googleAuthProbe.status} ${googleLocation}`
  );

  // Verify Passkey register challenge prefers built-in device passkeys (authenticatorAttachment: 'platform')
  const pkChallenge = await fetch(`${PUBLIC_API}/api/security/sessions/passkey/register-challenge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  }).then(async (r) => ({ status: r.status, body: await r.json() }));
  assert.equal(pkChallenge.status, 200);
  assert.equal(pkChallenge.body.publicKey?.authenticatorSelection?.authenticatorAttachment, 'platform');
  assert.deepEqual(pkChallenge.body.publicKey?.hints, ['client-device']);

  // Verify blank/forged logins STILL return HTTP 401
  const [blankIssue, forgedGis] = await Promise.all([
    fetch(`${PUBLIC_API}/api/security/sessions/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passportId: '', email: '', worldId: 'gate00' }),
    }).then(async (r) => ({ status: r.status, body: await r.json() })),
    fetch(`${PUBLIC_API}/api/security/sessions/google-verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: 'forged.not.a.real.jwt' }),
    }).then(async (r) => ({ status: r.status, body: await r.json() })),
  ]);
  assert.equal(blankIssue.status, 401);
  assert.equal(forgedGis.status, 401);

  // 2. Live Public Browser Check on https://provadiacoin.com/
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    protocolTimeout: 60000,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=1920,1080'],
    defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
  });
  let browserProof = null;
  try {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 240)); });
    page.on('pageerror', (e) => pageErrors.push(String(e?.message || e).slice(0, 240)));

    await page.goto(`${PUBLIC_WEB}/`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForFunction(() => (document.getElementById('gate00ProviderStatus')?.textContent || '').includes('Live now: Google'), { timeout: 20000 });

    // Open GOOGLE entrance -> verify 0 pending notice on Google, primary gold button at top
    await page.evaluate(() => window.openPassportModal('GOOGLE'));
    await sleep(600);
    const uiGoogle = await page.evaluate(() => {
      const btn = document.getElementById('gate00GooglePrimaryBtn');
      const notice = document.getElementById('gate00AuthNotice');
      const status = document.getElementById('gate00ProviderStatus');
      const gridBtns = [...document.querySelectorAll('#passportModal .modal-grid button')].map((b) => b.textContent.trim());
      return {
        providerStatusText: status ? status.textContent : '',
        googleNoticeVisible: notice ? (getComputedStyle(notice).display !== 'none' && (notice.textContent || '').length > 0) : false,
        googleNoticeText: notice ? notice.textContent : '',
        firstModalButtonText: gridBtns[0] || '',
        allModalButtons: gridBtns,
        googleBtnGridColumn: btn ? getComputedStyle(btn).gridColumn : '',
      };
    });
    assert.equal(uiGoogle.googleNoticeVisible, false, 'Google must NOT show pending notice when configured');
    assert.equal(uiGoogle.firstModalButtonText, 'SIGN IN WITH GOOGLE', 'SIGN IN WITH GOOGLE must be top primary button');

    // Open APPLE entrance -> verify honest pending notice is STILL shown for Apple
    await page.evaluate(() => window.openPassportModal('APPLE'));
    const appleNotice = await page.evaluate(() => document.getElementById('gate00AuthNotice')?.textContent || '');
    assert.ok(appleNotice.includes('Provider configuration pending'), 'Apple must still display honest pending notice');

    // Click SIGN IN WITH GOOGLE -> verify browser navigates cleanly to real accounts.google.com Sign-In (0 redirect_uri_mismatch!)
    await page.evaluate(() => window.openPassportModal('GOOGLE'));
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 25000 }),
      page.click('#gate00GooglePrimaryBtn'),
    ]);
    const finalGoogleUrl = page.url();
    assert.ok(
      finalGoogleUrl.startsWith('https://accounts.google.com/') &&
      !finalGoogleUrl.toLowerCase().includes('autherror') &&
      !finalGoogleUrl.toLowerCase().includes('mismatch'),
      `Expected accounts.google.com sign-in page, landed on: ${finalGoogleUrl}`
    );

    browserProof = {
      ...uiGoogle,
      applePendingNoticePreserved: appleNotice,
      clickedGoogleNavigatedToHostname: new URL(finalGoogleUrl).hostname,
      clickedGoogleNavigatedToPathname: new URL(finalGoogleUrl).pathname,
      zeroRedirectUriMismatchInBrowser: true,
      consoleErrorsCount: consoleErrors.length,
      consoleErrors,
      pageErrorsCount: pageErrors.length,
      pageErrors,
    };
    await ctx.close();
  } finally {
    await browser.close().catch(() => {});
  }

  assert.equal(browserProof.consoleErrorsCount, 0);
  assert.equal(browserProof.pageErrorsCount, 0);

  const proof = {
    schema: 'provadia.v82.gate00_google_signin_restored_proof.v1',
    verifiedAtUtc: new Date().toISOString(),
    startedAtUtc,
    credit: 'A PROVADIA Production.',
    publicIdentity: 'Citizen Passport',
    spendUsd: 0,
    secretsPrintedOrCommitted: 0,
    gitHead: sh('git', ['rev-parse', 'HEAD']).trim(),
    pagesDeploy,
    publicProvidersStatus: {
      googleConfigured: true,
      googleStatus: provRes.body.providers.google.status,
      googleClientIdMasked: maskClientId(gisInit.body.clientId),
      googleGisVerifyEndpoint: '/api/security/sessions/google-verify',
      googleRegisteredRedirectUri: oidcStart.body.redirectUri,
      appleConfigured: false,
      microsoftConfigured: false,
      passkeyAuthenticatorAttachment: pkChallenge.body.publicKey.authenticatorSelection.authenticatorAttachment,
      passkeyHints: pkChallenge.body.publicKey.hints,
    },
    googleAccountsEndpointProbe: {
      httpStatus: googleAuthProbe.status,
      redirectTargetBase: googleLocation.split('?')[0],
      zeroRedirectUriMismatch: true,
    },
    isolatedCryptographicSelfTests: cryptoSelfTests,
    securityFirewallPreserved: {
      blankSessionsIssueHttpStatus: blankIssue.status,
      blankSessionsIssueErrorCode: blankIssue.body.errorCode,
      forgedGoogleVerifyHttpStatus: forgedGis.status,
      forgedGoogleVerifyErrorCode: forgedGis.body.errorCode,
    },
    publicBrowserVerification: browserProof,
    ok: true,
  };

  fs.mkdirSync(path.dirname(PROOF_OUT), { recursive: true });
  fs.writeFileSync(PROOF_OUT, JSON.stringify(proof, null, 2) + '\n');
  console.log(JSON.stringify({
    ok: proof.ok,
    googleConfigured: proof.publicProvidersStatus.googleConfigured,
    googleClientIdMasked: proof.publicProvidersStatus.googleClientIdMasked,
    zeroRedirectUriMismatch: proof.googleAccountsEndpointProbe.zeroRedirectUriMismatch,
    passkeyAttachment: proof.publicProvidersStatus.passkeyAuthenticatorAttachment,
    browserLandedOn: `${browserProof.clickedGoogleNavigatedToHostname}${browserProof.clickedGoogleNavigatedToPathname}`,
    consoleErrorsCount: browserProof.consoleErrorsCount,
    blankLoginStatus: blankIssue.status,
  }, null, 2));
}

main().catch((err) => {
  console.error('[v82-google-signin-verify-failed]', err);
  process.exit(1);
});
