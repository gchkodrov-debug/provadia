// Pillar 5 — Embodied Multimodal Voice & Proactive Agency Nervous System
// Wires v72.0.0 + Proactive Coco (Apache-2.0) + Coco-Voice (MIT) + Local Piper TTS
// across #001 Solnik (MCR-0150), #501-X, 4 FC-021 Partners, Ivo v44, Sera Vane & 238 W15 Agents
// A PROVADIA Production.

import fs from 'node:fs';
import { getVoiceBridgeStatus } from '../runtime/voice_bridge.mjs';

export function getEmbodiedStatus(root = '/root/provadia-forge') {
  const agents = JSON.parse(fs.readFileSync(`${root}/v72_organism/embodiment/agents_238_manifest.json`, 'utf8'));
  const voice = getVoiceBridgeStatus();
  return {
    ok: agents.counts.embodiedW15Agents === 238 && agents.counts.deviceArtifacts === 25,
    heroEntities: agents.heroEntities,
    counts: agents.counts,
    voice,
    proactiveObserver: 'collaborative-agents/coco (Apache-2.0, arXiv:2611.13457)',
    executor: 'Pi Proactive Executor + Magnitude Apache-2.0',
    fiveDeviceDoors: ['Windows', 'macOS Universal', 'iOS/iPadOS', 'Android', 'Linux'],
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(getEmbodiedStatus(), null, 2));
}
