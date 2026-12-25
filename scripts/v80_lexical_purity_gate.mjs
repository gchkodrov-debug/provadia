#!/usr/bin/env node
// PROVADIA v80 — Lexical Purity Gate (PG-019 / PG-029).
// Greps the repo for the maintained deny-list (scripts/v80_lexical_purity_denylist.json, ROT13-encoded):
// external creator names, YouTube creator handles and third-party franchise trademarks.
//
// Usage:
//   node scripts/v80_lexical_purity_gate.mjs                    # whole repo (tracked + untracked, not ignored)
//   node scripts/v80_lexical_purity_gate.mjs --scope a b ...    # only these files / dirs (exit 1 on any hit)
//   node scripts/v80_lexical_purity_gate.mjs --out report.json  # write a JSON report
//   --max-files-listed N                                        # cap listed files per term (default 400)
// Exit code: 0 = zero hits in the scanned set, 1 = hits found, 2 = usage / IO error.
// Values are reported as term ids + file:line, never with surrounding private data.
// Allowlist: deny-list JSON `allowlist[]` entries {id, pathRegex, termIds[], lineMustMatch?, justification}. A hit is
// allowlisted only if its file path matches pathRegex AND its term id is listed AND (if given) the full source line
// of the hit matches lineMustMatch. Allowlisted hits are reported separately (allowlistedHits) and never fail the gate.
// Use ONLY for third-party vendored code/licence/attribution text or protective blocklists — document why.
// A PROVADIA Production.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DENY = path.join(ROOT, 'scripts/v80_lexical_purity_denylist.json');
const SELF_EXEMPT = new Set(['scripts/v80_lexical_purity_denylist.json']);
const MAX_BYTES = 6 * 1024 * 1024;

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const outFile = opt('--out');
const maxListed = Number(opt('--max-files-listed') || 400);
let scope = null;
if (args.includes('--scope')) {
  scope = [];
  for (let i = args.indexOf('--scope') + 1; i < args.length && !args[i].startsWith('--'); i++) scope.push(args[i]);
}

const rot13 = (s) => s.replace(/[A-Za-z]/g, (c) => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + 13) % 26) + b); });
let deny;
try { deny = JSON.parse(fs.readFileSync(DENY, 'utf8')); } catch (e) { console.error('cannot read deny-list:', e.message); process.exit(2); }
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const terms = [];
for (const [cat, list] of Object.entries(deny.categories)) {
  for (const enc of list) {
    const plain = rot13(enc);
    const isPattern = cat === 'youtubeHandlePatterns';
    const src = isPattern ? plain : `(?<![A-Za-z0-9])${esc(plain).replace(/\s+/g, '[\\s_-]+')}(?![A-Za-z0-9])`;
    terms.push({ id: `${cat}:${enc}`, category: cat, re: new RegExp(src, 'giu') });
  }
}
const allow = (deny.allowlist || []).map((a) => ({ ...a, pathRe: new RegExp(a.pathRegex), lineRe: a.lineMustMatch ? new RegExp(a.lineMustMatch) : null }));
const lineAt = (text, idx) => { const s = text.lastIndexOf('\n', idx - 1) + 1; let e = text.indexOf('\n', idx); if (e < 0) e = text.length; return text.slice(s, e); };
const allowedBy = (f, termId, text, idx) => allow.find((a) => a.pathRe.test(f) && a.termIds.includes(termId) && (!a.lineRe || a.lineRe.test(lineAt(text, idx))));
const allowStats = {};

function listFiles() {
  const out = execFileSync('git', ['-C', ROOT, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], { maxBuffer: 1 << 28 }).toString('utf8').split('\0').filter(Boolean);
  let files = out;
  if (scope) {
    const want = scope.map((s) => path.relative(ROOT, path.resolve(ROOT, s)).replace(/\\/g, '/'));
    files = out.filter((f) => want.some((w) => f === w || f.startsWith(w.replace(/\/$/, '') + '/')));
    for (const w of want) { const abs = path.join(ROOT, w); if (fs.existsSync(abs) && fs.statSync(abs).isFile() && !files.includes(w)) files.push(w); }
  }
  return [...new Set(files)].filter((f) => !SELF_EXEMPT.has(f));
}

function isBinary(buf) { const n = Math.min(buf.length, 8000); for (let i = 0; i < n; i++) if (buf[i] === 0) return true; return false; }

const files = listFiles();
const hitsByTerm = {}; const hitsByFile = {}; let scanned = 0, skippedBinary = 0, skippedLarge = 0, totalHits = 0;
for (const f of files) {
  const abs = path.join(ROOT, f);
  let st; try { st = fs.lstatSync(abs); } catch { continue; }
  if (!st.isFile()) continue;
  if (st.size > MAX_BYTES) { skippedLarge++; continue; }
  const buf = fs.readFileSync(abs);
  if (isBinary(buf)) { skippedBinary++; continue; }
  scanned++;
  const text = buf.toString('utf8');
  for (const t of terms) {
    t.re.lastIndex = 0; let m; let count = 0; const lines = [];
    while ((m = t.re.exec(text))) {
      const a = allow.length ? allowedBy(f, t.id, text, m.index) : null;
      if (a) { const s = (allowStats[a.id] = allowStats[a.id] || { hits: 0, files: {} }); s.hits++; s.files[f] = (s.files[f] || 0) + 1; continue; }
      count++; if (lines.length < 5) lines.push(text.slice(0, m.index).split('\n').length); if (count > 10000) break;
    }
    if (count) {
      totalHits += count;
      const ht = (hitsByTerm[t.id] = hitsByTerm[t.id] || { category: t.category, hits: 0, files: [] });
      ht.hits += count; if (ht.files.length < maxListed) ht.files.push(`${f}:${lines.join(',')}`);
      hitsByFile[f] = (hitsByFile[f] || 0) + count;
    }
  }
}

const report = {
  schema: 'provadia.v80.lexical_purity_gate.v1', gates: deny.gates, generatedAtUtc: new Date().toISOString(),
  mode: scope ? 'scope' : 'whole-repo', scope, denyListTerms: terms.length,
  filesConsidered: files.length, filesScanned: scanned, skippedBinary, skippedLargerThanBytes: { bytes: MAX_BYTES, count: skippedLarge },
  totalHits, filesWithHits: Object.keys(hitsByFile).length,
  allowlistEntries: allow.length, allowlistedHits: Object.values(allowStats).reduce((n, s) => n + s.hits, 0), allowlisted: allowStats,
  pass: totalHits === 0,
  hitsByTerm: Object.fromEntries(Object.entries(hitsByTerm).map(([k, v]) => [k, v])),
  topFiles: Object.entries(hitsByFile).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([file, hits]) => ({ file, hits }))
};
if (outFile) { fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true }); fs.writeFileSync(outFile, JSON.stringify(report, null, 2)); }
console.log(JSON.stringify({ mode: report.mode, filesScanned: scanned, denyListTerms: terms.length, totalHits, filesWithHits: report.filesWithHits, allowlistedHits: report.allowlistedHits, pass: report.pass }, null, 0));
process.exit(report.pass ? 0 : 1);
