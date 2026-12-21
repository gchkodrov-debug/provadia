// Pillar 3 — Autonomous Full-Stack Software & 3D World Creator
// Connects EVOLUTION 5-stage factory + OpenCode adapter + File 298 Offline Linux Computer + autoSproutVein
// A PROVADIA Production.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runEvolutionFiveStages } from '../evolution/evolution_cli.mjs';

export function createAutonomousArtifact({ id, title, index = 174, outDir = null }) {
  const evo = runEvolutionFiveStages({ id, title, index });
  const targetDir = outDir || fs.mkdtempSync(path.join(os.tmpdir(), 'provadia-evo-'));
  const written = [];
  for (const f of evo.stages['4_SYNTHESIZE'].files) {
    const fp = path.join(targetDir, f.relPath);
    fs.writeFileSync(fp, f.content, 'utf8');
    written.push(fp);
  }
  return {
    ok: evo.stages['5_VERIFY_STAGE'].passed,
    id,
    title,
    targetDir,
    writtenFiles: written,
    veins: evo.stages['3_WORLD_VEIN'].veins.length,
    credit: 'A PROVADIA Production.',
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = createAutonomousArtifact({ id: 'AUTO-TEST-174', title: 'Autonomous Self-Created Island & Engine' });
  console.log(JSON.stringify(res));
  fs.rmSync(res.targetDir, { recursive: true, force: true });
  if (!res.ok) process.exit(1);
}
