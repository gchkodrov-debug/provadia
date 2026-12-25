#!/usr/bin/env node
// PROVADIA v80 — builds proofs/v80/SW336_NAVAL_MEGA_SUITE_PROOF_2026-12-24.json from REAL runs:
// in-process SW-336 solver samples, independent .glb re-parse, live :4575 hot bus + public api route, gateway catalog,
// @NavalArch skill route, perturbation/test/assert outputs (re-read from the files those real runs wrote), headless
// page results, LoRA #511 split counts. Nothing here is hardcoded as a PASS: every flag is computed below.
// Usage: node scripts/v80_build_sw336_proof.mjs   A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { solve, SKU_META } from '/opt/provadia/v79/solvers_495/SW-336.mjs';
import { scanAllMjsForFakeReceipts } from '/opt/provadia/v79/assertZeroFakeReceiptsInSource.mjs';

const REPO = '/root/provadia-forge';
const PROOF_DIR = path.join(REPO, 'proofs/v80');
const OUT = path.join(PROOF_DIR, 'SW336_NAVAL_MEGA_SUITE_PROOF_2026-12-24.json');
const BUNDLE = '/opt/provadia/runpod_v79_universal_r1_entity_bundle';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const fileSha = (p) => (fs.existsSync(p) ? sha(fs.readFileSync(p)) : null);
const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o && k in o).map((k) => [k, o[k]]));

async function http(method, url, body) {
  const t0 = performance.now();
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let json = null; try { json = JSON.parse(txt); } catch {}
  return { status: r.status, json, bytes: txt.length, ms: +(performance.now() - t0).toFixed(1) };
}

// ---------- 1. per-pillar sample I/O (in-process, same module the hot bus loaded)
const samples = SKU_META.exampleInputs.map((inp) => {
  const o = solve(inp);
  return {
    input: inp,
    ok: o.ok, domainVerified: o.domainVerified, solverLatencyMs: o.measuredLatencyMs,
    summary: o.summary,
    P1_hullForm: pick(o.pillar1_hullForm, ['lengthM', 'beamM', 'draftM', 'depthM', 'blockCoeffCb', 'blockCoeffTarget', 'prismaticCoeffCp', 'waterplaneCoeffCwp', 'midshipCoeffCm', 'entranceHalfAngleDegGeometric']),
    P1_offsetsTableShape: [o.pillar1_hullForm.halfBreadthOffsetsM.length, o.pillar1_hullForm.halfBreadthOffsetsM[0].length],
    P1_midshipOffsetsM: o.pillar1_hullForm.halfBreadthOffsetsM[10],
    P1_glb: pick(o.pillar1_hullForm.glb, ['magicHex', 'byteLength', 'sha256', 'vertexCount', 'triangleCount', 'indexComponentType', 'validation']),
    P2_hydrostatics: pick(o.pillar2_hydrostatics, ['volumeM3', 'displacementSaltT', 'displacementFreshT', 'lcbFromMidshipM', 'kbM', 'lcfFromMidshipM', 'tpcTPerCm', 'mct1cmTmPerCm', 'wettedSurfaceNumericM2']),
    P3_stability: { ...pick(o.pillar3_stability, ['bmTransverseM', 'kgUsedM', 'gmFluidM', 'gmFromGzSlopeM', 'gzMaxM', 'angleOfGzMaxDeg', 'area0to30MRad', 'area0to40MRad', 'area30to40MRad', 'angleOfVanishingStabilityDeg', 'imoGeneralCriteriaAllPass']), gzCurve: o.pillar3_stability.gzCurve.map((g) => [g.heelDeg, g.gzM]), flooding: o.pillar3_stability.flooding },
    P4_pressureHull: { depthM: o.pillar4_pressureHull.depthM, pressureMPa: o.pillar4_pressureHull.pressureMPa, sphere: o.pillar4_pressureHull.sphere, cylinder: o.pillar4_pressureHull.cylinder, estimatedCollapseDepthM: o.pillar4_pressureHull.estimatedCollapseDepthM, ballastTrim: o.pillar4_pressureHull.ballastTrim, ascent: o.pillar4_pressureHull.ascent },
    P5_resistance: { designSpeedKn: o.pillar5_resistance.designSpeedKn, design: o.pillar5_resistance.design, speedSweep: o.pillar5_resistance.speedSweep.map((s) => pick(s, ['speedKn', 'totalResistanceKN', 'effectivePowerKW', 'brakePowerKW'])) },
    P6_propeller: pick(o.pillar6_propeller, ['diameterM', 'bladeCount', 'bladeAreaRatio', 'wakeFraction', 'thrustDeduction', 'optimum', 'design', 'cavitation']),
    P7_seakeeping: pick(o.pillar7_seakeeping, ['spectrum', 'hsInputM', 'hsFromSpectrumM', 'heaveNaturalPeriodS', 'pitchNaturalPeriodS', 'rollNaturalPeriodS', 'heaveSignificantAmplitudeM', 'rmsVerticalAccelG', 'rmsRollDeg', 'comfort', 'mooring']),
    P8_hullGirder: pick(o.pillar8_hullGirder, ['stillWaterHogKNm', 'waveHogKNm', 'waveSagKNm', 'designHogKNm', 'designSagKNm', 'sectionModulusDeckM3', 'requiredSectionModulusM3', 'iacsMinimumSectionModulusM3', 'sectionModulusPass', 'stresses', 'plateBuckling']),
    P9_decarbonization: pick(o.pillar9_decarbonization, ['battery', 'rotor', 'cii']),
    P10_weightsCg: pick(o.pillar10_weightsCg, ['bomSource', 'items', 'lightshipT', 'deadweightT', 'kgM', 'lcgFromMidshipM', 'trimByStemCm'])
  };
});
const malformed = [{ lengthM: 'not-a-number' }, {}, null, { lengthM: 60, beamM: 11, subMaterial: 'unobtainium' }, { lengthM: 60, beamM: 11, blockCoeff: 0.8, midshipCoeff: 0.82 }].map((inp) => { const o = solve(inp); return { input: inp, ok: o.ok, errorCode: o.errorCode, validationErrors: o.validationErrors }; });

// ---------- 2. .glb written to disk + independent re-parse
const g = solve({ lengthM: 60, beamM: 11, includeGlb: 1 }).pillar1_hullForm.glb;
const glbBuf = Buffer.from(g.base64, 'base64');
const glbPath = path.join(PROOF_DIR, 'SW336_hull_L60_B11.glb');
fs.writeFileSync(glbPath, glbBuf);
const jl = glbBuf.readUInt32LE(12);
const gj = JSON.parse(glbBuf.subarray(20, 20 + jl).toString('utf8'));
const binLen = glbBuf.readUInt32LE(20 + jl);
const bin = glbBuf.subarray(28 + jl, 28 + jl + binLen);
const pos = gj.accessors[0], posBv = gj.bufferViews[pos.bufferView];
let finitePositions = 0;
for (let i = 0; i < pos.count * 3; i++) if (Number.isFinite(bin.readFloatLE(posBv.byteOffset + 4 * i))) finitePositions++;
const nrm = gj.accessors[1], nBv = gj.bufferViews[nrm.bufferView];
let unitNormals = 0;
for (let i = 0; i < nrm.count; i++) { const x = bin.readFloatLE(nBv.byteOffset + 12 * i), y = bin.readFloatLE(nBv.byteOffset + 12 * i + 4), z = bin.readFloatLE(nBv.byteOffset + 12 * i + 8); if (Math.abs(Math.hypot(x, y, z) - 1) < 1e-3) unitNormals++; }
const glbIndependent = {
  file: glbPath, bytes: glbBuf.length, sha256: sha(glbBuf), magicHex: '0x' + glbBuf.readUInt32LE(0).toString(16), version: glbBuf.readUInt32LE(4), headerLengthMatches: glbBuf.readUInt32LE(8) === glbBuf.length,
  jsonChunkType: '0x' + glbBuf.readUInt32LE(16).toString(16), binChunkType: '0x' + glbBuf.readUInt32LE(24 + jl).toString(16), gltfVersion: gj.asset.version,
  positionAccessor: { componentType: pos.componentType, count: pos.count, min: pos.min, max: pos.max, finiteFloat32Values: finitePositions, expected: pos.count * 3 },
  normalAccessor: { componentType: nrm.componentType, count: nrm.count, unitLengthNormals: unitNormals },
  indexAccessor: { componentType: gj.accessors[2].componentType, count: gj.accessors[2].count, triangles: gj.accessors[2].count / 3 },
  boundingBoxLengthM: +(pos.max[0] - pos.min[0]).toFixed(4), boundingBoxBeamM: +(pos.max[2] - pos.min[2]).toFixed(4)
};
glbIndependent.valid = glbIndependent.magicHex === '0x46546c67' && glbIndependent.version === 2 && glbIndependent.headerLengthMatches && finitePositions === pos.count * 3 && unitNormals === nrm.count && [5123, 5125].includes(gj.accessors[2].componentType);

// ---------- 3. live hot bus + public route + gateway catalog + skill route
const health = await http('GET', 'http://127.0.0.1:4575/health');
const skus = await http('GET', 'http://127.0.0.1:4575/skus?q=SW-336');
const execValid = await http('POST', 'http://127.0.0.1:4575/api/all-softwares/execute', { sku: 'SW-336', input: { lengthM: 60, beamM: 11 } });
const execMal = await http('POST', 'http://127.0.0.1:4575/api/all-softwares/execute', { sku: 'SW-336', input: { lengthM: 'not-a-number' } });
const execEmpty = await http('POST', 'http://127.0.0.1:4575/api/all-softwares/execute', { sku: 'SW-336', input: {} });
const pubValid = await http('POST', 'https://api.provadiacoin.com/api/all-softwares/execute', { sku: 'SW-336', input: { lengthM: 85, beamM: 17, includeGlb: 1 } });
const pubMal = await http('POST', 'https://api.provadiacoin.com/api/all-softwares/execute', { sku: 'SW-336', input: { beamM: 11 } });
const catalog = await http('GET', 'https://api.provadiacoin.com/api/v72/softwares/catalog');
const skill = await http('POST', 'https://api.provadiacoin.com/api/v72/skills/execute', { trigger: '@NavalArch', prompt: 'Check lengthM=72 beamM=13 blockCoeff=0.52 subDepthM=6000', payload: {} });
const skin = await http('GET', 'https://api.provadiacoin.com/vault-skins-495/SW-336/frames/f_28.webp');
const sk = skill.json?.output?.result;

// ---------- 4. chat transcript (captured by curl from /api/models/chat, saved verbatim)
const chatRaw = fs.existsSync('/tmp/sw336_chat.txt') ? fs.readFileSync('/tmp/sw336_chat.txt', 'utf8') : '';
const chatCopy = path.join(PROOF_DIR, 'sw336_navalarch_models_chat_stream.txt');
if (chatRaw) fs.writeFileSync(chatCopy, chatRaw);
const frame1 = (() => { const m = chatRaw.match(/event: frame1\ndata: (.*)\n/); try { return m ? JSON.parse(m[1]) : null; } catch { return null; } })();
const tokens = [...chatRaw.matchAll(/"(?:token|delta|text)":"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join('');

// ---------- 5. verifier outputs (files written by the real runs)
const pert = readJson(path.join(PROOF_DIR, 'ALL_495_SOLVERS_3VECTOR_PERTURBATION_PROOF_2026-12-24.json'));
const pertSw = pert?.perSku?.find((x) => x.skuId === 'SW-336') || null;
const t495 = (() => { const t = fs.existsSync('/tmp/sw336_test495.log') ? fs.readFileSync('/tmp/sw336_test495.log', 'utf8') : ''; const m = t.match(/\{[\s\S]*\}\s*EXIT=(\d+)/); try { return m ? { ...JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)), exitCode: Number(m[1]) } : null; } catch { return { raw: t.slice(-400) }; } })();
const scan = scanAllMjsForFakeReceipts();
const headless = readJson(path.join(PROOF_DIR, 'sw336_headless_check.json'));
let blueprintWall = null;
try { const outW = execFileSync('node', ['/opt/provadia/verify_blueprint_wall.mjs'], { encoding: 'utf8' }); blueprintWall = JSON.parse(outW.slice(outW.indexOf('{'))); } catch (e) { blueprintWall = { error: String(e.message).slice(0, 200) }; }

// ---------- 6. LoRA #511 split
const man = readJson(path.join(BUNDLE, 'adapters_manifest_510.json'));
const lora = man?.adapters?.find((a) => a.skuId === 'SW-336') || null;
const overlap = readJson(path.join(BUNDLE, 'reports/zero_train_holdout_overlap_report.json'));
const trainFile = lora ? path.join(BUNDLE, lora.datasetRelPath) : null, holdFile = lora ? path.join(BUNDLE, lora.holdoutRelPath) : null;
const countLines = (p) => (p && fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n').filter(Boolean).length : null);
const ovProof = readJson(path.join(PROOF_DIR, 'ZERO_TRAIN_HOLDOUT_OVERLAP_510_PROOF_2026-12-24.json'));

// ---------- 7. vault skin
const skinDir = '/var/www/provadiacoin/vault-skins-495/SW-336';
const border = (() => { try { const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', path.join(skinDir, 'frames/f_28.webp'), '-vf', 'crop=960:6:0:0,scale=1:1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']); return [...raw]; } catch { return null; } })();
const vidManifest = readJson(path.join(REPO, 'softwares/manifests/provadia_495_unique_video_packages_v78.json'));

const solverFile = '/opt/provadia/v79/solvers_495/SW-336.mjs';
const gates = {
  solverAllExamplesOkAndDomainVerified: samples.every((s) => s.ok && s.domainVerified),
  malformedRejected: malformed.every((m) => m.ok === false),
  glbIndependentValid: glbIndependent.valid,
  hotbusHealth496: health.json?.totalActivePurchasableSkus === 496,
  hotbusSw336ListedFree: skus.json?.skus?.[0]?.skuId === 'SW-336' && skus.json.skus[0].citizenAccessPriceUsd === 0 && skus.json.skus[0].priceFormattedUsd === '$0.00',
  executeValid200: execValid.status === 200 && execValid.json?.ok === true,
  executeMalformed400: execMal.status === 400 && execEmpty.status === 400,
  publicApiValid200Malformed400: pubValid.status === 200 && pubMal.status === 400,
  grandLibraryCatalog496WithSw336: catalog.json?.totalSoftwares === 496 && !!catalog.json.items.find((i) => i.id === 'SW-336'),
  navalArchSkillRealResult: skill.status === 200 && sk?.sku === 'SW-336' && sk?.ok === true && sk?.inputsUsed?.lengthM === 72,
  navalArchModelsChatRealResult: frame1?.skillExecution?.trigger === '@NavalArch' && frame1?.skillExecution?.output?.result?.ok === true,
  perturbationAllGatesPass: pert?.allGatesPass === true && pert?.counts?.liveSkus === 496,
  test496DistinctPass: t495?.ok === true && t495?.exitCode === 0 && t495?.solversLoaded === 496,
  assertZeroFakeReceipts: scan.violationsCount === 0,
  headlessAllPass: headless?.allPass === true,
  lora511Present: lora?.index === 511 && lora?.adapterId === 'sku_496_oceanic_naval_trillion' && man?.adapters?.length === 511,
  zeroTrainHoldoutOverlap: overlap?.ok === true && overlap?.overlapsFoundTotal === 0,
  vaultSkinUnique496: vidManifest?.totalSkus === 496 && vidManifest?.uniqueFrame28Sha256 === 496 && vidManifest?.zeroDuplicates === true,
  blueprintWallIntact: Array.isArray(blueprintWall?.failures) && blueprintWall.failures.length === 0
};

const proof = {
  proof: 'SW336_NAVAL_MEGA_SUITE_PROOF',
  version: 'v80',
  generatedUtc: new Date().toISOString(),
  sku: { skuId: 'SW-336', catalogIndex: 496, code: 'SUITE-OCEANIC-TRILLION-100', priceUsd: 0, scope: SKU_META.scope, solverFile, solverSha256: fileSha(solverFile), schemaVersion: SKU_META.schemaVersion, inputSchema: SKU_META.inputSchema, optionalInputCount: SKU_META.optionalInputs.length, outputUnits: SKU_META.outputUnits },
  gates, allGatesPass: Object.values(gates).every(Boolean),
  pillarSamples: samples,
  malformedSamples: malformed,
  glb: glbIndependent,
  hotbus: {
    health: pick(health.json, ['totalActivePurchasableSkus', 'totalCallsExecuted', 'rssMiB', 'bootElapsedMs']),
    listing: skus.json?.skus?.map((s) => pick(s, ['skuId', 'lane', 'priceFormattedUsd', 'citizenAccessPriceUsd', 'paywallRequired', 'workstationUrl', 'suiteUrl'])),
    executeValid: { status: execValid.status, ms: execValid.ms, receiptSha256: execValid.json?.receiptSha256, summary: execValid.json?.deterministicOutput?.summary },
    executeMalformed: { status: execMal.status, errorCode: execMal.json?.errorCode, validationErrors: execMal.json?.validationErrors },
    executeEmpty: { status: execEmpty.status, errorCode: execEmpty.json?.errorCode },
    publicApi: { url: 'https://api.provadiacoin.com/api/all-softwares/execute', validStatus: pubValid.status, validBytes: pubValid.bytes, validMs: pubValid.ms, glbBase64Chars: pubValid.json?.deterministicOutput?.pillar1_hullForm?.glb?.base64?.length || 0, malformedStatus: pubMal.status, malformedError: pubMal.json?.errorCode },
    grandLibraryCatalog: { url: 'https://api.provadiacoin.com/api/v72/softwares/catalog', totalSoftwares: catalog.json?.totalSoftwares, sw336: catalog.json?.items?.find((i) => i.id === 'SW-336') }
  },
  navalArch: {
    skillsExecute: { url: 'https://api.provadiacoin.com/api/v72/skills/execute', status: skill.status, executor: skill.json?.executor, dispatchStatus: skill.json?.output?.status, receiptSha256: skill.json?.output?.receiptSha256, resultSummary: sk?.summary, inputsParsedFromPrompt: pick(sk?.inputsUsed, ['lengthM', 'beamM', 'blockCoeff', 'subDepthM']) },
    modelsChat: { url: 'http://127.0.0.1:4572/api/models/chat (target m1, stream)', transcriptFile: chatRaw ? chatCopy : null, frame1ElapsedMs: frame1?.frame1ElapsedMs, skillTrigger: frame1?.skillExecution?.trigger, skillDispatchStatus: frame1?.skillExecution?.output?.status, skillResultSummary: frame1?.skillExecution?.output?.result?.summary, modelTextStreamChars: tokens.length, modelTextHead: tokens.slice(0, 600), curlExit: (chatRaw.match(/CURL_EXIT=(\d+)/) || [])[1] ?? null }
  },
  verifiers: {
    perturbation: pert ? { proofFile: path.join(PROOF_DIR, 'ALL_495_SOLVERS_3VECTOR_PERTURBATION_PROOF_2026-12-24.json'), allGatesPass: pert.allGatesPass, gates: pert.gates, counts: pert.counts, sw336: pertSw } : null,
    test495DistinctSkuSolvers: t495,
    assertZeroFakeReceiptsInSource: { filesScanned: scan.filesScanned, solverScopeFilesScanned: scan.solverScopeFilesScanned, violationsCount: scan.violationsCount },
    blueprintWall: blueprintWall ? pick(blueprintWall, ['failures', 'overrideApplied', 'verifiedAtUtc']) : null
  },
  pages: {
    files: ['softwares/app/SW-336.html', 'softwares/suite_336_oceanic_naval_trillion.html', 'softwares/app/sw336/sw336_workstation.mjs'].map((rel) => ({ rel, sha256: fileSha(path.join(REPO, rel)), webrootIdentical: fileSha(path.join(REPO, rel)) === fileSha(path.join('/var/www/provadiacoin', rel)) })),
    headless: headless ? { allPass: headless.allPass, chrome: headless.chrome, results: headless.results.map((r) => pick(r, ['page', 'viewport', 'pass', 'fps', 'consoleErrors', 'pageErrors', 'http4xx5xx', 'failedRequests', 'status', 'webgl', 'glbParsedMeshes', 'leaderPaths', 'dockButtons', 'credit', 'supportBadge', 'screenshot', 'elapsedMs'])) } : null,
    screenshots: {
      workstation1920: path.join(PROOF_DIR, 'screens/sw336_workstation_1920x1080.png'),
      sideBySideMasterPlate28: path.join(PROOF_DIR, 'screens/sw336_vs_master_plate28_1920x1080.png'),
      masterPlate28: path.join(REPO, 'assets/master_plates/master_plate_28_sw336.png'),
      masterPlate28Sha256: fileSha(path.join(REPO, 'assets/master_plates/master_plate_28_sw336.png'))
    }
  },
  vaultSkin: { vid: 'VID-0161', source: '/opt/provadia/vault_mp4s/by_vid/VID-0161.mp4', sourceSha256: fileSha('/opt/provadia/vault_mp4s/by_vid/VID-0161.mp4'), frames: fs.readdirSync(path.join(skinDir, 'frames')).length, frame28Sha256: fileSha(path.join(skinDir, 'frames/f_28.webp')), holoPreviewSha256: fileSha(path.join(skinDir, 'holo_preview.webm')), topBorderMeanRgb: border, publicFrameStatus: skin.status, manifestCounts: pick(vidManifest, ['totalSkus', 'uniquePrimaryVideos', 'uniqueMp4Sha256', 'uniqueHoloSha256', 'uniqueFrame28Sha256', 'zeroDuplicates']), note: 'VID-0161 was not mapped to any of the 495 legacy SKUs; quarantined PC01_/82c0bada drafts not used. Catalog provenance UUID resolves on Drive to a different clip, so the staged by_vid file is recorded as source of record.' },
  lora511: { manifestAdapters: man?.adapters?.length, totalLoras: man?.totalLoras, entry: lora, trainRows: countLines(trainFile), holdoutRows: countLines(holdFile), overlapReport: pick(overlap, ['ok', 'trainingTargets', 'trainRows', 'holdoutRows', 'minHoldoutRowsPerAdapter', 'overlapsFoundTotal', 'leakedHoldoutRows', 'zeroProprietaryDistillationPct']), overlapProofVerdict: ovProof?.verdict ?? null },
  credit: 'A PROVADIA Production.'
};
fs.writeFileSync(OUT, JSON.stringify(proof, null, 2));
console.log(JSON.stringify({ out: OUT, allGatesPass: proof.allGatesPass, gates }, null, 2));
