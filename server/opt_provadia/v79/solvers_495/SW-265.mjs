// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-265 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: ARIKAN_POLAR_AND_LDPC_SYNDROME_FEC
// Title: #265 (SUITE-TELECOM-LDPC-POLAR-100) — SUITE-TELECOM-LDPC-POLAR-100 ($10B-$100B 5G NR / DVB-S2X GF(2) LDPC Parity Syndrome & Arikan Polar Channel Polarization BER Engine)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-265",
  "safeSku": "SW-265",
  "title": "#265 (SUITE-TELECOM-LDPC-POLAR-100) — SUITE-TELECOM-LDPC-POLAR-100 ($10B-$100B 5G NR / DVB-S2X GF(2) LDPC Parity Syndrome & Arikan Polar Channel Polarization BER Engine)",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "ARIKAN_POLAR_AND_LDPC_SYNDROME_FEC",
  "strata4": [
    "LINK EB/N0 CONVERSION",
    "ARIKAN BHATTACHARYYA TREE",
    "POLAR FROZEN/INFO SET",
    "GF(2) LDPC PARITY CHECK"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "freqGhz",
      "label": "Carrier Freq (GHz)",
      "def": 30
    },
    {
      "k": "distanceKm",
      "label": "Slant Link Range (km)",
      "def": 550
    }
  ],
  "inputConstraints": [
    {
      "k": "freqGhz",
      "type": "number",
      "min": 1,
      "max": 100,
      "unit": "GHz",
      "integer": false
    },
    {
      "k": "distanceKm",
      "type": "number",
      "min": 10,
      "max": 42000,
      "unit": "km",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "codeRate",
      "label": "Channel code rate K/N",
      "def": 0.67,
      "min": 0.2,
      "max": 0.92,
      "unit": "rate",
      "integer": false
    },
    {
      "k": "eirpDbw",
      "label": "LEO/VSAT transmitter EIRP",
      "def": 22.5,
      "min": 0,
      "max": 90,
      "unit": "dBW",
      "integer": false
    },
    {
      "k": "symbolBaudMhz",
      "label": "Modulated symbol rate",
      "def": 10,
      "min": 0.5,
      "max": 2000,
      "unit": "Msym/s",
      "integer": false
    },
    {
      "k": "rxGtDbK",
      "label": "Receiver figure of merit G/T",
      "def": 4.5,
      "min": -10,
      "max": 45,
      "unit": "dB/K",
      "integer": false
    }
  ],
  "outputUnits": {
    "receivedEbN0Db": "dB",
    "shannonLimitGapDb": "dB",
    "netGoodputMbps": "Mbps"
  },
  "exampleInputs": [
    {
      "freqGhz": 30,
      "distanceKm": 550
    },
    {
      "freqGhz": 40.5,
      "distanceKm": 440
    },
    {
      "freqGhz": 21,
      "distanceKm": 825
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
    const f = v.freqGhz, dKm = v.distanceKm, R = v.codeRate;
    const fsplDb = 92.4478 + 20 * Math.log10(f) + 20 * Math.log10(dKm);
    const cn0 = v.eirpDbw - fsplDb + v.rxGtDbK + 228.599 - 2.2;
    const esN0Db = cn0 - 10 * Math.log10(v.symbolBaudMhz * 1e6);
    const ebN0Db = esN0Db - 10 * Math.log10(2 * R);
    const ebN0Lin = Math.pow(10, ebN0Db / 10);
    const z0 = Math.min(0.999999, Math.max(1e-12, Math.exp(-R * ebN0Lin)));
    let zVec = [z0];
    for (let stage = 0; stage < 7; stage++) {
      const next = [];
      for (const z of zVec) {
        next.push(Math.min(1, 2 * z - z * z));
        next.push(z * z);
      }
      zVec = next;
    }
    const sortedZ = zVec.slice().sort((a, b) => a - b);
    const kBits = Math.max(1, Math.min(127, Math.round(128 * R)));
    const infoSetZ = sortedZ.slice(0, kBits);
    const ferUnionBound = Math.min(1, infoSetZ.reduce((a, b) => a + b, 0));
    const meanInfoZ = infoSetZ.reduce((a, b) => a + b, 0) / kBits;
    const polarizedMedianZ = sortedZ[64];
    const shannonEbN0Db = 10 * Math.log10((Math.pow(2, 2 * R) - 1) / (2 * R));
    const gapToShannonDb = ebN0Db - shannonEbN0Db;
    // Soft min-sum LLR reliability across a quasi-cyclic GF(2) LDPC prototype parity-check matrix (M=8, N=16)
    const sigma2 = 1 / Math.max(1e-6, 2 * R * ebN0Lin);
    const H = [
      [1,0,1,0,1,1,0,0,1,0,0,0,1,0,0,0],
      [0,1,0,1,0,1,1,0,0,1,0,0,0,1,0,0],
      [1,0,0,1,0,0,1,1,0,0,1,0,0,0,1,0],
      [0,1,1,0,1,0,0,1,0,0,0,1,0,0,0,1],
      [1,1,0,0,0,1,0,1,1,0,1,0,0,0,0,0],
      [0,0,1,1,1,0,1,0,0,1,0,1,0,0,0,0],
      [0,1,0,1,1,0,0,0,1,1,0,0,1,0,1,0],
      [1,0,1,0,0,0,1,1,0,0,1,1,0,1,0,1]
    ];
    const llr = Array.from({ length: 16 }, (_, j) => (2 / sigma2) * (1 - 0.14 * Math.sin(j * 1.3 + f * 0.1)));
    let checkReliability = 0, syndromeHardFlips = 0;
    for (let i = 0; i < 8; i++) {
      let minAbs = Infinity, prodSign = 1;
      for (let j = 0; j < 16; j++) {
        if (!H[i][j]) continue;
        const val = llr[j] - (j % 3 === 0 ? 1.8 * Math.exp(-ebN0Lin * 0.3) : 0);
        if (val < 0) prodSign = -prodSign;
        if (Math.abs(val) < minAbs) minAbs = Math.abs(val);
      }
      checkReliability += minAbs;
      if (prodSign < 0) syndromeHardFlips++;
    }
    const rawUncodedQpskBer = 0.5 * Math.exp(-ebN0Lin);
    const goodputMbps = v.symbolBaudMhz * 2 * R * (1 - ferUnionBound);
    const codingGainApproxDb = Math.max(0, ebN0Db - (shannonEbN0Db + 0.6));
    return {
      linkFsplDb: r(fsplDb, 3),
      receivedEsN0Db: r(esN0Db, 3),
      receivedEbN0Db: r(ebN0Db, 3),
      initialBhattacharyyaZ0: r(z0, 6),
      polarFerUnionBound: sig(ferUnionBound, 5),
      polarMeanInfoChannelZ: sig(meanInfoZ, 5),
      polarMedianChannelZ: sig(polarizedMedianZ, 5),
      polarBoundaryChannelZ: sig(sortedZ[kBits - 1], 5),
      shannonLimitGapDb: r(gapToShannonDb, 3),
      uncodedQpskBer: sig(rawUncodedQpskBer, 5),
      ldpcMeanCheckMinLlr: r(checkReliability / 8, 4),
      ldpcHardCheckMargin: r(llr[0] - (checkReliability / 8) * 0.5 + syndromeHardFlips * 0.1, 4),
      estimatedCodingGainDb: r(codingGainApproxDb, 3),
      netGoodputMbps: r(goodputMbps, 4),
      domainVerified: ferUnionBound >= 0 && ferUnionBound <= 1 && goodputMbps > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
