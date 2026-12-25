#!/usr/bin/env node
// PROVADIA v80 — Live 3-Vector Perturbation Verifier for ALL per-SKU solvers (hotbus :4575)
// File: /opt/provadia/v79/verify_all_495_solvers_3vector_perturbation.mjs
// For every SKU served by the LIVE hotbus it:
//   1) feeds 3 distinct valid domain input vectors (SKU_META.exampleInputs: form defaults + 2 non-proportional
//      perturbations k1*1.35/k2*0.8 and k1*0.7/k2*1.5, or author overrides where flagged) through the same endpoint the
//      /softwares/app/<sku>.html forms use (POST /api/all-softwares/execute),
//   2) proves the 3 outputs are pairwise distinct and that NO output field stays constant across the 3 vectors
//      (explicit allowlist of identity/envelope/timing/verdict fields below),
//   3) feeds malformed/missing-field vectors and proves they are rejected cleanly (HTTP 400, ok:false, no crash),
//   4) proves every solver's domain code is a distinct normalized skeleton (identifier/literal/whitespace-normalized
//      token hash of the domain body; whole-file skeletons are reported too),
//   5) runs the upgraded assertZeroFakeReceiptsInSource scan over the repo + /opt/provadia,
// then writes the proof JSON. Every number in the proof is computed by this run. A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { scanAllMjsForFakeReceipts } from './assertZeroFakeReceiptsInSource.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HOTBUS = process.env.PROVADIA_HOTBUS_URL || 'http://127.0.0.1:4575';
const EXEC_PATH = '/api/all-softwares/execute';
const SOLVERS_DIR = path.join(__dirname, 'solvers_495');
const PROOF_DIR = '/root/provadia-forge/proofs/v80';
const PROOF_PATH = path.join(PROOF_DIR, 'ALL_495_SOLVERS_3VECTOR_PERTURBATION_PROOF_2026-12-24.json');
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
const fileSha = (p) => (fs.existsSync(p) ? sha256(fs.readFileSync(p)) : null);

export const CONSTANT_FIELD_ALLOWLIST = Object.freeze({
  ok: 'envelope status flag (true for every valid vector by definition)',
  sku: 'identity: SKU id',
  lane: 'identity: lane label',
  domainAlgorithm: 'identity: algorithm label',
  measuredLatencyMs: 'wall-clock timing measurement, not a domain output (excluded from the gate)',
  inputsUsed: 'echo of validated inputs (excluded so it cannot mask constant domain outputs)',
  defaultsApplied: 'present only on explicit useSchemaDefaults opt-in (never sent by this verifier)',
  domainVerified: 'verdict flag: all domain sanity checks passed (true for valid vectors by design)',
  nodeCheckExitCode: 'measured child-process exit status of `node --check` on generated code (0 = pass) — Factory SKUs only',
  selftestExitCode: 'measured child-process exit status of generated module --selftest (0 = pass) — Factory SKUs only',
  solverModulePath: 'registry-added identity: solver file path',
  solverModuleSha256: 'registry-added identity: solver file SHA-256',
  coldLoadMs: 'registry-added measured module load time (taken once at boot)',
  citizenAccessPriceUsd: 'hotbus-added access envelope ($0.00 citizen access)',
  freeCitizenAccess: 'hotbus-added access envelope',
  unlockedForAllCitizens: 'hotbus-added access envelope',
  paywallRequired: 'hotbus-added access envelope',
  checkoutGate: 'hotbus-added WA03 checkout envelope',
  signAllowed: 'hotbus-added WA03 checkout envelope',
  citizenFurnitureGlb: 'hotbus-added SW-267 furniture preset GLB (driven by prompt/kind text, not by the 2 numeric fields)'
});

const KEYWORDS = new Set(['const','let','var','function','return','if','else','for','while','do','switch','case','break','continue','try','catch','finally','throw','new','typeof','instanceof','in','of','true','false','null','undefined','async','await','yield','delete','void','this','class','extends','super','default']);
export function normalizeSkeleton(code) {
  const stripped = String(code).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1 ');
  const re = /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|0x[0-9a-fA-F]+n?|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?|\.\d+(?:e[+-]?\d+)?|[A-Za-z_$][A-Za-z0-9_$]*|===|!==|=>|<=|>=|&&|\|\||\?\?|\?\.|\*\*|<<|>>>|>>|\+\+|--|[{}()[\];.,:+\-*/%&|^~!<>?=]/g;
  const out = [];
  let m;
  while ((m = re.exec(stripped)) !== null) {
    const t = m[0];
    if (t[0] === "'" || t[0] === '"' || t[0] === '`') out.push('S');
    else if (/^(0x|\d|\.\d)/.test(t)) out.push('N');
    else if (/^[A-Za-z_$]/.test(t)) out.push(KEYWORDS.has(t) ? t : 'V');
    else out.push(t);
  }
  return out.join(' ');
}
function extractDomainCode(src) {
  const m = String(src).match(/\/\* <domain-body> \*\/([\s\S]*?)\/\* <\/domain-body> \*\//);
  const c = String(src).match(/function crossFieldCheck\(v\) \{([\s\S]*?)\n\}/);
  return m ? (c ? c[1] : '') + '\n' + m[1] : null;
}
function constantFields(outs) {
  const keys = new Set(outs.flatMap((o) => Object.keys(o)));
  const res = [];
  for (const k of keys) {
    if (k in CONSTANT_FIELD_ALLOWLIST) continue;
    const vals = outs.map((o) => JSON.stringify(o[k]));
    if (vals.every((x) => x === vals[0])) res.push(k);
  }
  return res;
}
function leafConstantPaths(outs) {
  const leaves = (o, p, acc) => { if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) leaves(v, p ? p + '.' + k : k, acc); } else acc[p] = JSON.stringify(o); return acc; };
  const maps = outs.map((o) => { const c = { ...o }; for (const k of Object.keys(CONSTANT_FIELD_ALLOWLIST)) delete c[k]; return leaves(c, '', {}); });
  return Object.keys(maps[0]).filter((p) => p.includes('.') && maps.every((m) => m[p] === maps[0][p]));
}
async function post(sku, input) {
  const t0 = performance.now();
  const res = await fetch(HOTBUS + EXEC_PATH, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sku, input }) });
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, ms: performance.now() - t0 };
}
function hotbusPid() {
  try { return execFileSync('systemctl', ['show', '-p', 'MainPID', '--value', 'provadia-all-softwares-hotbus'], { encoding: 'utf8' }).trim(); } catch { return null; }
}

async function main() {
  const startedUtc = new Date().toISOString();
  const pidBefore = hotbusPid();
  const health0 = await fetch(HOTBUS + '/health').then((r) => r.json());
  const skusResp = await fetch(HOTBUS + '/skus').then((r) => r.json());
  const liveSkus = (skusResp.skus || skusResp.items || []).map((s) => s.skuId);

  // Load solver modules from disk (the same files the live registry loaded at boot).
  const files = fs.readdirSync(SOLVERS_DIR).filter((f) => f.endsWith('.mjs')).sort();
  const bySku = new Map();
  for (const f of files) {
    const fp = path.join(SOLVERS_DIR, f);
    const src = fs.readFileSync(fp, 'utf8');
    const mod = await import(pathToFileURL(fp).href);
    const domain = extractDomainCode(src);
    bySku.set(mod.SKU_META.skuId, {
      file: f, meta: mod.SKU_META, sha: sha256(src),
      domainSkeleton: domain ? sha256(normalizeSkeleton(domain)) : null,
      fileSkeleton: sha256(normalizeSkeleton(src.replace(/export const SKU_META = Object\.freeze\([\s\S]*?\}\);\n/, '')))
    });
  }
  const dupDomain = new Map(), dupFile = new Map();
  for (const [sku, r] of bySku) {
    if (!dupDomain.has(r.domainSkeleton)) dupDomain.set(r.domainSkeleton, []); dupDomain.get(r.domainSkeleton).push(sku);
    if (!dupFile.has(r.fileSkeleton)) dupFile.set(r.fileSkeleton, []); dupFile.get(r.fileSkeleton).push(sku);
  }
  const domainDupGroups = [...dupDomain.values()].filter((g) => g.length > 1);
  const fileDupGroups = [...dupFile.values()].filter((g) => g.length > 1);

  const perSku = [];
  const totals = { skus: 0, threeValidAccepted: 0, threeDistinct: 0, zeroConstantFields: 0, malformedRejected400: 0, emptyRejected400: 0, nullRejected400: 0, http500: 0, leafConstantSkus: 0, overrideVectorSkus: 0, requests: 0 };
  const allConstantFields = [];
  for (const skuId of liveSkus) {
    const rec = bySku.get(skuId);
    totals.skus++;
    if (!rec) { perSku.push({ skuId, error: 'NO_SOLVER_MODULE_ON_DISK' }); continue; }
    const vectors = rec.meta.exampleInputs || [];
    if (String(rec.meta.exampleInputsSource || '').startsWith('override')) totals.overrideVectorSkus++;
    const outs = [], statuses = [];
    for (const vec of vectors) {
      const r = await post(skuId, vec); totals.requests++;
      statuses.push(r.status);
      if (r.status >= 500) totals.http500++;
      if (r.status === 200 && r.json?.ok === true) outs.push(r.json.deterministicOutput);
    }
    const allValid = vectors.length === 3 && outs.length === 3;
    let cf = null, lc = null, distinct = 0;
    if (allValid) {
      cf = constantFields(outs);
      lc = leafConstantPaths(outs);
      distinct = new Set(outs.map((o) => { const c = { ...o }; for (const k of Object.keys(CONSTANT_FIELD_ALLOWLIST)) delete c[k]; return JSON.stringify(c); })).size;
      totals.threeValidAccepted++;
      if (distinct === 3) totals.threeDistinct++;
      if (cf.length === 0) totals.zeroConstantFields++;
      if (lc.length) totals.leafConstantSkus++;
      for (const f of cf) allConstantFields.push(`${skuId}.${f}`);
    }
    const [k1, k2] = rec.meta.inputSchema.map((s) => s.k);
    const mal = await post(skuId, { [k1]: 'not-a-number' }); totals.requests++;
    const emp = await post(skuId, {}); totals.requests++;
    const nul = await post(skuId, null); totals.requests++;
    for (const x of [mal, emp, nul]) if (x.status >= 500) totals.http500++;
    const rej = (x) => x.status === 400 && x.json?.ok === false && x.json?.errorCode === 'INPUT_VALIDATION_FAILED';
    if (rej(mal)) totals.malformedRejected400++;
    if (rej(emp)) totals.emptyRejected400++;
    if (rej(nul)) totals.nullRejected400++;
    const domainKeys = allValid ? Object.keys(outs[0]).filter((k) => !(k in CONSTANT_FIELD_ALLOWLIST)) : [];
    perSku.push({
      skuId, lane: rec.meta.lane, domainAlgorithm: rec.meta.domainAlgorithm, solverFile: rec.file, solverSha256: rec.sha,
      domainSkeletonSha256: rec.domainSkeleton, vectorSource: rec.meta.exampleInputsSource, vectors,
      validHttpStatuses: statuses, distinctOutputs: distinct, domainOutputFieldCount: domainKeys.length,
      constantFields: cf, constantNestedLeaves: lc ? lc.length : null,
      domainVerifiedPerVector: outs.map((o) => o.domainVerified),
      sampleOutputV1: allValid ? Object.fromEntries(domainKeys.slice(0, 6).map((k) => [k, outs[0][k]])) : null,
      malformed: { input: { [k1]: 'not-a-number' }, httpStatus: mal.status, errorCode: mal.json?.errorCode ?? null, fieldsFlagged: (mal.json?.validationErrors || []).map((e) => e.field) },
      emptyPayload: { httpStatus: emp.status, errorCode: emp.json?.errorCode ?? null },
      nullPayload: { httpStatus: nul.status, errorCode: nul.json?.errorCode ?? null }
    });
  }

  const health1 = await fetch(HOTBUS + '/health').then((r) => r.json());
  const pidAfter = hotbusPid();
  const scan = scanAllMjsForFakeReceipts();
  const n = liveSkus.length;
  const gates = {
    // v80: data-driven expected count = solver modules on disk (495 legacy + SW-336 #496); gate names kept for compatibility
    liveSkuCount495: n === files.length && n >= 495 && health1.totalActivePurchasableSkus === n,
    solverModules495: bySku.size === files.length && bySku.size === n && liveSkus.every((s) => bySku.has(s)),
    distinctDomainSkeletons: dupDomain.size === n && domainDupGroups.length === 0,
    distinctWholeFileSkeletons: dupFile.size === n && fileDupGroups.length === 0,
    allThreeVectorsAccepted: totals.threeValidAccepted === n,
    allThreeOutputsDistinct: totals.threeDistinct === n,
    zeroConstantOutputFields: totals.zeroConstantFields === n && allConstantFields.length === 0,
    malformedRejectedCleanly: totals.malformedRejected400 === n && totals.emptyRejected400 === n && totals.nullRejected400 === n,
    zeroHttp500: totals.http500 === 0,
    hotbusDidNotCrash: pidBefore && pidBefore === pidAfter && pidAfter !== '0',
    zeroAssertZeroFakeReceiptHits: scan.violationsCount === 0
  };
  const proof = {
    proof: 'ALL_495_SOLVERS_3VECTOR_PERTURBATION_PROOF',
    version: 'v80',
    generatedUtc: new Date().toISOString(),
    startedUtc,
    hotbus: { base: HOTBUS, executeEndpoint: 'POST ' + EXEC_PATH + ' {sku, input}', healthBefore: { totalActivePurchasableSkus: health0.totalActivePurchasableSkus, totalCallsExecuted: health0.totalCallsExecuted }, healthAfter: { totalActivePurchasableSkus: health1.totalActivePurchasableSkus, totalCallsExecuted: health1.totalCallsExecuted, rssMiB: health1.rssMiB }, mainPidBefore: pidBefore, mainPidAfter: pidAfter },
    method: {
      validVectors: 'SKU_META.exampleInputs = [form defaults, (k1*1.35, k2*0.8), (k1*0.7, k2*1.5)] rounded/clamped to the declared physical range; author override vectors only where flagged in vectorSource',
      malformedVectors: ['{<k1>: "not-a-number"} (malformed first field + missing second field)', '{} (all fields missing)', 'null payload'],
      constantFieldRule: 'a top-level output field is CONSTANT if JSON.stringify(value) is identical for all 3 valid vectors; allowlisted fields below are excluded',
      skeletonRule: 'sha256 of the domain body (crossFieldCheck + domain-body) tokenized with strings->S, numbers->N, non-keyword identifiers->V, comments/whitespace removed; whole-file skeleton excludes the SKU_META literal'
    },
    constantFieldAllowlist: CONSTANT_FIELD_ALLOWLIST,
    gates,
    allGatesPass: Object.values(gates).every(Boolean),
    counts: {
      liveSkus: n,
      expectedSkusFromSolverModulesOnDisk: files.length,
      solverModulesOnDisk: bySku.size,
      uniqueDomainSkeletons: dupDomain.size,
      duplicateDomainSkeletonGroups: domainDupGroups.length,
      uniqueWholeFileSkeletons: dupFile.size,
      duplicateWholeFileSkeletonGroups: fileDupGroups.length,
      skusWith3ValidAccepted: totals.threeValidAccepted,
      skusWith3DistinctOutputs: totals.threeDistinct,
      skusWithZeroConstantFields: totals.zeroConstantFields,
      constantFieldsTotal: allConstantFields.length,
      skusWithConstantNestedLeaves_informational: totals.leafConstantSkus,
      malformedRejectedHttp400: totals.malformedRejected400,
      emptyPayloadRejectedHttp400: totals.emptyRejected400,
      nullPayloadRejectedHttp400: totals.nullRejected400,
      http5xxResponses: totals.http500,
      skusUsingAuthorOverrideVectors: totals.overrideVectorSkus,
      httpRequestsIssued: totals.requests
    },
    constantFieldsFound: allConstantFields,
    duplicateDomainSkeletons: domainDupGroups,
    duplicateWholeFileSkeletons: fileDupGroups,
    assertZeroFakeReceiptsInSource: { filesScanned: scan.filesScanned, solverScopeFilesScanned: scan.solverScopeFilesScanned, roots: scan.roots, symlinksFollowed: scan.symlinksFollowed, excludedDirNames: scan.excludedDirNames, rulesGlobal: scan.rulesGlobal, rulesSolverScope: scan.rulesSolverScope, violationsCount: scan.violationsCount, violationsByRule: scan.violationsByRule, firstViolations: scan.violations.slice(0, 20) },
    scriptSha256: {
      'verify_all_495_solvers_3vector_perturbation.mjs': fileSha(__filename),
      'assertZeroFakeReceiptsInSource.mjs': fileSha(path.join(__dirname, 'assertZeroFakeReceiptsInSource.mjs')),
      'genuine_495_sku_registry_and_zero_fake_solvers_v79.mjs': fileSha(path.join(__dirname, 'genuine_495_sku_registry_and_zero_fake_solvers_v79.mjs')),
      'test_495_distinct_sku_solvers.mjs': fileSha(path.join(__dirname, 'test_495_distinct_sku_solvers.mjs')),
      'flagship_solver_schemas.json': fileSha(path.join(__dirname, 'flagship_solver_schemas.json')),
      'all_softwares_475_hotbus.mjs': fileSha('/root/provadia-forge/v72_organism/hotbus/all_softwares_475_hotbus.mjs'),
      solvers495DirDigest: sha256(files.map((f) => f + ':' + bySku.get([...bySku.keys()].find((k) => bySku.get(k).file === f)).sha).join('\n'))
    },
    perSku
  };
  fs.mkdirSync(PROOF_DIR, { recursive: true });
  fs.writeFileSync(PROOF_PATH, JSON.stringify(proof, null, 2));
  console.log(JSON.stringify({ proofPath: PROOF_PATH, allGatesPass: proof.allGatesPass, gates, counts: proof.counts, constantFieldsFound: allConstantFields.slice(0, 20), assertHits: scan.violationsCount }, null, 2));
  if (!proof.allGatesPass) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(2); });
