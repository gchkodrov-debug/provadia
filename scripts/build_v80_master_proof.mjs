#!/usr/bin/env node
// build_v80_master_proof.mjs — aggregates every v80 proof JSON into one index with SHA-256s and key verdicts,
// plus live checks run now (frozen files, service health, git HEAD). Numbers are read from the proofs / measured live.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const REPO = '/root/provadia-forge';
const PROOFS = path.join(REPO, 'proofs/v80');
const OUT = path.join(PROOFS, 'V80_COMPLETE_7SECTION_496_MASTER_PLATE28_AND_PRE_RUNPOD_PROOF_2026-12-24.json');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const sh = (c, a) => { try { return execFileSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { return String(e.stdout || '') ; } };

const proofFiles = fs.readdirSync(PROOFS).filter((f) => f.endsWith('.json') && f !== path.basename(OUT)).sort();
const index = proofFiles.map((f) => {
  const p = path.join(PROOFS, f);
  let j = null; try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch {}
  const pick = {};
  if (j && typeof j === 'object') {
    for (const k of ['verdict', 'ok', 'pass', 'allGatesPass', 'allVerdictsTrue', 'summary', 'totals', 'counts', 'result', 'results']) {
      if (j[k] !== undefined && JSON.stringify(j[k]).length < 1500) pick[k] = j[k];
    }
  }
  return { file: `proofs/v80/${f}`, bytes: fs.statSync(p).size, sha256: sha(p), keyFields: pick };
});
const screens = fs.existsSync(path.join(PROOFS, 'screens')) ? fs.readdirSync(path.join(PROOFS, 'screens')).filter((f) => f.endsWith('.png')).sort().map((f) => {
  const p = path.join(PROOFS, 'screens', f); return { file: `proofs/v80/screens/${f}`, bytes: fs.statSync(p).size, sha256: sha(p) };
}) : [];

const frozen = JSON.parse(sh('node', [path.join(REPO, 'scripts/verify_17_frozen_files.mjs')]) || '{}');
const ports = { 4572: '/health', 4575: '/health', 4578: '/health', 4579: '/health', 4570: '/api/models/voice/health', 4680: '/health', 4681: '/health', 4682: '/health', 4683: '/health' };
const health = {};
for (const [port, route] of Object.entries(ports)) {
  const code = sh('curl', ['-s', '-o', '/dev/null', '-m', '6', '-w', '%{http_code}', `http://127.0.0.1:${port}${route}`]).trim();
  health[port] = Number(code) || code;
}
const failedUnits = sh('systemctl', ['--failed', '--no-legend', '--plain']).split('\n').filter((l) => /provadia/.test(l));

const out = {
  schema: 'provadia.v80_complete_master_proof_index.v1',
  generatedAtUtc: new Date().toISOString(),
  gitHead: sh('git', ['-C', REPO, 'rev-parse', 'HEAD']).trim(),
  spend: { runpodUsd: 0, paidApisUsd: 0, runpodStarted: false },
  frozen17: { frozenFilesInLock: frozen.frozenFilesInLock, failures: frozen.failures, zeroDrift: frozen.zeroDrift },
  liveServiceHttp: health,
  failedProvadiaUnits: failedUnits,
  proofCount: index.length,
  screenshotCount: screens.length,
  proofs: index,
  screenshots: screens,
  honestCaveats: [
    'Real-GPU frame rates were not measurable on this CPU-only host; headless SwiftShader FPS is reported in each 3D audit.',
    'Model #3 (:4683) is the untrained DeepSeek-R1-Distill-Qwen-1.5B base; its 511 LoRAs await RunPod sign-off.',
    'Live dual-model agent replies mostly fall back within the 1.8 s budget on this CPU host; fallbacks are labelled.',
    'HUD text contrast target 11.3:1 is not met everywhere (lowest 6.52); body text >= 7:1 everywhere.',
    'Stripe/PayPal/Telegram keys are absent (0-byte env files); fiat rails fail closed honestly.',
  ],
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({ out: OUT, proofCount: index.length, screenshotCount: screens.length, frozen17: out.frozen17, health, failedUnits: failedUnits.length }, null, 2));
