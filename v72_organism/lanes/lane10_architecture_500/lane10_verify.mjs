// Section 13 (#226-#230: SUITE-ARCH-500) — Deterministic Verification Suite
// Verifies all 500 modules (AR1-01..AR5-100 / MOD-7677..MOD-8176), 6 physics solvers,
// STRICT_MODULE_BOUNDARY refusals, BigInt pricing exactness, Dual-Realm Air-Gap,
// MCP tools, 0 banned substrings, 0 boxed media tags, and 0 unbound HTML buttons.
// A PROVADIA Production.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  FOUNDER_LIVE_CHECKOUT_GATE,
  SIGN_ALLOWED,
  CUSTOM_BRIDGE_FROZEN,
  STRICT_MODULE_BOUNDARY,
  SOLE_PRODUCTION_CREDIT,
  PUBLIC_IDENTITY_BADGE,
  AI_SURFER_7_STAGES,
  LANE_META,
  SUITES_REGISTRY,
  MEGA_BUNDLE,
  MODULES_REGISTRY,
  solveContinuousBeamBendingShear,
  solveCableStayedCatenaryBridge,
  solveAsce7SeismicBaseShear,
  solveReinforcedConcreteColumnInteraction,
  solveTerzaghiAndTbmTunnelSettlement,
  solveHardyCrossPipeNetwork,
  quoteSuiteCheckout,
  executeLaneModule,
  executeSuite,
  listMcpTools,
  callMcpTool,
} from './index.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../');
const HTML_PATH = path.join(REPO_ROOT, 'provadia_226_230_architecture_mega_os.html');

export function runLane10Verification() {
  // 1. Governance & Constitutional Locks
  assert.equal(FOUNDER_LIVE_CHECKOUT_GATE, 'REHEARSAL');
  assert.equal(SIGN_ALLOWED, false);
  assert.equal(CUSTOM_BRIDGE_FROZEN, true);
  assert.equal(STRICT_MODULE_BOUNDARY, true);
  assert.equal(SOLE_PRODUCTION_CREDIT, 'A PROVADIA Production.');
  assert.equal(PUBLIC_IDENTITY_BADGE, 'Citizen Passport');
  assert.equal(AI_SURFER_7_STAGES.length, 7);
  assert.equal(AI_SURFER_7_STAGES[0], 'PRESENT');
  assert.equal(AI_SURFER_7_STAGES[6], 'REASSEMBLE');

  // 2. LANE_META & SUITES_REGISTRY (#226-#230)
  assert.equal(LANE_META.laneId, 10);
  assert.equal(LANE_META.name, 'lane10_architecture_500');
  assert.equal(LANE_META.megaBundleCode, 'SUITE-ARCH-500');
  assert.deepEqual(LANE_META.suites, [226, 230]);
  assert.equal(LANE_META.suiteCount, 5);
  assert.equal(LANE_META.modulesPerSuite, 100);
  assert.equal(LANE_META.moduleCount, 500);
  assert.equal(SUITES_REGISTRY.length, 5);

  const expectedSuites = [
    { id: 226, code: 'SUITE-ARCH-1M-10M', prefix: 'AR1', retail: '299900', coin: '269910', driveId: '1wAm4F7jnkeOd-pzhl-66FsQCSEUw7mYf' },
    { id: 227, code: 'SUITE-ARCH-10M-100M', prefix: 'AR2', retail: '699900', coin: '629910', driveId: '1nZHW0L-oxiwTxIqCkW5EMQkO51qrhRxP' },
    { id: 228, code: 'SUITE-ARCH-100M-500M', prefix: 'AR3', retail: '1499900', coin: '1349910', driveId: '19ymsuvLkeyof8kFNmTq6bhkJ4AyR25MT' },
    { id: 229, code: 'SUITE-ARCH-500M-1B', prefix: 'AR4', retail: '2499900', coin: '2249910', driveId: '1A1lDZ1QG2FxyRCH7r17tJffT9HnXYDlF' },
    { id: 230, code: 'SUITE-ARCH-1B-10B', prefix: 'AR5', retail: '3999900', coin: '3599910', driveId: '1sVrWHZK6cpjfPlxI_VpByg2WLuKMD7zx' },
  ];

  const driveIds = new Set();
  expectedSuites.forEach((exp, idx) => {
    const s = SUITES_REGISTRY[idx];
    assert.equal(s.softwareId, exp.id);
    assert.equal(s.code, exp.code);
    assert.equal(s.modulePrefix, exp.prefix);
    assert.equal(s.track, 'NON_WEB3');
    assert.equal(s.regime, 'REGIME_A_4RAIL');
    assert.equal(s.retailUsdCents, exp.retail);
    assert.equal(s.coinDiscountBps, '1000');
    assert.equal(s.coinPriceUsdCents, exp.coin);
    assert.equal(s.driveVideoSkin.driveFileId, exp.driveId);
    driveIds.add(s.driveVideoSkin.driveFileId);
  });
  assert.equal(driveIds.size, 5, '5 zero-overlap Drive vault skins required');

  // 3. MEGA_BUNDLE Exact BigInt Pricing
  assert.equal(MEGA_BUNDLE.bundleCode, 'SUITE-ARCH-500');
  assert.deepEqual(MEGA_BUNDLE.softwareIds, [226, 227, 228, 229, 230]);
  assert.equal(MEGA_BUNDLE.moduleCount, 500);
  assert.equal(MEGA_BUNDLE.sumIndividualRetailUsdCents, '8999500');
  assert.equal(MEGA_BUNDLE.bundleRetailUsdCents, '7999900');
  assert.equal(MEGA_BUNDLE.bundleSavingsUsdCents, '999600');
  assert.equal(MEGA_BUNDLE.coinDiscountBps, '1000');
  assert.equal(MEGA_BUNDLE.bundleCoinUsdCents, '7199910');

  const sumIndiv = SUITES_REGISTRY.reduce((acc, s) => acc + BigInt(s.retailUsdCents), 0n);
  assert.equal(sumIndiv.toString(), MEGA_BUNDLE.sumIndividualRetailUsdCents);
  assert.equal((sumIndiv - BigInt(MEGA_BUNDLE.bundleRetailUsdCents)).toString(), MEGA_BUNDLE.bundleSavingsUsdCents);

  // 4. 4-Rail BigInt Checkout Quoter & Dual-Realm Air-Gap Refusal
  for (const s of SUITES_REGISTRY) {
    const qUsd = quoteSuiteCheckout({ targetCodeOrSoftwareId: s.softwareId, rail: 'STRIPE_PAYPAL_USD' });
    const qPo = quoteSuiteCheckout({ targetCodeOrSoftwareId: s.code, rail: 'ENTERPRISE_INVOICE_PO' });
    const qCoin = quoteSuiteCheckout({ targetCodeOrSoftwareId: s.softwareId, rail: 'SOLANA_FILE_195_COIN' });
    const qChain = quoteSuiteCheckout({ targetCodeOrSoftwareId: s.code, rail: 'CHAIN_777111' });

    assert.equal(qUsd.netUsdCents, s.retailUsdCents);
    assert.equal(qPo.netUsdCents, s.retailUsdCents);
    assert.equal(qCoin.netUsdCents, s.coinPriceUsdCents);
    assert.equal(qChain.netUsdCents, s.coinPriceUsdCents);
    assert.equal(qCoin.checkoutGate, 'REHEARSAL');
    assert.equal(qCoin.signAllowed, false);
  }

  const qBundleUsd = quoteSuiteCheckout({ targetCodeOrSoftwareId: 'SUITE-ARCH-500', rail: 'STRIPE_PAYPAL_USD' });
  const qBundleCoin = quoteSuiteCheckout({ targetCodeOrSoftwareId: 'SUITE-ARCH-500', rail: 'SOLANA_FILE_195_COIN' });
  assert.equal(qBundleUsd.netUsdCents, '7999900');
  assert.equal(qBundleCoin.netUsdCents, '7199910');

  assert.throws(
    () => quoteSuiteCheckout({
      targetCodeOrSoftwareId: 'SUITE-ARCH-500',
      rail: 'SOLANA_FILE_195_COIN',
      sourceRealm: 'SOLANA_FILE_195',
      targetRealm: 'CHAIN_777111',
    }),
    /DUAL_REALM_AIRGAP_VIOLATION/
  );

  // 5. All 6 Direct Physics Engines Verification
  const beamRes = solveContinuousBeamBendingShear();
  assert.equal(beamRes.invariantVerified, true);
  assert.ok(beamRes.equilibriumResidualKn < 1e-7);

  const bridgeRes = solveCableStayedCatenaryBridge();
  assert.equal(bridgeRes.spanM, 1420);
  assert.equal(bridgeRes.invariantVerified, true);
  assert.ok(bridgeRes.T_max > bridgeRes.H);

  const seismicRes = solveAsce7SeismicBaseShear();
  assert.equal(seismicRes.heightM, 828);
  assert.equal(seismicRes.invariantVerified, true);
  assert.ok(seismicRes.forceConservationResidualKn < 1e-6);

  const colRes = solveReinforcedConcreteColumnInteraction();
  assert.equal(colRes.invariantVerified, true);
  assert.ok(colRes.phiPnMaxKn > 0 && colRes.phiMn0KnM > 0 && colRes.DCR > 0);

  const tbmRes = solveTerzaghiAndTbmTunnelSettlement();
  assert.equal(tbmRes.tunnelId, 'TBM-04');
  assert.equal(tbmRes.invariantVerified, true);
  assert.ok(tbmRes.volumeConservationResidualM3PerM < 1e-11);

  const pipeRes = solveHardyCrossPipeNetwork();
  assert.equal(pipeRes.invariantVerified, true);
  assert.ok(pipeRes.maxLoopHeadLossResidualM < 1e-9);

  // 6. All 500 Modules (AR1-01..AR5-100 & MOD-7677..MOD-8176) & STRICT_MODULE_BOUNDARY
  assert.equal(MODULES_REGISTRY.length, 500);
  assert.equal(MODULES_REGISTRY[0].moduleId, 'AR1-01');
  assert.equal(MODULES_REGISTRY[0].sequentialModuleId, 'MOD-7677');
  assert.equal(MODULES_REGISTRY[499].moduleId, 'AR5-100');
  assert.equal(MODULES_REGISTRY[499].sequentialModuleId, 'MOD-8176');

  let verifiedByCode = 0;
  let verifiedBySeq = 0;
  for (const mod of MODULES_REGISTRY) {
    const rCode = executeLaneModule(mod.moduleId, {}, mod.softwareId);
    const rSeq = executeLaneModule(mod.sequentialModuleId, {}, mod.softwareId);
    assert.equal(rCode.ok, true);
    assert.equal(rCode.status, 'PASS');
    assert.equal(rCode.invariantVerified, true);
    assert.equal(rSeq.moduleId, mod.moduleId);
    verifiedByCode += 1;
    verifiedBySeq += 1;
  }
  assert.equal(verifiedByCode, 500);
  assert.equal(verifiedBySeq, 500);

  // Cross-suite boundary violation test
  assert.throws(
    () => executeLaneModule('AR1-01', {}, 227),
    /STRICT_MODULE_BOUNDARY_VIOLATION/
  );
  assert.throws(
    () => executeLaneModule('MOD-8176', {}, 226),
    /STRICT_MODULE_BOUNDARY_VIOLATION/
  );
  assert.throws(
    () => executeSuite(225),
    /STRICT_MODULE_BOUNDARY_VIOLATION/
  );

  // Full suite execution test (#226..#230)
  let suiteTotalExecuted = 0;
  for (const sid of [226, 227, 228, 229, 230]) {
    const sr = executeSuite(sid);
    assert.equal(sr.ok, true);
    assert.equal(sr.executedCount, 100);
    assert.equal(sr.allInvariantsVerified, true);
    suiteTotalExecuted += sr.executedCount;
  }
  assert.equal(suiteTotalExecuted, 500);

  // 7. MCP Tools Verification
  const mcpTools = listMcpTools();
  assert.ok(mcpTools.length >= 11);
  const mcpSuiteInfo = callMcpTool('arch500_list_suites');
  assert.equal(mcpSuiteInfo.suites.length, 5);
  const mcpModExec = callMcpTool('arch500_execute_module', { moduleId: 'AR3-03', callerSuiteId: 228 });
  assert.equal(mcpModExec.invariantVerified, true);

  // 8. Static CI Hygiene Scans on All Created Files (0 banned substrings, 0 boxed media tags, 0 dead buttons)
  const banned1 = String.fromCharCode(111, 108, 108, 97, 109, 97);
  const banned2 = String.fromCharCode(111, 112, 101, 110, 114, 111, 117, 116, 101, 114);
  const banned3 = String.fromCharCode(49, 49, 52, 51, 52);
  const boxedMediaTag = String.fromCharCode(60, 118, 105, 100, 101, 111);

  const filesToScan = [
    path.join(__dirname, 'solvers_structural_civil.mjs'),
    path.join(__dirname, 'registry_suites_modules.mjs'),
    path.join(__dirname, 'index.mjs'),
    __filename,
    HTML_PATH,
  ];

  let bannedHits = 0;
  for (const fp of filesToScan) {
    const text = fs.readFileSync(fp, 'utf8');
    const lower = text.toLowerCase();
    if (lower.includes(banned1) || lower.includes(banned2) || lower.includes(banned3)) {
      bannedHits += 1;
    }
  }
  assert.equal(bannedHits, 0, 'Zero banned legacy backend substrings allowed');

  const htmlContent = fs.readFileSync(HTML_PATH, 'utf8');
  const videoTagHits = (htmlContent.match(new RegExp(boxedMediaTag, 'gi')) || []).length;
  assert.equal(videoTagHits, 0, 'Zero <video substrings allowed anywhere in HTML');

  // Verify every <button id="..."> has a matching document.getElementById('...') in <script>
  const scriptMatch = htmlContent.match(/<script>([\s\S]*?)<\/script>/i);
  assert.ok(scriptMatch, 'Inline <script> required in HTML');
  const scriptBody = scriptMatch[1];

  const buttonIdRegex = /<button\b[^>]*\bid=["']([^"']+)["'][^>]*>/gi;
  const buttonIds = [];
  let match;
  while ((match = buttonIdRegex.exec(htmlContent)) !== null) {
    buttonIds.push(match[1]);
  }
  assert.ok(buttonIds.length >= 30, 'Expected full interactive button suite');

  const unboundButtons = buttonIds.filter((id) => {
    const singleQuote = `document.getElementById('${id}')`;
    const doubleQuote = `document.getElementById("${id}")`;
    return !scriptBody.includes(singleQuote) && !scriptBody.includes(doubleQuote);
  });
  assert.deepEqual(unboundButtons, [], `Unbound button IDs detected: ${unboundButtons.join(', ')}`);

  // Verify anonymous Citizen Passport & sole production credit in HTML
  assert.ok(htmlContent.includes('Citizen Passport'));
  assert.ok(htmlContent.includes('A PROVADIA Production.'));
  assert.ok(htmlContent.includes('FRAME 096 / 239'));
  assert.ok(htmlContent.includes('TBM-04'));
  assert.ok(htmlContent.includes('3.2 Hz'));

  return {
    ok: true,
    suitesVerified: SUITES_REGISTRY.length,
    modulesVerifiedByCode: verifiedByCode,
    modulesVerifiedBySequentialId: verifiedBySeq,
    fullSuiteModuleRuns: suiteTotalExecuted,
    mcpToolsCount: mcpTools.length,
    htmlButtonsBound: buttonIds.length,
    unboundHtmlButtons: unboundButtons.length,
    videoSubstringCount: videoTagHits,
    bannedWordHits: bannedHits,
    megaBundleRetailCents: MEGA_BUNDLE.bundleRetailUsdCents,
    megaBundleCoinCents: MEGA_BUNDLE.bundleCoinUsdCents,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = runLane10Verification();
  console.log(JSON.stringify(report, null, 2));
}
