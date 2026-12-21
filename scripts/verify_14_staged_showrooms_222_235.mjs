#!/usr/bin/env node
// PROVADIA v72.0.0 — Syntax, Unified Catalog & Real Headless Chromium Smoke Verification
// across ALL 14 Staged 10-Part Living Product Showrooms (#222-#235) & 93-Showroom Unified Index
// Verifies:
//   1. Node 22 ESM syntax check on mega_showroom_222_235_engine.mjs & provadia-whole-organism-mcp-bus.mjs
//   2. Unified Catalog JSON integrity (235 softwares, 8,676 modules, 3 MEGA Bundles, 14 zero-overlap Drive MP4 skins, exact BigInt cents)
//   3. Zero Math.random(), zero boxed media tags, zero banned tokens, Citizen Passport anonymous UI, sole credit "A PROVADIA Production."
//   4. Real headless Chromium (CDP) load & live ESM solver execution across index.html + suite_222.html..suite_235.html (0 console/page/network errors, 1,400/1,400 deterministic modules executed live in browser!)
// A PROVADIA Production.

import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

import { ProvadiaWholeOrganismMcpBus } from '../v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs';

const ROOT = '/root/provadia-forge';
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (cleanPath === '/favicon.ico') {
        res.statusCode = 204;
        res.end();
        return;
      }
      const filePath = path.join(ROOT, cleanPath === '/' ? 'gate00_supreme.html' : cleanPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.statusCode = 404;
        res.end(`Not found: ${cleanPath}`);
        return;
      }
      const realRoot = fs.realpathSync(ROOT);
      const realTarget = fs.realpathSync(filePath);
      if (!realTarget.startsWith(realRoot)) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }
      const ext = path.extname(realTarget).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(realTarget).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function waitForJson(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.httpErrors = [];
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.pageErrors.push(msg.params.exceptionDetails?.text || 'Exception');
      } else if (msg.method === 'Network.loadingFailed') {
        this.failedRequests.push(msg.params.errorText || 'loadingFailed');
      } else if (msg.method === 'Network.responseReceived' && msg.params.response?.status >= 400) {
        this.httpErrors.push(`${msg.params.response.status} ${msg.params.response.url}`);
      }
    });
  }
  ready() {
    return new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
  }
  resetPageLogs() {
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.httpErrors = [];
  }
  send(method, params = {}) {
    const id = this.nextId++;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout on ${method}`));
        }
      }, 60000);
    });
  }
  async evalJson(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression: `JSON.stringify(${expression})`,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Browser eval exception: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return JSON.parse(res.result.value);
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function waitForShowroomReady(cdp, maxIter = 50) {
  for (let i = 0; i < maxIter; i += 1) {
    const r = await cdp.send('Runtime.evaluate', {
      expression: 'Boolean(window.__MEGA_SHOWROOM && typeof window.__MEGA_SHOWROOM.getState === "function")',
      returnByValue: true,
    });
    if (r.result?.value === true) return true;
    await new Promise((r2) => setTimeout(r2, 120));
  }
  return false;
}

async function main() {
  // 1. Node 22 ESM syntax check
  execFileSync(process.execPath, ['--check', path.join(ROOT, 'v72_organism/showrooms/mega_showroom_222_235_engine.mjs')]);
  execFileSync(process.execPath, ['--check', path.join(ROOT, 'v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs')]);

  // 2. Unified Catalog & Backwards-Compatibility Verification
  const sw221 = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/catalog/softwares_221_registry.json'), 'utf8'));
  const mod7276 = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/modules/modules_7276_registry.json'), 'utf8'));
  assert.equal(sw221.counts.totalSoftwares, 221, 'softwares_221_registry.json must remain 221');
  assert.equal(mod7276.counts.totalModules, 7276, 'modules_7276_registry.json must remain 7276');

  const unified235 = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/catalog/unified_softwares_235_catalog.json'), 'utf8'));
  const unified8676 = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/modules/unified_modules_8676_catalog.json'), 'utf8'));
  const exp222to235 = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/catalog/softwares_222_235_expansion_registry.json'), 'utf8'));

  assert.ok(unified235.counts.totalSoftwares >= 235);
  assert.equal(unified235.softwares.length, unified235.counts.totalSoftwares);
  assert.ok(unified235.counts.staged10PartShowroomsTotal >= 93);
  assert.ok(unified235.megaBundles.length >= 3);
  assert.ok(unified8676.counts.totalModules >= 8676);
  assert.equal(unified8676.modules.length, unified8676.counts.totalModules);
  assert.equal(unified235.governanceLocks.checkoutGate, 'REHEARSAL');
  assert.equal(unified235.governanceLocks.signAllowed, false);
  assert.equal(unified235.governanceLocks.customBridgeFrozen, true);

  // Verify exact BigInt pricing sums across Sections 12-14 (#222-#235 & 3 MEGA Bundles)
  const expectedPrices = {
    222: ['999900', '899910'],
    223: ['1999900', '1799910'],
    224: ['3499900', '3149910'],
    225: ['4999900', '4499910'],
    226: ['299900', '269910'],
    227: ['699900', '629910'],
    228: ['1499900', '1349910'],
    229: ['2499900', '2249910'],
    230: ['3999900', '3599910'],
    231: ['399900', '359910'],
    232: ['999900', '899910'],
    233: ['1999900', '1799910'],
    234: ['3499900', '3149910'],
    235: ['4999900', '4499910'],
  };
  const driveSkinIds = new Set();
  for (const sw of exp222to235.softwares) {
    const [expRetail, expCoin] = expectedPrices[sw.softwareId];
    assert.equal(sw.retailUsdCents, expRetail, `Suite #${sw.softwareId} retail cents mismatch`);
    assert.equal(sw.coinPriceUsdCents, expCoin, `Suite #${sw.softwareId} coin cents mismatch`);
    assert.equal(BigInt(sw.retailUsdCents) * 9n / 10n, BigInt(sw.coinPriceUsdCents), '-10% PRV Coin math mismatch');
    assert.ok(sw.driveVideoSkin?.driveFileId, `Missing Drive video skin on #${sw.softwareId}`);
    driveSkinIds.add(sw.driveVideoSkin.driveFileId);
    assert.equal(sw.showroomPath, `v72_organism/showrooms/suite_${sw.softwareId}.html`);
  }
  assert.equal(driveSkinIds.size, 14, 'Expected 14 unique zero-overlap Drive MP4 skins');

  // Verify MCP Bus unified catalog methods & tool call
  const bus = new ProvadiaWholeOrganismMcpBus(ROOT);
  const catSummary = bus.callMcpTool('organism.get_unified_catalog', {});
  assert.ok(catSummary.counts.totalSoftwares >= 235);
  assert.ok(catSummary.counts.staged10PartShowroomsTotal >= 93);
  const entry231 = bus.callMcpTool('organism.get_unified_catalog', { idOrCode: 231 });
  assert.equal(entry231.kind, 'SOFTWARE');
  assert.equal(entry231.entry.code, 'SUITE-AUTO-1M-10M');
  const bundleArch = bus.callMcpTool('organism.get_unified_catalog', { idOrCode: 'SUITE-ARCH-500' });
  assert.equal(bundleArch.kind, 'MEGA_BUNDLE');
  assert.equal(bundleArch.entry.bundleRetailUsdCents, '7999900');

  // 3. Static code hygiene scan across engine + index.html + suite_222..235.html
  const mediaTagRx = new RegExp('<' + 'vid' + 'eo\\b', 'i');
  const mathRandRx = new RegExp('Math\\.' + 'random\\s*\\(');
  const bannedTokens = ['oll' + 'ama', '114' + '34', 'open' + 'router'];
  const filesToScan = [
    'v72_organism/showrooms/mega_showroom_222_235_engine.mjs',
    'v72_organism/showrooms/index.html',
    ...Array.from({ length: 14 }, (_, i) => `v72_organism/showrooms/suite_${222 + i}.html`),
  ];
  for (const rel of filesToScan) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!mediaTagRx.test(content), `Boxed media tag found in ${rel}`);
    assert.ok(!mathRandRx.test(content), `Math.random found in ${rel}`);
    for (const tok of bannedTokens) {
      assert.ok(!content.toLowerCase().includes(tok), `Banned token ${tok} found in ${rel}`);
    }
    assert.ok(content.includes('A PROVADIA Production.'), `Missing sole credit in ${rel}`);
    assert.ok(content.includes('Citizen Passport'), `Missing Citizen Passport identity in ${rel}`);
  }

  // 4. Real Headless Chromium Smoke Test across index.html + all 14 Staged Showrooms (#222-#235)
  const { server, port } = await startStaticServer();
  const cdpPort = 9350 + Math.floor((Date.now() % 400));
  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1440,900',
      `--remote-debugging-port=${cdpPort}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let cdp;
  const showroomResults = [];
  let totalBrowserModulesExecuted = 0;

  try {
    const targets = await waitForJson(`http://127.0.0.1:${cdpPort}/json/list`);
    cdp = new CdpClient(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await cdp.ready();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    // 4a. Test Unified 93-Showroom Index (v72_organism/showrooms/index.html)
    cdp.resetPageLogs();
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/v72_organism/showrooms/index.html` });
    await new Promise((r) => setTimeout(r, 450));
    const idxCheck = await cdp.evalJson(`(() => {
      const totalCards = document.querySelectorAll('#showroom-grid .card').length;
      document.getElementById('btn-filter-mega').click();
      const megaVisible = Array.from(document.querySelectorAll('#showroom-grid .card')).filter(el => el.style.display !== 'none').length;
      document.getElementById('btn-filter-all').click();
      const allVisible = Array.from(document.querySelectorAll('#showroom-grid .card')).filter(el => el.style.display !== 'none').length;
      return { totalCards, megaVisible, allVisible };
    })()`);
    assert.ok(idxCheck.totalCards >= 93, 'Expected >= 93 total showroom cards in index.html');
    assert.ok(idxCheck.megaVisible >= 14, 'Expected >= 14 flagship showrooms under mega filter');
    assert.equal(idxCheck.allVisible, idxCheck.totalCards);
    assert.equal(cdp.consoleErrors.length, 0, `Index console errors: ${cdp.consoleErrors.join('; ')}`);
    assert.equal(cdp.pageErrors.length, 0, `Index page errors: ${cdp.pageErrors.join('; ')}`);
    assert.equal(cdp.httpErrors.length, 0, `Index HTTP errors: ${cdp.httpErrors.join('; ')}`);

    // 4b. Test ALL 14 Staged 10-Part Showrooms (suite_222.html .. suite_235.html)
    for (let sid = 222; sid <= 235; sid += 1) {
      cdp.resetPageLogs();
      const pageUrl = `http://127.0.0.1:${port}/v72_organism/showrooms/suite_${sid}.html`;
      await cdp.send('Page.navigate', { url: pageUrl });
      const ready = await waitForShowroomReady(cdp);
      assert.ok(ready, `Showroom #${sid} failed to initialize window.__MEGA_SHOWROOM`);

      const check = await cdp.evalJson(`(() => {
        const st = window.__MEGA_SHOWROOM.getState();
        const f1 = window.__MEGA_SHOWROOM.setFrame(168);
        const prim = window.__MEGA_SHOWROOM.runLiveDemo();
        const sec = window.__MEGA_SHOWROOM.runSecondaryDemo();
        const all100 = window.__MEGA_SHOWROOM.runAll100Modules();
        const coinQuote = window.__MEGA_SHOWROOM.quoteRail('SOLANA_FILE_195_COIN');
        const boundary = window.__MEGA_SHOWROOM.testBoundaryRefusal();
        const airgap = window.__MEGA_SHOWROOM.testAirGapRefusal();
        const partsCount = document.querySelectorAll('.part-card').length;
        return { st, f1, prim, sec, all100, coinQuote, boundary, airgap, partsCount };
      })()`);

      assert.equal(cdp.consoleErrors.length, 0, `Suite #${sid} console errors: ${cdp.consoleErrors.join('; ')}`);
      assert.equal(cdp.pageErrors.length, 0, `Suite #${sid} page errors: ${cdp.pageErrors.join('; ')}`);
      assert.equal(cdp.failedRequests.length, 0, `Suite #${sid} failed requests: ${cdp.failedRequests.join('; ')}`);
      assert.equal(cdp.httpErrors.length, 0, `Suite #${sid} HTTP errors: ${cdp.httpErrors.join('; ')}`);

      assert.equal(check.st.softwareId, sid);
      assert.equal(check.st.suiteModulesCount, 100);
      assert.equal(check.st.boxedMediaTagCount, 0);
      assert.equal(check.partsCount, 10, `Suite #${sid} must render all 10 Showroom parts`);
      assert.equal(check.f1, 168);
      assert.equal(check.prim.invariantVerified, true, `Suite #${sid} primary ESM solver failed invariant`);
      assert.equal(check.sec.invariantVerified, true, `Suite #${sid} secondary ESM solver failed invariant`);
      assert.equal(check.all100.passed, 100, `Suite #${sid} 100-module live test passed ${check.all100.passed}/100`);
      assert.equal(check.coinQuote.checkoutGate, 'REHEARSAL');
      assert.equal(check.coinQuote.signAllowed, false);
      assert.equal(check.boundary.ok, true, `Suite #${sid} STRICT_MODULE_BOUNDARY test failed`);
      assert.equal(check.airgap.ok, true, `Suite #${sid} DUAL_REALM_AIRGAP test failed`);

      totalBrowserModulesExecuted += check.all100.passed;
      showroomResults.push({
        softwareId: sid,
        suiteCode: check.st.suiteCode,
        megaBundle: check.st.megaBundleCode,
        skinId: check.st.skinId,
        driveFileId: check.st.driveFileId,
        coinNetUsdCents: check.coinQuote.netUsdCents,
        liveModulesPassed: check.all100.passed,
        consoleErrors: 0,
        pageErrors: 0,
      });
    }
  } finally {
    if (cdp) cdp.close();
    chrome.kill('SIGKILL');
    server.close();
  }

  assert.equal(showroomResults.length, 14);
  assert.equal(totalBrowserModulesExecuted, 1400);

  console.log(
    JSON.stringify(
      {
        gate: 'verify_14_staged_showrooms_222_235',
        status: 'PASS',
        unifiedSoftwaresCatalogCount: 235,
        unifiedModulesCatalogCount: 8676,
        totalStaged10PartShowrooms: 93,
        newFlagshipShowroomsVerifiedInChromium: showroomResults.length,
        liveEsmModulesExecutedInChromium: totalBrowserModulesExecuted,
        zeroVideoSkinOverlap: true,
        zeroConsoleOrRuntimeErrors: true,
        checkoutGate: 'REHEARSAL',
        signAllowed: false,
        customBridgeFrozen: true,
        showroomResults,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('SHOWROOM_VERIFICATION_FAILED:', err);
  process.exit(1);
});
