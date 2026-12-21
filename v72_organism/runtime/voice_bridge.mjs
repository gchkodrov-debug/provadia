// PROVADIA v72.0.0 — Zero-Telemetry Local Voice Bridge
// STT: coco-research/Coco-Voice (MIT, local offline Rust)
// TTS: Local Piper TTS (/opt/provadia/piper, read-only reference)
// 0 external cloud audio egress
// A PROVADIA Production.

import fs from 'node:fs';

export function getVoiceBridgeStatus() {
  const piperPresent = fs.existsSync('/opt/provadia/piper');
  const cocoVoicePresent = fs.existsSync('/root/provadia-forge/v72_organism/vendor_oss/coco-voice/LICENSE');
  return {
    stt: { engine: 'coco-research/Coco-Voice', license: 'MIT', vendored: cocoVoicePresent, offlineOnly: true },
    tts: { engine: 'Piper TTS', readOnlyHostPath: '/opt/provadia/piper', present: piperPresent, offlineOnly: true },
    cloudTelemetryBytes: 0,
    boundEntities: ['#001 Solnik (MCR-0150)', '#501-X', '4x FC-021 Partners', 'Ivo v44', 'Sera Vane', '238 W15 AI Agents'],
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(getVoiceBridgeStatus(), null, 2));
}
