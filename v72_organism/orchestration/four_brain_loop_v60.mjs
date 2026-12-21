// PROVADIA v60.0.0 REV 2 — 4-Brain Autonomous Civilization Loop
// Gemini Architect & Visual Auditor <-> Drive & GitHub Bus <-> Antigravity Builder <-> EVOLUTION 5-Stage Factory
// A PROVADIA Production.

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const FOUR_BRAIN_TOPOLOGY = Object.freeze({
  version: '60.0.0-REV2',
  brains: [
    { id: 'BRAIN_1_ARCHITECT', role: 'Gemini Architect & Visual Auditor (specs + 4K render critique)' },
    { id: 'BRAIN_2_BUS', role: 'Google Drive Shared Sync Desk + GitHub gchkodrov-debug/provadia Bus' },
    { id: 'BRAIN_3_BUILDER', role: 'Antigravity Master Builder (Hostinger KVM 8 v72-provadia-model-organism)' },
    { id: 'BRAIN_4_FACTORY', role: 'EVOLUTION 5-Stage Autonomous Software & 3D World Factory' },
  ],
  syncDeskFolderId: '1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua',
  targetBranch: 'v72-provadia-model-organism',
  founderLiveCheckoutGate: 'REHEARSAL',
  signAllowed: false,
});

export function runLoopCycle({ repoRoot = '/root/provadia-forge', dryRun = true } = {}) {
  const result = {
    timestampUtc: new Date().toISOString(),
    version: FOUR_BRAIN_TOPOLOGY.version,
    branch: FOUR_BRAIN_TOPOLOGY.targetBranch,
    stages: [],
  };

  // Stage 1: Architect spec presence check
  const graphExists = fs.existsSync(path.join(repoRoot, 'ORGANISM_GENESIS_TO_HEAD_GRAPH.json'));
  result.stages.push({ stage: 1, brain: 'BRAIN_1_ARCHITECT', ok: graphExists, detail: 'ORGANISM_GENESIS_TO_HEAD_GRAPH.json present' });

  // Stage 2: Bus read-only status
  let gitHead = 'unknown';
  try {
    gitHead = execSync(`git -C "${repoRoot}" rev-parse --short HEAD`, { encoding: 'utf8' }).trim();
  } catch {}
  result.stages.push({ stage: 2, brain: 'BRAIN_2_BUS', ok: gitHead !== 'unknown', detail: `HEAD=${gitHead}` });

  // Stage 3: Builder lock check
  const lockExists = fs.existsSync(path.join(repoRoot, 'BLUEPRINT_LOCK.json'));
  result.stages.push({ stage: 3, brain: 'BRAIN_3_BUILDER', ok: lockExists, detail: 'BLUEPRINT_LOCK.json preserved' });

  // Stage 4: EVOLUTION factory readiness
  const evoOk = fs.existsSync(path.join(repoRoot, 'v72_organism/evolution/evolution_cli.mjs'));
  result.stages.push({ stage: 4, brain: 'BRAIN_4_FACTORY', ok: evoOk, detail: dryRun ? 'DRY_RUN_READY' : 'LIVE_STAGE' });

  result.allOk = result.stages.every((s) => s.ok);
  return result;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = runLoopCycle({ dryRun: true });
  console.log(JSON.stringify(r, null, 2));
  if (!r.allOk) process.exit(1);
}
