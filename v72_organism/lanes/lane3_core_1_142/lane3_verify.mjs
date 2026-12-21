// PROVADIA v72.0.0 — Lane 3 Comprehensive Verification Harness
// Verifies all 142 Core Softwares (#1-#142), Suite #5 SP-01..20, and all 35/35 File 298 Offline Workbench tools.
// A PROVADIA Production.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  LANE_META,
  GGUF_MAGIC_LE,
  FILE298_TOOLS_CATALOG,
  executeCoreSoftware,
  executeFile298Tool,
  executeSpatialInstrument,
  computeExactAmortizationSchedule,
  computePertCpmDag,
  buildValidGgufHeaderBuffer,
} from './index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function runLane3Verification() {
  // 0. Verify LANE_META contract
  assert.equal(LANE_META.laneId, 3);
  assert.deepEqual(LANE_META.softwaresCovered, [1, 142]);
  assert.equal(LANE_META.file298Tools, 35);
  assert.equal(LANE_META.checkoutGate, 'REHEARSAL');
  assert.equal(LANE_META.signAllowed, false);

  // 1. Execute ALL 142 Core Softwares (1..142) and verify live math responses
  let corePassed = 0;
  for (let id = 1; id <= 142; id += 1) {
    const res = executeCoreSoftware(id, {});
    assert.equal(res.status, 'OK', `Software #${id} did not return status OK`);
    assert.equal(res.softwareId, id, `Software #${id} mismatched softwareId`);
    assert.equal(res.regime, 'REGIME_A_4RAIL', `Software #${id} regime mismatch`);
    assert.equal(res.coinDiscountBps, '2000', `Software #${id} must carry 2000 bps (-20%) Coin discount`);
    assert.equal(res.credit, 'A PROVADIA Production.');
    assert.ok(res.result && typeof res.result === 'object', `Software #${id} missing domain result object`);
    corePassed += 1;
  }
  assert.equal(corePassed, 142);

  // 2. Execute ALL 20 Suite #5 Spatial Instruments (SP-01..SP-20)
  let sp20Passed = 0;
  for (let sp = 1; sp <= 20; sp += 1) {
    const out = executeSpatialInstrument(`SP-${String(sp).padStart(2, '0')}`, {});
    assert.equal(out.status, 'OK');
    assert.ok(out.metrics && typeof out.metrics === 'object');
    sp20Passed += 1;
  }
  assert.equal(sp20Passed, 20);

  // 3. Deep Check A: Exact Amortization Principal Conservation (sum P_t === L)
  const amort360 = computeExactAmortizationSchedule({
    principalCents: 35000000n,
    annualRateBps: 650n,
    periodsPerYear: 12n,
    totalPeriods: 360n,
  });
  assert.equal(amort360.principalConserved, true);
  assert.equal(amort360.scheduledPaymentCents, '221224');
  const manualPrincipalSum360 = amort360.schedule.reduce((acc, row) => acc + BigInt(row.principalCents), 0n);
  assert.equal(manualPrincipalSum360, 35000000n);
  assert.equal(amort360.schedule[amort360.schedule.length - 1].remainingBalanceCents, '0');

  const amortPrime = computeExactAmortizationSchedule({
    principalCents: 12345679n,
    annualRateBps: 713n,
    periodsPerYear: 12n,
    totalPeriods: 37n,
  });
  const manualPrincipalSumPrime = amortPrime.schedule.reduce((acc, row) => acc + BigInt(row.principalCents), 0n);
  assert.equal(manualPrincipalSumPrime, 12345679n);
  assert.equal(amortPrime.principalConserved, true);

  // 4. Deep Check B: 7-Node PERT/CPM DAG Critical Path & Float Accuracy
  const pert7 = computePertCpmDag({
    tasks: [
      { id: 'A', duration: 4, predecessors: [] },
      { id: 'B', duration: 6, predecessors: ['A'] },
      { id: 'C', duration: 3, predecessors: ['A'] },
      { id: 'D', duration: 5, predecessors: ['B'] },
      { id: 'E', duration: 8, predecessors: ['B', 'C'] },
      { id: 'F', duration: 4, predecessors: ['D', 'E'] },
      { id: 'G', duration: 2, predecessors: ['F'] },
    ],
  });
  assert.equal(pert7.projectDuration, 24);
  assert.deepEqual(pert7.criticalPath, ['A', 'B', 'E', 'F', 'G']);
  const nodeC = pert7.schedule.find((n) => n.id === 'C');
  const nodeD = pert7.schedule.find((n) => n.id === 'D');
  const nodeE = pert7.schedule.find((n) => n.id === 'E');
  assert.equal(nodeC.totalFloat, 3);
  assert.equal(nodeD.totalFloat, 3);
  assert.equal(nodeE.totalFloat, 0);
  assert.equal(nodeE.ES, 10);
  assert.equal(nodeE.EF, 18);

  let cycleCaught = false;
  try {
    computePertCpmDag({
      tasks: [
        { id: 'X', duration: 2, predecessors: ['Y'] },
        { id: 'Y', duration: 3, predecessors: ['X'] },
      ],
    });
  } catch (err) {
    cycleCaught = err.message.includes('CYCLE_DETECTED');
  }
  assert.equal(cycleCaught, true);

  // 5. Deep Check C: #137 Aeternum Market DNA Pro Exact BigInt VWAP, TWAP & Max Drawdown
  const s137 = executeCoreSoftware(137, {
    bars: [
      { timestampMs: 0n, durationMs: 60000n, priceCents: 10000n, volumeUnits: 100n, buyVolumeUnits: 60n, sellVolumeUnits: 40n },
      { timestampMs: 60000n, durationMs: 60000n, priceCents: 12000n, volumeUnits: 300n, buyVolumeUnits: 250n, sellVolumeUnits: 50n },
      { timestampMs: 120000n, durationMs: 60000n, priceCents: 9000n, volumeUnits: 200n, buyVolumeUnits: 50n, sellVolumeUnits: 150n },
      { timestampMs: 180000n, durationMs: 60000n, priceCents: 11000n, volumeUnits: 400n, buyVolumeUnits: 340n, sellVolumeUnits: 60n },
    ],
  }).result;
  assert.equal(s137.vwapCents, '10800');
  assert.equal(s137.twapCents, '10500');
  assert.equal(s137.maxDrawdownBps, '2500');
  assert.equal(s137.maxDrawdownPeakCents, '12000');
  assert.equal(s137.maxDrawdownTroughCents, '9000');
  assert.equal(s137.orderflowImbalanceBps, '4000');
  assert.equal(s137.zeroFloats, true);
  assert.ok(BigInt(s137.realizedVarianceScaled) > 0n);
  assert.equal(s137.dnaStrand.length, 4);

  // 6. Deep Check D: #140 Quote Studio Two-Regime Pricing & Rehearsal Checkout Locks
  const quoteCoin = executeCoreSoftware(140, {
    rail: 'PROVADIA_COIN',
    items: [
      { skuId: 'CORE-010', softwareId: 10, retailUsdCents: 100000n, quantity: 1 }, // -20% => 80000
      { skuId: 'SUITE-143', softwareId: 143, retailUsdCents: 200000n, quantity: 1 }, // -10% => 180000
      { skuId: 'WA26-LOT-7', assetType: 'REAL_ESTATE', retailUsdCents: 500000n, quantity: 1 }, // 0% => 500000
    ],
  }).result;
  assert.equal(quoteCoin.FOUNDER_LIVE_CHECKOUT_GATE, 'REHEARSAL');
  assert.equal(quoteCoin.signAllowed, false);
  assert.equal(quoteCoin.grossRetailUsdCents, '800000');
  assert.equal(quoteCoin.totalDiscountUsdCents, '40000');
  assert.equal(quoteCoin.netPayableUsdCents, '760000');
  assert.equal(quoteCoin.invoiceConserved, true);

  let regimeBFiatRejected = false;
  try {
    executeCoreSoftware(140, {
      rail: 'CARD',
      items: [{ skuId: 'PLANET-01', assetType: 'PLANET', retailUsdCents: 900000n, quantity: 1 }],
    });
  } catch (err) {
    regimeBFiatRejected = err.message.includes('RAIL_REJECTED_REGIME_B_FIAT_FORBIDDEN');
  }
  assert.equal(regimeBFiatRejected, true);

  // 7. Deep Check E: #141 Kooima 4x4 Column-Major Frustum & 3D Sphere/Box Culling
  const s141 = executeCoreSoftware(141, {
    eyePosition: [0.12, -0.08, 0.70],
    screenWidthM: 0.60,
    screenHeightM: 0.34,
    near: 0.1,
    far: 100.0,
    spheres: [
      { id: 'IN_CENTER', center: [0.0, 0.0, -0.2], radius: 0.05 },
      { id: 'CROSS_LEFT', center: [-0.30, 0.0, 0.0], radius: 0.06 },
      { id: 'OUT_LEFT', center: [-5.0, 0.0, -1.0], radius: 0.2 },
      { id: 'OUT_BEHIND_EYE', center: [0.12, -0.08, 1.4], radius: 0.1 },
    ],
    boxes: [
      { id: 'BOX_INSIDE', min: [-0.08, -0.06, -0.40], max: [0.08, 0.06, -0.15] },
      { id: 'BOX_INTERSECT', min: [0.24, -0.05, -0.05], max: [0.42, 0.05, 0.02] },
      { id: 'BOX_BEYOND_FAR', min: [-0.5, -0.5, -140.0], max: [0.5, 0.5, -120.0] },
    ],
  }).result;
  assert.equal(s141.projectionMatrixColMajor.length, 16);
  assert.equal(s141.viewProjectionMatrixColMajor.length, 16);
  assert.equal(s141.screenCornerNdcInvariantVerified, true);
  assert.equal(s141.sphereCulling.find((s) => s.id === 'IN_CENTER').classification, 'INSIDE');
  assert.equal(s141.sphereCulling.find((s) => s.id === 'CROSS_LEFT').classification, 'INTERSECTING');
  assert.equal(s141.sphereCulling.find((s) => s.id === 'OUT_LEFT').classification, 'OUTSIDE');
  assert.equal(s141.sphereCulling.find((s) => s.id === 'OUT_BEHIND_EYE').classification, 'OUTSIDE');
  assert.equal(s141.boxCulling.find((b) => b.id === 'BOX_INSIDE').classification, 'INSIDE');
  assert.equal(s141.boxCulling.find((b) => b.id === 'BOX_INTERSECT').classification, 'INTERSECTING');
  assert.equal(s141.boxCulling.find((b) => b.id === 'BOX_BEYOND_FAR').classification, 'OUTSIDE');

  // 8. Deep Check F & File 298 35/35 Bounded Sandbox Verification
  const tempSandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'provadia-lane3-verify-'));
  let file298Passed = 0;
  try {
    // Write a real binary GGUF header file inside tempSandbox and test #142 file parser
    const ggufPath = path.join(tempSandbox, 'provadia_v72_test.gguf');
    const ggufBuf = buildValidGgufHeaderBuffer({
      version: 3,
      tensorCount: 388n,
      metadata: {
        'general.architecture': 'provadia_moe',
        'general.name': 'provadia-v72-organism',
        'general.quantization_version': 2,
      },
    });
    fs.writeFileSync(ggufPath, ggufBuf);

    const s142 = executeCoreSoftware(142, { filePath: ggufPath }).result;
    assert.equal(s142.ggufHeader.sourceKind, 'FILE');
    assert.equal(s142.ggufHeader.magicUInt32LE, GGUF_MAGIC_LE);
    assert.equal(s142.ggufHeader.version, 3);
    assert.equal(s142.ggufHeader.tensorCount, '388');
    assert.equal(s142.ggufHeader.metadataKvCount, '3');
    assert.equal(s142.ggufHeader.parsedMetadata['general.architecture'], 'provadia_moe');
    assert.equal(s142.tieringPlan.tieringConserved, true);

    // Prepare bounded sub-directory for File 298 filesystem tools (#1, #5, #35)
    const workSubDir = path.join(tempSandbox, 'f298_workspace');
    fs.mkdirSync(path.join(workSubDir, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(workSubDir, 'docs/readme.txt'), 'SOVEREIGN_OFFLINE_WORKBENCH_V72\n');
    fs.writeFileSync(path.join(workSubDir, 'ledger.json'), '{"balanced":true}\n');

    for (let tIdx = 1; tIdx <= 35; tIdx += 1) {
      let customPayload = {};
      if (tIdx === 1) customPayload = { dirPath: workSubDir, sandboxRoot: tempSandbox };
      if (tIdx === 35) customPayload = { workDir: workSubDir, sandboxRoot: tempSandbox, rollback: true };

      const tOut = executeFile298Tool(tIdx, customPayload);
      assert.equal(tOut.status, 'OK', `File 298 tool #${tIdx} status not OK`);
      assert.equal(tOut.cloudEgressBytes, 0);
      assert.equal(tOut.airGapped, true);
      assert.ok(tOut.result && typeof tOut.result === 'object');

      // Spot-assert deterministic mathematical invariants on key tools
      if (tIdx === 1) assert.equal(tOut.result.fileCount, 2);
      if (tIdx === 2) assert.equal(tOut.result.valid, true);
      if (tIdx === 3) assert.equal(tOut.result.reconciled, true);
      if (tIdx === 4) assert.equal(tOut.result.exactReconstructionVerified, true);
      if (tIdx === 5) assert.equal(tOut.result.clean, true);
      if (tIdx === 6) assert.equal(tOut.result.integrityVerified, true);
      if (tIdx === 10) assert.equal(tOut.result.rfc5869TestVectorMatched, true);
      if (tIdx === 11) assert.equal(tOut.result.verifiedAuthentic && tOut.result.tamperRejected, true);
      if (tIdx === 12) assert.equal(tOut.result.roundtripExactMatch && tOut.result.tamperedTagRejected, true);
      if (tIdx === 13) assert.equal(tOut.result.roundtripVerified, true);
      if (tIdx === 14) assert.equal(tOut.result.chainVerified && tOut.result.tamperSimulationDetectedAt === 1, true);
      if (tIdx === 15) assert.equal(tOut.result.exactReassemblyVerified, true);
      if (tIdx === 22) assert.equal(tOut.result.permutationInvarianceVerified, true);
      if (tIdx === 28) assert.equal(tOut.result.zeroFalseNegativesVerified, true);
      if (tIdx === 30) assert.equal(tOut.result.losslessRoundtripVerified, true);
      if (tIdx === 31) assert.equal(tOut.result.ieeeCheckVectorMatched, true);
      if (tIdx === 33) assert.equal(tOut.result.noiseReduced, true);
      if (tIdx === 34) assert.equal(tOut.result.stabilizedWithin2C, true);
      if (tIdx === 35) assert.equal(tOut.result.atomicRollbackVerified && tOut.result.mutationChangedState, true);

      file298Passed += 1;
    }

    // Also verify invoking File 298 by tool code and slug name
    assert.equal(executeFile298Tool('F298-07', {}).toolIndex, 7);
    assert.equal(executeFile298Tool('crc32_adler32_xxframe_checksum_suite', {}).toolIndex, 31);
    assert.equal(FILE298_TOOLS_CATALOG.length, 35);

    // 9. Scan all Lane 3 source files with F298-05 quarantine scanner & header check
    const laneFiles = fs.readdirSync(__dirname).filter((f) => f.endsWith('.mjs')).sort();
    for (const file of laneFiles) {
      const text = fs.readFileSync(path.join(__dirname, file), 'utf8');
      assert.ok(text.includes('// A PROVADIA Production.'), `${file} missing credit header`);
      const scan = executeFile298Tool(5, { label: file, text }).result;
      assert.equal(scan.clean, true, `Quarantine violation detected in ${file}: ${JSON.stringify(scan.findings)}`);
    }
  } finally {
    fs.rmSync(tempSandbox, { recursive: true, force: true });
  }

  assert.equal(file298Passed, 35);

  const summary = {
    status: 'PASS',
    laneId: 3,
    softwaresVerified: corePassed,
    softwareRange: [1, 142],
    spatialSuite5Verified: sp20Passed,
    file298ToolsVerified: file298Passed,
    invariants: {
      amortizationPrincipalConserved: true,
      pert7CriticalPath: pert7.criticalPath,
      pert7ProjectDuration: pert7.projectDuration,
      s137VwapCents: s137.vwapCents,
      s137MaxDrawdownBps: s137.maxDrawdownBps,
      s140CheckoutGate: quoteCoin.FOUNDER_LIVE_CHECKOUT_GATE,
      s140SignAllowed: quoteCoin.signAllowed,
      s140RegimeBFiatRejected: regimeBFiatRejected,
      s141KooimaFrustumVerified: true,
      s142GgufMagicHex: '0x46554747',
      sourceHygieneClean: true,
    },
    credit: 'A PROVADIA Production.',
  };

  console.log(JSON.stringify(summary, null, 2));
}

runLane3Verification();
