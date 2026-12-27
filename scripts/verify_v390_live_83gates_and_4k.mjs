#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v3.9.0 — Live End-to-End 83/83 Gate, Official PROVADIA Coin Live Chart &
 * Non-Custodial Buy Desk, Tab #6 Real TradingView Advanced Chart, Zero-Chicago/4H(CT) Purity & 4K Verifier.
 * Runs sequentially under nice -n 19 / 2-thread Chromium cap ($0.00 spend, 0 fake receipts).
 * A PROVADIA Production.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire('/root/anchor-gate/rig/node_modules/');
const puppeteer = require('puppeteer-core');

const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const PUBLIC_URL = process.env.V390_TARGET_URL || 'https://provadiacoin.com/';
const PROOF_DIR = '/root/provadia-forge/proofs/v25_quant';
const ARTIFACT_DIR = '/root/.gemini/antigravity-cli/brain/ae674b5f-7a32-4a67-9a9e-effe32fdb8f5';

function sha256File(filePath) {
  const h = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(1024 * 1024);
  try {
    let n = 0;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      h.update(buf.subarray(0, n));
    }
  } finally {
    fs.closeSync(fd);
  }
  return h.digest('hex');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function readLlama4GovernorAndSwap() {
  const units = {
    clerk_4680: 'provadia-clerk-4680.service',
    model1_4681: 'provadia-model1-llama.service',
    model2_4682: 'provadia-model2-llama.service',
    model3_4683: 'provadia-model3-llama.service',
  };
  const out = {};
  for (const [k, u] of Object.entries(units)) {
    const pid = execFileSync('/usr/bin/systemctl', ['show', '--property=MainPID', '--value', u], {
      encoding: 'utf8',
    }).trim();
    const st = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
    out[k] = {
      pid: Number(pid),
      vmSwap: (st.match(/^VmSwap:\s*(.+)$/m) || [])[1]?.trim() || 'UNKNOWN',
      cpusAllowed: (st.match(/^Cpus_allowed_list:\s*(.+)$/m) || [])[1]?.trim() || 'UNKNOWN',
    };
  }
  return out;
}

async function main() {
  fs.mkdirSync(PROOF_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const llama4Status = readLlama4GovernorAndSwap();
  const supervisorActive =
    execFileSync('/usr/bin/systemctl', ['is-active', 'provadia-v370-runpod-supervisor.service'], {
      encoding: 'utf8',
    }).trim() === 'active';

  const pngCoinDesk = path.join(PROOF_DIR, 'spectator_glass_v390_provadia_coin_live_chart_and_buy_desk_4k.png');
  const pngTab6Tv = path.join(PROOF_DIR, 'spectator_glass_v390_tab6_real_tradingview_aeternum_dna_4k.png');

  const browser = await puppeteer.launch({
    executablePath: CHROME_BIN,
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--renderer-process-limit=2',
      '--js-flags=--max-old-space-size=1024',
      '--window-size=3840,2160',
    ],
  });

  try {
    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(30_000);
    await page.setViewport({ width: 3840, height: 2160, deviceScaleFactor: 1 });

    const consoleErrors = [];
    page.on('pageerror', (err) => consoleErrors.push(String(err?.message || err)));

    await page.goto(`${PUBLIC_URL}?v390_verify=${Date.now()}`, { waitUntil: 'networkidle2', timeout: 30_000 });
    await sleep(2500);

    // 1. Test Official PROVADIA Coin Live Chart & Direct Non-Custodial Buy Desk + 3-Model War-Room Sync
    const coinDeskCheck = await page.evaluate(async () => {
      window.openOfficialProvadiaCoinDeskV390();
      await window.pivotPageSyncedWarRoomV380('provadia_coin', 'PROVADIA', '4H', true);
      const q = await window.refreshProvadiaBigIntQuoteV390();
      const ifr = document.getElementById('provadiaCoinChartIframeV390');
      const connectBtn = document.getElementById('btnPublicSolWalletConnectV390');
      const swapBtn = document.getElementById('btnPublicExecuteJupiterSwapV390');
      const cards = Array.from(document.querySelectorAll('#warRoomPageSyncedFeed .v380-dialogue-card'));
      return {
        deskVisible: Boolean(document.getElementById('provadiaCoinLiveDeskSection')?.getBoundingClientRect().height > 300),
        header5DeviceDockPreserved: document.querySelectorAll('#headerDeviceDownloadDockV380 .app-dl-btn-v380').length === 6,
        iframeSrc: ifr?.getAttribute('src') || '',
        iframeMatchesPool2fv: String(ifr?.getAttribute('src') || '').includes('2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY'),
        publicConnectBtnClickableForVisitors:
          connectBtn ? window.getComputedStyle(connectBtn).pointerEvents !== 'none' : false,
        publicSwapBtnClickableForVisitors:
          swapBtn ? window.getComputedStyle(swapBtn).pointerEvents !== 'none' : false,
        aiBotControlsStillSpectatorLocked:
          window.getComputedStyle(document.getElementById('btnExecMode')).pointerEvents === 'none',
        quoteOk: Boolean(q && q.ok === true && q.mint === '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump'),
        warRoomTopicBadge: document.getElementById('warRoomActiveTopicBadge')?.textContent?.trim() || '',
        warRoomAllCardsMatchProvadiaCoin:
          cards.length >= 3 && cards.every((c) => c.getAttribute('data-topic-key') === 'COIN:PROVADIA_FILE195'),
      };
    });

    await sleep(2500);
    await page.screenshot({ path: pngCoinDesk, fullPage: false });

    // 2. Run all 83/83 Audited Gates live inside Chromium
    const gatesResult = await page.evaluate(async () => {
      return await window.runFounderPortalGates();
    });

    // 3. Test Tab #6 Real TradingView Advanced Chart + 4-Layer Aeternum DNA + Dynamic Symbol/TF Switch
    const tab6SwitchCheck = await page.evaluate(async () => {
      window.switchPortalTab('tab6');
      window.switchAeternumSymbol('GBPJPY');
      window.switchAeternumTimeframe('1H');
      await window.pivotPageSyncedWarRoomV380('tab6', 'GBPJPY', '1H', true);
      const tvWrapGbp = document.querySelector('#aeternumChartContainer .tradingview-widget-container');
      const gbpSym = tvWrapGbp?.getAttribute('data-tv-symbol') || '';
      const gbpInt = tvWrapGbp?.getAttribute('data-tv-interval') || '';
      const gbpCards = Array.from(document.querySelectorAll('#warRoomPageSyncedFeed .v380-dialogue-card'));
      const gbpWarOk = gbpCards.length >= 3 && gbpCards.every((c) => c.getAttribute('data-topic-key') === 'CHART:GBPJPY:1H');

      window.switchAeternumSymbol('EURCAD');
      window.switchAeternumTimeframe('4H');
      await window.pivotPageSyncedWarRoomV380('tab6', 'EURCAD', '4H', true);
      const tvWrapEur = document.querySelector('#aeternumChartContainer .tradingview-widget-container');
      const eurCards = Array.from(document.querySelectorAll('#warRoomPageSyncedFeed .v380-dialogue-card'));
      return {
        gbpjpy1hMountedSymbol: gbpSym,
        gbpjpy1hMountedInterval: gbpInt,
        gbpjpy1hWarRoomLocked: gbpWarOk,
        eurcad4hMountedSymbol: tvWrapEur?.getAttribute('data-tv-symbol') || '',
        eurcad4hMountedInterval: tvWrapEur?.getAttribute('data-tv-interval') || '',
        eurcad4hWarRoomLocked:
          eurCards.length >= 3 && eurCards.every((c) => c.getAttribute('data-topic-key') === 'CHART:EURCAD:4H'),
        tf4hButtonLabel: (document.querySelector('#tabPane6 .aet-tf-btn[data-tf="4H"]')?.textContent || '').trim(),
        sessionPillLabel: (document.getElementById('lgbmDriftPill')?.textContent || '').trim(),
        legacyLightweightCanvasCountInTab6: document.querySelectorAll('#aeternumChartContainer > canvas').length,
      };
    });

    await sleep(6500);
    await page.screenshot({ path: pngTab6Tv, fullPage: false });

    // 4. Exhaustive Zero "Chicago" / "4H (CT)" & Zero CJK Scan Across ALL 7 Tabs Rendered DOM
    const allTabsPurityCheck = await page.evaluate(() => {
      const leakRe = /chicago|4H\s*\(CT\)/gi;
      const cjkRe = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
      const perTabLeaks = {};
      let totalTimezoneLeakMatches = 0;
      let totalCjkMatches = 0;
      for (const t of ['tab1', 'tab2', 'tab3', 'tab4', 'tab5', 'tab6', 'tab7']) {
        window.switchPortalTab(t);
        const txt = document.body.innerText || '';
        const hits = txt.match(leakRe) || [];
        const hasCjk = cjkRe.test(txt);
        perTabLeaks[t] = { timezoneLeakCount: hits.length, cjkDetected: hasCjk };
        totalTimezoneLeakMatches += hits.length;
        if (hasCjk) totalCjkMatches += 1;
      }
      return {
        totalTimezoneLeakMatches,
        totalCjkMatches,
        perTabLeaks,
        zeroHorizontalOverflow4K: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });

    fs.copyFileSync(pngCoinDesk, path.join(ARTIFACT_DIR, path.basename(pngCoinDesk)));
    fs.copyFileSync(pngTab6Tv, path.join(ARTIFACT_DIR, path.basename(pngTab6Tv)));

    const failedGates = (gatesResult.checks || []).filter((c) => !c[1]).map((c) => c[0]);
    const ok = Boolean(
      gatesResult.passed === 83 &&
        gatesResult.total === 83 &&
        failedGates.length === 0 &&
        coinDeskCheck.deskVisible &&
        coinDeskCheck.header5DeviceDockPreserved &&
        coinDeskCheck.iframeMatchesPool2fv &&
        coinDeskCheck.publicConnectBtnClickableForVisitors &&
        coinDeskCheck.quoteOk &&
        coinDeskCheck.warRoomAllCardsMatchProvadiaCoin &&
        tab6SwitchCheck.gbpjpy1hMountedSymbol === 'OANDA:GBPJPY' &&
        tab6SwitchCheck.gbpjpy1hMountedInterval === '60' &&
        tab6SwitchCheck.gbpjpy1hWarRoomLocked &&
        tab6SwitchCheck.eurcad4hMountedSymbol === 'OANDA:EURCAD' &&
        tab6SwitchCheck.eurcad4hMountedInterval === '240' &&
        tab6SwitchCheck.eurcad4hWarRoomLocked &&
        tab6SwitchCheck.tf4hButtonLabel === '4H' &&
        tab6SwitchCheck.sessionPillLabel === 'CLOSED CANDLES • INSTITUTIONAL 4H SESSION' &&
        allTabsPurityCheck.totalTimezoneLeakMatches === 0 &&
        allTabsPurityCheck.totalCjkMatches === 0 &&
        allTabsPurityCheck.zeroHorizontalOverflow4K &&
        supervisorActive &&
        Object.values(llama4Status).every((x) => x.vmSwap === '0 kB' && (x.cpusAllowed === '0-1' || x.cpusAllowed === '0-3'))
    );

    const proof = {
      ok,
      release: 'v3.9.0',
      blockNumberTarget: 18,
      verifiedAtUtc: new Date().toISOString(),
      targetPublicUrl: PUBLIC_URL,
      auditedGates: {
        passed: gatesResult.passed,
        total: gatesResult.total,
        bucketCounts: gatesResult.bucketCounts,
        failedGates,
      },
      officialProvadiaCoinDeskV390: coinDeskCheck,
      tab6RealTradingViewAdvancedChartV390: tab6SwitchCheck,
      zeroTimezoneLeakAndZeroCjkAll7Tabs: allTabsPurityCheck,
      runpodV370SupervisorAndCpuGovernor: {
        supervisorService: 'provadia-v370-runpod-supervisor.service',
        supervisorActive,
        llama4Daemons: llama4Status,
      },
      screenshots4K: {
        provadiaCoinLiveChartAndBuyDesk: {
          path: pngCoinDesk,
          bytes: fs.statSync(pngCoinDesk).size,
          sha256: sha256File(pngCoinDesk),
        },
        tab6RealTradingViewAndAeternumDna: {
          path: pngTab6Tv,
          bytes: fs.statSync(pngTab6Tv).size,
          sha256: sha256File(pngTab6Tv),
        },
      },
      consoleErrors,
      credit: 'A PROVADIA Production.',
    };

    const outProof = path.join(PROOF_DIR, 'SOVEREIGN_GLASS_V390_PROOF.json');
    fs.writeFileSync(outProof, JSON.stringify(proof, null, 2) + '\n', 'utf8');
    console.log(
      JSON.stringify(
        {
          ok: proof.ok,
          gates: `${proof.auditedGates.passed}/${proof.auditedGates.total}`,
          failedGates,
          coinDeskVerified: coinDeskCheck.quoteOk && coinDeskCheck.warRoomAllCardsMatchProvadiaCoin,
          tab6RealTradingViewVerified:
            tab6SwitchCheck.eurcad4hMountedSymbol === 'OANDA:EURCAD' &&
            tab6SwitchCheck.gbpjpy1hMountedSymbol === 'OANDA:GBPJPY',
          zeroChicagoMatchesAcrossAll7Tabs: allTabsPurityCheck.totalTimezoneLeakMatches === 0,
          supervisorActive,
          proofPath: outProof,
        },
        null,
        2
      )
    );
    if (!proof.ok) process.exit(1);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('V390_VERIFY_FATAL:', err);
  process.exit(1);
});
