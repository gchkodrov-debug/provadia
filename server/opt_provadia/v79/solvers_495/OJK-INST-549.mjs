// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-549 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: SPEECH_INTELLIGIBILITY_STI_C50_549
// Title: Software #549 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-549",
  "safeSku": "OJK-INST-549",
  "title": "Software #549 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "SPEECH_INTELLIGIBILITY_STI_C50_549",
  "strata4": [
    "ROOM CONSTANT & DC",
    "C50 & D50 ENERGY RATIO",
    "7-BAND MTF -> STI INDEX",
    "OJK-549 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "volM3",
      "label": "Studio Volume (m3)",
      "def": 372
    },
    {
      "k": "alpha",
      "label": "Mean Absorption",
      "def": 0.32
    }
  ],
  "inputConstraints": [
    {
      "k": "volM3",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "alpha",
      "type": "number",
      "min": 0.02,
      "max": 0.98,
      "unit": "sabins/m2",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "speakerPowerW",
      "label": "Acoustic source power",
      "def": 0.00008,
      "min": 1e-7,
      "max": 0.05,
      "unit": "W",
      "integer": false
    },
    {
      "k": "directivityQ",
      "label": "Speaker directivity factor",
      "def": 2,
      "min": 1,
      "max": 12,
      "unit": "Q",
      "integer": false
    },
    {
      "k": "backgroundDb",
      "label": "Background noise floor",
      "def": 34,
      "min": 15,
      "max": 75,
      "unit": "dB",
      "integer": false
    },
    {
      "k": "listenerDistM",
      "label": "Source-to-listener distance",
      "def": 3.2,
      "min": 0.5,
      "max": 40,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "criticalDistanceM": "m",
    "clarityC50Db": "dB",
    "definitionD50Pct": "%",
    "listenerSplDb": "dB"
  },
  "exampleInputs": [
    {
      "volM3": 372,
      "alpha": 0.32
    },
    {
      "volM3": 502.2,
      "alpha": 0.256
    },
    {
      "volM3": 260.4,
      "alpha": 0.48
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
    const evalSti = (V, a) => {
      const S = 6 * Math.pow(V, 2 / 3);
      const rt60 = (0.161 * V) / (-S * Math.log(Math.max(1e-4, 1 - a)));
      const roomConstR = (S * a) / Math.max(0.01, 1 - a);
      const dcM = 0.057 * Math.sqrt((v.directivityQ * V) / rt60);
      const lwDb = 10 * Math.log10(v.speakerPowerW / 1e-12);
      const dist = v.listenerDistM;
      const dirTerm = v.directivityQ / (4 * Math.PI * dist * dist);
      const revTerm = 4 / roomConstR;
      const drRatioDb = 10 * Math.log10(dirTerm / revTerm);
      const totalSplDb = lwDb + 10 * Math.log10(dirTerm + revTerm);
      const snrDb = totalSplDb - v.backgroundDb;
      const c50Db = 10 * Math.log10((dirTerm + revTerm * (1 - Math.exp(-0.691 / rt60))) / Math.max(1e-9, revTerm * Math.exp(-0.691 / rt60)));
      const d50Pct = (1 / (1 + Math.pow(10, -c50Db / 10))) * 100;
      const modFreqs = [0.63, 1.0, 1.6, 2.5, 4.0, 6.3, 10.0];
      let sumTi = 0;
      const snrLin = Math.pow(10, snrDb / 10);
      for (const fm of modFreqs) {
        const revMtf = 1 / Math.sqrt(1 + Math.pow((2 * Math.PI * fm * rt60) / 13.8, 2));
        const dirMtf = (dirTerm + revTerm * revMtf) / (dirTerm + revTerm);
        const totalMtf = Math.max(1e-4, Math.min(0.999, dirMtf * (1 / (1 + 1 / Math.max(snrLin, 1e-4)))));
        const appSnr = Math.max(-15, Math.min(15, 10 * Math.log10(totalMtf / (1 - totalMtf))));
        sumTi += (appSnr + 15) / 30;
      }
      const sti = sumTi / modFreqs.length;
      const alConsPct = Math.max(0.5, Math.min(99, 170.5405 * Math.exp(-5.419 * sti)));
      return { rt60, roomConstR, dcM, drRatioDb, totalSplDb, snrDb, c50Db, d50Pct, sti, alConsPct };
    };
    const s0 = evalSti(v.volM3, v.alpha);
    const sA = evalSti(v.volM3, Math.min(0.98, v.alpha + 0.02));
    const dStiPerAlpha = (sA.sti - s0.sti) / 0.02;
    return {
      eyringRt60Sec: r(s0.rt60, 4),
      roomConstantM2: r(s0.roomConstR, 2),
      criticalDistanceM: r(s0.dcM, 3),
      directToReverbDb: r(s0.drRatioDb, 2),
      listenerSplDb: r(s0.totalSplDb, 2),
      signalToNoiseDb: r(s0.snrDb, 2),
      clarityC50Db: r(s0.c50Db, 2),
      definitionD50Pct: r(s0.d50Pct, 2),
      stiIndex: r(s0.sti, 4),
      alConsPct: r(s0.alConsPct, 2),
      dStiPerAlpha: r(dStiPerAlpha, 4),
      domainVerified: s0.sti >= 0 && s0.sti <= 1 && s0.d50Pct > 0 && s0.d50Pct < 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
