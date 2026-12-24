#!/usr/bin/env node
// PROVADIA v80 — Source-Level Zero Fake Receipts Verifier (F1-F9 + v80 solver-filler rules)
// File: /opt/provadia/v79/assertZeroFakeReceiptsInSource.mjs
// Scans every .mjs/.js/.cjs file under /root/provadia-forge and /opt/provadia (symlinks followed, realpath-deduped;
// node_modules/.git/backups/secrets/security/models excluded) for banned hardcoded-receipt patterns, and applies the
// stricter v80 solver rules to per-SKU solver modules (solvers_495/*.mjs) and the solver registry:
//   - the decorative "structural index" hash filler and other decorative statistical filler fields
//   - Math.random() / Date-based values in solver code
//   - hardcoded literal output fields in returned objects (constant "measurements")
// (Outputs that stay constant across differing inputs are proven dynamically by
//  verify_all_495_solvers_3vector_perturbation.mjs against the live hotbus.)
// Exits 1 on any hit. A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';

// Patterns are assembled from fragments so this file never matches itself.
const J = (...p) => p.join('');
export const BANNED_FAKE_RECEIPT_RULES = Object.freeze([
  { id: 'F1_HARDCODED_LEDGER', re: new RegExp(J('7480', '000149')) },
  { id: 'F2_FAKE_SELFTEST_STRING', re: new RegExp(J("['\"]20/20\\s+", 'PA', "SS['\"]")) },
  { id: 'F3_CAN_CRC_LITERAL', re: new RegExp(J('canCrc15', 'Verified:\\s*true')) },
  { id: 'F4_SHAMIR_LITERAL', re: new RegExp(J("['\"]3-of-5\\s+GF\\(256\\)\\s+", 'PA', "SS['\"]")) },
  { id: 'F5_AIRPLANE_LITERAL', re: new RegExp(J('offlineAirplane', 'ModeVerified:\\s*true')) },
  { id: 'F5_AIRGAP_LITERAL', re: new RegExp(J('twoRealmAirGap', 'Enforced:\\s*true')) },
  { id: 'F5_FAR_LITERAL', re: new RegExp(J('farCompliant', ':\\s*true')) },
  { id: 'F6_FABRICATED_LOCK_FALLBACK', re: new RegExp(J('LOCK_', 'LEAF_')) },
  { id: 'F7_SELF_CERT_FLAG', re: new RegExp(J('computedFields', 'Present:\\s*true')) },
  { id: 'F8_COLD_LOAD_ZERO', re: new RegExp(J('coldLoadMs', ':\\s*0\\b')) },
  { id: 'REHEARSAL_SEAL_LITERAL', re: new RegExp(J("['\"]REHEARSAL\\s+ZERO-", "CHARGE\\s+SEAL['\"]")) },
  { id: 'V80_STRUCTURAL_INDEX_FILLER', re: new RegExp(J('\\bstruc', 'turalIndex\\b')) }
]);

const FILLER_FIELDS = [J('rbf', 'Similarity'), J('cubic', 'ScaleIndex'), J('klDiv', 'ergenceNats'), J('rms', 'Magnitude'), J('geometric', 'Mean'), J('chebyshev', 'Bound'), J('hamming', 'WeightBits'), J('poisson', 'ZeroProb'), J('besselJ0', 'Mode'), J('cosine', 'Alignment'), J('domain', 'Hmac16'), J('sustained', 'OpsPerSec')];
export const SOLVER_SCOPE_RULES = Object.freeze([
  { id: 'V80_DECORATIVE_FILLER_FIELD', re: new RegExp('\\b(' + FILLER_FIELDS.join('|') + ')\\b') },
  { id: 'V80_MATH_RANDOM_IN_SOLVER', re: new RegExp(J('Math\\.', 'random\\s*\\(')) },
  { id: 'V80_DATE_IN_SOLVER', re: new RegExp(J('\\bDate\\.', 'now\\s*\\(|\\bnew\\s+', 'Date\\b')) },
  { id: 'V80_DOMAIN_VERIFIED_LITERAL_TRUE', re: new RegExp(J('domainVer', 'ified\\s*:\\s*true\\b')) }
]);
const LITERAL_OK_KEYS = new Set(['ok', 'errorCode', 'domainVerified', '__invalid']);

export function isSolverScope(label = '') {
  const s = String(label);
  return /\/solvers_495\/[^/]+\.mjs$/.test(s) || /genuine_495_sku_registry_and_zero_fake_solvers_v79\.mjs$/.test(s);
}

// Finds `key: <literal>` entries at the top level of every `return { ... }` from solve() onward in a solver module.
export function findHardcodedLiteralOutputs(code) {
  const hits = [];
  const re = /return\s*\{/g;
  let m;
  while ((m = re.exec(code)) !== null) {
    let i = m.index + m[0].length, depth = 1, segStart = i, inStr = null;
    const segs = [];
    for (; i < code.length && depth > 0; i++) {
      const ch = code[i];
      if (inStr) { if (ch === '\\') { i++; continue; } if (ch === inStr) inStr = null; continue; }
      if (ch === "'" || ch === '"' || ch === '`') { inStr = ch; continue; }
      if (ch === '{' || ch === '[' || ch === '(') depth++;
      else if (ch === '}' || ch === ']' || ch === ')') { depth--; if (depth === 0) { segs.push(code.slice(segStart, i)); break; } }
      else if (ch === ',' && depth === 1) { segs.push(code.slice(segStart, i)); segStart = i + 1; }
    }
    for (const s of segs) {
      const mm = s.trim().match(/^([A-Za-z_$][\w$]*)\s*:\s*(-?\d[\d_.e+-]*|true|false|null|'[^']*'|"[^"]*"|`[^`$]*`)\s*$/);
      if (mm && !LITERAL_OK_KEYS.has(mm[1])) hits.push({ key: mm[1], literal: mm[2], offset: m.index });
    }
  }
  return hits;
}

export function scanSourceText(sourceText, label = '<inline>') {
  const txt = String(sourceText || '');
  const lines = txt.split(/\r?\n/);
  const solver = isSolverScope(label);
  const rules = solver ? [...BANNED_FAKE_RECEIPT_RULES, ...SOLVER_SCOPE_RULES] : BANNED_FAKE_RECEIPT_RULES;
  const hits = [];
  for (let i = 0; i < lines.length; i++) {
    for (const rule of rules) {
      if (rule.re.test(lines[i])) hits.push({ file: label, line: i + 1, rule: rule.id, snippet: lines[i].trim().slice(0, 140) });
    }
  }
  if (solver && /\/solvers_495\//.test(label)) {
    const solveIdx = txt.indexOf('export function solve(');
    if (solveIdx >= 0) {
      for (const h of findHardcodedLiteralOutputs(txt.slice(solveIdx))) {
        const line = txt.slice(0, solveIdx + h.offset).split(/\r?\n/).length;
        hits.push({ file: label, line, rule: 'V80_HARDCODED_LITERAL_OUTPUT', snippet: `${h.key}: ${h.literal}` });
      }
    } else {
      hits.push({ file: label, line: 1, rule: 'V80_SOLVER_MISSING_SOLVE_EXPORT', snippet: '' });
    }
  }
  return { hits, linesChecked: lines.length, solverScope: solver };
}

export function assertZeroFakeReceiptsInSource(sourceText, label = '<inline>') {
  const { hits, linesChecked } = scanSourceText(sourceText, label);
  if (hits.length) throw new Error(`FAKE_RECEIPT_DETECTED:${JSON.stringify(hits)}`);
  return { clean: true, file: label, linesChecked };
}

const EXCLUDED_DIRS = new Set(['node_modules', '.git', 'backups', 'secrets', 'security', 'models', '.cache']);
const SCAN_EXT = /\.(mjs|cjs|js)$/;

function collectSourceFiles(rootDir, out, seenReal) {
  let real;
  try { real = fs.realpathSync(rootDir); } catch { return out; }
  if (seenReal.has(real)) return out;
  seenReal.add(real);
  let entries;
  try { entries = fs.readdirSync(real, { withFileTypes: true }); } catch { return out; }
  for (const ent of entries) {
    if (ent.name.startsWith('backup_') || EXCLUDED_DIRS.has(ent.name)) continue;
    const full = path.join(real, ent.name);
    let st;
    try { st = fs.statSync(full); } catch { continue; } // statSync follows symlinks
    if (st.isDirectory()) collectSourceFiles(full, out, seenReal);
    else if (st.isFile() && SCAN_EXT.test(ent.name) && st.size < 8 * 1024 * 1024) {
      let rf; try { rf = fs.realpathSync(full); } catch { continue; }
      if (!seenReal.has('F:' + rf)) { seenReal.add('F:' + rf); out.push(rf); }
    }
  }
  return out;
}

export function scanAllMjsForFakeReceipts(roots = ['/root/provadia-forge', '/opt/provadia']) {
  const files = [];
  const seen = new Set();
  for (const r of roots) collectSourceFiles(r, files, seen);
  const violations = [];
  let solverFiles = 0;
  for (const fp of files) {
    const res = scanSourceText(fs.readFileSync(fp, 'utf8'), fp);
    if (res.solverScope) solverFiles++;
    violations.push(...res.hits);
  }
  const byRule = {};
  for (const v of violations) byRule[v.rule] = (byRule[v.rule] || 0) + 1;
  return {
    roots,
    symlinksFollowed: true,
    excludedDirNames: [...EXCLUDED_DIRS, 'backup_*'],
    extensions: ['.mjs', '.cjs', '.js'],
    rulesGlobal: BANNED_FAKE_RECEIPT_RULES.map((r) => r.id),
    rulesSolverScope: [...SOLVER_SCOPE_RULES.map((r) => r.id), 'V80_HARDCODED_LITERAL_OUTPUT'],
    filesScanned: files.length,
    solverScopeFilesScanned: solverFiles,
    violationsCount: violations.length,
    violationsByRule: byRule,
    violations: violations.slice(0, 500)
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = scanAllMjsForFakeReceipts();
  const outIdx = process.argv.indexOf('--json-out');
  if (outIdx > 0) fs.writeFileSync(process.argv[outIdx + 1], JSON.stringify(res, null, 2));
  console.log(JSON.stringify(process.argv.includes('--summary') ? { ...res, violations: res.violations.slice(0, 20) } : res, null, 2));
  if (res.violationsCount > 0) process.exit(1);
}
