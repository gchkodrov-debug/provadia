// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-322 | Lane: LANE_28_AI_AST_FOUNDRY | Algorithm: SPEC_TO_JSON_SCHEMA_VALIDATOR_CODEGEN_TEST_FOUNDRY_322
// Title: #322 (SUITE-AIFACTORY-FOUNDRY-100) — SUITE-AIFACTORY-FOUNDRY-100 ($100M-$500M Software-Inside-Software Generator & 9-Stage AST Foundry — Spec, JSON-Schema, Pure Math Codegen, Test & Showroom Synthesis)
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
  "skuId": "SW-322",
  "safeSku": "SW-322",
  "title": "#322 (SUITE-AIFACTORY-FOUNDRY-100) — SUITE-AIFACTORY-FOUNDRY-100 ($100M-$500M Software-Inside-Software Generator & 9-Stage AST Foundry — Spec, JSON-Schema, Pure Math Codegen, Test & Showroom Synthesis)",
  "lane": "LANE_28_AI_AST_FOUNDRY",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "SPEC_TO_JSON_SCHEMA_VALIDATOR_CODEGEN_TEST_FOUNDRY_322",
  "strata4": [
    "SPEC -> JSON-SCHEMA",
    "PURE VALIDATOR CODEGEN",
    "NODE --CHECK SYNTAX GATE",
    "SELFTEST EXPECTED PASS/FAIL MATRIX"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "qty1",
      "label": "Generated Module Test Qty",
      "def": 9
    },
    {
      "k": "price1",
      "label": "Unit Price Test (USD)",
      "def": 399.99
    }
  ],
  "inputConstraints": [
    {
      "k": "qty1",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "generated test records",
      "integer": true
    },
    {
      "k": "price1",
      "type": "number",
      "min": 0.01,
      "max": 1000000,
      "unit": "USD max allowed unit price in schema",
      "integer": false
    }
  ],
  "optionalInputs": [],
  "outputUnits": {},
  "exampleInputs": [
    {
      "qty1": 9,
      "price1": 399.99
    },
    {
      "qty1": 12,
      "price1": 319.992
    },
    {
      "qty1": 6,
      "price1": 599.985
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
    const maxCents = Math.round(v.price1 * 100);
    const schema = { type: 'object', required: ['qty', 'unitCents'], properties: { qty: { type: 'integer', minimum: 1 }, unitCents: { type: 'integer', minimum: 1, maximum: maxCents } } };
    const recs = Array.from({ length: v.qty1 }, (_, i) => ({ qty: i % 5 === 4 ? 0 : i + 1, unitCents: i % 3 === 2 ? maxCents + i : Math.max(1, Math.round(maxCents * (i + 1) / (v.qty1 + 1))) }));
    const expectValid = recs.map((x) => x.qty >= 1 && x.unitCents >= 1 && x.unitCents <= maxCents);
    const code = [
      'const SCHEMA = ' + JSON.stringify(schema) + ';',
      'export function validate(o) { for (const k of SCHEMA.required) if (!(k in o)) return false; for (const [k, s] of Object.entries(SCHEMA.properties)) { const x = o[k]; if (s.type === "integer" && !Number.isInteger(x)) return false; if ("minimum" in s && x < s.minimum) return false; if ("maximum" in s && x > s.maximum) return false; } return true; }',
      'const RECS = ' + JSON.stringify(recs) + ';',
      'const EXPECT = ' + JSON.stringify(expectValid) + ';',
      'if (process.argv.includes("--selftest")) {',
      '  let pass = 0, fail = 0, mismatches = 0; RECS.forEach((r, i) => { const ok = validate(r); if (ok) pass++; else fail++; if (ok !== EXPECT[i]) mismatches++; });',
      '  if (mismatches) process.exit(5);',
      '  console.log(JSON.stringify({ records: RECS.length, valid: pass, rejected: fail }));',
      '}'
    ].join('\n');
    const res = executeAstNodeCheckSelftest('SW-322', code);
    const expValid = expectValid.filter(Boolean).length;
    return {
      ...res,
      schemaSha256: crypto.createHash('sha256').update(JSON.stringify(schema)).digest('hex'),
      parentExpectedValid: expValid,
      rejectionRatePct: r(100 * (v.qty1 - expValid) / v.qty1, 3),
      domainVerified: res.nodeCheckExitCode === 0 && res.selftestExitCode === 0 && res.selftestResult.valid === expValid
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
