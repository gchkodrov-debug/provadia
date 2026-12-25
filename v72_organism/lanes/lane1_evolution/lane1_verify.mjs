// PROVADIA v72 — Lane 1 Comprehensive Verification Harness
// Verifies:
//   1. EVOLUTION 5-Stage Factory: Kahn DAG cycle rejection, 5-stage synthesis in node:vm, and auto-rollback
//   2. USEE-001 BVH & Zoning: SAH-BVH ray occlusion vs O(N) brute-force exact match across 64 3D parcels,
//                             Shoelace area, 2D/3D setback inset, FAR compliance, and solar-shadow envelope
//   3. OME-001 & CES-001:     240-frame 30fps 7-stage choreography, Centripetal Catmull-Rom + SLERP |q|=1
//                             across frames 0..240, and CES-001 Merkle SHA-256 permutation invariance
//   4. G-A1 / SACW-v2 / G-A1-06: Procedural Gothic dome, Catenary arch y=a*cosh(x/a), Fluted column meshes,
//                             Gerstner analytical vs finite-diff normals, Snell law, Fresnel |R+T-1| < 1e-12,
//                             Involute gear tooth profile, contact ratio > 1.2, and multi-stage speed ratio
//   5. Lane 1 Unified Router: LANE_META, executeLane1Tool (all 7 engines), and executeLaneModule
// A PROVADIA Production.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DagCycleError,
  stage1SpecAst,
  stage2DagArchitect,
  runEvolution5Stage,
} from './evolution_5stage_engine.mjs';

import {
  buildParcelBVH,
  checkSightline,
  bruteForceSightline,
  computeShoelacePolygon,
  computeParcelSetback,
  solveParcelFAR,
  solveSolarShadowEnvelope,
} from './usee001_bvh_solver.mjs';

import {
  PROVADIA_LIVING_SIGNATURE_7_STAGES,
  compileOmniforgeTimeline,
  evaluateShotAtFrame,
  serializeCesSceneGraph,
} from './ome001_ces001_director.mjs';

import {
  generateGothicRibbedDome,
  evaluateCatenary,
  generateCatenaryArchMesh,
  generateFlutedColumnMesh,
  evaluateGerstnerWaveSurface,
  computeSnellRefraction,
  computeFresnelOptics,
  SACW_V2_VERTEX_SHADER_GLSL,
  SACW_V2_FRAGMENT_SHADER_GLSL,
  evaluateInvoluteCirclePoint,
  designInvoluteGearPair,
  propagateGearTrainKinematics,
} from './ga1_01_10_pbr_kinematics.mjs';

import {
  LANE_META,
  executeLane1Tool,
  executeLaneModule,
} from './index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function verifyEvolution5Stage() {
  // 1A. Cyclic DAG rejection via Kahn's algorithm
  const cyclicSpec = stage1SpecAst({
    id: 'EVO-CYCLE-REJECT-TEST',
    title: 'Cyclic Dependency Rejection Test',
    index: 180,
    nodes: [
      { id: 'INGEST_SPEC', dependsOn: [] },
      { id: 'ALPHA_CORE', dependsOn: ['INGEST_SPEC', 'GAMMA_SEAL'] },
      { id: 'BETA_MESH', dependsOn: ['ALPHA_CORE'] },
      { id: 'GAMMA_SEAL', dependsOn: ['BETA_MESH'] },
    ],
  });

  let cycleCaught = false;
  let caughtCyclePath = [];
  try {
    stage2DagArchitect(cyclicSpec);
  } catch (err) {
    assert.ok(err instanceof DagCycleError, 'Expected DagCycleError instance');
    assert.equal(err.code, 'DAG_CYCLE_DETECTED');
    assert.ok(err.cyclePath.length >= 3, 'Expected cycle witness path');
    cycleCaught = true;
    caughtCyclePath = err.cyclePath;
  }
  assert.equal(cycleCaught, true, 'Kahn topological sort must reject cyclic DAG');

  const softCycleRes = runEvolution5Stage(cyclicSpec, { throwOnCycle: false });
  assert.equal(softCycleRes.ok, false);
  assert.equal(softCycleRes.cycleDetected, true);

  // 1B. Full 5-stage synthesis & isolated node:vm execution
  const validSynthesis = runEvolution5Stage({
    id: 'EVO-SOVEREIGN-181',
    title: 'Sovereign Spatial Compute Blade',
    index: 181,
    invariants: [{ id: 'INV_MIN_METRIC', kind: 'MIN_SCORE', field: 'metricValue', threshold: 10 }],
  });
  assert.equal(validSynthesis.ok, true, 'Valid 5-stage synthesis must pass Stage 5 sandbox verifier');
  const s2 = validSynthesis.stages.STAGE_2_DAG_ARCHITECT;
  const s3 = validSynthesis.stages.STAGE_3_GOLDEN_ANGLE_VEIN;
  const s4 = validSynthesis.stages.STAGE_4_CODE_AND_UGC_EMITTER;
  const s5 = validSynthesis.stages.STAGE_5_SANDBOX_VERIFIER;

  assert.equal(s2.acyclic, true);
  assert.equal(s2.topologicalOrder.length, 6);
  assert.ok(s3.phyllotaxis.r > 120);
  assert.ok(s3.crownBezier.arcLength > 180);
  assert.ok(s3.keelBezier.arcLength > 150);
  assert.equal(s3.ratchetGate.ok, true);
  assert.equal(s4.ugcValidation.valid, true);
  assert.equal(s4.files.length, 3);
  assert.equal(s5.passed, true);
  assert.equal(s5.rolledBack, false);

  // 1C. Transactional Stage 5 automatic rollback on invariant failure
  const rollbackDir = fs.mkdtempSync(path.join(os.tmpdir(), 'provadia-lane1-rb-'));
  const sentinelPath = path.join(rollbackDir, 'evo_rollback_182.mjs');
  fs.writeFileSync(sentinelPath, '// PRE-EXISTING SENTINEL CONTENT\n', 'utf8');

  const failedRun = runEvolution5Stage(
    {
      id: 'EVO-ROLLBACK-182',
      title: 'Rollback Verification Module',
      index: 182,
      invariants: [
        { id: 'INV_IMPOSSIBLE_THRESHOLD', kind: 'MIN_SCORE', field: 'metricValue', threshold: 1e15 },
      ],
    },
    { outDir: rollbackDir }
  );

  assert.equal(failedRun.ok, false, 'Impossible invariant must fail Stage 5');
  assert.equal(failedRun.stages.STAGE_5_SANDBOX_VERIFIER.rolledBack, true, 'Stage 5 must auto-rollback');
  assert.equal(
    fs.readFileSync(sentinelPath, 'utf8'),
    '// PRE-EXISTING SENTINEL CONTENT\n',
    'Pre-existing file must be restored byte-for-byte on rollback'
  );
  assert.equal(
    fs.existsSync(path.join(rollbackDir, 'evo_rollback_182.manifest.json')),
    false,
    'Newly staged manifest file must be deleted on rollback'
  );
  fs.rmSync(rollbackDir, { recursive: true, force: true });

  // 1D. Direct CLI entrypoint check
  const cliPath = path.join(__dirname, 'evolution_5stage_engine.mjs');
  const cliStdout = execFileSync(process.execPath, [cliPath, '--id', 'EVO-CLI-VERIFY', '--index', '185'], {
    encoding: 'utf8',
  });
  const cliJson = JSON.parse(cliStdout.trim());
  assert.equal(cliJson.ok, true);
  assert.equal(cliJson.sandboxPassed, true);

  return {
    cycleRejected: true,
    cycleWitness: caughtCyclePath,
    synthesizedIslandCoords: s3.phyllotaxis,
    crownArcLength: s3.crownBezier.arcLength,
    keelArcLength: s3.keelBezier.arcLength,
    rollbackVerified: true,
    cliVerified: true,
  };
}

function verifyUsee001BvhAndZoning() {
  // Build deterministic 8x8 urban grid = 64 3D building parcels with varied footprints and heights
  const parcels64 = [];
  for (let gx = 0; gx < 8; gx++) {
    for (let gz = 0; gz < 8; gz++) {
      const idx = gx * 8 + gz;
      const cx = (gx - 3.5) * 22 + ((idx % 3) - 1) * 1.8;
      const cz = (gz - 3.5) * 22 + (((idx * 5) % 3) - 1) * 1.8;
      const halfW = 5.5 + (idx % 4) * 1.1;
      const halfD = 5.0 + ((idx * 3) % 4) * 1.15;
      const baseH = (idx % 11 === 0) ? 4.0 : 0.0; // occasional elevated skybridge/podium
      const topH = 14.0 + ((idx * 17 + 9) % 58);
      parcels64.push({
        id: `PARCEL-${String(idx).padStart(2, '0')}`,
        min: [cx - halfW, baseH, cz - halfD],
        max: [cx + halfW, topH, cz + halfD],
      });
    }
  }
  assert.equal(parcels64.length, 64);

  const bvh = buildParcelBVH(parcels64, { maxLeafSize: 2 });
  assert.equal(bvh.primitiveCount, 64);

  // Test 160 diverse deterministic 3D rays (horizontal, diagonal, steep aerial, street-canyon, grazing, interior)
  let occludedCount = 0;
  let clearCount = 0;
  let maxDistDiff = 0;

  for (let r = 0; r < 160; r++) {
    const angleA = r * 2.399963229728653; // golden angle radians
    const angleB = (r * 0.713 + 1.1) % (Math.PI * 2);
    const radA = 18 + (r % 13) * 9.5;
    const radB = 15 + ((r * 7) % 15) * 8.8;

    const origin = [
      radA * Math.cos(angleA),
      1.5 + ((r * 11) % 75),
      radA * Math.sin(angleA),
    ];
    const target = [
      radB * Math.cos(angleB + Math.PI * 0.75),
      2.0 + ((r * 19 + 5) % 75),
      radB * Math.sin(angleB + Math.PI * 0.75),
    ];

    const bvhHit = checkSightline(bvh, origin, target);
    const bfHit = bruteForceSightline(parcels64, origin, target);

    assert.equal(bvhHit.occluded, bfHit.occluded, `Occlusion mismatch on ray ${r}`);
    assert.equal(bvhHit.blockingParcelId, bfHit.blockingParcelId, `Blocking parcel ID mismatch on ray ${r}`);

    if (bvhHit.occluded) {
      occludedCount++;
      const distDiff = Math.abs(bvhHit.hitDistance - bfHit.hitDistance);
      if (distDiff > maxDistDiff) maxDistDiff = distDiff;
      assert.ok(distDiff < 1e-12, `Hit distance mismatch ${distDiff} on ray ${r}`);
    } else {
      clearCount++;
      assert.equal(bvhHit.hitDistance, null);
      assert.equal(bvhHit.clearCorridorRatio, 1.0);
    }

    assert.ok(
      Math.abs(bvhHit.clearCorridorRatio - bfHit.clearCorridorRatio) < 1e-12,
      `Clear corridor ratio mismatch on ray ${r}`
    );
  }
  assert.ok(occludedCount > 40 && clearCount > 20, 'Ray suite must exercise both occluded and clear paths');

  // Verify Shoelace, Setback, FAR & Solar-Shadow Envelope on a 50m x 40m rectangular lot (= 2000 m^2)
  const rectLot = [
    { x: 0, y: 0 },
    { x: 50, y: 0 },
    { x: 50, y: 40 },
    { x: 0, y: 40 },
  ];
  const polyStats = computeShoelacePolygon(rectLot);
  assert.ok(Math.abs(polyStats.area - 2000) < 1e-9);
  assert.ok(Math.abs(polyStats.perimeter - 180) < 1e-9);

  // Uniform 5m setback => 40m x 30m = 1200 m^2 exact buildable footprint
  const setbackRes = computeParcelSetback(rectLot, 5.0, { maxHeight: 42, podiumHeight: 14, towerStepback: 3.0 });
  assert.ok(Math.abs(setbackRes.buildableArea - 1200) < 1e-7, `Expected 1200 m^2, got ${setbackRes.buildableArea}`);
  assert.ok(setbackRes.envelope3D.totalEnvelopeVolume > 0);

  const farRes = solveParcelFAR(rectLot, { setback: 5.0, maxFAR: 4.2, maxHeight: 42, floorToFloorHeight: 3.5, maxLotCoverage: 0.65 });
  assert.equal(farRes.compliant, true);
  assert.ok(Math.abs(farRes.achievedFAR - 4.2) < 1e-9);
  assert.equal(farRes.storyCount, 7); // 2000 * 4.2 = 8400 m^2 / 1200 m^2 = 7 stories exact

  const solarRes = solveSolarShadowEnvelope(rectLot, { setback: 5.0, solarFenceHeight: 8.0, maxHeight: 60.0, gridResolution: 12 });
  assert.ok(solarRes.solarEnvelopeVolume > 0);
  assert.ok(solarRes.peakPermittedHeight > 8.0 && solarRes.peakPermittedHeight <= 60.0);
  assert.ok(solarRes.castShadowTotalArea >= setbackRes.buildableArea);

  return {
    parcelCount: 64,
    bvhSubtreeNodes: bvh.subtreeNodeCount,
    raysTested: 160,
    occludedRays: occludedCount,
    clearRays: clearCount,
    maxHitDistanceErrorVsBruteForce: maxDistDiff,
    shoelaceLotArea: polyStats.area,
    setbackBuildableArea: setbackRes.buildableArea,
    achievedFAR: farRes.achievedFAR,
    solarEnvelopeVolume: Math.round(solarRes.solarEnvelopeVolume * 100) / 100,
  };
}

function verifyOme001AndCes001() {
  const timeline = compileOmniforgeTimeline({
    projectId: 'OME-VERIFY-240',
    title: 'PROVADIA Living Signature 7-Stage Verification Choreography',
  });

  assert.equal(timeline.totalFrames, 240);
  assert.equal(timeline.fps, 30);
  assert.deepEqual(timeline.stageOrder, [
    'PRESENT',
    'AWAKEN',
    'SEPARATE',
    'REVEAL',
    'EXPLAIN',
    'DEMONSTRATE',
    'REASSEMBLE',
  ]);

  let maxQuatNormError = 0;
  const visitedStages = [];
  for (let frame = 0; frame <= 240; frame++) {
    const shot = evaluateShotAtFrame(timeline, frame);
    const q = shot.rotation;
    const norm = Math.hypot(q.x, q.y, q.z, q.w);
    const err = Math.abs(norm - 1.0);
    if (err > maxQuatNormError) maxQuatNormError = err;
    assert.ok(err < 1e-12, `Frame ${frame} quaternion norm deviated from 1: ${norm}`);
    assert.ok(
      Number.isFinite(shot.position.x) && Number.isFinite(shot.position.y) && Number.isFinite(shot.position.z),
      `Frame ${frame} camera position non-finite`
    );
    if (visitedStages[visitedStages.length - 1] !== shot.stage) {
      visitedStages.push(shot.stage);
    }
  }

  // Also test fractional subframes for Catmull-Rom & SLERP continuity
  for (const subFrame of [12.35, 74.8, 149.125, 222.6]) {
    const subShot = evaluateShotAtFrame(timeline, subFrame);
    assert.ok(Math.abs(subShot.quaternionNorm - 1.0) < 1e-12);
  }

  assert.deepEqual(visitedStages, [...PROVADIA_LIVING_SIGNATURE_7_STAGES]);

  // Verify exact keyframe interpolation on Centripetal Catmull-Rom spline
  for (const kf of timeline.cameraKeyframes) {
    const shotAtKf = evaluateShotAtFrame(timeline, kf.frame);
    const posErr = Math.hypot(
      shotAtKf.position.x - kf.position.x,
      shotAtKf.position.y - kf.position.y,
      shotAtKf.position.z - kf.position.z
    );
    assert.ok(posErr < 1e-9, `Catmull-Rom missed keyframe ${kf.frame} by ${posErr}`);
  }

  // Seamless loop start/end explosion state
  const shot0 = evaluateShotAtFrame(timeline, 0);
  const shot140 = evaluateShotAtFrame(timeline, 140);
  const shot240 = evaluateShotAtFrame(timeline, 240);
  assert.equal(shot0.explosionFactor, 0);
  assert.equal(shot140.explosionFactor, 1);
  assert.ok(Math.abs(shot240.explosionFactor) < 1e-12);

  // CES-001 Scene Graph Deterministic SHA-256 Digest Invariance under key reordering
  const graphA = serializeCesSceneGraph({
    id: 'ROOT-1',
    name: 'Vault Scene',
    kind: 'SCENE_ROOT',
    translation: [10, 5, -3],
    children: [
      { id: 'CHILD-1', kind: 'MESH', translation: [2, 4, 6], material: { metallic: 0.9, roughness: 0.2 } },
    ],
  });
  const graphB = serializeCesSceneGraph({
    children: [
      { material: { roughness: 0.2, metallic: 0.9 }, translation: [2, 4, 6], kind: 'MESH', id: 'CHILD-1' },
    ],
    translation: [10, 5, -3],
    kind: 'SCENE_ROOT',
    name: 'Vault Scene',
    id: 'ROOT-1',
  });

  assert.equal(graphA.rootDigest, graphB.rootDigest, 'CES-001 SHA-256 digest must be invariant to property order');
  assert.deepEqual(graphA.flatNodes[1].worldTranslation, [12, 9, 3]);

  return {
    framesVerified: 241,
    stagesTraversed: visitedStages.length,
    maxQuaternionNormError: maxQuatNormError,
    ces001RootDigest: graphA.rootDigest,
    ces001Nodes: graphA.nodeCount,
  };
}

function verifyMeshIntegrity(mesh, label) {
  assert.ok(mesh.positions instanceof Float32Array && mesh.positions.length >= 9, `${label}: empty positions`);
  assert.ok(mesh.normals instanceof Float32Array && mesh.normals.length === mesh.positions.length, `${label}: normals size mismatch`);
  assert.ok(mesh.uvs instanceof Float32Array && mesh.uvs.length === (mesh.positions.length / 3) * 2, `${label}: uvs size mismatch`);
  assert.ok(mesh.indices instanceof Uint32Array && mesh.indices.length >= 3 && mesh.indices.length % 3 === 0, `${label}: invalid indices`);
  assert.ok(mesh.surfaceArea > 0, `${label}: surfaceArea must be > 0`);

  const vCount = mesh.positions.length / 3;
  for (let i = 0; i < mesh.indices.length; i++) {
    assert.ok(mesh.indices[i] < vCount, `${label}: index out of bounds`);
  }
  for (let v = 0; v < vCount; v++) {
    const nx = mesh.normals[v * 3];
    const ny = mesh.normals[v * 3 + 1];
    const nz = mesh.normals[v * 3 + 2];
    const nLen = Math.hypot(nx, ny, nz);
    assert.ok(Math.abs(nLen - 1.0) < 1e-5, `${label}: non-unit vertex normal at vertex ${v}: ${nLen}`);
  }
}

function verifyGa1SacwAndInvolute() {
  // 4A. G-A1-01..10 Procedural PBR Architecture Meshes
  const dome = generateGothicRibbedDome({ ribCount: 8, radialRings: 20, segmentsPerBay: 8 });
  const arch = generateCatenaryArchMesh({ span: 16, rise: 12, archSegments: 40 });
  const column = generateFlutedColumnMesh({ fluteCount: 20, height: 10, heightSegments: 32 });

  verifyMeshIntegrity(dome, 'GothicRibbedDome');
  verifyMeshIntegrity(arch, 'CatenaryArch');
  verifyMeshIntegrity(column, 'FlutedColumn');

  // Verify exact catenary law y = a * cosh(x / a) at every centerline station
  for (const sample of arch.centerlineSamples) {
    const exactY = arch.catenaryParameterA * Math.cosh(sample.x / arch.catenaryParameterA);
    assert.ok(Math.abs(sample.catenaryY - exactY) < 1e-12);
    assert.ok(Math.abs(evaluateCatenary(sample.x, arch.catenaryParameterA) - exactY) < 1e-12);
  }
  assert.ok(Math.abs(arch.crownHeight - 12.0) < 1e-11);

  // 4B. SACW-v2 Gerstner Surface + Analytical Normal vs Central Finite-Difference Check
  const x0 = 5.25;
  const z0 = -3.75;
  const t0 = 2.4;
  const waveSample = evaluateGerstnerWaveSurface(x0, z0, t0);
  assert.ok(Math.abs(waveSample.normalNorm - 1.0) < 1e-14);
  assert.ok(waveSample.normal.y > 0, 'Gerstner normal must point upward (+Y)');

  const h = 1e-6;
  const pxPlus = evaluateGerstnerWaveSurface(x0 + h, z0, t0).position;
  const pxMinus = evaluateGerstnerWaveSurface(x0 - h, z0, t0).position;
  const pzPlus = evaluateGerstnerWaveSurface(x0, z0 + h, t0).position;
  const pzMinus = evaluateGerstnerWaveSurface(x0, z0 - h, t0).position;

  const dPdx = { x: (pxPlus.x - pxMinus.x) / (2 * h), y: (pxPlus.y - pxMinus.y) / (2 * h), z: (pxPlus.z - pxMinus.z) / (2 * h) };
  const dPdz = { x: (pzPlus.x - pzMinus.x) / (2 * h), y: (pzPlus.y - pzMinus.y) / (2 * h), z: (pzPlus.z - pzMinus.z) / (2 * h) };
  const fdCross = {
    x: dPdz.y * dPdx.z - dPdz.z * dPdx.y,
    y: dPdz.z * dPdx.x - dPdz.x * dPdx.z,
    z: dPdz.x * dPdx.y - dPdz.y * dPdx.x,
  };
  const fdLen = Math.hypot(fdCross.x, fdCross.y, fdCross.z);
  const fdNormal = { x: fdCross.x / fdLen, y: fdCross.y / fdLen, z: fdCross.z / fdLen };
  const normalDiff = Math.hypot(
    waveSample.normal.x - fdNormal.x,
    waveSample.normal.y - fdNormal.y,
    waveSample.normal.z - fdNormal.z
  );
  assert.ok(normalDiff < 1e-7, `Analytical Gerstner normal diverged from finite difference: ${normalDiff}`);

  // Snell's Law Refraction & Total Internal Reflection
  const snellAirToWater = computeSnellRefraction({ x: 0.5, y: -0.8660254, z: 0 }, { x: 0, y: 1, z: 0 }, 1.000293, 1.333);
  assert.equal(snellAirToWater.totalInternalReflection, false);
  assert.ok(snellAirToWater.snellResidual < 1e-14);

  const snellWaterToAirTIR = computeSnellRefraction({ x: 0.9, y: -0.4358899, z: 0 }, { x: 0, y: 1, z: 0 }, 1.333, 1.000293);
  assert.equal(snellWaterToAirTIR.totalInternalReflection, true);
  assert.equal(snellWaterToAirTIR.refractedVector, null);

  // Fresnel energy conservation |R + T - 1| < 1e-12 across 0..90 deg (air->water & water->air TIR)
  let maxFresnelError = 0;
  for (let deg = 0; deg <= 90; deg++) {
    const rad = (deg * Math.PI) / 180;
    const fw1 = computeFresnelOptics(rad, 1.000293, 1.333);
    const fw2 = computeFresnelOptics(rad, 1.333, 1.000293);
    const err1 = Math.abs(fw1.R + fw1.T - 1.0);
    const err2 = Math.abs(fw2.R + fw2.T - 1.0);
    if (err1 > maxFresnelError) maxFresnelError = err1;
    if (err2 > maxFresnelError) maxFresnelError = err2;
    assert.ok(err1 < 1e-12, `Air->Water Fresnel conservation violated at ${deg} deg: ${err1}`);
    assert.ok(err2 < 1e-12, `Water->Air Fresnel conservation violated at ${deg} deg: ${err2}`);
    assert.ok(Math.abs(fw1.R_schlick + fw1.T_schlick - 1.0) < 1e-12);
  }

  // GLSL Shader Verification
  assert.ok(SACW_V2_VERTEX_SHADER_GLSL.startsWith('#version 300 es'));
  assert.ok(SACW_V2_VERTEX_SHADER_GLSL.includes('gl_Position'));
  assert.ok(SACW_V2_FRAGMENT_SHADER_GLSL.startsWith('#version 300 es'));
  assert.ok(SACW_V2_FRAGMENT_SHADER_GLSL.includes('exactDielectricFresnel'));

  // 4C. G-A1-06 Involute Gear Tooth Profile, Contact Ratio > 1.2 & Multi-Stage Gear Train
  const gearPair = designInvoluteGearPair({ z1: 24, z2: 48, moduleMm: 2.0, pressureAngleDeg: 20.0 });
  const alphaRad = (20.0 * Math.PI) / 180;
  assert.ok(Math.abs(gearPair.baseRadius1 - 24 * Math.cos(alphaRad)) < 1e-12);
  assert.ok(Math.abs(gearPair.centerDistance - 72.0) < 1e-12);
  assert.ok(gearPair.transverseContactRatio > 1.2, `Expected contact ratio > 1.2, got ${gearPair.transverseContactRatio}`);
  assert.equal(gearPair.interferenceFree, true);

  // Verify parametric involute formula (x(t), y(t)) = rb * (cos t + t sin t, sin t - t cos t)
  for (const t of [0.0, 0.15, 0.35, 0.55]) {
    const pt = evaluateInvoluteCirclePoint(gearPair.baseRadius1, t);
    const expectedX = gearPair.baseRadius1 * (Math.cos(t) + t * Math.sin(t));
    const expectedY = gearPair.baseRadius1 * (Math.sin(t) - t * Math.cos(t));
    const expectedR = gearPair.baseRadius1 * Math.hypot(1, t);
    assert.ok(Math.abs(pt.x - expectedX) < 1e-12);
    assert.ok(Math.abs(pt.y - expectedY) < 1e-12);
    assert.ok(Math.abs(pt.radius - expectedR) < 1e-12);
  }

  // 3-Stage compound gear train: (20 -> 40) * (18 -> 54) * (24 -> 36) => speed ratio = -(20/40)*(18/54)*(24/36) = -1/9
  const train = propagateGearTrainKinematics(
    [
      { zDriver: 20, zDriven: 40, moduleMm: 2.0, pressureAngleDeg: 20.0 },
      { zDriver: 18, zDriven: 54, moduleMm: 2.0, pressureAngleDeg: 20.0 },
      { zDriver: 24, zDriven: 36, moduleMm: 2.5, pressureAngleDeg: 20.0 },
    ],
    180.0,
    12.0
  );

  assert.equal(train.allContactRatiosValid, true);
  assert.equal(train.exactSpeedRatioFraction, '-1/9');
  assert.ok(Math.abs(train.exactSpeedRatio - (-1 / 9)) < 1e-15);
  assert.ok(Math.abs(train.outputOmegaRadSec - (-20.0)) < 1e-12);
  assert.ok(Math.abs(train.outputTorqueNm - (-108.0)) < 1e-11);
  assert.ok(train.powerConservationError < 1e-11);

  return {
    meshes: {
      gothicDomeTriangles: dome.triangleCount,
      catenaryArchTriangles: arch.triangleCount,
      catenaryParameterA: Math.round(arch.catenaryParameterA * 1e6) / 1e6,
      flutedColumnTriangles: column.triangleCount,
    },
    optics: {
      gerstnerNormalFiniteDiffError: normalDiff,
      maxFresnelConservationError: maxFresnelError,
      snellResidual: snellAirToWater.snellResidual,
    },
    involute: {
      transverseContactRatio: Math.round(gearPair.transverseContactRatio * 1e6) / 1e6,
      centerDistanceMm: gearPair.centerDistance,
      gearTrainExactSpeedRatio: train.exactSpeedRatioFraction,
      outputOmegaRadSec: train.outputOmegaRadSec,
      outputTorqueNm: train.outputTorqueNm,
    },
  };
}

function verifyIndexRouterAndHygiene() {
  assert.equal(LANE_META.laneId, 1);
  assert.deepEqual(LANE_META.engines, [
    'EVOLUTION_5STAGE',
    'USEE_001_BVH',
    'OME_001_DIRECTOR',
    'CES_001_SCENE',
    'GA1_PBR_ARCH',
    'SACW_V2_OPTICS',
    'GA1_06_INVOLUTE',
  ]);

  for (const engineName of LANE_META.engines) {
    const out = executeLane1Tool(engineName, {});
    assert.ok(out && typeof out === 'object', `executeLane1Tool(${engineName}) must return object`);
  }

  const modOut = executeLaneModule(
    {
      moduleId: 'MOD-0010',
      softwareId: 143,
      slot: 10,
      title: 'PROVADIA LIVING SIGNATURE #050505 240-FRAME 30FPS 3-SKIN CANVAS RENDERER',
      testVector: { a: '10010', b: '510' },
    },
    {}
  );
  assert.equal(modOut.ok, true);
  assert.equal(modOut.laneId, 1);
  assert.equal(modOut.engine, 'OME_001_DIRECTOR');

  // Verify credit header on all 6 Lane 1 files & zero banned strings (encoded via char codes so no banned literal exists)
  const expectedFiles = [
    'evolution_5stage_engine.mjs',
    'usee001_bvh_solver.mjs',
    'ome001_ces001_director.mjs',
    'ga1_01_10_pbr_kinematics.mjs',
    'index.mjs',
    'lane1_verify.mjs',
  ];

  const bannedCodeArrays = [
    [111, 108, 108, 97, 109, 97],
    [111, 112, 101, 110, 114, 111, 117, 116, 101, 114],
    [49, 49, 52, 51, 52],
    [97, 103, 112, 108, 45, 51, 46, 48],
    [115, 121, 115, 116, 101, 109, 115, 47, 115, 117, 112, 101, 114, 105, 110, 116, 101, 108, 108, 105, 103, 101, 110, 99, 101],
  ];
  const bannedPatterns = bannedCodeArrays.map((codes) => String.fromCharCode(...codes));

  for (const fname of expectedFiles) {
    const fpath = path.join(__dirname, fname);
    assert.equal(fs.existsSync(fpath), true, `Missing expected file ${fname}`);
    const src = fs.readFileSync(fpath, 'utf8');
    assert.ok(src.includes('// A PROVADIA Production.'), `${fname} missing credit header`);
    const lower = src.toLowerCase();
    for (const pat of bannedPatterns) {
      assert.equal(lower.includes(pat), false, `Forbidden token detected in ${fname}`);
    }
  }

  return {
    routedEnginesVerified: LANE_META.engines.length,
    filesAudited: expectedFiles.length,
    hygieneClean: true,
  };
}

function main() {
  const startedAt = performance.now();
  const evolution = verifyEvolution5Stage();
  const usee001 = verifyUsee001BvhAndZoning();
  const omeCes = verifyOme001AndCes001();
  const ga1SacwInvolute = verifyGa1SacwAndInvolute();
  const router = verifyIndexRouterAndHygiene();
  const elapsedMs = Math.round((performance.now() - startedAt) * 100) / 100;

  const summary = {
    status: 'PASS',
    laneId: 1,
    lane: 'lane1_evolution',
    elapsedMs,
    engines: LANE_META.engines,
    checks: {
      evolution5Stage: evolution,
      usee001BvhAndZoning: usee001,
      ome001AndCes001: omeCes,
      ga1PbrSacwOpticsAndInvolute: ga1SacwInvolute,
      routerAndHygiene: router,
    },
    credit: 'A PROVADIA Production.',
  };

  console.log(JSON.stringify(summary, null, 2));
}

main();
