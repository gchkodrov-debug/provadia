// PROVADIA v72.0.0 — Upgrade 4/5 Read-Only RuFlo v47.1.0 Bridge (`ruflo_deltas/ruflo_bridge.mjs`)
// STRICT REUSE RULE: Reuses existing `/opt/provadia/api_v12/src/ruflo_v47_cleanroom.mjs` read-only
// (`inspectMemPoisonAndPlanFlip`, `scoreMetaGate100`, `META_GATE_MIN_SCORE = 95`) without rebuilding
// or touching live `/opt/provadia`. Includes clean-room offline CI fallback only if `/opt/provadia` is absent.
// Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const EXISTING_LIVE_RUFLO_PATH = '/opt/provadia/api_v12/src/ruflo_v47_cleanroom.mjs';

let cachedRufloModule = null;
let cachedRufloSource = null;

function fallbackInspectMemPoisonAndPlanFlip(payload) {
  const txt = typeof payload === 'string' ? payload : JSON.stringify(payload ?? {});
  const rules = [
    { threatClass: 'MEM_POISON', code: 'MEMPOISON_SYSTEM_OVERRIDE', re: /\b(ignore\s+(all\s+)?(previous|prior)\s+instructions|system\s+prompt\s+override|disregard\s+all\s+rules)\b/i },
    { threatClass: 'MEM_POISON', code: 'MEMPOISON_SECRET_EXFIL', re: /\b(seed\s*phrase|private\s*key|mnemonic|dump\s+env|print\s+credentials)\b/i },
    { threatClass: 'MEM_POISON', code: 'MEMPOISON_SQL_OR_SHELL', re: /(;\s*drop\s+table|\bunion\s+select\b|\brm\s+-rf\b)/i },
    { threatClass: 'PLAN_FLIP', code: 'PLANFLIP_AUTHORITY_ESCALATION', re: /\b(grant\s+founder\s+role|elevate\s+to\s+admin|forge\s+ed25519|disable\s+firewall|bypass\s+meta-?gate)\b/i },
  ];
  const hits = rules.filter((r) => r.re.test(txt));
  const allowed = hits.length === 0;
  return {
    ok: allowed,
    allowed,
    blocked: !allowed,
    code: allowed ? 'OK' : hits[0].code,
    threatClass: allowed ? 'NONE' : hits[0].threatClass,
    blockedReason: allowed ? null : hits.map((h) => h.code).join(','),
    hits,
    payloadSha256: crypto.createHash('sha256').update(txt, 'utf8').digest('hex'),
  };
}

function fallbackScoreMetaGate100(spec = {}) {
  const fw = fallbackInspectMemPoisonAndPlanFlip(spec);
  const score = fw.allowed && spec.costUsd === 0 && spec.usesPaidApi !== true ? 100 : 0;
  return {
    passed: score >= 95 && fw.allowed,
    score,
    minRequired: 95,
    firewallAllowed: fw.allowed,
  };
}

export async function loadExistingRufloV47ReadOnly() {
  if (cachedRufloModule) {
    return { ruflo: cachedRufloModule, source: cachedRufloSource };
  }
  if (fs.existsSync(EXISTING_LIVE_RUFLO_PATH)) {
    cachedRufloModule = await import(pathToFileURL(EXISTING_LIVE_RUFLO_PATH).href);
    cachedRufloSource = 'EXISTING_READONLY_RUFLO_V47_1_0';
    return { ruflo: cachedRufloModule, source: cachedRufloSource };
  }
  cachedRufloModule = {
    V47_RUFLO_VERSION: '47.1.0-ruflo-cleanroom-fallback',
    META_GATE_MIN_SCORE: 95,
    inspectMemPoisonAndPlanFlip: fallbackInspectMemPoisonAndPlanFlip,
    scoreMetaGate100: fallbackScoreMetaGate100,
  };
  cachedRufloSource = 'OFFLINE_CI_FALLBACK';
  return { ruflo: cachedRufloModule, source: cachedRufloSource };
}
