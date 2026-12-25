// PROVADIA v80 — Local voice proof generator. Every number below is measured live against the running
// provadia-voice-4570 service (no hardcoded results). Writes proofs/v80/LOCAL_VOICE_WHISPER_KOKORO_PROOF_2026-12-24.json
// Usage: node scripts/v80_voice_proof.mjs [apiBase] [headlessJson]
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const API = process.argv[2] || 'http://127.0.0.1:4570/api/models/voice';
const HEADLESS = process.argv[3] || '/root/provadia-forge/proofs/v80/voice_bar_v80_headless_barge_in_2026-12-24.json';
const ROOT = '/root/provadia-forge';
const OUT = `${ROOT}/proofs/v80/LOCAL_VOICE_WHISPER_KOKORO_PROOF_2026-12-24.json`;
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const fileSha = (p) => sha(fs.readFileSync(p));
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
const pkg = (p) => { try { const j = JSON.parse(fs.readFileSync(`${ROOT}/models/voice_kokoro/node_modules/${p}/package.json`, 'utf8')); return { name: p, version: j.version, license: j.license }; } catch { return { name: p, missing: true }; } };

const health0 = await (await fetch(`${API}/health`)).json();

// 1) Round-trip self-test on all 9 mapped voices (TTS → STT → WER)
const rt = await (await fetch(`${API}/roundtrip-selftest`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ all: true }) })).json();
// verify saved wav sha256 independently from disk
for (const r of rt.results) if (r.audio && r.audio.savedPath) r.audio.diskSha256Verified = fileSha(r.audio.savedPath) === r.audio.wavSha256;

// 2) STT latency on a ~2 s utterance (non-streamed TTS wav of a short command, then 5 STT runs as webm/opus like a browser sends)
const shortWav = Buffer.from(await (await fetch(`${API}/tts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Open the golden vault now.', voiceId: 'ivo', stream: false }) })).arrayBuffer());
fs.writeFileSync('/tmp/v80_short.wav', shortWav);
execFileSync('/usr/bin/ffmpeg', ['-y', '-loglevel', 'error', '-i', '/tmp/v80_short.wav', '-c:a', 'libopus', '-b:a', '32k', '/tmp/v80_short.webm']);
const shortWebm = fs.readFileSync('/tmp/v80_short.webm');
const sttRuns = [];
for (let i = 0; i < 5; i++) {
  const t0 = performance.now();
  const j = await (await fetch(`${API}/stt`, { method: 'POST', headers: { 'Content-Type': 'audio/webm' }, body: shortWebm })).json();
  sttRuns.push({ httpRoundTripMs: r1(performance.now() - t0), ...j.timing, text: j.text, audioSeconds: j.audioSeconds });
}

// 3) Streamed TTS time-to-first-audio over HTTP, 5 voices, measured client-side (first PCM byte after 44-byte header)
const ttfa = [];
for (const voiceId of ['model1', 'model2', 'sera_vane', 'solnik', 'store_clerk']) {
  const text = 'Welcome, citizen. The sovereign city is open tonight, and every gate along the golden avenue is glowing for you.';
  const t0 = performance.now();
  const res = await fetch(`${API}/tts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voiceId, stream: true }) });
  const reader = res.body.getReader(); const h = crypto.createHash('sha256');
  let got = 0, first = null;
  for (;;) { const { done, value } = await reader.read(); if (done) break; h.update(value); got += value.length; if (first == null && got > 44) first = performance.now() - t0; }
  const total = performance.now() - t0;
  const audioSeconds = (got - 44) / 2 / 24000;
  ttfa.push({ voiceId, ttfaMs: r1(first), totalMs: r1(total), audioSeconds: +audioSeconds.toFixed(3), realTimeFactor: +(total / 1000 / audioSeconds).toFixed(3), streamBytes: got, streamSha256: h.digest('hex') });
}

const health1 = await (await fetch(`${API}/health`)).json();
let headless = null;
try { headless = JSON.parse(fs.readFileSync(HEADLESS, 'utf8')); } catch { /* optional */ }
const cg = (() => { try { return Number(execFileSync('systemctl', ['show', 'provadia-voice-4570', '-p', 'MemoryCurrent', '--value']).toString().trim()); } catch { return null; } })();
const whisperCommit = (() => { try { return execFileSync('git', ['-C', `${ROOT}/models/whisper_cpp_src`, 'rev-parse', 'HEAD']).toString().trim(); } catch { return null; } })();

const ok = rt.results.filter((r) => !r.error);
const proof = {
  schema: 'provadia.proof.local_voice.v80',
  title: 'PROVADIA v80 — 100% local Voice-In / Voice-Out (whisper.cpp + Kokoro-82M), $0.00',
  generatedAt: new Date().toISOString(),
  generator: 'scripts/v80_voice_proof.mjs (live measurements against provadia-voice-4570)',
  service: { unit: 'provadia-voice-4570.service', bind: '127.0.0.1:4570', publicUrl: 'https://api.provadiacoin.com/api/models/voice/health', nice: 10, memoryMax: '1536M', file: 'v72_organism/runtime/provadia_voice_hub_4570.mjs', worker: 'v72_organism/runtime/provadia_voice_kokoro_worker_4570.mjs' },
  hostContext: { loadavgBefore: health0.host.loadavg, loadavgAfter: health1.host.loadavg, note: 'Shared 8-vCPU host: llama-server (Model #1, nice 5) and other services were running; the voice hub runs at Nice=10, so these latencies vary with host load (earlier contended runs on this box measured STT whisperMs ~0.75-2.4 s and TTS TTFA ~1.3-2.1 s).' },
  roundTripNote: 'The self-test sentence has no internal punctuation, so it is synthesized as one chunk (TTFA == total). Streamed TTFA for multi-clause text is in tts.streamedTimeToFirstAudio. Barge-in cancels between chunks; a chunk already generating finishes server-side (up to ~1-3 s CPU) before the next request is served.',
  stt: {
    engine: 'whisper.cpp whisper-server (warm, persistent child on 127.0.0.1:4571)', whisperCppCommit: whisperCommit, license: 'MIT',
    model: { file: 'models/whisper_models/ggml-base.en.bin', bytes: fs.statSync(`${ROOT}/models/whisper_models/ggml-base.en.bin`).size, sha256: fileSha(`${ROOT}/models/whisper_models/ggml-base.en.bin`), source: 'https://huggingface.co/ggerganov/whisper.cpp (license: mit)' },
    adaptiveAudioCtx: 'audio_ctx = clamp(ceil(((sec+2)/30*1500)/64)*64, 384, 1500) for clips < 27 s',
    shortUtterance: { text: 'Open the golden vault now.', wavSha256: sha(shortWav), webmSha256: sha(shortWebm), runs: sttRuns, medianWhisperMs: r1(median(sttRuns.map((r) => r.whisperMs))), medianTotalServerMs: r1(median(sttRuns.map((r) => r.totalMs))), medianHttpRoundTripMs: r1(median(sttRuns.map((r) => r.httpRoundTripMs))) },
  },
  tts: {
    engine: 'Kokoro-82M v1.0 ONNX fp32 on CPU via kokoro-js in an isolated child worker', license: 'Apache-2.0',
    model: { file: 'models/voice_kokoro/hf/onnx-community/Kokoro-82M-v1.0-ONNX/onnx/model.onnx', bytes: fs.statSync(`${ROOT}/models/voice_kokoro/hf/onnx-community/Kokoro-82M-v1.0-ONNX/onnx/model.onnx`).size, sha256: fileSha(`${ROOT}/models/voice_kokoro/hf/onnx-community/Kokoro-82M-v1.0-ONNX/onnx/model.onnx`), source: 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX (license: apache-2.0; base hexgrad/Kokoro-82M apache-2.0)' },
    voiceMap: 'config/provadia_voice_map_v80.json',
    streamedTimeToFirstAudio: { runs: ttfa, medianTtfaMs: r1(median(ttfa.map((t) => t.ttfaMs))) },
  },
  roundTrip: {
    sentence: rt.sentence, voicesTested: ok.length, allOk: rt.ok, summary: rt.summary,
    results: rt.results.map((r) => ({ voiceId: r.voiceId, kokoroVoice: r.kokoroVoice, wer: r.wer, transcript: r.stt && r.stt.text, ttsTtfaMs: r.tts && r.tts.ttfaMs, ttsTotalMs: r.tts && r.tts.totalMs, audioSeconds: r.tts && r.tts.audioSeconds, sttWhisperMs: r.stt && r.stt.whisperMs, sttTotalMs: r.stt && r.stt.totalMs, wavSha256: r.audio && r.audio.wavSha256, wavBytes: r.audio && r.audio.wavBytes, diskSha256Verified: r.audio && r.audio.diskSha256Verified, error: r.error })),
  },
  ram: { before: health0.ramMiB, after: health1.ramMiB, cgroupMemoryCurrentMiB: cg ? Math.round(cg / 1048576) : null, budgetMiB: 1536, note: 'RSS of hub + whisper-server + kokoro worker read from /proc/<pid>/status; cgroup figure includes page cache.' },
  browserBar: headless ? {
    module: 'js/provadia_voice_bar_v80.mjs', demo: 'voice_v80_demo.html', test: 'scripts/v80_voice_bar_headless_test.mjs', chrome: headless.chrome,
    escBargeIn: headless.tests.escBargeIn, se10MuteButton: headless.tests.se10MuteButton, pushToTalkStt: headless.tests.pushToTalkStt, handsFreeVad: headless.tests.handsFreeVad, fallbackWhenUnreachable: headless.tests.fallbackWhenUnreachable,
  } : null,
  externalApiCallsAtRuntime: { count: health1.tts.blockedExternalFetches, enforcement: 'kokoro worker replaces global fetch and refuses non-local URLs; transformers.js allowRemoteModels=false; whisper-server bound to 127.0.0.1', blockedAttemptsSinceBoot: health1.tts.blockedExternalFetches },
  licenses: [
    { component: 'whisper.cpp (source build)', license: 'MIT', verified: 'models/whisper_cpp_src/LICENSE' },
    { component: 'ggml-base.en.bin (OpenAI Whisper weights, ggml conversion)', license: 'MIT', verified: 'HF API cardData.license=mit for ggerganov/whisper.cpp' },
    { component: 'Kokoro-82M v1.0 weights / ONNX export', license: 'Apache-2.0', verified: 'HF API cardData.license=apache-2.0 for hexgrad/Kokoro-82M and onnx-community/Kokoro-82M-v1.0-ONNX' },
    pkg('kokoro-js'), pkg('@huggingface/transformers'), pkg('onnxruntime-node'), pkg('onnxruntime-common'), pkg('onnxruntime-web'), pkg('phonemizer'), pkg('sharp'),
    { component: 'cmake / ninja (build-time only, pip venv models/voice_venv)', license: 'BSD-3-Clause / Apache-2.0', verified: 'build tooling, not shipped' },
    { component: 'ffmpeg (system package, invoked as a separate process)', license: 'LGPL-2.1+/GPL (Ubuntu build)', verified: 'pre-installed system binary; used as an external tool, not linked' },
  ],
  licenseCaveat: 'The npm package "phonemizer" (declared Apache-2.0) embeds a WASM build of eSpeak NG, whose upstream license is GPL-3.0-or-later. It runs server-side only and is not redistributed (gitignored under models/), but the stack is therefore not purely MIT/Apache at the phonemizer layer.',
  cost: '$0.00 — no paid API, no RunPod, no cloud audio egress.',
  credit: 'A PROVADIA Production.',
};
fs.writeFileSync(OUT, JSON.stringify(proof, null, 2) + '\n');
console.log(JSON.stringify({ out: OUT, roundTripVoices: ok.length, meanWer: rt.summary && rt.summary.meanWer, sttMedianWhisperMs: proof.stt.shortUtterance.medianWhisperMs, sttMedianHttpMs: proof.stt.shortUtterance.medianHttpRoundTripMs, ttfaMedianMs: proof.tts.streamedTimeToFirstAudio.medianTtfaMs, ram: health1.ramMiB }, null, 1));
