// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: EVO-BUILDER-333 | Lane: LANE_01_EVOLUTION_FACTORY | Algorithm: SHOWROOM_CATALOG_MODULE_SYNTH_TAX_LEDGER_NODE_CHECK_333B
// Title: #333 EVOLUTION 5-Stage Factory OS — EVO-BUILDER (36/36 App & Showroom Factory)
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
  "skuId": "EVO-BUILDER-333",
  "safeSku": "EVO-BUILDER-333",
  "title": "#333 EVOLUTION 5-Stage Factory OS — EVO-BUILDER (36/36 App & Showroom Factory)",
  "lane": "LANE_01_EVOLUTION_FACTORY",
  "category": "AUTONOMOUS_FACTORY_OS",
  "track": "NON_WEB3",
  "priceUsd": 1499,
  "domainAlgorithm": "SHOWROOM_CATALOG_MODULE_SYNTH_TAX_LEDGER_NODE_CHECK_333B",
  "strata4": [
    "CATALOG SPEC FROM QTY/PRICE",
    "PER-ITEM ESM FUNCTION EMITTER",
    "NODE --CHECK SYNTAX GATE",
    "SELFTEST 8.25% TAX LEDGER"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "qty1",
      "label": "Generated Module Test Qty",
      "def": 5
    },
    {
      "k": "price1",
      "label": "Unit Price Test (USD)",
      "def": 149.99
    }
  ],
  "inputConstraints": [
    {
      "k": "qty1",
      "type": "number",
      "min": 1,
      "max": 120,
      "unit": "showroom catalog items generated",
      "integer": true
    },
    {
      "k": "price1",
      "type": "number",
      "min": 0.01,
      "max": 1000000,
      "unit": "USD base unit price",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "taxBps",
      "label": "Sales tax rate",
      "def": 825,
      "min": 0,
      "max": 3000,
      "unit": "bps",
      "integer": true
    }
  ],
  "outputUnits": {},
  "exampleInputs": [
    {
      "qty1": 5,
      "price1": 149.99
    },
    {
      "qty1": 7,
      "price1": 119.992
    },
    {
      "qty1": 4,
      "price1": 224.985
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
    const base = Math.round(v.price1 * 100);
    const lines = ['const TAX_BPS = ' + v.taxBps + 'n;'];
    for (let i = 1; i <= v.qty1; i++) lines.push('export function item' + i + '() { const p = ' + (base + i * Math.max(1, Math.round(base / 100))) + 'n; return { p, tax: (p * TAX_BPS) / 10000n }; }');
    lines.push('export const CATALOG = [' + Array.from({ length: v.qty1 }, (_, i) => 'item' + (i + 1)).join(', ') + '];');
    lines.push('if (process.argv.includes("--selftest")) {');
    lines.push('  let sub = 0n, tax = 0n; for (const f of CATALOG) { const o = f(); sub += o.p; tax += o.tax; }');
    lines.push('  console.log(JSON.stringify({ items: CATALOG.length, subtotalCents: sub.toString(), taxCents: tax.toString(), totalCents: (sub + tax).toString() }));');
    lines.push('}');
    const res = executeAstNodeCheckSelftest('EVO-BUILDER-333', lines.join('\n'));
    let expSub = 0n; for (let i = 1; i <= v.qty1; i++) expSub += BigInt(base + i * Math.max(1, Math.round(base / 100)));
    return {
      ...res,
      parentComputedSubtotalCents: expSub.toString(),
      catalogMeanItemUsd: r(Number(expSub) / v.qty1 / 100, 4),
      domainVerified: res.nodeCheckExitCode === 0 && res.selftestExitCode === 0 && res.selftestResult.subtotalCents === expSub.toString()
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
