// PROVADIA v80.0 — 6 restored legacy skill executors (deterministic, zero prose-only):
//   /polyglot           multi-language interface & type-mapping analyzer (JS/TS, Python, Rust, Solidity)
//   /simplify           real acorn AST cyclomatic complexity + dead-branch / unreachable-code detection
//   @Canvas240          240-frame 30fps scrollytelling frame-manifest continuity audit (real frame dirs)
//   @ChroniclesDirector shot list + J-cut/L-cut frame math + clip-ID matcher vs /opt/provadia/vault_mp4s/by_vid
//   @Contract777111     read-only Chain 777111 22-contract ABI selector table (keccak-256), calldata decoder,
//                       Two-Regime rail compliance (signAllowed:false — FVR-19)
//   @WebXRv66           WebXR session descriptor validation, comfort/locomotion checks, stereo projection verify
// Every number is computed from the supplied input or from real local files at call time.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import * as acorn from 'acorn';
import { keccak_256 } from '@noble/hashes/sha3.js';

import { SEALED_22_CONTRACTS, CANONICAL_CHAIN_777111 } from '/root/provadia-forge/js/chain_777111_strict_reader_v38.mjs';
import { evaluateSovereignEconomySettlement } from '/root/provadia-forge/v72_organism/rpg/unified_172world_rpg_engine.mjs';

const require = createRequire(import.meta.url);
const ACORN_VERSION = (() => { try { return require('acorn/package.json').version; } catch { return acorn.version || null; } })();

const REPO_ROOT = '/root/provadia-forge';
const WEB_ROOT = '/var/www/provadiacoin';
export const VAULT_BY_VID_DIR = '/opt/provadia/vault_mp4s/by_vid';
export const VAULT_PROVENANCE_MAP = path.join(REPO_ROOT, 'server/opt_provadia/v78/VAULT_495_DRIVE_PROVENANCE_MAP.json');
export const CHAIN_777111_ARTIFACTS_DIR = '/opt/provadia/chain777111/blockchain/artifacts';
export const SURFER_V55_MANIFEST = path.join(REPO_ROOT, 'config/surfer240_manifest_v55.json');
export const SURFER_V55_MEDIA_DIR = '/opt/provadia/media/surfer240_v55';
export const SURFER_247_MANIFEST = path.join(REPO_ROOT, 'v72_organism/surfer_packs_247/manifest_247_skins.json');

const sha256Hex = (v) => crypto.createHash('sha256').update(typeof v === 'string' || Buffer.isBuffer(v) ? v : JSON.stringify(v)).digest('hex');
const round = (n, d = 6) => (Number.isFinite(n) ? Number(n.toFixed(d)) : n);

function readJsonSafe(fp) {
  try { return JSON.parse(fs.readFileSync(fp, 'utf8')); } catch { return null; }
}

function stripTrigger(promptText, trigger) {
  const esc = trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return String(promptText || '').replace(new RegExp(esc, 'ig'), ' ').trim();
}

function extractFencedBlocks(text) {
  const out = [];
  const re = /```([a-zA-Z0-9_+-]*)\s*\n?([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(String(text || '')))) out.push({ lang: (m[1] || '').toLowerCase(), code: m[2] });
  return out;
}

function safeRepoFile(rel, exts) {
  if (!rel) return null;
  const s = String(rel).trim();
  const cands = path.isAbsolute(s) ? [s] : [path.resolve(REPO_ROOT, s.replace(/^\/+/, '')), path.resolve(WEB_ROOT, s.replace(/^\/+/, ''))];
  for (const c of cands) {
    const real = (() => { try { return fs.realpathSync(c); } catch { return null; } })();
    if (!real) continue;
    if (!(real.startsWith(REPO_ROOT + '/') || real.startsWith(WEB_ROOT + '/'))) continue;
    if (/\/(\.git|node_modules)\//.test(real) || /secrets|\.env|token|\.key$/i.test(real)) continue;
    if (exts && !exts.some((e) => real.toLowerCase().endsWith(e))) continue;
    try { if (fs.statSync(real).isFile()) return real; } catch {}
  }
  return null;
}

// ============================================================================
// 1. /polyglot — multi-language interface & type-mapping analyzer
// ============================================================================
const LANG_ALIASES = { ts: 'ts', typescript: 'ts', tsx: 'ts', js: 'js', javascript: 'js', mjs: 'js', jsx: 'js', py: 'python', python: 'python', rs: 'rust', rust: 'rust', sol: 'solidity', solidity: 'solidity' };

function splitTopLevel(s, sep = ',') {
  const parts = [];
  let depth = 0;
  let cur = '';
  for (const ch of String(s)) {
    if ('<([{'.includes(ch)) depth++;
    else if ('>)]}'.includes(ch)) depth = Math.max(0, depth - 1);
    if (ch === sep && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  return parts.map((p) => p.trim()).filter(Boolean);
}

function findBalanced(text, openIdx, open = '(', close = ')') {
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text[i] === open) depth++;
    else if (text[i] === close) { depth--; if (depth === 0) return i; }
  }
  return -1;
}

function genericArgs(t) {
  const lt = t.indexOf('<');
  const gt = t.lastIndexOf('>');
  if (lt < 0 || gt < lt) return [];
  return splitTopLevel(t.slice(lt + 1, gt));
}

export function canonicalizePolyglotType(lang, rawIn) {
  let raw = String(rawIn || '').trim().replace(/\s+/g, ' ');
  const T = (o) => ({ raw: String(rawIn || '').trim() || null, ...o });
  if (!raw) return T({ kind: lang === 'rust' ? 'void' : 'unknown' });
  if (lang === 'ts' || lang === 'js') {
    let asyncWrap = false;
    const pm = raw.match(/^Promise<([\s\S]+)>$/);
    if (pm) { raw = pm[1].trim(); asyncWrap = true; }
    const union = splitTopLevel(raw, '|');
    if (union.length > 1) {
      const nonNull = union.filter((u) => !/^(null|undefined)$/.test(u));
      const inner = canonicalizePolyglotType(lang, nonNull.join(' | '));
      return { ...inner, raw: String(rawIn).trim(), optional: nonNull.length < union.length || inner.optional, async: asyncWrap || inner.async };
    }
    let r;
    if (/\[\]$/.test(raw)) r = { kind: 'array', elem: canonicalizePolyglotType(lang, raw.slice(0, -2)) };
    else if (/^(Readonly)?Array<.+>$/.test(raw)) r = { kind: 'array', elem: canonicalizePolyglotType(lang, genericArgs(raw)[0]) };
    else if (/^(Record|Map)<.+>$/.test(raw)) r = { kind: 'map' };
    else if (/^\[.*\]$/.test(raw)) r = { kind: 'tuple', elems: splitTopLevel(raw.slice(1, -1)).map((e) => canonicalizePolyglotType(lang, e)) };
    else if (raw === 'number') r = { kind: 'float', bits: 64, safeIntegerBits: 53 };
    else if (raw === 'bigint') r = { kind: 'int', bits: null, signed: true };
    else if (raw === 'string') r = { kind: 'string' };
    else if (raw === 'boolean') r = { kind: 'bool' };
    else if (/^(Uint8Array|ArrayBuffer|Buffer)$/.test(raw)) r = { kind: 'bytes' };
    else if (/^(void|undefined|never)$/.test(raw)) r = { kind: 'void' };
    else if (/^(any|unknown|object)$/.test(raw)) r = { kind: 'unknown' };
    else if (/^`0x\$\{string\}`$|^(Address|Hex20|EvmAddress)$/.test(raw)) r = { kind: 'address' };
    else r = { kind: 'unknown', named: raw };
    return T({ ...r, async: asyncWrap });
  }
  if (lang === 'python') {
    const union = splitTopLevel(raw, '|');
    if (union.length > 1) {
      const nonNull = union.filter((u) => u !== 'None');
      return { ...canonicalizePolyglotType(lang, nonNull.join(' | ')), raw: String(rawIn).trim(), optional: nonNull.length < union.length };
    }
    const om = raw.match(/^(?:typing\.)?Optional\[(.+)\]$/);
    if (om) return { ...canonicalizePolyglotType(lang, om[1]), raw: String(rawIn).trim(), optional: true };
    let r;
    if (/^(?:typing\.)?(list|List|Sequence|Iterable|tuple\[.+, \.\.\.\])\[(.+)\]$/.test(raw)) {
      const inner = raw.slice(raw.indexOf('[') + 1, raw.lastIndexOf(']'));
      r = { kind: 'array', elem: canonicalizePolyglotType(lang, splitTopLevel(inner)[0]) };
    } else if (/^(?:typing\.)?(tuple|Tuple)\[(.+)\]$/.test(raw)) r = { kind: 'tuple', elems: splitTopLevel(raw.slice(raw.indexOf('[') + 1, -1)).map((e) => canonicalizePolyglotType(lang, e)) };
    else if (/^(?:typing\.)?(dict|Dict|Mapping)(\[.+\])?$/.test(raw)) r = { kind: 'map' };
    else if (raw === 'int') r = { kind: 'int', bits: null, signed: true };
    else if (raw === 'float') r = { kind: 'float', bits: 64 };
    else if (raw === 'Decimal' || raw === 'decimal.Decimal') r = { kind: 'decimal' };
    else if (raw === 'str') r = { kind: 'string' };
    else if (raw === 'bool') r = { kind: 'bool' };
    else if (/^(bytes|bytearray|memoryview)$/.test(raw)) r = { kind: 'bytes' };
    else if (raw === 'None') r = { kind: 'void' };
    else if (/^(Any|typing\.Any|object)$/.test(raw)) r = { kind: 'unknown' };
    else if (/^(ChecksumAddress|Address|HexAddress)$/.test(raw)) r = { kind: 'address' };
    else r = { kind: 'unknown', named: raw };
    return T(r);
  }
  if (lang === 'rust') {
    raw = raw.replace(/^&(?:'[a-z_]+\s+)?(?:mut\s+)?/, '');
    let r;
    let m;
    if ((m = raw.match(/^Option<(.+)>$/))) return { ...canonicalizePolyglotType(lang, m[1]), raw: String(rawIn).trim(), optional: true };
    if (/^Result<.+>$/.test(raw)) return { ...canonicalizePolyglotType(lang, genericArgs(raw)[0]), raw: String(rawIn).trim(), fallible: true };
    if ((m = raw.match(/^([ui])(8|16|32|64|128|size)$/))) r = { kind: 'int', bits: m[2] === 'size' ? 64 : Number(m[2]), signed: m[1] === 'i' };
    else if (raw === 'U256' || raw === 'primitive_types::U256') r = { kind: 'int', bits: 256, signed: false };
    else if (raw === 'I256') r = { kind: 'int', bits: 256, signed: true };
    else if (/^f(32|64)$/.test(raw)) r = { kind: 'float', bits: Number(raw.slice(1)) };
    else if (raw === 'bool') r = { kind: 'bool' };
    else if (/^(String|str|Cow<.*str>)$/.test(raw)) r = { kind: 'string' };
    else if (/^\[u8;\s*20\]$|^(H160|Address)$/.test(raw)) r = { kind: 'address' };
    else if (/^\[u8;\s*(\d+)\]$/.test(raw)) r = { kind: 'bytes', fixedLength: Number(raw.match(/(\d+)\]$/)[1]) };
    else if (/^(Vec<u8>|\[u8\]|Bytes)$/.test(raw)) r = { kind: 'bytes' };
    else if ((m = raw.match(/^Vec<(.+)>$/)) || (m = raw.match(/^\[(.+)\]$/))) r = { kind: 'array', elem: canonicalizePolyglotType(lang, m[1]) };
    else if (/^(HashMap|BTreeMap)<.+>$/.test(raw)) r = { kind: 'map' };
    else if (raw === '()') r = { kind: 'void' };
    else if (/^\(.+\)$/.test(raw)) r = { kind: 'tuple', elems: splitTopLevel(raw.slice(1, -1)).map((e) => canonicalizePolyglotType(lang, e)) };
    else r = { kind: 'unknown', named: raw };
    return T(r);
  }
  if (lang === 'solidity') {
    raw = raw.replace(/\s+(memory|calldata|storage|payable)$/g, '').trim();
    let m;
    if ((m = raw.match(/^(.+)\[(\d*)\]$/))) return T({ kind: 'array', elem: canonicalizePolyglotType(lang, m[1]), fixedLength: m[2] ? Number(m[2]) : null });
    let r;
    if ((m = raw.match(/^(u?)int(\d*)$/))) r = { kind: 'int', bits: m[2] ? Number(m[2]) : 256, signed: m[1] !== 'u' };
    else if (/^address( payable)?$/.test(raw)) r = { kind: 'address' };
    else if (raw === 'bool') r = { kind: 'bool' };
    else if (raw === 'string') r = { kind: 'string' };
    else if (raw === 'bytes') r = { kind: 'bytes' };
    else if ((m = raw.match(/^bytes(\d+)$/))) r = { kind: 'bytes', fixedLength: Number(m[1]) };
    else if (/^mapping\s*\(/.test(raw)) r = { kind: 'map' };
    else r = { kind: 'unknown', named: raw };
    return T(r);
  }
  return T({ kind: 'unknown' });
}

const SOL_TYPE_RE = /^(u?int\d*|address|bool|string|bytes\d*)(\[\d*\])*(\s+(payable|memory|calldata|storage))*(\s+\w+)?$/;

function parsePolyParams(lang, paramStr) {
  const out = [];
  for (const p of splitTopLevel(paramStr)) {
    if (lang === 'python') {
      const clean = p.replace(/=.*$/, '').trim();
      if (/^(self|cls|\*|\/)$/.test(clean) || clean.startsWith('**') || clean.startsWith('*')) continue;
      const [name, ...rest] = clean.split(':');
      out.push({ name: name.trim(), rawType: rest.join(':').trim() || null });
    } else if (lang === 'rust') {
      const clean = p.replace(/^mut\s+/, '').trim();
      if (/^&?('?\w+\s+)?(mut\s+)?self$/.test(clean)) continue;
      const idx = clean.indexOf(':');
      out.push({ name: idx >= 0 ? clean.slice(0, idx).trim() : clean, rawType: idx >= 0 ? clean.slice(idx + 1).trim() : null });
    } else if (lang === 'solidity') {
      const toks = p.trim().split(/\s+/);
      const locIdx = toks.findIndex((t) => /^(memory|calldata|storage)$/.test(t));
      if (locIdx >= 0) toks.splice(locIdx, 1);
      const typeTok = toks[0] === 'address' && toks[1] === 'payable' ? 'address payable' : toks[0];
      const nameTok = toks.length > (typeTok === 'address payable' ? 2 : 1) ? toks[toks.length - 1] : null;
      out.push({ name: nameTok, rawType: typeTok });
    } else {
      const clean = p.replace(/=.*$/, '').trim();
      const optionalMark = /^\w+\?\s*:/.test(clean);
      const idx = clean.indexOf(':');
      const name = (idx >= 0 ? clean.slice(0, idx) : clean).replace(/\?$/, '').replace(/^\.\.\./, '').trim();
      const rawType = idx >= 0 ? clean.slice(idx + 1).trim() : null;
      out.push({ name, rawType: rawType ? (optionalMark ? `${rawType} | undefined` : rawType) : null, jsDefaulted: /=/.test(p) });
    }
  }
  return out;
}

export function extractPolyglotSignatures(text) {
  const src = String(text || '');
  const sigs = [];
  // Language hints: fenced blocks (```rust) or line prefixes (rs:, py:, sol:, ts:, js:)
  const segments = [];
  const fenced = extractFencedBlocks(src);
  if (fenced.length) for (const b of fenced) segments.push({ hint: LANG_ALIASES[b.lang] || null, code: b.code });
  const rest = fenced.length ? src.replace(/```[\s\S]*?```/g, '\n') : src;
  for (const line of rest.split(/\r?\n|(?=\b(?:ts|js|py|rs|sol|python|rust|solidity|typescript):\s)/)) {
    const m = line.match(/^\s*(ts|js|py|rs|sol|python|rust|solidity|typescript)\s*:\s*([\s\S]*)$/i);
    if (m) segments.push({ hint: LANG_ALIASES[m[1].toLowerCase()] || null, code: m[2] });
    else if (line.trim()) segments.push({ hint: null, code: line });
  }
  for (const seg of segments) {
    const code = seg.code;
    const kw = /\b(def|fn|function)\s+([A-Za-z_$][\w$]*)\s*(<[^>()]*>)?\s*\(/g;
    let m;
    let matchedAny = false;
    while ((m = kw.exec(code))) {
      const openIdx = m.index + m[0].length - 1;
      const closeIdx = findBalanced(code, openIdx);
      if (closeIdx < 0) continue;
      matchedAny = true;
      const params = code.slice(openIdx + 1, closeIdx);
      const tail = code.slice(closeIdx + 1).split(/[{\n]|\b(?:def|fn|function)\s/)[0];
      let lang;
      if (m[1] === 'def') lang = 'python';
      else if (m[1] === 'fn') lang = 'rust';
      else {
        const paramToks = splitTopLevel(params);
        const solLike = /\b(external|public|internal|private|view|pure|payable|returns)\b/.test(tail) ||
          (paramToks.length > 0 && paramToks.every((p) => SOL_TYPE_RE.test(p.trim())));
        if (seg.hint === 'solidity' || (solLike && seg.hint !== 'ts' && seg.hint !== 'js')) lang = 'solidity';
        else if (seg.hint === 'ts' || /:/.test(params) || /^\s*:/.test(tail)) lang = 'ts';
        else lang = 'js';
      }
      let returnsRaw = null;
      if (lang === 'python') returnsRaw = (tail.match(/->\s*([^:]+?)\s*:?\s*$/) || [])[1] || null;
      else if (lang === 'rust') returnsRaw = (tail.match(/->\s*([^{;]+?)(?:\s+where\b|\s*[{;]|\s*$)/) || [])[1] || '()';
      else if (lang === 'solidity') {
        const rIdx = tail.search(/\breturns\s*\(/);
        if (rIdx >= 0) {
          const o = tail.indexOf('(', rIdx);
          const c = findBalanced(tail, o);
          const rets = parsePolyParams('solidity', tail.slice(o + 1, c));
          returnsRaw = rets.length === 1 ? rets[0].rawType : `(${rets.map((r) => r.rawType).join(',')})`;
        } else returnsRaw = '';
      } else returnsRaw = (tail.match(/^\s*:\s*([^{;=]+?)\s*(?:[{;]|=>|$)/) || [])[1] || null;
      const parsedParams = parsePolyParams(lang, params).map((p) => ({ ...p, canonical: canonicalizePolyglotType(lang, p.rawType) }));
      let returns;
      if (lang === 'solidity' && returnsRaw && returnsRaw.startsWith('(')) returns = { raw: returnsRaw, kind: 'tuple', elems: splitTopLevel(returnsRaw.slice(1, -1)).map((e) => canonicalizePolyglotType('solidity', e)) };
      else if (lang === 'solidity' && !returnsRaw) returns = { raw: null, kind: 'void' };
      else returns = canonicalizePolyglotType(lang, returnsRaw);
      if (lang === 'solidity') {
        const mut = (tail.match(/\b(view|pure|payable)\b/) || [])[1] || 'nonpayable';
        sigs.push({ lang, name: m[2], params: parsedParams, returns, stateMutability: mut, abiSignature: `${m[2]}(${parsedParams.map((p) => String(p.rawType).replace(/ payable$/, '')).join(',')})` });
      } else sigs.push({ lang, name: m[2], params: parsedParams, returns, async: /\basync\s+(?:function|fn|def)\b/.test(code.slice(Math.max(0, m.index - 6), m.index + 2)) || Boolean(returns.async) });
    }
    // TS interface method signatures:  name(a: T): R;
    if (!matchedAny && (seg.hint === 'ts')) {
      const mm = code.match(/^\s*([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*:\s*([^;{]+);?\s*$/);
      if (mm) {
        const parsedParams = parsePolyParams('ts', mm[2]).map((p) => ({ ...p, canonical: canonicalizePolyglotType('ts', p.rawType) }));
        const returns = canonicalizePolyglotType('ts', mm[3]);
        sigs.push({ lang: 'ts', name: mm[1], params: parsedParams, returns, async: Boolean(returns.async) });
      }
    }
  }
  return sigs;
}

function describeType(t) {
  if (!t) return 'none';
  let s = t.kind;
  if (t.kind === 'int') s = `${t.signed ? 'int' : 'uint'}${t.bits == null ? '<arbitrary>' : t.bits}`;
  if (t.kind === 'float') s = `float${t.bits || 64}`;
  if (t.kind === 'bytes' && t.fixedLength) s = `bytes${t.fixedLength}`;
  if (t.kind === 'array') s = `array<${describeType(t.elem)}>`;
  if (t.kind === 'tuple') s = `tuple(${(t.elems || []).map(describeType).join(',')})`;
  if (t.optional) s += '?';
  return s;
}

export function comparePolyglotTypes(a, b, where) {
  const issues = [];
  const push = (severity, code, detail) => issues.push({ severity, code, where, a: describeType(a), b: describeType(b), detail });
  if (!a || !b) { push('error', 'MISSING_TYPE', 'one side has no type'); return issues; }
  if (a.kind === 'unknown' || b.kind === 'unknown') { push('warning', 'UNTYPED_OR_UNMAPPED', `unmapped ${a.kind === 'unknown' ? (a.named || a.raw || 'untyped') : (b.named || b.raw || 'untyped')}`); return issues; }
  if (Boolean(a.optional) !== Boolean(b.optional)) push('warning', 'OPTIONALITY_MISMATCH', 'nullable on one side only');
  if (a.kind !== b.kind) {
    const pair = [a.kind, b.kind].sort().join('|');
    const intSide = a.kind === 'int' ? a : b;
    if (pair === 'float|int') {
      if (intSide.bits == null || intSide.bits > 53) push('error', 'PRECISION_LOSS', `${describeType(intSide)} cannot round-trip through IEEE-754 float64 (53-bit mantissa); max exact ${2 ** 53 - 1}`);
      else push('warning', 'INT_AS_FLOAT', 'integer carried in float64 (exact up to 2^53)');
    } else if (pair === 'address|string') push('warning', 'ADDRESS_AS_STRING', 'string must be validated as 0x + 40 hex (EIP-55 checksum)');
    else if (pair === 'address|bytes') {
      const bs = a.kind === 'bytes' ? a : b;
      if (bs.fixedLength && bs.fixedLength !== 20) push('error', 'ADDRESS_LENGTH_MISMATCH', `bytes${bs.fixedLength} vs 20-byte address`);
      else push('warning', 'ADDRESS_AS_BYTES', 'raw bytes used for 20-byte address');
    } else if (pair === 'bytes|string') push('warning', 'ENCODING_REQUIRED', 'string<->bytes requires explicit UTF-8/hex encoding');
    else if (pair === 'decimal|int' || pair === 'decimal|float') push('warning', 'DECIMAL_SCALING', 'decimal vs fixed-point integer needs explicit scale');
    else push('error', 'KIND_MISMATCH', `${a.kind} vs ${b.kind}`);
    return issues;
  }
  if (a.kind === 'int') {
    if (a.signed !== b.signed) push('error', 'SIGNEDNESS_MISMATCH', 'signed vs unsigned');
    if (a.bits == null && b.bits == null) return issues;
    if (a.bits == null || b.bits == null) push('warning', 'RANGE_CHECK_REQUIRED', `arbitrary-precision int vs fixed ${a.bits ?? b.bits}-bit: bounds check required`);
    else if (a.bits !== b.bits) push('error', 'WIDTH_TRUNCATION', `${a.bits}-bit vs ${b.bits}-bit (narrower side max ${(2n ** BigInt(Math.min(a.bits, b.bits) - (a.signed ? 1 : 0)) - 1n).toString()})`);
  } else if (a.kind === 'float' && (a.bits || 64) !== (b.bits || 64)) push('warning', 'FLOAT_WIDTH_MISMATCH', `${a.bits} vs ${b.bits}`);
  else if (a.kind === 'bytes' && (a.fixedLength || null) !== (b.fixedLength || null)) push('warning', 'BYTES_LENGTH_MISMATCH', `${a.fixedLength || 'dynamic'} vs ${b.fixedLength || 'dynamic'}`);
  else if (a.kind === 'array') issues.push(...comparePolyglotTypes(a.elem, b.elem, `${where}[]`));
  else if (a.kind === 'tuple') {
    const la = (a.elems || []).length;
    const lb = (b.elems || []).length;
    if (la !== lb) push('error', 'TUPLE_ARITY_MISMATCH', `${la} vs ${lb}`);
    for (let i = 0; i < Math.min(la, lb); i++) issues.push(...comparePolyglotTypes(a.elems[i], b.elems[i], `${where}.${i}`));
  }
  return issues;
}

const POLYGLOT_REFERENCE_FIXTURE = [
  'ts: export async function balanceOf(owner: string): Promise<number>',
  'py: def balance_of(owner: str) -> int:',
  'rs: pub fn balance_of(owner: [u8; 20]) -> u128',
  'sol: function balanceOf(address owner) external view returns (uint256)',
  'ts: export async function transfer(to: string, amount: bigint): Promise<boolean>',
  'py: def transfer(to: str, amount: int, memo: Optional[str] = None) -> bool:',
  'rs: pub fn transfer(to: [u8; 20], amount: u64) -> Result<bool, TransferError>',
  'sol: function transfer(address to, uint256 amount) external returns (bool)',
].join('\n');

export function runRealPolyglotAnalyzer(promptText = '', opts = {}) {
  const payload = opts.payload || {};
  let source = '';
  let inputSource;
  if (Array.isArray(payload.sources) && payload.sources.length) {
    source = payload.sources.map((s) => '```' + (s.lang || '') + '\n' + String(s.code || '') + '\n```').join('\n');
    inputSource = 'PAYLOAD_SOURCES';
  } else if (typeof payload.code === 'string' && payload.code.trim()) {
    source = payload.code;
    inputSource = 'PAYLOAD_CODE';
  } else {
    const body = stripTrigger(promptText, '/polyglot');
    if (/\b(def|fn|function)\s+[A-Za-z_$][\w$]*\s*(<[^>]*>)?\s*\(/.test(body)) { source = body; inputSource = 'PROMPT_TEXT'; }
    else { source = POLYGLOT_REFERENCE_FIXTURE; inputSource = 'BUILTIN_REFERENCE_FIXTURE_NO_SIGNATURES_IN_PROMPT'; }
  }
  const signatures = extractPolyglotSignatures(source);
  const groupsMap = new Map();
  for (const s of signatures) {
    const key = s.name.replace(/_/g, '').toLowerCase();
    if (!groupsMap.has(key)) groupsMap.set(key, []);
    groupsMap.get(key).push(s);
  }
  const groups = [];
  let errors = 0;
  let warnings = 0;
  for (const [key, sigs] of groupsMap) {
    const ref = sigs.find((s) => s.lang === 'solidity') || sigs[0];
    const mismatches = [];
    for (const other of sigs) {
      if (other === ref) continue;
      const pairLabel = `${ref.lang}:${ref.name} <-> ${other.lang}:${other.name}`;
      if (ref.params.length !== other.params.length) {
        mismatches.push({ pair: pairLabel, severity: 'error', code: 'ARITY_MISMATCH', where: 'params', detail: `${ref.params.length} vs ${other.params.length}` });
      }
      const n = Math.min(ref.params.length, other.params.length);
      for (let i = 0; i < n; i++) {
        const where = `param[${i}] ${ref.params[i].name || '_'}/${other.params[i].name || '_'}`;
        for (const iss of comparePolyglotTypes(ref.params[i].canonical, other.params[i].canonical, where)) mismatches.push({ pair: pairLabel, ...iss });
        if (ref.params[i].name && other.params[i].name && ref.params[i].name.replace(/_/g, '').toLowerCase() !== other.params[i].name.replace(/_/g, '').toLowerCase()) {
          mismatches.push({ pair: pairLabel, severity: 'info', code: 'PARAM_NAME_DIFFERS', where, detail: `${ref.params[i].name} vs ${other.params[i].name}` });
        }
      }
      for (const iss of comparePolyglotTypes(ref.returns, other.returns, 'returns')) mismatches.push({ pair: pairLabel, ...iss });
      if (other.returns?.fallible) mismatches.push({ pair: pairLabel, severity: 'info', code: 'FALLIBLE_RETURN', where: 'returns', detail: `${other.lang} returns Result — map revert/exception semantics` });
    }
    const e = mismatches.filter((x) => x.severity === 'error').length;
    const w = mismatches.filter((x) => x.severity === 'warning').length;
    errors += e;
    warnings += w;
    groups.push({
      normalizedName: key,
      referenceLanguage: ref.lang,
      languages: sigs.map((s) => s.lang),
      arityByLanguage: Object.fromEntries(sigs.map((s) => [s.lang, s.params.length])),
      typeMapping: sigs.map((s) => ({ lang: s.lang, name: s.name, params: s.params.map((p) => `${p.name || '_'}: ${p.rawType || '?'} => ${describeType(p.canonical)}`), returns: `${s.returns?.raw ?? '∅'} => ${describeType(s.returns)}` })),
      errors: e,
      warnings: w,
      mismatches,
    });
  }
  const solSigs = signatures.filter((s) => s.lang === 'solidity').map((s) => ({ abiSignature: s.abiSignature, selector: '0x' + Buffer.from(keccak_256(new TextEncoder().encode(s.abiSignature))).toString('hex').slice(0, 8) }));
  return {
    trigger: '/polyglot',
    executor: 'runRealPolyglotAnalyzer',
    inputSource,
    inputSha256: sha256Hex(source),
    languagesDetected: [...new Set(signatures.map((s) => s.lang))],
    signaturesParsed: signatures.length,
    signatures: signatures.map((s) => ({ lang: s.lang, name: s.name, arity: s.params.length, params: s.params.map((p) => ({ name: p.name, rawType: p.rawType, canonical: describeType(p.canonical) })), returns: describeType(s.returns), ...(s.abiSignature ? { abiSignature: s.abiSignature, stateMutability: s.stateMutability } : {}) })),
    solidityAbiSelectors: solSigs,
    interfaceGroups: groups,
    crossLanguageGroups: groups.filter((g) => g.languages.length > 1).length,
    totals: { errors, warnings, info: groups.reduce((a, g) => a + g.mismatches.filter((m) => m.severity === 'info').length, 0) },
    verdict: signatures.length === 0 ? 'NO_SIGNATURES_PARSED' : (errors === 0 ? (warnings === 0 ? 'INTERFACES_CONSISTENT' : 'CONSISTENT_WITH_WARNINGS') : 'TYPE_MISMATCHES_FOUND'),
  };
}

// ============================================================================
// 2. /simplify — acorn AST cyclomatic complexity + dead branch detection
// ============================================================================
const SIMPLIFY_REFERENCE_FIXTURE = `export function priceQuote(cents, rail, opts = {}) {
  const DEBUG = false;
  if (DEBUG) { console.log('debug', cents); }
  if (rail === 'stripe' || rail === 'paypal') {
    return cents;
  } else if (rail === 'solana_coin' || rail === 'chain_777111') {
    return (cents * 90n) / 100n;
  } else if (rail === 'stripe') {
    return 0n;
  }
  for (const k of Object.keys(opts)) {
    if (k === 'discount' && opts[k] > 0) cents -= BigInt(opts[k]);
  }
  throw new Error('UNKNOWN_RAIL');
  return null;
}
function neverCalledHelper(x) { return x ?? 0; }
`;

function constEval(node) {
  if (!node) return { known: false };
  switch (node.type) {
    case 'Literal':
      if (node.regex) return { known: true, truthyOnly: true, truthy: true };
      return { known: true, value: node.value };
    case 'TemplateLiteral':
      if (node.expressions.length === 0) return { known: true, value: node.quasis.map((q) => q.value.cooked).join('') };
      return { known: false };
    case 'Identifier':
      if (CONST_BINDINGS && CONST_BINDINGS.has(node.name)) return CONST_BINDINGS.get(node.name);
      if (node.name === 'undefined') return { known: true, value: undefined };
      if (node.name === 'NaN') return { known: true, value: NaN };
      if (node.name === 'Infinity') return { known: true, value: Infinity };
      return { known: false };
    case 'ArrayExpression': case 'ObjectExpression': case 'FunctionExpression': case 'ArrowFunctionExpression': case 'ClassExpression':
      return { known: true, truthyOnly: true, truthy: true };
    case 'UnaryExpression': {
      if (node.operator === 'void') return { known: true, value: undefined };
      const a = constEval(node.argument);
      if (!a.known) return { known: false };
      if (node.operator === '!') return { known: true, value: a.truthyOnly ? !a.truthy : !a.value };
      if (a.truthyOnly) return node.operator === 'typeof' ? { known: true, value: node.argument.type.includes('Function') ? 'function' : 'object' } : { known: false };
      try {
        if (node.operator === '-') return { known: true, value: -a.value };
        if (node.operator === '+') return { known: true, value: +a.value };
        if (node.operator === '~') return { known: true, value: ~a.value };
        if (node.operator === 'typeof') return { known: true, value: typeof a.value };
      } catch { return { known: false }; }
      return { known: false };
    }
    case 'LogicalExpression': {
      const l = constEval(node.left);
      if (!l.known) return { known: false };
      const lt = l.truthyOnly ? l.truthy : Boolean(l.value);
      if (node.operator === '&&') return lt ? constEval(node.right) : l;
      if (node.operator === '||') return lt ? l : constEval(node.right);
      if (node.operator === '??') return (!l.truthyOnly && (l.value === null || l.value === undefined)) ? constEval(node.right) : l;
      return { known: false };
    }
    case 'BinaryExpression': {
      const l = constEval(node.left);
      const r = constEval(node.right);
      if (!l.known || !r.known || l.truthyOnly || r.truthyOnly) return { known: false };
      const a = l.value;
      const b = r.value;
      try {
        switch (node.operator) {
          case '===': return { known: true, value: a === b };
          case '!==': return { known: true, value: a !== b };
          case '==': return { known: true, value: a == b }; // eslint-disable-line eqeqeq
          case '!=': return { known: true, value: a != b }; // eslint-disable-line eqeqeq
          case '<': return { known: true, value: a < b };
          case '>': return { known: true, value: a > b };
          case '<=': return { known: true, value: a <= b };
          case '>=': return { known: true, value: a >= b };
          case '+': return { known: true, value: a + b };
          case '-': return { known: true, value: a - b };
          case '*': return { known: true, value: a * b };
          case '/': return { known: true, value: a / b };
          case '%': return { known: true, value: a % b };
          default: return { known: false };
        }
      } catch { return { known: false }; }
    }
    case 'SequenceExpression': return constEval(node.expressions[node.expressions.length - 1]);
    case 'ParenthesizedExpression': return constEval(node.expression);
    default: return { known: false };
  }
}
const truthOf = (c) => (c.truthyOnly ? c.truthy : Boolean(c.value));
let CONST_BINDINGS = null; // name -> constEval result, only for names bound exactly once (as `const`) in the file

function disjunctsOf(n) {
  if (n && n.type === 'LogicalExpression' && n.operator === '||') return [...disjunctsOf(n.left), ...disjunctsOf(n.right)];
  if (n && n.type === 'ParenthesizedExpression') return disjunctsOf(n.expression);
  return [n];
}

function collectConstBindings(ast) {
  const bindingCounts = new Map();
  const constInits = new Map();
  const bump = (name) => bindingCounts.set(name, (bindingCounts.get(name) || 0) + 1);
  const patNames = (p) => {
    if (!p) return;
    if (p.type === 'Identifier') bump(p.name);
    else if (p.type === 'AssignmentPattern') patNames(p.left);
    else if (p.type === 'RestElement') patNames(p.argument);
    else if (p.type === 'ArrayPattern') p.elements.forEach(patNames);
    else if (p.type === 'ObjectPattern') p.properties.forEach((pr) => patNames(pr.type === 'RestElement' ? pr.argument : pr.value));
  };
  const walk = (node, parentDecl) => {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'VariableDeclarator') {
      patNames(node.id);
      if (parentDecl?.kind === 'const' && node.id.type === 'Identifier') constInits.set(node.id.name, node.init);
    }
    if (FUNCTION_TYPES.has(node.type)) { if (node.id) bump(node.id.name); node.params.forEach(patNames); }
    if (node.type === 'ClassDeclaration' && node.id) bump(node.id.name);
    if (node.type === 'CatchClause' && node.param) patNames(node.param);
    if (node.type === 'ImportSpecifier' || node.type === 'ImportDefaultSpecifier' || node.type === 'ImportNamespaceSpecifier') bump(node.local.name);
    for (const key of Object.keys(node)) {
      if (key === 'loc' || key === 'range') continue;
      const v = node[key];
      if (Array.isArray(v)) v.forEach((ch) => walk(ch, node.type === 'VariableDeclaration' ? node : parentDecl));
      else if (v && typeof v.type === 'string') walk(v, node.type === 'VariableDeclaration' ? node : parentDecl);
    }
  };
  walk(ast, null);
  const out = new Map();
  for (const [name, init] of constInits) {
    if (bindingCounts.get(name) !== 1 || !init) continue;
    const c = constEval(init);
    if (c.known && !c.truthyOnly) out.set(name, c);
  }
  return out;
}

const FUNCTION_TYPES = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const NESTING_TYPES = new Set(['IfStatement', 'ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement', 'SwitchStatement', 'TryStatement', 'CatchClause']);
const TERMINATORS = new Set(['ReturnStatement', 'ThrowStatement', 'BreakStatement', 'ContinueStatement']);

function statementTerminates(st) {
  if (!st) return false;
  if (TERMINATORS.has(st.type)) return true;
  if (st.type === 'BlockStatement') return st.body.some((s) => statementTerminates(s));
  if (st.type === 'IfStatement') return Boolean(st.alternate) && statementTerminates(st.consequent) && statementTerminates(st.alternate);
  return false;
}

export function analyzeJsComplexity(code) {
  const src = String(code || '');
  let ast = null;
  let sourceType = 'module';
  let parseError = null;
  const parseOpts = { ecmaVersion: 'latest', locations: true, ranges: true, allowReturnOutsideFunction: true, allowHashBang: true, allowAwaitOutsideFunction: true };
  try { ast = acorn.parse(src, { ...parseOpts, sourceType: 'module' }); } catch (e1) {
    try { ast = acorn.parse(src, { ...parseOpts, sourceType: 'script' }); sourceType = 'script'; } catch (e2) {
      parseError = { message: e2.message, line: e2.loc?.line ?? null, column: e2.loc?.column ?? null };
    }
  }
  if (!ast) return { parseOk: false, parseError, parser: `acorn@${ACORN_VERSION}` };
  CONST_BINDINGS = null;
  const constBindings = collectConstBindings(ast);
  CONST_BINDINGS = constBindings;

  const text = (n) => src.slice(n.start, n.end);
  const norm = (n) => text(n).replace(/\s+/g, '');
  const moduleRec = { name: '(module top-level)', kind: 'Program', line: 1, endLine: ast.loc.end.line, params: 0, cyclomatic: 1, maxNesting: 0, decisionPoints: {} };
  const functions = [];
  const findings = [];
  const identifierRefs = new Map();
  const declaredFunctions = [];
  let nodeCount = 0;
  const exportedNames = new Set();

  const addFinding = (code, node, detail, severity = 'warning') => findings.push({ code, severity, line: node.loc.start.line, column: node.loc.start.column, endLine: node.loc.end.line, snippet: text(node).slice(0, 120), detail });
  const fnName = (node, parent) => {
    if (node.id?.name) return node.id.name;
    if (!parent) return `(anonymous@${node.loc.start.line})`;
    if (parent.type === 'VariableDeclarator' && parent.id?.type === 'Identifier') return parent.id.name;
    if ((parent.type === 'Property' || parent.type === 'MethodDefinition' || parent.type === 'PropertyDefinition') && parent.key) return parent.key.name || parent.key.value || text(parent.key);
    if (parent.type === 'AssignmentExpression') return text(parent.left).slice(0, 60);
    if (parent.type === 'ExportDefaultDeclaration') return 'default';
    return `(anonymous@${node.loc.start.line})`;
  };
  const bump = (rec, kind) => { rec.cyclomatic += 1; rec.decisionPoints[kind] = (rec.decisionPoints[kind] || 0) + 1; };

  function checkStatementList(list) {
    let terminatedAt = null;
    for (const st of list) {
      if (terminatedAt) {
        const hoistOnly = st.type === 'FunctionDeclaration' || (st.type === 'VariableDeclaration' && st.kind === 'var' && st.declarations.every((d) => !d.init));
        if (!hoistOnly) addFinding('UNREACHABLE_CODE', st, `statement after ${terminatedAt.type} at line ${terminatedAt.loc.start.line} can never execute`, 'error');
        continue;
      }
      if (statementTerminates(st)) terminatedAt = st;
    }
  }

  function visit(node, parent, rec, depth) {
    if (!node || typeof node.type !== 'string') return;
    nodeCount++;
    let curRec = rec;
    let curDepth = depth;
    if (FUNCTION_TYPES.has(node.type)) {
      curRec = { name: fnName(node, parent), kind: node.type, line: node.loc.start.line, endLine: node.loc.end.line, params: node.params.length, cyclomatic: 1, maxNesting: 0, decisionPoints: {}, async: Boolean(node.async), generator: Boolean(node.generator) };
      functions.push(curRec);
      curDepth = 0;
      if (node.type === 'FunctionDeclaration' && node.id) declaredFunctions.push({ name: node.id.name, node, topLevel: parent?.type === 'Program' || parent?.type === 'ExportNamedDeclaration', exported: parent?.type === 'ExportNamedDeclaration' || parent?.type === 'ExportDefaultDeclaration' });
    }
    if (node.type === 'ExportNamedDeclaration' && node.specifiers) for (const s of node.specifiers) exportedNames.add(s.local?.name);
    if (node.type === 'Identifier' && !(parent && FUNCTION_TYPES.has(parent.type) && parent.id === node)) identifierRefs.set(node.name, (identifierRefs.get(node.name) || 0) + 1);

    switch (node.type) {
      case 'IfStatement': {
        bump(curRec, 'if');
        const c = constEval(node.test);
        if (c.known) {
          if (truthOf(c)) { addFinding('CONSTANT_TRUE_CONDITION', node.test, 'if-test is always truthy'); if (node.alternate) addFinding('DEAD_ELSE_BRANCH', node.alternate, 'else branch can never run', 'error'); }
          else addFinding('DEAD_IF_BRANCH', node.consequent, 'if-consequent can never run (test always falsy)', 'error');
        }
        if (node.consequent.type === 'BlockStatement' && node.consequent.body.length === 0) addFinding('EMPTY_BRANCH', node.consequent, 'empty consequent block', 'info');
        if (!parent || parent.type !== 'IfStatement' || parent.alternate !== node) {
          // Walk the else-if chain: a later test whose every ||-disjunct already appeared in an
          // earlier test can never be reached (earlier branch catches it first; pure tests assumed).
          const seen = new Map();
          const seenDisjuncts = new Map();
          let cur = node;
          while (cur && cur.type === 'IfStatement') {
            const k = norm(cur.test);
            const dis = disjunctsOf(cur.test).map(norm);
            if (seen.has(k)) addFinding('DUPLICATE_ELSE_IF_CONDITION', cur.test, `same condition as line ${seen.get(k)}; this branch is dead`, 'error');
            else if (seen.size && dis.every((d) => seenDisjuncts.has(d))) addFinding('SHADOWED_ELSE_IF_CONDITION', cur.test, `every disjunct already tested at line(s) ${[...new Set(dis.map((d) => seenDisjuncts.get(d)))].join(',')}; this branch is dead`, 'error');
            if (!seen.has(k)) seen.set(k, cur.test.loc.start.line);
            for (const d of dis) if (!seenDisjuncts.has(d)) seenDisjuncts.set(d, cur.test.loc.start.line);
            cur = cur.alternate;
          }
        }
        break;
      }
      case 'ConditionalExpression': {
        bump(curRec, 'ternary');
        const c = constEval(node.test);
        if (c.known) addFinding(truthOf(c) ? 'DEAD_TERNARY_ALTERNATE' : 'DEAD_TERNARY_CONSEQUENT', truthOf(c) ? node.alternate : node.consequent, 'ternary arm can never be selected', 'error');
        break;
      }
      case 'ForStatement': case 'WhileStatement': case 'DoWhileStatement': {
        bump(curRec, node.type === 'ForStatement' ? 'for' : (node.type === 'WhileStatement' ? 'while' : 'doWhile'));
        if (node.test) {
          const c = constEval(node.test);
          if (c.known && !truthOf(c) && node.type !== 'DoWhileStatement') addFinding('DEAD_LOOP_BODY', node.body, 'loop test always falsy; body never runs', 'error');
          if (c.known && truthOf(c)) addFinding('CONSTANT_TRUE_LOOP', node.test, 'loop test always truthy (needs break/return)', 'info');
        }
        break;
      }
      case 'ForInStatement': bump(curRec, 'forIn'); break;
      case 'ForOfStatement': bump(curRec, 'forOf'); break;
      case 'CatchClause': bump(curRec, 'catch'); break;
      case 'SwitchCase': if (node.test) bump(curRec, 'case'); checkStatementList(node.consequent); break;
      case 'SwitchStatement': {
        const seen = new Map();
        for (const cs of node.cases) {
          if (!cs.test) continue;
          const k = norm(cs.test);
          if (seen.has(k)) addFinding('DUPLICATE_SWITCH_CASE', cs.test, `duplicate of case at line ${seen.get(k)}; dead case`, 'error');
          else seen.set(k, cs.test.loc.start.line);
        }
        break;
      }
      case 'LogicalExpression': {
        bump(curRec, node.operator);
        const l = constEval(node.left);
        if (l.known) {
          const lt = truthOf(l);
          const dead = (node.operator === '&&' && !lt) || (node.operator === '||' && lt) || (node.operator === '??' && !l.truthyOnly && l.value !== null && l.value !== undefined) || (node.operator === '??' && l.truthyOnly);
          if (dead) addFinding('DEAD_SHORT_CIRCUIT_OPERAND', node.right, `right operand of ${node.operator} never evaluated`, 'error');
        }
        break;
      }
      case 'AssignmentExpression': if (['&&=', '||=', '??='].includes(node.operator)) bump(curRec, node.operator); break;
      case 'BlockStatement': case 'Program': case 'StaticBlock': checkStatementList(node.body); break;
      default: break;
    }

    if (NESTING_TYPES.has(node.type)) {
      curDepth += 1;
      if (curDepth > curRec.maxNesting) curRec.maxNesting = curDepth;
    }
    for (const key of Object.keys(node)) {
      if (key === 'loc' || key === 'range' || key === 'start' || key === 'end') continue;
      const v = node[key];
      if (Array.isArray(v)) { for (const ch of v) if (ch && typeof ch.type === 'string') visit(ch, node, curRec, curDepth); }
      else if (v && typeof v.type === 'string') visit(v, node, curRec, curDepth);
    }
  }
  try { visit(ast, null, moduleRec, 0); } finally { CONST_BINDINGS = null; }

  for (const fd of declaredFunctions) {
    if (!fd.topLevel || fd.exported || exportedNames.has(fd.name)) continue;
    if ((identifierRefs.get(fd.name) || 0) === 0) addFinding('UNUSED_FUNCTION_DECLARATION', fd.node.id, `${fd.name} is never referenced or exported`, 'warning');
  }

  const rate = (cc) => (cc <= 5 ? 'A_SIMPLE' : cc <= 10 ? 'B_MODERATE' : cc <= 20 ? 'C_COMPLEX' : cc <= 30 ? 'D_VERY_COMPLEX' : 'F_UNMAINTAINABLE');
  const allRecs = [moduleRec, ...functions].map((r) => ({ ...r, loc: r.endLine - r.line + 1, rating: rate(r.cyclomatic) }));
  const fnOnly = allRecs.slice(1);
  const ccVals = fnOnly.map((r) => r.cyclomatic);
  const deadCount = findings.filter((f) => /^(DEAD_|UNREACHABLE|DUPLICATE_|SHADOWED_)/.test(f.code)).length;
  const suggestions = [];
  for (const f of findings) {
    if (f.code === 'SHADOWED_ELSE_IF_CONDITION') suggestions.push(`L${f.line}: remove else-if branch shadowed by earlier tests.`);
    else if (f.code === 'DEAD_IF_BRANCH' || f.code === 'DEAD_ELSE_BRANCH' || f.code === 'DEAD_TERNARY_ALTERNATE' || f.code === 'DEAD_TERNARY_CONSEQUENT') suggestions.push(`L${f.line}: delete the dead arm and inline the live one (constant test).`);
    else if (f.code === 'UNREACHABLE_CODE') suggestions.push(`L${f.line}: remove unreachable statement.`);
    else if (f.code === 'DUPLICATE_ELSE_IF_CONDITION' || f.code === 'DUPLICATE_SWITCH_CASE') suggestions.push(`L${f.line}: remove duplicate branch (shadowed by earlier identical test).`);
    else if (f.code === 'UNUSED_FUNCTION_DECLARATION') suggestions.push(`L${f.line}: delete unused function or export it.`);
  }
  for (const r of fnOnly) if (r.cyclomatic > 10) suggestions.push(`${r.name} (L${r.line}): cyclomatic ${r.cyclomatic} > 10 — extract guard clauses / lookup table.`);
  for (const r of fnOnly) if (r.maxNesting > 3) suggestions.push(`${r.name} (L${r.line}): nesting depth ${r.maxNesting} > 3 — use early returns.`);
  return {
    parseOk: true,
    parser: `acorn@${ACORN_VERSION}`,
    sourceType,
    constBindingsFolded: [...constBindings.keys()].slice(0, 30),
    astNodeCount: nodeCount,
    linesOfCode: src.split(/\r?\n/).length,
    functionsAnalyzed: fnOnly.length,
    moduleTopLevel: allRecs[0],
    functions: fnOnly.sort((a, b) => b.cyclomatic - a.cyclomatic).slice(0, 40),
    maxCyclomatic: ccVals.length ? Math.max(...ccVals) : moduleRec.cyclomatic,
    meanCyclomatic: ccVals.length ? round(ccVals.reduce((a, b) => a + b, 0) / ccVals.length, 3) : null,
    totalCyclomatic: ccVals.reduce((a, b) => a + b, 0) + moduleRec.cyclomatic - 1,
    findings: findings.slice(0, 80),
    findingsCount: findings.length,
    deadOrUnreachableCount: deadCount,
    suggestions: [...new Set(suggestions)].slice(0, 30),
  };
}

export function runRealSimplify(promptText = '', opts = {}) {
  const payload = opts.payload || {};
  let code = null;
  let inputSource = null;
  let filePath = null;
  if (typeof payload.code === 'string' && payload.code.trim()) { code = payload.code; inputSource = 'PAYLOAD_CODE'; }
  if (!code) {
    const fenced = extractFencedBlocks(promptText).find((b) => !b.lang || /^(js|javascript|mjs|ts|jsx)$/.test(b.lang));
    if (fenced) { code = fenced.code; inputSource = 'PROMPT_FENCED_BLOCK'; }
  }
  if (!code) {
    const fileTok = payload.filePath || (String(promptText).match(/(?:^|\s)((?:\/?[\w.-]+\/)*[\w.-]+\.(?:mjs|cjs|js))\b/) || [])[1];
    const fp = fileTok ? safeRepoFile(fileTok, ['.mjs', '.cjs', '.js']) : null;
    if (fp && fs.statSync(fp).size <= 600 * 1024) { code = fs.readFileSync(fp, 'utf8'); filePath = fp; inputSource = 'REPO_FILE'; }
  }
  if (!code) {
    const body = stripTrigger(promptText, '/simplify');
    if (/[;{}]|=>|\bfunction\b|\breturn\b/.test(body)) { code = body; inputSource = 'PROMPT_TEXT'; }
  }
  if (!code) { code = SIMPLIFY_REFERENCE_FIXTURE; inputSource = 'BUILTIN_REFERENCE_FIXTURE_NO_CODE_IN_PROMPT'; }
  const analysis = analyzeJsComplexity(code);
  return {
    trigger: '/simplify',
    executor: 'runRealSimplify',
    inputSource,
    filePath,
    inputSha256: sha256Hex(code),
    inputBytes: Buffer.byteLength(code, 'utf8'),
    ...analysis,
    verdict: !analysis.parseOk ? 'PARSE_ERROR' : (analysis.deadOrUnreachableCount > 0 ? 'DEAD_CODE_FOUND' : (analysis.maxCyclomatic > 10 ? 'COMPLEXITY_HOTSPOTS' : 'SIMPLE_CLEAN')),
  };
}

// ============================================================================
// 3. @Canvas240 — 240-frame 30fps scrollytelling continuity audit
// ============================================================================
export function auditFrameSequence(presentIndices, { expectedFrames = 240, fps = 30, scrollPx = null, mode = null } = {}) {
  const counts = new Map();
  for (const i of presentIndices) counts.set(i, (counts.get(i) || 0) + 1);
  const missing = [];
  for (let i = 1; i <= expectedFrames; i++) if (!counts.has(i)) missing.push(i);
  const gaps = [];
  for (const i of missing) {
    const g = gaps[gaps.length - 1];
    if (g && g.to === i - 1) { g.to = i; g.length++; } else gaps.push({ from: i, to: i, length: 1 });
  }
  const outOfRange = [...counts.keys()].filter((i) => i < 1 || i > expectedFrames).sort((a, b) => a - b);
  const duplicates = [...counts.entries()].filter(([, c]) => c > 1).map(([i]) => i);
  const present = [...counts.keys()].filter((i) => i >= 1 && i <= expectedFrames).length;
  const intervalMs = 1000 / fps;
  const longestGap = gaps.reduce((m, g) => Math.max(m, g.length), 0);
  const durationMath = {
    fps,
    frameIntervalMs: round(intervalMs, 4),
    nominalDurationSec: round(expectedFrames / fps, 4),
    playableDurationSec: round(present / fps, 4),
    durationShortfallSec: round((expectedFrames - present) / fps, 4),
    longestGapFrames: longestGap,
    longestFreezeMs: round((longestGap + 1) * intervalMs, 3),
  };
  if (mode && /boomerang/i.test(mode)) {
    durationMath.boomerangCycleFrames = 2 * expectedFrames - 2;
    durationMath.boomerangCycleSec = round((2 * expectedFrames - 2) / fps, 4);
  }
  if (scrollPx) {
    durationMath.scrollPx = scrollPx;
    durationMath.pxPerFrame = round(scrollPx / Math.max(1, expectedFrames - 1), 4);
    durationMath.framesPer100Px = round((100 * (expectedFrames - 1)) / scrollPx, 4);
  }
  return {
    expectedFrames,
    presentFrames: present,
    missingCount: missing.length,
    missingFrames: missing.slice(0, 60),
    gaps: gaps.slice(0, 40),
    duplicates,
    outOfRange: outOfRange.slice(0, 40),
    continuityPass: missing.length === 0 && duplicates.length === 0,
    durationMath,
  };
}

function auditFrameDirectory(dir, { expectedDesktop = 240, expectedMobile = null, fps = 30, scrollPx = null, mode = null, firstFrameSha256 = null, frame1Bytes = null, totalPackBytes = null, statFiles = true } = {}) {
  if (!dir || !fs.existsSync(dir)) return { dir, exists: false };
  const names = fs.readdirSync(dir);
  const series = { f: [], m: [] };
  const other = [];
  for (const n of names) {
    const m = n.match(/^([fm])(\d{3,5})\.(webp|png|jpe?g|avif)$/i);
    if (m) series[m[1].toLowerCase()].push({ idx: Number(m[2]), name: n });
    else other.push(n);
  }
  const res = { dir, exists: true, filesListed: names.length, nonFrameFiles: other.length };
  res.desktop = auditFrameSequence(series.f.map((x) => x.idx), { expectedFrames: expectedDesktop, fps, scrollPx, mode });
  if (series.m.length || expectedMobile) {
    const mobileFps = expectedMobile ? round((expectedMobile * fps) / expectedDesktop, 4) : fps;
    res.mobile = auditFrameSequence(series.m.map((x) => x.idx), { expectedFrames: expectedMobile || series.m.length, fps: mobileFps, scrollPx, mode });
    res.mobile.effectiveFpsToMatchDesktopDuration = mobileFps;
  }
  if (statFiles) {
    const sizes = [];
    const zero = [];
    let total = 0;
    for (const x of [...series.f, ...series.m]) {
      const st = fs.statSync(path.join(dir, x.name));
      total += st.size;
      if (x.name.startsWith('f')) sizes.push(st.size);
      if (st.size === 0) zero.push(x.name);
    }
    res.bytes = { totalFrameBytes: total, desktopMin: sizes.length ? Math.min(...sizes) : null, desktopMax: sizes.length ? Math.max(...sizes) : null, desktopMean: sizes.length ? Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length) : null, zeroByteFrames: zero };
    const f1 = series.f.find((x) => x.idx === 1);
    if (f1) {
      const buf = fs.readFileSync(path.join(dir, f1.name));
      res.frame1 = { name: f1.name, bytes: buf.length, sha256: sha256Hex(buf) };
      if (firstFrameSha256) res.frame1.manifestSha256Match = res.frame1.sha256 === firstFrameSha256;
      if (frame1Bytes != null) res.frame1.manifestBytesMatch = buf.length === Number(frame1Bytes);
    }
    if (totalPackBytes != null) { res.bytes.manifestTotalPackBytes = Number(totalPackBytes); res.bytes.manifestTotalDeltaBytes = total - Number(totalPackBytes); }
  }
  return res;
}

function auditCanvasDom(html, sourceLabel) {
  const canvases = (html.match(/<canvas\b[^>]*>/gi) || []);
  const frameCounts = [...html.matchAll(/(?:frameCount|totalFrames|FRAME_COUNT|frames|data-frames|data-frame-count)\s*[:=]\s*["']?(\d{2,4})/gi)].map((m) => Number(m[1]));
  const fpsVals = [...html.matchAll(/(?:\bfps|FPS|data-fps|frameRate)\s*[:=]\s*["']?(\d{1,3})/g)].map((m) => Number(m[1]));
  const patterns = [...new Set([...html.matchAll(/[\w/.:-]*%0?4d\.(?:webp|png|jpe?g|avif)/gi)].map((m) => m[0]))];
  const literalFrames = [...html.matchAll(/\b[fm](\d{4})\.(?:webp|png|jpe?g|avif)\b/gi)].map((m) => Number(m[1]));
  const mentions240 = (html.match(/\b240\b/g) || []).length;
  return {
    source: sourceLabel,
    bytes: Buffer.byteLength(html, 'utf8'),
    canvasElements: canvases.length,
    declaredFrameCounts: [...new Set(frameCounts)],
    declaredFps: [...new Set(fpsVals)],
    framePatterns: patterns.slice(0, 10),
    literalFrameRefs: literalFrames.length,
    literalFrameAudit: literalFrames.length ? auditFrameSequence(literalFrames, { expectedFrames: Math.max(240, ...literalFrames) }) : null,
    mentions240,
    consistentWith240at30: frameCounts.includes(240) && (fpsVals.length === 0 || fpsVals.includes(30)),
  };
}

export function runRealCanvas240Audit(promptText = '', opts = {}) {
  const payload = opts.payload || {};
  const text = String(promptText || '');
  const scrollPx = Number(payload.scrollPx || (text.match(/scroll(?:Height|Px)?\s*[:=]?\s*(\d{3,6})\s*px/i) || [])[1] || 0) || null;
  const fps = Number(payload.fps || (text.match(/(\d{2})\s*fps/i) || [])[1] || 30);
  const expected = Number(payload.expectedFrames || 240);
  const out = { trigger: '@Canvas240', executor: 'runRealCanvas240Audit', expectedFrames: expected, fps, audits: [] };

  // A. Explicit frame list supplied
  if (Array.isArray(payload.frames) && payload.frames.length) {
    const idx = payload.frames.map((f) => (typeof f === 'number' ? f : Number((String(f).match(/(\d{1,5})(?=\.\w+$|$)/) || [])[1]))).filter(Number.isFinite);
    out.inputSource = 'PAYLOAD_FRAME_LIST';
    out.audits.push({ target: 'payload.frames', ...auditFrameSequence(idx, { expectedFrames: expected, fps, scrollPx, mode: payload.mode }) });
  }
  const rangeMatch = text.match(/frames?\s*[:=]\s*([\d,\s-]{3,})/i);
  if (!out.inputSource && rangeMatch) {
    const idx = [];
    for (const part of rangeMatch[1].split(',')) {
      const [a, b] = part.trim().split('-').map((n) => Number(n));
      if (Number.isFinite(a) && Number.isFinite(b) && b >= a && b - a < 100000) for (let i = a; i <= b; i++) idx.push(i);
      else if (Number.isFinite(a)) idx.push(a);
    }
    out.inputSource = 'PROMPT_FRAME_RANGES';
    out.audits.push({ target: 'prompt.frames', ...auditFrameSequence(idx, { expectedFrames: expected, fps, scrollPx }) });
  }

  // B. DOM / HTML input
  const htmlTok = payload.htmlPath || (text.match(/(?:^|\s)((?:\/?[\w.-]+\/)*[\w.-]+\.html?)\b/i) || [])[1];
  if (typeof payload.html === 'string' && payload.html.length) {
    out.inputSource = out.inputSource || 'PAYLOAD_HTML';
    out.domAudit = auditCanvasDom(payload.html, 'payload.html');
  } else if (htmlTok) {
    const fp = safeRepoFile(htmlTok, ['.html', '.htm']);
    if (fp) { out.inputSource = out.inputSource || 'REPO_HTML_FILE'; out.domAudit = auditCanvasDom(fs.readFileSync(fp, 'utf8'), fp); }
  }

  // C. Manifest input (payload manifest object / path / built-in repo manifests)
  let manifest = payload.manifest && typeof payload.manifest === 'object' ? payload.manifest : null;
  let manifestPath = null;
  const jsonTok = payload.manifestPath || (text.match(/(?:^|\s)((?:\/?[\w.-]+\/)*[\w.-]+\.json)\b/i) || [])[1];
  if (!manifest && jsonTok) { manifestPath = safeRepoFile(jsonTok, ['.json']); if (manifestPath) manifest = readJsonSafe(manifestPath); }
  const skinMatch = text.match(/\bskin\s*#?\s*(\d{1,3})\b/i) || (payload.skinId ? [null, String(payload.skinId)] : null);
  if (!manifest && skinMatch) { manifestPath = SURFER_247_MANIFEST; manifest = readJsonSafe(manifestPath); }
  if (!manifest) { manifestPath = SURFER_V55_MANIFEST; manifest = readJsonSafe(manifestPath); }
  out.manifestPath = manifestPath;
  if (manifestPath && fs.existsSync(manifestPath)) out.manifestSha256 = sha256Hex(fs.readFileSync(manifestPath));
  if (!out.inputSource) out.inputSource = payload.manifest ? 'PAYLOAD_MANIFEST' : (jsonTok ? 'MANIFEST_PATH' : 'REPO_SURFER_MANIFEST');

  if (manifest?.packs && typeof manifest.packs === 'object') {
    const packs = Object.values(manifest.packs);
    const wanted = payload.packId || packs.map((p) => p.packId).find((id) => text.toLowerCase().includes(String(id).toLowerCase())) || packs[0]?.packId;
    const pack = manifest.packs[wanted] || packs[0];
    if (pack) {
      const dir = path.join(SURFER_V55_MEDIA_DIR, pack.packId);
      out.audits.push({
        target: `v55 pack ${pack.packId}`,
        manifestDeclared: { desktopFrames: pack.desktopFrames, mobileFrames: pack.mobileFrames, desktopMode: pack.desktopMode, frame1Bytes: pack.frame1Bytes, totalPackBytes: pack.totalPackBytes },
        ...auditFrameDirectory(dir, { expectedDesktop: Number(pack.desktopFrames || expected), expectedMobile: Number(pack.mobileFrames || 0) || null, fps, scrollPx, mode: pack.desktopMode, frame1Bytes: pack.frame1Bytes, totalPackBytes: pack.totalPackBytes }),
      });
    }
    // Fleet-wide (readdir only) continuity across all packs with local media
    let fleetPass = 0, fleetFail = 0, fleetMissingDir = 0;
    const failures = [];
    for (const p of packs) {
      const dir = path.join(SURFER_V55_MEDIA_DIR, p.packId);
      const r = auditFrameDirectory(dir, { expectedDesktop: Number(p.desktopFrames || expected), expectedMobile: Number(p.mobileFrames || 0) || null, fps, statFiles: false });
      if (!r.exists) { fleetMissingDir++; continue; }
      const ok = r.desktop.continuityPass && (!r.mobile || r.mobile.continuityPass);
      if (ok) fleetPass++; else { fleetFail++; failures.push({ packId: p.packId, desktopMissing: r.desktop.missingCount, mobileMissing: r.mobile?.missingCount ?? null }); }
    }
    out.fleet = { manifestPacks: packs.length, localDirsMissing: fleetMissingDir, continuityPass: fleetPass, continuityFail: fleetFail, failures: failures.slice(0, 20) };
  } else if (Array.isArray(manifest?.skins)) {
    const skins = manifest.skins;
    const wantId = skinMatch ? Number(skinMatch[1]) : skins[0]?.skinId;
    const skin = skins.find((s) => Number(s.skinId) === wantId) || skins[0];
    if (skin) {
      out.audits.push({
        target: `skin ${skin.skinId}`,
        manifestDeclared: { frameCount: skin.frameCount, fps: skin.fps, relDir: skin.relDir, originType: skin.originType },
        ...auditFrameDirectory(path.join(REPO_ROOT, skin.relDir), { expectedDesktop: Number(skin.frameCount || expected), fps: Number(skin.fps || fps), scrollPx, firstFrameSha256: skin.firstFrameSha256 }),
      });
    }
    const byDir = new Map();
    for (const s of skins) if (!byDir.has(s.relDir)) byDir.set(s.relDir, s);
    let pass = 0, fail = 0, missingDir = 0, declMismatch = 0;
    const failures = [];
    for (const [rel, s] of byDir) {
      if (Number(s.frameCount) !== expected || Number(s.fps) !== fps) declMismatch++;
      const r = auditFrameDirectory(path.join(REPO_ROOT, rel), { expectedDesktop: Number(s.frameCount || expected), fps, statFiles: false });
      if (!r.exists) { missingDir++; continue; }
      if (r.desktop.continuityPass) pass++; else { fail++; failures.push({ relDir: rel, missing: r.desktop.missingCount, gaps: r.desktop.gaps.slice(0, 3) }); }
    }
    out.fleet = { manifestSkins: skins.length, uniqueFrameDirs: byDir.size, localDirsMissing: missingDir, declaredNot240at30: declMismatch, continuityPass: pass, continuityFail: fail, failures: failures.slice(0, 20) };
  } else if (manifest && Array.isArray(manifest.frames)) {
    const idx = manifest.frames.map((f) => (typeof f === 'number' ? f : Number((String(f.name || f.src || f).match(/(\d{1,5})(?=\.\w+$|$)/) || [])[1]))).filter(Number.isFinite);
    out.audits.push({ target: 'manifest.frames', ...auditFrameSequence(idx, { expectedFrames: Number(manifest.frameCount || expected), fps: Number(manifest.fps || fps), scrollPx }) });
  }
  const primary = out.audits[0];
  out.continuityPass = out.audits.length > 0 && out.audits.every((a) => (a.desktop ? a.desktop.continuityPass && (!a.mobile || a.mobile.continuityPass) : a.continuityPass));
  out.verdict = out.audits.length === 0 && !out.domAudit ? 'NO_AUDITABLE_INPUT' : (out.continuityPass ? 'CONTINUITY_PASS' : 'CONTINUITY_DEFECTS_FOUND');
  out.primaryTarget = primary?.target || out.domAudit?.source || null;
  return out;
}

// ============================================================================
// 4. @ChroniclesDirector — shot list + J/L-cut math + vault clip matcher
// ============================================================================
let vaultListingCache = { at: 0, names: null, dirMtimeMs: 0 };
function listVaultClips() {
  const st = fs.statSync(VAULT_BY_VID_DIR);
  if (vaultListingCache.names && vaultListingCache.dirMtimeMs === st.mtimeMs && Date.now() - vaultListingCache.at < 60000) return vaultListingCache.names;
  const names = fs.readdirSync(VAULT_BY_VID_DIR).filter((n) => /\.mp4$/i.test(n)).sort();
  vaultListingCache = { at: Date.now(), names, dirMtimeMs: st.mtimeMs };
  return names;
}

let provenanceCache = null;
function skuToVidMap() {
  if (provenanceCache) return provenanceCache;
  const j = readJsonSafe(VAULT_PROVENANCE_MAP);
  provenanceCache = new Map((j?.jobs || []).map((x) => [String(x.sku).toUpperCase(), x.vid]));
  return provenanceCache;
}

export function readMp4DurationSec(fp) {
  let fd;
  try {
    fd = fs.openSync(fp, 'r');
    const size = fs.fstatSync(fd).size;
    const hdr = Buffer.alloc(16);
    let off = 0;
    for (let guard = 0; guard < 64 && off + 8 <= size; guard++) {
      fs.readSync(fd, hdr, 0, 16, off);
      let boxSize = hdr.readUInt32BE(0);
      const type = hdr.toString('latin1', 4, 8);
      let headerLen = 8;
      if (boxSize === 1) { boxSize = Number(hdr.readBigUInt64BE(8)); headerLen = 16; } else if (boxSize === 0) boxSize = size - off;
      if (boxSize < headerLen) break;
      if (type === 'moov') {
        const len = Math.min(boxSize - headerLen, 8 * 1024 * 1024);
        const moov = Buffer.alloc(len);
        fs.readSync(fd, moov, 0, len, off + headerLen);
        let p = 0;
        while (p + 8 <= moov.length) {
          const s = moov.readUInt32BE(p);
          const t = moov.toString('latin1', p + 4, p + 8);
          if (t === 'mvhd') {
            const version = moov[p + 8];
            const timescale = version === 1 ? moov.readUInt32BE(p + 28) : moov.readUInt32BE(p + 20);
            const duration = version === 1 ? Number(moov.readBigUInt64BE(p + 32)) : moov.readUInt32BE(p + 24);
            return { durationSec: timescale ? round(duration / timescale, 4) : null, timescale, mvhdVersion: version, fileBytes: size };
          }
          if (s < 8) break;
          p += s;
        }
        return { durationSec: null, error: 'MVHD_NOT_FOUND', fileBytes: size };
      }
      off += boxSize;
    }
    return { durationSec: null, error: 'MOOV_NOT_FOUND', fileBytes: size };
  } catch (e) {
    return { durationSec: null, error: String(e?.message || e) };
  } finally {
    if (fd !== undefined) try { fs.closeSync(fd); } catch {}
  }
}

const tcOf = (frames, fps) => {
  const f = Math.max(0, Math.round(frames));
  const fpsI = Math.round(fps);
  const hh = Math.floor(f / (3600 * fpsI));
  const mm = Math.floor((f % (3600 * fpsI)) / (60 * fpsI));
  const ss = Math.floor((f % (60 * fpsI)) / fpsI);
  const ff = f % fpsI;
  return [hh, mm, ss, ff].map((n) => String(n).padStart(2, '0')).join(':');
};

export function matchVaultClipId(token, listing, listingSet) {
  const raw = String(token || '').trim();
  let m = raw.match(/^vid[-_\s]?0*(\d{1,4})$/i) || raw.match(/^(?:clip|shot)\s*#?\s*0*(\d{1,4})$/i) || raw.match(/^0*(\d{1,4})$/);
  let viaSku = null;
  if (!m) {
    const skuKey = raw.toUpperCase().replace(/^([A-Z]+\d?)-?(\d{2,3})$/, '$1-$2');
    const vid = skuToVidMap().get(skuKey);
    if (vid) { viaSku = skuKey; m = vid.match(/VID-0*(\d{1,4})/); }
  }
  if (!m) return { requested: raw, matched: false, reason: 'UNPARSEABLE_CLIP_TOKEN' };
  const num = Number(m[1]);
  const canonical = `VID-${String(num).padStart(4, '0')}`;
  const fileName = `${canonical}.mp4`;
  if (listingSet.has(fileName)) return { requested: raw, matched: true, canonicalId: canonical, fileName, viaSku };
  const nums = listing.map((n) => Number((n.match(/VID-(\d+)/) || [])[1])).filter(Number.isFinite);
  const nearest = nums.map((n) => ({ n, d: Math.abs(n - num) })).sort((a, b) => a.d - b.d || a.n - b.n).slice(0, 3).map((x) => `VID-${String(x.n).padStart(4, '0')}`);
  return { requested: raw, matched: false, canonicalId: canonical, reason: 'NOT_IN_VAULT_LISTING', nearestAvailable: nearest, viaSku };
}

export function runRealChroniclesDirector(promptText = '', opts = {}) {
  const payload = opts.payload || {};
  const text = stripTrigger(promptText, '@ChroniclesDirector');
  const fps = Number(payload.fps || (text.match(/(\d{2}(?:\.\d+)?)\s*fps/i) || [])[1] || 30);
  const listing = listVaultClips();
  const listingSet = new Set(listing);
  let shotsIn = [];
  let inputSource;
  if (Array.isArray(payload.shots) && payload.shots.length) {
    shotsIn = payload.shots.map((s) => ({ clip: String(s.clip || s.clipId || s.vid || s.sku || ''), inSec: Number(s.inSec ?? s.in ?? 0), outSec: Number(s.outSec ?? s.out ?? (Number(s.inSec ?? s.in ?? 0) + Number(s.durationSec || 4))), cut: String(s.cut || 'straight').toUpperCase().charAt(0), overlapSec: Number(s.overlapSec ?? s.leadSec ?? s.lagSec ?? 0) }));
    inputSource = 'PAYLOAD_SHOTS';
  } else {
    const re = /\b(VID[-_\s]?\d{1,4}|clip\s*#?\d{1,4}|(?:SW|HY|AP|SE|SP|W3|WA)-?\d{2,3})\b(?:\s*@?\s*(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)\s*s?)?(?:\s*([JL])(?:-?cut)?\s*[:=]?\s*(\d+(?:\.\d+)?)\s*s?)?/gi;
    let m;
    while ((m = re.exec(text))) {
      const inSec = m[2] != null ? Number(m[2]) : 0;
      const outSec = m[3] != null ? Number(m[3]) : inSec + 4;
      shotsIn.push({ clip: m[1].replace(/\s+/g, ' '), inSec, outSec, cut: m[4] ? m[4].toUpperCase() : 'S', overlapSec: m[5] != null ? Number(m[5]) : 0 });
    }
    inputSource = shotsIn.length ? 'PROMPT_SHOT_TOKENS' : null;
  }
  if (!shotsIn.length) {
    // Deterministic default: 6 shots picked from the live listing by prompt hash; alternating J/L cuts.
    const h = crypto.createHash('sha256').update(text || 'chronicles').digest();
    for (let i = 0; i < 6; i++) {
      const idx = h.readUInt16BE(i * 2) % listing.length;
      const dur = readMp4DurationSec(path.join(VAULT_BY_VID_DIR, listing[idx])).durationSec;
      const wantOut = 4.5 + (h[12 + i] % 4) * 0.5;
      const outSec = dur != null ? Math.max(1.0, Math.min(wantOut, Math.floor((dur - 0.25) * 10) / 10)) : wantOut;
      shotsIn.push({ clip: listing[idx].replace(/\.mp4$/, ''), inSec: Math.min(0.5, outSec / 4), outSec, cut: i === 0 ? 'S' : (i % 2 ? 'J' : 'L'), overlapSec: i === 0 ? 0 : (i % 2 ? 0.5 : 0.75) });
    }
    inputSource = 'DETERMINISTIC_DEFAULT_FROM_PROMPT_HASH';
  }
  shotsIn = shotsIn.slice(0, 48);

  const shots = [];
  const issues = [];
  let cursorF = 0;
  for (let i = 0; i < shotsIn.length; i++) {
    const s = shotsIn[i];
    const match = matchVaultClipId(s.clip, listing, listingSet);
    let clipMeta = null;
    if (match.matched) clipMeta = readMp4DurationSec(path.join(VAULT_BY_VID_DIR, match.fileName));
    const inF = Math.round(s.inSec * fps);
    const outF = Math.round(s.outSec * fps);
    const durF = outF - inF;
    const clipF = clipMeta?.durationSec != null ? Math.floor(clipMeta.durationSec * fps) : null;
    if (durF <= 0) issues.push({ shot: i + 1, code: 'NON_POSITIVE_DURATION', detail: `in ${s.inSec}s out ${s.outSec}s` });
    if (clipF != null && outF > clipF) issues.push({ shot: i + 1, code: 'OUT_POINT_EXCEEDS_CLIP', detail: `out ${outF}f > clip ${clipF}f (${clipMeta.durationSec}s)` });
    if (!match.matched) issues.push({ shot: i + 1, code: 'CLIP_NOT_IN_VAULT', detail: match.reason, nearest: match.nearestAvailable || [] });
    const vStart = cursorF;
    const vEnd = cursorF + Math.max(0, durF);
    shots.push({
      shot: i + 1,
      clip: match,
      clipDurationSec: clipMeta?.durationSec ?? null,
      clipFileBytes: clipMeta?.fileBytes ?? null,
      cutIn: i === 0 ? 'HEAD' : (s.cut === 'J' ? 'J_CUT' : s.cut === 'L' ? 'L_CUT' : 'STRAIGHT'),
      overlapFrames: i === 0 ? 0 : Math.round(s.overlapSec * fps),
      source: { inF, outF, durF, inTc: tcOf(inF, fps), outTc: tcOf(outF, fps) },
      video: { startF: vStart, endF: vEnd },
      audio: { startF: vStart, endF: vEnd, srcInF: inF, srcOutF: outF },
    });
    cursorF = vEnd;
  }
  // Apply J/L-cut audio offsets at each edit point
  for (let i = 1; i < shots.length; i++) {
    const prev = shots[i - 1];
    const cur = shots[i];
    const k = cur.overlapFrames;
    if (cur.cutIn === 'J_CUT' && k > 0) {
      // Incoming audio leads its picture by k frames: cur audio starts k early, prev audio is cut k early.
      cur.audio.startF -= k;
      cur.audio.srcInF -= k;
      prev.audio.endF -= k;
      prev.audio.srcOutF -= k;
      if (cur.audio.srcInF < 0) issues.push({ shot: cur.shot, code: 'J_CUT_SOURCE_UNDERRUN', detail: `needs ${k}f of pre-roll audio but source in-point is ${cur.source.inF}f` });
      if (k >= prev.source.durF) issues.push({ shot: cur.shot, code: 'J_CUT_LEAD_EXCEEDS_PREVIOUS_SHOT', detail: `${k}f >= previous ${prev.source.durF}f` });
    } else if (cur.cutIn === 'L_CUT' && k > 0) {
      // Outgoing audio trails under the incoming picture by k frames.
      prev.audio.endF += k;
      prev.audio.srcOutF += k;
      cur.audio.startF += k;
      cur.audio.srcInF += k;
      const prevClipF = prev.clipDurationSec != null ? Math.floor(prev.clipDurationSec * fps) : null;
      if (prevClipF != null && prev.audio.srcOutF > prevClipF) issues.push({ shot: cur.shot, code: 'L_CUT_SOURCE_OVERRUN', detail: `previous clip audio needs ${prev.audio.srcOutF}f > ${prevClipF}f available` });
      if (k >= cur.source.durF) issues.push({ shot: cur.shot, code: 'L_CUT_LAG_EXCEEDS_SHOT', detail: `${k}f >= shot ${cur.source.durF}f` });
    }
  }
  for (const s of shots) {
    s.video.startTc = tcOf(s.video.startF, fps); s.video.endTc = tcOf(s.video.endF, fps);
    s.audio.startTc = tcOf(s.audio.startF, fps); s.audio.endTc = tcOf(s.audio.endF, fps);
    s.audioVideoOffsetFrames = { head: s.audio.startF - s.video.startF, tail: s.audio.endF - s.video.endF };
  }
  const totalF = shots.length ? shots[shots.length - 1].video.endF : 0;
  const matched = shots.filter((s) => s.clip.matched).length;
  return {
    trigger: '@ChroniclesDirector',
    executor: 'runRealChroniclesDirector',
    inputSource,
    fps,
    vaultDir: VAULT_BY_VID_DIR,
    vaultClipsListed: listing.length,
    vaultListingSha256: sha256Hex(listing.join('\n')),
    shotsPlanned: shots.length,
    clipsMatched: matched,
    clipsUnmatched: shots.length - matched,
    jCuts: shots.filter((s) => s.cutIn === 'J_CUT').length,
    lCuts: shots.filter((s) => s.cutIn === 'L_CUT').length,
    totalRuntimeFrames: totalF,
    totalRuntimeSec: round(totalF / fps, 4),
    totalRuntimeTc: tcOf(totalF, fps),
    shotList: shots,
    timingIssues: issues,
    verdict: issues.length === 0 ? 'EDL_VALID' : 'EDL_ISSUES_FOUND',
    readOnlyVault: true,
  };
}

// ============================================================================
// 5. @Contract777111 — selectors, calldata decoder, Two-Regime rails (READ-ONLY)
// ============================================================================
function canonicalAbiType(param) {
  const t = String(param.type);
  if (t.startsWith('tuple')) return `(${(param.components || []).map(canonicalAbiType).join(',')})${t.slice(5)}`;
  return t;
}
const keccakHex = (s) => Buffer.from(keccak_256(new TextEncoder().encode(s))).toString('hex');

let contractTableCache = null;
export function loadChain777111SelectorTable() {
  if (contractTableCache) return contractTableCache;
  const contracts = [];
  const bySelector = new Map();
  for (const c of SEALED_22_CONTRACTS) {
    const fp = path.join(CHAIN_777111_ARTIFACTS_DIR, `${c.key}.json`);
    const art = readJsonSafe(fp);
    if (!art) { contracts.push({ id: c.id, key: c.key, address: c.address, artifactFound: false }); continue; }
    const fns = [];
    const events = [];
    const errors = [];
    for (const item of art.abi || []) {
      if (!['function', 'event', 'error'].includes(item.type)) continue;
      const sig = `${item.name}(${(item.inputs || []).map(canonicalAbiType).join(',')})`;
      const h = keccakHex(sig);
      if (item.type === 'function') {
        const sel = '0x' + h.slice(0, 8);
        fns.push({ signature: sig, selector: sel, stateMutability: item.stateMutability, inputs: item.inputs || [], outputs: item.outputs || [] });
        if (!bySelector.has(sel)) bySelector.set(sel, []);
        bySelector.get(sel).push({ contractKey: c.key, address: c.address, signature: sig, stateMutability: item.stateMutability, inputs: item.inputs || [] });
      } else if (item.type === 'event') events.push({ signature: sig, topic0: '0x' + h });
      else errors.push({ signature: sig, selector: '0x' + h.slice(0, 8) });
    }
    const intraCollisions = fns.length - new Set(fns.map((f) => f.selector)).size;
    const recomputedBytecodeSha256 = art.bytecode ? sha256Hex(String(art.bytecode).replace(/^0x/, '')) : null;
    contracts.push({
      id: c.id, key: c.key, address: c.address, artifactFound: true, artifactSha256: sha256Hex(fs.readFileSync(fp)),
      solcVersion: art.solcVersion, functions: fns, events, errors, intraContractSelectorCollisions: intraCollisions,
      bytecodeBytes: art.bytecode ? (String(art.bytecode).length - 2) / 2 : null,
      bytecodeSha256Recorded: art.bytecodeSha256 || null, bytecodeSha256Recomputed: recomputedBytecodeSha256,
      bytecodeIntegrityPass: Boolean(art.bytecodeSha256) && art.bytecodeSha256 === recomputedBytecodeSha256,
    });
  }
  contractTableCache = { contracts, bySelector };
  return contractTableCache;
}

function decodeAbiValues(types, dataBuf, baseOff = 0) {
  const word = (off) => {
    if (off + 32 > dataBuf.length) throw new Error(`CALLDATA_TRUNCATED_AT_${off}`);
    return dataBuf.subarray(off, off + 32);
  };
  const toBig = (w) => BigInt('0x' + (w.toString('hex') || '0'));
  const isDynamic = (p) => {
    const t = String(p.type);
    if (t === 'string' || t === 'bytes' || /\[\]$/.test(t)) return true;
    const fm = t.match(/^(.*)\[(\d+)\]$/);
    if (fm) return isDynamic({ ...p, type: fm[1] });
    if (t === 'tuple') return (p.components || []).some(isDynamic);
    return false;
  };
  const headSize = (p) => {
    const t = String(p.type);
    const fm = t.match(/^(.*)\[(\d+)\]$/);
    if (!isDynamic(p) && fm) return Number(fm[2]) * headSize({ ...p, type: fm[1] });
    if (!isDynamic(p) && t === 'tuple') return (p.components || []).reduce((a, c) => a + headSize(c), 0);
    return 32;
  };
  const decodeOne = (p, off, base) => {
    const t = String(p.type);
    let m;
    if ((m = t.match(/^(.*)\[(\d*)\]$/))) {
      const elem = { ...p, type: m[1] };
      let len, start;
      if (m[2] === '') { const ptr = base + Number(toBig(word(off))); len = Number(toBig(word(ptr))); start = ptr + 32; }
      else if (isDynamic(p)) { const ptr = base + Number(toBig(word(off))); len = Number(m[2]); start = ptr; }
      else { len = Number(m[2]); start = off; }
      if (len > 4096) throw new Error('ARRAY_TOO_LONG');
      const vals = [];
      let cur = start;
      for (let i = 0; i < len; i++) { vals.push(decodeOne(elem, cur, start)); cur += headSize(elem); }
      return vals;
    }
    if (t === 'tuple') {
      const start = isDynamic(p) ? base + Number(toBig(word(off))) : off;
      const vals = {};
      let cur = start;
      for (const c of p.components || []) { vals[c.name || `_${Object.keys(vals).length}`] = decodeOne(c, cur, start); cur += headSize(c); }
      return vals;
    }
    if (t === 'string' || t === 'bytes') {
      const ptr = base + Number(toBig(word(off)));
      const len = Number(toBig(word(ptr)));
      if (ptr + 32 + len > dataBuf.length) throw new Error('DYNAMIC_DATA_OUT_OF_BOUNDS');
      const b = dataBuf.subarray(ptr + 32, ptr + 32 + len);
      return t === 'string' ? b.toString('utf8') : '0x' + b.toString('hex');
    }
    const w = word(off);
    if (t === 'address') {
      if (w.subarray(0, 12).some((x) => x !== 0)) throw new Error('DIRTY_ADDRESS_HIGH_BITS');
      return '0x' + w.subarray(12).toString('hex');
    }
    if (t === 'bool') { const v = toBig(w); if (v > 1n) throw new Error('INVALID_BOOL'); return v === 1n; }
    if ((m = t.match(/^uint(\d*)$/))) { const bits = Number(m[1] || 256); const v = toBig(w); if (v >> BigInt(bits)) throw new Error(`UINT${bits}_OVERFLOW`); return v.toString(); }
    if ((m = t.match(/^int(\d*)$/))) { const bits = BigInt(m[1] || 256); let v = toBig(w); if (v >> 255n) v -= 1n << 256n; const lim = 1n << (bits - 1n); if (v >= lim || v < -lim) throw new Error(`INT${bits}_OVERFLOW`); return v.toString(); }
    if ((m = t.match(/^bytes(\d+)$/))) return '0x' + w.subarray(0, Number(m[1])).toString('hex');
    throw new Error(`UNSUPPORTED_ABI_TYPE_${t}`);
  };
  const out = [];
  let off = baseOff;
  for (const p of types) { out.push({ name: p.name || null, type: canonicalAbiType(p), value: decodeOne(p, off, baseOff) }); off += headSize(p); }
  return out;
}

export function decodeChain777111Calldata(calldataHex, toAddress = null) {
  const hex = String(calldataHex || '').toLowerCase().replace(/^0x/, '');
  if (!/^[0-9a-f]*$/.test(hex) || hex.length < 8 || hex.length % 2 !== 0) return { ok: false, errorCode: 'INVALID_CALLDATA_HEX' };
  const selector = '0x' + hex.slice(0, 8);
  const body = Buffer.from(hex.slice(8), 'hex');
  const table = loadChain777111SelectorTable();
  let candidates = table.bySelector.get(selector) || [];
  const toNorm = toAddress ? String(toAddress).toLowerCase() : null;
  const targetContract = toNorm ? SEALED_22_CONTRACTS.find((c) => c.address.toLowerCase() === toNorm) : null;
  if (targetContract) candidates = candidates.filter((c) => c.contractKey === targetContract.key);
  if (!candidates.length) return { ok: false, errorCode: 'SELECTOR_NOT_IN_22_CONTRACT_ABIS', selector, targetContract: targetContract?.key || null, bodyBytes: body.length };
  const attempts = [];
  for (const cand of candidates) {
    try {
      const args = decodeAbiValues(cand.inputs, body, 0);
      const expectStatic = cand.inputs.every((p) => /^(address|bool|u?int\d*|bytes\d+)$/.test(String(p.type)));
      if (expectStatic && body.length !== cand.inputs.length * 32) throw new Error(`STATIC_LENGTH_MISMATCH_${body.length}_vs_${cand.inputs.length * 32}`);
      return { ok: true, selector, contract: cand.contractKey, address: cand.address, signature: cand.signature, stateMutability: cand.stateMutability, walletMutation: !['view', 'pure'].includes(cand.stateMutability), args, alsoMatches: candidates.filter((c) => c !== cand).map((c) => c.contractKey) };
    } catch (e) { attempts.push({ contract: cand.contractKey, signature: cand.signature, error: String(e.message) }); }
  }
  return { ok: false, errorCode: 'ABI_DECODE_FAILED', selector, attempts };
}

const RAILS = ['stripe', 'paypal', 'solana_coin', 'chain_777111'];
const CATEGORIES = ['software', 'property_deed', 'resale_deed', 'citizen_creator_item', 'balcony_video_ad'];
export function checkTwoRegimeRail({ itemCategory = 'software', rail = 'chain_777111', priceCents = 149900n, skuId = 'SW-334', worldCode = '', originalDeedFloorCents = 0n } = {}) {
  const expectedAllowed = itemCategory === 'software' ? RAILS.includes(rail) : (rail === 'solana_coin' || rail === 'chain_777111');
  const engine = evaluateSovereignEconomySettlement({ skuId, worldCode, itemCategory, rail, priceCentsBigInt: BigInt(priceCents), originalDeedFloorCentsBigInt: BigInt(originalDeedFloorCents) });
  return {
    itemCategory, rail, priceCents: String(priceCents),
    regime: itemCategory === 'software' ? 'REGIME_A_4RAIL' : 'REGIME_B_2RAIL',
    ruleExpectsAllowed: expectedAllowed,
    engineAllowed: engine.ok === true,
    engineErrorCode: engine.errorCode || null,
    settledCents: engine.settledCents || null,
    discountPct: engine.discountPct ?? null,
    compliant: expectedAllowed === (engine.ok === true) || (expectedAllowed && engine.errorCode && /FLOOR|MLM|CROWN|SACRED/.test(engine.errorCode)),
    autoSignWallet: engine.autoSignWallet ?? false,
  };
}

export function runRealContract777111(promptText = '', opts = {}) {
  const payload = opts.payload || {};
  const text = stripTrigger(promptText, '@Contract777111');
  const table = loadChain777111SelectorTable();
  const allFns = table.contracts.reduce((a, c) => a + (c.functions?.length || 0), 0);
  const allEvents = table.contracts.reduce((a, c) => a + (c.events?.length || 0), 0);
  const crossShared = [...table.bySelector.entries()].filter(([, v]) => v.length > 1).map(([sel, v]) => ({ selector: sel, signature: v[0].signature, contracts: v.map((x) => x.contractKey) }));
  const selectorTableSha256 = sha256Hex([...table.bySelector.keys()].sort().join(','));

  // Ad-hoc signatures supplied in the prompt / payload: name(type,type)
  const sigInputs = [...(Array.isArray(payload.signatures) ? payload.signatures : []), ...[...text.matchAll(/\b([A-Za-z_]\w*\((?:[a-z0-9\[\](),]*)\))/g)].map((m) => m[1])];
  const computedSelectors = [...new Set(sigInputs)].slice(0, 20).map((sig) => {
    const sel = '0x' + keccakHex(sig).slice(0, 8);
    return { signature: sig, selector: sel, foundIn: (table.bySelector.get(sel) || []).map((x) => x.contractKey) };
  });

  // Calldata decoding
  const toAddr = payload.to || (text.match(/\bto\s*[:=]?\s*(0x[0-9a-fA-F]{40})\b/) || [])[1] || null;
  const calldatas = [...(payload.calldata ? [payload.calldata] : []), ...[...text.matchAll(/\b0x([0-9a-fA-F]{8,})\b/g)].map((m) => '0x' + m[1]).filter((h) => h.length !== 42)];
  const decoded = [...new Set(calldatas)].slice(0, 6).map((cd) => ({ calldataBytes: (cd.length - 2) / 2, ...decodeChain777111Calldata(cd, toAddr) }));
  let decodeInputSource = calldatas.length ? (payload.calldata ? 'PAYLOAD_CALLDATA' : 'PROMPT_CALLDATA') : null;
  if (!decoded.length) {
    // Self-check: encode a real transfer on ProvadiaNativeCoin and round-trip it through the decoder.
    const coin = table.contracts.find((c) => c.key === 'ProvadiaNativeCoin');
    const tf = coin?.functions.find((f) => f.signature === 'transfer(address,uint256)');
    if (tf) {
      const cd = tf.selector + CANONICAL_CHAIN_777111.founderAddress.slice(2).toLowerCase().padStart(64, '0') + (12345n * 10n ** 18n).toString(16).padStart(64, '0');
      decoded.push({ calldataBytes: (cd.length - 2) / 2, selfCheckRoundTrip: true, ...decodeChain777111Calldata(cd, coin.address) });
      decodeInputSource = 'SELF_CHECK_ENCODED_TRANSFER';
    }
  }

  // Two-Regime rail compliance
  const st = payload.settlement || {};
  const railTok = st.rail || (text.match(/\b(stripe|paypal|solana_coin|chain_777111|card)\b/i) || [])[1];
  const catTok = st.itemCategory || (text.match(/\b(software|property_deed|resale_deed|citizen_creator_item|balcony_video_ad)\b/i) || [])[1];
  const priceTok = st.priceCents ?? (text.match(/\b(\d{1,12})\s*cents\b/i) || [])[1];
  const requested = (railTok || catTok) ? checkTwoRegimeRail({ itemCategory: (catTok || 'software').toLowerCase(), rail: (railTok || 'chain_777111').toLowerCase(), priceCents: BigInt(priceTok || 149900), skuId: st.skuId || 'SW-334', worldCode: st.worldCode || '', originalDeedFloorCents: BigInt(st.originalDeedFloorCents || 0) }) : null;
  const matrix = [];
  for (const cat of CATEGORIES) for (const r of RAILS) matrix.push(checkTwoRegimeRail({ itemCategory: cat, rail: r, priceCents: 149900n, skuId: 'SW-334' }));
  const matrixCompliant = matrix.filter((x) => x.compliant).length;

  return {
    trigger: '@Contract777111',
    executor: 'runRealContract777111',
    chainId: CANONICAL_CHAIN_777111.chainIdDec,
    chainIdHex: CANONICAL_CHAIN_777111.chainIdHex,
    readOnly: true,
    signAllowed: false,
    fvr19: 'SIGN_ALLOWED_FALSE_ENFORCED',
    transactionsBroadcast: 0,
    artifactsDir: CHAIN_777111_ARTIFACTS_DIR,
    contractsInRegistry: SEALED_22_CONTRACTS.length,
    contractsWithAbi: table.contracts.filter((c) => c.artifactFound).length,
    bytecodeIntegrityPass: table.contracts.filter((c) => c.bytecodeIntegrityPass).length,
    functionSelectorsComputed: allFns,
    eventTopicsComputed: allEvents,
    uniqueSelectors: table.bySelector.size,
    intraContractCollisions: table.contracts.reduce((a, c) => a + (c.intraContractSelectorCollisions || 0), 0),
    crossContractSharedSelectors: crossShared.length,
    crossContractSharedSample: crossShared.slice(0, 8),
    selectorTableSha256,
    contracts: table.contracts.map((c) => ({ id: c.id, key: c.key, address: c.address, functions: c.functions?.length ?? 0, events: c.events?.length ?? 0, bytecodeIntegrityPass: c.bytecodeIntegrityPass ?? false, sampleSelectors: (c.functions || []).slice(0, 4).map((f) => `${f.selector} ${f.signature}`) })),
    computedSelectors,
    decodeInputSource,
    decodedCalldata: decoded.map((d) => {
      const risk = [];
      if (d.ok && /^approve\(|^increaseAllowance\(|^setApprovalForAll\(/.test(d.signature || '')) {
        const amt = d.args?.find((a) => /^uint/.test(a.type));
        if (amt && BigInt(amt.value) === (1n << 256n) - 1n) risk.push('UNLIMITED_APPROVAL_MAX_UINT256');
        if (/^setApprovalForAll\(/.test(d.signature) && d.args?.find((a) => a.type === 'bool')?.value === true) risk.push('OPERATOR_APPROVAL_FOR_ALL');
      }
      if (d.walletMutation) risk.push('WALLET_MUTATION_REQUIRES_HUMAN_SIGNATURE_OUTSIDE_PROVADIA');
      return { ...d, riskFlags: risk, signAllowed: false };
    }),
    twoRegime: { requested, matrixChecked: matrix.length, matrixCompliant, matrixNonCompliant: matrix.filter((x) => !x.compliant).map((x) => `${x.itemCategory}/${x.rail}`) },
  };
}

// ============================================================================
// 6. @WebXRv66 — session descriptor, comfort/locomotion, stereo rig projection
// ============================================================================
const XR_MODES = new Set(['inline', 'immersive-vr', 'immersive-ar']);
const XR_FEATURES = new Set(['viewer', 'local', 'local-floor', 'bounded-floor', 'unbounded', 'hand-tracking', 'hit-test', 'anchors', 'dom-overlay', 'layers', 'depth-sensing', 'light-estimation', 'plane-detection', 'mesh-detection', 'secondary-views', 'camera-access', 'webgpu']);
const AR_ONLY_FEATURES = new Set(['hit-test', 'dom-overlay', 'light-estimation', 'depth-sensing', 'plane-detection', 'mesh-detection', 'camera-access', 'anchors']);
export const COMFORT_POLICY_V66 = Object.freeze({ maxSmoothMoveMps: 3.0, maxSmoothTurnDegPerSec: 90, snapTurnDegRange: [15, 90], vignetteStrengthRange: [0, 1], minVignetteWhenSmooth: 0.3, maxAccelMps2: 4.0, ipdMmRange: [50, 80], minNearM: 0.01 });

const mat4 = {
  mul(a, b) { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  apply(m, v) { const o = [0, 0, 0, 0]; for (let r = 0; r < 4; r++) o[r] = m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + m[12 + r] * v[3]; return o; },
  det(m) {
    const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m;
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
    const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
    const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    return b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  },
  translate(x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; },
};

// Column-major (WebGL / WebXR XRView.projectionMatrix convention) off-axis frustum from FOV angles.
export function projectionFromFov({ upDeg, downDeg, leftDeg, rightDeg }, near, far) {
  const t = Math.tan((upDeg * Math.PI) / 180), b = Math.tan((downDeg * Math.PI) / 180);
  const l = Math.tan((leftDeg * Math.PI) / 180), r = Math.tan((rightDeg * Math.PI) / 180);
  const xScale = 2 / (l + r), yScale = 2 / (t + b);
  return [
    xScale, 0, 0, 0,
    0, yScale, 0, 0,
    (r - l) * xScale * 0.5, (t - b) * yScale * 0.5, -(far + near) / (far - near), -1,
    0, 0, -(2 * far * near) / (far - near), 0,
  ];
}

function ndcOf(proj, view, p) {
  const clip = mat4.apply(mat4.mul(proj, view), [...p, 1]);
  return [clip[0] / clip[3], clip[1] / clip[3], clip[2] / clip[3]];
}

export function runRealWebXRv66(promptText = '', opts = {}) {
  const payload = opts.payload || {};
  const text = stripTrigger(promptText, '@WebXRv66');
  const num = (re, d) => { const m = text.match(re); return m ? Number(m[1]) : d; };
  const inputSource = (payload.session || payload.rig || payload.comfort) ? 'PAYLOAD_DESCRIPTOR' : (/ipd|fov|immersive|snap|vignette|near|far/i.test(text) ? 'PROMPT_PARAMETERS' : 'DEFAULT_V66_REFERENCE_RIG');

  // --- Session descriptor ---
  const session = payload.session || {
    mode: (text.match(/\b(inline|immersive-vr|immersive-ar)\b/i) || [])[1]?.toLowerCase() || 'immersive-vr',
    requiredFeatures: (text.match(/required\s*[:=]\s*\[?([\w\s,-]+)\]?/i) || [])[1]?.split(/[\s,]+/).filter(Boolean) || ['local-floor'],
    optionalFeatures: (text.match(/optional\s*[:=]\s*\[?([\w\s,-]+)\]?/i) || [])[1]?.split(/[\s,]+/).filter(Boolean) || ['bounded-floor', 'hand-tracking', 'layers'],
  };
  const sIssues = [];
  const req = session.requiredFeatures || [];
  const optF = session.optionalFeatures || [];
  if (!XR_MODES.has(session.mode)) sIssues.push({ severity: 'error', code: 'INVALID_SESSION_MODE', detail: String(session.mode) });
  for (const f of [...req, ...optF]) if (!XR_FEATURES.has(f)) sIssues.push({ severity: 'error', code: 'UNKNOWN_FEATURE_DESCRIPTOR', detail: f });
  for (const f of req) if (optF.includes(f)) sIssues.push({ severity: 'warning', code: 'FEATURE_BOTH_REQUIRED_AND_OPTIONAL', detail: f });
  if (session.mode === 'immersive-vr') for (const f of req) if (AR_ONLY_FEATURES.has(f)) sIssues.push({ severity: 'error', code: 'AR_ONLY_FEATURE_REQUIRED_IN_VR', detail: `${f} required → requestSession rejects on VR-only devices` });
  if (session.mode === 'inline') for (const f of req) if (!['viewer', 'local'].includes(f)) sIssues.push({ severity: 'error', code: 'INLINE_SESSION_IMMERSIVE_FEATURE', detail: f });
  if ([...req, ...optF].includes('dom-overlay') && !session.domOverlay?.root) sIssues.push({ severity: 'error', code: 'DOM_OVERLAY_ROOT_MISSING', detail: 'dom-overlay requires domOverlay: { root }' });
  if (session.mode !== 'inline' && !['local', 'local-floor', 'bounded-floor', 'unbounded'].some((f) => req.includes(f) || optF.includes(f))) sIssues.push({ severity: 'warning', code: 'NO_TRACKED_REFERENCE_SPACE', detail: 'only viewer space available' });

  // --- Comfort & locomotion ---
  const comfort = payload.comfort || {
    locomotion: (text.match(/\b(teleport|smooth)\b/i) || [])[1]?.toLowerCase() || 'teleport',
    moveSpeedMps: num(/speed\s*[:=]?\s*(\d+(?:\.\d+)?)\s*m\/?s/i, 2.0),
    snapTurnDeg: num(/snap(?:\s*turn)?\s*[:=]?\s*(\d+(?:\.\d+)?)/i, 30),
    smoothTurnDegPerSec: num(/turn\s*[:=]?\s*(\d+(?:\.\d+)?)\s*deg\/s/i, 0),
    vignetteStrength: num(/vignette\s*[:=]?\s*(\d*\.?\d+)/i, 0.5),
    vignetteInnerRadius: num(/inner\s*[:=]?\s*(\d*\.?\d+)/i, 0.55),
    vignetteOuterRadius: num(/outer\s*[:=]?\s*(\d*\.?\d+)/i, 0.9),
    accelMps2: num(/accel(?:eration)?\s*[:=]?\s*(\d+(?:\.\d+)?)/i, 2.0),
  };
  const P = COMFORT_POLICY_V66;
  const cIssues = [];
  const smooth = comfort.locomotion === 'smooth';
  if (smooth && comfort.moveSpeedMps > P.maxSmoothMoveMps) cIssues.push({ severity: 'error', code: 'SMOOTH_SPEED_TOO_HIGH', detail: `${comfort.moveSpeedMps} m/s > ${P.maxSmoothMoveMps}` });
  if (comfort.smoothTurnDegPerSec > P.maxSmoothTurnDegPerSec) cIssues.push({ severity: 'error', code: 'SMOOTH_TURN_TOO_FAST', detail: `${comfort.smoothTurnDegPerSec}°/s > ${P.maxSmoothTurnDegPerSec}` });
  if (comfort.snapTurnDeg && (comfort.snapTurnDeg < P.snapTurnDegRange[0] || comfort.snapTurnDeg > P.snapTurnDegRange[1])) cIssues.push({ severity: 'warning', code: 'SNAP_TURN_OUT_OF_RANGE', detail: `${comfort.snapTurnDeg}° not in [${P.snapTurnDegRange}]` });
  if (comfort.snapTurnDeg && 360 % comfort.snapTurnDeg !== 0) cIssues.push({ severity: 'info', code: 'SNAP_TURN_NOT_360_DIVISOR', detail: `${360 / comfort.snapTurnDeg} steps per revolution` });
  if (comfort.vignetteStrength < P.vignetteStrengthRange[0] || comfort.vignetteStrength > P.vignetteStrengthRange[1]) cIssues.push({ severity: 'error', code: 'VIGNETTE_STRENGTH_OUT_OF_RANGE', detail: String(comfort.vignetteStrength) });
  if (!(comfort.vignetteInnerRadius < comfort.vignetteOuterRadius)) cIssues.push({ severity: 'error', code: 'VIGNETTE_RADII_INVERTED', detail: `inner ${comfort.vignetteInnerRadius} >= outer ${comfort.vignetteOuterRadius}` });
  if (smooth && comfort.vignetteStrength < P.minVignetteWhenSmooth) cIssues.push({ severity: 'warning', code: 'SMOOTH_LOCOMOTION_WEAK_VIGNETTE', detail: `${comfort.vignetteStrength} < ${P.minVignetteWhenSmooth}` });
  if (smooth && comfort.accelMps2 > P.maxAccelMps2) cIssues.push({ severity: 'warning', code: 'ACCELERATION_TOO_HIGH', detail: `${comfort.accelMps2} m/s² > ${P.maxAccelMps2}` });
  const timeToMaxSpeedSec = comfort.accelMps2 > 0 ? round(comfort.moveSpeedMps / comfort.accelMps2, 4) : 0;

  // --- Stereo rig ---
  const rigIn = payload.rig || {};
  const ipdMm = Number(rigIn.ipdMm ?? num(/ipd\s*[:=]?\s*(\d+(?:\.\d+)?)\s*mm/i, 63));
  const near = Number(rigIn.near ?? num(/near\s*[:=]?\s*(\d*\.?\d+)/i, 0.1));
  const far = Number(rigIn.far ?? num(/far\s*[:=]?\s*(\d+(?:\.\d+)?)/i, 1000));
  const symFov = num(/fov\s*[:=]?\s*(\d+(?:\.\d+)?)/i, null);
  const eyeFov = rigIn.fovDeg || null;
  const defaultEye = (side) => (symFov ? { upDeg: symFov / 2, downDeg: symFov / 2, leftDeg: symFov / 2, rightDeg: symFov / 2 } : (side === 'left' ? { upDeg: 45, downDeg: 50, leftDeg: 50, rightDeg: 42 } : { upDeg: 45, downDeg: 50, leftDeg: 42, rightDeg: 50 }));
  const fovL = eyeFov?.left || eyeFov || defaultEye('left');
  const fovR = eyeFov?.right || (eyeFov && !eyeFov.left ? { ...eyeFov, leftDeg: eyeFov.rightDeg, rightDeg: eyeFov.leftDeg } : defaultEye('right'));
  const rIssues = [];
  if (ipdMm < P.ipdMmRange[0] || ipdMm > P.ipdMmRange[1]) rIssues.push({ severity: 'warning', code: 'IPD_OUTSIDE_ADULT_RANGE', detail: `${ipdMm}mm` });
  if (!(near > 0 && far > near)) rIssues.push({ severity: 'error', code: 'INVALID_CLIP_PLANES', detail: `near ${near} far ${far}` });
  if (near < P.minNearM) rIssues.push({ severity: 'warning', code: 'NEAR_PLANE_TOO_SMALL_DEPTH_PRECISION', detail: `${near} m` });
  for (const [side, f] of [['left', fovL], ['right', fovR]]) for (const k of ['upDeg', 'downDeg', 'leftDeg', 'rightDeg']) if (!(f[k] > 0 && f[k] < 89.9)) rIssues.push({ severity: 'error', code: 'FOV_ANGLE_OUT_OF_RANGE', detail: `${side}.${k}=${f[k]}` });
  const halfIpdM = ipdMm / 2000;
  const eyes = {};
  const checks = [];
  if (!rIssues.some((x) => x.severity === 'error')) {
    for (const [side, f, sign] of [['left', fovL, -1], ['right', fovR, 1]]) {
      const proj = projectionFromFov(f, near, far);
      const view = mat4.translate(-sign * halfIpdM, 0, 0); // inverse of eye pose translation
      // Frustum edge checks: point on the right edge of the near plane must map to NDC x = +1, etc.
      const tr = Math.tan((f.rightDeg * Math.PI) / 180), tl = Math.tan((f.leftDeg * Math.PI) / 180);
      const tu = Math.tan((f.upDeg * Math.PI) / 180), td = Math.tan((f.downDeg * Math.PI) / 180);
      const d = 2.0;
      const eyeX = sign * halfIpdM;
      const ndcRight = ndcOf(proj, view, [eyeX + d * tr, 0, -d])[0];
      const ndcLeft = ndcOf(proj, view, [eyeX - d * tl, 0, -d])[0];
      const ndcTop = ndcOf(proj, view, [eyeX, d * tu, -d])[1];
      const ndcBottom = ndcOf(proj, view, [eyeX, -d * td, -d])[1];
      const zNear = ndcOf(proj, view, [eyeX, 0, -near])[2];
      const zFar = ndcOf(proj, view, [eyeX, 0, -far])[2];
      const det = mat4.det(proj);
      const supplied = payload.matrices?.[side];
      const suppliedMaxAbsErr = Array.isArray(supplied) && supplied.length === 16 ? Math.max(...supplied.map((v, i) => Math.abs(Number(v) - proj[i]))) : null;
      const err = Math.max(Math.abs(ndcRight - 1), Math.abs(ndcLeft + 1), Math.abs(ndcTop - 1), Math.abs(ndcBottom + 1), Math.abs(zNear + 1), Math.abs(zFar - 1));
      checks.push({ eye: side, edgeAndDepthMaxAbsError: Number(err.toExponential(3)), pass: err < 1e-6 && Math.abs(det) > 1e-12 && (suppliedMaxAbsErr == null || suppliedMaxAbsErr < 1e-5), suppliedMatrixMaxAbsError: suppliedMaxAbsErr });
      eyes[side] = {
        fovDeg: f,
        horizontalFovDeg: round(f.leftDeg + f.rightDeg, 4), verticalFovDeg: round(f.upDeg + f.downDeg, 4),
        projectionMatrixColumnMajor: proj.map((v) => round(v, 9)), viewMatrixColumnMajor: view.map((v) => round(v, 9)),
        determinant: Number(det.toExponential(6)),
        ndc: { right: round(ndcRight, 9), left: round(ndcLeft, 9), top: round(ndcTop, 9), bottom: round(ndcBottom, 9), zNear: round(zNear, 9), zFar: round(zFar, 9) },
      };
    }
    // Binocular overlap & disparity
    const overlapDeg = round(Math.min(fovL.rightDeg, fovR.rightDeg) + Math.min(fovL.leftDeg, fovR.leftDeg), 4);
    const totalHFovDeg = round(Math.max(fovL.leftDeg, fovR.leftDeg) + Math.max(fovL.rightDeg, fovR.rightDeg), 4);
    const disparity = [0.5, 1, 2, 10, 100].map((z) => {
      const pL = ndcOf(projectionFromFov(fovL, near, far), mat4.translate(halfIpdM, 0, 0), [0, 0, -z]);
      const pR = ndcOf(projectionFromFov(fovR, near, far), mat4.translate(-halfIpdM, 0, 0), [0, 0, -z]);
      return { distanceM: z, ndcDisparityX: round(pL[0] - pR[0], 6), vergenceAngleDeg: round((2 * Math.atan(halfIpdM / z) * 180) / Math.PI, 5) };
    });
    const disparityMonotonic = disparity.every((x, i) => i === 0 || (x.ndcDisparityX < disparity[i - 1].ndcDisparityX && x.vergenceAngleDeg < disparity[i - 1].vergenceAngleDeg));
    checks.push({ eye: 'binocular', disparityStrictlyDecreasingWithDistance: disparityMonotonic, pass: disparityMonotonic });
    eyes.binocular = { overlapDeg, totalHorizontalFovDeg: totalHFovDeg, disparity, disparityMonotonic };
  }
  const errorsCount = [...sIssues, ...cIssues, ...rIssues].filter((x) => x.severity === 'error').length + checks.filter((c) => !c.pass).length;
  return {
    trigger: '@WebXRv66',
    executor: 'runRealWebXRv66',
    inputSource,
    session: { descriptor: session, issues: sIssues, valid: !sIssues.some((x) => x.severity === 'error') },
    comfort: { params: comfort, policy: P, timeToMaxSpeedSec, issues: cIssues, valid: !cIssues.some((x) => x.severity === 'error') },
    stereoRig: { ipdMm, near, far, issues: rIssues, eyes, projectionChecks: checks, matricesVerified: checks.length === 3 && checks.every((c) => c.pass) },
    errorsCount,
    verdict: errorsCount === 0 ? 'XR_DESCRIPTOR_VALID' : 'XR_DESCRIPTOR_ISSUES_FOUND',
  };
}

export const LEGACY6_EXECUTORS = Object.freeze({
  '/polyglot': runRealPolyglotAnalyzer,
  '/simplify': runRealSimplify,
  '@Canvas240': runRealCanvas240Audit,
  '@ChroniclesDirector': runRealChroniclesDirector,
  '@Contract777111': runRealContract777111,
  '@WebXRv66': runRealWebXRv66,
});
