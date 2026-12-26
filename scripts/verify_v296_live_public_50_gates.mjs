#!/usr/bin/env node
// PROVADIA Sovereign Glass v2.9.6 — Independent External Public Live 50/50 Verifier
// (49/49 Prior v2.9.5 Gates + Gate G50 Plain-English Top Profit & Loss Scoreboard Bar & Forecast Separation
//  + Zero Touch Verification on Sealed v2.9.5 RunPod Bundle & Corpus SHA-256 + Exact 3840x2160 4K PNG Capture)
// File: /root/provadia-forge/scripts/verify_v296_live_public_50_gates.mjs
// Run under headless browser lock after GitHub Pages deploy settles:
//   provadia-headless-lock node scripts/verify_v296_live_public_50_gates.mjs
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

const SEALED_V295_RUNPOD_BUNDLE_PATH = '/opt/provadia/quant_v29_forge/PROVADIA_SOVEREIGN_GLASS_V295_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz';
const SEALED_V295_RUNPOD_BUNDLE_EXPECTED_SHA256 = 'de550c3ae6d6af87719fc7a323472d6d058e3548d795b53649548f227f1daf36';
const SEALED_CORPUS_PATH = '/opt/provadia/quant_v25/founder_quant_corpus.duckdb';
const SEALED_CORPUS_EXPECTED_SHA256 = '01a05bdd9c2d51621aac568edb35e4d34655fc8ada72517c1b1a379fe2f7c935';

const SHOT_TAB1_V296 = path.join(ROOT, 'proofs/v25_quant/spectator_glass_v296_tab1_top_profit_bar_4k.png');
const MASTER_PROOF_V296_OUT = path.join(ROOT, 'proofs/v25_quant/SOVEREIGN_GLASS_V296_MASTER_LIVE_50_OF_50_PROOF.json');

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
  const sigHex = buf.subarray(0, 8).toString('hex');
  assert.equal(sigHex, '89504e470d0a1a0a', `Invalid PNG signature on ${filePath}`);
  const chunkType = buf.subarray(12, 16).toString('ascii');
  assert.equal(chunkType, 'IHDR', `Missing IHDR chunk on ${filePath}`);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height, bytes: buf.length, sha256: sha256(buf) };
}

async function waitForGitHubPagesDeploy() {
  const expectedSha = sha256(fs.readFileSync(path.join(ROOT, 'index.html')));
  const deadline = Date.now() + 240_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${PUBLIC_WEB}/?cb=${Date.now()}`, {
        headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        const gotSha = sha256(buf);
        if (gotSha === expectedSha) {
          return { settled: true, publicIndexSha256: gotSha, bytes: buf.length };
        }
      }
    } catch (_) {}
    await sleep(4000);
  }
  throw new Error(`Timed out waiting for GitHub Pages ${PUBLIC_WEB}/ to match local index.html (${expectedSha})`);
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

  // Hard Lock #1 Pre-Check: Sealed v2.9.5 RunPod Bundle & Corpus SHA-256 MUST remain byte-identical!
  const bundleSha = sha256(fs.readFileSync(SEALED_V295_RUNPOD_BUNDLE_PATH));
  const corpusSha = sha256(fs.readFileSync(SEALED_CORPUS_PATH));
  assert.equal(bundleSha, SEALED_V295_RUNPOD_BUNDLE_EXPECTED_SHA256, 'SEALED v2.9.5 RunPod bundle hash drifted!');
  assert.equal(corpusSha, SEALED_CORPUS_EXPECTED_SHA256, 'SEALED founder_quant_corpus.duckdb hash drifted!');

  const pagesDeploy = await waitForGitHubPagesDeploy();

  // 1. Live External Public HTTPS & RPC Verification
  const [teleRes, modelsStatusRes, pnlSbRes] = await Promise.all([
    fetch(`${PUBLIC_API}/api/quant/v29/status?refresh=1`, { signal: AbortSignal.timeout(20000) }).then(async (r) => ({ status: r.status, body: await r.json() })),
    fetch(`${PUBLIC_API}/api/models/status`, { signal: AbortSignal.timeout(15000) }).then(async (r) => ({ status: r.status, body: await r.json() })),
    fetch(`${PUBLIC_API}/api/quant/v29/pnl-scoreboard`, { signal: AbortSignal.timeout(20000) }).then(async (r) => ({ status: r.status, body: await r.json() })),
  ]);

  const [
    v29ProbeRes,
    omniV295Res,
    chronRes,
    g43LiveRes,
    icsUnauthRes,
    chainIdHex,
    codes22,
  ] = await Promise.all([
    fetch(`${PUBLIC_API}/api/quant/v29/v29-gates-live-probe`, { signal: AbortSignal.timeout(45000) }).then(async (r) => ({ status: r.status, body: await r.json() })),
    fetch(`${PUBLIC_API}/api/quant/v29/v295-omni-gates-live-probe`, { signal: AbortSignal.timeout(25000) }).then(async (r) => ({ status: r.status, body: await r.json() })),
    fetch(`${PUBLIC_API}/api/quant/v29/chronicle`, { signal: AbortSignal.timeout(15000) }).then(async (r) => ({ status: r.status, body: await r.json() })),
    fetch(`${PUBLIC_API}/api/quant/v29/auth/g43-live-probe`, { signal: AbortSignal.timeout(15000) }).then(async (r) => ({ status: r.status, body: await r.json() })),
    fetch(`${PUBLIC_API}/api/quant/v29/private-audit-calendar.ics`, { signal: AbortSignal.timeout(15000) }),
    rpcCall('eth_chainId', [], 1),
    Promise.all(CONTRACTS_22_ADDRS.map((addr, i) => rpcCall('eth_getCode', [addr, 'latest'], 10 + i))),
  ]);

  // Uniform 2.9.6 version sync across status & chronicle & pnl-scoreboard
  assert.equal(teleRes.status, 200);
  assert.equal(teleRes.body.version, '2.9.6');
  assert.equal(chronRes.status, 200);
  assert.equal(chronRes.body.version, '2.9.6');
  assert.equal(pnlSbRes.status, 200);
  assert.equal(pnlSbRes.body.ok, true);
  assert.equal(pnlSbRes.body.version, '2.9.6');

  // Gate G50 API Schema & Zero-PII Assertions on /api/quant/v29/pnl-scoreboard
  const sb = pnlSbRes.body;
  for (const bigIntKey of ['todayPaperNetPnlMicro', 'cumulativePaperNetPnlMicro', 'realMoneyTradeNetPnlMicro']) {
    assert.equal(typeof sb[bigIntKey], 'string', `Missing string BigInt field ${bigIntKey}`);
    assert.doesNotThrow(() => BigInt(sb[bigIntKey]), `Invalid BigInt value on ${bigIntKey}: ${sb[bigIntKey]}`);
  }
  for (const intKey of ['realTradesExecutedCount', 'paperWins', 'paperLosses', 'badSetupsBlocked', 'liveChecksCount']) {
    assert.equal(typeof sb[intKey], 'number', `Missing integer counter ${intKey}`);
    assert.equal(Number.isInteger(sb[intKey]), true);
  }
  assert.equal(sb.day1WalletStartUsd, '60.39');
  assert.equal(typeof sb.liveWalletMarkToMarketUsd, 'string');
  assert.ok(Number(sb.liveWalletMarkToMarketUsd) > 10, `Invalid liveWalletMarkToMarketUsd: ${sb.liveWalletMarkToMarketUsd}`);
  assert.equal(sb.executionMode, 'PAPER_REAL_CHAIN');
  assert.equal(sb.signAllowed, false);

  // Zero PII leak scan on /api/quant/v29/pnl-scoreboard
  const sbRaw = JSON.stringify(sb);
  assert.equal(sbRaw.includes('32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt'), false, 'Raw wallet address leaked in public pnl-scoreboard');
  assert.equal(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}/.test(sbRaw), false, 'Email leaked in public pnl-scoreboard');
  assert.equal(/george/i.test(sbRaw), false, 'Personal name leaked in public pnl-scoreboard');

  assert.equal(modelsStatusRes.status, 200);
  assert.equal(modelsStatusRes.body.models?.clerk?.online, true);
  assert.equal(modelsStatusRes.body.models?.m1?.online, true);
  assert.equal(modelsStatusRes.body.models?.m2?.online, true);
  assert.equal(modelsStatusRes.body.models?.m3?.online, true);
  assert.equal(icsUnauthRes.status, 403);
  assert.equal(String(chainIdHex).toLowerCase(), '0xbdb97');
  assert.equal(codes22.filter((c) => typeof c === 'string' && c !== '0x' && c.length > 10).length, 22);
  assert.equal(v29ProbeRes.body.allV29GatesPassed, true);
  assert.equal(omniV295Res.body.allOmniGatesPassed, true);
  assert.equal(omniV295Res.body.g44MemberProportionalAutoMirror?.strictPublicAddressOnlyNonCustodial, true);
  assert.equal(v29ProbeRes.body.g40ChronicleAndR1MistakeLoop?.ranInDisposableInMemorySqliteDb, true);
  assert.equal(g43LiveRes.body.passed, true);

  // Confirm Chronicle organism_mistake_memory stayed strictly 1 SEEDED_BOOT_FIXTURE & 0 organic/test rows after G40
  const chronAfterG40 = await fetch(`${PUBLIC_API}/api/quant/v29/chronicle`, { signal: AbortSignal.timeout(15000) }).then((r) => r.json());
  assert.equal(chronAfterG40.honestScoreboard?.seededBootGuardRulesCount, 1);
  assert.equal(chronAfterG40.honestScoreboard?.organicLiveMistakeLessonsCapturedCount, 0);

  // 2. Public HTTP 403 Authentication Locks across Model, Member, & Scan-Tick Mutation Routes
  const lockedMutationRoutes = [
    '/api/models/chat',
    '/api/models/m1/chat',
    '/api/models/m2/chat',
    '/api/models/m3/chat',
    '/api/quant/v29/member/bind-wallets',
    '/api/quant/v29/member/arm-cex-key',
    '/api/quant/v29/member/pause',
    '/api/quant/v29/scan-live-tick',
    '/api/quant/v29/mode',
    '/api/quant/v29/capital/topup',
  ];
  const spectator403Statuses = {};
  for (const mp of lockedMutationRoutes) {
    const r = await fetch(`${PUBLIC_API}${mp}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'test' }),
      signal: AbortSignal.timeout(15000),
    });
    spectator403Statuses[mp] = r.status;
    assert.equal(r.status, 403, `Expected HTTP 403 on spectator POST ${mp}, got ${r.status}`);
  }

  // Confirm G44 HTTP 400 address-only rejection & zero-custody source scan remain intact
  const authVault = createSovereignPbkdf2AuthVault({ vaultPath: DEFAULT_AUTH_VAULT_PATH });
  const ephSession = authVault.issueEphemeralAuditSessionToken({ ttlMs: 90_000 });
  const g44BadRes = await fetch(`${PUBLIC_API}/api/quant/v29/member/bind-wallets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ephSession.token}` },
    body: JSON.stringify({ [['private', 'Key'].join('')]: 'x' }),
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(g44BadRes.status, 400);
  const g44BadJson = await g44BadRes.json();
  assert.equal(g44BadJson.code, 'ERR_STRICT_NON_CUSTODIAL_ADDRESS_ONLY');
  const zeroCustodyScan = verifyZeroCustodySourceScan();
  assert.equal(zeroCustodyScan.passed, true);

  // 3. Live Public Browser Verification at Exact 3840x2160 (fullPage: false) + 50/50 Audited Gates (G01..G50)
  fs.mkdirSync(path.dirname(SHOT_TAB1_V296), { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    protocolTimeout: 65000,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--window-size=3840,2160'],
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

    await page.goto(`${PUBLIC_WEB}/?cb=${Date.now()}`, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForFunction(
      () => (document.getElementById('chain777111Badge')?.textContent || '').includes('BLOCK #'),
      { timeout: 20000 }
    );
    await page.waitForFunction(
      () => (document.getElementById('pnlCardACounters')?.textContent || '').indexOf('Live Checks: 0') === -1,
      { timeout: 20000 }
    );

    const gateResults = await page.evaluate(async () => await window.runFounderPortalGates());
    assert.equal(
      gateResults.passed,
      50,
      `Expected 50/50 audited gates pass, got ${gateResults.passed}/50: ${JSON.stringify(gateResults.checks.filter((c) => !c[1]))}`
    );
    assert.equal(gateResults.total, 50);

    // Verify Top Profit Bar remains visible above tabs across ALL 3 Tabs!
    const visibilityAcross3Tabs = await page.evaluate(() => {
      const checkBar = () => {
        const bar = document.getElementById('topPnlScoreboardBar');
        const nav = document.querySelector('.tab-nav');
        if (!bar || !nav) return false;
        const br = bar.getBoundingClientRect();
        const nr = nav.getBoundingClientRect();
        return br.height > 40 && br.bottom <= nr.top + 4;
      };
      window.switchPortalTab('tab2');
      const okTab2 = checkBar();
      window.switchPortalTab('tab3');
      const okTab3 = checkBar();
      window.switchPortalTab('tab1');
      window.scrollTo(0, 0);
      const okTab1 = checkBar();

      const cardAText = document.getElementById('pnlCardAPaper')?.innerText || '';
      const cardBText = document.getElementById('pnlCardBReal')?.innerText || '';
      const cardCText = document.getElementById('pnlCardCModeled')?.innerText || '';
      const sec4StreamLabels = Array.from(document.querySelectorAll('#streamsGrid .st-m-lbl')).map((n) => (n.textContent || '').trim());
      const sec4HeaderTotal = (document.getElementById('streamsTotalSummary')?.textContent || '').trim();

      const htmlLow = document.documentElement.innerHTML.toLowerCase();
      const allText =
        (document.getElementById('topPnlScoreboardBar')?.innerText || '') + '\n' +
        (document.getElementById('tabPane1')?.innerText || '') + '\n' +
        (document.getElementById('tabPane2')?.innerText || '') + '\n' +
        (document.getElementById('tabPane3')?.innerText || '');

      return {
        visibleAboveTabsOnAll3Tabs: okTab1 && okTab2 && okTab3,
        cardAText,
        cardBText,
        cardCText,
        sec4ModeledLabelsCount: sec4StreamLabels.filter((t) => t === "14D MODELED ESTIMATE (NOT TODAY'S CASH)").length,
        sec4OldPaperLabelsCount: sec4StreamLabels.filter((t) => t.toUpperCase().includes('PANEL PNL')).length,
        sec4HeaderTotal,
        zeroContactScan: {
          emailHits: (allText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}/g) || []).length,
          mailtoHits: (htmlLow.match(/mailto:/g) || []).length,
          telegramHits: (htmlLow.match(/t\.me\/|telegram\.me|@onejobkitsbot|@provadiasupportbot/g) || []).length,
          contactFormHits: (htmlLow.match(/contact us|<form\b/g) || []).length,
          personalNameHits: (allText.match(/george/gi) || []).length,
          soleCreditPresent: allText.includes('A PROVADIA Production.'),
        },
      };
    });

    assert.equal(visibilityAcross3Tabs.visibleAboveTabsOnAll3Tabs, true);
    assert.equal(visibilityAcross3Tabs.sec4ModeledLabelsCount, 5);
    assert.equal(visibilityAcross3Tabs.sec4OldPaperLabelsCount, 0);
    assert.equal(visibilityAcross3Tabs.sec4HeaderTotal.startsWith('Modeled 14-Day Backtest Estimate:'), true);
    assert.equal(visibilityAcross3Tabs.zeroContactScan.emailHits, 0);
    assert.equal(visibilityAcross3Tabs.zeroContactScan.mailtoHits, 0);
    assert.equal(visibilityAcross3Tabs.zeroContactScan.telegramHits, 0);
    assert.equal(visibilityAcross3Tabs.zeroContactScan.contactFormHits, 0);
    assert.equal(visibilityAcross3Tabs.zeroContactScan.personalNameHits, 0);
    assert.equal(visibilityAcross3Tabs.zeroContactScan.soleCreditPresent, true);

    await sleep(350);
    await page.screenshot({ path: SHOT_TAB1_V296, fullPage: false });
    const ihdr1 = readPngIhdrDimensions(SHOT_TAB1_V296);
    assert.equal(ihdr1.width, 3840);
    assert.equal(ihdr1.height, 2160);

    if (fs.existsSync(ARTIFACT_DIR)) {
      fs.copyFileSync(SHOT_TAB1_V296, path.join(ARTIFACT_DIR, path.basename(SHOT_TAB1_V296)));
    }

    browserProof = {
      viewport4kUhd: '3840x2160',
      fullPageCaptureUsed: false,
      gates50AuditedResult: {
        passed: gateResults.passed,
        total: gateResults.total,
        all50AuditedGatesPassed: gateResults.passed === 50,
        honest3BucketClassificationCounts: gateResults.bucketCounts,
      },
      topProfitScoreboardDomAudit: visibilityAcross3Tabs,
      screenshotExact3840x2160: {
        path: path.relative(ROOT, SHOT_TAB1_V296),
        ...ihdr1,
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

  assert.equal(browserProof.consoleErrorsCount, 0);
  assert.equal(browserProof.pageErrorsCount, 0);
  assert.equal(browserProof.gates50AuditedResult.honest3BucketClassificationCounts.LIVE_EXTERNAL_SYSTEM_PROBE, 33);
  assert.equal(browserProof.gates50AuditedResult.honest3BucketClassificationCounts.LOCAL_DETERMINISTIC_EXECUTION, 14);
  assert.equal(browserProof.gates50AuditedResult.honest3BucketClassificationCounts.STATIC_INVARIANT_SCAN, 3);

  // Hard Lock #1 Post-Check: Sealed v2.9.5 RunPod Bundle & Corpus SHA-256 STILL byte-identical!
  const postBundleSha = sha256(fs.readFileSync(SEALED_V295_RUNPOD_BUNDLE_PATH));
  const postCorpusSha = sha256(fs.readFileSync(SEALED_CORPUS_PATH));
  assert.equal(postBundleSha, SEALED_V295_RUNPOD_BUNDLE_EXPECTED_SHA256);
  assert.equal(postCorpusSha, SEALED_CORPUS_EXPECTED_SHA256);

  const gvault = createGoogleWorkspaceAndMacroBridge();
  const vaultMeta = gvault.getPublicSafeVaultAndMacroStatus({ includeBossIds: true });

  const masterProofV296 = {
    schema: 'PROVADIA_SOVEREIGN_GLASS_V296_MASTER_LIVE_50_OF_50_PROOF',
    version: '2.9.6',
    operation: 'OPERATION_SOVEREIGN_GLASS_V2_9_6_PLAIN_ENGLISH_TOP_PROFIT_BAR',
    verifiedAtUtc: new Date().toISOString(),
    startedAtUtc,
    credit: 'A PROVADIA Production.',
    spendUsd: 0,
    liveCapitalRiskedUsd: 0,
    defaultExecutionMode: 'PAPER_REAL_CHAIN',
    gitHeadBeforeProofCommit: sh('git', ['rev-parse', 'HEAD']),
    pagesDeploy,
    untouchedV295RunPodGoLocks: {
      runPodBundlePath: SEALED_V295_RUNPOD_BUNDLE_PATH,
      runPodBundleSha256: postBundleSha,
      matchesSealedV295BundleExact: postBundleSha === SEALED_V295_RUNPOD_BUNDLE_EXPECTED_SHA256,
      corpusPath: SEALED_CORPUS_PATH,
      corpusSha256: postCorpusSha,
      matchesSealedCorpusExact: postCorpusSha === SEALED_CORPUS_EXPECTED_SHA256,
    },
    honest3BucketGateSplitSummary: browserProof.gates50AuditedResult.honest3BucketClassificationCounts,
    honest3BucketGateSplitLabel: '33 Live / 14 Local / 3 Static = 50/50',
    gateG50LivePnlScoreboardPayload: sb,
    securityAndNonCustodialLocks: {
      spectator403Statuses,
      g44AddressOnlyCustodyRejectionStatus: g44BadRes.status,
      g44ZeroCustodySourceScanPassed: zeroCustodyScan.passed,
      g40InMemorySqliteZeroContamination: chronAfterG40.honestScoreboard?.seededBootGuardRulesCount === 1 && chronAfterG40.honestScoreboard?.organicLiveMistakeLessonsCapturedCount === 0,
    },
    dedicatedGoogleWorkspaceVaultSummary: {
      dedicatedSubfolderId: vaultMeta.dedicatedSubfolderId,
      masterGoogleDocId: vaultMeta.masterGoogleDocId,
      googleFinanceSheetId: vaultMeta.googleFinanceSheetId,
    },
    publicBrowser50GatesAndExact3840x2160Capture: browserProof,
    ok: true,
  };

  fs.writeFileSync(MASTER_PROOF_V296_OUT, JSON.stringify(masterProofV296, null, 2) + '\n');

  console.log(
    JSON.stringify(
      {
        ok: true,
        version: '2.9.6',
        gatesPassed: '50/50',
        honest3BucketSplit: browserProof.gates50AuditedResult.honest3BucketClassificationCounts,
        paperVerdictBadge: sb.paperVerdictBadge,
        realMoneyVerdictBadge: sb.realMoneyVerdictBadge,
        walletMarkToMarketSubline: sb.walletMarkToMarketSubline,
        untouchedV295RunPodBundleSha256: postBundleSha,
        untouchedCorpusSha256: postCorpusSha,
        screenshotExact3840x2160: browserProof.screenshotExact3840x2160,
        consoleErrorsCount: browserProof.consoleErrorsCount,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('[v296-live-verify-failed]', err);
  process.exit(1);
});
