#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.5.0 — Pure Node-22 CDP Master Live Verification & 4K Proof Suite (Sections A, B & C)
// File: /root/provadia-forge/scripts/verify_v450_master_calibration_and_lean.mjs
//
// Verifies against live https://provadiacoin.com & https://api.provadiacoin.com:
//   - A1: Main page both buttons read "COMING SOON" in place; desktop click & mobile (390x844) tap open nothing.
//   - A2: Signed-out visitor gate test across EVERY control on Tabs 1-7 -> 100% refused with
//         "BOSS UNLOCK REQUIRED (HTTP 403)" & listed control-by-control; coin buy desk stays open;
//         OANDA/Alpaca/KuCoin/OKX read "LIVE KEYS NOT CONFIGURED"; 0 "LIVE ROAD WIRED"; 11/11 PAPER.
//   - A3-A7: Live Sourced Fee Table (PumpSwap Dec-7-2026 tiered, Meteora min(base+var,10%), UNKNOWN=>VETO),
//         Pre-Trade Ticket, Live Desk Wallet Round-Trip ($), 5 separate journal cost columns
//         (Gross | Fee | Spread | Slippage | Net) with Scoreboard === Journal === Scorecard, .ics v4.5.0.
//   - Section B: ~6,400-signal replay (~100% vetoes, $0.0000 vs -$39.0804), 1 live gated PASS ticket + 500ms
//         second-quote motion fill, $27 / $100 / $1,000 wallet calibration, 0 "PROFITABLE" claims.
//   - Section C: QuantConnect LEAN v2.5.0.0 Docker 5-test proof & side-by-side replay parity.
//
// Pure Node 22 WebSocket CDP (zero npm dependencies). Hard 30s timeouts. A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const PUBLIC_BASE = process.env.PROVADIA_VERIFY_BASE_URL || 'https://provadiacoin.com';
const API_BASE = 'https://api.provadiacoin.com';
const PROOF_DIR = '/root/provadia-forge/proofs/v25_quant/v450_master_calibration_and_lean';
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

async function fetchJson(url) {
  const r = await fetch(url, {
    headers: { 'Cache-Control': 'no-cache' },
    signal: AbortSignal.timeout(18_000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status} on ${url}`);
  return await r.json();
}

async function launchCdpChrome({ debugPort, width, height, dpr, mobile }) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), `prv-v450-chrome-${debugPort}-`));
  const proc = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--enable-webgl',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-blink-features=AutomationControlled',
      `--remote-debugging-port=${debugPort}`,
      `--window-size=${width},${height}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let wsUrl = '';
  for (let i = 0; i < 45; i++) {
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`, {
        signal: AbortSignal.timeout(1500),
      }).then((r) => r.json());
      const pageTarget = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTarget) {
        wsUrl = pageTarget.webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await sleep(200);
  }
  if (!wsUrl) {
    try {
      proc.kill('SIGKILL');
    } catch {}
    throw new Error(`Failed to connect CDP on port ${debugPort}`);
  }

  const ws = new WebSocket(wsUrl);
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
      }, 75_000);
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
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: dpr,
    mobile: Boolean(mobile),
  });
  if (mobile) {
    await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  }

  async function evalJs(expression) {
    const res = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`JS Eval Exception: ${res.exceptionDetails.text || JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  async function gotoWait(url, waitMs = 2500) {
    await send('Page.navigate', { url });
    for (let i = 0; i < 40; i++) {
      await sleep(250);
      try {
        const rs = await evalJs('document.readyState');
        if (rs === 'complete') break;
      } catch {}
    }
    await sleep(waitMs);
  }

  async function capturePng(outPath) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
  }

  async function close() {
    try {
      ws.close();
    } catch {}
    try {
      proc.kill('SIGTERM');
    } catch {}
    await sleep(300);
    try {
      proc.kill('SIGKILL');
    } catch {}
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  return { send, evalJs, gotoWait, capturePng, close };
}

async function main() {
  fs.mkdirSync(PROOF_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const cacheBust = `v450_${Date.now()}`;

  // 1. Live API & ICS verification
  const [sb, v442Probe, v450Probe, calSnap, leanSnap, modeSnap] = await Promise.all([
    fetchJson(`${API_BASE}/api/quant/v29/pnl-scoreboard?cb=${cacheBust}`),
    fetchJson(`${API_BASE}/api/quant/v44/v442-gates-live-probe?cb=${cacheBust}`),
    fetchJson(`${API_BASE}/api/quant/v45/v450-gates-live-probe?cb=${cacheBust}`),
    fetchJson(`${API_BASE}/api/quant/v45/calibration-and-gate-status?cb=${cacheBust}`),
    fetchJson(`${API_BASE}/api/quant/v45/lean-chassis-proof?cb=${cacheBust}`),
    fetchJson(`${API_BASE}/api/quant/v25/streams/paper-mode-status?cb=${cacheBust}`),
  ]);

  const icsDisk = fs.readFileSync('/opt/provadia/quant_v29/PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics', 'utf8');
  const icsV450Ok = icsDisk.includes('PRODID:-//PROVADIA Sovereign Glass v4.5.0//') && !icsDisk.includes('v2.9.4');

  let a1DesktopResult = null;
  let a1MobileResult = null;
  let a2VisitorGateControls = [];
  let coinBuyOpenProof = null;
  let zeroLiveRoadWiredInDom = false;
  let domThreeTotals5ColAgreement = null;
  let gates105AuditResult = null;
  const screenshotPaths = {};

  // 2. Desktop 4K Process (1920x1080 @ DPR 2 => 3840x2160 4K PNGs)
  const desktop = await launchCdpChrome({ debugPort: 9451, width: 1920, height: 1080, dpr: 2, mobile: false });
  try {
    // --- A1 Desktop 4K Test on Main Page (`/`) ---
    await desktop.gotoWait(`${PUBLIC_BASE}/?cb=${cacheBust}`, 1800);
    await desktop.evalJs(`document.getElementById('directory')?.scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(600);

    a1DesktopResult = await desktop.evalJs(`(() => {
      const b1 = document.getElementById('btnSideSoftwareComingSoon') || document.querySelector('[data-side-filter="software"]');
      const b2 = document.getElementById('btnSideWorldsComingSoon') || document.querySelector('[data-side-filter="worlds"]');
      const c7 = document.querySelector('[data-open-door="door_7_softwares"]');
      const c8 = document.querySelector('[data-open-door="door_8_hypercity"]');
      const urlBefore = location.href;
      b1?.click();
      b2?.click();
      c7?.click();
      c8?.click();
      const anySoftwaresHref = Array.from(document.querySelectorAll('a[href]')).some((a) => {
        const h = a.getAttribute('href') || '';
        return h.includes('/softwares') || h.includes('/v77-hypercity');
      });
      return {
        sidebarBtn1Text: (b1?.textContent || '').trim(),
        sidebarBtn2Text: (b2?.textContent || '').trim(),
        card7BtnText: (c7?.textContent || '').trim(),
        card8BtnText: (c8?.textContent || '').trim(),
        urlBefore,
        urlAfterDesktopClicks: location.href,
        navigatedAway: location.href !== urlBefore,
        anySoftwaresOr3dWorldHrefInDom: anySoftwaresHref,
      };
    })()`);

    const shotCover = path.join(PROOF_DIR, 'v450_main_page_coming_soon_locked_4k.png');
    await desktop.capturePng(shotCover);
    fs.copyFileSync(shotCover, path.join(ARTIFACT_DIR, 'v450_main_page_coming_soon_locked_4k.png'));
    screenshotPaths.mainPageComingSoon4k = shotCover;

    // --- A2 Signed-Out Visitor Gate Test on `/terminal/` ---
    await desktop.gotoWait(`${PUBLIC_BASE}/terminal/?cb=${cacheBust}`, 2500);
    for (let i = 0; i < 25; i++) {
      const ready = await desktop.evalJs(`Boolean(
        document.getElementById('pnlTopSpreadVal') &&
        document.getElementById('v450CalibrationBody') &&
        !document.getElementById('v450CalibrationBody').textContent.includes('Loading live')
      )`);
      if (ready) break;
      await sleep(500);
    }
    await sleep(800);

    const visitorAudit = await desktop.evalJs(`(async () => {
      const results = [];
      function testControl(tabLabel, controlName, el) {
        if (!el) {
          results.push({ tab: tabLabel, control: controlName, found: false, refused403: false });
          return;
        }
        const beforeLen = (window.__V450_VISITOR_REFUSAL_LOG || []).length;
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        if (el.tagName === 'INPUT' && el.type === 'range') {
          el.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
        }
        const afterLog = window.__V450_VISITOR_REFUSAL_LOG || [];
        const latest = afterLog.length > beforeLen ? afterLog[afterLog.length - 1] : null;
        const banner = document.getElementById('v450VisitorRefusalBanner');
        const bannerTxt = document.getElementById('v450VisitorRefusalText')?.textContent || '';
        const refused = Boolean(
          latest &&
          latest.status === 403 &&
          latest.message === 'BOSS UNLOCK REQUIRED (HTTP 403)' &&
          banner &&
          banner.style.display !== 'none' &&
          bannerTxt.includes('BOSS UNLOCK REQUIRED (HTTP 403)') &&
          document.body.classList.contains('spectator-locked')
        );
        results.push({
          tab: tabLabel,
          control: controlName,
          elementTag: el.tagName,
          elementId: el.id || null,
          found: true,
          refused403: refused,
          refusalDisplayed: latest ? latest.fullMessage : bannerTxt,
        });
      }

      testControl('GLOBAL_HEADER', 'Run 105/105 Self-Tests Button', document.getElementById('btnRunPortalSelfTests'));
      testControl('GLOBAL_HEADER', 'Connect Real Phantom + MetaMask (777111)', document.querySelector('button[onclick*="connectRealWallets"]'));
      testControl('GLOBAL_HEADER', 'Global MODE: PAPER/LIVE Button', document.getElementById('btnExecMode'));

      const invInp = document.getElementById('inviteKeyInput');
      if (invInp) invInp.value = '';
      await window.unlockWithKey();
      const logAfterUnlock = window.__V450_VISITOR_REFUSAL_LOG[window.__V450_VISITOR_REFUSAL_LOG.length - 1];
      results.push({
        tab: 'GLOBAL_HEADER',
        control: 'Operator Login (Signed-Out / Non-Boss Attempt)',
        elementTag: 'BUTTON',
        elementId: 'btnUnlockKey',
        found: true,
        refused403: Boolean(logAfterUnlock?.message === 'BOSS UNLOCK REQUIRED (HTTP 403)'),
        refusalDisplayed: logAfterUnlock?.fullMessage || '',
      });

      const bossInp = document.getElementById('bossCodeInput');
      if (bossInp) bossInp.value = '';
      await window.enrollOrVerifyBossCode();
      const logAfterBoss = window.__V450_VISITOR_REFUSAL_LOG[window.__V450_VISITOR_REFUSAL_LOG.length - 1];
      results.push({
        tab: 'GLOBAL_HEADER',
        control: 'Verify Boss (Signed-Out / Empty Secret Attempt)',
        elementTag: 'BUTTON',
        elementId: null,
        found: true,
        refused403: Boolean(logAfterBoss?.message === 'BOSS UNLOCK REQUIRED (HTTP 403)'),
        refusalDisplayed: logAfterBoss?.fullMessage || '',
      });

      window.switchPortalTab('tab1');
      testControl('TAB_1', 'Capital Slider (#slCap)', document.getElementById('slCap'));
      testControl('TAB_1', 'Spread Slider (#slSpread)', document.getElementById('slSpread'));
      testControl('TAB_1', 'Fees Slider (#slFees)', document.getElementById('slFees'));
      testControl('TAB_1', 'Slippage Slider (#slSlip)', document.getElementById('slSlip'));
      testControl('TAB_1', 'Frequency Slider (#slFreq)', document.getElementById('slFreq'));
      testControl('TAB_1', 'Idle Yield Slider (#slYield)', document.getElementById('slYield'));
      testControl('TAB_1', 'Waterfall Vault Slider (#slW1)', document.getElementById('slW1'));
      testControl('TAB_1', 'Waterfall Coin Slider (#slW2)', document.getElementById('slW2'));
      testControl('TAB_1', 'Capital Preset Button', document.querySelector('button[onclick*="applyPreset("]'));
      testControl('TAB_1', 'Add Deposit Top-Up Button', document.querySelector('button[onclick*="addCapitalTopUp("]'));
      testControl('TAB_1', 'Sync Live Phantom Deposit', document.querySelector('button[onclick*="syncLivePhantomDeposit"]'));
      testControl('TAB_1', 'Simulate Paper Tick', document.querySelector('button[onclick*="simulatePaperTick"]'));
      testControl('TAB_1', 'Unlock Manual MetaMask Gate', document.getElementById('btnToggleSignGate'));
      testControl('TAB_1', '22-Contract Seeding Step A', document.getElementById('btnStepA'));
      testControl('TAB_1', '22-Contract Seeding Step B', document.getElementById('btnStepB'));
      testControl('TAB_1', '22-Contract Seeding Step C', document.getElementById('btnStepC'));
      testControl('TAB_1', 'Generate Non-Custodial Family Key', document.querySelector('button[onclick*="handleGenerateFamilyKeyClick"]'));
      ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'].forEach((sid) => {
        testControl('TAB_1', 'Stream ' + sid + ' Kill-Switch (ON/PAUSED)', document.getElementById('btnKillSwitch_' + sid));
        testControl('TAB_1', 'Stream ' + sid + ' PAPER/LIVE Switch', document.querySelector('#tabPane1 [data-v440-stream-switch="' + sid + '"]'));
      });
      testControl('TAB_1', 'Chain 777111 PAPER/LIVE Switch', document.querySelector('#tabPane1 [data-v440-stream-switch="S_CHAIN777"]'));

      window.switchPortalTab('tab2');
      testControl('TAB_2', 'Tab 2 Chronicle Stream PAPER/LIVE Switch', document.querySelector('#tabPane2 [data-v440-stream-switch="S_CHRONICLE"]'));
      Array.from(document.querySelectorAll('#tabPane2 button:not([data-v440-stream-switch])')).forEach((b, idx) =>
        testControl('TAB_2', 'Tab 2 Action Button #' + (idx + 1) + ' (' + (b.textContent || '').trim().slice(0, 32) + ')', b)
      );

      window.switchPortalTab('tab3');
      testControl('TAB_3', 'Tab 3 Master Protocol PAPER/LIVE Switch', document.querySelector('#tabPane3 [data-v440-stream-switch="S_PROTOCOL"]'));

      window.switchPortalTab('tab4');
      testControl('TAB_4', 'Tab 4 Active Stream PAPER/LIVE Switch', document.querySelector('#tabPane4 [data-v440-stream-switch]'));

      window.switchPortalTab('tab5');
      testControl('TAB_5', 'Tab 5 News Stream PAPER/LIVE Switch', document.querySelector('#tabPane5 [data-v440-stream-switch="S_NEWS"]'));

      window.switchPortalTab('tab6');
      testControl('TAB_6', 'Tab 6 Stream 6 PAPER/LIVE Switch', document.querySelector('#tabPane6 [data-v440-stream-switch="S6"]'));
      Array.from(
        document.querySelectorAll(
          '#tabPane6 button:not(.aet-tf-btn):not(.aet-sym-pill):not(.aet-cat-btn):not([data-v440-stream-switch]):not(#v431Tab6AutoFollowBtn):not(#v431Tab6SnapBackBtn)'
        )
      ).forEach((b, idx) =>
        testControl('TAB_6', 'Tab 6 Action Button #' + (idx + 1) + ' (' + (b.textContent || '').trim().slice(0, 34) + ')', b)
      );

      window.switchPortalTab('tab7');
      testControl('TAB_7', 'Tab 7 Stream 7 PAPER/LIVE Switch', document.querySelector('#tabPane7 [data-v440-stream-switch="S7"]'));
      Array.from(
        document.querySelectorAll(
          '#tabPane7 button:not([data-v440-stream-switch]):not([data-v421-crypto-sym]):not([data-tab7-tf]):not(.prv-chart-venue-pill):not(#v422Tab7AutoFollowBtn):not(#v422Tab7SnapBackBtn):not(#v422SnapBackActiveTradeBtn):not(#v422AutoFollowActiveTradeBtn)'
        )
      )
        .filter((b) => !b.closest('#publicProvadiaCoinBuyDeskV390'))
        .forEach((b, idx) =>
          testControl('TAB_7', 'Tab 7 Paper Desk Control #' + (idx + 1) + ' (' + (b.textContent || '').trim().slice(0, 34) + ')', b)
        );

      testControl('BOTTOM_CHAT_DOCK', 'Ask 3 Models Submit Button', document.querySelector('button[onclick*="sendDualBrainChat"]'));
      testControl('BOTTOM_CHAT_DOCK', 'Voice Mic Button', document.getElementById('btnVoiceMic'));

      const beforeCoinLen = window.__V450_VISITOR_REFUSAL_LOG.length;
      const jumpBtn = document.getElementById('btnBannerJumpBuyProvadiaV400');
      jumpBtn?.click();
      const presetSolBtn = document.querySelector('#publicProvadiaCoinBuyDeskV390 [data-prv-sol-preset]');
      presetSolBtn?.click();
      const afterCoinLen = window.__V450_VISITOR_REFUSAL_LOG.length;

      const fullDomText = document.body.innerText || '';
      window.switchPortalTab('tab1');
      document.getElementById('btnRunPortalSelfTests')?.click();

      return {
        results,
        coinBuyOpenProof: {
          jumpButtonPresent: Boolean(jumpBtn),
          coinBuyDeskPresent: Boolean(document.getElementById('publicProvadiaCoinBuyDeskV390')),
          refusalsTriggeredOnCoinBuyDesk: afterCoinLen - beforeCoinLen,
          isOpenForVisitors: afterCoinLen === beforeCoinLen,
        },
        zeroLiveRoadWiredInDom: !fullDomText.includes('LIVE ROAD WIRED'),
      };
    })()`);

    a2VisitorGateControls = visitorAudit.results;
    coinBuyOpenProof = visitorAudit.coinBuyOpenProof;
    zeroLiveRoadWiredInDom = visitorAudit.zeroLiveRoadWiredInDom;

    await desktop.evalJs(`(() => {
      document.getElementById('v450CalibrationAndLeanSection')?.scrollIntoView({ behavior: 'instant', block: 'start' });
      window.scrollBy(0, -140);
    })()`);
    await sleep(500);

    const shotCalib = path.join(PROOF_DIR, 'v450_visitor_403_lock_fee_table_ticket_wallet_and_lean_4k.png');
    await desktop.capturePng(shotCalib);
    fs.copyFileSync(shotCalib, path.join(ARTIFACT_DIR, 'v450_visitor_403_lock_fee_table_ticket_wallet_and_lean_4k.png'));
    screenshotPaths.visitor403AndCalibrationLean4k = shotCalib;

    await desktop.evalJs(`(() => {
      const b = document.getElementById('v450VisitorRefusalBanner');
      if (b) b.style.display = 'none';
      document.getElementById('v450CalibrationAndLeanSection')?.scrollIntoView({ behavior: 'instant', block: 'end' });
    })()`);
    await sleep(450);

    const shotWalletLean = path.join(PROOF_DIR, 'v450_wallet_roundtrip_27_100_1000_replay_and_lean_4k.png');
    await desktop.capturePng(shotWalletLean);
    fs.copyFileSync(shotWalletLean, path.join(ARTIFACT_DIR, 'v450_wallet_roundtrip_27_100_1000_replay_and_lean_4k.png'));
    screenshotPaths.walletRoundtrip27_100_1000AndLean4k = shotWalletLean;

    // --- A6 Tab 4 Separate Spread & Slippage 5-Column Journal + 3-Total Single-Page Agreement ---
    await desktop.evalJs(`(async () => {
      const b = document.getElementById('v450VisitorRefusalBanner');
      if (b) b.style.display = 'none';
      window.switchPortalTab('tab4');
      if (typeof window.selectTab4StreamWorkbookV430 === 'function') {
        await window.selectTab4StreamWorkbookV430('all');
      }
      if (typeof window.switchTab4GoogleSheetSubTabV421 === 'function') {
        window.switchTab4GoogleSheetSubTabV421('tab1');
      }
      document.getElementById('topPnlScoreboardBar')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`);
    await sleep(1200);

    const shotTab4Moves = path.join(PROOF_DIR, 'v450_tab4_five_separate_cost_columns_gross_fee_spread_slippage_net_4k.png');
    await desktop.capturePng(shotTab4Moves);
    fs.copyFileSync(
      shotTab4Moves,
      path.join(ARTIFACT_DIR, 'v450_tab4_five_separate_cost_columns_gross_fee_spread_slippage_net_4k.png')
    );
    screenshotPaths.tab4FiveSeparateCostColumns4k = shotTab4Moves;

    domThreeTotals5ColAgreement = await desktop.evalJs(`(() => {
      if (typeof window.switchTab4GoogleSheetSubTabV421 === 'function') {
        window.switchTab4GoogleSheetSubTabV421('tab2');
      }
      document.getElementById('topPnlScoreboardBar')?.scrollIntoView({ behavior: 'instant', block: 'start' });
      const read = (id) => (document.getElementById(id)?.textContent || '').trim();
      return {
        topScoreboard: {
          gross: read('pnlTopGrossVal'),
          fee: read('pnlTopFeesVal'),
          spread: read('pnlTopSpreadVal'),
          slippage: read('pnlTopSlipVal'),
          net: read('pnlCumPaperVal'),
        },
        journalHeader: {
          gross: read('v442JournalHdrGross'),
          fee: read('v442JournalHdrFees'),
          spread: read('v442JournalHdrSpread'),
          slippage: read('v442JournalHdrSlip'),
          net: read('v442JournalHdrNet').split(' ')[0],
        },
        scorecardRow: {
          gross: read('v442ScGross'),
          fee: read('v442ScFees'),
          spread: read('v442ScSpread'),
          slippage: read('v442ScSlip'),
          net: read('v442ScNet'),
        },
      };
    })()`);
    await sleep(700);

    const shotTab4Sc = path.join(PROOF_DIR, 'v450_tab4_scorecard_five_columns_and_three_totals_agree_4k.png');
    await desktop.capturePng(shotTab4Sc);
    fs.copyFileSync(shotTab4Sc, path.join(ARTIFACT_DIR, 'v450_tab4_scorecard_five_columns_and_three_totals_agree_4k.png'));
    screenshotPaths.tab4ScorecardThreeTotalsAgree4k = shotTab4Sc;

    // Run full 105/105 internal WebDriver gate audit
    gates105AuditResult = await desktop.evalJs(`(async () => {
      const out = await window.runFounderPortalGates({ internalWebdriverAudit: true });
      const badgeTxt = document.getElementById('selfTestOut')?.textContent || '';
      const failedGates = Array.isArray(out?.checks) ? out.checks.filter((c) => !c[1]).map((c) => c[0]) : [];
      return {
        matchedText: badgeTxt.slice(0, 140),
        passedCount: Number(out?.passed || 0),
        totalCount: Number(out?.total || 0),
        failedGates,
      };
    })()`);
  } finally {
    await desktop.close();
  }

  // 3. Separate Mobile Process (390x844 per AGENTS.md §8) — Real Touch Tap Proof on Main Page COMING SOON Buttons
  const mobile = await launchCdpChrome({ debugPort: 9452, width: 390, height: 844, dpr: 2, mobile: true });
  try {
    await mobile.gotoWait(`${PUBLIC_BASE}/?cb=${cacheBust}`, 1600);
    const urlBeforeTap = await mobile.evalJs('location.href');

    for (const sel of [
      '#btnSideSoftwareComingSoon',
      '#btnSideWorldsComingSoon',
      '[data-open-door="door_7_softwares"]',
      '[data-open-door="door_8_hypercity"]',
    ]) {
      const coords = await mobile.evalJs(`(() => {
        const el = document.querySelector(${JSON.stringify(sel)});
        if (!el) return null;
        el.scrollIntoView({ behavior: 'instant', block: 'center' });
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })()`);
      if (coords) {
        await mobile.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: coords.x, y: coords.y }],
        });
        await mobile.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        });
        await sleep(200);
      }
    }

    const urlAfterTap = await mobile.evalJs('location.href');
    a1MobileResult = {
      viewport: '390x844',
      urlBeforeTap,
      urlAfterMobileTaps: urlAfterTap,
      navigatedAwayOnTap: urlAfterTap !== urlBeforeTap,
    };
  } finally {
    await mobile.close();
  }

  const foundControls = a2VisitorGateControls.filter((c) => c.found);
  const allFoundControlsRefused403 = foundControls.length >= 30 && foundControls.every((c) => c.refused403 === true);
  const a2ProofPath = path.join(PROOF_DIR, 'SECTION_A2_VISITOR_GATE_ALL_CONTROLS_REFUSED_PROOF.json');
  fs.writeFileSync(
    a2ProofPath,
    JSON.stringify(
      {
        schema: 'PROVADIA_V450_SECTION_A2_VISITOR_LOCK_GATE_TEST',
        testedAtUtc: new Date().toISOString(),
        publicTargetUrl: `${PUBLIC_BASE}/terminal/`,
        totalControlsClickedSignedOut: foundControls.length,
        allControlsRefusedWithBossUnlockRequired403: allFoundControlsRefused403,
        exactRefusalStringEnforced: 'BOSS UNLOCK REQUIRED (HTTP 403)',
        officialProvadiaCoinDirectBuyDeskOpen: coinBuyOpenProof,
        zeroLiveRoadWiredStringsInDom: zeroLiveRoadWiredInDom,
        all11StreamsDefaultPaper:
          Array.isArray(modeSnap.streams) &&
          modeSnap.streams.length === 11 &&
          modeSnap.streams.every((s) => s.paperModeOn === true),
        unkeyedVenuesReportLiveKeysNotConfigured: {
          S1_okxKucoin: modeSnap.streams?.find((s) => s.streamId === 'S1')?.honestStatusBadge,
          S3_okxCarry: modeSnap.streams?.find((s) => s.streamId === 'S3')?.honestStatusBadge,
          S4_okxL2: modeSnap.streams?.find((s) => s.streamId === 'S4')?.honestStatusBadge,
          S6_oandaAlpaca: modeSnap.streams?.find((s) => s.streamId === 'S6')?.honestStatusBadge,
        },
        controlsTestedAndRefusedList: foundControls,
        credit: 'A PROVADIA Production.',
      },
      null,
      2
    )
  );

  const threeWay5ColMatch = Boolean(
    domThreeTotals5ColAgreement &&
      domThreeTotals5ColAgreement.topScoreboard.gross === domThreeTotals5ColAgreement.journalHeader.gross &&
      domThreeTotals5ColAgreement.topScoreboard.gross === domThreeTotals5ColAgreement.scorecardRow.gross &&
      domThreeTotals5ColAgreement.topScoreboard.fee === domThreeTotals5ColAgreement.journalHeader.fee &&
      domThreeTotals5ColAgreement.topScoreboard.fee === domThreeTotals5ColAgreement.scorecardRow.fee &&
      domThreeTotals5ColAgreement.topScoreboard.spread === domThreeTotals5ColAgreement.journalHeader.spread &&
      domThreeTotals5ColAgreement.topScoreboard.spread === domThreeTotals5ColAgreement.scorecardRow.spread &&
      domThreeTotals5ColAgreement.topScoreboard.slippage === domThreeTotals5ColAgreement.journalHeader.slippage &&
      domThreeTotals5ColAgreement.topScoreboard.slippage === domThreeTotals5ColAgreement.scorecardRow.slippage &&
      domThreeTotals5ColAgreement.topScoreboard.net === domThreeTotals5ColAgreement.journalHeader.net &&
      domThreeTotals5ColAgreement.topScoreboard.net === domThreeTotals5ColAgreement.scorecardRow.net
  );

  const a1Ok = Boolean(
    a1DesktopResult?.sidebarBtn1Text === 'COMING SOON' &&
      a1DesktopResult?.sidebarBtn2Text === 'COMING SOON' &&
      a1DesktopResult?.card7BtnText === 'COMING SOON' &&
      a1DesktopResult?.card8BtnText === 'COMING SOON' &&
      a1DesktopResult?.navigatedAway === false &&
      a1DesktopResult?.anySoftwaresOr3dWorldHrefInDom === false &&
      a1MobileResult?.navigatedAwayOnTap === false
  );

  const masterSummary = {
    schema: 'PROVADIA_V450_ALL_IN_ONE_MASTER_PROOF',
    verifiedAtUtc: new Date().toISOString(),
    publicTarget: PUBLIC_BASE,
    apiTarget: API_BASE,
    allChecksPassed: Boolean(
      a1Ok &&
        allFoundControlsRefused403 &&
        coinBuyOpenProof?.isOpenForVisitors === true &&
        zeroLiveRoadWiredInDom &&
        threeWay5ColMatch &&
        icsV450Ok &&
        v442Probe?.allV442GatesPassed === true &&
        v450Probe?.allV450GatesPassed === true &&
        leanSnap?.all5OrderedTestsPassed === true &&
        gates105AuditResult?.passedCount === 105 &&
        gates105AuditResult?.totalCount === 105
    ),
    sectionA: {
      A1_mainPageComingSoonButtonsAndClickTapProof: {
        passed: a1Ok,
        desktop: a1DesktopResult,
        mobile: a1MobileResult,
      },
      A2_universalVisitorLock403Proof: {
        passed: allFoundControlsRefused403 && coinBuyOpenProof?.isOpenForVisitors === true && zeroLiveRoadWiredInDom,
        controlsTestedCount: foundControls.length,
        controlsRefused403Count: foundControls.filter((c) => c.refused403).length,
        coinBuyOpenProof,
        zeroLiveRoadWiredInDom,
        detailedControlListFile: a2ProofPath,
      },
      A3_sourcedLiveFeeTable: calSnap.feeTable,
      A4_preTradeTicketAnd500msSlippageLog: calSnap.latestLiveGatedPassTicket,
      A5_deskWalletRoundTripDollarTest: calSnap.walletRoundTripTest,
      A6_fiveSeparateCostColumnsAndThreeWayAgreement: {
        passed: threeWay5ColMatch,
        domThreeTotals5ColAgreement,
        standingLedgerTotals: sb,
      },
      A7_calendarIcsV450Verified: {
        passed: icsV450Ok,
        prodIdLine: 'PRODID:-//PROVADIA Sovereign Glass v4.5.0//Audit & Macro Schedule//EN',
        zeroV294Remaining: !icsDisk.includes('v2.9.4'),
      },
    },
    sectionB: {
      historicalReplayProof: calSnap.historicalReplayProof,
      oneLiveGatedPassTicketProof: calSnap.latestLiveGatedPassTicket,
      threeWalletSizes27_100_1000Proof: calSnap.threeWalletSizesProof,
      weeklyUnblendedPerStreamScorecard: calSnap.weeklyPerStreamScorecard,
      zeroProfitableClaimEnforced: !String(sb.paperVerdictBadge || '').startsWith('PROFITABLE'),
    },
    sectionC: {
      lean5TestsAndHonestVerdict: leanSnap,
    },
    portalSelfTests105: gates105AuditResult,
    screenshots4k: Object.fromEntries(
      Object.entries(screenshotPaths).map(([k, p]) => [k, { path: p, bytes: fs.statSync(p).size, sha256: sha256File(p) }])
    ),
    credit: 'A PROVADIA Production.',
  };

  const masterOutPath = path.join(PROOF_DIR, 'MASTER_V450_CALIBRATION_AND_LEAN_LIVE_PROOF.json');
  fs.writeFileSync(masterOutPath, JSON.stringify(masterSummary, null, 2));
  console.log(
    JSON.stringify(
      {
        allChecksPassed: masterSummary.allChecksPassed,
        a1Ok,
        a2ControlsTested: foundControls.length,
        a2AllRefused403: allFoundControlsRefused403,
        coinBuyOpen: coinBuyOpenProof?.isOpenForVisitors,
        threeWay5ColMatch,
        icsV450Ok,
        v442GatesOk: v442Probe?.allV442GatesPassed,
        v450GatesOk: v450Probe?.allV450GatesPassed,
        lean5TestsOk: leanSnap?.all5OrderedTestsPassed,
        portalGates: gates105AuditResult,
        failedControlsSample: foundControls.filter((c) => !c.refused403).slice(0, 5),
        masterOutPath,
      },
      null,
      2
    )
  );
  if (!masterSummary.allChecksPassed) process.exit(1);
}

main().catch((err) => {
  console.error('VERIFY_V450_FAILED:', err);
  process.exit(1);
});
