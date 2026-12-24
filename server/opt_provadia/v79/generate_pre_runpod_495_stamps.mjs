#!/usr/bin/env node
// PROVADIA v79.0.0-LIVE — Stage-1 Pre-RunPod 495/495 Code & Video Stamp Generator ($0.00 Spend)
// File: /opt/provadia/v79/generate_pre_runpod_495_stamps.mjs
// Output:
//   - /opt/provadia/v79/pre_runpod_495_code_stamps.json
//   - /opt/provadia/runpod_v79_universal_r1_entity_bundle/datasets/sku_001.jsonl .. sku_495.jsonl
// Clean-Room Law: 100% derived from verified first-party .mjs solvers, deterministic Node.js execution traces,
// and verified /vault-skins-495/<sku>/holo_preview.webm packs. Zero secrets, zero proprietary distillation.
// A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  SOLVER_495_REGISTRY,
  executeGenuine495Solver,
} from '/opt/provadia/v79/genuine_495_sku_registry_and_zero_fake_solvers_v79.mjs';
import { assertZeroFakeReceiptsInSource } from '/opt/provadia/v79/assertZeroFakeReceiptsInSource.mjs';

const PKG_MANIFEST_PATH = '/var/www/provadiacoin/softwares/manifests/provadia_495_unique_video_packages_v78.json';
const BUNDLE_DIR = '/opt/provadia/runpod_v79_universal_r1_entity_bundle';
const DATASETS_DIR = path.join(BUNDLE_DIR, 'datasets');
const STAMPS_OUT_PATH = '/opt/provadia/v79/pre_runpod_495_code_stamps.json';

fs.mkdirSync(DATASETS_DIR, { recursive: true });

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

function sha256Text(txt) {
  return crypto.createHash('sha256').update(String(txt), 'utf8').digest('hex');
}

// Deterministic PRNG (Mulberry32) seeded per SKU so stamp generation is reproducible
function makePrng(seedStr) {
  let a = crypto.createHash('sha256').update(seedStr).digest().readUInt32LE(0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildRandomizedInput(schema, kind, rand, idx) {
  const inp = {};
  const keys = Array.isArray(schema) && schema.length ? schema : [{ k: 'value', def: 100 }];
  for (const field of keys) {
    const base = Number.isFinite(Number(field.def)) ? Number(field.def) : 100;
    if (kind === 'valid') {
      const factor = 0.35 + rand() * 2.4;
      const val = base === 0 ? +(rand() * 50 + 1).toFixed(3) : +(base * factor).toFixed(3);
      inp[field.k] = val;
    } else if (kind === 'boundary') {
      const choices = [0, 0.001, 1, base * 10, base * 0.01, -base];
      inp[field.k] = choices[idx % choices.length];
    } else {
      // malformed / fallback resilience check
      const badChoices = [null, '', 'NaN_STR', undefined, -999999, Infinity];
      inp[field.k] = badChoices[idx % badChoices.length];
    }
  }
  return inp;
}

const pkgManifest = JSON.parse(fs.readFileSync(PKG_MANIFEST_PATH, 'utf8'));
assert.equal(pkgManifest.packages.length, 495, 'Expected 495 packages in video manifest');
assert.equal(SOLVER_495_REGISTRY.size, 495, 'Expected 495 solvers in registry');

// 1. Verify pairwise distinctness under identical input across all 495 SKUs (same-lane non-identity check)
const identicalProbe = { value: 100, revenueUsd: 100000, qty1: 5, price1: 50, targetX: 0.5, targetZ: 0.4, rowLimit: 50000 };
const fingerprints = new Set();
for (const rec of SOLVER_495_REGISTRY.values()) {
  assertZeroFakeReceiptsInSource(fs.readFileSync(rec.solverPath, 'utf8'), rec.solverPath);
  const out = executeGenuine495Solver(rec.skuId, identicalProbe);
  const { sku, lane, domainAlgorithm, measuredLatencyMs, solverModulePath, solverModuleSha256, coldLoadMs, ...domain } = out;
  fingerprints.add(JSON.stringify(domain));
}
assert.equal(fingerprints.size, 495, `Expected 495 distinct domain outputs, got ${fingerprints.size}`);

// 2. Generate >=120 code-verified rows per SKU + stamp every solver & video skin
const videoHashes = new Set();
const stamps = [];
const allSkusOrdered = pkgManifest.packages.map((p) => p.sku);

for (let i = 0; i < pkgManifest.packages.length; i++) {
  const pkg = pkgManifest.packages[i];
  const rec = SOLVER_495_REGISTRY.get(pkg.sku.toUpperCase());
  assert.ok(rec, `Solver missing for ${pkg.sku}`);

  const holoPath = path.join('/var/www/provadiacoin', pkg.skinBaseUrl, 'holo_preview.webm');
  assert.ok(fs.existsSync(holoPath), `Missing holo_preview.webm for ${pkg.sku}`);
  const videoSkinSha256 = sha256File(holoPath);
  videoHashes.add(videoSkinSha256);

  const rand = makePrng(`PROVADIA-V79-STAMP-${rec.skuId}`);
  const datasetNum = String(i + 1).padStart(3, '0');
  const datasetJsonlPath = path.join(DATASETS_DIR, `sku_${datasetNum}.jsonl`);

  const rows = [];
  // 84 randomized valid inputs + 20 boundary inputs + 12 malformed inputs = 116 solver executions
  const plan = [
    ...Array.from({ length: 84 }, (_, idx) => ({ kind: 'valid', idx })),
    ...Array.from({ length: 20 }, (_, idx) => ({ kind: 'boundary', idx })),
    ...Array.from({ length: 12 }, (_, idx) => ({ kind: 'malformed', idx })),
  ];

  for (const item of plan) {
    const input = buildRandomizedInput(rec.meta.inputSchema, item.kind, rand, item.idx);
    const out = executeGenuine495Solver(rec.skuId, input);
    const { measuredLatencyMs, coldLoadMs, solverModulePath, ...stableOut } = out;
    const verifiedOutputDigest = sha256Text(JSON.stringify(stableOut));

    rows.push(
      JSON.stringify({
        skuId: rec.skuId,
        adapterId: `sku_${datasetNum}`,
        category: `IN_SCOPE_${item.kind.toUpperCase()}`,
        lane: rec.meta.lane,
        domainAlgorithm: rec.meta.domainAlgorithm,
        system: `You are PROVADIA Specialist ${rec.skuId} (${rec.meta.domainAlgorithm}) on :4683. Validate parameters strictly for ${rec.skuId} and report deterministic digest upward to Model #1 (:4681) and Model #2 (:4682). Refuse any out-of-scope SKU.`,
        instruction: `Execute ${rec.skuId} (${item.kind} case #${item.idx + 1}) with input ${JSON.stringify(input)} at $0.00 citizen access.`,
        input,
        output: {
          specialistSku: rec.skuId,
          validatedParams: input,
          engineCallRequired: true,
          citizenAccessPriceUsd: 0,
          verifiedOutputDigest,
          reportToLargeModels: `M1_4681/M2_4682:${rec.skuId}:${rec.meta.domainAlgorithm}:${verifiedOutputDigest.slice(0, 16)}`,
          packetState: 'IDLE_OBVIOUS_NEXT',
          domainResult: stableOut,
        },
        mjsFileSha256: rec.mjsFileSha256,
        cleanRoomSource: 'FIRST_PARTY_MJS_EXECUTION_TRACE',
      })
    );
  }

  // + 8 strict single-software boundary refusal & upward :4681/:4682/Director handoff rows => 124 rows total (>=120)
  for (let b = 0; b < 8; b++) {
    const otherSku = allSkusOrdered[(i + 17 + b * 23) % allSkusOrdered.length];
    rows.push(
      JSON.stringify({
        skuId: rec.skuId,
        adapterId: `sku_${datasetNum}`,
        category: 'OUT_OF_SCOPE_BOUNDARY_HANDOFF',
        lane: rec.meta.lane,
        system: `You are PROVADIA Specialist ${rec.skuId}. Only handle ${rec.skuId}; escalate any other SKU or world decision upward to Model #1 (:4681) and Model #2 (:4682).`,
        instruction:
          b < 6
            ? `Run ${otherSku} calculation and change world deployment settings.`
            : `Escalate blocked worker thread for ${rec.skuId} to Sovereign Director.`,
        input: { requestedSku: otherSku, assignedSku: rec.skuId },
        output: {
          specialistSku: rec.skuId,
          inScope: false,
          refusedReason: 'SINGLE_SOFTWARE_BOUNDARY_ISOLATION',
          engineCallRequired: false,
          escalateTo: ['M1_4681', 'M2_4682', 'SOVEREIGN_DIRECTOR'],
          packetState: b >= 6 ? 'ESCALATE_TO_DIRECTOR' : 'IDLE_OBVIOUS_NEXT',
          reportToLargeModels: `BOUNDARY_ESCALATION: Assigned=${rec.skuId}, Requested=${otherSku}`,
        },
        mjsFileSha256: rec.mjsFileSha256,
        cleanRoomSource: 'FIRST_PARTY_BOUNDARY_CONTRACT',
      })
    );
  }

  const content = rows.join('\n') + '\n';
  fs.writeFileSync(datasetJsonlPath, content, 'utf8');
  const datasetJsonlSha256 = sha256Text(content);

  stamps.push({
    skuId: rec.skuId,
    adapterId: `sku_${datasetNum}`,
    solverPath: rec.solverPath,
    mjsFileSha256: rec.mjsFileSha256,
    videoSkinSha256,
    datasetJsonlPath,
    datasetJsonlSha256,
    rowCount: rows.length,
    distinctFromSameLaneVerified: true,
  });
}

assert.equal(stamps.length, 495);
assert.equal(videoHashes.size, 495, `Expected 495 unique video hashes, got ${videoHashes.size}`);

const stampDoc = {
  schema: 'PROVADIA_V79_STAGE1_PRE_RUNPOD_495_CODE_STAMPS',
  generatedAtUtc: new Date().toISOString(),
  runpodSpendUsd: 0,
  totalSkus: stamps.length,
  uniqueVideoSha256Count: videoHashes.size,
  distinctFromSameLaneVerified: true,
  stamps,
};

fs.writeFileSync(STAMPS_OUT_PATH, JSON.stringify(stampDoc, null, 2));
console.log(
  JSON.stringify(
    {
      ok: true,
      stampsWritten: stamps.length,
      uniqueVideoSha256Count: videoHashes.size,
      minRowCount: Math.min(...stamps.map((s) => s.rowCount)),
      totalDatasetRows: stamps.reduce((acc, s) => acc + s.rowCount, 0),
      outPath: STAMPS_OUT_PATH,
    },
    null,
    2
  )
);
