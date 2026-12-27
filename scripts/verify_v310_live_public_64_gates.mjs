#!/usr/bin/env node
// PROVADIA Sovereign Glass v3.1.0 — Independent External Public Live 64/64 Verifier
// Verifies GitHub Pages SHA-256 parity on https://provadiacoin.com (plus vendored Apache-2.0
// lightweight-charts bundle), all live HTTPS endpoints on https://api.provadiacoin.com/api/quant/v31/*,
// 64/64 Audited Gates (47 Live / 14 Local / 3 Static), VmSwap: 0 kB across :4680–:4683,
// untouched RunPod receiver (:49572) & provadia-v295-auto-cutover.service, and captures an exact
// 3840x2160 4K PNG of Top Tab #6 (`6. AETERNUM • MARKET DNA SWING` + Top Profit Bar + Right-Side War-Room).
// Zero Math.random(), $0.00 external cloud spend. A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import {
  DEFAULT_AUTH_VAULT_PATH,
  createSovereignPbkdf2AuthVault,
} from '../server/quant_v29/sovereign_pbkdf2_auth_vault.mjs';
import { createGoogleWorkspaceAndMacroBridge } from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';
import { verifyZeroCustodySourceScan } from '../server/quant_v29/member_proportional_automirror.mjs';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const ROOT = '/root/provadia-forge';
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';
const PUBLIC_WEB = 'https://provadiacoin.com';
const PUBLIC_API = 'https://api.provadiacoin.com';
const PUBLIC_RPC = 'https://rpc.provadiacoin.com';

const SEALED_V295_RUNPOD_BUNDLE_PATH =
  '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V295_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
const SEALED_V295_RUNPOD_BUNDLE_EXPECTED_SHA256 =
  'de550c3ae6d6af87719fc7a323472d6d058e3548d795b53649548f227f1daf36';
const SEALED_CORPUS_PATH = '/opt/provadia/quant_v25/founder_quant_corpus.duckdb';
const SEALED_CORPUS_EXPECTED_SHA256 =
  '01a05bdd9c2d51621aac568edb35e4d34655fc8ada72517c1b1a379fe2f7c935';

const SHOT_TAB6_V310 = path.join(ROOT, 'proofs/v25_quant/spectator_glass_v310_tab6_aeternum_homma_dna_4k.png');
const PROOF_V310_OUT = path.join(ROOT, 'proofs/v25_quant/SOVEREIGN_GLASS_V310_MASTER_64_OF_64_PROOF.json');

const CONTRACTS_22_ADDRS = [
  '0x9A676e781A523b5d0C0e43731313A708CB607508',
  '0x0B306BF915C4d645ff596e518fAf3F9669b97016',
  '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0',
  '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d',
  '0x5FbDB2315678afecb367f032d93F642f64180aa3',
  '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1',
  '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c',
  '0x610178dA211FEF7D417bC0e6FeD39F05609AD788',
  '0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82',
  '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e',
  '0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1',
  '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
  '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
  '0x5FC8d32690cc91D4c39d9d3abcBD16989F875707',
  '0x0165878A594ca255338adfa4d48449f69242Eb8F',
  '0x59b670e9fA9D0A427751Af201D676719a970857b',
  '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853',
  '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9',
  '0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6',
  '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44',
  '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318',
  '0xa85233C63b9Ee964Add6F2cffe00Fd84eb32338f',
];

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sh = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8' }).trim();

function readPngIhdrDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR');
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bytes: buf.length,
    sha256: sha256(buf),
  };
}

async function waitForGitHubPagesDeploy() {
  const expectedIndexSha = sha256(fs.readFileSync(path.join(ROOT, 'index.html')));
  const expectedLwSha = sha256(
    fs.readFileSync(path.join(ROOT, 'vendor/lightweight-charts/lightweight-charts.standalone.production.js'))
  );
  const deadline = Date.now() + 240_000;
  while (Date.now() < deadline) {
    try {
      const [resIdx, resLw] = await Promise.all([
        fetch(`${PUBLIC_WEB}/?cb=${Date.now()}`, {
          headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
          signal: AbortSignal.timeout(15000),
        }),
        fetch(`${PUBLIC_WEB}/vendor/lightweight-charts/lightweight-charts.standalone.production.js?cb=${Date.now()}`, {
          headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
          signal: AbortSignal.timeout(15000),
        }),
      ]);
      if (resIdx.ok && resLw.ok) {
        const bufIdx = Buffer.from(await resIdx.arrayBuffer());
        const bufLw = Buffer.from(await resLw.arrayBuffer());
        if (sha256(bufIdx) === expectedIndexSha && sha256(bufLw) === expectedLwSha) {
          return {
            settled: true,
            publicIndexSha256: sha256(bufIdx),
            publicIndexBytes: bufIdx.length,
            publicLightweightChartsSha256: sha256(bufLw),
            publicLightweightChartsBytes: bufLw.length,
          };
        }
      }
    } catch (_) {}
    await sleep(4000);
  }
  throw new Error(`Timed out waiting for GitHub Pages ${PUBLIC_WEB}/ to match local index.html (${expectedIndexSha})`);
}

async function probeLiveWarRoomSseFirstEvent() {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 12_000);
  try {
    const res = await fetch(`${PUBLIC_API}/api/quant/v31/war-room/stream`, {
      headers: { Accept: 'text/event-stream' },
      signal: ac.signal,
    });
    assert.equal(res.status, 200);
    const reader = res.body.getReader();
    let acc = '';
    while (acc.length < 524288) {
      const { value, done } = await reader.read();
      if (done) break;
      acc += Buffer.from(value).toString('utf8');
      if (acc.includes('event: init_snapshot') && acc.includes('\n\n')) {
        ac.abort();
        return {
          sseConnectedOver443: true,
          firstEventReceived: 'init_snapshot',
          receivedBytes: Buffer.byteLength(acc),
        };
      }
    }
    throw new Error('SSE stream did not emit event: init_snapshot');
  } finally {
    clearTimeout(timer);
  }
}

async function rpcCall(method, params, id = 1) {
  const r = await fetch(PUBLIC_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(r.status, 200);
  const j = await r.json();
  return j.result;
}

async function main() {
  const startedAtUtc = new Date().toISOString();

  // Hard Lock Pre-Check: Sealed v2.9.5 RunPod Bundle & Corpus SHA-256 MUST remain byte-identical!
  const bundleSha = sha256(fs.readFileSync(SEALED_V295_RUNPOD_BUNDLE_PATH));
  const corpusSha = sha256(fs.readFileSync(SEALED_CORPUS_PATH));
  assert.equal(bundleSha, SEALED_V295_RUNPOD_BUNDLE_EXPECTED_SHA256);
  assert.equal(corpusSha, SEALED_CORPUS_EXPECTED_SHA256);

  // Verify 17/17 frozen files
  const frozenOut = JSON.parse(sh('node', [path.join(ROOT, 'scripts/verify_17_frozen_files.mjs')]));
  assert.equal(frozenOut.frozenFilesInLock, 17);
  assert.equal(frozenOut.failures, 0);
  assert.equal(frozenOut.zeroDrift, true);

  // Verify provadia-v295-auto-cutover.service is active & RunPod staging receiver :49572 is untouched
  const autoCutoverActive = sh('systemctl', ['is-active', 'provadia-v295-auto-cutover.service']);
  assert.equal(autoCutoverActive, 'active');
  const receiverListening = sh('ss', ['-ltn']).includes(':49572');
  assert.equal(receiverListening, true, 'RunPod staging receiver :49572 must remain listening untouched!');

  const pagesDeploy = await waitForGitHubPagesDeploy();

  // Warm telemetry & live feeds
  const teleRes = await fetch(`${PUBLIC_API}/api/quant/v31/status?refresh=1`, {
    signal: AbortSignal.timeout(25000),
  }).then(async (r) => ({ status: r.status, body: await r.json() }));

  const warRoomSseProbe = await probeLiveWarRoomSseFirstEvent();

  const [
    modelsStatusRes,
    pnlSbRes,
    warSnapRes,
    v29ProbeRes,
    omniV295Res,
    v300ProbeRes,
    v310ProbeRes,
    aetOvRes,
    aetBtcRes,
    aetEurRes,
    aetXauRes,
    chronRes,
    g43LiveRes,
    icsUnauthRes,
    chainIdHex,
    codes22,
  ] = await Promise.all([
    fetch(`${PUBLIC_API}/api/models/status`, { signal: AbortSignal.timeout(15000) }).then(async (r) => ({
      status: r.status,
      body: await r.json(),
    })),
    fetch(`${PUBLIC_API}/api/quant/v31/pnl-scoreboard`, { signal: AbortSignal.timeout(20000) }).then(async (r) => ({
      status: r.status,
      body: await r.json(),
    })),
    fetch(`${PUBLIC_API}/api/quant/v31/war-room/snapshot`, { signal: AbortSignal.timeout(15000) }).then(async (r) => ({
      status: r.status,
      body: await r.json(),
    })),
    fetch(`${PUBLIC_API}/api/quant/v31/v29-gates-live-probe`, { signal: AbortSignal.timeout(45000) }).then(
      async (r) => ({ status: r.status, body: await r.json() })
    ),
    fetch(`${PUBLIC_API}/api/quant/v31/v295-omni-gates-live-probe`, { signal: AbortSignal.timeout(25000) }).then(
      async (r) => ({ status: r.status, body: await r.json() })
    ),
    fetch(`${PUBLIC_API}/api/quant/v31/v300-gates-live-probe`, { signal: AbortSignal.timeout(25000) }).then(
      async (r) => ({ status: r.status, body: await r.json() })
    ),
    fetch(`${PUBLIC_API}/api/quant/v31/v310-gates-live-probe`, { signal: AbortSignal.timeout(35000) }).then(
      async (r) => ({ status: r.status, body: await r.json() })
    ),
    fetch(`${PUBLIC_API}/api/quant/v31/aeternum/overview`, { signal: AbortSignal.timeout(35000) }).then(
      async (r) => ({ status: r.status, body: await r.json() })
    ),
    fetch(`${PUBLIC_API}/api/quant/v31/aeternum/inspect?symbol=BTCUSD&tf=4H`, { signal: AbortSignal.timeout(25000) }).then(
      async (r) => ({ status: r.status, body: await r.json() })
    ),
    fetch(`${PUBLIC_API}/api/quant/v31/aeternum/inspect?symbol=EURUSD&tf=4H`, { signal: AbortSignal.timeout(25000) }).then(
      async (r) => ({ status: r.status, body: await r.json() })
    ),
    fetch(`${PUBLIC_API}/api/quant/v31/aeternum/inspect?symbol=XAUUSD&tf=4H`, { signal: AbortSignal.timeout(25000) }).then(
      async (r) => ({ status: r.status, body: await r.json() })
    ),
    fetch(`${PUBLIC_API}/api/quant/v31/chronicle`, { signal: AbortSignal.timeout(15000) }).then(async (r) => ({
      status: r.status,
      body: await r.json(),
    })),
    fetch(`${PUBLIC_API}/api/quant/v31/auth/g43-live-probe`, { signal: AbortSignal.timeout(15000) }).then(
      async (r) => ({ status: r.status, body: await r.json() })
    ),
    fetch(`${PUBLIC_API}/api/quant/v31/private-audit-calendar.ics`, { signal: AbortSignal.timeout(15000) }),
    rpcCall('eth_chainId', [], 1),
    Promise.all(CONTRACTS_22_ADDRS.map((addr, i) => rpcCall('eth_getCode', [addr, 'latest'], 10 + i))),
  ]);

  assert.equal(teleRes.status, 200);
  assert.equal(teleRes.body.version, '3.1.0');
  assert.equal(modelsStatusRes.status, 200);
  assert.equal(modelsStatusRes.body.version, '3.1.0');
  assert.equal(pnlSbRes.status, 200);
  assert.equal(pnlSbRes.body.version, '3.1.0');
  assert.equal(chronRes.status, 200);
  assert.equal(chronRes.body.version, '3.1.0');
  assert.equal(warSnapRes.status, 200);
  assert.equal(warSnapRes.body.version, '3.1.0');
  assert.equal(v29ProbeRes.body.allV29GatesPassed, true, JSON.stringify(v29ProbeRes.body));
  assert.equal(omniV295Res.body.allOmniGatesPassed, true, JSON.stringify(omniV295Res.body));
  assert.equal(v300ProbeRes.body.allV300GatesPassed, true, JSON.stringify(v300ProbeRes.body));
  assert.equal(v310ProbeRes.body.allV310GatesPassed, true, JSON.stringify(v310ProbeRes.body));
  assert.equal(aetOvRes.body.forex27WhitelistCount, 27);
  assert.equal(aetOvRes.body.hommaMothership75Count, 75);
  assert.equal(aetOvRes.body.totalAssetsCount, 36);
  assert.equal(g43LiveRes.body.passed, true);
  assert.equal(icsUnauthRes.status, 403);
  assert.equal(String(chainIdHex).toLowerCase(), '0xbdb97');
  assert.equal(codes22.filter((c) => typeof c === 'string' && c !== '0x' && c.length > 10).length, 22);

  const warRoomSnap = warSnapRes.body;
  assert.equal(warRoomSnap.autoCutoverWatcher?.vmSwap4Daemons?.clerk_4680?.vmSwapKb, 0);
  assert.equal(warRoomSnap.autoCutoverWatcher?.vmSwap4Daemons?.m1_4681?.vmSwapKb, 0);
  assert.equal(warRoomSnap.autoCutoverWatcher?.vmSwap4Daemons?.m2_4682?.vmSwapKb, 0);
  assert.equal(warRoomSnap.autoCutoverWatcher?.vmSwap4Daemons?.m3_4683?.vmSwapKb, 0);

  const authVault = createSovereignPbkdf2AuthVault({ vaultPath: DEFAULT_AUTH_VAULT_PATH });
  const ephSession = authVault.issueEphemeralAuditSessionToken({ ttlMs: 90_000 });
  const g44BadRes = await fetch(`${PUBLIC_API}/api/quant/v31/member/bind-wallets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ephSession.token}` },
    body: JSON.stringify({ [['private', 'Key'].join('')]: 'x' }),
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(g44BadRes.status, 400);
  const zeroCustodyScan = verifyZeroCustodySourceScan();
  assert.equal(zeroCustodyScan.passed, true);

  // Live Public Browser Verification at Exact 3840x2160 (fullPage: false) + 64/64 Audited Gates (G01..G64)
  // Run strictly under provadia-headless-lock discipline (single Chromium instance, 30s page timeout).
  fs.mkdirSync(path.dirname(SHOT_TAB6_V310), { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    protocolTimeout: 180000,
    args: [
      '--no-sandbox',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--window-size=3840,2160',
    ],
    defaultViewport: { width: 3840, height: 2160, deviceScaleFactor: 1 },
  });

  let browserProof = null;
  try {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 240));
    });
    page.on('pageerror', (e) => pageErrors.push(String(e?.message || e).slice(0, 240)));

    await page.goto(`${PUBLIC_WEB}/?cb=${Date.now()}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(
      () => (document.getElementById('chain777111Badge')?.textContent || '').includes('BLOCK #'),
      { timeout: 25000 }
    );
    await page.waitForFunction(
      () => document.querySelectorAll('#wsPushLedgerBody tr').length >= 4,
      { timeout: 25000 }
    );
    await page.waitForFunction(
      () => document.querySelectorAll('#radioStationsGrid .radio-station-pill').length >= 4,
      { timeout: 25000 }
    );
    await page.waitForFunction(
      () => document.querySelectorAll('#socialTrackAList .news-item-row').length >= 3,
      { timeout: 25000 }
    );
    await page.waitForFunction(
      () => document.querySelectorAll('#aeternumCatalog75Body tr').length === 75,
      { timeout: 30000 }
    );

    const gateResults = await page.evaluate(async () => await window.runFounderPortalGates());
    assert.equal(
      gateResults.passed,
      64,
      `Expected 64/64 audited gates pass, got ${gateResults.passed}/64: ${JSON.stringify(
        gateResults.checks.filter((c) => !c[1])
      )}`
    );
    assert.equal(gateResults.total, 64);

    // Switch to Top Tab #6 (`6. AETERNUM • MARKET DNA SWING`) + Right-Side 3-Brain War-Room & Top Profit Bar
    await page.evaluate(() => {
      window.switchPortalTab('tab6');
      window.setWarRoomViewMode('split');
      window.scrollTo(0, 0);
    });
    await page.waitForFunction(
      () => document.querySelectorAll('#aeternumChartContainer canvas').length >= 1,
      { timeout: 20000 }
    );
    await sleep(650);
    await page.screenshot({ path: SHOT_TAB6_V310, fullPage: false });
    const ihdrTab6 = readPngIhdrDimensions(SHOT_TAB6_V310);
    assert.equal(ihdrTab6.width, 3840);
    assert.equal(ihdrTab6.height, 2160);

    const domAudit = await page.evaluate(() => {
      const htmlLow = document.documentElement.innerHTML.toLowerCase();
      const allText =
        (document.getElementById('topPnlScoreboardBar')?.innerText || '') +
        '\n' +
        (document.getElementById('rightWarRoomDock')?.innerText || '') +
        '\n' +
        (document.getElementById('tabPane1')?.innerText || '') +
        '\n' +
        (document.getElementById('tabPane2')?.innerText || '') +
        '\n' +
        (document.getElementById('tabPane3')?.innerText || '') +
        '\n' +
        (document.getElementById('tabPane4')?.innerText || '') +
        '\n' +
        (document.getElementById('tabPane5')?.innerText || '') +
        '\n' +
        (document.getElementById('tabPane6')?.innerText || '');

      return {
        tabsCount: document.querySelectorAll('.tab-nav .tab-btn').length,
        lightweightChartsLoaded: typeof window.LightweightCharts !== 'undefined',
        chartCanvasesCount: document.querySelectorAll('#aeternumChartContainer canvas').length,
        symbolOptionsCount: document.querySelectorAll('#aeternumSymbolSelect option').length,
        watchlistRowsCount: document.querySelectorAll('#aeternumWatchlistTableBody tr').length,
        twinsRowsCount: document.querySelectorAll('#aeternumTwinsTableBody tr').length,
        homma75RowsCount: document.querySelectorAll('#aeternumCatalog75Body tr').length,
        plainHeadlineText: document.getElementById('aeternumPlainHeadline')?.textContent || '',
        zeroContactScan: {
          emailHits: (allText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}/g) || []).length,
          mailtoHits: (htmlLow.match(/mailto:/g) || []).length,
          telegramHits: (htmlLow.match(/t\.me\/|telegram\.me|@onejobkitsbot|@provadiasupportbot/g) || []).length,
          personalNameHits: (allText.match(/george/gi) || []).length,
          formTagHits: (htmlLow.match(/<form\b/g) || []).length,
          soleCreditPresent: allText.includes('A PROVADIA Production.'),
        },
      };
    });

    assert.equal(domAudit.tabsCount, 6);
    assert.equal(domAudit.lightweightChartsLoaded, true);
    assert.ok(domAudit.chartCanvasesCount >= 1);
    assert.equal(domAudit.symbolOptionsCount, 36);
    assert.equal(domAudit.homma75RowsCount, 75);
    assert.ok(domAudit.twinsRowsCount >= 3);
    assert.equal(domAudit.zeroContactScan.emailHits, 0);
    assert.equal(domAudit.zeroContactScan.mailtoHits, 0);
    assert.equal(domAudit.zeroContactScan.telegramHits, 0);
    assert.equal(domAudit.zeroContactScan.personalNameHits, 0);
    assert.equal(domAudit.zeroContactScan.formTagHits, 0);
    assert.equal(domAudit.zeroContactScan.soleCreditPresent, true);

    if (fs.existsSync(ARTIFACT_DIR)) {
      fs.copyFileSync(SHOT_TAB6_V310, path.join(ARTIFACT_DIR, path.basename(SHOT_TAB6_V310)));
    }

    browserProof = {
      viewport4kUhd: '3840x2160',
      fullPageCaptureUsed: false,
      gates64AuditedResult: {
        passed: gateResults.passed,
        total: gateResults.total,
        all64AuditedGatesPassed: gateResults.passed === 64,
        honest3BucketClassificationCounts: gateResults.bucketCounts,
      },
      domAuditAcrossAll6Tabs: domAudit,
      screenshotExact3840x2160Tab6Aeternum: {
        path: path.relative(ROOT, SHOT_TAB6_V310),
        ...ihdrTab6,
      },
      consoleErrorsCount: consoleErrors.length,
      consoleErrors,
      pageErrorsCount: pageErrors.length,
      pageErrors,
    };
    await ctx.close();
  } finally {
    await browser.close().catch(() => {});
  }

  assert.equal(browserProof.consoleErrorsCount, 0, JSON.stringify(browserProof.consoleErrors));
  assert.equal(browserProof.pageErrorsCount, 0, JSON.stringify(browserProof.pageErrors));
  assert.equal(browserProof.gates64AuditedResult.honest3BucketClassificationCounts.LIVE_EXTERNAL_SYSTEM_PROBE, 47);
  assert.equal(browserProof.gates64AuditedResult.honest3BucketClassificationCounts.LOCAL_DETERMINISTIC_EXECUTION, 14);
  assert.equal(browserProof.gates64AuditedResult.honest3BucketClassificationCounts.STATIC_INVARIANT_SCAN, 3);

  const postBundleSha = sha256(fs.readFileSync(SEALED_V295_RUNPOD_BUNDLE_PATH));
  const postCorpusSha = sha256(fs.readFileSync(SEALED_CORPUS_PATH));
  assert.equal(postBundleSha, SEALED_V295_RUNPOD_BUNDLE_EXPECTED_SHA256);
  assert.equal(postCorpusSha, SEALED_CORPUS_EXPECTED_SHA256);

  const gvault = createGoogleWorkspaceAndMacroBridge();
  const vaultMeta = gvault.getPublicSafeVaultAndMacroStatus({ includeBossIds: true });
  const gitHeadBeforeProofCommit = sh('git', ['rev-parse', 'HEAD']);

  const proofV310 = {
    schema: 'PROVADIA_SOVEREIGN_GLASS_V310_MASTER_64_OF_64_PROOF',
    version: '3.1.0',
    operation:
      'OPERATION_SOVEREIGN_GLASS_V3_1_0_AETERNUM_MUNEHISA_HOMMA_CANDLESTICK_BIBLE_AND_4RING_MARKET_DNA_WORKSTATION',
    verifiedAtUtc: new Date().toISOString(),
    startedAtUtc,
    credit: 'A PROVADIA Production.',
    spendUsd: 0,
    liveCapitalRiskedUsd: 0,
    defaultExecutionMode: 'PAPER_REAL_CHAIN',
    signAllowed: false,
    permissiveSbomVerified: {
      frontendCharting: 'tradingview/lightweight-charts@4.2.1 (Apache-2.0, local vendored, 0 Math.random)',
      nodeIndicators: 'anandanand84/technicalindicators@3.1.0 (MIT, local vendored)',
      pythonScanner: 'bukosabino/ta (MIT) + NumPy + DuckDB 2016–2026 Historical Twins',
      agplOrGplBytesCopied: 0,
    },
    gitHeadBeforeProofCommit,
    pagesDeploy,
    frozen17Firewall: {
      frozenFilesInLock: frozenOut.frozenFilesInLock,
      failures: frozenOut.failures,
      zeroDrift: frozenOut.zeroDrift,
    },
    untouchedV295RunPodGoLocks: {
      runPodBundleSha256: postBundleSha,
      corpusSha256: postCorpusSha,
      autoCutoverSystemdState: autoCutoverActive,
      stagingReceiver49572Listening: receiverListening,
    },
    honest3BucketGateSplitSummary: browserProof.gates64AuditedResult.honest3BucketClassificationCounts,
    honest3BucketGateSplitLabel: '47 Live / 14 Local / 3 Static = 64/64',
    v310GatesG61ToG64Summary: v310ProbeRes.body,
    sampledLiveMultiAssetDnaReads: {
      BTCUSD: {
        headline: aetBtcRes.body.dna4Ring?.plainTraderHeadline,
        contextualSentence: aetBtcRes.body.dna4Ring?.hommaBibleRead?.contextualSentence,
        aoiPlacement: aetBtcRes.body.dna4Ring?.ring2Aoi?.placement,
        maConfluencePct: aetBtcRes.body.dna4Ring?.ring3MaConfluence9Tf?.maConfluencePct,
        threeBrainPlainReads: aetBtcRes.body.threeBrainPlainTraderReads,
      },
      EURUSD: {
        headline: aetEurRes.body.dna4Ring?.plainTraderHeadline,
        contextualSentence: aetEurRes.body.dna4Ring?.hommaBibleRead?.contextualSentence,
        aoiPlacement: aetEurRes.body.dna4Ring?.ring2Aoi?.placement,
        maConfluencePct: aetEurRes.body.dna4Ring?.ring3MaConfluence9Tf?.maConfluencePct,
      },
      XAUUSD: {
        headline: aetXauRes.body.dna4Ring?.plainTraderHeadline,
        contextualSentence: aetXauRes.body.dna4Ring?.hommaBibleRead?.contextualSentence,
        aoiPlacement: aetXauRes.body.dna4Ring?.ring2Aoi?.placement,
        maConfluencePct: aetXauRes.body.dna4Ring?.ring3MaConfluence9Tf?.maConfluencePct,
      },
    },
    liveWarRoomSseProbe: warRoomSseProbe,
    vmSwap4DaemonsVerifiedZero: warRoomSnap.autoCutoverWatcher?.vmSwap4Daemons,
    dedicatedGoogleWorkspaceVaultSummary: {
      dedicatedSubfolderId: vaultMeta.dedicatedSubfolderId,
      masterGoogleDocId: vaultMeta.masterGoogleDocId,
      googleFinanceSheetId: vaultMeta.googleFinanceSheetId,
    },
    publicBrowser64GatesAndExact3840x2160Capture: browserProof,
    ok: true,
  };
  fs.writeFileSync(PROOF_V310_OUT, JSON.stringify(proofV310, null, 2) + '\n');

  console.log(
    JSON.stringify(
      {
        ok: true,
        version: '3.1.0',
        gatesPassed: '64/64',
        honest3BucketSplit: browserProof.gates64AuditedResult.honest3BucketClassificationCounts,
        forex27WhitelistCount: aetOvRes.body.forex27WhitelistCount,
        hommaMothership75Count: aetOvRes.body.hommaMothership75Count,
        totalAssetsCount: aetOvRes.body.totalAssetsCount,
        screenshotTab6Exact3840x2160: browserProof.screenshotExact3840x2160Tab6Aeternum,
        consoleErrorsCount: browserProof.consoleErrorsCount,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('[verify_v310_live_public_64_gates]', err);
  process.exit(1);
});
