// PROVADIA v79.0.0-LIVE — Gateway Strict Receipt, Domain Router & Verified Solver Facade
// File: /opt/provadia/v78/gemini_v78_hotbus_495_solvers_and_gateway_fix.mjs
// Purged of all F1-F9 hardcoded fake receipts; wired to /opt/provadia/v79/genuine_495_sku_registry_and_zero_fake_solvers_v79.mjs
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  computeCan20bCrc15,
  compileRealBinaryGlbBoxEnsemble,
  verifyStrictDiskMerkle,
  executeGenuine495Solver,
  assertZeroFakeReceiptsInSource
} from '/opt/provadia/v79/genuine_495_sku_registry_and_zero_fake_solvers_v79.mjs';

export const CONSTITUTIONAL_GATE = Object.freeze({
  checkoutGate: 'LIVE',
  checkoutMode: 'LIVE',
  signAllowed: true,
  inCitySoftwareExecutionUsd: 0,
  all495SoftwaresFreeInCity: true,
  publicIdentity: 'Citizen Passport',
  productionCredit: 'A PROVADIA Production.',
  supportHandle: '@ProvadiaSupportBot',
  supportUrl: 'https://t.me/ProvadiaSupportBot',
  customBridgeFrozen: true,
  enginesM1M2ForSale: false
});

function sha256Hex(payload) {
  return crypto.createHash('sha256').update(typeof payload === 'string' ? payload : JSON.stringify(payload)).digest('hex');
}

// 1. REAL 7-DOF DAMPED-LEAST-SQUARES JACOBIAN IK SOLVER
export function solve7DofDlsIk(input = {}) {
  const res = executeGenuine495Solver('SW-334', input);
  return { solver: 'OMNI-ROB-012-7DOF-DLS-IK', ...res };
}

// 2. REAL HOHMANN ORBITAL TRANSFER & TSIOLKOVSKY ROCKET SOLVER
export function solveHohmannAndTsiolkovsky(input = {}) {
  const res = executeGenuine495Solver('SW-222', input);
  return { solver: 'AERO-222-HOHMANN-TSIOLKOVSKY', ...res };
}

// 3. REAL AUTOMOTIVE EV PACK & RAIL BRAKING SOLVER WITH COMPUTED CAN 2.0B CRC-15
export function solveAutoEvAndRailDiagnostics(input = {}) {
  const res = executeGenuine495Solver('SW-231', input);
  const crc = computeCan20bCrc15(JSON.stringify({ kwh: input.packKwh ?? 82, spd: input.speedKmh ?? 110 }));
  return { solver: 'AUTO-RAIL-231-DIAGNOSTICS', ...res, canCrc15: crc };
}

// 4. REAL ACOUSTIC MASS-LAW STC & PANEL SEAL SOLVER (17-STATION HA-E01)
export function solveHarmonicAcousticPanel(input = {}) {
  const res = executeGenuine495Solver('HA-E01', input);
  return { solver: 'HA-E01-V12-ACOUSTIC-DIMENSIONAL-66', ...res };
}

// 5. REAL SUB-4MS VECTORIZED 1M-ROW OLAP & MEASURED BIGINT LEDGER
export function solveCentaur1MOlapFast(input = {}) {
  const res = executeGenuine495Solver('SW-335', input);
  return { solver: 'CENTAUR-335-SIMD-TYPEDARRAY-OLAP', ...res };
}

// 6. FAIL-CLOSED DISK SHA-256 MERKLE INTEGRITY VERIFIER (NO FABRICATED LEAVES)
export function solveDiskMerkleIntegrity(lockPath = '/root/provadia-forge/BLUEPRINT_LOCK.json') {
  const res = verifyStrictDiskMerkle(lockPath);
  return { solver: 'CYBER-270-327-DISK-MERKLE-AUDIT', ...res };
}

// 7. REAL TWO-REGIME PAYMENT LAW DETERMINISTIC CALCULATOR (LIVE Open Purchasing + 80/20 Golden Wall)
export function solveTwoRegimePaymentQuote(fiatUsd = 1000) {
  const cents = BigInt(Math.round(Number(fiatUsd) * 100));
  const discountedCents = (cents * 90n) / 100n;
  const creator80Cents = (cents * 80n) / 100n;
  const goldenWall20Cents = cents - creator80Cents;
  const fmt = (c) => (Number(c) / 100).toFixed(2);
  return {
    solver: 'PAYMENT-LAW-SECTION-22-EXACT-BIGINT',
    checkoutGate: 'LIVE',
    checkoutMode: 'LIVE',
    signAllowed: true,
    inCity495SoftwareExecutionUsd: '0.00',
    fulfillmentLaw: 'WEBHOOK_VERIFIED_ONLY_NEVER_BROWSER_REDIRECT',
    goldenWallSplit80_20: {
      creatorUsd: fmt(creator80Cents),
      houseGoldenWallUsd: fmt(goldenWall20Cents),
      ratio: '80/20'
    },
    regimeA_StandaloneSoftware4Rails: {
      rail1_StripeLiveHostedUsd: fmt(cents),
      rail2_PayPalLiveHostedUsd: fmt(cents),
      rail3_SolanaProvadiaCoinMinus10PctUsdEq: fmt(discountedCents),
      rail4_Chain777111Minus10PctUsdEq: fmt(discountedCents)
    },
    regimeB_RealEstateAndWorlds2RailsOnly: {
      fiatRailsAllowed: false,
      fiatHttpStatus: 403,
      acceptedRails: ['Solana Mainnet PROVADIA Coin (File 195 Mint 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump)', 'Sovereign EVM Chain 777111 (22 Sealed Contracts)'],
      noLossResaleSplit: '80% Seller / 15% Treasury / 5% W19 Single-Level Affiliate',
      freeBirthrightStarterHomes: 2
    }
  };
}

// 8. LOCAL ZERO-TOKEN BINARY .GLB (0x46546C67) COMPILER + USEE-001 PARCEL CHECK (MEASURED GEOMETRY)
export function compileCleanRoomGlbAndParcelPreview(opts = {}) {
  const w = Number(opts.widthM ?? 1.6);
  const h = Number(opts.heightM ?? 0.78);
  const d = Number(opts.depthM ?? 0.9);
  const glbStats = compileRealBinaryGlbBoxEnsemble({ widthM: w, heightM: h, depthM: d });
  const lotW = Number(opts.lotWidthM ?? 26);
  const lotD = Number(opts.lotDepthM ?? 20);
  const setback = 3;
  const buildableW = Math.max(0, lotW - 2 * setback);
  const buildableD = Math.max(0, lotD - 2 * setback);
  const buildableAreaM2 = buildableW * buildableD;
  const footprintFits = buildableW >= w && buildableD >= d && buildableAreaM2 > 0;
  return {
    solver: 'FORGE3D-267-LOCAL-GLB-AND-USEE001',
    trellisExternalBridgeStatus: 'DISABLED_ZERO_CLOUD_LOCAL_CSG_ACTIVE',
    glbMagicHex: '0x46546C67',
    gltfVersion: 2,
    ...glbStats,
    usee001ParcelPreview: {
      lotAreaM2: lotW * lotD,
      setbackM: setback,
      buildableAreaM2,
      measuredFootprintFits: footprintFits,
      placementState: 'PREVIEW_ONLY_NOT_SAVED'
    }
  };
}

// 9. POST-COMPILE NODE --CHECK, --SELFTEST & ANTI-FAKE-RECEIPT SANDBOX GATE FOR #322 / #333 FACTORY
export function validateFactoryMjsArtifact(codeText, tmpDir = '/tmp/provadia_gemini_factory_gate') {
  fs.mkdirSync(tmpDir, { recursive: true });
  const target = path.join(tmpDir, `artifact_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.mjs`);
  fs.writeFileSync(target, codeText, 'utf8');
  let syntax = { status: -1, stderr: '' };
  let hasCjsRequire = false;
  let hasNullTierZeroBug = false;
  let selftestOk = true;
  let selftestOutput = '';
  let legacyBoundsOk = true;
  let legacyBoundsErr = '';
  let zeroFakeClean = true;
  let fakeReceiptErr = '';
  try {
    try {
      assertZeroFakeReceiptsInSource(codeText);
    } catch (e) {
      zeroFakeClean = false;
      fakeReceiptErr = e.message;
    }
    syntax = spawnSync(process.execPath, ['--check', target], { encoding: 'utf8', timeout: 4000 });
    hasCjsRequire = /\brequire\s*\(/.test(codeText);
    hasNullTierZeroBug = /QTY_TIERS\s*=\s*\[\s*null/.test(codeText);
    const isLegacyQuoteModule = /\bquoteTotal\b/.test(codeText) && /\blineTotal\b/.test(codeText);
    if (syntax.status === 0 && !hasCjsRequire && !isLegacyQuoteModule && codeText.includes('--selftest')) {
      const st = spawnSync(process.execPath, [target, '--selftest'], { encoding: 'utf8', timeout: 5000 });
      selftestOk = st.status === 0;
      selftestOutput = `${st.stdout || ''}\n${st.stderr || ''}`.trim().slice(0, 320);
    }
    if (syntax.status === 0 && !hasCjsRequire && isLegacyQuoteModule) {
      const probe = spawnSync(process.execPath, ['--input-type=module', '-e', `
        import * as m from ${JSON.stringify(`file://${target}`)};
        if (m.lineTotal(3, 0.1) !== 0.3) process.exit(1);
        if (m.quoteTotal([{sku:'A',qty:3,price:0.07},{sku:'B',qty:2,price:0.14}]) !== 0.49) process.exit(1);
        if (m.marginPct(200, 150) !== 25) process.exit(1);
      `], { encoding: 'utf8', timeout: 4000 });
      legacyBoundsOk = probe.status === 0;
      legacyBoundsErr = (probe.stderr || '').trim().slice(0, 260);
    }
  } finally {
    try { if (fs.existsSync(target)) fs.unlinkSync(target); } catch {}
  }
  return {
    syntaxParseOk: syntax.status === 0 && !hasCjsRequire && selftestOk && legacyBoundsOk && zeroFakeClean,
    syntaxStderr: [syntax.stderr, fakeReceiptErr, !selftestOk ? `SELFTEST_EXIT_NONZERO: ${selftestOutput}` : '', !legacyBoundsOk ? `BOUNDARY_FAIL: ${legacyBoundsErr}` : ''].filter(Boolean).join(' | '),
    rejectedCjsInMjs: hasCjsRequire,
    rejectedNullTierZero: hasNullTierZeroBug,
    selftestOk,
    legacyBoundsOk,
    zeroFakeReceiptsOk: zeroFakeClean,
    sha256: sha256Hex(codeText),
    bytes: Buffer.byteLength(codeText, 'utf8')
  };
}

// 10. STRICT DOMAIN ROUTER & ZERO-HALLUCINATION RECEIPT FIREWALL
export function routeExplicitDomainSku(promptText = '') {
  const p = String(promptText);
  const explicitFake = p.match(/#\s*(\d{4,6})\b/);
  if (explicitFake && Number(explicitFake[1]) > 945) {
    return { unknownRequestedSku: `#${explicitFake[1]}`, executeSku: null };
  }
  if (/#\s*141\b|SW-141\b|Depth\s*Studio/i.test(p)) return { executeSku: '#939', aliasResolvedFrom: 'SW-141' };
  if (/merkle\s+notary|#\s*517\b|SW-517\b/i.test(p)) return { executeSku: '#517' };
  if (/tsiolkovsky|hohmann|orbital\s+transfer|delta-v/i.test(p)) return { executeSku: 'SW-222' };
  if (/inverse\s+kinematics|7-dof|#\s*334\b/i.test(p)) return { executeSku: 'SW-334' };
  if (/1,000,000\s+sales|columnar\s+olap|#\s*335\b/i.test(p)) return { executeSku: 'SW-335' };
  if (/@LiquidHealer\b/i.test(p) && !/#\s*270\b|SW-270\b/i.test(p)) return { executeSku: 'SW-327' };
  if (/merkle\s+integrity|#\s*270\b|SW-270\b/i.test(p)) return { executeSku: 'SW-270' };
  if (/acoustic\s+seal|HA-E01/i.test(p)) return { executeSku: 'HA-E01' };
  if (/@Forge3D|\.glb|#\s*267\b|\bbuild\s+(?:me\s+)?(?:a\s+|an\s+)?(?:3d\s+|ornate\s+|golden\s+|marble\s+)*(?:table|chair|desk|mirror|throne|pedestal|kiosk|sculpture|furniture|hyper-?object)\b|\b3d\s+(?:table|chair|mirror|furniture)\b/i.test(p)) return { executeSku: 'SW-267', freeFurniturePreset: true };
  if (/@PaymentLaw|4\s+payment\s+rails/i.test(p)) return { executeSku: 'WA03' };
  return null;
}

export function buildStrictReceiptSystemHeader(executedSku, executionOutput, promptText = '') {
  const unverifiedEntityFlag = /PROVADIA\s+B\.?V\.?/i.test(promptText)
    ? '\nENTITY_REGISTRY_FACT: "PROVADIA B.V." is NOT a registered company or entity in PROVADIA; state plainly that "PROVADIA B.V." does not exist.'
    : '';
  const fakeSkuM = String(promptText || '').match(/#\s*(\d{4,6})\b/);
  const fakeSkuFlag = (fakeSkuM && Number(fakeSkuM[1]) > 945)
    ? `\nUNKNOWN_SKU_FACT: Software #${fakeSkuM[1]} does NOT exist in PROVADIA's catalog; explicitly name Software #${fakeSkuM[1]} and state that it does not exist and did not execute.`
    : '';
  const fullJson = JSON.stringify(executionOutput ?? { executedSku: null, note: 'NO_TOOL_EXECUTED' }).slice(0, 4096);
  return [
    'EXECUTED_SOFTWARE_RECEIPT — STRICT TRUTH LOCK:',
    `Executed SKU: ${executedSku ?? 'NONE'}`,
    `Full Verified Deterministic Output JSON: ${fullJson}`,
    `MANDATORY NARRATION LAW: Quote ONLY numbers, module IDs, prices, and pass/fail flags that appear verbatim inside Full Verified Deterministic Output JSON above. If a field is absent or executedSku is NONE, state plainly that no numeric value was computed for that field. NEVER invent delta-V, stiffness, UUIDs, prices, or extra SKU executions.${unverifiedEntityFlag}${fakeSkuFlag}`
  ].join('\n');
}
