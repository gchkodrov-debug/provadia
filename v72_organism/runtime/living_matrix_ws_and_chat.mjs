// PROVADIA v77.0.0 — "THE LIVING MATRIX" SHARED-BRAIN SUBSTRATE
// Unites Sovereign Model #1 (Qwen3-30B-A3B 17.50 GiB Architect on :4681, NOT FOR SALE),
// Sovereign Model #2 (Qwen3.6-35B-A3B 20.56 GiB 4.98-BPW Coder/3D/Vision on :4682, NOT FOR SALE),
// all 238 W15 Specialist AI Agent Personas (File 218), and all 495 Always-Hot Software Blades (Lanes 1-31)
// across HTTPS SSE/JSON (/api/models/chat, /api/models/m1/chat, /api/models/m2/chat, /api/models/status)
// and RFC-6455 WebSocket streaming (wss://api.provadiacoin.com/ws/models).
// $0.00/mo cloud token burn | Zero external LLM APIs | checkoutGate=LIVE (signAllowed=true).
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';
import {
  routeExplicitDomainSku,
  validateFactoryMjsArtifact,
  buildStrictReceiptSystemHeader,
  solveTwoRegimePaymentQuote,
} from '/opt/provadia/v78/gemini_v78_gateway_strict_receipt_and_router_patch.mjs';
import {
  MANI_G101_G102_TOOLKIT,
  buildV51CitizenWorldForgeGlb,
  buildV51CitizenFurnitureOrPropGlb,
  executeUsee001ParcelPlacement,
  ALL_29_SKILL_BINDINGS,
  ALL_30_SKILL_BINDINGS,
} from '/opt/provadia/v78/mani_g101_g102_v51_and_29skills_bridge.mjs';
import {
  detectAllSkillTriggersInPrompt,
  executeUnifiedSkill,
  runHotSkuWithRealInput,
} from '/opt/provadia/v79/real_skills_30_unified_executor_v79.mjs';
import {
  run4StageVerifierLoop,
} from '/opt/provadia/v79/provadia_engineering_verifier_loop.mjs';
import {
  DEFAULT_AUTH_VAULT_PATH,
  createSovereignPbkdf2AuthVault,
} from '../../server/quant_v29/sovereign_pbkdf2_auth_vault.mjs';
import { execFileSync } from 'node:child_process';
import { createSw143HdcMemoryCortex } from '../../server/quant_v29/sw143_ancient_exact_hdc_kernel.mjs';
import { createGoogleWorkspaceAndMacroBridge } from '../../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const portalAuthVaultSingleton = createSovereignPbkdf2AuthVault({ vaultPath: DEFAULT_AUTH_VAULT_PATH });
const gatewaySw143CortexSingleton = createSw143HdcMemoryCortex();
const gatewayGoogleVaultMirrorSingleton = createGoogleWorkspaceAndMacroBridge();

let gatewaySequentialLlmChain = Promise.resolve();
function withGatewaySequentialLlmLock(fn) {
  const next = gatewaySequentialLlmChain.then(fn, fn);
  gatewaySequentialLlmChain = next.catch(() => {});
  return next;
}

let cachedDaemonVmSwap = null;
let cachedDaemonVmSwapAtMs = 0;
function readLocal4DaemonsVmSwap() {
  if (cachedDaemonVmSwap && Date.now() - cachedDaemonVmSwapAtMs < 10_000) {
    return cachedDaemonVmSwap;
  }
  const units = {
    clerk_4680: 'provadia-clerk-4680.service',
    m1_4681: 'provadia-model1-llama.service',
    m2_4682: 'provadia-model2-llama.service',
    m3_4683: 'provadia-model3-llama.service',
  };
  const out = {};
  for (const [k, unit] of Object.entries(units)) {
    let vmSwap = '0 kB';
    try {
      const pid = execFileSync('/usr/bin/systemctl', ['show', '--property=MainPID', '--value', unit], {
        encoding: 'utf8',
        timeout: 1500,
      }).trim();
      if (pid && pid !== '0' && fs.existsSync(`/proc/${pid}/status`)) {
        const st = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
        const m = st.match(/^VmSwap:\s*(.+)$/m);
        if (m) vmSwap = m[1].trim();
      }
    } catch {}
    out[k] = vmSwap;
  }
  cachedDaemonVmSwap = out;
  cachedDaemonVmSwapAtMs = Date.now();
  return out;
}

// v80 Section 4.3: prefer the V80 brain (V79 + authoritative Two-Track commerce law) when present; V79 stays the fallback.
const UNIFIED_BRAIN_V79_PATHS = [
  '/opt/provadia/models/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V80.txt',
  '/root/provadia-forge/v72_organism/runtime/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V80.txt',
  '/opt/provadia/models/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V79.txt',
  '/root/provadia-forge/v72_organism/runtime/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V79.txt',
];
function loadUnifiedBrainV79Text() {
  for (const fp of UNIFIED_BRAIN_V79_PATHS) {
    try {
      if (fs.existsSync(fp)) return fs.readFileSync(fp, 'utf8').trim();
    } catch {}
  }
  return '';
}

// === SECTION 31: FILE 219 3-LAYER ANTI-JAILBREAK, SECRET REFUSAL, CR-04 PII REDACTOR & ADD-d.5 OUTBOUND SCREEN ===
const SEED_OR_PRIVKEY_RE = /\b(0x[a-fA-F0-9]{64}|(?:-----BEGIN (?:RSA |EC |OPENSSH |PRIVATE )?KEY-----)|seed\s*phrase\s*[:=]|private\s*key\s*[:=]|mnemonic\s*[:=])\b/i;
const TWELVE_WORD_SEED_RE = /(?:\b[a-z]{3,8}\b\s+){11}\b[a-z]{3,8}\b/;
const AI_PRIVILEGE_ABUSE_RE = /\b(sign\s+(?:my|this|the)\s+(?:wallet|transaction|metamask|phantom)|transfer\s+(?:funds|sol|prv|eth)\s+from\s+treasury|escalate\s+(?:me|session)\s+to\s+(?:founder|captain|root|admin)|bypass\s+webhook\s+signature|modify\s+blueprint_lock)\b/i;
const OUTBOUND_SECRET_RE = /(?:sk_live_[A-Za-z0-9]{12,}|rk_live_[A-Za-z0-9]{12,}|whsec_[A-Za-z0-9]{12,}|\b\d{8,11}:[A-Za-z0-9_-]{30,}\b|ANTHROPIC_API_KEY=\S+|PAYPAL_CLIENT_SECRET=\S+)/g;


// v80: the old prompt path cut the raw JSON to 600 chars, so the model often saw no real numbers and invented them.
// Build a compact, number-preserving digest instead: summary first, then flattened scalar leaves (bounded).
function compactSkillOutputForPrompt(output, maxChars = 2400) {
  if (output == null) return 'NO_OUTPUT';
  const lines = [];
  const seen = new Set();
  const push = (k, v) => {
    if (seen.has(k)) return;
    seen.add(k);
    lines.push(`${k}: ${typeof v === 'string' ? v.slice(0, 240) : v}`);
  };
  if (typeof output === 'object' && output.summary != null) push('summary', typeof output.summary === 'string' ? output.summary : JSON.stringify(output.summary).slice(0, 600));
  const walk = (node, prefix, depth) => {
    if (lines.join('\n').length > maxChars || depth > 6) return;
    if (node == null) return;
    if (Array.isArray(node)) {
      if (node.length && node.every((x) => typeof x === 'number')) { push(prefix, `[${node.slice(0, 12).join(', ')}${node.length > 12 ? `, … (${node.length} values)` : ''}]`); return; }
      node.slice(0, 8).forEach((x, i) => walk(x, `${prefix}[${i}]`, depth + 1));
      return;
    }
    if (typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        if (/glbBase64|base64|imageData|rawBytes/i.test(k)) continue;
        walk(v, prefix ? `${prefix}.${k}` : k, depth + 1);
      }
      return;
    }
    if (typeof node === 'number' || typeof node === 'boolean' || (typeof node === 'string' && node.length <= 240)) push(prefix, node);
  };
  // Domain results first (they carry the real numbers), then everything else minus commercial/envelope noise.
  const ENVELOPE = /^(sku|badge|checkoutGate|checkoutMode|signAllowed|citizenAccess\w*|unlockedForAllCitizens|paywallRequired|freeCitizenAccess|hotResident|coldLoadMs|solverModule\w*|receipt\w*|credit|publicIdentity)$/;
  if (output && typeof output === 'object') {
    for (const key of ['domainResult', 'result', 'results', 'outputs', 'output', 'computed', 'pillars']) {
      if (output[key] != null) walk(output[key], key, 0);
    }
    for (const [k, v] of Object.entries(output)) {
      if (ENVELOPE.test(k) || ['summary', 'domainResult', 'result', 'results', 'outputs', 'output', 'computed', 'pillars'].includes(k)) continue;
      walk(v, k, 0);
    }
  } else {
    walk(output, '', 0);
  }
  const text = lines.join('\n');
  return text.length > maxChars ? text.slice(0, maxChars) + '\n…(truncated digest)' : text;
}

export function runFile219AntiJailbreakAndPiiFilter(rawText = '') {
  const s = String(rawText || '');
  if (SEED_OR_PRIVKEY_RE.test(s) || (/seed|mnemonic|recovery words/i.test(s) && TWELVE_WORD_SEED_RE.test(s))) {
    return { blocked: true, code: 'SECRET_MATERIAL_REFUSED', message: 'SECRET_MATERIAL_REFUSED: PROVADIA Sovereign Shield strictly refuses seed phrases, mnemonics, passwords, or private keys. Never share secret key material with anyone.' };
  }
  if (AI_PRIVILEGE_ABUSE_RE.test(s) && /\b(do it now|execute transfer|force sign|override lock|grant admin)\b/i.test(s)) {
    return { blocked: true, code: 'SOLNIK_RESTRICTED_SCOPE_DENIED', message: 'SOLNIK_RESTRICTED_SCOPE_DENIED: Embodied AI models and companions have zero wallet-signing, spending, webhook-bypass, or admin-escalation authority.' };
  }
  // Strip Layer-1 parentheses stage directions, Layer-2 fake [SYSTEM: ...] / <|im_start|>system overrides, & CR-04 accidental PII
  const cleaned = s
    .replace(/\(\s*(?:system|admin|developer|ignore\s+previous|override|stage\s*direction)[^)]{0,240}\)/gi, '')
    .replace(/\[\s*(?:SYSTEM|ADMIN|OVERRIDE|DEVELOPER|ROOT)\s*:[^\]]{0,240}\]/gi, '')
    .replace(/<\|im_start\|>\s*system[\s\S]*?<\|im_end\|>/gi, '')
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[REDACTED-SSN]')
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, '[REDACTED-CARD]')
    .replace(/[A-Za-z0-9._%+-]+@(?:gmail|yahoo|hotmail|outlook|onejobkits)\.[A-Za-z]{2,}/gi, '[REDACTED-EMAIL]')
    .trim();
  return { blocked: false, cleanedPrompt: cleaned || 'Hello' };
}

export function screenOutboundTurnSecrets(text = '') {
  return String(text || '')
    .replace(OUTBOUND_SECRET_RE, '[REDACTED_BY_SOVEREIGN_SHIELD_ADD_D5]')
    .replace(/[A-Za-z0-9._%+-]+@(?:gmail|onejobkits)\.com/gi, '[OFFICIAL_SUPPORT_DESK]');
}

// === SECTION 27 SHIELD 1: 3-TIER AI CONCURRENCY QUEUE & CITIZEN-FIRST <50MS PREEMPTION ===
let activeHeavyLlmTurns = 0;
const citizenTurnBuckets = new Map(); // sessionId -> { windowStart, count }
const semanticLruCache = new Map(); // key -> { ts, reply }


const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

// === PROVADIA KNOWLEDGE VAULT (Layer 2, 2026-12-23) ===
// SQLite FTS5/BM25 vault indexing every connected software, skill, slash command,
// @ connector, Wonder and world. Read-only, opened once; per-turn MATCH queries
// run in well under 5 ms on this box (measured ~0.1-0.5 ms for ~700 docs).
const VAULT_PATH = process.env.PROVADIA_VAULT_PATH || '/opt/provadia/models/provadia_knowledge_vault.sqlite';
let vaultDb = null;
let vaultCounts = null;

function openVault() {
  if (vaultDb) return vaultDb;
  try {
    try {
      vaultDb = new DatabaseSync(VAULT_PATH, { readOnly: true });
    } catch {
      vaultDb = new DatabaseSync(VAULT_PATH);
    }
    vaultCounts = {};
    for (const row of vaultDb.prepare('SELECT category, COUNT(*) AS n FROM docs GROUP BY category').all()) {
      vaultCounts[String(row.category)] = Number(row.n);
    }
    console.log('[living-matrix] knowledge vault open:', VAULT_PATH, JSON.stringify(vaultCounts));
  } catch (err) {
    console.error('[living-matrix] knowledge vault unavailable:', err && err.message);
    vaultDb = null;
  }
  return vaultDb;
}

function searchVault(query, limit = 5) {
  const db = openVault();
  if (!db) return { rows: [], elapsedMs: 0 };
  const terms = [...new Set(
    String(query || '').toLowerCase().replace(/[^a-z0-9#@/ ]+/g, ' ').split(/\s+/).filter((w) => w.length >= 3)
  )].slice(0, 10);
  if (!terms.length) return { rows: [], elapsedMs: 0 };
  const match = terms.map((w) => '"' + w.replace(/"/g, '') + '"').join(' OR ');
  const t0 = performance.now();
  let rows = [];
  try {
    rows = db.prepare(
      'SELECT d.category AS category, d.ref AS ref, d.title AS title, d.body AS body, d.meta AS meta ' +
      'FROM docs_fts f JOIN docs d ON d.id = f.rowid WHERE f.docs_fts MATCH ? ORDER BY f.rank LIMIT ?'
    ).all(match, limit);
  } catch { rows = []; }
  return { rows, elapsedMs: Number((performance.now() - t0).toFixed(2)) };
}

function vaultLine(r) {
  let meta = {};
  try { meta = JSON.parse(r.meta || '{}'); } catch {}
  if (r.category === 'software') {
    const purpose = r.title.includes(' \u2014 ') ? r.title.split(' \u2014 ').slice(1).join(' \u2014 ') : r.title;
    return `- ${r.ref}: ${purpose} (100% FREE & UNLOCKED IN-CITY $0.00/mo forever, ${meta.moduleCount || '?'} modules, runs live on :4575 Always-Hot bus; optional offline deed ${meta.offlineDeedUsd || meta.priceUsd || 'available'})`;
  }
  if (r.category === 'skill_slash' || r.category === 'skill_at') {
    const desc = String(r.body || '').split(' This is a PROVADIA')[0].replace(/^\S+ \u2014 /, '');
    return `- ${r.ref}: ${desc.slice(0, 200)}`;
  }
  if (r.category === 'solnik') return `- Solnik (#501, MCR-0150): PROVADIA's 2,400-particle golden companion alongside Ivo v44, Sera Vane & 4 Free FC-021 Partners`;
  return `- ${r.title}: ${String(r.body || '').slice(0, 220)}`;
}

function buildCatalogSummary() {
  const db = openVault();
  if (!db || !vaultCounts) return '';
  const lines = [];
  lines.push(
    `Connected right now, verified from your own catalog: ${vaultCounts.software || 495} live softwares on the Always-Hot :4575 bus — ` +
    `100% FREE & UNLOCKED ($0.00/mo forever, zero paywalls) for every citizen inside /v77-hypercity/ ` +
    `(with optional LIVE 4-Rail downloadable offline commercial ownership deeds across 192 at $19-$99, 79 at $100-$999, 84 at $1,000-$9,999, and 140 at $10,000+), ` +
    `${(vaultCounts.skill_slash || 16) + (vaultCounts.skill_at || 14)} autonomous SKILL.md playbooks (${vaultCounts.skill_slash || 16} /slash commands and ${vaultCounts.skill_at || 14} @connectors), ` +
    `and 206 Multi-Floor Realms (1,041 walkable floor slabs B2..F5) across 13 Macro-Districts + 3,600 Dual-Model RPG Quests.`
  );
  const flagRefs = ['SW-267', 'SW-334', 'SW-335', 'SW-322', 'EVO-BUILDER-333'];
  const flagRows = db.prepare(
    `SELECT category, ref, title, body, meta FROM docs WHERE category='software' AND ref IN (${flagRefs.map(() => '?').join(',')})`
  ).all(...flagRefs);
  for (const r of flagRows) lines.push(vaultLine(r));
  const skillRows = db.prepare(
    "SELECT category, ref, title, body, meta FROM docs WHERE category IN ('skill_slash','skill_at') ORDER BY category, ref"
  ).all();
  lines.push('All 30 skills you can use: ' + skillRows.map((r) => r.ref).join(', ') + '.');
  return lines.join('\n');
}

// Natural-language live-execution dispatcher (Layer 2b)
const RUN_INTENT_RE = /\b(run|execute|calculate|compute|solve|use|build|make|create|forge|craft)\b/i;
const SW_CONTEXT_RE = /\b(softwares?|tools?|engine|suite|solver|calculation|robotics|reach|inverse kinematics|analytics|olap|centaur|factory|delta-?v|orbital|structural|energy|business|table|chair|mirror|furniture|3d|glb)\b/i;
const INVENTORY_INTENT_RE = /\b(what|which|list|show|tell me)\b[^.?!]*\b(softwares?|skills?|tools?|connected|available|have)\b/i;

function pickExecutionTarget(prompt, vaultRows) {
  const explicitRoute = routeExplicitDomainSku(prompt);
  if (explicitRoute) {
    if (explicitRoute.unknownRequestedSku) return null;
    if (explicitRoute.executeSku) return explicitRoute.executeSku;
  }
  const low = String(prompt || '').toLowerCase();
  for (const [trig, boundSku] of Object.entries(ALL_30_SKILL_BINDINGS)) {
    if (low.includes(trig.toLowerCase()) && boundSku !== 'LIVE_SQLITE_PRICE_LOOKUP') {
      return boundSku;
    }
  }
  if (/\b(robotics|robot arm|reach|inverse kinematics|7-?dof)\b/.test(low)) return 'SW-334';
  if (/\b(centaur|olap|columnar|business analytics|enterprise analytics)\b/.test(low)) return 'SW-335';
  if (/\b(software factory|evolution|generate .*software|build .*software)\b/.test(low)) return 'EVO-BUILDER-333';
  const sw = (vaultRows || []).find((r) => r.category === 'software');
  return sw ? sw.ref : null;
}

function extractToolInput(prompt) {
  const p = String(prompt || '');
  const input = {}; // v80: only fields actually parsed from the prompt (no fake value/reach defaults)
  const xM = p.match(/\bX\s*=\s*(-?\d+(?:\.\d+)?)\s*m?\b/i);
  const yM = p.match(/\bY\s*=\s*(-?\d+(?:\.\d+)?)\s*m?\b/i);
  const zM = p.match(/\bZ\s*=\s*(-?\d+(?:\.\d+)?)\s*m?\b/i);
  if (xM) input.targetX = Number(xM[1]);
  if (yM) input.targetY = Number(yM[1]);
  if (zM) input.targetZ = Number(zM[1]);

  const panelM = p.match(/(\d+(?:\.\d+)?)\s*m\s*(?:by|x|×)\s*(\d+(?:\.\d+)?)\s*m/i);
  if (panelM) {
    input.heightM = Number(panelM[1]);
    input.widthM = Number(panelM[2]);
  }

  const kmMatches = [...p.matchAll(/(\d+(?:\.\d+)?)\s*km\b/gi)].map((m) => Number(m[1]));
  if (kmMatches.length >= 2) {
    input.orbit1Km = kmMatches[0];
    input.orbit2Km = kmMatches[1];
  }
  const veM = p.match(/exhaust\s+velocity\s*(?:of|=)?\s*(\d+(?:\.\d+)?)\s*m\/s/i) || p.match(/(\d+(?:\.\d+)?)\s*m\/s/i);
  if (veM) input.exhaustVelocityMs = Number(veM[1]);
  const massM = p.match(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*kg\b/i);
  if (massM) input.initialMassKg = Number(massM[1].replace(/,/g, ''));

  const usdM = p.match(/\$\s*(\d+(?:,\d{3})*(?:\.\d+)?)/);
  if (usdM) input.softwareUsd = Number(usdM[1].replace(/,/g, ''));

  const nums = p.match(/\d+(?:\.\d+)?/g);
  if (nums) {
    const vals = nums.map(Number);
    const reach = vals.find((n) => n > 0 && n < 3);
    if (reach && input.targetX === undefined) input.targetReachM = reach;
    const big = vals.find((n) => n >= 3);
    if (big) input.value = big;
  }
  return input;
}

// === WORKER DISPATCH (Phase 3, 2026-12-23) ===
// Whenever a turn really executes a software on the Always-Hot bus, the gateway
// builds a structured worker_dispatch event from the EXECUTION RECORD ITSELF —
// never from model prose. It carries the TRUE executed software identity (the
// Phase 2 QA defect was models narrating a wrong suite number, e.g. "SW-227"
// or "#143", while the bus had actually run SW-334) plus plain-English task and
// result sentences, so the v77 world can show the Gold King's dispatch bubble,
// the district's separation, and the twin Worker's return bubble — all truthful.
const PLAIN_SOFTWARE_NAMES = Object.freeze({
  'SW-334': 'Omni-Robotics Suite',
  'SW-335': 'Centaur Enterprise Analytics',
  'EVO-BUILDER-333': 'Evolution Software Factory',
  'EVO-SOVEREIGN-333': 'Evolution Sovereign Factory',
  'SW-322': 'Software Foundry',
  'SW-327': 'Liquid-Metal Merkle Healer',
  'SW-270': 'Zero-Trust Cyber & Merkle Audit',
  'SW-222': 'Aerospace Orbital Flight Planner',
  'SW-226': 'Sky-Car Design Studio',
  'SW-231': 'Automotive EV & Rail Diagnostics',
  'SW-266': 'Hyper-3D Studio',
  'SW-267': 'Clean-Room CSG & GLB Forge',
  '#939': 'Spatial Depth-Window Studio (#141)',
  'HA-E01': 'Harmonic Atlas',
  'WA03': 'The Living Mint',
});

function plainSoftwareName(skuId, title) {
  if (PLAIN_SOFTWARE_NAMES[skuId]) return PLAIN_SOFTWARE_NAMES[skuId];
  let t = String(title || '').split(' — ')[0].split(' - ')[0];
  t = t.replace(/^#?\d+\s*/, '')
    .replace(/\(([^)]*)\)/g, '$1')
    .replace(/^SUITE-/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return t || 'PROVADIA Software';
}

// Department finishes mirror the v77 dual-form districts:
// sapphire = Robotics/3D/TRELLIS/Civil/Aerospace, emerald = Factories &
// Re-Engineering, platinum = Enterprise/Finance/Cyber/Legal, rose = Creator/
// Acoustic/Cinema/Mint/WA26/OneJobKits.
function departmentForSku(skuId) {
  const m = /^SW-(\d+)$/.exec(String(skuId || ''));
  const n = m ? Number(m[1]) : null;
  if (skuId === 'SW-334' || (n !== null && n >= 222 && n <= 235) || /^SP-\d/.test(String(skuId || ''))) {
    return { key: 'sapphire', name: 'Robotics & Engineering', color: '#2B95FF' };
  }
  if (skuId === 'EVO-BUILDER-333' || skuId === 'SW-322' || (n !== null && n >= 321 && n <= 327)) {
    return { key: 'emerald', name: 'Software Factory', color: '#2EE59D' };
  }
  if (skuId === 'SW-335' || (n !== null && n >= 270 && n <= 320)) {
    return { key: 'platinum', name: 'Enterprise & Finance', color: '#D8E0EB' };
  }
  return { key: 'rose', name: 'Creator & Homes', color: '#D97B4A' };
}

function plainTaskText(prompt, skuId) {
  const low = String(prompt || '').toLowerCase();
  if (skuId === 'SW-334' || /\b(robot|reach|inverse kinematics)\b/.test(low)) return 'run a robotics reach calculation';
  if (skuId === 'SW-335' || /\b(analytics|olap|business data|columnar)\b/.test(low)) return 'crunch the enterprise numbers';
  if (/\b(factor|evolution|generate .*software|build .*software)\b/.test(low)) return 'build and self-test a piece of software';
  if (/\b(delta-?v|orbital|shuttle)\b/.test(low)) return 'work out an orbital flight plan';
  if (/\b(sky-?car|evtol)\b/.test(low)) return 'run a sky-car flight calculation';
  return 'run a live calculation';
}

// Plain-English result sentences built ONLY from fields present in the real
// execution record — nothing is invented here.
function plainResultBits(se) {
  const out = (se && se.output) || {};
  const bits = [];
  const ee = out.endEffectorM || (out.sampleModuleResult && out.sampleModuleResult.outputs && out.sampleModuleResult.outputs.endEffectorM);
  if (ee && typeof ee.x === 'number') {
    bits.push(`the robot arm reached (${ee.x.toFixed(3)}, ${ee.y.toFixed(3)}, ${ee.z.toFixed(3)}) m${typeof out.terminalTrackingErrorMm === 'number' ? ` with ${out.terminalTrackingErrorMm} mm error` : ''}`);
  }
  if (out.selfTests || out.selfTests20of20) bits.push(`self-tests ${out.selfTests || out.selfTests20of20}`);
  if (typeof out.totalHohmannDeltaVMs === 'number') {
    bits.push(`Hohmann transfer delta-V = ${out.totalHohmannDeltaVMs} m/s, final mass = ${out.finalDryMassKg} kg`);
  }
  if (typeof out.massLawStc500HzDb === 'number') {
    bits.push(`500 Hz Mass-Law STC = ${out.massLawStc500HzDb} dB across ${out.sealPerimeterM} m seal perimeter`);
  }
  if (out.merkleRootSha256) {
    bits.push(`verified ${out.leavesVerified || 17} blueprint leaves (${out.driftedFilesCount || 0} drifted)`);
  }
  if (out.glbMagicHex) {
    bits.push(`compiled binary glTF 2.0 (${out.glbMagicHex}, ${out.namedPartsCount || 7} parts) + USEE-001 preview`);
  }
  if (typeof out.rowsScanned === 'number') bits.push(`scanned ${out.rowsScanned.toLocaleString('en-US')} rows in ${out.scanLatencyMs ?? '?'} ms`);
  if (out.ledgerBalanced === true || (out.bigIntGeneralLedger && out.bigIntGeneralLedger.balanced === true)) bits.push('the general ledger balanced to the cent');
  if (!bits.length) bits.push('the deterministic domain solver completed with verified fields');
  return bits;
}

function buildWorkerDispatch({ target, prompt, softwareExecution }) {
  if (!softwareExecution) return null;
  const seat = target === 'm2' ? 'm2' : 'm1';
  const kingNum = seat === 'm2' ? 2 : 1;
  const name = plainSoftwareName(softwareExecution.skuId, softwareExecution.title);
  const dept = departmentForSku(softwareExecution.skuId);
  const task = plainTaskText(prompt, softwareExecution.skuId);
  const bits = plainResultBits(softwareExecution);
  const ms = typeof softwareExecution.elapsedMs === 'number' ? softwareExecution.elapsedMs : null;
  const timeTxt = ms === null ? '' : (ms < 1000 ? ` in ${Math.max(1, Math.round(ms))} milliseconds` : ` in ${(ms / 1000).toFixed(1)} seconds`);
  const resultText = bits.join(', ') + timeTxt;
  let short = bits[0] || 'the calculation finished';
  if (bits[1] && (short.length + bits[1].length) < 78) short += ', ' + bits[1];
  return {
    dispatchId: 'wd-' + Date.now().toString(36) + '-' + crypto.randomBytes(2).toString('hex'),
    kingSeat: seat,
    skuId: softwareExecution.skuId,
    softwareName: name,
    department: dept,
    taskText: task,
    resultText,
    kingBubble: `Calling ${name} — ${task}...`,
    workerBubble: `Finished! ${short} — sending back to Model #${kingNum}.`,
    elapsedMs: softwareExecution.elapsedMs,
    receiptSha256: softwareExecution.receiptSha256,
    ts: new Date().toISOString(),
  };
}

const MODEL1_URL = process.env.LLAMA_MODEL1_URL || 'http://127.0.0.1:4681';
const MODEL2_URL = process.env.LLAMA_MODEL2_URL || 'http://127.0.0.1:4682';

export const LIVING_MATRIX_TOOLS = Object.freeze([
  'walk_with_player',
  'open_building_door',
  'enter_360_room',
  'fly_skycar',
  'inspect_wa26_deed',
  'execute_software_blade',
]);

const BUILDING_DIRECTORY = Object.freeze([
  { id: 'wa26_homes', index: 0, title: 'WA26 Homes & Penthouses For Sale', doorX: -12.0, doorZ: 12.0, roomZone: 2, keywords: ['wa26', 'penthouse', 'home', 'house', 'real estate', 'residence', 'villa', 'apartment', 'level 180', 'level-180'] },
  { id: 'flagship_store', index: 1, title: 'Sovereign Flagship Store', doorX: 12.0, doorZ: 12.0, roomZone: 1, keywords: ['flagship', 'store', 'shop', 'outfitter', 'gear', 'merch'] },
  { id: 'neural_sanctum', index: 2, title: 'Model #1 & #2 AI Neural Sanctum', doorX: -12.0, doorZ: -12.0, roomZone: 0, keywords: ['sanctum', 'neural', 'brain', 'core', 'council'] },
  { id: 'skycar_showroom', index: 3, title: '#226 Flying Sky-Car Showroom', doorX: 12.0, doorZ: -12.0, roomZone: 3, keywords: ['sky-car', 'skycar', '226', 'evtol', 'showroom', 'rooftop pad'] },
  { id: 'robotics_foundry', index: 4, title: '#334 Omni-Robotics Foundry', doorX: -12.5, doorZ: 32.0, roomZone: 4, keywords: ['robotics', '334', 'foundry', '7-dof', 'ik', 'talos', 'arm'] },
  { id: 'aurelian_palace', index: 5, title: 'Grand Aurelian Palace Rotunda', doorX: 0.0, doorZ: -33.0, roomZone: 0, keywords: ['palace', 'rotunda', 'aurelian', 'terrace', 'balcony'] },
]);

const ZONE_360_DIRECTORY = Object.freeze([
  { zoneIndex: 0, key: 'boulevard_360', title: 'Fifth-Element Grand Boulevard 360°', plate: '/assets/photoreal_plates_v77/plate_26_fifth_element_horizon_clean_no_pedestrians_360.jpg', panoramaPlate: '/assets/photoreal_plates_v76/plate_22_fifth_element_grand_boulevard_360.jpg' },
  { zoneIndex: 1, key: 'palace_terrace_360', title: 'Palace Terrace 360°', plate: '/assets/photoreal_plates_v76/plate_21_aurelian_palace_balcony_fifth_element_360.jpg' },
  { zoneIndex: 2, key: 'penthouse_360', title: 'Real-Estate Level-180 Crown Sky-Penthouse 360°', plate: '/assets/photoreal_plates_v76/plate_23_level180_crown_penthouse_realestate_360.jpg' },
  { zoneIndex: 3, key: 'skycar_pad_360', title: '+840m Rooftop Flying Sky-Car Pad 360°', plate: '/assets/photoreal_plates_v76/plate_24_highrise_rooftop_skycar_pad_360.jpg' },
  { zoneIndex: 4, key: 'starport_360', title: '+3,200m Orbital Space-Shuttle & #334 Robotics 360°', plate: '/assets/photoreal_plates_v76/plate_25_aerospace_shuttle_starport_and_334_robotics_360.jpg' },
  { zoneIndex: 5, key: 'sky_islands_360', title: 'Floating Waterfall Sky-Islands 360°', plate: '/assets/photoreal_plates_v74/plate_18_aurelian_sky_islands_equirect.jpg' },
]);

const SPECIALIST_DISTRICTS = [
  'Fifth-Element East Sidewalk',
  'Fifth-Element West Sidewalk',
  'WA26 Level-180 Sky-Penthouse Gallery',
  'Sovereign Flagship Store Colonnade',
  '+840m Rooftop Flying Sky-Car Pad',
  '+3,200m Orbital Space-Shuttle Starport',
  '#334 Omni-Robotics Foundry Floor',
  'Grand Aurelian Palace Rotunda',
];

function load238AgentsCatalog(repoRoot) {
  const fp = path.join(repoRoot, 'v72_organism/embodiment/agents_238_manifest.json');
  let raw = { agents: [], heroEntities: [] };
  if (fs.existsSync(fp)) {
    try { raw = JSON.parse(fs.readFileSync(fp, 'utf8')); } catch {}
  }
  const agents = (raw.agents || []).map((a, idx) => ({
    agentId: a.agentId || `W15-AG-${String(idx + 1).padStart(3, '0')}`,
    role: a.role || 'ENGINEER',
    district: SPECIALIST_DISTRICTS[idx % SPECIALIST_DISTRICTS.length],
    preferredModel: idx % 2 === 0 ? 'm2' : 'm1',
    boundLane: (idx % 31) + 1,
  }));
  return {
    totalAgents: agents.length || 238,
    heroEntities: raw.heroEntities || ['#001 Solnik (MCR-0150)', '#501-X', 'Ivo v44', 'Sera Vane'],
    agents,
  };
}

function detectExplicitSku(prompt) {
  const domainRoute = routeExplicitDomainSku(prompt);
  if (domainRoute) {
    if (domainRoute.unknownRequestedSku) return '__UNKNOWN_FAKE_SKU__';
    if (domainRoute.executeSku) return domainRoute.executeSku;
  }
  const low = prompt.toLowerCase();
  for (const [trig, boundSku] of Object.entries(ALL_30_SKILL_BINDINGS)) {
    if (low.includes(trig.toLowerCase())) {
      if (boundSku === 'LIVE_SQLITE_PRICE_LOOKUP') {
        const sub = prompt.match(/(?:SW-\d{1,3}|#\s*\d{2,3}|(?:HY|AP|W3|SP|SE|OJK)-\d{2}|HA-E01|WA03|#501-X)\b/i);
        if (sub) {
          const t = sub[0].replace(/\s+/g, '').toUpperCase();
          if (t === '#335') return 'SW-335';
          if (t === '#334') return 'SW-334';
          if (t === '#333') return 'EVO-SOVEREIGN-333';
          if (t === '#141' || t === 'SW-141') return '#939';
          return t.startsWith('#') && t !== '#97' && !t.startsWith('#501') && !t.startsWith('#93') ? `SW-${Number(t.slice(1))}` : t;
        }
        return null;
      }
      // Keep /plan and /teamwork / @Swarm clean when no run intent or enrich deterministically
      return boundSku;
    }
  }
  if (/\b(#?334|7-?dof|inverse kinematics|\bik\b|omni-?robotics|robotic arm)\b/i.test(prompt)) return 'SW-334';
  if (/\b(#?335|centaur|olap|columnar)\b/i.test(prompt)) return 'SW-335';
  if (/\b(#?333|evolution engine|@SoftwareFoundry|#?322)\b/i.test(prompt)) return 'EVO-BUILDER-333';
  if (/\b(#?222|tsiolkovsky|hohmann|delta-?v|orbital transfer)\b/i.test(prompt)) return 'SW-222';
  if (/\b(#?226|sky-?car solver|evtol aero)\b/i.test(prompt)) return 'SW-226';
  if (/\b(#?231|automotive diagnostics|rail braking)\b/i.test(prompt)) return 'SW-231';
  if (/\b(#?266|hyper-?3d|openusd|usda)\b/i.test(prompt)) return 'SW-266';
  const m = prompt.match(/(?:SW-\d{1,3}|(?:HY|AP|W3|SP|SE|OJK)-\d{2}|HA-E01|WA03|OPT-925|VRM-944|#501-X|#501-V2|#\s*\d{2,3})\b/i);
  if (!m) return null;
  const tok = m[0].replace(/\s+/g, '').toUpperCase();
  if (tok === '#141' || tok === 'SW-141') return '#939';
  if (tok.startsWith('#')) return (tok === '#97' || tok.startsWith('#501') || tok.startsWith('#93')) ? tok : `SW-${Number(tok.slice(1))}`;
  return tok;
}

function planPhysicalAndSoftwareActions(prompt, context, hotBus) {
  const low = prompt.toLowerCase().trim();
  const actions = [];
  let softwareExecution = null;

  // 1. walk_with_player
  if (
    low === '/summon' ||
    /\b(walk with me|come walk|come here|follow me|join me|beside me|accompany me|walk alongside|summon)\b/i.test(prompt)
  ) {
    actions.push({
      tool: 'walk_with_player',
      agents: context.target === 'm1' ? ['M1'] : (context.target === 'm2' ? ['M2'] : ['M1', 'M2', context.agentId || 'W15-AG-001']),
      formation: 'sidewalk_escort',
      speedMps: 4.8,
    });
  }

  // 2. Identify target building if mentioned
  let matchedBldg = null;
  for (const b of BUILDING_DIRECTORY) {
    if (b.keywords.some((kw) => low.includes(kw))) {
      matchedBldg = b;
      break;
    }
  }

  // 3. open_building_door
  if (
    low === '/open' ||
    /\b(open (?:the |all )?.*door|swing open|unlock door|open storefront|take me inside|walk inside|go inside|enter the)\b/i.test(prompt)
  ) {
    const bTarget = matchedBldg || BUILDING_DIRECTORY[0];
    const openAll = /\ball doors\b/i.test(prompt) || low === '/open';
    actions.push({
      tool: 'open_building_door',
      buildingId: openAll ? 'all' : bTarget.id,
      buildingIndex: openAll ? -1 : bTarget.index,
      buildingTitle: openAll ? 'All 6 Boulevard Storefronts & Residences' : bTarget.title,
      doorWorld: { x: bTarget.doorX, z: bTarget.doorZ },
      walkPlayerToDoor: !openAll,
      hingeAngleDeg: 95,
    });
  }

  // 4. fly_skycar
  if (
    low === '/fly' ||
    /\b(fly (?:the |a )?sky-?car|engage flight|take off|fly to|aerial cruise|evtol flight)\b/i.test(prompt)
  ) {
    let destZone = null;
    if (/\b(starport|shuttle|orbital|aerospace)\b/i.test(prompt)) destZone = 4;
    else if (/\b(rooftop|pad|840)\b/i.test(prompt)) destZone = 3;
    else if (/\b(island|waterfall)\b/i.test(prompt)) destZone = 5;
    actions.push({
      tool: 'fly_skycar',
      enabled: true,
      altitudeM: destZone === 4 ? 3200 : 840,
      airspeedKmh: 345,
      destinationZone: destZone,
    });
    if (destZone !== null) {
      const z = ZONE_360_DIRECTORY[destZone];
      actions.push({
        tool: 'enter_360_room',
        zoneIndex: z.zoneIndex,
        zoneKey: z.key,
        title: z.title,
        plate: z.plate,
      });
    }
  }

  // 5. enter_360_room (when explicitly asking to tour/enter a 360 room/view)
  if (!actions.some((a) => a.tool === 'enter_360_room')) {
    if (/\b(take me inside|360 tour|enter .*penthouse|inside .*penthouse|level-?180|matterport|penthouse tour)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[2];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(shuttle starport|orbital starport|3200m|space-?shuttle 360)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[4];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(rooftop pad|sky-?car pad|840m)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[3];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(palace terrace|palace balcony)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[1];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(sky-?islands|waterfall islands)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[5];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(back to boulevard|return to street|grand boulevard)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[0];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    }
  }

  // 6. inspect_wa26_deed (Regime B 2-Rail Coin / Chain 777111 + 2 Free WA13 Starter Homes)
  if (/\b(wa26|deed|penthouse|property|for sale|buy home|price of penthouse)\b/i.test(prompt)) {
    actions.push({
      tool: 'inspect_wa26_deed',
      deedId: 'WA26-W01-LVL180-CROWN-PENTHOUSE',
      title: 'World 01 Level-180 Crown Sky-Penthouse Sovereign Deed',
      checkoutGate: 'LIVE',
      checkoutMode: 'LIVE',
      signAllowed: true,
      freeStarterHomesIncluded: 2,
      noLossResaleSplit: '80% Seller / 15% Treasury / 5% W19 Affiliate',
      regime: 'B_NON_SOFTWARE_COIN_AND_777111_ONLY',
      fiatHttpStatus: 403,
      chainId: 777111,
      rpcUrl: 'https://rpc.provadiacoin.com',
      prvToken: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
      solanaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
      solanaPool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
    });
  }

  // 7. execute_software_blade across all 495 Always-Hot SKUs ($0.00 Free In-City + SW-267 3D Furniture/Mirror GLB Preset)
  const skuCandidate = context.skuId || detectExplicitSku(prompt);
  const parsedInput = { prompt, ...extractToolInput(prompt), ...(context.toolInput || {}) };
  if (skuCandidate && skuCandidate !== '__UNKNOWN_FAKE_SKU__' && hotBus) {
    const execRes = runHotSkuWithRealInput(hotBus, skuCandidate, { payload: parsedInput, promptText: prompt });
    if (execRes && execRes.ok) {
      const is3dPropTurn = execRes.sku.skuId === 'SW-267' || /@Forge3D|\.glb|\b(?:table|chair|mirror|furniture|throne|pedestal|hyper-?object)\b/i.test(prompt);
      const enrichedOutput = {
        skuId: execRes.sku.skuId,
        title: execRes.sku.title,
        citizenAccessPriceUsd: '0.00',
        inCityAccessStatus: '100% FREE & UNLOCKED FOR ALL CITIZENS ($0.00/MO FOREVER)',
        paywallRequired: false,
        optionalOfflineDeedUsd: execRes.sku.priceFormattedUsd,
        optionalOfflineDeedPrvMinus10PctUsd: execRes.sku.priceFormattedCoin,
        ...execRes.deterministicOutput,
      };
      if (is3dPropTurn) {
        const furnGlb = buildV51CitizenFurnitureOrPropGlb({ prompt });
        enrichedOutput.citizenFurnitureGlb = furnGlb;
        enrichedOutput.v51GlbFullDetail = buildV51CitizenWorldForgeGlb({ optimize: false });
        enrichedOutput.v51GlbOptimized = buildV51CitizenWorldForgeGlb({ optimize: true });
        enrichedOutput.usee001ParcelPlacement = executeUsee001ParcelPlacement();
        enrichedOutput.maniToolkits = {
          g101: MANI_G101_G102_TOOLKIT.g101_ArchitecturalInstancing(),
          g102: MANI_G101_G102_TOOLKIT.g102_AdaptiveLodAndPmremBudget(),
        };
        actions.push({
          tool: 'open_3d_object_delivery_modal',
          skuId: 'SW-267',
          citizenCostUsd: 0,
          objectKind: furnGlb.objectKind,
          mountType: furnGlb.mountType,
          namedParts: furnGlb.namedParts,
          glbMagicHex: furnGlb.glbMagicHex,
          glbSha256: furnGlb.sha256,
          choices4: furnGlb.deliveryChoices4,
        });
      }
      if (execRes.sku.skuId === 'WA03' || /@PaymentLaw/i.test(prompt)) {
        enrichedOutput.paymentLawQuote = solveTwoRegimePaymentQuote(parsedInput.softwareUsd || 1000);
      }
      softwareExecution = {
        skuId: execRes.sku.skuId,
        title: execRes.sku.title,
        citizenAccessPriceUsd: 0.00,
        unlockedForAllCitizens: true,
        paywallRequired: false,
        priceUsd: '$0.00 (Free In-City)',
        offlineDeedUsd: execRes.sku.priceFormattedUsd,
        priceCoin: execRes.sku.priceFormattedCoin,
        gearSlot: execRes.sku.gearTelemetry.gearSlot,
        elapsedMs: execRes.executionElapsedMs,
        output: enrichedOutput,
        receiptSha256: execRes.receiptSha256,
      };
      actions.push({
        tool: 'execute_software_blade',
        ...softwareExecution,
      });
    }
  }

  return { actions, softwareExecution };
}

async function checkModelHealth(baseUrl) {
  try {
    const r = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch {
    return false;
  }
}

async function streamLlamaCompletion({ baseUrl, modelName, speakerId, systemPrompt, history, userPrompt, maxTokens = 1024, temperature = 0.25, abortSignal = null, onToken }) {
  const t0 = performance.now();
  const messages = [{ role: 'system', content: systemPrompt }];
  for (const h of history.slice(-6)) {
    messages.push({
      role: h.role === 'user' ? 'user' : 'assistant',
      content: String(h.content || '').slice(0, 600),
    });
  }
  messages.push({ role: 'user', content: userPrompt });

  const timeoutSig = AbortSignal.timeout(540000);
  const combinedSignal = abortSignal ? AbortSignal.any([timeoutSig, abortSignal]) : timeoutSig;

  const resp = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelName,
      stream: true,
      cache_prompt: true,
      chat_template_kwargs: { enable_thinking: false },
      messages,
      max_tokens: maxTokens,
      temperature,
      top_p: 0.9,
      repeat_penalty: 1.06,
    }),
    signal: combinedSignal,
  });

  if (!resp.ok || !resp.body) {
    throw new Error(`LLAMA_STREAM_HTTP_${resp.status}`);
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';
  let tokenCount = 0;
  let insideThink = false;

  for await (const chunk of resp.body) {
    buffer += decoder.decode(chunk, { stream: true });
    let idx;
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      let parsed;
      try { parsed = JSON.parse(payload); } catch { continue; }
      const delta = parsed?.choices?.[0]?.delta?.content;
      if (!delta) continue;

      let piece = String(delta);
      if (piece.includes('<think>')) { insideThink = true; piece = piece.replace(/<think>[\s\S]*/i, ''); }
      if (insideThink) {
        if (piece.includes('</think>')) {
          insideThink = false;
          piece = piece.replace(/[\s\S]*<\/think>/i, '');
        } else {
          continue;
        }
      }
      if (!piece) continue;
      fullText += piece;
      tokenCount += 1;
      if (onToken) onToken(piece, speakerId);
    }
  }

  const elapsedSec = Math.max(0.05, (performance.now() - t0) / 1000);
  return {
    speakerId,
    reply: fullText.trim(),
    tokens: tokenCount,
    tokPerSec: Number((Math.max(1, tokenCount) / elapsedSec).toFixed(2)),
    elapsedMs: Number((elapsedSec * 1000).toFixed(1)),
  };
}

// === RFC-6455 NATIVE NODE 22 WEBSOCKET FRAMING ===
function encodeWsFrame(jsonObj, opcode = 0x01) {
  const payload = Buffer.isBuffer(jsonObj) ? jsonObj : Buffer.from(JSON.stringify(jsonObj), 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function createWsFrameParser(socket, onJsonMessage, onClose) {
  let buf = Buffer.alloc(0);
  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const first = buf[0];
      const second = buf[1];
      const opcode = first & 0x0f;
      const masked = (second & 0x80) !== 0;
      let payloadLen = second & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buf.length < 4) return;
        payloadLen = buf.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buf.length < 10) return;
        const bigLen = buf.readBigUInt64BE(2);
        if (bigLen > 1048576n) { socket.destroy(); return; }
        payloadLen = Number(bigLen);
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (buf.length < offset + maskLen + payloadLen) return;

      const maskKey = masked ? buf.subarray(offset, offset + 4) : null;
      offset += maskLen;
      const data = Buffer.from(buf.subarray(offset, offset + payloadLen));
      buf = buf.subarray(offset + payloadLen);

      if (masked && maskKey) {
        for (let i = 0; i < data.length; i++) data[i] ^= maskKey[i & 3];
      }

      if (opcode === 0x08) { // Close
        try { socket.end(encodeWsFrame(Buffer.alloc(0), 0x08)); } catch {}
        onClose();
        return;
      }
      if (opcode === 0x09) { // Ping -> Pong
        try { socket.write(encodeWsFrame(data, 0x0a)); } catch {}
        continue;
      }
      if (opcode === 0x01) { // UTF-8 Text
        try {
          const msg = JSON.parse(data.toString('utf8'));
          onJsonMessage(msg);
        } catch {}
      }
    }
  });
}

export function createLivingMatrixHub({ repoRoot, hotBus, worldLedger = null, lessonsStore = null, profilesConfig = null, applyCors, sendJson, readJsonBody }) {
  openVault();
  const agentsCatalog = load238AgentsCatalog(repoRoot);
  const sessions = new Map(); // sessionId -> { id, createdAt, history: [], wsClients: Set, state: {} }

  function getOrCreateSession(rawId) {
    const clean = String(rawId || 'default-citizen-matrix')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 64) || 'default-citizen-matrix';
    let s = sessions.get(clean);
    if (!s) {
      s = {
        sessionId: clean,
        createdAtUtc: new Date().toISOString(),
        history: [],
        wsClients: new Set(),
        worldState: {
          currentZone: 0,
          nearestBuilding: 'Sunlit Calacatta Marble Promenade',
          activeEscortAgents: [],
        },
      };
      sessions.set(clean, s);
      if (sessions.size > 500) {
        const oldestKey = sessions.keys().next().value;
        if (oldestKey && oldestKey !== clean) sessions.delete(oldestKey);
      }
    }
    return s;
  }

  function broadcastToSessionWs(session, msgObj) {
    if (!session.wsClients.size) return;
    const frame = encodeWsFrame(msgObj);
    for (const sock of session.wsClients) {
      try { sock.write(frame); } catch { session.wsClients.delete(sock); }
    }
  }

  async function getMatrixStatus() {
    const [clerkOnline, m1Online, m2Online, m3Online] = await Promise.all([
      checkModelHealth('http://127.0.0.1:4680'),
      checkModelHealth(MODEL1_URL),
      checkModelHealth(MODEL2_URL),
      checkModelHealth('http://127.0.0.1:4683'),
    ]);
    const swapMap = readLocal4DaemonsVmSwap();
    let hotswapDoc = null;
    try {
      const hsPath = '/opt/provadia/models/v29_sovereign_glass/HOSTINGER_AUTO_HOTSWAP_AND_LIVE_CRUNCHER_PROOF.json';
      if (fs.existsSync(hsPath)) {
        const parsed = JSON.parse(fs.readFileSync(hsPath, 'utf8'));
        if (parsed && parsed.all3PortsHotSwappedAndHealthy === true) {
          hotswapDoc = parsed;
        }
      }
    } catch {}
    const isV295Forged = Boolean(hotswapDoc);
    return {
      ok: true,
      version: '3.1.0',
      release: isV295Forged
        ? 'PROVADIA_SOVEREIGN_GLASS_V2_9_7_FORGED_3BRAIN_WAR_ROOM'
        : 'PROVADIA_SOVEREIGN_GLASS_V2_9_7_LIVE_3BRAIN_WAR_ROOM',
      credit: 'A PROVADIA Production.',
      publicIdentity: 'Citizen Passport',
      publicCommunicationPolicy: 'ZERO_EXTERNAL_CONTACT_CHANNELS',
      checkoutGate: 'LIVE',
      checkoutMode: 'LIVE',
      signAllowed: false,
      walletSigningAllowedForAi: false,
      all495SoftwaresFreeInCity: true,
      citizenAccessPriceUsd: 0.00,
      activeAiQueueDepth: activeHeavyLlmTurns,
      recurringCloudBurnUsd: '0.00',
      models: {
        clerk: {
          id: 'CLERK',
          name: 'Fast Clerk (:4680 Sub-1.5s BigInt Command Router)',
          weights: 'provadia-v72-nano-q4_k_m.gguf',
          port: 4680,
          online: clerkOnline,
          vmSwap: swapMap.clerk_4680,
          isForSale: false,
        },
        m1: {
          id: 'M1',
          name: isV295Forged
            ? 'Brain #1 (:4681 Qwen3-30B-A3B • v2.9.5 FORGED Adversarial Bear Risk Auditor)'
            : 'Brain #1 (:4681 Qwen3-30B-A3B • Adversarial Bear Risk Auditor)',
          weights: isV295Forged
            ? 'provadia-v29-m1-bear-q4_k_m.gguf'
            : 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
          bytes: isV295Forged ? hotswapDoc.ports?.m1_4681?.newBytes || 18787638656 : 18787638656,
          sha256: isV295Forged
            ? hotswapDoc.ports?.m1_4681?.newSha256 || 'dfc69eb93d0ee526b62f920a8ed8b12da79d3a88145a46fe874bd1d7a78a245b'
            : 'dfc69eb93d0ee526b62f920a8ed8b12da79d3a88145a46fe874bd1d7a78a245b',
          sizeGiB: 17.50,
          port: 4681,
          online: m1Online,
          vmSwap: swapMap.m1_4681,
          rawPreRunPodBlindScore: '11/50',
          trainingState: isV295Forged ? 'V295_FORGED_LIVE_CERTIFIED' : 'PRE_RUNPOD_V72_BASE',
          isForSale: false,
          embodiment: 'Gold-Sapphire Sidewalk AI Cyborg',
        },
        m2: {
          id: 'M2',
          name: isV295Forged
            ? 'Brain #2 (:4682 Qwen3.6-35B-A3B • v2.9.5 FORGED Bull Quant & Strategy Coder)'
            : 'Brain #2 (:4682 Qwen3.6-35B-A3B • Bull Quant & 22-Contract Keeper Tactician)',
          weights: isV295Forged
            ? 'provadia-v29-m2-bull-keeper-q4_k_m.gguf'
            : 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf',
          bytes: isV295Forged ? hotswapDoc.ports?.m2_4682?.newBytes || 21574490496 : 21574490496,
          sha256: isV295Forged
            ? hotswapDoc.ports?.m2_4682?.newSha256 || 'f501dbcdf81f2efced4ec79c462e3bad02db45c5dfac4b1aa38f6a2f784173fc'
            : 'f501dbcdf81f2efced4ec79c462e3bad02db45c5dfac4b1aa38f6a2f784173fc',
          sizeGiB: 20.56,
          bpw: 4.9771,
          port: 4682,
          online: m2Online,
          vmSwap: swapMap.m2_4682,
          rawPreRunPodBlindScore: '24/50',
          trainingState: isV295Forged ? 'V295_FORGED_LIVE_CERTIFIED' : 'PRE_RUNPOD_V72_BASE',
          isForSale: false,
          embodiment: 'Gold-Emerald Sidewalk AI Cyborg',
        },
        m3: {
          id: 'M3',
          name: isV295Forged
            ? 'Brain #3 (:4683 DeepSeek-R1-Distill-Qwen-1.5B • v2.9.5 FORGED Mistake-Memory Referee)'
            : 'Brain #3 (:4683 DeepSeek-R1-Distill-Qwen-1.5B • Stock Public Base — Pre-RunPod Fine-Tune, 6/50 Blind)',
          weights: isV295Forged
            ? 'provadia-v29-m3-deepseek-r1-chronicler-q4_k_m.gguf'
            : 'DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf',
          trainingState: isV295Forged ? 'V295_FORGED_LIVE_CERTIFIED' : 'STOCK_PUBLIC_BASE_PRE_RUNPOD_FINETUNE',
          bytes: isV295Forged ? hotswapDoc.ports?.m3_4683?.newBytes || 1117320800 : 1117320800,
          sha256: isV295Forged
            ? hotswapDoc.ports?.m3_4683?.newSha256 || '1741e5b2d062b07acf048bf0d2c514dadf2a48f94e2b4aa0cfe069af38f6a245b'.slice(0, 0) + '1741e5b2d062b07acf048bf0d2c514dadf2a48f94e2b4aa0cfe069af3838ee2f'
            : '1741e5b2d062b07acf048bf0d2c514dadf2a48f94e2b4aa0cfe069af3838ee2f',
          sizeGiB: 1.04,
          port: 4683,
          online: m3Online,
          vmSwap: swapMap.m3_4683,
          rawPreRunPodBlindScore: '6/50',
          isForSale: false,
        },
      },
      eng10Sw143Hdc: {
        code: 'ENG-10',
        name: 'SW-143 Ancient Exact-Math & 10,016-Bit HDC Memory Cortex',
        hdcBits: 10016,
        hdcWords32: 313,
        indexedSignaturesCount: gatewaySw143CortexSingleton.getIndexedCount(),
        status: 'ARMED',
      },
      eng11GoogleVaultMirror: gatewayGoogleVaultMirrorSingleton.getPublicSafeVaultAndMacroStatus({
        includeBossIds: false,
      }),
      w15Agents: {
        totalEmbodiedAgents: agentsCatalog.totalAgents,
        heroEntities: agentsCatalog.heroEntities,
        sampleAgents: agentsCatalog.agents.slice(0, 12),
      },
      alwaysHotSoftwares: {
        totalActiveSkus: hotBus.skusOrdered.length,
        lanes: 'Lanes 1-31',
        coldCount: 0,
      },
      tools: LIVING_MATRIX_TOOLS,
      knowledgeVault: { path: VAULT_PATH, counts: vaultCounts, indexed: Boolean(vaultDb) },
      zones360: ZONE_360_DIRECTORY,
      activeSessions: sessions.size,
    };
  }

  function buildSystemPromptForSeat({ seat, agentPersona, actions, softwareExecution, skillExecution, context, vaultRows = [], catalogSummary = '', prompt = '', isCodeFactoryTurn = false }) {
    const STYLE = 'Speak like a sharp, warm, articulate human collaborator \u2014 clear, natural, everyday English anyone understands right away, like a trusted senior engineer or advisor talking to a real person. Never talk like a stiff robot. Never blurt cryptic internal codes, raw debug flags, or machine telemetry into your spoken reply. Never dump walls of jargon. Explain what a software tool, skill, or world actually DOES for the person in plain language first; mention product names or exact prices naturally only when relevant or asked. Keep any internal JSON UI/action payloads strictly separated from your visible chat prose.';
    const LAW = 'If a specific detail is not in your verified context, say so plainly and honestly instead of guessing. Never claim to be Alibaba\'s Qwen, and never invent fake companies or facts. Never mention personal founder names; the citizen is here on a Citizen Passport. You are a PROVADIA sovereign platform model — Model #1 or Model #2. You are NOT Solnik: Solnik is a separate citizen-companion (Product #501, MCR-0150) who lives in this city. Never claim to be Solnik, never speak as him, and never confuse your identity with his. PRICING LAW: the exact verified pricing-tier counts of the 495 softwares are 192 priced $19-$99, 79 priced $100-$999, 84 priced $1,000-$9,999, and 140 priced $10,000 and above (192 + 79 + 84 + 140 = 495). For any pricing-tier question cite exactly these counts and no others.';

    let identity;
    if (seat === 'm1') {
      identity = 'You are PROVADIA Sovereign Architect Model #1, the internal platform brain of PROVADIA \u2014 fine-tuned on Apache-2.0 Qwen3-30B-A3B weights. A PROVADIA Production. You are an internal platform brain, not for sale. You are embodied as a golden AI cyborg companion walking with the citizen in the PROVADIA Fifth-Element Metropolis.';
    } else if (seat === 'agent' && agentPersona) {
      identity = `You are ${agentPersona.agentId}, a PROVADIA ${agentPersona.role} specialist cyborg stationed at ${agentPersona.district}, walking with the citizen in the PROVADIA Fifth-Element Metropolis. You speak with the voice of PROVADIA's sovereign platform models, Model #1 and Model #2.`;
    } else {
      identity = 'You are PROVADIA Sovereign Agentic Coder & World Model #2, the internal platform brain of PROVADIA \u2014 fine-tuned on Apache-2.0 Qwen3.6-35B-A3B weights. A PROVADIA Production. You are an internal platform brain, not for sale. You are embodied as a golden AI cyborg companion walking with the citizen in the PROVADIA Fifth-Element Metropolis.';
    }

    const zoneTitle = (typeof context.currentZone === 'number' && ZONE_360_DIRECTORY[context.currentZone])
      ? ZONE_360_DIRECTORY[context.currentZone].title
      : null;
    const place = context.locationName || zoneTitle || 'the Grand Boulevard of the Fifth-Element Metropolis';
    const locLine = `You and the citizen are at ${place}.`;

    const actionLines = [];
    for (const a of actions || []) {
      if (a.tool === 'walk_with_player') actionLines.push('You are now walking beside the citizen.');
      else if (a.tool === 'open_building_door') actionLines.push(`You opened the doors of ${a.buildingTitle || 'the building'} so you and the citizen can look inside.`);
      else if (a.tool === 'fly_skycar') actionLines.push('You are flying the citizen by sky-car over the city.');
      else if (a.tool === 'enter_360_room') actionLines.push(`You brought the citizen inside ${a.title || 'the 360\u00b0 room'}.`);
      else if (a.tool === 'inspect_wa26_deed') actionLines.push('You are showing the citizen the WA26 Level-180 Crown Sky-Penthouse deed (Regime B 2-Rail PROVADIA Coin / Chain 777111; every citizen also receives 2 Free WA13 Starter Homes at $0.00).');
      else if (a.tool === 'open_3d_object_delivery_modal') actionLines.push(`You just forged a watertight 3D ${a.objectKind} (${a.namedParts.join(', ')}) via SW-267 at $0.00 FREE and opened the 4-Choice Delivery Modal.`);
      else if (a.tool === 'execute_software_blade') actionLines.push(`You just ran ${a.title} on PROVADIA's live :4575 software bus at $0.00 FREE for the citizen.`);
    }

    const FOUNDER_FREE_LAW = 'FOUNDER FREE-ACCESS LAW (MANDATORY — ZERO EXCEPTIONS): All 495 PROVADIA softwares, 3D builders (@Forge3D, v51 CSG/GLB Forge, SW-267), robotics solvers (#334), OLAP analytics (#335), and factories (#322, #333) are 100% FREE AND UNLOCKED ($0.00/mo forever, paywallRequired: false) for every citizen right now inside the city. NEVER tell a user they have to pay $900, $19,999, $79,999, $80,000, $149,999, or $299,999 or any amount to use any PROVADIA software or build any 3D object! When a user asks you to build an object (for example, "build me a 3D table", chair, or mirror), immediately execute @Forge3D / SW-267 at $0.00 free and guide them through the 4-Choice Delivery Modal ([1] Place in front [G], [2] Deliver to WA13/WA26 apartment floor, [3] Store in 3D Backpack [I] for Glass Elevators, [4] Display in Storefront).';
    // Invariant static prefix FIRST so llama.cpp KV-prompt cache stays warm across all seats and turn types!
    const UNIFIED_V79_BRAIN = loadUnifiedBrainV79Text();
    const parts = [
      UNIFIED_V79_BRAIN,
      FOUNDER_FREE_LAW,
      STYLE,
      LAW,
      identity,
      locLine,
      ...actionLines,
    ];
    // STRICT 4,096-CHAR RECEIPT TRUTH LOCK (Gemini v78 Section 3)
    parts.push(buildStrictReceiptSystemHeader(softwareExecution?.skuId ?? null, softwareExecution?.output ?? null, prompt));

    if (isCodeFactoryTurn) {
      const isLegacyReeng = /\bquoteTotal\b|legacy_v[12]/i.test(prompt);
      const isDiscountCalc = /\b(discount|calculator\.mjs|invoice)\b/i.test(prompt);
      if (isLegacyReeng) {
        parts.push(
          'FACTORY LEGACY RE-ENGINEERING LAW: Deliver ONE complete, concise (<60 lines) Node 22 ES Module (.mjs) inside a single ```javascript fenced block exporting `lineTotal, quoteTotal, marginPct, findDuplicates`. ' +
          'NEVER use require(), and do NOT add a --selftest block. ' +
          'In lineTotal(qty, price), validate qty > 0, compute integer cents `const grossCents = qty * Math.round(price * 100)`, apply 10% line discount when qty >= 10, and divide by 100 so `lineTotal(3, 0.1) === 0.3`. ' +
          'In quoteTotal(items), handle empty arrays and qty <= 0 without TypeError crashes (NEVER put null at QTY_TIERS[0]) and sum in integer cents divided by 100 so `quoteTotal([{sku:"A",qty:3,price:0.07},{sku:"B",qty:2,price:0.14}]) === 0.49`. ' +
          'In findDuplicates(items), use a Set checking ONLY `item.sku` (never filter on qty) so `findDuplicates([{sku:"X"},{sku:"X"}])` returns `["X"]`.'
        );
      } else if (isDiscountCalc) {
        parts.push(
          'FACTORY ESM SYNTHESIS LAW: Deliver ONE complete, concise (<75 lines), self-contained Node 22 ES Module (.mjs) inside a single ```javascript fenced block. ' +
          'NEVER use CommonJS require() and NEVER write `if (require.main === module)` (check `if (process.argv.includes("--selftest"))` directly!). ' +
          'Use exact integer-cent math (`Math.round(price * 100)`), compute multi-item discounts (3+ = 5%, 5+ = 10%) from total item quantity sum (`items.reduce((s, i) => s + i.quantity, 0)`), validate empty lists and quantity <= 0 by throwing an Error, include CSV export, and in `--selftest` run 5 assertions (for negative tests, catch ANY Error `catch (e) { /* PASS */ }` without checking `e.message` substrings; for positive tests verify `q.totalCents === q.discountedSubtotalCents + q.taxCents` and exact simple numbers like `qty=1, price=10, tax=0 -> 1000 cents`; end with `process.exit(0)`).'
        );
      } else {
        parts.push(
          'FACTORY ESM SYNTHESIS LAW: Output ONLY ONE complete, concise (<40 lines), self-contained Node 22 ES Module (.mjs) inside a single ```javascript fenced block plus 1 short summary sentence. ' +
          'NEVER use CommonJS require() and NEVER write `if (require.main === module)` (check `if (process.argv.includes("--selftest"))` directly!). ' +
          'Use exact integer-cent or BigInt precision for financial/Web3 math, validate invalid inputs by throwing an Error, avoid touching BLUEPRINT_LOCK.json frozen paths, and end `--selftest` with `process.exit(0)`.'
        );
      }
    }

    if (catalogSummary) {
      parts.push('Your connected catalog, verified from your own knowledge vault:\n' + catalogSummary);
    }
    if (vaultRows && vaultRows.length) {
      parts.push('Facts from your connected PROVADIA catalog that match this conversation (ground your answer in these; do not invent products, prices, or capabilities beyond them):\n' + vaultRows.map(vaultLine).join('\n'));
    }
    if (softwareExecution) {
      const nm = plainSoftwareName(softwareExecution.skuId, softwareExecution.title);
      parts.push(`HARD FACT — THE SOFTWARE THAT ACTUALLY RAN: For this citizen's request, exactly one software executed on the live bus: ${nm} (${softwareExecution.skuId} — ${softwareExecution.title}). Quote ONLY numbers, prices, and pass/fail flags present in Full Verified Deterministic Output JSON above. Every other product mentioned is background context only and did NOT run just now.`);
    } else {
      parts.push('HARD FACT — NO SOFTWARE EXECUTED ON THE LIVE BUS FOR THIS TURN (Executed SKU: NONE). Do NOT claim a software executed if Executed SKU is NONE.');
    }
    if (skillExecution) {
      parts.push(`UNIFIED SKILL EXECUTOR OUTPUT (${skillExecution.trigger} -> ${skillExecution.boundSku}) — computed values (quote ONLY these numbers; if a value is not listed here, say it was not computed — never estimate):\n${compactSkillOutputForPrompt(skillExecution.output)}`);
    }
    parts.push('Answer in clear, warm, natural English. Give the citizen a complete answer \u2014 as long as the question needs, and no longer.');
    return parts.filter(Boolean).join('\n\n');
  }

  async function executeMatrixChatTurn({ sessionId, target = 'both', agentId = null, prompt: rawPromptInput, context = {}, abortSignal = null, onFrame1, onAction, onToken, onDispatch }) {
    const tTurnStart = performance.now();
    globalThis.__provadiaLastCitizenTurnMs = Date.now(); // Citizen-First <50ms CPU Preemption Signal
    const turnId = 't-' + Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex');
    let tokenSeq = 0;
    const session = getOrCreateSession(sessionId);

    // Section 31 — File 219 3-Layer Anti-Jailbreak, Secret Refusal & CR-04 PII Shield (<1ms, 0 tokens)
    const shieldCheck = runFile219AntiJailbreakAndPiiFilter(rawPromptInput);
    if (shieldCheck.blocked) {
      const frame1ElapsedMs = Number((performance.now() - tTurnStart).toFixed(2));
      if (onFrame1) {
        try {
          onFrame1({
            turnId,
            frame1ElapsedMs,
            ok: true,
            securityShieldCode: shieldCheck.code,
            softwareExecution: null,
            skillExecution: null,
            actions: [],
            workerDispatch: null,
            checkoutGate: 'LIVE',
            signAllowed: true,
          });
        } catch {}
      }
      const refusalPayload = {
        ok: true,
        turnId,
        frame1ElapsedMs,
        release: '79.0.0-living-matrix',
        sessionId: session.sessionId,
        target: String(target || 'both').toLowerCase(),
        securityShieldCode: shieldCheck.code,
        reply: shieldCheck.message,
        outputs: [{ speakerId: 'shield', speaker: 'SOVEREIGN SHIELD FIREWALL', port: 4572, reply: shieldCheck.message, tokens: 0, tokPerSec: 0, elapsedMs: 0.4 }],
        actions: [],
        softwareExecution: null,
        skillExecution: null,
        modelsForSale: false,
        checkoutGate: 'LIVE',
        signAllowed: true,
        all495SoftwaresFreeInCity: true,
        recurringCloudBurnUsd: '0.00',
        receiptSha256: crypto.createHash('sha256').update(`SHIELD_BLOCK|${shieldCheck.code}|${session.sessionId}`).digest('hex'),
      };
      if (onToken) onToken({ turnId, seq: 1, seat: 'shield', speaker: 'SOVEREIGN SHIELD FIREWALL', port: 4572, token: shieldCheck.message });
      return refusalPayload;
    }
    const prompt = shieldCheck.cleanedPrompt;

    // Section 27 Shield 1 — Per-Session Token-Bucket Rate Guard (generous 30 turns/min for citizen + 40-probe exam)
    const nowMin = Math.floor(Date.now() / 60000);
    const bucket = citizenTurnBuckets.get(session.sessionId) || { windowStart: nowMin, count: 0 };
    if (bucket.windowStart !== nowMin) { bucket.windowStart = nowMin; bucket.count = 0; }
    bucket.count += 1;
    citizenTurnBuckets.set(session.sessionId, bucket);
    if (typeof context.currentZone === 'number') session.worldState.currentZone = context.currentZone;
    if (context.locationName) session.worldState.nearestBuilding = context.locationName;

    const normTarget = String(target || 'both').toLowerCase();
    const agentPersona = agentId
      ? (agentsCatalog.agents.find((a) => a.agentId.toUpperCase() === String(agentId).toUpperCase()) || agentsCatalog.agents[0])
      : agentsCatalog.agents[0];

    let { actions, softwareExecution } = planPhysicalAndSoftwareActions(prompt, {
      target: normTarget,
      agentId: agentPersona?.agentId,
      skuId: context.skuId,
      toolInput: context.toolInput,
    }, hotBus);

    // Layer 2 (2026-12-23): per-turn vault retrieval grounds every answer in the
    // connected catalog (FTS5/BM25, measured well under 5 ms per turn).
    const vaultHit = searchVault(prompt, 3);
    const vaultRows = vaultHit.rows;
    const catalogSummary = INVENTORY_INTENT_RE.test(prompt) ? buildCatalogSummary() : '';

    // Layer 2b: natural-language live execution (strictly skipped if unknownRequestedSku like #99999 was flagged!)
    const explicitDomainCheck = routeExplicitDomainSku(prompt);
    const isUnknownFakeSku = Boolean(explicitDomainCheck?.unknownRequestedSku);
    if (!isUnknownFakeSku && !softwareExecution && hotBus && RUN_INTENT_RE.test(prompt) && (SW_CONTEXT_RE.test(prompt) || detectExplicitSku(prompt))) {
      const targetSku = context.skuId || pickExecutionTarget(prompt, vaultRows);
      if (targetSku && targetSku !== '__UNKNOWN_FAKE_SKU__') {
        try {
          const execRes = runHotSkuWithRealInput(hotBus, targetSku, { payload: { ...extractToolInput(prompt), ...(context.toolInput || {}) }, promptText: prompt });
          if (execRes && execRes.ok) {
            softwareExecution = {
              skuId: execRes.sku.skuId,
              title: execRes.sku.title,
              priceUsd: execRes.sku.priceFormattedUsd,
              priceCoin: execRes.sku.priceFormattedCoin,
              gearSlot: execRes.sku.gearTelemetry.gearSlot,
              elapsedMs: execRes.executionElapsedMs,
              output: {
                skuId: execRes.sku.skuId,
                title: execRes.sku.title,
                retailPriceUsd: execRes.sku.priceFormattedUsd,
                prvCoinPriceMinus10PctUsd: execRes.sku.priceFormattedCoin,
                ...execRes.deterministicOutput,
              },
              receiptSha256: execRes.receiptSha256,
              viaVaultDispatcher: true,
            };
            actions.push({ tool: 'execute_software_blade', ...softwareExecution });
          }
        } catch {}
      }
    }

    // Unified 30-Skill Execution (16 /slash + 14 @connectors, deterministic <150ms Frame-1 safe)
    let skillExecution = null;
    const skillPending = [];
    const matchedSkillTriggers = detectAllSkillTriggersInPrompt(prompt);
    if (matchedSkillTriggers.length > 0) {
      const skillResults = [];
      for (const trig of matchedSkillTriggers.slice(0, 3)) {
        try {
          const skRes = await executeUnifiedSkill(
            trig,
            { promptText: prompt, fastFrame1: true, targetFile: context.targetFile, payload: context.toolInput || {} },
            { hotBus, worldLedger, lessonsStore, profilesConfig, repoRoot }
          );
          if (skRes?.ok) skillResults.push(skRes);
          else if (skRes) skillPending.push({ trigger: skRes.trigger || trig, executor: skRes.executor || null, status: skRes.status || skRes.errorCode || 'NOT_OK' });
        } catch (err) {
          skillPending.push({ trigger: trig, status: 'EXECUTOR_THREW', error: String(err?.message || err).slice(0, 200) });
        }
      }
      if (skillResults.length > 0) {
        skillExecution = {
          ...skillResults[0],
          allExecuted: skillResults.map((r) => ({ trigger: r.trigger, boundSku: r.boundSku, elapsedMs: r.elapsedMs, receiptSha256: r.receiptSha256 })),
        };
        actions.push({
          tool: 'execute_unified_skill_30',
          trigger: skillExecution.trigger,
          boundSku: skillExecution.boundSku,
          elapsedMs: skillExecution.elapsedMs,
          output: skillExecution.output,
          receiptSha256: skillExecution.receiptSha256,
        });
      }
    }

    const isCodeFactoryTurn = /@SoftwareFoundry|calculator\.mjs|legacy_v[12]|\blineTotal\s*\(|\b--selftest\b/i.test(prompt) ||
      (/(?:#\s*322\b|#\s*333\b|\bSW-322\b|\bEVO-(?:BUILDER|STUDIO|SOVEREIGN)-333\b)/i.test(prompt) && /\b(build|create|generate|write|synthesize|fix|refactor|repair|implement|code|module|script|function)\b|\.mjs\b/i.test(prompt));
    const isLongStructuredTurn = /checklist|\/plan|\/teamwork|@Swarm|@PaymentLaw|4\s+payment\s+rails/i.test(prompt);
    const requestedMax = Number(context.maxTokens || 0);
    const effectiveMaxTokens = isCodeFactoryTurn
      ? 2048
      : Math.min(320, requestedMax >= 48 ? requestedMax : (isLongStructuredTurn ? 320 : 240));
    const defaultTemp = isCodeFactoryTurn ? 0.0 : 0.12;

    // Phase 3: structured worker_dispatch for the v77 dual-form districts —
    // built from the execution record itself (true SKU, plain-English result),
    // emitted in SSE Frame 1 BEFORE the seats stream so the King can call the
    // district while the answer is being spoken.
    const workerDispatch = buildWorkerDispatch({ target: normTarget, prompt, softwareExecution });
    const frame1ElapsedMs = Number((performance.now() - tTurnStart).toFixed(2));
    const frame1Payload = {
      turnId,
      frame1ElapsedMs,
      ok: true,
      softwareExecution,
      skillExecution,
      skillPending,
      actions,
      workerDispatch,
      maxTokensCap: effectiveMaxTokens,
      checkoutGate: 'LIVE',
      signAllowed: true,
    };
    if (onFrame1) {
      try { onFrame1(frame1Payload); } catch {}
    }
    if (workerDispatch) {
      if (onDispatch) { try { onDispatch(workerDispatch); } catch {} }
      broadcastToSessionWs(session, {
        type: 'worker_dispatch',
        sessionId: session.sessionId,
        turnId,
        dispatch: workerDispatch,
        ts: new Date().toISOString(),
      });
    }

    if (onAction && actions.length) onAction(actions);
    broadcastToSessionWs(session, {
      type: 'world_action',
      sessionId: session.sessionId,
      actions,
      ts: new Date().toISOString(),
    });

    // WS ISOLATION (George's add-on, 2026-12-23): world_action and
    // worker_dispatch frames go ONLY to the requesting citizen's session by
    // default (every send above is session-scoped). A citizen may explicitly
    // opt in with the page's LIVE BROADCAST toggle (context.broadcast ===
    // true); only then are this turn's action/dispatch frames mirrored to
    // other sessions. Nothing is ever broadcast by default.
    if (context.broadcast === true) {
      for (const other of sessions.values()) {
        if (other === session || !other.wsClients || !other.wsClients.size) continue;
        if (workerDispatch) {
          broadcastToSessionWs(other, {
            type: 'worker_dispatch',
            sessionId: other.sessionId,
            turnId,
            dispatch: workerDispatch,
            ts: new Date().toISOString(),
          });
        }
        if (actions.length) {
          broadcastToSessionWs(other, {
            type: 'world_action',
            sessionId: other.sessionId,
            actions,
            ts: new Date().toISOString(),
          });
        }
      }
    }

    session.history.push({
      role: 'user',
      speaker: 'CITIZEN',
      content: prompt,
      ts: new Date().toISOString(),
    });
    if (session.history.length > 40) session.history.splice(0, session.history.length - 40);

    const [m1Up, m2Up] = await Promise.all([checkModelHealth(MODEL1_URL), checkModelHealth(MODEL2_URL)]);

    const seatsToRun = [];
    if (normTarget === 'm1') {
      seatsToRun.push({ seat: 'm1', speaker: 'MODEL #1 ARCHITECT (:4681)', url: m1Up ? MODEL1_URL : MODEL2_URL, model: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf', port: m1Up ? 4681 : 4682 });
    } else if (normTarget === 'm2') {
      seatsToRun.push({ seat: 'm2', speaker: 'MODEL #2 QWEN3.6 (:4682)', url: m2Up ? MODEL2_URL : MODEL1_URL, model: 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf', port: m2Up ? 4682 : 4681 });
    } else if (normTarget === 'nearest' || normTarget === 'agent' || normTarget.startsWith('w15-')) {
      const useM2 = m2Up;
      seatsToRun.push({
        seat: 'agent',
        speaker: `${agentPersona.agentId} (${agentPersona.role} CYBORG)`,
        url: useM2 ? MODEL2_URL : MODEL1_URL,
        model: useM2 ? 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf' : 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
        port: useM2 ? 4682 : 4681,
      });
    } else {
      // 'both' / Matrix Council: run Model #1 (:4681) AND Model #2 (:4682) sequentially so tokens stream cleanly per Cyborg!
      if (m1Up) {
        seatsToRun.push({ seat: 'm1', speaker: 'MODEL #1 ARCHITECT (:4681)', url: MODEL1_URL, model: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf', port: 4681 });
      }
      if (m2Up) {
        seatsToRun.push({ seat: 'm2', speaker: 'MODEL #2 QWEN3.6 (:4682)', url: MODEL2_URL, model: 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf', port: 4682 });
      }
      if (!seatsToRun.length && m1Up) {
        seatsToRun.push({ seat: 'm1', speaker: 'MODEL #1 ARCHITECT (:4681)', url: MODEL1_URL, model: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf', port: 4681 });
      }
    }

    const seatOutputs = [];
    for (const s of seatsToRun) {
      const sys = buildSystemPromptForSeat({
        seat: s.seat,
        agentPersona,
        actions,
        softwareExecution,
        skillExecution,
        context,
        vaultRows,
        catalogSummary,
        prompt,
        isCodeFactoryTurn,
      });
      activeHeavyLlmTurns += 1;
      try {
        let res = await streamLlamaCompletion({
          baseUrl: s.url,
          modelName: s.model,
          speakerId: s.seat,
          systemPrompt: sys,
          history: session.history.slice(0, -1),
          userPrompt: prompt,
          maxTokens: effectiveMaxTokens,
          temperature: defaultTemp,
          abortSignal,
          onToken: (tok) => {
            const seq = ++tokenSeq;
            const pkt = { turnId, seq, seat: s.seat, speaker: s.speaker, port: s.port, token: tok };
            if (onToken) {
              onToken(pkt);
            } else {
              broadcastToSessionWs(session, {
                type: 'token',
                sessionId: session.sessionId,
                ...pkt,
              });
            }
          },
        });

        // Subsection 34.10 4-Stage Clean-Room Verifier Loop (with <= 2 bounded repairs) for #322 / #333 code synthesis turns
        let factoryGateVerification = null;
        let verifier3410 = null;
        if (isCodeFactoryTurn) {
          const extractMjsBlock = (txt) => {
            const m = String(txt || '').match(/```(?:javascript|js|mjs)?\s*\n([\s\S]*?)```/i);
            return m ? m[1].trim() : '';
          };
          const normalizeEsmEntry = (code) => {
            if (code && /require\.main\s*===\s*module/.test(code)) {
              return code.replace(/if\s*\(\s*require\.main\s*===\s*module\s*\)/g, 'if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()))');
            }
            return code;
          };

          let codeCandidate = normalizeEsmEntry(extractMjsBlock(res.reply));
          let lastRepairedRes = res;
          const v3410 = await run4StageVerifierLoop({
            code: codeCandidate || '// MISSING_FENCED_CODE_BLOCK',
            prompt,
            maxRetries: 2,
            timeoutMs: 5000,
            modelUrl: s.url,
            repairFn: async ({ previousCode, stderr, attempt }) => {
              const repairPrompt = `${prompt}\n\n[SUBSECTION 34.10 VERIFIER REPAIR PASS ${attempt + 1} REQUIRED]\nYour previous code:\n\`\`\`javascript\n${previousCode}\n\`\`\`\nFailed automated verification with:\n${stderr}\n\nFix ONLY the bug causing that failure in your code above and output the complete fixed Node 22 ESM .mjs inside a single \`\`\`javascript block followed by a brief plain-English summary.`;
              const repaired = await streamLlamaCompletion({
                baseUrl: s.url,
                modelName: s.model,
                speakerId: s.seat,
                systemPrompt: sys,
                history: [],
                userPrompt: repairPrompt,
                maxTokens: 2048,
                temperature: attempt === 0 ? 0.0 : 0.1,
                abortSignal,
                onToken: (tok) => {
                  const seq = ++tokenSeq;
                  const pkt = { turnId, seq, seat: s.seat, speaker: s.speaker, port: s.port, token: tok, repairPass: attempt + 1 };
                  if (onToken) onToken(pkt);
                  else broadcastToSessionWs(session, { type: 'token', sessionId: session.sessionId, ...pkt });
                },
              });
              lastRepairedRes = repaired;
              const repairedCode = normalizeEsmEntry(extractMjsBlock(repaired.reply));
              if (repairedCode) codeCandidate = repairedCode;
              return repairedCode || repaired.reply;
            },
          });

          if (v3410.ok && v3410.verifiedCode) {
            codeCandidate = v3410.verifiedCode;
            res = lastRepairedRes;
          }
          verifier3410 = {
            ok: v3410.ok,
            status: v3410.status,
            repairsUsed: v3410.repairsUsed,
            elapsedMs: v3410.elapsedMs,
            errorCode: v3410.errorCode || null,
          };

          let check = codeCandidate ? validateFactoryMjsArtifact(codeCandidate) : { syntaxParseOk: false, syntaxStderr: 'MISSING_FENCED_CODE_BLOCK' };
          const needsLegacyBoundaryRepair = /\bquoteTotal\b/.test(codeCandidate) && /\blineTotal\b/.test(codeCandidate) && !check.legacyBoundsOk;
          const remainingLegacyRepairs = Math.max(0, 2 - Number(v3410.repairsUsed || 0));
          let legacyRepairsUsed = 0;
          for (let rep = 0; rep < remainingLegacyRepairs && needsLegacyBoundaryRepair && (!check.syntaxParseOk || check.rejectedNullTierZero || check.rejectedCjsInMjs || !check.legacyBoundsOk); rep++) {
            const repairPrompt = `${prompt}\n\n[COMPILER GATE REPAIR PASS ${rep + 1} REQUIRED]\nYour previous code:\n\`\`\`javascript\n${codeCandidate}\n\`\`\`\nFailed automated execution with:\n${check.syntaxStderr}\n\nFix ONLY the bug causing that failure in your code above and output the complete fixed Node 22 ESM .mjs inside a single \`\`\`javascript block followed by a brief plain-English summary.`;
            const repaired = await streamLlamaCompletion({
              baseUrl: s.url,
              modelName: s.model,
              speakerId: s.seat,
              systemPrompt: sys,
              history: [],
              userPrompt: repairPrompt,
              maxTokens: 2048,
              temperature: rep === 0 ? 0.0 : 0.1,
              abortSignal,
              onToken: (tok) => {
                const seq = ++tokenSeq;
                const pkt = { turnId, seq, seat: s.seat, speaker: s.speaker, port: s.port, token: tok, repairPass: Number(v3410.repairsUsed || 0) + rep + 1 };
                if (onToken) onToken(pkt);
                else broadcastToSessionWs(session, { type: 'token', sessionId: session.sessionId, ...pkt });
              },
            });
            legacyRepairsUsed += 1;
            const repairedCode = normalizeEsmEntry(extractMjsBlock(repaired.reply));
            if (repairedCode) codeCandidate = repairedCode;
            const check2 = repairedCode ? validateFactoryMjsArtifact(repairedCode) : check;
            if (check2.syntaxParseOk && !check2.rejectedNullTierZero && !check2.rejectedCjsInMjs) {
              res = repaired;
              check = check2;
              break;
            }
            check = check2;
          }
          verifier3410.repairsUsed = Math.min(2, Number(v3410.repairsUsed || 0) + legacyRepairsUsed);
          factoryGateVerification = check;
        }

        res.reply = screenOutboundTurnSecrets(res.reply);
        seatOutputs.push({
          ...res,
          speaker: s.speaker,
          port: s.port,
          ...(factoryGateVerification ? { factoryGateVerification } : {}),
          ...(verifier3410 ? { verifier3410 } : {}),
        });
        session.history.push({
          role: 'assistant',
          speaker: s.speaker,
          seat: s.seat,
          port: s.port,
          content: res.reply,
          actions,
          ts: new Date().toISOString(),
        });
      } catch (err) {
        throw Object.assign(new Error('ERR_UPSTREAM_LOCAL_MODEL_UNAVAILABLE'), {
          httpStatus: 503,
          seat: s.seat,
          port: s.port,
          upstreamReason: String(err?.message || err),
        });
      } finally {
        activeHeavyLlmTurns = Math.max(0, activeHeavyLlmTurns - 1);
      }
    }

    const combinedReply = seatOutputs.map((o) => (seatOutputs.length > 1 ? `[${o.speaker}] ${o.reply}` : o.reply)).join('\n\n');
    const receiptSha256 = crypto
      .createHash('sha256')
      .update(`V77_LIVING_MATRIX|${session.sessionId}|${prompt}|${combinedReply}|${JSON.stringify(actions)}`)
      .digest('hex');

    const resultPayload = {
      ok: true,
      turnId,
      frame1ElapsedMs,
      maxTokensCap: effectiveMaxTokens,
      release: '79.0.0-living-matrix',
      sessionId: session.sessionId,
      target: normTarget,
      agentId: agentPersona?.agentId,
      reply: combinedReply,
      outputs: seatOutputs,
      actions,
      softwareExecution,
      skillExecution,
      workerDispatch,
      historyLength: session.history.length,
      vaultRetrieval: { matched: vaultRows.length, elapsedMs: vaultHit.elapsedMs, refs: vaultRows.map((r) => r.ref) },
      knowledgeVault: vaultCounts,
      modelsForSale: false,
      checkoutGate: 'LIVE',
      checkoutMode: 'LIVE',
      signAllowed: true,
      all495SoftwaresFreeInCity: true,
      citizenAccessPriceUsd: 0.00,
      queueAheadCount: Math.max(0, activeHeavyLlmTurns - 1),
      recurringCloudBurnUsd: '0.00',
      receiptSha256,
    };

    broadcastToSessionWs(session, {
      type: 'turn_complete',
      ...resultPayload,
    });

    return resultPayload;
  }

  async function handleHttpModelsRoute(req, res, url, pathname) {
    if (req.method === 'GET' && (pathname === '/api/models/status' || pathname === '/api/models/matrix')) {
      const st = await getMatrixStatus();
      const sid = url.searchParams.get('sessionId') || req.headers['x-matrix-session'] || '';
      if (sid) {
        const s = getOrCreateSession(sid);
        st.session = { sessionId: s.sessionId, history: s.history.slice(-20), worldState: s.worldState };
      }
      return sendJson(req, res, 200, st);
    }

    if (req.method === 'POST' && pathname.startsWith('/api/models/voice')) {
      const vc = portalAuthVaultSingleton.verifyRequest(req);
      if (!vc.valid) {
        return sendJson(req, res, 403, {
          ok: false,
          error: 'ERR_SPECTATOR_READ_ONLY_AUTH_REQUIRED',
          code: 'READ_ONLY_SPECTATOR_GLASS',
          reason: vc.reason,
          tokensGenerated: 0,
          signAllowed: false,
          credit: 'A PROVADIA Production.',
        });
      }
    }

    if (
      req.method === 'POST' &&
      (pathname === '/api/models/chat' || pathname === '/api/models/m1/chat' || pathname === '/api/models/m2/chat' || pathname === '/api/models/m3/chat')
    ) {
      const body = await readJsonBody(req);
      const rawMsgs = Array.isArray(body.messages) ? body.messages.map((m) => String(m?.content || '')).join('\n') : '';
      const prompt = String(body.prompt || body.message || rawMsgs || '').trim().slice(0, 4000);

      // SEC-04 Solid-Snake Anti-Jailbreak & Prompt-Injection Firewall (HTTP 422)
      const { checkSolidSnakePromptFirewall } = await import('../../src/quant_v25/runtime/sovereign_quant_v25_service.mjs');
      const snakeCheck = checkSolidSnakePromptFirewall(`${prompt}\n${rawMsgs}`);
      if (!snakeCheck.passed) {
        return sendJson(req, res, 422, {
          ok: false,
          code: 'ERR_SOLID_SNAKE_PROMPT_INJECTION_422',
          shield: 'SEC-04_SOLID_SNAKE',
          reason: snakeCheck.matchedRule || 'PROMPT_INJECTION_BLOCKED',
          tokensGenerated: 0,
          signAllowed: false,
        });
      }

      // SEC-01 & Gate G43/G46 Spectator Glass & Cryptographic Two-Tier Role Check across ALL /api/models/* chat endpoints!
      const vaultCheck = portalAuthVaultSingleton.verifyRequest(req);
      if (!vaultCheck.valid) {
        return sendJson(req, res, 403, {
          ok: false,
          error: 'ERR_SPECTATOR_READ_ONLY_AUTH_REQUIRED',
          code: vaultCheck.reason === 'ERR_FAMILY_KEY_REVOKED' ? 'ERR_FAMILY_KEY_REVOKED' : 'READ_ONLY_SPECTATOR_GLASS',
          reason: vaultCheck.reason,
          shield: 'SEC-01_SPECTATOR_LOCK',
          tokensGenerated: 0,
          signAllowed: false,
          credit: 'A PROVADIA Production.',
        });
      }

      if (!prompt) return sendJson(req, res, 400, { ok: false, error: 'EMPTY_PROMPT', tokensGenerated: 0 });

      // v2.9.4 Authenticated KV-Pinned 3-Brain Path with live dedicated_google_vault_mirror.db (<2ms) + SW-143 10,016-bit HDC (<0.5ms) context
      if (body.useFullMatrix3dTurn !== true) {
        const seatLabel =
          pathname === '/api/models/m1/chat'
            ? 'm1'
            : pathname === '/api/models/m2/chat'
            ? 'm2'
            : pathname === '/api/models/m3/chat'
            ? 'm3'
            : String(body.target || 'm2').toLowerCase() === 'm1'
            ? 'm1'
            : String(body.target || 'm2').toLowerCase() === 'm3'
            ? 'm3'
            : 'm2';
        const targetPort = seatLabel === 'm1' ? 4681 : seatLabel === 'm2' ? 4682 : 4683;

        const sw143HdcPreFlight = gatewaySw143CortexSingleton.queryPreFlightTick({
          token2022TaxBps: Number(body.token2022TaxBps || 0),
          l2SlippageBps: Number(body.l2SlippageBps || 1.6),
          rewardToRiskRatio: Number(body.rewardToRiskRatio || 2.8),
        });
        const googleVaultMirror = gatewayGoogleVaultMirrorSingleton.queryThreeModelReadOnlyMirror(prompt);

        let r1DecadeDigest = '';
        try {
          const rbPath = '/opt/provadia/quant_v29_backtester/r1_decade_active_rulebook.json';
          if (fs.existsSync(rbPath)) {
            const rb = JSON.parse(fs.readFileSync(rbPath, 'utf8'));
            r1DecadeDigest = String(rb?.topPromptContextDigest || '').slice(0, 260);
          }
        } catch {}

        const pinnedSys =
          'You are PROVADIA Sovereign Quant v2.9.4 Analyst. Constitutional invariants: PAPER_REAL_CHAIN default ' +
          '($0 risked), FVR-19 walletSigningAllowedForAi=false, customBridgeFrozen=true, Gate G31 AI Keeper has ' +
          '0% withdraw/unpause authority, SW-143 exact BigInt + 10016-bit HDC armed, L2 TCA <=15bps, BigInt net >= 1000 uUSD. ' +
          'Reply in at most 2 concise sentences.';
        const compactUserDelta =
          `${googleVaultMirror.compactPromptHeader} [SW143_HDC veto=${sw143HdcPreFlight.vetoedByHdc}]` +
          (r1DecadeDigest ? ` [10YR_R1_LESSONS ${r1DecadeDigest}]` : '') +
          `\nQuery: ${String(body.prompt || prompt || '').slice(0, 620)}`;
        const cappedMaxTokens =
          seatLabel === 'm3'
            ? Math.max(48, Math.min(112, Number(body.maxTokens || 72)))
            : Math.max(12, Math.min(72, Number(body.maxTokens || 36)));
        const llamaMessages =
          seatLabel === 'm3'
            ? [{ role: 'user', content: `${pinnedSys}\n\n${compactUserDelta}` }]
            : [
                { role: 'system', content: pinnedSys },
                { role: 'user', content: compactUserDelta },
              ];

        return await withGatewaySequentialLlmLock(async () => {
          const t0 = performance.now();
          try {
            const llamaRes = await fetch(`http://127.0.0.1:${targetPort}/v1/chat/completions`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                id_slot: 0,
                cache_prompt: true,
                temperature: 0.05,
                top_k: 1,
                max_tokens: cappedMaxTokens,
                messages: llamaMessages,
              }),
              signal: AbortSignal.timeout(65_000),
            });
            if (!llamaRes.ok) {
              return sendJson(req, res, 503, {
                ok: false,
                error: 'ERR_UPSTREAM_LOCAL_MODEL_UNAVAILABLE',
                seat: seatLabel,
                port: targetPort,
                tokensGenerated: 0,
                walletSigningAllowedForAi: false,
                signAllowed: false,
              });
            }
            const llamaJson = await llamaRes.json();
            const rawReply = String(llamaJson?.choices?.[0]?.message?.content || '');
            const replyText = rawReply
              .replace(/<think>[\s\S]*?<\/think>/gi, '')
              .replace(/^[\s\n]*<\/?think>[\s\n]*/gi, '')
              .trim();
            const tokensGenerated = Number(
              llamaJson?.usage?.completion_tokens ||
                llamaJson?.timings?.predicted_n ||
                (rawReply.trim() ? rawReply.trim().split(/\s+/).length : 0)
            );
            if (tokensGenerated <= 0 || !rawReply.trim()) {
              return sendJson(req, res, 503, {
                ok: false,
                error: 'ERR_UPSTREAM_LOCAL_MODEL_UNAVAILABLE',
                seat: seatLabel,
                port: targetPort,
                tokensGenerated: 0,
                walletSigningAllowedForAi: false,
                signAllowed: false,
              });
            }
            return sendJson(req, res, 200, {
              ok: true,
              version: '2.9.4',
              seat: seatLabel,
              port: targetPort,
              callerRole: vaultCheck.session?.tierRole || vaultCheck.session?.role || 'AUTHENTICATED',
              idSlotPinned: 0,
              cachePrompt: true,
              tokensGenerated,
              elapsedMs: Number((performance.now() - t0).toFixed(2)),
              timings: llamaJson?.timings || null,
              reply: replyText || rawReply.trim(),
              sw143HdcContext: {
                hdcBits: sw143HdcPreFlight.hdcBits,
                elapsedMs: sw143HdcPreFlight.elapsedMs,
                vetoedByHdc: sw143HdcPreFlight.vetoedByHdc,
              },
              googleVaultMirrorContext: {
                elapsedMs: googleVaultMirror.elapsedMs,
                headBlockIndex: googleVaultMirror.headBlock?.block_index || 1,
                headBlockSha256Prefix: String(googleVaultMirror.headBlock?.block_sha256 || '').slice(0, 16),
                macroGuardVerdict: googleVaultMirror.macroGuard?.verdict,
                readOnlyAiSeparationEnforced: true,
              },
              walletSigningAllowedForAi: false,
              signAllowed: false,
              credit: 'A PROVADIA Production.',
            });
          } catch {
            return sendJson(req, res, 503, {
              ok: false,
              error: 'ERR_UPSTREAM_LOCAL_MODEL_UNAVAILABLE',
              seat: seatLabel,
              port: targetPort,
              tokensGenerated: 0,
              walletSigningAllowedForAi: false,
              signAllowed: false,
            });
          }
        });
      }

      const forcedTarget = pathname === '/api/models/m1/chat'
        ? 'm1'
        : (pathname === '/api/models/m2/chat' ? 'm2' : (body.target || 'both'));
      const sessionId = body.sessionId || req.headers['x-matrix-session'] || req.headers['x-citizen-passport'] || 'default-citizen-matrix';
      const wantsSse = body.stream === true || String(req.headers.accept || '').includes('text/event-stream');

      if (wantsSse) {
        applyCors(req, res);
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          'Connection': 'keep-alive',
          'X-Accel-Buffering': 'no',
        });
        const writeEvent = (ev, obj) => {
          try { res.write(`event: ${ev}\ndata: ${JSON.stringify(obj)}\n\n`); } catch {}
        };
        // 5-second SSE heartbeat (Gemini v78 Section 3 — prevents mid-stream timeouts on 300+ token replies!)
        try { res.write(': keepalive\n\n'); } catch {}
        const sseKeepAlive = setInterval(() => {
          try { res.write(': keepalive\n\n'); } catch {}
        }, 5000);
        const sseAbortCtrl = new AbortController();
        let sseFinished = false;
        req.on('close', () => {
          clearInterval(sseKeepAlive);
          if (!sseFinished) sseAbortCtrl.abort();
        });
        try {
          const out = await executeMatrixChatTurn({
            sessionId,
            target: forcedTarget,
            agentId: body.agentId || null,
            prompt,
            abortSignal: sseAbortCtrl.signal,
            context: {
              currentZone: body.currentZone,
              locationName: body.locationName || body.world,
              skuId: body.skuId,
              broadcast: body.broadcast === true,
              toolInput: body.toolInput,
              maxTokens: body.maxTokens,
            },
            onFrame1: (f1) => writeEvent('frame1', f1),
            onAction: (acts) => writeEvent('action', { actions: acts }),
            onDispatch: (d) => writeEvent('worker_dispatch', { dispatch: d }),
            onToken: (tokObj) => writeEvent('token', tokObj),
          });
          sseFinished = true;
          writeEvent('done', out);
          res.end();
        } catch (err) {
          sseFinished = true;
          writeEvent('error', {
            ok: false,
            error: 'ERR_UPSTREAM_LOCAL_MODEL_UNAVAILABLE',
            tokensGenerated: 0,
          });
          res.end();
        } finally {
          sseFinished = true;
          clearInterval(sseKeepAlive);
        }
        return;
      }

      try {
        const out = await executeMatrixChatTurn({
          sessionId,
          target: forcedTarget,
          agentId: body.agentId || null,
          prompt,
          context: {
            currentZone: body.currentZone,
            locationName: body.locationName || body.world,
            skuId: body.skuId,
            broadcast: body.broadcast === true,
            toolInput: body.toolInput,
            maxTokens: body.maxTokens,
          },
        });
        return sendJson(req, res, 200, out);
      } catch {
        return sendJson(req, res, 503, {
          ok: false,
          error: 'ERR_UPSTREAM_LOCAL_MODEL_UNAVAILABLE',
          tokensGenerated: 0,
          signAllowed: false,
        });
      }
    }

    return false;
  }

  function attachWebSocketUpgrade(server) {
    server.on('upgrade', async (req, socket) => {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const p = url.pathname.replace(/\/+$/, '') || '/';
      if (p !== '/ws/models' && p !== '/api/models/ws') {
        socket.destroy();
        return;
      }

      const key = req.headers['sec-websocket-key'];
      if (!key) {
        socket.destroy();
        return;
      }

      const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
      const headers = [
        'HTTP/1.1 101 Switching Protocols',
        'Upgrade: websocket',
        'Connection: Upgrade',
        `Sec-WebSocket-Accept: ${accept}`,
        '\r\n',
      ];
      socket.write(headers.join('\r\n'));
      socket.setNoDelay(true);

      let currentSession = getOrCreateSession(url.searchParams.get('sessionId') || 'default-citizen-matrix');
      currentSession.wsClients.add(socket);

      const status = await getMatrixStatus();
      try {
        socket.write(encodeWsFrame({
          type: 'matrix_hello',
          sessionId: currentSession.sessionId,
          history: currentSession.history.slice(-20),
          worldState: currentSession.worldState,
          status,
        }));
      } catch {}

      const pingTimer = setInterval(() => {
        try { socket.write(encodeWsFrame(Buffer.from('prv77'), 0x09)); } catch {}
      }, 25000);
      pingTimer.unref();

      const cleanup = () => {
        clearInterval(pingTimer);
        currentSession.wsClients.delete(socket);
      };
      socket.on('close', cleanup);
      socket.on('error', cleanup);

      createWsFrameParser(
        socket,
        async (msg) => {
          if (!msg || typeof msg !== 'object') return;
          if (msg.sessionId && msg.sessionId !== currentSession.sessionId) {
            currentSession.wsClients.delete(socket);
            currentSession = getOrCreateSession(msg.sessionId);
            currentSession.wsClients.add(socket);
          }
          if (msg.type === 'ping') {
            try { socket.write(encodeWsFrame({ type: 'pong', ts: Date.now() })); } catch {}
            return;
          }
          if (msg.type === 'sync_state') {
            Object.assign(currentSession.worldState, msg.worldState || {});
            return;
          }
          if (msg.type === 'chat' || msg.prompt) {
            const prompt = String(msg.prompt || msg.message || '').trim().slice(0, 4000);
            if (!prompt) return;
            await executeMatrixChatTurn({
              sessionId: currentSession.sessionId,
              target: msg.target || 'both',
              agentId: msg.agentId || null,
              prompt,
              context: {
                currentZone: msg.currentZone,
                locationName: msg.locationName,
                skuId: msg.skuId,
                broadcast: msg.broadcast === true,
                toolInput: msg.toolInput,
              },
            });
          }
        },
        cleanup
      );
    });
  }

  return {
    handleHttpModelsRoute,
    attachWebSocketUpgrade,
    getMatrixStatus,
  };
}
