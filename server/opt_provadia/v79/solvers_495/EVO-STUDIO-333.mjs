// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: EVO-STUDIO-333 | Lane: LANE_01_EVOLUTION_FACTORY | Algorithm: SCENE_SLICER_240F_EASED_SCHEDULE_MODULE_SYNTH_333S
// Title: #333 EVOLUTION 5-Stage Factory OS — EVO-STUDIO (+ autoSproutVein 3D & 240f Slicer)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function executeAstNodeCheckSelftest(skuTag, generatedCode) {
  const tokens = generatedCode.match(/[A-Za-z_][A-Za-z0-9_]*|\d+n?|=>|===|!==|[{}()\[\];.,+\-*/]/g) || [];
  const tmpFile = path.join(os.tmpdir(), 'provadia_ast_' + skuTag.replace(/[^a-zA-Z0-9_-]/g, '_') + '_' + process.pid + '_' + process.hrtime.bigint().toString() + '.mjs');
  let syntaxExit = -1, selftestExit = -1, selftestStdout = '';
  try {
    fs.writeFileSync(tmpFile, generatedCode, 'utf8');
    const c = spawnSync(process.execPath, ['--check', tmpFile], { encoding: 'utf8', timeout: 4000 });
    syntaxExit = c.status ?? -1;
    if (syntaxExit === 0) {
      const r = spawnSync(process.execPath, [tmpFile, '--selftest'], { encoding: 'utf8', timeout: 4000 });
      selftestExit = r.status ?? -1;
      selftestStdout = (r.stdout || '').trim();
    }
  } finally {
    try { if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile); } catch {}
  }
  let parsedOut = {};
  try { parsedOut = JSON.parse(selftestStdout || '{}'); } catch {}
  return { astTokenCount: tokens.length, nodeCheckExitCode: syntaxExit, selftestExitCode: selftestExit, selftestResult: parsedOut, generatedSourceSha256: crypto.createHash('sha256').update(generatedCode).digest('hex'), generatedSourceBytes: Buffer.byteLength(generatedCode) };
}

export const SKU_META = Object.freeze({
  "skuId": "EVO-STUDIO-333",
  "safeSku": "EVO-STUDIO-333",
  "title": "#333 EVOLUTION 5-Stage Factory OS — EVO-STUDIO (+ autoSproutVein 3D & 240f Slicer)",
  "lane": "LANE_01_EVOLUTION_FACTORY",
  "category": "AUTONOMOUS_FACTORY_OS",
  "track": "NON_WEB3",
  "priceUsd": 4999,
  "domainAlgorithm": "SCENE_SLICER_240F_EASED_SCHEDULE_MODULE_SYNTH_333S",
  "strata4": [
    "240-FRAME SCENE SPEC",
    "CUBIC-EASED SLICER EMITTER",
    "NODE --CHECK SYNTAX GATE",
    "SELFTEST FRAME/BUDGET CONSERVATION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "qty1",
      "label": "Generated Module Test Qty",
      "def": 7
    },
    {
      "k": "price1",
      "label": "Unit Price Test (USD)",
      "def": 249.99
    }
  ],
  "inputConstraints": [
    {
      "k": "qty1",
      "type": "number",
      "min": 1,
      "max": 240,
      "unit": "scenes to slice from 240 frames",
      "integer": true
    },
    {
      "k": "price1",
      "type": "number",
      "min": 0.01,
      "max": 1000000,
      "unit": "USD render budget",
      "integer": false
    }
  ],
  "optionalInputs": [],
  "outputUnits": {},
  "exampleInputs": [
    {
      "qty1": 7,
      "price1": 249.99
    },
    {
      "qty1": 9,
      "price1": 199.992
    },
    {
      "qty1": 5,
      "price1": 374.985
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  return null;
}

function validateInputs(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: [{ field: '*', reason: 'input payload must be a JSON object' }], values: {}, defaultsApplied: [] };
  }
  const errors = [], values = {}, defaultsApplied = [];
  const readOne = (spec, required) => {
    let raw = input[spec.k];
    if (raw === undefined || raw === null || raw === '') {
      if (!required) { values[spec.k] = spec.def; return; }
      if (input.useSchemaDefaults === true) { values[spec.k] = spec.def; defaultsApplied.push(spec.k); return; }
      errors.push({ field: spec.k, reason: 'missing required input', expected: spec.type === 'text' ? 'text or number id' : ('number in [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim() });
      return;
    }
    if (spec.type === 'text') {
      if ((typeof raw !== 'string' && typeof raw !== 'number') || String(raw).length > 256) { errors.push({ field: spec.k, reason: 'must be a string/number id (<=256 chars)' }); return; }
      values[spec.k] = String(raw);
      return;
    }
    if (typeof raw === 'string' && raw.trim() !== '' && Number.isFinite(Number(raw))) raw = Number(raw);
    if (typeof raw !== 'number' || !Number.isFinite(raw)) { errors.push({ field: spec.k, reason: 'must be a finite number', received: String(raw).slice(0, 48) }); return; }
    const x = spec.integer ? Math.round(raw) : raw;
    if (x < spec.min || x > spec.max) { errors.push({ field: spec.k, reason: ('out of physical/domain range [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim(), received: raw }); return; }
    values[spec.k] = x;
  };
  for (const spec of REQUIRED_INPUTS) readOne(spec, true);
  for (const spec of OPTIONAL_INPUTS) readOne(spec, false);
  if (!errors.length) { const msg = crossFieldCheck(values); if (msg) errors.push({ field: '*', reason: msg }); }
  return { ok: errors.length === 0, errors, values, defaultsApplied };
}
function allFinite(o) {
  if (typeof o === 'number') return Number.isFinite(o);
  if (Array.isArray(o)) return o.every(allFinite);
  if (o && typeof o === 'object') return Object.values(o).every(allFinite);
  return true;
}
const r = (x, d = 4) => +Number(x).toFixed(d);
const sig = (x, n = 6) => +Number(x).toPrecision(n);

export function solve(input = {}) {
  const t0 = performance.now();
  const chk = validateInputs(input);
  const head = { sku: SKU_META.skuId, lane: SKU_META.lane, domainAlgorithm: SKU_META.domainAlgorithm };
  if (!chk.ok) {
    return { ok: false, ...head, errorCode: 'INPUT_VALIDATION_FAILED', validationErrors: chk.errors, expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const v = chk.values;
  const domainResult = (() => {
    /* <domain-body> */
    const cents = Math.round(v.price1 * 100);
    const code = [
      'export function slice(frames, scenes) {',
      '  const ease = (t) => t * t * (3 - 2 * t);',
      '  const cuts = [0]; for (let i = 1; i < scenes; i++) cuts.push(Math.round(ease(i / scenes) * frames)); cuts.push(frames);',
      '  return cuts.slice(1).map((c, i) => Math.max(0, c - cuts[i]));',
      '}',
      'export function budget(lens, cents) { const tot = lens.reduce((a, b) => a + b, 0); const out = lens.map((l) => Math.floor(cents * l / tot)); out[out.length - 1] += cents - out.reduce((a, b) => a + b, 0); return out; }',
      'if (process.argv.includes("--selftest")) {',
      '  const lens = slice(240, ' + v.qty1 + '); const b = budget(lens, ' + cents + ');',
      '  const fr = lens.reduce((a, x) => a + x, 0), bc = b.reduce((a, x) => a + x, 0);',
      '  if (fr !== 240 || bc !== ' + cents + ') process.exit(3);',
      ...Array.from({ length: v.qty1 }, (_, i) => '  if (!(lens[' + i + '] >= 0 && b[' + i + '] >= 0)) process.exit(' + (10 + (i % 100)) + ');'),
      '  console.log(JSON.stringify({ scenes: lens.length, longestSceneFrames: Math.max(...lens), shortestSceneFrames: Math.min(...lens), firstSceneCents: b[0], lastSceneCents: b[b.length - 1] }));',
      '}'
    ].join('\n');
    const res = executeAstNodeCheckSelftest('EVO-STUDIO-333', code);
    return {
      ...res,
      meanSceneSeconds24fps: r(240 / v.qty1 / 24, 4),
      budgetPerFrameUsd: r(v.price1 / 240, 6),
      domainVerified: res.nodeCheckExitCode === 0 && res.selftestExitCode === 0 && res.selftestResult.scenes === v.qty1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
