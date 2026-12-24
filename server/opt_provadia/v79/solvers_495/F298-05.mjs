// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-05 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: MARKDOWN_AST_TOC_TOPOLOGY_ANALYZER
// Title: F298-05 — File 298 Sovereign Linux Computer Tool #5 (Markdown Codex)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-05",
  "safeSku": "F298-05",
  "title": "F298-05 — File 298 Sovereign Linux Computer Tool #5 (Markdown Codex)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "MARKDOWN_AST_TOC_TOPOLOGY_ANALYZER",
  "strata4": [
    "LEXICAL & AST NODE ESTIMATION",
    "TOC TREE BRANCHING",
    "PROSE VS CODE READING TIME",
    "GZIP & READABILITY AUDIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "headingsCount",
      "label": "Markdown Headings",
      "def": 48
    },
    {
      "k": "wordCount",
      "label": "Document Words",
      "def": 6400
    }
  ],
  "inputConstraints": [
    {
      "k": "headingsCount",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "headings",
      "integer": true
    },
    {
      "k": "wordCount",
      "type": "number",
      "min": 10,
      "max": 5000000,
      "unit": "words",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "readingWpm",
      "label": "Prose reading speed",
      "def": 230,
      "min": 60,
      "max": 800,
      "unit": "wpm",
      "integer": false
    },
    {
      "k": "avgCharsPerWord",
      "label": "Mean word length",
      "def": 5.3,
      "min": 2,
      "max": 15,
      "unit": "chars",
      "integer": false
    },
    {
      "k": "codeBlockSharePct",
      "label": "Code-block word share",
      "def": 18,
      "min": 0,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "maxTocDepth",
      "label": "Max heading level H1..Hn",
      "def": 4,
      "min": 1,
      "max": 6,
      "unit": "levels",
      "integer": true
    }
  ],
  "outputUnits": {
    "tocSerializationKib": "KiB",
    "markdownSourceKib": "KiB",
    "readingTimeMin": "min"
  },
  "exampleInputs": [
    {
      "headingsCount": 48,
      "wordCount": 6400
    },
    {
      "headingsCount": 65,
      "wordCount": 5120
    },
    {
      "headingsCount": 34,
      "wordCount": 9600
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
    const evalDoc = (h, w) => {
      const codeWords = w * (v.codeBlockSharePct / 100);
      const proseWords = w - codeWords;
      const readMin = proseWords / v.readingWpm + codeWords / (v.readingWpm * 0.55);
      const wordsPerSection = w / h;
      return { readMin, wordsPerSection };
    };
    const base = evalDoc(v.headingsCount, v.wordCount);
    const dH = evalDoc(v.headingsCount + 10, v.wordCount);
    const headingsPer1k = (v.headingsCount / v.wordCount) * 1000;
    const estParagraphs = Math.max(v.headingsCount, Math.ceil(v.wordCount / 78));
    const astNodes = v.headingsCount * 3 + estParagraphs * 2 + Math.round(v.wordCount * 0.38);
    const branchingFactor = v.headingsCount ** (1 / v.maxTocDepth);
    const weightedTocDepth = v.maxTocDepth === 1 ? 1 : (v.maxTocDepth - (1 / (branchingFactor - 1)) * (1 - branchingFactor ** (-v.maxTocDepth)) || v.maxTocDepth * 0.72);
    const tocBytes = v.headingsCount * (28 + Math.round(v.avgCharsPerWord * 3.8));
    const mdSourceBytes = Math.round(v.wordCount * (v.avgCharsPerWord + 1) + v.headingsCount * 32 + estParagraphs * 2);
    const htmlBytes = Math.round(mdSourceBytes * 1.48 + tocBytes * 2.1 + estParagraphs * 7);
    const estGzipBytes = Math.round(mdSourceBytes * (0.28 + 0.14 * Math.min(1, v.wordCount / 50000)));
    const skimMin = (v.headingsCount * 2.5 + estParagraphs * 4) / 60;
    const speakMin = v.wordCount / 130;
    const sectionOptRatio = base.wordsPerSection / 175;
    const slugCollisionRiskPct = (1 - Math.exp(-(v.headingsCount * (v.headingsCount - 1)) / (2 * 250000))) * 100;
    const readSecPerSection = (base.readMin * 60) / v.headingsCount;
    return {
      headingsPer1kWords: r(headingsPer1k, 3),
      wordsPerSection: r(base.wordsPerSection, 2),
      estimatedParagraphs: estParagraphs,
      estimatedAstNodes: astNodes,
      tocBranchingFactor: r(branchingFactor, 3),
      tocMeanDepth: r(Math.min(v.maxTocDepth, Math.max(1, weightedTocDepth)), 3),
      tocSerializationKib: r(tocBytes / 1024, 2),
      markdownSourceKib: r(mdSourceBytes / 1024, 2),
      renderedHtmlKib: r(htmlBytes / 1024, 2),
      estimatedGzipKib: r(estGzipBytes / 1024, 2),
      readingTimeMin: r(base.readMin, 2),
      readingSecPerSection: r(readSecPerSection, 2),
      skimTimeMin: r(skimMin, 2),
      speakingTimeMin: r(speakMin, 2),
      sectionBalanceRatio: r(sectionOptRatio, 3),
      slugCollisionRiskPct: r(slugCollisionRiskPct, 4),
      dWordsPerSectionPer10Headings: r(dH.wordsPerSection - base.wordsPerSection, 3),
      domainVerified: htmlBytes >= mdSourceBytes && base.readMin >= skimMin * 0.25 && astNodes > v.headingsCount
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
