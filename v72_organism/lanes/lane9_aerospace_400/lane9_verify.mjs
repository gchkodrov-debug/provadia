// PROVADIA v72.0.0 — Section 12 Aerospace Mega-OS Verification Suite (`lane9_verify.mjs`)
// Verifies all 400 deterministic modules (AE1-01..AE4-100 / MOD-7277..MOD-7676),
// 6 real physics & DO-178C/cFS solvers, STRICT_MODULE_BOUNDARY refusal, Dual-Realm Air-Gap refusal,
// exact BigInt 4-rail pricing, MCP tools, 0 banned words, 0 boxed media tags, and 0 unbound HTML buttons.
// Sole Credit: "A PROVADIA Production."

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as Lane9 from './index.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(THIS_DIR, '../../..');
const HTML_PATH = path.join(REPO_ROOT, 'provadia_222_225_aerospace_mega_os.html');

export function runSection12Verification() {
  // 1. Constitutional constants & LANE_META checks
  assert.equal(Lane9.FOUNDER_LIVE_CHECKOUT_GATE, 'REHEARSAL');
  assert.equal(Lane9.SIGN_ALLOWED, false);
  assert.equal(Lane9.CUSTOM_BRIDGE_FROZEN, true);
  assert.equal(Lane9.STRICT_MODULE_BOUNDARY, true);
  assert.equal(Lane9.SOLE_PRODUCTION_CREDIT, 'A PROVADIA Production.');
  assert.equal(Lane9.PUBLIC_IDENTITY_BADGE, 'Citizen Passport');
  assert.equal(Lane9.AI_SURFER_7_STAGES.length, 7);
  assert.deepEqual(
    [...Lane9.AI_SURFER_7_STAGES],
    ['PRESENT', 'AWAKEN', 'SEPARATE', 'REVEAL', 'EXPLAIN', 'DEMONSTRATE', 'REASSEMBLE']
  );

  assert.equal(Lane9.LANE_META.laneId, 9);
  assert.equal(Lane9.LANE_META.name, 'lane9_aerospace_400');
  assert.equal(Lane9.LANE_META.megaBundleCode, 'SUITE-AERO-400');
  assert.deepEqual([...Lane9.LANE_META.suites], [222, 225]);
  assert.equal(Lane9.LANE_META.suiteCount, 4);
  assert.equal(Lane9.LANE_META.modulesPerSuite, 100);
  assert.equal(Lane9.LANE_META.moduleCount, 400);
  assert.equal(Lane9.LANE_META.strictModuleBoundary, true);
  assert.equal(Lane9.LANE_META.checkoutGate, 'REHEARSAL');
  assert.equal(Lane9.LANE_META.signAllowed, false);
  assert.equal(Lane9.LANE_META.customBridgeFrozen, true);
  assert.equal(Lane9.LANE_META.credit, 'A PROVADIA Production.');

  // 2. Suites & MEGA_BUNDLE exact BigInt pricing verification
  assert.equal(Lane9.SUITES_REGISTRY.length, 4);
  const expectedSuites = [
    { sw: 222, code: 'SUITE-AERO-100M-1B', prefix: 'AE1', retail: '999900', coin: '899910', driveId: '1QpnztJkJuFCF0pC_rYpsY0cnqqo-dpVz' },
    { sw: 223, code: 'SUITE-AERO-1B-10B', prefix: 'AE2', retail: '1999900', coin: '1799910', driveId: '1y6GuR42lHzZT6iXlewUOOrAsdBQvTSpD' },
    { sw: 224, code: 'SUITE-AERO-10B-100B', prefix: 'AE3', retail: '3499900', coin: '3149910', driveId: '17JVTsZ0D673GvsJ2aPa_xfUZf84pqppA' },
    { sw: 225, code: 'SUITE-AERO-100B-1T', prefix: 'AE4', retail: '4999900', coin: '4499910', driveId: '1JlpqnhNc7O6s5gx0pDuDMGSC12114Q0A' },
  ];
  let sumRetailBigInt = 0n;
  expectedSuites.forEach((exp, idx) => {
    const s = Lane9.SUITES_REGISTRY[idx];
    assert.equal(s.softwareId, exp.sw);
    assert.equal(s.code, exp.code);
    assert.equal(s.modulePrefix, exp.prefix);
    assert.equal(s.track, 'NON_WEB3');
    assert.equal(s.regime, 'REGIME_A_4RAIL');
    assert.equal(s.retailUsdCents, exp.retail);
    assert.equal(s.coinDiscountBps, '1000');
    assert.equal(s.coinPriceUsdCents, exp.coin);
    assert.equal(s.driveVideoSkin.driveFileId, exp.driveId);
    sumRetailBigInt += BigInt(s.retailUsdCents);

    const qUsd = Lane9.quoteSuiteCheckout({ targetCodeOrSoftwareId: exp.sw, rail: 'STRIPE_PAYPAL_USD' });
    const qPo = Lane9.quoteSuiteCheckout({ targetCodeOrSoftwareId: exp.code, rail: 'ENTERPRISE_INVOICE_PO' });
    const qSol = Lane9.quoteSuiteCheckout({ targetCodeOrSoftwareId: exp.sw, rail: 'SOLANA_FILE_195_COIN' });
    const q777 = Lane9.quoteSuiteCheckout({ targetCodeOrSoftwareId: exp.code, rail: 'CHAIN_777111' });
    assert.equal(qUsd.netUsdCents, exp.retail);
    assert.equal(qPo.netUsdCents, exp.retail);
    assert.equal(qSol.netUsdCents, exp.coin);
    assert.equal(q777.netUsdCents, exp.coin);
  });

  assert.equal(sumRetailBigInt.toString(), '11499600');
  assert.equal(Lane9.MEGA_BUNDLE.bundleCode, 'SUITE-AERO-400');
  assert.equal(Lane9.MEGA_BUNDLE.sumIndividualRetailUsdCents, '11499600');
  assert.equal(Lane9.MEGA_BUNDLE.bundleRetailUsdCents, '9999900');
  assert.equal(Lane9.MEGA_BUNDLE.bundleSavingsUsdCents, '1499700');
  assert.equal(Lane9.MEGA_BUNDLE.bundleCoinUsdCents, '8999910');

  const megaUsd = Lane9.quoteSuiteCheckout({ targetCodeOrSoftwareId: 'SUITE-AERO-400', rail: 'STRIPE_PAYPAL_USD' });
  const megaCoin = Lane9.quoteSuiteCheckout({ targetCodeOrSoftwareId: 'SUITE-AERO-400', rail: 'SOLANA_FILE_195_COIN' });
  const megaChain = Lane9.quoteSuiteCheckout({ targetCodeOrSoftwareId: 'SUITE-AERO-400', rail: 'CHAIN_777111' });
  assert.equal(megaUsd.netUsdCents, '9999900');
  assert.equal(megaCoin.netUsdCents, '8999910');
  assert.equal(megaChain.netUsdCents, '8999910');

  // Dual-Realm Air-Gap Firewall violation check
  assert.throws(
    () =>
      Lane9.quoteSuiteCheckout({
        targetCodeOrSoftwareId: 'SUITE-AERO-400',
        rail: 'SOLANA_FILE_195_COIN',
        sourceRealm: 'SOLANA',
        targetRealm: 'CHAIN_777111',
      }),
    /DUAL_REALM_AIRGAP_VIOLATION/
  );

  // 3. Direct deterministic solver checks across all 6 physics & avionics engines
  const rkt = Lane9.solveTsiolkovskyRocketStage({ m0Kg: 100000, mfKg: 20000, ispSec: 350, thrustN: 1500000 });
  assert.equal(rkt.ok, true);
  assert.ok(Math.abs(rkt.deltaVMps - 350 * 9.80665 * Math.log(5)) < 1e-6);

  const isa0 = Lane9.solveIsaStandardAtmosphere({ altitudeM: 0 });
  const isa15 = Lane9.solveIsaStandardAtmosphere({ altitudeM: 15000 });
  const isa26 = Lane9.solveIsaStandardAtmosphere({ altitudeM: 26000 });
  assert.equal(isa0.invariantVerified && isa15.invariantVerified && isa26.invariantVerified, true);
  assert.ok(Math.abs(isa0.pressurePa - 101325) < 1e-9);

  const aeroSub = Lane9.solveAerodynamicLiftDragReynolds({ velocityMps: 210, altitudeM: 9000, wingAreaM2: 120 });
  const aeroSup = Lane9.solveAerodynamicLiftDragReynolds({ velocityMps: 720, altitudeM: 22000, wingAreaM2: 240, aspectRatio: 3.0 });
  assert.equal(aeroSub.flowRegime, 'SUBSONIC_PRANDTL_GLAUERT');
  assert.equal(aeroSup.flowRegime, 'SUPERSONIC_ACKERET_WAVE');
  assert.equal(aeroSub.invariantVerified && aeroSup.invariantVerified, true);

  const hoh = Lane9.solveHohmannOrbitalTransfer({ altitude1Km: 400, altitude2Km: 35786 });
  assert.equal(hoh.invariantVerified, true);
  assert.ok(hoh.totalDeltaVKmS > 3.8 && hoh.totalDeltaVKmS < 4.0);

  const spar = Lane9.solveWingSparEulerBernoulli({ spanM: 15, distributedLoadNPerM: 20000, tipLoadN: 10000 });
  assert.equal(spar.invariantVerified, true);
  assert.ok(spar.factorOfSafety > 1.0);

  const av = Lane9.solveAvionicsDo178cCfsSchedule({ dalLevel: 'DAL-A', schedulerPolicy: 'RATE_MONOTONIC' });
  assert.equal(av.invariantVerified, true);
  assert.equal(av.do178cObjectivesTotal, 71);

  // 4. All 400 modules (AE1-01..AE4-100 and MOD-7277..MOD-7676) execution + uniqueness + boundary tests
  assert.equal(Lane9.MODULES_REGISTRY.length, 400);
  const seenModIds = new Set();
  const seenSeqIds = new Set();
  const seenTitles = new Set();
  let executedByAeId = 0;
  let executedBySeqId = 0;

  for (let i = 0; i < 400; i++) {
    const mod = Lane9.MODULES_REGISTRY[i];
    const expectedSeq = `MOD-${7277 + i}`;
    assert.equal(mod.sequentialModuleId, expectedSeq);
    seenModIds.add(mod.moduleId);
    seenSeqIds.add(mod.sequentialModuleId);
    seenTitles.add(mod.title);

    const res1 = Lane9.executeLaneModule(mod.moduleId, {}, mod.softwareId);
    const res2 = Lane9.executeLaneModule(mod.sequentialModuleId);
    assert.equal(res1.ok, true);
    assert.equal(res1.status, 'PASS');
    assert.equal(res1.laneId, 9);
    assert.equal(res1.invariantVerified, true);
    assert.equal(res1.governance.checkoutGate, 'REHEARSAL');
    assert.equal(res1.governance.signAllowed, false);
    assert.equal(res1.governance.customBridgeFrozen, true);
    assert.equal(res1.credit, 'A PROVADIA Production.');
    assert.equal(res2.ok && res2.moduleId === mod.moduleId, true);
    executedByAeId++;
    executedBySeqId++;
  }

  assert.equal(seenModIds.size, 400);
  assert.equal(seenSeqIds.size, 400);
  assert.equal(seenTitles.size, 400);

  // STRICT_MODULE_BOUNDARY refusal checks
  assert.throws(() => Lane9.executeLaneModule('AE1-01', {}, 223), /STRICT_MODULE_BOUNDARY_VIOLATION/);
  assert.throws(() => Lane9.executeLaneModule('MOD-7676', {}, 222), /STRICT_MODULE_BOUNDARY_VIOLATION/);
  assert.throws(() => Lane9.executeSuite(221), /STRICT_MODULE_BOUNDARY_VIOLATION/);

  // executeSuite & MCP tools check
  for (const swId of [222, 223, 224, 225]) {
    const suiteRes = Lane9.executeSuite(swId);
    assert.equal(suiteRes.ok, true);
    assert.equal(suiteRes.passedCount, 100);
  }

  const mcpTools = Lane9.listMcpTools();
  assert.ok(Array.isArray(mcpTools) && mcpTools.length >= 10);
  const mcpModRes = Lane9.callMcpTool('aero400.execute_module', { moduleId: 'AE4-100', callerSuiteId: 225 });
  assert.equal(mcpModRes.ok, true);
  assert.equal(mcpModRes.sequentialModuleId, 'MOD-7676');

  // 5. Banned words, <video scan, and 0 unbound <button id="..."> scan across all created files
  const bannedPatterns = [
    new RegExp('o' + 'llama', 'i'),
    new RegExp('open' + 'router', 'i'),
    new RegExp('114' + '34', 'i'),
  ];
  const boxedMediaTagRegex = new RegExp('<' + 'video\\b', 'gi');

  const laneFiles = fs
    .readdirSync(THIS_DIR)
    .filter((f) => f.endsWith('.mjs'))
    .map((f) => path.join(THIS_DIR, f));
  const allTargetFiles = [...laneFiles, HTML_PATH];

  let bannedWordHits = 0;
  for (const filePath of allTargetFiles) {
    const text = fs.readFileSync(filePath, 'utf8');
    for (const pat of bannedPatterns) {
      if (pat.test(text)) {
        bannedWordHits++;
        throw new Error(`BANNED_SUBSTRING_DETECTED in ${filePath}: ${String(pat)}`);
      }
    }
  }

  const htmlContent = fs.readFileSync(HTML_PATH, 'utf8');
  const boxedMediaMatches = htmlContent.match(boxedMediaTagRegex) ?? [];
  assert.equal(boxedMediaMatches.length, 0, 'HTML must contain 0 boxed media tags');

  // Extract inline <script> and verify every <button id="..."> has document.getElementById('...')
  const scriptMatch = /<script>([\s\S]*?)<\/script>/i.exec(htmlContent);
  assert.ok(scriptMatch, 'Inline <script> block must exist in HTML');
  const scriptBody = scriptMatch[1];

  const buttonRegex = /<button\b([^>]*)>/gi;
  const buttonIds = [];
  let btnMatch;
  while ((btnMatch = buttonRegex.exec(htmlContent)) !== null) {
    const attrs = btnMatch[1];
    const idMatch = /\bid=["']([^"']+)["']/i.exec(attrs);
    assert.ok(idMatch, `Every static <button> in HTML must carry an id attribute: <button${attrs}>`);
    buttonIds.push(idMatch[1]);
  }

  const unboundButtons = [];
  for (const btnId of buttonIds) {
    const directBindSingle = `document.getElementById('${btnId}')`;
    const directBindDouble = `document.getElementById("${btnId}")`;
    if (!scriptBody.includes(directBindSingle) && !scriptBody.includes(directBindDouble)) {
      unboundButtons.push(btnId);
    }
  }
  assert.equal(unboundButtons.length, 0, `Unbound HTML buttons detected: ${unboundButtons.join(', ')}`);

  assert.ok(htmlContent.includes('Citizen Passport'));
  assert.ok(htmlContent.includes('A PROVADIA Production.'));

  return {
    ok: true,
    laneId: 9,
    suitesVerified: 4,
    modulesExecutedByAeId: executedByAeId,
    modulesExecutedBySequentialId: executedBySeqId,
    uniqueModuleTitles: seenTitles.size,
    mcpToolsCount: mcpTools.length,
    bannedWordHits,
    htmlBoxedMediaTagHits: boxedMediaMatches.length,
    htmlTotalButtonsBound: buttonIds.length,
    htmlUnboundButtons: unboundButtons.length,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = runSection12Verification();
  console.log(JSON.stringify(report, null, 2));
}
