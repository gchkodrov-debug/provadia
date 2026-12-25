// PROVADIA v80 — "Voice in · Voice out" bar (reusable ES module)
// Local voice: POST {apiBase}/stt (whisper.cpp) + POST {apiBase}/tts (Kokoro-82M, streamed WAV/PCM).
// Push-to-talk + hands-free VAD, live waveform, instant barge-in (Esc / SE10 mute), speechSynthesis fallback
// ONLY when the local voice API is unreachable. No third-party services. A PROVADIA Production.
//
// Usage:
//   import { mountProvadiaVoiceBar } from '/js/provadia_voice_bar_v80.mjs';
//   const bar = mountProvadiaVoiceBar(el, {
//     voiceId: 'model2',                         // see GET {apiBase}/voices
//     onTranscript: (text, meta) => {},          // called with every STT result
//     speak: async (text, meta) => 'reply',      // optional: return text to speak back (string | Promise<string>)
//     apiBase: 'https://api.provadiacoin.com/api/models/voice', // optional
//   });
//   bar.speak('Hello citizen');  bar.stop();  bar.setMuted(true);  bar.destroy();

const DEFAULT_API = 'https://api.provadiacoin.com/api/models/voice';
const GOLD = '#d4af37';
const MIC_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>';

const CSS = `
:host{all:initial;display:block;font-family:"Inter","Segoe UI",system-ui,sans-serif;color:#f3e2a9}
.bar{display:flex;align-items:center;gap:10px;background:#050505;border:1px solid rgba(212,175,55,.55);border-radius:14px;
 padding:8px 10px;box-shadow:0 0 0 1px rgba(0,0,0,.8),0 6px 24px rgba(212,175,55,.12),inset 0 1px 0 rgba(255,230,160,.08);min-height:48px;box-sizing:border-box}
.brand{font-size:10px;letter-spacing:.18em;text-transform:uppercase;white-space:nowrap;
 background:linear-gradient(180deg,#fff1b8 0%,#f5d77a 35%,#d4af37 60%,#a67c1a 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
button{all:unset;cursor:pointer;box-sizing:border-box;height:34px;min-width:34px;padding:0 10px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;gap:6px;
 font-size:12px;font-weight:600;letter-spacing:.04em;color:#050505;background:linear-gradient(180deg,#fbe7a1,#d4af37 55%,#a67c1a);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 0 0 1px rgba(0,0,0,.6)}
button:focus-visible{outline:2px solid #fff1b8;outline-offset:2px}
button.ghost{color:#f3e2a9;background:#0d0b07;box-shadow:inset 0 0 0 1px rgba(212,175,55,.6)}
button.on{color:#050505;background:linear-gradient(180deg,#fff1b8,#f5d77a 50%,#d4af37)}
button.rec{background:linear-gradient(180deg,#ffd2a1,#e07b39 60%,#9c3d12);color:#050505}
button.muted{color:#ffb4a8;box-shadow:inset 0 0 0 1px #c0392b}
canvas{flex:1;min-width:80px;height:34px;display:block;border-radius:8px;background:radial-gradient(ellipse at center,rgba(212,175,55,.07),rgba(0,0,0,0) 70%)}
.status{font-size:11px;min-width:96px;max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#cdb66d}
.dot{width:7px;height:7px;border-radius:50%;background:#555;flex:none}
.dot.ok{background:${GOLD};box-shadow:0 0 8px ${GOLD}}.dot.fb{background:#c98b2b}.dot.off{background:#7a2a22}
button{white-space:nowrap}
@media (max-width:520px){.bar{gap:6px;padding:7px 8px}.brand{display:none}.status{display:none}button{padding:0 8px;font-size:11px}}
`;

function rms(buf) { let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / buf.length); }

function encodeWav(float32, sampleRate) {
  const b = new ArrayBuffer(44 + float32.length * 2), v = new DataView(b);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + float32.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, float32.length * 2, true);
  for (let i = 0; i < float32.length; i++) { const s = Math.max(-1, Math.min(1, float32[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  return new Blob([b], { type: 'audio/wav' });
}

export function mountProvadiaVoiceBar(container, opts = {}) {
  if (!container) throw new Error('mountProvadiaVoiceBar: container required');
  const o = {
    voiceId: 'model2', apiBase: DEFAULT_API, onTranscript: null, speak: null, onState: null,
    vadThreshold: 0.018, vadSilenceMs: 750, vadMinSpeechMs: 180, maxUtteranceMs: 15000, healthTimeoutMs: 2500, ...opts,
  };
  o.apiBase = String(o.apiBase).replace(/\/+$/, '');

  const host = document.createElement('div');
  host.className = 'provadia-voice-bar-v80';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS}</style>
  <div class="bar" role="group" aria-label="Voice in, voice out">
    <span class="dot" part="dot"></span>
    <span class="brand">Voice in · Voice out</span>
    <button class="ptt" title="Hold to talk (or hold Space)" aria-label="Push to talk">${MIC_SVG}<span>Hold</span></button>
    <button class="ghost vad" title="Hands-free voice activity detection" aria-pressed="false">Hands-free</button>
    <canvas aria-hidden="true"></canvas>
    <span class="status" aria-live="polite">Ready</span>
    <button class="ghost mute" title="SE10 mute — stop playback instantly (Esc)" aria-pressed="false">SE10 · Mute</button>
  </div>`;
  container.appendChild(host);
  const $ = (s) => root.querySelector(s);
  const el = { dot: $('.dot'), ptt: $('.ptt'), vad: $('.vad'), canvas: $('canvas'), status: $('.status'), mute: $('.mute') };

  const st = {
    online: null, fallback: false, muted: false, recording: false, handsFree: false, speaking: false, busy: false,
    lastStop: null, lastTts: null, lastStt: null, destroyed: false,
  };
  let ctx = null, outGain = null, outAnalyser = null, micAnalyser = null, micStream = null, micSource = null;
  let recorder = null, recChunks = [], recStart = 0, pcmCapture = null, vadCap = null;
  let playback = { abort: null, sources: new Set(), nextTime: 0, gen: 0 };
  let raf = 0, vadState = { speechSince: 0, silenceSince: 0, floor: 0.004 };

  const setStatus = (t) => { el.status.textContent = t; };
  const emit = () => { try { o.onState && o.onState({ ...st }); } catch { /* user cb */ } };
  const setDot = () => { el.dot.className = 'dot ' + (st.online ? 'ok' : st.fallback ? 'fb' : st.online === false ? 'off' : ''); };

  function audio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      outGain = ctx.createGain();
      outAnalyser = ctx.createAnalyser(); outAnalyser.fftSize = 256;
      outGain.connect(outAnalyser); outAnalyser.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  async function checkHealth() {
    try {
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), o.healthTimeoutMs);
      const r = await fetch(`${o.apiBase}/health`, { signal: ac.signal, cache: 'no-store' });
      clearTimeout(t);
      const j = await r.json();
      st.online = !!(r.ok && j.ok); st.fallback = !st.online;
    } catch { st.online = false; st.fallback = true; }
    setDot(); setStatus(st.online ? 'Local voice ready' : 'Voice API offline · fallback'); emit();
    return st.online;
  }

  // ---------------------------------------------------------------- playback (streamed PCM → Web Audio)
  function stopPlayback(reason = 'stop') {
    const t0 = performance.now();
    playback.gen += 1;
    if (playback.abort) { try { playback.abort.abort(); } catch {} playback.abort = null; }
    if (ctx && outGain) { outGain.gain.cancelScheduledValues(ctx.currentTime); outGain.gain.setValueAtTime(0, ctx.currentTime); }
    for (const s of playback.sources) { try { s.stop(0); s.disconnect(); } catch {} }
    playback.sources.clear();
    playback.nextTime = 0;
    if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
    const wasSpeaking = st.speaking;
    st.speaking = false;
    const stopMs = performance.now() - t0;
    st.lastStop = { reason, wasSpeaking, stopMs, at: t0, silentMs: null };
    // measure real silence on the output analyser (time until the rendered signal is exactly zero)
    if (outAnalyser && wasSpeaking) {
      const buf = new Float32Array(outAnalyser.fftSize); const rec = st.lastStop;
      const poll = () => {
        outAnalyser.getFloatTimeDomainData(buf);
        let peak = 0; for (let i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i]));
        if (peak === 0 || performance.now() - t0 > 500) { rec.silentMs = performance.now() - t0; rec.silentPeak = peak; emit(); } else setTimeout(poll, 1);
      };
      poll();
    }
    if (wasSpeaking) setStatus(reason === 'barge-in' ? 'Barge-in · listening' : 'Stopped');
    emit();
    return st.lastStop;
  }

  function speakFallback(text) {
    if (!window.speechSynthesis) { setStatus('No TTS available'); return Promise.resolve({ fallback: true, ok: false }); }
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      u.onend = u.onerror = () => { st.speaking = false; emit(); resolve({ fallback: true, ok: true }); };
      st.speaking = true; setStatus('Speaking (browser fallback)'); emit();
      speechSynthesis.speak(u);
    });
  }

  async function speak(text, sopts = {}) {
    text = String(text || '').trim();
    if (!text || st.muted) return { skipped: true, muted: st.muted };
    stopPlayback('replace');
    st.firstAudioMs = null; st.audioScheduledAt = null;
    if (st.online === null) await checkHealth();
    if (!st.online) return speakFallback(text);
    const a = audio();
    const gen = playback.gen;
    const ac = new AbortController(); playback.abort = ac;
    outGain.gain.cancelScheduledValues(a.currentTime); outGain.gain.setValueAtTime(1, a.currentTime);
    const t0 = performance.now();
    let firstAudioMs = null, bytes = 0, sr = 24000, header = null, carry = null;
    st.speaking = true; setStatus('Speaking…'); emit();
    try {
      const r = await fetch(`${o.apiBase}/tts`, {
        method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voiceId: sopts.voiceId || o.voiceId, stream: true }),
      });
      if (!r.ok || !r.body) throw new Error('tts http ' + r.status);
      sr = Number(r.headers.get('X-Sample-Rate')) || 24000;
      const reader = r.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done || gen !== playback.gen) break;
        let chunk = value;
        if (!header) { // strip the 44-byte WAV header (may span reads)
          const need = 44 - (carry ? carry.length : 0);
          const merged = carry ? new Uint8Array([...carry, ...chunk]) : chunk;
          if (merged.length < 44) { carry = merged; continue; }
          header = merged.slice(0, 44); chunk = merged.slice(44); carry = null; void need;
        }
        if (carry) { const m = new Uint8Array(carry.length + chunk.length); m.set(carry); m.set(chunk, carry.length); chunk = m; carry = null; }
        if (chunk.length % 2) { carry = chunk.slice(chunk.length - 1); chunk = chunk.slice(0, chunk.length - 1); }
        if (!chunk.length) continue;
        bytes += chunk.length;
        const i16 = new Int16Array(chunk.buffer, chunk.byteOffset, chunk.length / 2);
        const f32 = new Float32Array(i16.length);
        for (let i = 0; i < i16.length; i++) f32[i] = i16[i] / 32768;
        const buf = a.createBuffer(1, f32.length, sr); buf.copyToChannel(f32, 0);
        const src = a.createBufferSource(); src.buffer = buf; src.connect(outGain);
        const when = Math.max(a.currentTime + 0.02, playback.nextTime);
        src.start(when); playback.nextTime = when + buf.duration;
        playback.sources.add(src); src.onended = () => playback.sources.delete(src);
        if (firstAudioMs == null) { firstAudioMs = performance.now() - t0; st.firstAudioMs = firstAudioMs; st.audioScheduledAt = performance.now(); emit(); }
      }
      st.lastTts = { ok: true, firstAudioMs, totalMs: performance.now() - t0, audioSeconds: bytes / 2 / sr, voiceId: sopts.voiceId || o.voiceId };
      if (gen === playback.gen) {
        const remain = Math.max(0, playback.nextTime - a.currentTime);
        setTimeout(() => { if (gen === playback.gen) { st.speaking = false; setStatus(st.handsFree ? 'Listening…' : 'Ready'); emit(); } }, remain * 1000 + 30);
      }
      emit();
      return st.lastTts;
    } catch (e) {
      if (gen !== playback.gen || (e && e.name === 'AbortError')) return { aborted: true };
      st.speaking = false;
      // network / server unreachable → browser fallback (only then)
      const ok = await checkHealth();
      if (!ok) return speakFallback(text);
      setStatus('TTS error'); emit();
      return { ok: false, error: String(e.message || e) };
    }
  }

  // ---------------------------------------------------------------- capture
  async function ensureMic() {
    if (micStream) return micStream;
    const a = audio();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    micSource = a.createMediaStreamSource(micStream);
    micAnalyser = a.createAnalyser(); micAnalyser.fftSize = 1024;
    micSource.connect(micAnalyser);
    return micStream;
  }

  // Hands-free capture: always-on PCM ring with ~600 ms pre-roll so VAD never clips the first syllable.
  function startVadCapture() {
    if (vadCap) return;
    const a = audio(); const proc = a.createScriptProcessor(2048, 1, 1);
    const cap = { proc, sr: a.sampleRate, pre: [], preLen: 0, rec: null };
    const maxPre = Math.round(a.sampleRate * 0.6);
    proc.onaudioprocess = (ev) => {
      const f = new Float32Array(ev.inputBuffer.getChannelData(0));
      if (cap.rec) { cap.rec.push(f); return; }
      cap.pre.push(f); cap.preLen += f.length;
      while (cap.preLen - cap.pre[0].length >= maxPre) cap.preLen -= cap.pre.shift().length;
    };
    const sink = a.createGain(); sink.gain.value = 0; // keep the processor pulled without audible output
    micSource.connect(proc); proc.connect(sink); sink.connect(a.destination);
    cap.sink = sink; vadCap = cap;
  }
  function stopVadCapture() {
    if (!vadCap) return;
    try { micSource.disconnect(vadCap.proc); vadCap.proc.disconnect(); vadCap.sink.disconnect(); } catch {}
    vadCap = null;
  }

  async function startRecording(fromVad = false) {
    if (st.recording) return;
    try { await ensureMic(); } catch (e) { setStatus('Mic blocked'); return; }
    if (st.speaking) stopPlayback('barge-in');
    recChunks = []; recStart = performance.now();
    if (fromVad && vadCap) {
      vadCap.rec = vadCap.pre.slice(); vadCap.pre = []; vadCap.preLen = 0;
      st.recording = true; el.ptt.classList.add('rec'); el.ptt.innerHTML = `${MIC_SVG}<span>Rec</span>`; setStatus('Listening…'); emit();
      return;
    }
    const mime = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
    if (mime) {
      recorder = new MediaRecorder(micStream, { mimeType: mime, audioBitsPerSecond: 48000 });
      recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size) recChunks.push(ev.data); };
      recorder.start(250);
    } else { // PCM fallback → WAV
      const a = audio(); const proc = a.createScriptProcessor(4096, 1, 1); const parts = [];
      proc.onaudioprocess = (ev) => parts.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
      micSource.connect(proc); proc.connect(a.destination);
      pcmCapture = { proc, parts, sr: a.sampleRate };
    }
    st.recording = true; el.ptt.classList.add('rec'); el.ptt.innerHTML = `${MIC_SVG}<span>Rec</span>`; setStatus('Listening…'); emit();
  }

  async function stopRecording(send = true) {
    if (!st.recording) return null;
    st.recording = false; el.ptt.classList.remove('rec'); el.ptt.innerHTML = `${MIC_SVG}<span>Hold</span>`; emit();
    let blob;
    if (vadCap && vadCap.rec) {
      const parts = vadCap.rec; vadCap.rec = null;
      const len = parts.reduce((n, p) => n + p.length, 0); let all = new Float32Array(len); let off = 0; for (const p of parts) { all.set(p, off); off += p.length; }
      let sr = vadCap.sr;
      if (sr % 16000 === 0 && sr > 16000) { const k = sr / 16000, d = new Float32Array(Math.floor(all.length / k)); for (let i = 0; i < d.length; i++) { let s = 0; for (let j = 0; j < k; j++) s += all[i * k + j]; d[i] = s / k; } all = d; sr = 16000; }
      blob = encodeWav(all, sr);
    } else if (recorder) {
      const r = recorder; recorder = null;
      blob = await new Promise((res) => { r.onstop = () => res(new Blob(recChunks, { type: r.mimeType })); try { r.stop(); } catch { res(new Blob(recChunks, { type: r.mimeType })); } });
    } else if (pcmCapture) {
      const { proc, parts, sr } = pcmCapture; pcmCapture = null; try { proc.disconnect(); micSource.disconnect(proc); } catch {}
      const len = parts.reduce((n, p) => n + p.length, 0); const all = new Float32Array(len); let off = 0; for (const p of parts) { all.set(p, off); off += p.length; }
      blob = encodeWav(all, sr);
    }
    const heldMs = performance.now() - recStart;
    if (!send || !blob || blob.size < 512 || heldMs < 250) { setStatus(st.handsFree ? 'Listening…' : 'Ready'); return null; }
    return transcribe(blob, { heldMs });
  }

  async function transcribe(blob, meta = {}) {
    if (st.online === null) await checkHealth();
    if (!st.online) { setStatus('STT offline (local API unreachable)'); emit(); return null; }
    st.busy = true; setStatus('Transcribing…'); emit();
    const t0 = performance.now();
    try {
      const r = await fetch(`${o.apiBase}/stt`, { method: 'POST', headers: { 'Content-Type': blob.type || 'application/octet-stream' }, body: blob });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || 'stt failed');
      st.lastStt = { ...j, roundTripMs: performance.now() - t0, blobBytes: blob.size, blobType: blob.type, ...meta };
      st.busy = false; setStatus(j.text ? `“${j.text}”` : '(no speech)'); emit();
      if (j.text) {
        try { o.onTranscript && o.onTranscript(j.text, st.lastStt); } catch { /* user cb */ }
        if (typeof o.speak === 'function') {
          const reply = await o.speak(j.text, st.lastStt);
          if (reply) await speak(String(reply));
        }
      }
      return st.lastStt;
    } catch (e) {
      st.busy = false; setStatus('STT error'); emit();
      await checkHealth();
      return { ok: false, error: String(e.message || e) };
    }
  }

  // ---------------------------------------------------------------- waveform + VAD loop
  function draw() {
    if (st.destroyed) return;
    raf = requestAnimationFrame(draw);
    const c = el.canvas, dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, c.clientWidth * dpr), h = Math.max(1, c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d'); g.clearRect(0, 0, w, h);
    const an = st.speaking ? outAnalyser : micAnalyser;
    const buf = new Float32Array(an ? an.fftSize : 256);
    if (an) an.getFloatTimeDomainData(buf);
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, 'rgba(166,124,26,.5)'); grad.addColorStop(.5, '#f5d77a'); grad.addColorStop(1, 'rgba(166,124,26,.5)');
    g.strokeStyle = grad; g.lineWidth = 1.6 * dpr; g.shadowColor = GOLD; g.shadowBlur = 6 * dpr; g.beginPath();
    const step = buf.length / w;
    for (let x = 0; x < w; x++) { const v = buf[Math.floor(x * step)] || 0; const y = h / 2 + v * h * 0.9; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    // hands-free VAD on the mic signal
    if (st.handsFree && micAnalyser) {
      const m = new Float32Array(micAnalyser.fftSize); micAnalyser.getFloatTimeDomainData(m);
      const level = rms(m), now = performance.now();
      const thr = Math.max(o.vadThreshold, vadState.floor * 3);
      if (!st.recording) vadState.floor = vadState.floor * 0.995 + Math.min(level, 0.05) * 0.005;
      if (level > thr) {
        vadState.silenceSince = 0;
        if (!vadState.speechSince) vadState.speechSince = now;
        if (st.speaking && now - vadState.speechSince > 120) stopPlayback('barge-in');
        if (!st.recording && !st.busy && now - vadState.speechSince > o.vadMinSpeechMs) startRecording(true);
      } else {
        vadState.speechSince = 0;
        if (st.recording) {
          if (!vadState.silenceSince) vadState.silenceSince = now;
          if (now - vadState.silenceSince > o.vadSilenceMs) { vadState.silenceSince = 0; stopRecording(true); }
        }
      }
      if (st.recording && now - recStart > o.maxUtteranceMs) stopRecording(true);
    }
  }

  // ---------------------------------------------------------------- controls
  function setMuted(m) {
    st.muted = !!m; el.mute.classList.toggle('muted', st.muted); el.mute.setAttribute('aria-pressed', String(st.muted));
    el.mute.textContent = st.muted ? 'SE10 · Muted' : 'SE10 · Mute';
    if (st.muted) stopPlayback('mute');
    emit();
  }
  async function setHandsFree(on) {
    st.handsFree = !!on; el.vad.classList.toggle('on', st.handsFree); el.vad.setAttribute('aria-pressed', String(st.handsFree));
    if (st.handsFree) { try { await ensureMic(); startVadCapture(); setStatus('Listening…'); } catch { st.handsFree = false; el.vad.classList.remove('on'); setStatus('Mic blocked'); } }
    else { if (st.recording) await stopRecording(false); stopVadCapture(); setStatus('Ready'); }
    emit();
  }

  const onPttDown = (e) => { e.preventDefault(); audio(); startRecording(); };
  const onPttUp = (e) => { e.preventDefault(); stopRecording(true); };
  el.ptt.addEventListener('pointerdown', onPttDown);
  el.ptt.addEventListener('pointerup', onPttUp);
  el.ptt.addEventListener('pointerleave', (e) => { if (st.recording && !st.handsFree) onPttUp(e); });
  el.vad.addEventListener('click', () => { audio(); setHandsFree(!st.handsFree); });
  // pointerdown (not click) so the stop lands on the first event, not on release
  el.mute.addEventListener('pointerdown', (e) => { e.preventDefault(); st.lastMuteEventLagMs = performance.now() - e.timeStamp; setMuted(!st.muted); });
  el.mute.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMuted(!st.muted); } });

  const onKey = (e) => {
    if (e.key === 'Escape') { if (e.type !== 'keydown') return; st.lastKeyEventLagMs = performance.now() - e.timeStamp; stopPlayback('esc'); if (st.recording) stopRecording(false); return; }
    const inBar = e.composedPath && e.composedPath().includes(host);
    if (inBar && e.code === 'Space' && !e.repeat && e.type === 'keydown') { e.preventDefault(); startRecording(); }
    if (inBar && e.code === 'Space' && e.type === 'keyup') { e.preventDefault(); stopRecording(true); }
  };
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('keyup', onKey, true);
  host.tabIndex = 0;

  draw();
  checkHealth();

  const api = {
    speak, stop: () => stopPlayback('api'), setMuted, setHandsFree, startRecording, stopRecording, transcribe, checkHealth,
    setVoice: (id) => { o.voiceId = id; emit(); },
    outputPeak() { if (!outAnalyser) return 0; const b = new Float32Array(outAnalyser.fftSize); outAnalyser.getFloatTimeDomainData(b); let p = 0; for (let i = 0; i < b.length; i++) p = Math.max(p, Math.abs(b[i])); return p; },
    get state() { return { ...st, voiceId: o.voiceId, apiBase: o.apiBase, audioState: ctx ? ctx.state : 'none' }; },
    get element() { return host; },
    destroy() {
      st.destroyed = true; cancelAnimationFrame(raf); stopPlayback('destroy');
      document.removeEventListener('keydown', onKey, true); document.removeEventListener('keyup', onKey, true);
      if (micStream) micStream.getTracks().forEach((t) => t.stop());
      if (ctx) ctx.close().catch(() => {});
      host.remove();
    },
  };
  host.__provadiaVoiceBar = api;
  return api;
}

export default mountProvadiaVoiceBar;
