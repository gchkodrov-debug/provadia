// PROVADIA v80 — Local Voice Hub :4570  (Voice-In / Voice-Out for all models & agents)
// STT: whisper.cpp (MIT) whisper-server child, ggml base.en (MIT, ggerganov/whisper.cpp) kept warm on 127.0.0.1:4571
// TTS: Kokoro-82M v1.0 (Apache-2.0) ONNX/CPU via kokoro-js (Apache-2.0) in an isolated child worker
// Audio conversion: local ffmpeg. Zero external API calls at runtime; $0.00.
// A PROVADIA Production.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn, fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.PROVADIA_ROOT || '/root/provadia-forge';
const HOST = '127.0.0.1';
const PORT = Number(process.env.PROVADIA_VOICE_PORT || 4570);
const WHISPER_PORT = Number(process.env.PROVADIA_WHISPER_PORT || 4571);
const WHISPER_BIN = process.env.PROVADIA_WHISPER_BIN || path.join(ROOT, 'models/whisper_cpp_src/build/bin/whisper-server');
const WHISPER_MODEL = process.env.PROVADIA_WHISPER_MODEL || path.join(ROOT, 'models/whisper_models/ggml-base.en.bin');
const WHISPER_THREADS = String(process.env.PROVADIA_WHISPER_THREADS || 4);
const FFMPEG = process.env.PROVADIA_FFMPEG || '/usr/bin/ffmpeg';
const VOICE_MAP_PATH = process.env.PROVADIA_VOICE_MAP || path.join(ROOT, 'config/provadia_voice_map_v80.json');
const WORKER_PATH = path.join(HERE, 'provadia_voice_kokoro_worker_4570.mjs');
const SELFTEST_DIR = process.env.PROVADIA_VOICE_SELFTEST_DIR || path.join(ROOT, 'models/voice_selftest_out');
const TTS_SR = 24000;
const MAX_STT_BYTES = 10 * 1024 * 1024;
const MAX_TTS_CHARS = 1500;
const ALLOWED_ORIGINS = new Set([
  'https://provadiacoin.com', 'https://www.provadiacoin.com', 'https://api.provadiacoin.com',
]);
const LOCAL_ORIGIN_RE = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/;
const BOOT = Date.now();

const voiceMap = JSON.parse(fs.readFileSync(VOICE_MAP_PATH, 'utf8'));

// ---------------------------------------------------------------- state
const state = {
  whisper: { pid: null, ready: false, restarts: 0, model: path.basename(WHISPER_MODEL), lastError: null },
  kokoro: { pid: null, ready: false, restarts: 0, loadMs: null, dtype: null, lastError: null, voices: [] },
  warm: { done: false, ttsTtfaMs: null, sttMs: null, at: null, transcript: null },
  counters: { stt: 0, tts: 0, ttsCancelled: 0, selftests: 0, errors: 0 },
};

// ---------------------------------------------------------------- helpers
function rssOf(pid) {
  try {
    const s = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
    const m = s.match(/VmRSS:\s+(\d+)\s+kB/);
    return m ? Number(m[1]) * 1024 : null;
  } catch { return null; }
}
const mib = (b) => (b == null ? null : Math.round((b / 1048576) * 10) / 10);
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

function wavHeader(dataBytes, sampleRate, channels = 1, bits = 16, streaming = false) {
  const h = Buffer.alloc(44);
  const byteRate = (sampleRate * channels * bits) / 8;
  h.write('RIFF', 0);
  h.writeUInt32LE(streaming ? 0xffffffff : 36 + dataBytes, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(byteRate, 28);
  h.writeUInt16LE((channels * bits) / 8, 32);
  h.writeUInt16LE(bits, 34);
  h.write('data', 36);
  h.writeUInt32LE(streaming ? 0xffffffff : dataBytes, 40);
  return h;
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let n = 0;
    req.on('data', (c) => {
      n += c.length;
      if (n > limit) { reject(Object.assign(new Error('payload too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

// Minimal multipart/form-data extractor: returns {file: Buffer|null, fields: {}}
function parseMultipart(buf, contentType) {
  const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType || '');
  if (!m) return { file: null, fields: {} };
  const boundary = Buffer.from('--' + (m[1] || m[2]).trim());
  const out = { file: null, fields: {} };
  let pos = buf.indexOf(boundary);
  while (pos >= 0) {
    const start = pos + boundary.length;
    if (buf.slice(start, start + 2).toString() === '--') break;
    const next = buf.indexOf(boundary, start);
    if (next < 0) break;
    const part = buf.slice(start + 2, next - 2); // strip CRLF after boundary and before next
    const hEnd = part.indexOf('\r\n\r\n');
    if (hEnd >= 0) {
      const headers = part.slice(0, hEnd).toString('utf8');
      const body = part.slice(hEnd + 4);
      const name = (/name="([^"]*)"/i.exec(headers) || [])[1] || '';
      if (/filename="/i.test(headers)) { if (!out.file) out.file = body; } else out.fields[name] = body.toString('utf8');
    }
    pos = next;
  }
  return out;
}

// Convert any audio (wav/webm/ogg/mp3...) to 16 kHz mono s16le WAV using local ffmpeg via pipes.
function toWav16k(input) {
  return new Promise((resolve, reject) => {
    const t0 = performance.now();
    const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-i', 'pipe:0', '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-acodec', 'pcm_s16le', 'pipe:1'], { stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [];
    let err = '';
    p.stdout.on('data', (c) => out.push(c));
    p.stderr.on('data', (c) => { err += c; });
    p.on('error', reject);
    p.on('close', (code) => {
      const pcm = Buffer.concat(out);
      if (code !== 0 || pcm.length === 0) return reject(Object.assign(new Error('ffmpeg decode failed: ' + err.slice(0, 200)), { status: 415 }));
      resolve({ wav: Buffer.concat([wavHeader(pcm.length, 16000), pcm]), seconds: pcm.length / 32000, ffmpegMs: performance.now() - t0 });
    });
    p.stdin.on('error', () => {});
    p.stdin.end(input);
  });
}

// ---------------------------------------------------------------- whisper child
let whisperProc = null;
function startWhisper() {
  state.whisper.ready = false;
  const args = ['-m', WHISPER_MODEL, '--host', '127.0.0.1', '--port', String(WHISPER_PORT), '-t', WHISPER_THREADS, '-l', 'en', '--public', path.join(ROOT, 'models/whisper_cpp_src/examples/server/public')];
  whisperProc = spawn(WHISPER_BIN, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  state.whisper.pid = whisperProc.pid;
  let tail = '';
  whisperProc.stderr.on('data', (c) => { tail = (tail + c).slice(-2000); });
  whisperProc.on('exit', (code, sig) => {
    state.whisper.ready = false;
    state.whisper.lastError = `exit code=${code} sig=${sig} ${tail.slice(-300)}`;
    state.whisper.restarts += 1;
    if (!shuttingDown) setTimeout(startWhisper, 2000);
  });
  const poll = async () => {
    if (!whisperProc || whisperProc.exitCode != null) return;
    try {
      const r = await fetch(`http://127.0.0.1:${WHISPER_PORT}/health`);
      const j = await r.json();
      if (j.status === 'ok') { state.whisper.ready = true; maybeWarm(); return; }
    } catch { /* not up yet */ }
    setTimeout(poll, 300);
  };
  setTimeout(poll, 300);
}

let sttChain = Promise.resolve();
let sttPending = 0;
// Adaptive encoder context: whisper pads every clip to 30 s (ctx 1500); short utterances only need a fraction.
const ADAPTIVE_CTX = process.env.PROVADIA_WHISPER_ADAPTIVE_CTX !== '0';
function audioCtxFor(seconds) {
  if (!ADAPTIVE_CTX || !(seconds > 0) || seconds >= 27) return 0;
  return Math.min(1500, Math.max(384, Math.ceil((((seconds + 2) / 30) * 1500) / 64) * 64));
}

async function transcribeWav16k(wav, seconds) {
  if (!state.whisper.ready) throw Object.assign(new Error('whisper not ready'), { status: 503 });
  if (sttPending >= 6) throw Object.assign(new Error('stt queue full'), { status: 503 });
  sttPending += 1;
  const run = async () => {
    const t0 = performance.now();
    const fd = new FormData();
    fd.append('file', new Blob([wav], { type: 'audio/wav' }), 'audio.wav');
    fd.append('response_format', 'verbose_json');
    fd.append('temperature', '0.0');
    const ctx = audioCtxFor(seconds);
    if (ctx) fd.append('audio_ctx', String(ctx));
    const r = await fetch(`http://127.0.0.1:${WHISPER_PORT}/inference`, { method: 'POST', body: fd });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error('whisper error: ' + JSON.stringify(j).slice(0, 200));
    return { j, whisperMs: performance.now() - t0, audioCtx: ctx || 1500 };
  };
  const p = sttChain.then(run, run);
  sttChain = p.catch(() => {});
  try { return await p; } finally { sttPending -= 1; }
}

async function stt(audioBuf) {
  const t0 = performance.now();
  const { wav, seconds, ffmpegMs } = await toWav16k(audioBuf);
  const { j, whisperMs, audioCtx } = await transcribeWav16k(wav, seconds);
  const segments = (j.segments || []).map((s) => ({ start: s.start, end: s.end, text: String(s.text || '').trim() }));
  const text = (j.text != null ? String(j.text) : segments.map((s) => s.text).join(' ')).replace(/\s+/g, ' ').trim();
  state.counters.stt += 1;
  return {
    ok: true, engine: 'whisper.cpp', model: state.whisper.model, language: j.language || 'en', text, segments,
    audioSeconds: Math.round(seconds * 1000) / 1000,
    timing: { ffmpegMs: +ffmpegMs.toFixed(1), whisperMs: +whisperMs.toFixed(1), totalMs: +(performance.now() - t0).toFixed(1), realTimeFactor: seconds > 0 ? +(whisperMs / 1000 / seconds).toFixed(3) : null, audioCtx },
  };
}

// ---------------------------------------------------------------- kokoro worker
let kokoro = null;
const jobs = new Map();
let jobSeq = 0;
function startKokoro() {
  state.kokoro.ready = false;
  kokoro = fork(WORKER_PATH, [], { serialization: 'advanced', stdio: ['ignore', 'ignore', 'pipe', 'ipc'], execArgv: ['--max-old-space-size=384'] });
  state.kokoro.pid = kokoro.pid;
  let tail = '';
  kokoro.stderr.on('data', (c) => { tail = (tail + c).slice(-4000); });
  kokoro.on('message', (m) => {
    if (m.type === 'ready') { Object.assign(state.kokoro, { ready: true, loadMs: Math.round(m.loadMs), dtype: m.dtype, voices: m.voices }); maybeWarm(); return; }
    if (m.type === 'fatal') { state.kokoro.lastError = m.error; return; }
    if (m.type === 'recycle') { state.kokoro.recycles = (state.kokoro.recycles || 0) + 1; state.kokoro.lastRecycleRssMiB = m.rssMiB; return; }
    const job = jobs.get(m.id);
    if (job) job.onMsg(m);
  });
  kokoro.on('exit', (code, sig) => {
    state.kokoro.ready = false;
    state.kokoro.lastError = `exit code=${code} sig=${sig} ${tail.replace(/[^\x20-\x7e\n]/g, '').slice(-300)}`;
    state.kokoro.restarts += 1;
    for (const [, job] of jobs) job.onMsg({ type: 'error', error: 'tts worker exited' });
    jobs.clear();
    if (!shuttingDown) setTimeout(startKokoro, 2000);
  });
}

function kokoroStats() {
  return new Promise((resolve) => {
    if (!kokoro || !kokoro.connected) return resolve(null);
    const id = `s${++jobSeq}`;
    const to = setTimeout(() => { jobs.delete(id); resolve(null); }, 1500);
    jobs.set(id, { onMsg: (m) => { clearTimeout(to); jobs.delete(id); resolve(m); } });
    kokoro.send({ type: 'stats', id });
  });
}

function resolveVoice(voiceId) {
  const id = voiceId && voiceMap.voices[voiceId] ? voiceId : null;
  if (id) return { voiceId: id, ...voiceMap.voices[id] };
  if (voiceId && state.kokoro.voices.includes(voiceId)) return { voiceId, kokoroVoice: voiceId, speed: 1 };
  if (voiceId) return null;
  return { voiceId: voiceMap.defaultVoiceId, ...voiceMap.voices[voiceMap.defaultVoiceId] };
}

// Start a synthesis job; onChunk(pcmBuffer, meta) per chunk; resolves with summary. Returns {promise, cancel}.
function synthesize(text, voice, speed, onChunk) {
  if (!state.kokoro.ready) throw Object.assign(new Error('tts not ready'), { status: 503 });
  if (jobs.size >= 8) throw Object.assign(new Error('tts queue full'), { status: 503 });
  const id = `t${++jobSeq}`;
  const t0 = performance.now();
  let ttfaMs = null;
  const hash = crypto.createHash('sha256');
  let bytes = 0;
  const promise = new Promise((resolve, reject) => {
    jobs.set(id, {
      onMsg: (m) => {
        if (m.type === 'chunk') {
          const pcm = Buffer.from(m.pcm.buffer, m.pcm.byteOffset, m.pcm.byteLength);
          if (ttfaMs == null) ttfaMs = performance.now() - t0;
          hash.update(pcm); bytes += pcm.length;
          try { onChunk && onChunk(pcm, m); } catch { /* client gone */ }
        } else if (m.type === 'done' || m.type === 'cancelled') {
          jobs.delete(id);
          if (m.type === 'cancelled') state.counters.ttsCancelled += 1;
          resolve({ cancelled: m.type === 'cancelled', ttfaMs, totalMs: performance.now() - t0, pcmBytes: bytes, audioSeconds: bytes / 2 / TTS_SR, pcmSha256: hash.digest('hex'), chunks: m.chunks ?? m.atChunk });
        } else if (m.type === 'error') { jobs.delete(id); reject(new Error(m.error)); }
      },
    });
    kokoro.send({ type: 'synth', id, text, voice: voice.kokoroVoice, speed: speed || voice.speed || 1 });
  });
  return { id, promise, cancel: () => { if (jobs.has(id) && kokoro.connected) kokoro.send({ type: 'cancel', id }); } };
}

async function ttsToWav(text, voice) {
  const parts = [];
  const r = await synthesize(text, voice, null, (pcm) => parts.push(pcm)).promise;
  const pcm = Buffer.concat(parts);
  const wav = Buffer.concat([wavHeader(pcm.length, TTS_SR), pcm]);
  return { ...r, wav, wavSha256: sha256(wav) };
}

// ---------------------------------------------------------------- WER
function normWords(s) {
  return String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
}
function wordErrorRate(ref, hyp) {
  const r = normWords(ref), h = normWords(hyp);
  const d = Array.from({ length: r.length + 1 }, (_, i) => [i, ...new Array(h.length).fill(0)]);
  for (let j = 1; j <= h.length; j++) d[0][j] = j;
  for (let i = 1; i <= r.length; i++) for (let j = 1; j <= h.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1));
  }
  return { wer: r.length ? d[r.length][h.length] / r.length : 0, edits: d[r.length][h.length], refWords: r.length, hypWords: h.length };
}

// ---------------------------------------------------------------- warm-up
let warming = false;
async function maybeWarm() {
  if (warming || !state.whisper.ready || !state.kokoro.ready) return;
  warming = true;
  try {
    const v = resolveVoice(voiceMap.defaultVoiceId);
    const t = await ttsToWav('Voice online. The hub is warm.', v);
    const s = await stt(t.wav);
    Object.assign(state.warm, { done: true, ttsTtfaMs: Math.round(t.ttfaMs), sttMs: Math.round(s.timing.totalMs), at: new Date().toISOString(), transcript: s.text });
  } catch (e) {
    state.warm.lastError = String(e.message || e);
  } finally { warming = false; }
}

// ---------------------------------------------------------------- health
async function health() {
  const ks = await kokoroStats();
  const hubRss = process.memoryUsage().rss;
  const wRss = state.whisper.pid ? rssOf(state.whisper.pid) : null;
  const kRss = ks ? ks.rss : (state.kokoro.pid ? rssOf(state.kokoro.pid) : null);
  const total = (hubRss || 0) + (wRss || 0) + (kRss || 0);
  return {
    ok: state.whisper.ready && state.kokoro.ready,
    service: 'provadia-voice-4570', version: 'v80.0', uptimeSec: Math.round((Date.now() - BOOT) / 1000),
    stt: { engine: 'whisper.cpp (MIT)', model: state.whisper.model, loaded: state.whisper.ready, pid: state.whisper.pid, threads: Number(WHISPER_THREADS), restarts: state.whisper.restarts, lastError: state.whisper.lastError },
    tts: { engine: 'Kokoro-82M v1.0 ONNX (Apache-2.0) via kokoro-js', dtype: state.kokoro.dtype, loaded: state.kokoro.ready, loadMs: state.kokoro.loadMs, pid: state.kokoro.pid, restarts: state.kokoro.restarts, ramRecycles: state.kokoro.recycles || 0, lastRecycleRssMiB: state.kokoro.lastRecycleRssMiB ?? null, busy: ks ? ks.busy : null, queue: ks ? ks.queue : null, blockedExternalFetches: ks ? ks.blockedExternalFetches : null, lastError: state.kokoro.lastError },
    warm: state.warm,
    ramMiB: { hub: mib(hubRss), whisper: mib(wRss), kokoro: mib(kRss), total: mib(total), budget: 1536 },
    host: { loadavg: os.loadavg().map((x) => +x.toFixed(2)), freeMemMiB: mib(os.freemem()) },
    voices: Object.fromEntries(Object.entries(voiceMap.voices).map(([k, v]) => [k, v.kokoroVoice])),
    counters: state.counters,
    externalApiCalls: 0,
    credit: 'A PROVADIA Production.',
  };
}

// ---------------------------------------------------------------- HTTP
function cors(req, res) {
  const o = req.headers.origin;
  if (o && (ALLOWED_ORIGINS.has(o) || LOCAL_ORIGIN_RE.test(o))) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Voice-Id');
    res.setHeader('Access-Control-Expose-Headers', 'X-Voice-Id, X-Kokoro-Voice, X-Audio-SHA256, X-TTS-TTFA-Ms, X-TTS-Total-Ms, X-Sample-Rate, X-Stream');
    res.setHeader('Access-Control-Max-Age', '600');
  }
}
function json(res, status, obj) {
  const b = Buffer.from(JSON.stringify(obj));
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': b.length, 'Cache-Control': 'no-store' });
  res.end(b);
}

const P = '/api/models/voice';
async function handle(req, res) {
  cors(req, res);
  const url = new URL(req.url, 'http://x');
  const route = url.pathname.replace(/\/+$/, '');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  if (req.method === 'GET' && (route === `${P}/health` || route === '/health')) return json(res, 200, await health());
  if (req.method === 'GET' && route === `${P}/voices`) return json(res, 200, voiceMap);

  if (req.method === 'POST' && route === `${P}/stt`) {
    const body = await readBody(req, MAX_STT_BYTES);
    let audio = body;
    const ct = req.headers['content-type'] || '';
    if (/multipart\/form-data/i.test(ct)) audio = parseMultipart(body, ct).file;
    else if (/application\/json/i.test(ct)) { const j = JSON.parse(body.toString('utf8') || '{}'); audio = j.audioBase64 ? Buffer.from(j.audioBase64, 'base64') : null; }
    if (!audio || audio.length < 64) return json(res, 400, { ok: false, error: 'send audio as raw body (audio/wav|webm|ogg), multipart file, or JSON {audioBase64}' });
    const r = await stt(audio);
    r.inputBytes = audio.length;
    r.inputSha256 = sha256(audio);
    return json(res, 200, r);
  }

  if (req.method === 'POST' && route === `${P}/tts`) {
    const j = JSON.parse((await readBody(req, 64 * 1024)).toString('utf8') || '{}');
    const text = String(j.text || '').trim();
    if (!text) return json(res, 400, { ok: false, error: 'text required' });
    if (text.length > MAX_TTS_CHARS) return json(res, 413, { ok: false, error: `text > ${MAX_TTS_CHARS} chars` });
    const voice = resolveVoice(j.voiceId || req.headers['x-voice-id']);
    if (!voice) return json(res, 400, { ok: false, error: 'unknown voiceId', voices: Object.keys(voiceMap.voices) });
    const speed = Math.max(0.5, Math.min(2, Number(j.speed) || voice.speed || 1));
    const stream = j.stream !== false;
    state.counters.tts += 1;
    if (stream) {
      res.writeHead(200, {
        'Content-Type': 'audio/wav', 'Cache-Control': 'no-store', 'X-Voice-Id': voice.voiceId, 'X-Kokoro-Voice': voice.kokoroVoice,
        'X-Sample-Rate': String(TTS_SR), 'X-Stream': '1', 'X-Accel-Buffering': 'no', Trailer: 'X-Audio-SHA256, X-TTS-TTFA-Ms',
      });
      res.flushHeaders();
      res.write(wavHeader(0, TTS_SR, 1, 16, true));
      const job = synthesize(text, voice, speed, (pcm) => { if (!res.writableEnded && !res.destroyed) res.write(pcm); });
      const onClose = () => { if (!res.writableFinished) job.cancel(); };
      res.on('close', onClose);
      try {
        const r = await job.promise;
        if (!res.destroyed) { res.addTrailers({ 'X-Audio-SHA256': r.pcmSha256, 'X-TTS-TTFA-Ms': String(Math.round(r.ttfaMs ?? -1)) }); res.end(); }
      } catch (e) { state.counters.errors += 1; res.destroy(e); }
      return;
    }
    const r = await ttsToWav(text, { ...voice, speed });
    res.writeHead(200, {
      'Content-Type': 'audio/wav', 'Content-Length': r.wav.length, 'Cache-Control': 'no-store', 'X-Voice-Id': voice.voiceId, 'X-Kokoro-Voice': voice.kokoroVoice,
      'X-Sample-Rate': String(TTS_SR), 'X-Audio-SHA256': r.wavSha256, 'X-TTS-TTFA-Ms': String(Math.round(r.ttfaMs)), 'X-TTS-Total-Ms': String(Math.round(r.totalMs)), 'X-Stream': '0',
    });
    return res.end(r.wav);
  }

  if (req.method === 'POST' && route === `${P}/roundtrip-selftest`) {
    const j = JSON.parse((await readBody(req, 16 * 1024)).toString('utf8') || '{}');
    const sentence = String(j.sentence || 'The golden gate of the sovereign city opens at dawn for every citizen.').slice(0, 400);
    let ids = Array.isArray(j.voiceIds) && j.voiceIds.length ? j.voiceIds : (j.all ? Object.keys(voiceMap.voices) : [voiceMap.defaultVoiceId]);
    ids = ids.filter((v) => voiceMap.voices[v]).slice(0, 9);
    if (!ids.length) return json(res, 400, { ok: false, error: 'no valid voiceIds' });
    state.counters.selftests += 1;
    const save = j.save !== false;
    if (save) fs.mkdirSync(SELFTEST_DIR, { recursive: true });
    const results = [];
    for (const id of ids) {
      const v = resolveVoice(id);
      try {
        const t = await ttsToWav(sentence, v);
        const s = await stt(t.wav);
        const w = wordErrorRate(sentence, s.text);
        let savedPath = null;
        if (save) { savedPath = path.join(SELFTEST_DIR, `${id}_${t.wavSha256.slice(0, 12)}.wav`); fs.writeFileSync(savedPath, t.wav); }
        results.push({
          voiceId: id, kokoroVoice: v.kokoroVoice,
          tts: { ttfaMs: +t.ttfaMs.toFixed(1), totalMs: +t.totalMs.toFixed(1), audioSeconds: +t.audioSeconds.toFixed(3), realTimeFactor: +(t.totalMs / 1000 / t.audioSeconds).toFixed(3), chunks: t.chunks },
          audio: { wavBytes: t.wav.length, wavSha256: t.wavSha256, sampleRate: TTS_SR, savedPath },
          stt: { text: s.text, ...s.timing },
          wer: +w.wer.toFixed(4), werDetail: w,
        });
      } catch (e) { results.push({ voiceId: id, error: String(e.message || e) }); }
    }
    const ok = results.filter((r) => !r.error);
    return json(res, 200, {
      ok: ok.length === results.length, sentence, generatedAt: new Date().toISOString(), results,
      summary: ok.length ? {
        voices: ok.length,
        meanWer: +(ok.reduce((a, r) => a + r.wer, 0) / ok.length).toFixed(4),
        meanTtsTtfaMs: +(ok.reduce((a, r) => a + r.tts.ttfaMs, 0) / ok.length).toFixed(1),
        meanSttWhisperMs: +(ok.reduce((a, r) => a + r.stt.whisperMs, 0) / ok.length).toFixed(1),
      } : null,
      health: await health(),
    });
  }

  return json(res, 404, { ok: false, error: 'not found', endpoints: [`GET ${P}/health`, `GET ${P}/voices`, `POST ${P}/stt`, `POST ${P}/tts`, `POST ${P}/roundtrip-selftest`] });
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((e) => {
    state.counters.errors += 1;
    if (!res.headersSent) json(res, e.status || 500, { ok: false, error: String(e.message || e).slice(0, 300) });
    else res.destroy();
  });
});
server.requestTimeout = 180000;

let shuttingDown = false;
function shutdown() {
  shuttingDown = true;
  try { whisperProc && whisperProc.kill('SIGTERM'); } catch {}
  try { kokoro && kokoro.kill('SIGTERM'); } catch {}
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

server.listen(PORT, HOST, () => {
  console.log(`[provadia-voice-4570] listening on http://${HOST}:${PORT}${P}/  (whisper :${WHISPER_PORT})`);
  startWhisper();
  startKokoro();
});
