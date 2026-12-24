// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-06 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: ELF64_PT_LOAD_PAGE_ALIGNMENT_LAYOUT
// Title: F298-06 — File 298 Sovereign Linux Computer Tool #6 (Hex & ELF Inspector)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-06",
  "safeSku": "F298-06",
  "title": "F298-06 — File 298 Sovereign Linux Computer Tool #6 (Hex & ELF Inspector)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "ELF64_PT_LOAD_PAGE_ALIGNMENT_LAYOUT",
  "strata4": [
    "SEGMENT SIZE BREAKDOWN",
    "POWER-OF-2 P_ALIGN SLACK",
    "FILE VS VMEM MAP",
    "TLB & SYMTAB OVERHEAD"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "textBytes",
      "label": ".text Section Bytes",
      "def": 184320
    },
    {
      "k": "pageAlignBytes",
      "label": "OS Page Align (B)",
      "def": 4096
    }
  ],
  "inputConstraints": [
    {
      "k": "textBytes",
      "type": "number",
      "min": 64,
      "max": 1073741824,
      "unit": "B",
      "integer": true
    },
    {
      "k": "pageAlignBytes",
      "type": "number",
      "min": 64,
      "max": 16777216,
      "unit": "B",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "rodataPct",
      "label": ".rodata relative to .text",
      "def": 22,
      "min": 0,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "dataPct",
      "label": ".data relative to .text",
      "def": 8,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "bssPct",
      "label": ".bss relative to .text",
      "def": 14,
      "min": 0,
      "max": 200,
      "unit": "%",
      "integer": false
    },
    {
      "k": "elfHeaderBytes",
      "label": "ELF header size",
      "def": 64,
      "min": 64,
      "max": 512,
      "unit": "B",
      "integer": true
    },
    {
      "k": "phdrCount",
      "label": "Program header count",
      "def": 9,
      "min": 2,
      "max": 32,
      "unit": "entries",
      "integer": true
    }
  ],
  "outputUnits": {
    "effectivePageAlignBytes": "B",
    "totalElfFileKib": "KiB",
    "totalVirtualMemKib": "KiB",
    "pageSlackBytes": "B"
  },
  "exampleInputs": [
    {
      "textBytes": 184320,
      "pageAlignBytes": 4096
    },
    {
      "textBytes": 248832,
      "pageAlignBytes": 3277
    },
    {
      "textBytes": 129024,
      "pageAlignBytes": 6144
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
    const effAlign = 2 ** Math.ceil(Math.log2(v.pageAlignBytes));
    const alignUp = (x, a) => Math.ceil(x / a) * a;
    const hdrTotal = v.elfHeaderBytes + v.phdrCount * 56;
    const rodataBytes = Math.round(v.textBytes * (v.rodataPct / 100));
    const dataBytes = Math.round(v.textBytes * (v.dataPct / 100));
    const bssBytes = Math.round(v.textBytes * (v.bssPct / 100));
    const textSegRaw = hdrTotal + v.textBytes;
    const textSegAligned = alignUp(textSegRaw, effAlign);
    const rodataSegAligned = alignUp(rodataBytes, effAlign);
    const rwFileAligned = alignUp(dataBytes, effAlign);
    const rwVmemAligned = alignUp(dataBytes + bssBytes, effAlign);
    const estSymCount = Math.max(8, Math.ceil(v.textBytes / 280));
    const symtabRelaBytes = estSymCount * (24 + 24);
    const sectionHdrCount = v.phdrCount * 3 + Math.ceil(Math.log2(v.textBytes));
    const shdrTableBytes = sectionHdrCount * 64;
    const totalFileBytes = textSegAligned + rodataSegAligned + rwFileAligned + symtabRelaBytes + shdrTableBytes;
    const totalVmemBytes = textSegAligned + rodataSegAligned + rwVmemAligned;
    const totalPayloadFile = hdrTotal + v.textBytes + rodataBytes + dataBytes + symtabRelaBytes + shdrTableBytes;
    const pageSlackBytes = totalFileBytes - totalPayloadFile;
    const fragmentationPct = (pageSlackBytes / totalFileBytes) * 100;
    const pages4kVmem = Math.ceil(totalVmemBytes / 4096);
    const alignPagesVmem = totalVmemBytes / effAlign;
    const dtlb64CoveragePct = Math.min(100, (64 / Math.max(1, pages4kVmem)) * 100);
    const nextAlign = effAlign * 2;
    const nextSlack = (alignUp(textSegRaw, nextAlign) + alignUp(rodataBytes, nextAlign) + alignUp(dataBytes, nextAlign) + symtabRelaBytes + shdrTableBytes) - totalPayloadFile;
    return {
      effectivePageAlignBytes: effAlign,
      alignSnapDeltaBytes: effAlign - v.pageAlignBytes,
      rxSegmentAlignedBytes: textSegAligned,
      roSegmentAlignedBytes: rodataSegAligned,
      rwFileSegmentBytes: rwFileAligned,
      rwVirtualSegmentBytes: rwVmemAligned,
      bssNobitsBytes: bssBytes,
      symtabAndRelaBytes: symtabRelaBytes,
      sectionHeaderTableBytes: shdrTableBytes,
      totalElfFileKib: r(totalFileBytes / 1024, 2),
      totalVirtualMemKib: r(totalVmemBytes / 1024, 2),
      pageSlackBytes,
      fragmentationPct: r(fragmentationPct, 3),
      alignedVirtualPages: alignPagesVmem,
      base4kVirtualPages: pages4kVmem,
      dtlb64CoveragePct: r(dtlb64CoveragePct, 2),
      slackDeltaIfDoubleAlignBytes: nextSlack - pageSlackBytes,
      domainVerified: totalFileBytes >= totalPayloadFile && totalVmemBytes >= (textSegAligned + rodataSegAligned) && pageSlackBytes >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
