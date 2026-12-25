// PROVADIA v80 — Kokoro-82M TTS worker (child process of provadia_voice_hub_4570.mjs)
// Engine: Kokoro-82M v1.0 (Apache-2.0) ONNX on CPU via kokoro-js (Apache-2.0) + onnxruntime-node (MIT).
// 100% local: remote model loading disabled, global fetch hard-blocked for non-local URLs.
// A PROVADIA Production.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const KOKORO_DIR = process.env.PROVADIA_KOKORO_DIR || '/root/provadia-forge/models/voice_kokoro';
const KOKORO_DTYPE = process.env.PROVADIA_KOKORO_DTYPE || 'fp32';
const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const SAMPLE_RATE = 24000;
const RECYCLE_MIB = Number(process.env.PROVADIA_KOKORO_RECYCLE_MIB || 1000);

// ---- hard network guard: any attempt to reach a remote host is refused and counted ----
let blockedExternalFetches = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : (input && input.url) || String(input);
  if (/^(file:|data:|blob:)/.test(url) || /^https?:\/\/(127\.0\.0\.1|localhost)(:|\/)/.test(url)) return realFetch(input, init);
  blockedExternalFetches += 1;
  throw new Error(`PROVADIA voice: external fetch blocked (${url.slice(0, 80)})`);
};

function send(msg, transfer) { if (process.connected) process.send(msg, transfer); }

function resolvePkgEntry(pkg, sub) {
  const pj = JSON.parse(fs.readFileSync(path.join(KOKORO_DIR, 'node_modules', pkg, 'package.json'), 'utf8'));
  return pathToFileURL(path.join(KOKORO_DIR, 'node_modules', pkg, sub(pj))).href;
}

let tts = null;
const cancelled = new Set();

async function load() {
  const t0 = performance.now();
  const transformers = await import(resolvePkgEntry('@huggingface/transformers', (pj) => pj.exports.node.import.default));
  transformers.env.allowRemoteModels = false;
  transformers.env.allowLocalModels = true;
  transformers.env.localModelPath = path.join(KOKORO_DIR, 'hf') + '/';
  const { KokoroTTS } = await import(resolvePkgEntry('kokoro-js', () => 'dist/kokoro.js'));
  tts = await KokoroTTS.from_pretrained(MODEL_ID, { dtype: KOKORO_DTYPE, device: 'cpu' });
  return performance.now() - t0;
}

// Split text into speakable chunks; the first chunk is kept short so time-to-first-audio is low.
function chunkText(text) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  const parts = clean.match(/[^.!?;:,—…]+[.!?;:,—…]*\s*/g) || [clean];
  const out = [];
  let buf = '';
  for (const p of parts) {
    const target = out.length === 0 ? 40 : out.length === 1 ? 110 : 220; // chars: progressive so playback never starves
    if ((buf + p).length > target && buf.trim()) { out.push(buf.trim()); buf = p; } else buf += p;
  }
  if (buf.trim()) out.push(buf.trim());
  // hard-split anything still very long on word boundaries
  const final = [];
  for (const c of out) {
    if (c.length <= 300) { final.push(c); continue; }
    const words = c.split(' ');
    let b = '';
    for (const w of words) { if ((b + ' ' + w).length > 300) { final.push(b.trim()); b = w; } else b += ' ' + w; }
    if (b.trim()) final.push(b.trim());
  }
  return final;
}

function floatToPcm16(f32) {
  const out = Buffer.alloc(f32.length * 2);
  for (let i = 0; i < f32.length; i++) {
    let s = Math.max(-1, Math.min(1, f32[i]));
    out.writeInt16LE(s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff), i * 2);
  }
  return out;
}

async function synth({ id, text, voice, speed }) {
  const t0 = performance.now();
  const chunks = chunkText(text);
  let samples = 0;
  for (let i = 0; i < chunks.length; i++) {
    if (cancelled.has(id)) { cancelled.delete(id); send({ id, type: 'cancelled', atChunk: i }); return; }
    const a = performance.now();
    const audio = await tts.generate(chunks[i], { voice, speed: speed || 1 });
    const pcm = floatToPcm16(audio.audio);
    samples += audio.audio.length;
    send({ id, type: 'chunk', index: i, total: chunks.length, text: chunks[i], pcm, genMs: performance.now() - a, sinceStartMs: performance.now() - t0 });
  }
  cancelled.delete(id);
  send({ id, type: 'done', samples, seconds: samples / SAMPLE_RATE, totalMs: performance.now() - t0, chunks: chunks.length });
}

const queue = [];
let busy = false;
async function pump() {
  if (busy) return;
  busy = true;
  while (queue.length) {
    const job = queue.shift();
    try { await synth(job); } catch (e) { send({ id: job.id, type: 'error', error: String(e && e.message || e).slice(0, 300) }); }
  }
  busy = false;
  // RAM guard: onnxruntime's CPU arena can creep; recycle the idle worker (hub respawns it warm in ~2-3 s)
  const rssMiB = process.memoryUsage().rss / 1048576;
  if (rssMiB > RECYCLE_MIB && queue.length === 0) { send({ type: 'recycle', rssMiB: Math.round(rssMiB) }); setTimeout(() => process.exit(0), 50); }
}

process.on('message', (m) => {
  if (!m || typeof m !== 'object') return;
  if (m.type === 'synth') { queue.push(m); pump(); }
  else if (m.type === 'cancel') {
    const qi = queue.findIndex((j) => j.id === m.id);
    if (qi >= 0) { queue.splice(qi, 1); send({ id: m.id, type: 'cancelled', atChunk: 0 }); }
    else if (busy) cancelled.add(m.id);
  } else if (m.type === 'stats') {
    send({ type: 'stats', id: m.id, rss: process.memoryUsage().rss, blockedExternalFetches, queue: queue.length, busy });
  }
});
process.on('disconnect', () => process.exit(0));

try {
  const loadMs = await load();
  send({ type: 'ready', loadMs, dtype: KOKORO_DTYPE, voices: Object.keys(tts.voices), rss: process.memoryUsage().rss });
} catch (e) {
  send({ type: 'fatal', error: String(e && e.message || e).slice(0, 500) });
  setTimeout(() => process.exit(2), 100);
}
