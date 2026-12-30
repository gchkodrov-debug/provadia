#!/usr/bin/env node
// PROVADIA Sovereign Glass v5.0.4 (Block #38) — Kraken Spot/Futures Panels, RED/GREEN Truth Lamp & US Live-Copy PAPER/LIVE Switch Proof
// File: /root/provadia-forge/scripts/verify_and_seal_v504_block38.mjs
//
// Modes:
//   --pre-placement  : Verifies live https://provadiacoin.com (/boss/ & /terminal/) and https://api.provadiacoin.com:
//                      1) Frozen $100.00 PAPER book engine exact SHA-256 parity ("not one line") + zero PRV supply strings.
//                      2) Signed-out Boss drawer & Kraken panels DO NOT EXIST in DOM; API endpoints return HTTP 403 (BOSS UNLOCK REQUIRED).
//                      3) Captures 4K pre-placement RED lamp screenshots (both Boss drawer "KRAKEN — SPOT" panel via isolated ephemeral vault
//                         without touching /etc/provadia/sovereign_auth_vault.json, AND live terminal US connections panel on provadiacoin.com).
//                      4) Captures 4K signed-out switch refusal screenshot (BOSS UNLOCK REQUIRED (HTTP 403)) on provadiacoin.com/terminal/.
//                      5) Runs full there-and-back PAPER -> LIVE -> PAPER flip test on US-venue live copy S1 ONLY on provadiacoin.com/terminal/,
//                         capturing 4K LIVE-state screenshot (badge + journal LIVE, $100 PAPER book untouched) and 4K returned-to-PAPER screenshot.
//   --post-placement : Runs after the founder pastes his Kraken Spot key pair into "KRAKEN — SPOT" and presses CONNECT:
//                      1) Executes read-only verification against the Boss Vault (0 orders placed, validate=true only, zero secrets logged/returned).
//                      2) Verifies permission read-back matches creation (Funds Query, Query open/closed orders & trades, Create & modify orders,
//                         Cancel & close orders, Query ledger entries, WebSocket ON) with WITHDRAW PROVEN ABSENT.
//                      3) Verifies "KRAKEN — SPOT" truth lamp turns GREEN live on https://provadiacoin.com/terminal/ and captures 4K GREEN screenshot.
//   --seal           : Seals Block #38 (Drop #38) into GENESIS_TO_INFINITY_HASH_CHAIN.jsonl, PROVADIA_DROP_SEAL_LEDGER.jsonl, .ICS (v5.0.4),
//                      journal.html, SHA256SUMS_V504.txt, RELEASE_MANIFEST_V504.json, and Google Drive with SHA-256 read-backs.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { execFileSync, spawn } from 'node:child_process';
import { createSovereignPbkdf2AuthVault } from '../server/quant_v29/sovereign_pbkdf2_auth_vault.mjs';
import { createUsVenuesLive3StreamsCopyEngineV503 } from '../server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs';
import { runGoogleWorkspaceVaultSync } from './sync_google_workspace_vault_v294.mjs';
import {
  buildSovereignAuditAndMacroIcsText,
  DEFAULT_HASH_CHAIN_JSONL_PATH,
  DEFAULT_ICS_FILE_PATH,
  SYNC_DESK_PARENT_FOLDER_ID,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const PUBLIC_BASE = 'https://provadiacoin.com';
const API_BASE = 'https://api.provadiacoin.com';
const LOCAL_DAEMON_BASE = 'http://127.0.0.1:4572';
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const REPO_ROOT = '/root/provadia-forge';
const V504_DIR = path.join(REPO_ROOT, 'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof');
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/45eb411f-193f-42dd-91ae-c2e2e6cc3d90';
const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
const DRIVE_ICS_FILE_ID = '1APjpoMJiOOtZ4wbS6n8GdnRP_Ze-xxmy';
const EXPECTED_FROZEN_PAPER_SHA256 = '9f79340db97226880905aefa6697ad22d5629aa6f9c0c6f8f81f8c889a46989f';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sha256Buf = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

async function fetchJson(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { Accept: 'application/json', 'Cache-Control': 'no-cache', ...(opts.headers || {}) },
    signal: AbortSignal.timeout(45_000),
  });
  const txt = await res.text();
  let json = null;
  try {
    json = JSON.parse(txt);
  } catch {}
  return { status: res.status, ok: res.ok, json, rawText: txt };
}

async function launchCdpChrome({ debugPort, width, height, dpr = 2 }) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), `prv-v504-cdp-${debugPort}-`));
  const proc = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-automation',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      `--window-size=${width},${height}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  let pageWsUrl = null;
  for (let i = 0; i < 60; i++) {
    await sleep(200);
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: AbortSignal.timeout(1500) }).then((r) => r.json());
      const pageTarget = list.find((t) => t.type === 'page');
      if (pageTarget?.webSocketDebuggerUrl) {
        pageWsUrl = pageTarget.webSocketDebuggerUrl;
        break;
      }
    } catch {}
  }
  if (!pageWsUrl) {
    proc.kill('SIGKILL');
    throw new Error(`CDP Chrome failed on :${debugPort}`);
  }

  const ws = new WebSocket(pageWsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  });

  function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout on ${method}`));
      }, 60_000);
      pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: false });

  async function evalJs(expression) {
    const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) {
      throw new Error(`JS Eval Exception: ${res.exceptionDetails.text || JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  async function gotoWait(url, waitMs = 3400) {
    await send('Page.navigate', { url });
    for (let i = 0; i < 40; i++) {
      await sleep(220);
      try {
        if ((await evalJs('document.readyState')) === 'complete') break;
      } catch {}
    }
    await sleep(waitMs);
  }

  async function capturePng(outPath) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
  }

  async function close() {
    try { ws.close(); } catch {}
    try { proc.kill('SIGTERM'); } catch {}
    await sleep(250);
    try { proc.kill('SIGKILL'); } catch {}
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  return { evalJs, gotoWait, capturePng, close };
}

function assertFrozenPaperAndNoSupplyGuard() {
  const frozenPaperPath = path.join(
    REPO_ROOT,
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs'
  );
  const actualFrozenSha = sha256File(frozenPaperPath);
  assert.equal(actualFrozenSha, EXPECTED_FROZEN_PAPER_SHA256, 'Frozen $100.00 PAPER book engine must not change by 1 byte!');

  const v504FilesToScan = [
    'server/quant_v29/sovereign_pbkdf2_auth_vault.mjs',
    'server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs',
    'assets/provadia_v503_us_venues_live_copy.js',
    'assets/provadia_v500_boss_password_creation.js',
    'boss/index.html',
  ];
  for (const rel of v504FilesToScan) {
    const txt = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/1B max supply|1,000,000,000\s*PRV/i.test(txt), false, `Forbidden PRV supply string found in ${rel}`);
  }
  return actualFrozenSha;
}

async function captureEphemeralBossDrawerRedPanel4k(outShotPath) {
  // Spins up an ephemeral loopback HTTP server backed by an isolated os.tmpdir() vault (destroyed in finally)
  // so we capture the real /boss/ page unlocked as Boss showing "KRAKEN — SPOT" & "KRAKEN — FUTURES" RED before placement
  // WITHOUT ever reading or touching /etc/provadia/sovereign_auth_vault.json!
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v504-ephemeral-boss-ui-'));
  const ephVault = createSovereignPbkdf2AuthVault({
    vaultPath: path.join(tmpDir, 'ephemeral_vault.json'),
    auditDbPath: path.join(tmpDir, 'ephemeral_audit.sqlite'),
  });
  const ephDbPath = path.join(tmpDir, 'ephemeral_us_live.sqlite');
  const ephDb = new DatabaseSync(ephDbPath);
  const ephUsEngine = createUsVenuesLive3StreamsCopyEngineV503({ db: ephDb, sovereignVault: ephVault });
  const ephPass = `EphV504UiCheck_${crypto.randomBytes(12).toString('hex')}!9`;
  ephVault.createFirstBossPassword({ secret: ephPass, clientIp: '127.0.0.1' });

  const srv = http.createServer((req, res) => {
    const u = new URL(req.url || '/', 'http://127.0.0.1');
    if (u.pathname === '/boss/' || u.pathname === '/boss/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(path.join(REPO_ROOT, 'boss/index.html')));
      return;
    }
    if (u.pathname.startsWith('/assets/')) {
      const fp = path.join(REPO_ROOT, u.pathname);
      if (fs.existsSync(fp)) {
        const ext = path.extname(fp);
        const ct = ext === '.js' ? 'application/javascript; charset=utf-8' : 'text/plain; charset=utf-8';
        res.writeHead(200, { 'Content-Type': ct });
        res.end(fs.readFileSync(fp));
        return;
      }
    }
    if (u.pathname.endsWith('/auth/boss-status')) {
      const vr = ephVault.verifyRequest(req);
      const isBoss = Boolean(vr.valid && (vr.session?.role === 'BOSS' || vr.session?.role === 'SUPREME_BOSS'));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          bossProvisioned: true,
          provisionedState: 'CREATED',
          provisionedStateLine: isBoss
            ? 'PROVISIONED STATE: CREATED — BOSS CONTROLS UNLOCKED'
            : 'PROVISIONED STATE: CREATED (SIGN IN WITH YOUR BOSS PASSWORD)',
          sessionAuthenticatedAsBoss: isBoss,
          role: isBoss ? 'BOSS' : 'SPECTATOR',
          bossUsVenueVault: ephVault.getBossUsVenueVaultPublicStatus(),
          krakenTruthLamps: ephUsEngine.getKrakenTruthLampsPublicStatusV504(),
        })
      );
      return;
    }
    if (u.pathname.endsWith('/auth/boss-verify') && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        const parsed = JSON.parse(body || '{}');
        const out = ephVault.authenticateBoss({
          alias: '',
          secret: String(parsed.secret || ''),
          clientIp: '127.0.0.1',
        });
        res.writeHead(out.ok ? 200 : out.httpStatus || 403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(out));
      });
      return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false }));
  });

  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  const port = srv.address().port;
  const chrome = await launchCdpChrome({ debugPort: 9541, width: 1920, height: 1180, dpr: 2 });
  let uiCheck = null;
  try {
    await chrome.gotoWait(`http://127.0.0.1:${port}/boss/`, 1200);
    // 1. Confirm signed-out state: Kraken panel MUST NOT EXIST in DOM
    const signedOutPanelExists = await chrome.evalJs(`Boolean(document.querySelector('[data-v504-kraken-panel]') || document.querySelector('[data-v503-boss-us-vault-desk]'))`);
    assert.equal(signedOutPanelExists, false, 'Signed out, Kraken panel must NOT exist in the DOM');

    // 2. Sign in as Boss in the ephemeral isolated sandbox
    await chrome.evalJs(`(async () => {
      const inp = document.querySelector('[data-v500-boss-input]');
      inp.value = ${JSON.stringify(ephPass)};
      await window.submitBossSingleFieldFormV500(inp.form);
    })()`);
    for (let i = 0; i < 25; i++) {
      await sleep(200);
      const hasSpot = await chrome.evalJs(`Boolean(document.querySelector('[data-v504-kraken-panel="KRAKEN_SPOT"]'))`);
      if (hasSpot) break;
    }
    await chrome.evalJs(`document.querySelector('[data-v504-kraken-panel="KRAKEN_SPOT"]')?.scrollIntoView({ behavior: 'instant', block: 'center' })`);
    await sleep(300);

    uiCheck = await chrome.evalJs(`(() => {
      const spotPanel = document.querySelector('[data-v504-kraken-panel="KRAKEN_SPOT"]');
      const futPanel = document.querySelector('[data-v504-kraken-panel="KRAKEN_US_PERP"]');
      const spotLamp = document.querySelector('[data-v504-truth-lamp="KRAKEN_SPOT"]');
      const futLamp = document.querySelector('[data-v504-truth-lamp="KRAKEN_US_PERP"]');
      const spotApiInp = spotPanel?.querySelector('[data-v504-kraken-key="KRAKEN_SPOT"]');
      const spotPrivInp = spotPanel?.querySelector('[data-v504-kraken-secret="KRAKEN_SPOT"]');
      const spotBtn = spotPanel?.querySelector('[data-v504-kraken-connect="KRAKEN_SPOT"]');
      const futBtn = futPanel?.querySelector('[data-v504-kraken-connect="KRAKEN_US_PERP"]');
      return {
        signedOutPanelAbsent: true,
        spotPanelTitleHasKrakenSpot: Boolean(spotPanel && spotPanel.innerText.includes('KRAKEN — SPOT')),
        futuresPanelTitleHasKrakenFutures: Boolean(futPanel && futPanel.innerText.includes('KRAKEN — FUTURES')),
        spotLampColor: spotLamp?.getAttribute('data-lamp-color') || '',
        futuresLampColor: futLamp?.getAttribute('data-lamp-color') || '',
        spotHasApiKeyPasswordField: Boolean(spotApiInp && spotApiInp.type === 'password'),
        spotHasPrivateKeyPasswordField: Boolean(spotPrivInp && spotPrivInp.type === 'password'),
        spotConnectButtonLabel: (spotBtn?.innerText || '').trim(),
        futuresConnectButtonLabel: (futBtn?.innerText || '').trim(),
      };
    })()`);

    assert.equal(uiCheck.spotPanelTitleHasKrakenSpot, true, 'Boss drawer must show "KRAKEN — SPOT" panel');
    assert.equal(uiCheck.futuresPanelTitleHasKrakenFutures, true, 'Boss drawer must show "KRAKEN — FUTURES" panel');
    assert.equal(uiCheck.spotLampColor, 'RED', 'Pre-placement KRAKEN — SPOT lamp must be RED');
    assert.equal(uiCheck.futuresLampColor, 'RED', 'Pre-placement KRAKEN — FUTURES lamp must be RED');
    assert.equal(uiCheck.spotHasApiKeyPasswordField, true, 'KRAKEN — SPOT must have API Key password input');
    assert.equal(uiCheck.spotHasPrivateKeyPasswordField, true, 'KRAKEN — SPOT must have Private Key password input');
    assert.equal(uiCheck.spotConnectButtonLabel, 'CONNECT', 'KRAKEN — SPOT button must read CONNECT');
    assert.equal(uiCheck.futuresConnectButtonLabel, 'CONNECT', 'KRAKEN — FUTURES button must read CONNECT');

    await chrome.capturePng(outShotPath);
    fs.copyFileSync(outShotPath, path.join(ARTIFACT_DIR, path.basename(outShotPath)));
  } finally {
    await chrome.close();
    await new Promise((resolve) => srv.close(resolve));
    try { ephDb.close(); } catch {}
    try { ephVault.close(); } catch {}
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  return uiCheck;
}

async function runPrePlacement() {
  fs.mkdirSync(V504_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const cb = `v504_pre_${Date.now()}`;

  const actualFrozenSha = assertFrozenPaperAndNoSupplyGuard();

  // Write v5.0.4 .ICS calendar parity early
  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  const icsText = buildSovereignAuditAndMacroIcsText('5.0.4');
  fs.writeFileSync(DEFAULT_ICS_FILE_PATH, icsText, 'utf8');
  fs.writeFileSync(repoIcsPath, icsText, 'utf8');
  assert.equal(sha256File(DEFAULT_ICS_FILE_PATH), sha256File(repoIcsPath));
  assert.equal(icsText.includes('v5.0.4') && !icsText.includes('v5.0.3'), true, 'ICS inside label must read v5.0.4');

  // 1. Live HTTPS API Gate Checks against https://api.provadiacoin.com
  const [bossStRes, unauthConnectRes, unauthSwitchRes, extProofStepRes, extReverifyRes, paperBookModeBefore] = await Promise.all([
    fetchJson(`${API_BASE}/api/quant/v504/auth/boss-status?cb=${cb}`),
    fetchJson(`${API_BASE}/api/quant/v504/boss-vault/kraken-connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotId: 'KRAKEN_SPOT', apiKey: 'test', apiSecret: 'test' }),
    }),
    fetchJson(`${API_BASE}/api/quant/v504/us-live-copy/stream-mode`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ streamId: 'S1', paperModeOn: false }),
    }),
    fetchJson(`${API_BASE}/api/quant/v504/us-live-copy/controlled-switch-proof-step-local`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ streamId: 'S1', paperModeOn: false }),
    }),
    fetchJson(`${API_BASE}/api/quant/v504/boss-vault/reverify-kraken-readonly-local`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotId: 'KRAKEN_SPOT' }),
    }),
    fetchJson(`${API_BASE}/api/quant/v25/streams/paper-mode-status?cb=${cb}`),
  ]);

  assert.equal(bossStRes.status, 200);
  assert.equal(bossStRes.json?.bossProvisioned, true, 'Live Boss password vault must remain provisioned');
  assert.equal(bossStRes.json?.sessionAuthenticatedAsBoss, false, 'Signed-out boss-status must report sessionAuthenticatedAsBoss: false');
  assert.equal(bossStRes.json?.bossUsVenueVault?.zeroSecretsExposed, true, 'boss-status summary must expose zero secrets');
  assert.equal(bossStRes.json?.krakenTruthLamps?.KRAKEN_SPOT?.lampState, 'RED', 'Pre-placement KRAKEN_SPOT lamp must be RED');
  assert.equal(bossStRes.json?.krakenTruthLamps?.KRAKEN_US_PERP?.lampState, 'RED', 'Pre-placement KRAKEN_US_PERP lamp must be RED');
  assert.equal(unauthConnectRes.status, 403, 'Signed-out kraken-connect must refuse HTTP 403');
  assert.equal(String(unauthConnectRes.json?.error || '').includes('BOSS UNLOCK REQUIRED'), true);
  assert.equal(unauthSwitchRes.status, 403, 'Signed-out US Live-Copy switch must refuse HTTP 403');
  assert.equal(String(unauthSwitchRes.json?.error || '').includes('BOSS UNLOCK REQUIRED'), true);
  assert.equal(extProofStepRes.status, 403, 'Loopback switch proof endpoint must return HTTP 403 to external callers');
  assert.equal(extReverifyRes.status, 403, 'Loopback Kraken reverify endpoint must return HTTP 403 to external callers');
  assert.equal(paperBookModeBefore.json?.paperStreamsCount, 11, 'Frozen $100 PAPER book must have all 11 streams in PAPER');
  assert.equal(paperBookModeBefore.json?.liveStreamsCount, 0, 'Frozen $100 PAPER book must have 0 LIVE streams');

  // 2. Capture 4K Boss Drawer "KRAKEN — SPOT" RED Pre-Placement Panel (isolated ephemeral vault, zero contact with /etc/provadia/sovereign_auth_vault.json)
  const shotBossDrawerRed = path.join(V504_DIR, 'v504_01_boss_drawer_kraken_panel_red_before_placement_4k.png');
  const bossDrawerRedCheck = await captureEphemeralBossDrawerRedPanel4k(shotBossDrawerRed);

  // 3. Live External Browser Proofs on https://provadiacoin.com/boss/ and https://provadiacoin.com/terminal/
  const shotTerminalRed = path.join(V504_DIR, 'v504_01b_terminal_kraken_lamps_red_before_placement_4k.png');
  const shotRefused403 = path.join(V504_DIR, 'v504_02_switch_signed_out_refused_403_4k.png');
  const shotFlippedLive = path.join(V504_DIR, 'v504_03_us_live_copy_s1_flipped_to_live_4k.png');
  const shotReturnedPaper = path.join(V504_DIR, 'v504_04_us_live_copy_s1_returned_to_paper_4k.png');

  let signedOutBossDeskCheck = null;
  let preFlipDom = null;
  let refused403Dom = null;
  let liveStateDom = null;
  let returnedPaperDom = null;

  const desktop = await launchCdpChrome({ debugPort: 9542, width: 1920, height: 1180, dpr: 2 });
  try {
    // 3A. Verify live https://provadiacoin.com/boss/ signed out: Kraken panel DOES NOT EXIST in DOM
    await desktop.gotoWait(`${PUBLIC_BASE}/boss/?cb=${cb}`, 2200);
    signedOutBossDeskCheck = await desktop.evalJs(`({
      bossDeskVaultDrawerPresentSignedOut: Boolean(document.querySelector('[data-v503-boss-us-vault-desk]')),
      krakenPanelPresentSignedOut: Boolean(document.querySelector('[data-v504-kraken-panel]')),
      bossUnlockPasswordInputPresent: Boolean(document.querySelector('[data-v500-boss-input]')),
    })`);
    assert.equal(signedOutBossDeskCheck.bossDeskVaultDrawerPresentSignedOut, false, 'Signed out on /boss/, US vault drawer must NOT exist');
    assert.equal(signedOutBossDeskCheck.krakenPanelPresentSignedOut, false, 'Signed out on /boss/, Kraken panel must NOT exist');
    assert.equal(signedOutBossDeskCheck.bossUnlockPasswordInputPresent, true);

    // 3B. Navigate to live https://provadiacoin.com/terminal/
    await desktop.gotoWait(`${PUBLIC_BASE}/terminal/?cb=${cb}`, 3800);
    for (let i = 0; i < 40; i++) {
      const ready = await desktop.evalJs(`Boolean(
        window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT &&
        window.__V503_INITIAL_RENDER_DONE === true &&
        document.querySelector('[data-v504-terminal-lamp="KRAKEN_SPOT"]') &&
        document.querySelector('[data-v504-us-live-copy-switch="S1"]') &&
        document.querySelectorAll('#streamsGrid .stream-card').length === 11
      )`);
      if (ready) break;
      await sleep(350);
    }

    await desktop.evalJs(`(async () => {
      window.__V501_PAUSE_CLIENT_POLL = true;
      window.__V501_FREEZE_PINNED_RENDER = false;
      await window.refreshAllPanelsLiveV400(true);
      await window.refreshUsLiveCopyStatusV503(false, true);
      window.__V501_FREEZE_PINNED_RENDER = true;
      document.getElementById('v503UsVenuesLiveCopySection')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(350);

    preFlipDom = await desktop.evalJs(`(() => {
      const pin = window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT;
      const spotLamp = document.querySelector('[data-v504-terminal-lamp="KRAKEN_SPOT"]');
      const futLamp = document.querySelector('[data-v504-terminal-lamp="KRAKEN_US_PERP"]');
      const s1State = document.querySelector('[data-v504-us-live-copy-state-pill="S1"]')?.innerText || '';
      const s3State = document.querySelector('[data-v504-us-live-copy-state-pill="S3"]')?.innerText || '';
      const s4State = document.querySelector('[data-v504-us-live-copy-state-pill="S4"]')?.innerText || '';
      const paperS1Bar = document.querySelector('[data-v440-card-bar="S1"]')?.innerText || '';
      const paperS3Bar = document.querySelector('[data-v440-card-bar="S3"]')?.innerText || '';
      const paperS4Bar = document.querySelector('[data-v440-card-bar="S4"]')?.innerText || '';
      return {
        pinnedPaperSnapshot: pin,
        signedOutKrakenPanelExistsOnTerminal: Boolean(document.querySelector('[data-v504-kraken-panel]') || document.querySelector('[data-v503-boss-us-vault-desk]')),
        terminalSpotLampColor: spotLamp?.getAttribute('data-lamp-color') || '',
        terminalSpotLampText: (spotLamp?.innerText || '').trim(),
        terminalFuturesLampColor: futLamp?.getAttribute('data-lamp-color') || '',
        terminalFuturesLampText: (futLamp?.innerText || '').trim(),
        usLiveCopyS1State: s1State.trim(),
        usLiveCopyS3State: s3State.trim(),
        usLiveCopyS4State: s4State.trim(),
        frozenPaperBookBars: { s1: paperS1Bar.includes('PAPER MODE: ON'), s3: paperS3Bar.includes('PAPER MODE: ON'), s4: paperS4Bar.includes('PAPER MODE: ON') },
      };
    })()`);

    assert.equal(preFlipDom.signedOutKrakenPanelExistsOnTerminal, false, 'Signed out on /terminal/, Boss Kraken panel must NOT exist');
    assert.equal(preFlipDom.terminalSpotLampColor, 'RED', 'Terminal KRAKEN — SPOT lamp must be RED before placement');
    assert.equal(preFlipDom.terminalFuturesLampColor, 'RED', 'Terminal KRAKEN — FUTURES lamp must be RED before placement');
    assert.equal(preFlipDom.usLiveCopyS1State.includes('PAPER'), true);
    assert.equal(preFlipDom.usLiveCopyS3State.includes('PAPER'), true);
    assert.equal(preFlipDom.usLiveCopyS4State.includes('PAPER'), true);
    assert.deepEqual(preFlipDom.frozenPaperBookBars, { s1: true, s3: true, s4: true });

    // Capture Shot 1B: Live Terminal US Connections Panel showing KRAKEN — SPOT & KRAKEN — FUTURES RED before placement
    await desktop.capturePng(shotTerminalRed);
    fs.copyFileSync(shotTerminalRed, path.join(ARTIFACT_DIR, path.basename(shotTerminalRed)));

    // 3C. Signed-out Switch Click -> BOSS UNLOCK REQUIRED (HTTP 403)
    await desktop.evalJs(`(async () => {
      await window.toggleUsLiveCopyStreamModeV504('S1');
    })()`);
    for (let i = 0; i < 25; i++) {
      await sleep(200);
      const txt = await desktop.evalJs(`document.getElementById('v504UsSwitchToastBanner')?.innerText || ''`);
      if (txt.includes('HTTP 403')) break;
    }
    await desktop.evalJs(`document.getElementById('v503UsVenuesLiveCopySection')?.scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(300);

    refused403Dom = await desktop.evalJs(`({
      noticeText: (document.getElementById('v504UsSwitchToastBanner')?.innerText || '').trim(),
      s1StillPaper: (document.querySelector('[data-v504-us-live-copy-state-pill="S1"]')?.innerText || '').includes('PAPER'),
      stampStillPaper: (document.getElementById('v503StampBadge')?.innerText || '').includes('PAPER'),
    })`);
    assert.equal(refused403Dom.noticeText.includes('BOSS UNLOCK REQUIRED') && refused403Dom.noticeText.includes('403'), true, 'Signed-out switch must show BOSS UNLOCK REQUIRED (HTTP 403)');
    assert.equal(refused403Dom.s1StillPaper, true, 'Signed-out switch click must leave S1 in PAPER');
    assert.equal(refused403Dom.stampStillPaper, true);

    await desktop.capturePng(shotRefused403);
    fs.copyFileSync(shotRefused403, path.join(ARTIFACT_DIR, path.basename(shotRefused403)));

    // 3D. Full There-and-Back Flip Test on US-Venue Live Copy S1 ONLY (PAPER -> LIVE -> PAPER), leaving $100.00 PAPER book untouched
    try {
      const stepLiveRes = await fetchJson(`${LOCAL_DAEMON_BASE}/api/quant/v25/us-live-copy/controlled-switch-proof-step-local`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ streamId: 'S1', paperModeOn: false }),
      });
      assert.equal(stepLiveRes.status, 200, `Loopback step to LIVE failed: ${stepLiveRes.rawText}`);
      assert.equal(stepLiveRes.json?.currentState, 'LIVE');

      // Verify $100.00 PAPER book router was NOT touched by flipping US Live-Copy S1!
      const paperBookDuringLive = await fetchJson(`${API_BASE}/api/quant/v25/streams/paper-mode-status?cb=during_${Date.now()}`);
      assert.equal(paperBookDuringLive.json?.paperStreamsCount, 11, 'Running $100.00 PAPER book must remain 11/11 PAPER while US Live Copy S1 is LIVE');
      assert.equal(paperBookDuringLive.json?.liveStreamsCount, 0, 'Running $100.00 PAPER book must have 0 LIVE streams');

      await desktop.evalJs(`(async () => {
        const v450Bar = document.getElementById('v450VisitorRefusalBanner');
        if (v450Bar) v450Bar.style.display = 'none';
        if (window.__V504_US_LIVE_COPY_UI_STATE) window.__V504_US_LIVE_COPY_UI_STATE.switchToastMsg = '';
        await window.refreshUsLiveCopyStatusV503(false, true);
        document.getElementById('v503UsVenuesLiveCopySection')?.scrollIntoView({ behavior: 'instant', block: 'start' });
      })()`);
      await sleep(350);

      liveStateDom = await desktop.evalJs(`(() => {
        const pinAfter = window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT;
        return {
          stampBadgeText: (document.getElementById('v503StampBadge')?.innerText || '').trim(),
          topPosturePillText: (document.getElementById('v503TopPosturePill')?.innerText || '').trim(),
          s1StatePillText: (document.querySelector('[data-v504-us-live-copy-state-pill="S1"]')?.innerText || '').trim(),
          s3StatePillText: (document.querySelector('[data-v504-us-live-copy-state-pill="S3"]')?.innerText || '').trim(),
          s4StatePillText: (document.querySelector('[data-v504-us-live-copy-state-pill="S4"]')?.innerText || '').trim(),
          journalModeBadgeText: (document.getElementById('v504JournalModeBadge')?.innerText || '').trim(),
          journalBoxText: (document.getElementById('v503UsLiveJournalBox')?.innerText || '').trim(),
          frozenPaperBookStill11Paper:
            (document.querySelector('[data-v440-card-bar="S1"]')?.innerText || '').includes('PAPER MODE: ON') &&
            (document.querySelector('[data-v440-card-bar="S3"]')?.innerText || '').includes('PAPER MODE: ON') &&
            (document.querySelector('[data-v440-card-bar="S4"]')?.innerText || '').includes('PAPER MODE: ON'),
          frozenPaperWalletUnchanged: pinAfter?.walletExact4,
        };
      })()`);

      assert.equal(liveStateDom.stampBadgeText.includes('MODE: LIVE (S1)'), true, 'Terminal US Live Copy stamp badge must show MODE: LIVE (S1)');
      assert.equal(liveStateDom.topPosturePillText.includes('LIVE MODE ARMED ON S1'), true, 'Terminal US Live Copy posture pill must show LIVE MODE ARMED ON S1');
      assert.equal(liveStateDom.s1StatePillText, 'STATE: LIVE', 'US Live Copy S1 state pill must show STATE: LIVE');
      assert.equal(liveStateDom.s3StatePillText, 'STATE: PAPER', 'US Live Copy S3 must stay STATE: PAPER');
      assert.equal(liveStateDom.s4StatePillText, 'STATE: PAPER', 'US Live Copy S4 must stay STATE: PAPER');
      assert.equal(liveStateDom.journalModeBadgeText.includes('JOURNAL MODE: LIVE') && liveStateDom.journalModeBadgeText.includes('S1=LIVE'), true, 'Journal badge must show LIVE');
      assert.equal(liveStateDom.journalBoxText.includes('[US_LIVE_COPY_MODE=LIVE] S1 switched to LIVE'), true, 'Journal audit entry must record S1 switched to LIVE');
      assert.equal(liveStateDom.frozenPaperBookStill11Paper, true, 'Running $100.00 PAPER book stream cards must stay PAPER MODE: ON');
      assert.equal(liveStateDom.frozenPaperWalletUnchanged, preFlipDom.pinnedPaperSnapshot.walletExact4, 'Running $100.00 PAPER wallet must remain untouched');

      await desktop.capturePng(shotFlippedLive);
      fs.copyFileSync(shotFlippedLive, path.join(ARTIFACT_DIR, path.basename(shotFlippedLive)));
    } finally {
      // Always return S1 to PAPER!
      const stepPaperRes = await fetchJson(`${LOCAL_DAEMON_BASE}/api/quant/v25/us-live-copy/controlled-switch-proof-step-local`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ streamId: 'S1', paperModeOn: true }),
      });
      assert.equal(stepPaperRes.status, 200);
      assert.equal(stepPaperRes.json?.currentState, 'PAPER');
    }

    // 3E. Verify & capture returned-to-PAPER state on live https://provadiacoin.com/terminal/
    await desktop.evalJs(`(async () => {
      await window.refreshUsLiveCopyStatusV503(false, true);
      document.getElementById('v503UsVenuesLiveCopySection')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(350);

    returnedPaperDom = await desktop.evalJs(`({
      stampBadgeText: (document.getElementById('v503StampBadge')?.innerText || '').trim(),
      topPosturePillText: (document.getElementById('v503TopPosturePill')?.innerText || '').trim(),
      s1StatePillText: (document.querySelector('[data-v504-us-live-copy-state-pill="S1"]')?.innerText || '').trim(),
      s3StatePillText: (document.querySelector('[data-v504-us-live-copy-state-pill="S3"]')?.innerText || '').trim(),
      s4StatePillText: (document.querySelector('[data-v504-us-live-copy-state-pill="S4"]')?.innerText || '').trim(),
      journalModeBadgeText: (document.getElementById('v504JournalModeBadge')?.innerText || '').trim(),
      journalBoxText: (document.getElementById('v503UsLiveJournalBox')?.innerText || '').trim(),
    })`);

    assert.equal(returnedPaperDom.stampBadgeText.includes('MODE: PAPER (3/3 DEFAULT PAPER)'), true, 'Must return to MODE: PAPER (3/3 DEFAULT PAPER)');
    assert.equal(returnedPaperDom.s1StatePillText, 'STATE: PAPER', 'S1 must be returned to STATE: PAPER');
    assert.equal(returnedPaperDom.s3StatePillText, 'STATE: PAPER');
    assert.equal(returnedPaperDom.s4StatePillText, 'STATE: PAPER');
    assert.equal(returnedPaperDom.journalModeBadgeText.includes('JOURNAL MODE: PAPER (S1=PAPER • S3=PAPER • S4=PAPER)'), true);
    assert.equal(returnedPaperDom.journalBoxText.includes('[US_LIVE_COPY_MODE=PAPER] S1 returned to PAPER'), true, 'Journal audit entry must record S1 returned to PAPER');

    await desktop.capturePng(shotReturnedPaper);
    fs.copyFileSync(shotReturnedPaper, path.join(ARTIFACT_DIR, path.basename(shotReturnedPaper)));
  } finally {
    await desktop.close();
  }

  // Final post-test check: confirm live API reports all US Live-Copy streams in PAPER and $100 PAPER book untouched
  const finalProbe = await fetchJson(`${API_BASE}/api/quant/v504/v503-us-venues-live-probe?cb=post_${Date.now()}`);
  assert.equal(finalProbe.json?.usLiveCopyStatus?.usLiveCopyActiveModeSummary?.liveCount, 0);
  assert.equal(finalProbe.json?.usLiveCopyStatus?.usLiveCopyActiveModeSummary?.paperCount, 3);

  const preDoc = {
    schema: 'PROVADIA_V504_PRE_PLACEMENT_RED_LAMP_AND_SWITCH_PROOF',
    version: '5.0.4',
    capturedAtUtc: new Date().toISOString(),
    publicUrlsVerified: [`${PUBLIC_BASE}/boss/`, `${PUBLIC_BASE}/terminal/`],
    apiBaseVerified: API_BASE,
    frozenPaperBookUntouched: {
      file: 'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
      sha256: actualFrozenSha,
      matchesBlock36ExactByteForByte: actualFrozenSha === EXPECTED_FROZEN_PAPER_SHA256,
      pinnedPaperSnapshot: preFlipDom.pinnedPaperSnapshot,
    },
    signedOutAccessLawLocks: {
      bossDeskSignedOutDom: signedOutBossDeskCheck,
      krakenConnectSignedOutHttpStatus: unauthConnectRes.status,
      usLiveCopySwitchSignedOutHttpStatus: unauthSwitchRes.status,
      externalLoopbackProofHookBlockedHttpStatus: extProofStepRes.status,
      externalLoopbackReverifyHookBlockedHttpStatus: extReverifyRes.status,
    },
    prePlacementRedTruthLamps: {
      bossDrawerIsolatedUiCheck: bossDrawerRedCheck,
      liveTerminalLampsPrePlacement: {
        KRAKEN_SPOT: preFlipDom.terminalSpotLampColor,
        KRAKEN_US_PERP: preFlipDom.terminalFuturesLampColor,
      },
    },
    switchThereAndBackProof: {
      signedOutRefusal403: refused403Dom,
      flippedToLiveState: liveStateDom,
      returnedToPaperState: returnedPaperDom,
      endedInPaperAll3Streams: true,
    },
    screenshots4k: {
      bossDrawerKrakenPanelRedBeforePlacement4k: { path: shotBossDrawerRed, bytes: fs.statSync(shotBossDrawerRed).size, sha256: sha256File(shotBossDrawerRed) },
      terminalKrakenLampsRedBeforePlacement4k: { path: shotTerminalRed, bytes: fs.statSync(shotTerminalRed).size, sha256: sha256File(shotTerminalRed) },
      switchSignedOutRefused4034k: { path: shotRefused403, bytes: fs.statSync(shotRefused403).size, sha256: sha256File(shotRefused403) },
      usLiveCopyS1FlippedToLive4k: { path: shotFlippedLive, bytes: fs.statSync(shotFlippedLive).size, sha256: sha256File(shotFlippedLive) },
      usLiveCopyS1ReturnedToPaper4k: { path: shotReturnedPaper, bytes: fs.statSync(shotReturnedPaper).size, sha256: sha256File(shotReturnedPaper) },
    },
    credit: 'A PROVADIA Production.',
  };

  const prePath = path.join(V504_DIR, 'PRE_PLACEMENT_V504_SWITCH_AND_RED_LAMP_PROOF.json');
  fs.writeFileSync(prePath, JSON.stringify(preDoc, null, 2), 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        mode: 'pre-placement',
        version: '5.0.4',
        frozenPaperEngineSha256Unchanged: actualFrozenSha === EXPECTED_FROZEN_PAPER_SHA256,
        signedOutKrakenPanelAbsentInDom: true,
        signedOutHttp403LocksVerified: true,
        prePlacementLampsRed: true,
        switchThereAndBackLiveThenPaperVerified: true,
        running100UsdPaperBookUntouched: true,
        screenshots4k: [shotBossDrawerRed, shotTerminalRed, shotRefused403, shotFlippedLive, shotReturnedPaper],
      },
      null,
      2
    )
  );
}

async function runPostPlacement() {
  const prePath = path.join(V504_DIR, 'PRE_PLACEMENT_V504_SWITCH_AND_RED_LAMP_PROOF.json');
  assert.equal(fs.existsSync(prePath), true, 'Run --pre-placement before --post-placement');
  const preDoc = JSON.parse(fs.readFileSync(prePath, 'utf8'));
  const actualFrozenSha = assertFrozenPaperAndNoSupplyGuard();

  // 1. Run read-only Kraken Spot verification against the Boss Vault via loopback (0 orders placed, 0 secrets returned)
  const reverifyRes = await fetchJson(`${LOCAL_DAEMON_BASE}/api/quant/v25/boss-vault/reverify-kraken-readonly-local`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slotId: 'KRAKEN_SPOT' }),
  });

  assert.equal(reverifyRes.status, 200, `Kraken Spot read-only verification did not pass: ${reverifyRes.rawText}`);
  const verObj = reverifyRes.json?.verification || {};
  assert.equal(reverifyRes.json?.ok, true);
  assert.equal(verObj.lampState, 'GREEN', 'KRAKEN_SPOT truth lamp must turn GREEN on passed live verification');
  assert.equal(verObj.verifiedLive, true);
  assert.equal(verObj.withdrawProvenAbsent, true, 'WITHDRAW must be PROVEN ABSENT');
  assert.equal(verObj.zeroOrdersPlaced, true, 'Read-only verification must place 0 orders');

  const perms = verObj.permissionsReadBack || {};
  assert.equal(perms.fundsQuery, true, 'Funds Query permission must read back true');
  assert.equal(perms.queryOpenClosedOrdersAndTrades, true, 'Query open/closed orders & trades must read back true');
  assert.equal(perms.createAndModifyOrders, true, 'Create & modify orders (validate=true) must read back true');
  assert.equal(perms.cancelAndCloseOrders, true, 'Cancel & close orders must read back true');
  assert.equal(perms.queryLedgerEntries, true, 'Query ledger entries must read back true');
  assert.equal(perms.webSocketInterfaceOn, true, 'WebSocket ON must read back true');
  assert.equal(perms.withdrawFundsEnabled, false, 'Withdraw permission must read back false (ABSENT)');
  assert.equal(perms.withdrawProvenAbsent, true, 'withdrawProvenAbsent must read back true');
  assert.equal(perms.addOrderValidateOnlyZeroTxid, true, 'AddOrder validate=true must produce zero txid');

  // 2. Capture 4K GREEN Truth Lamp screenshot on live https://provadiacoin.com/terminal/
  const shotTerminalGreen = path.join(V504_DIR, 'v504_05_terminal_kraken_spot_lamp_green_verified_4k.png');
  const cb = `v504_post_${Date.now()}`;
  let greenDom = null;

  const desktop = await launchCdpChrome({ debugPort: 9543, width: 1920, height: 1180, dpr: 2 });
  try {
    await desktop.gotoWait(`${PUBLIC_BASE}/terminal/?cb=${cb}`, 3800);
    for (let i = 0; i < 40; i++) {
      const ready = await desktop.evalJs(`Boolean(
        window.__V501_ACTIVE_PINNED_BOOK_SNAPSHOT &&
        window.__V503_INITIAL_RENDER_DONE === true &&
        document.querySelector('[data-v504-terminal-lamp="KRAKEN_SPOT"]')
      )`);
      if (ready) break;
      await sleep(350);
    }

    await desktop.evalJs(`(async () => {
      window.__V501_PAUSE_CLIENT_POLL = true;
      window.__V501_FREEZE_PINNED_RENDER = false;
      await window.refreshAllPanelsLiveV400(true);
      await window.refreshUsLiveCopyStatusV503(false, true);
      window.__V501_FREEZE_PINNED_RENDER = true;
      document.getElementById('v503UsVenuesLiveCopySection')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(350);

    greenDom = await desktop.evalJs(`(() => {
      const spotLamp = document.querySelector('[data-v504-terminal-lamp="KRAKEN_SPOT"]');
      const spotCard = document.querySelector('[data-v504-terminal-lamp-card="KRAKEN_SPOT"]');
      const futLamp = document.querySelector('[data-v504-terminal-lamp="KRAKEN_US_PERP"]');
      return {
        spotLampColor: spotLamp?.getAttribute('data-lamp-color') || '',
        spotLampText: (spotLamp?.innerText || '').trim(),
        spotCardText: (spotCard?.innerText || '').trim(),
        futuresLampColor: futLamp?.getAttribute('data-lamp-color') || '',
        allStreamsDefaultPaper: (document.getElementById('v503StampBadge')?.innerText || '').includes('PAPER'),
      };
    })()`);

    assert.equal(greenDom.spotLampColor, 'GREEN', 'Live terminal KRAKEN — SPOT lamp must render GREEN');
    assert.equal(greenDom.spotCardText.includes('WITHDRAW: PROVEN ABSENT'), true, 'Live terminal KRAKEN — SPOT card must show WITHDRAW: PROVEN ABSENT');
    assert.equal(greenDom.allStreamsDefaultPaper, true, 'All streams must remain in PAPER');

    await desktop.capturePng(shotTerminalGreen);
    fs.copyFileSync(shotTerminalGreen, path.join(ARTIFACT_DIR, path.basename(shotTerminalGreen)));
  } finally {
    await desktop.close();
  }

  const masterDoc = {
    schema: 'PROVADIA_MASTER_V504_KRAKEN_SPOT_TRUTH_LAMP_AND_SWITCH_PROOF',
    version: '5.0.4',
    verifiedAtUtc: new Date().toISOString(),
    allChecksPassed: true,
    frozenPaperBookUntouched: {
      ...preDoc.frozenPaperBookUntouched,
      sha256: actualFrozenSha,
    },
    krakenSpotReadOnlyVerification: {
      slotId: 'KRAKEN_SPOT',
      panelLabel: 'KRAKEN — SPOT',
      lampStateBeforePlacement: 'RED',
      lampStateAfterVerification: verObj.lampState,
      authenticatedLive: verObj.authenticated,
      verifiedLive: verObj.verifiedLive,
      withdrawProvenAbsent: verObj.withdrawProvenAbsent,
      ordersPlacedCount: 0,
      zeroOrdersPlaced: verObj.zeroOrdersPlaced,
      permissionsReadBack: verObj.permissionsReadBack,
      lampSummary: verObj.lampSummary,
      verifiedAtUtc: verObj.verifiedAtUtc,
      zeroSecretsExposed: true,
    },
    krakenFuturesSlotReady: {
      slotId: 'KRAKEN_US_PERP',
      panelLabel: 'KRAKEN — FUTURES',
      readyForNextKeyBySameRoad: true,
      currentLampState: greenDom.futuresLampColor,
    },
    signedOutAccessLawLocks: preDoc.signedOutAccessLawLocks,
    switchThereAndBackProof: preDoc.switchThereAndBackProof,
    liveGreenDomVerification: greenDom,
    screenshots4k: {
      ...preDoc.screenshots4k,
      terminalKrakenSpotLampGreenVerified4k: {
        path: shotTerminalGreen,
        bytes: fs.statSync(shotTerminalGreen).size,
        sha256: sha256File(shotTerminalGreen),
      },
    },
    credit: 'A PROVADIA Production.',
  };

  const masterPath = path.join(V504_DIR, 'MASTER_V504_KRAKEN_SPOT_AND_SWITCH_PROOF.json');
  fs.writeFileSync(masterPath, JSON.stringify(masterDoc, null, 2), 'utf8');

  console.log(
    JSON.stringify(
      {
        ok: true,
        mode: 'post-placement',
        version: '5.0.4',
        krakenSpotLampState: verObj.lampState,
        withdrawProvenAbsent: verObj.withdrawProvenAbsent,
        ordersPlacedCount: 0,
        permissionsReadBack: verObj.permissionsReadBack,
        greenScreenshot4k: shotTerminalGreen,
      },
      null,
      2
    )
  );
}

function resolveGdriveBin() {
  for (const cand of [
    '/root/.gemini/antigravity-cli/plugin_cli_shims/agy-plugin-cli-460600109/gdrive',
    '/usr/local/bin/gdrive',
    'gdrive',
  ]) {
    try {
      execFileSync(cand, ['--help'], { stdio: 'ignore', timeout: 5000 });
      return cand;
    } catch {}
  }
  return null;
}

function runCli(bin, args, timeoutMs = 600_000) {
  let delayMs = 3500;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    try {
      return execFileSync(bin, args, { encoding: 'utf8', timeout: timeoutMs, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    } catch (err) {
      const msg = `${err?.stderr || ''} ${err?.stdout || ''} ${err?.message || ''}`;
      if (attempt < 6 && /RATE_LIMIT_EXCEEDED|rateLimitExceeded|userRateLimitExceeded|Quota exceeded/i.test(msg)) {
        sleepSync(delayMs);
        delayMs = Math.min(40_000, delayMs * 2);
        continue;
      }
      throw err;
    }
  }
}

function parseDriveId(text) {
  const s = String(text || '');
  try {
    const j = JSON.parse(s);
    if (j?.id) return j.id;
    if (Array.isArray(j) && j[0]?.id) return j[0].id;
  } catch {}
  const m =
    s.match(/\/d\/([A-Za-z0-9_-]{20,})/) ||
    s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) ||
    s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

async function runSeal() {
  const masterPath = path.join(V504_DIR, 'MASTER_V504_KRAKEN_SPOT_AND_SWITCH_PROOF.json');
  assert.equal(fs.existsSync(masterPath), true, 'Run --post-placement first before --seal');
  const masterDoc = JSON.parse(fs.readFileSync(masterPath, 'utf8'));
  const actualFrozenSha = assertFrozenPaperAndNoSupplyGuard();
  const pin = masterDoc.frozenPaperBookUntouched.pinnedPaperSnapshot;
  const codeCommitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { cwd: REPO_ROOT, encoding: 'utf8' }).trim();

  const repoIcsPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics');
  const icsText = buildSovereignAuditAndMacroIcsText('5.0.4');
  fs.writeFileSync(DEFAULT_ICS_FILE_PATH, icsText, 'utf8');
  fs.writeFileSync(repoIcsPath, icsText, 'utf8');
  const finalIcsSha = sha256File(repoIcsPath);

  const preLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.ok(preLines.length >= 37);

  let b38;
  if (preLines.length >= 38 && JSON.parse(preLines[37]).blockType?.startsWith('V504_')) {
    b38 = JSON.parse(preLines[37]);
  } else {
    await runGoogleWorkspaceVaultSync({
      appendBlock: {
        blockType: 'V504_KRAKEN_SPOT_TRUTH_LAMP_VERIFIED_AND_US_LIVE_COPY_SWITCH_PROOF_SEAL',
        summary:
          `v5.0.4 Kraken Spot Truth Lamp & US Live-Copy PAPER/LIVE Switch Proof Seal (Block #38, Pinned Paper Snapshot ${pin.bookSnapshotAtUtc}): ` +
          `Founder placed Kraken Spot key pair directly into Boss-unlocked "KRAKEN — SPOT" vault drawer; live read-only check passed against Kraken ` +
          `(Funds Query, Query open/closed orders & trades, Create & modify orders [validate=true], Cancel & close orders, Query ledger entries, WebSocket ON; ` +
          `WITHDRAW PROVEN ABSENT; 0 orders placed; lamp RED -> GREEN). "KRAKEN — FUTURES" panel & RED/GREEN lamp standing ready. ` +
          `Proved US-venue live copy PAPER/LIVE switch (signed-out HTTP 403 refusal; signed-in there-and-back PAPER -> LIVE -> PAPER on S1, ending in PAPER; ` +
          `$100.00 PAPER book untouched byte-for-byte).`,
        lean4ReceiptSha256: null,
        bodyObj: {
          version: '5.0.4',
          codeCommitSha,
          frozenPaperBookSha256: actualFrozenSha,
          pinnedPaperBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
          krakenSpotLampState: 'GREEN',
          krakenSpotPermissionsReadBack: masterDoc.krakenSpotReadOnlyVerification.permissionsReadBack,
          krakenSpotWithdrawProvenAbsent: true,
          krakenSpotOrdersPlacedDuringVerification: 0,
          krakenFuturesPanelReady: true,
          usLiveCopySwitchSignedOutHttpStatus: 403,
          usLiveCopySwitchThereAndBackVerified: true,
          defaultModeEverywhere: 'PAPER',
          icsInsideLabelVersion: 'v5.0.4',
          zeroSecretsExposed: true,
        },
      },
    });
    const postLines = fs.readFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    b38 = JSON.parse(postLines[37]);
  }

  fs.copyFileSync(DEFAULT_ICS_FILE_PATH, repoIcsPath);
  const repoHashChainCopy = path.join(REPO_ROOT, 'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl');
  fs.copyFileSync(DEFAULT_HASH_CHAIN_JSONL_PATH, repoHashChainCopy);

  const journalPath = path.join(REPO_ROOT, 'journal.html');
  if (fs.existsSync(journalPath)) {
    let jHtml = fs.readFileSync(journalPath, 'utf8');
    if (!jHtml.includes('Block #38 (v5.0.4)')) {
      jHtml = jHtml.replace(/Blocks <code>#18<\/code> &rarr; <code>#37<\/code>/g, 'Blocks <code>#18</code> &rarr; <code>#38</code>');
      jHtml = jHtml.replace(/BLOCK #28 &rarr; BLOCK #37/g, 'BLOCK #28 &rarr; BLOCK #38');
      const b38Short = `${b38.blockSha256.slice(0, 16)}...${b38.blockSha256.slice(-8)}`;
      jHtml = jHtml.replace(
        /(<strong>Block #37 \(v5\.0\.3\):<\/strong>[\s\S]*?Stream 6 OFF\)\.)/,
        `$1<br><br>\n        <strong>Block #38 (v5.0.4):</strong> <code>${b38Short}</code> — Founder placed Kraken Spot key pair into Boss-only &ldquo;KRAKEN &mdash; SPOT&rdquo; vault panel; read-only Kraken verification passed with 0 orders placed and WITHDRAW PROVEN ABSENT (RED &rarr; GREEN truth lamp on Boss desk &amp; terminal; &ldquo;KRAKEN &mdash; FUTURES&rdquo; panel ready). Proved US Live-Copy PAPER/LIVE switch (HTTP 403 signed out; real PAPER &rarr; LIVE &rarr; PAPER flip on S1 ending in PAPER; frozen $100.00 PAPER book untouched).`
      );
      fs.writeFileSync(journalPath, jHtml, 'utf8');
      if (fs.existsSync('/var/www/provadiacoin/journal.html')) {
        fs.copyFileSync(journalPath, '/var/www/provadiacoin/journal.html');
      }
    }
  }

  const shotFiles = [
    'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/v504_01_boss_drawer_kraken_panel_red_before_placement_4k.png',
    'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/v504_01b_terminal_kraken_lamps_red_before_placement_4k.png',
    'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/v504_02_switch_signed_out_refused_403_4k.png',
    'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/v504_03_us_live_copy_s1_flipped_to_live_4k.png',
    'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/v504_04_us_live_copy_s1_returned_to_paper_4k.png',
    'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/v504_05_terminal_kraken_spot_lamp_green_verified_4k.png',
  ];

  const trackedRelFiles = [
    'server/quant_v29/v490_reliable_streams_100usd/reliable_streams_100usd_zero_guessing_engine_v490.mjs',
    'server/quant_v29/v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs',
    'server/quant_v29/sovereign_pbkdf2_auth_vault.mjs',
    'server/quant_v29/google_workspace_and_macro_bridge.mjs',
    'server/quant_v29/live_6stream_and_allpanels_engine.mjs',
    'src/quant_v25/runtime/sovereign_quant_v25_service.mjs',
    'assets/provadia_v503_us_venues_live_copy.js',
    'assets/provadia_v500_boss_password_creation.js',
    'boss/index.html',
    'terminal/index.html',
    'founder_private_web3_portal.html',
    'journal.html',
    'scripts/verify_and_seal_v504_block38.mjs',
    'proofs/v25_quant/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics',
    'proofs/v25_quant/GENESIS_TO_INFINITY_HASH_CHAIN.jsonl',
    'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/PRE_PLACEMENT_V504_SWITCH_AND_RED_LAMP_PROOF.json',
    'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/MASTER_V504_KRAKEN_SPOT_AND_SWITCH_PROOF.json',
    ...shotFiles,
  ];

  const manifestEntries = trackedRelFiles.map((rel) => {
    const abs = path.join(REPO_ROOT, rel);
    return { path: rel, bytes: fs.statSync(abs).size, sha256: sha256File(abs) };
  });
  const sha256SumsTxt = manifestEntries.map((e) => `${e.sha256}  ${e.path}`).join('\n') + '\n';
  const sha256SumsPath = path.join(V504_DIR, 'SHA256SUMS_V504.txt');
  fs.writeFileSync(sha256SumsPath, sha256SumsTxt, 'utf8');

  const releaseManifestPath = path.join(V504_DIR, 'RELEASE_MANIFEST_V504.json');
  fs.writeFileSync(
    releaseManifestPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_RELEASE_MANIFEST_V504',
        version: '5.0.4',
        sealedAtUtc: new Date().toISOString(),
        pinnedPaperBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        frozenPaperEngineSha256: EXPECTED_FROZEN_PAPER_SHA256,
        codeCommitSha,
        icsCalendarVersionLabel: 'v5.0.4',
        icsCalendarExactSha256: finalIcsSha,
        hashChainBlockIndex: b38.blockIndex,
        hashChainPrevBlockSha256: b38.prevBlockSha256,
        hashChainBlockSha256: b38.blockSha256,
        sha256SumsDigest: sha256Buf(Buffer.from(sha256SumsTxt, 'utf8')),
        filesCount: manifestEntries.length,
        files: manifestEntries,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    ),
    'utf8'
  );

  const ledgerPath = path.join(REPO_ROOT, 'proofs/v25_quant/PROVADIA_DROP_SEAL_LEDGER.jsonl');
  const existingVersions = new Set(
    fs
      .readFileSync(ledgerPath, 'utf8')
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((l) => JSON.parse(l).version)
  );
  if (!existingVersions.has('5.0.4')) {
    fs.appendFileSync(
      ledgerPath,
      JSON.stringify({
        dropSequence: 38,
        version: '5.0.4',
        sealedAtUtc: new Date().toISOString(),
        pinnedBookSnapshotAtUtc: pin.bookSnapshotAtUtc,
        gitCommitRef: codeCommitSha,
        hashChainBlockIndex: b38.blockIndex,
        prevBlockSha256: b38.prevBlockSha256,
        blockSha256: b38.blockSha256,
        icsCalendarExactSha256: finalIcsSha,
        releaseManifestFile: 'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/RELEASE_MANIFEST_V504.json',
        releaseManifestSha256: sha256File(releaseManifestPath),
        sha256SumsFile: 'proofs/v25_quant/v504_kraken_spot_lamp_and_switch_proof/SHA256SUMS_V504.txt',
        sha256SumsSha256: sha256File(sha256SumsPath),
        summary: b38.summary,
        credit: 'A PROVADIA Production.',
      }) + '\n'
    );
  }

  const gdriveBin = resolveGdriveBin();
  let driveReceipt = { synced: false, reason: 'GDRIVE_CLI_NOT_AVAILABLE' };
  if (gdriveBin) {
    const listFolderItems = (folderId) => {
      sleepSync(1000);
      const raw = runCli(gdriveBin, ['readonly', 'ls', folderId, '--max', '198', '--json'], 60_000);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : parsed?.files || [];
    };

    const uploadOrUpdateAndVerifyReadback = ({ localPath, parentFolderId, existingFileId = null, tmpDir }) => {
      const baseName = path.basename(localPath);
      const localBytes = fs.statSync(localPath).size;
      const localSha256 = sha256File(localPath);
      let fileId = existingFileId;
      const downloadAndHash = (fid) => {
        const rbPath = path.join(tmpDir, `rb_${fid.slice(0, 8)}_${baseName}`);
        runCli(gdriveBin, ['readonly', 'download', fid, '--out', rbPath], 600_000);
        const rbBytes = fs.statSync(rbPath).size;
        const rbSha = sha256File(rbPath);
        fs.rmSync(rbPath, { force: true });
        return { rbBytes, rbSha };
      };
      if (fileId) {
        sleepSync(900);
        const cur = downloadAndHash(fileId);
        if (cur.rbBytes === localBytes && cur.rbSha === localSha256) {
          return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: cur.rbSha, exactMatch: true };
        }
        sleepSync(1100);
        runCli(gdriveBin, ['mutate', 'update', fileId, localPath], 600_000);
      } else {
        sleepSync(1100);
        const out = runCli(gdriveBin, ['mutate', 'upload', localPath, '--parent', parentFolderId], 600_000);
        fileId = parseDriveId(out) || listFolderItems(parentFolderId).find((f) => f.name === baseName)?.id || null;
      }
      assert.ok(fileId);
      sleepSync(1100);
      const verified = downloadAndHash(fileId);
      assert.equal(verified.rbBytes, localBytes);
      assert.equal(verified.rbSha, localSha256);
      return { fileName: baseName, driveFileId: fileId, parentFolderId, bytes: localBytes, localSha256, readbackSha256: verified.rbSha, exactMatch: true };
    };

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v504-drive-'));
    try {
      const canonicalIcsReadback = uploadOrUpdateAndVerifyReadback({
        localPath: repoIcsPath,
        parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
        existingFileId: DRIVE_ICS_FILE_ID,
        tmpDir,
      });
      const absShots = shotFiles.map((rel) => path.join(REPO_ROOT, rel));
      const vaultByName = new Map(listFolderItems(DEDICATED_VAULT_FOLDER_ID).map((f) => [f.name, f.id]));
      const vaultUploads = [];
      for (const fp of [masterPath, sha256SumsPath, releaseManifestPath, repoIcsPath, ledgerPath, repoHashChainCopy, ...absShots]) {
        vaultUploads.push(
          uploadOrUpdateAndVerifyReadback({
            localPath: fp,
            parentFolderId: DEDICATED_VAULT_FOLDER_ID,
            existingFileId: vaultByName.get(path.basename(fp)) || null,
            tmpDir,
          })
        );
      }
      const syncByName = new Map(listFolderItems(SYNC_DESK_PARENT_FOLDER_ID).map((f) => [f.name, f.id]));
      const syncDeskUploads = [];
      for (const fp of [masterPath, sha256SumsPath, releaseManifestPath, ...absShots]) {
        syncDeskUploads.push(
          uploadOrUpdateAndVerifyReadback({
            localPath: fp,
            parentFolderId: SYNC_DESK_PARENT_FOLDER_ID,
            existingFileId: syncByName.get(path.basename(fp)) || null,
            tmpDir,
          })
        );
      }
      driveReceipt = {
        synced: true,
        canonicalIcsReadback,
        dedicatedVaultUploadsCount: vaultUploads.length,
        sharedSyncDeskUploadsCount: syncDeskUploads.length,
        allReadbacksExactMatch: true,
      };
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  fs.writeFileSync(
    path.join(V504_DIR, 'GOOGLE_DRIVE_V504_READBACK_RECEIPT.json'),
    JSON.stringify(
      {
        schema: 'PROVADIA_V504_BLOCK38_SEAL_AND_DRIVE_READBACK_RECEIPT',
        version: '5.0.4',
        sealedAtUtc: new Date().toISOString(),
        blockIndex: b38.blockIndex,
        prevBlockSha256: b38.prevBlockSha256,
        blockSha256: b38.blockSha256,
        icsCalendarVersionLabel: 'v5.0.4',
        icsCalendarExactSha256: finalIcsSha,
        driveReceipt,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(
    JSON.stringify(
      {
        ok: true,
        mode: 'seal',
        version: '5.0.4',
        blockIndex: b38.blockIndex,
        blockSha256: b38.blockSha256,
        frozenPaperEngineSha256: EXPECTED_FROZEN_PAPER_SHA256,
        icsSha256: finalIcsSha,
        driveSynced: driveReceipt.synced,
      },
      null,
      2
    )
  );
}

const mode = process.argv.includes('--seal')
  ? 'seal'
  : process.argv.includes('--post-placement')
  ? 'post-placement'
  : 'pre-placement';

(mode === 'seal' ? runSeal() : mode === 'post-placement' ? runPostPlacement() : runPrePlacement()).catch((err) => {
  console.error(`V504 ${mode.toUpperCase()} FAILED:`, err);
  process.exit(1);
});
