/**
 * PROVADIA FILE 322 — EXHIBIT 1: THE COMPUTER LEARNS TO HEAR (whisper.cpp WebAssembly · MIT)
 *
 * - Engine: Single-threaded whisper.cpp compiled to WebAssembly (@fugood/node-whisper-wasm v1.2.0-rc.3, MIT)
 *   Runs inside a dedicated ES Module Web Worker — ZERO SharedArrayBuffer / COOP+COEP required (GitHub Pages safe!).
 * - Model: ggml-tiny.en.bin (~74.1 MB / ~75 MB, OpenAI Whisper Tiny English, MIT)
 *   - LIGHT-tier, strictly ON-DEMAND download with explicit plain-English notice: "this will download about 75 MB".
 *   - NEVER pre-cached in sw.js and NEVER loaded/blocked on FEATHER tier.
 *   - Stored in isolated IndexedDB (`provadia_whisper_models_v322`) so after first download it runs 100% OFFLINE
 *     with the network completely off, and "Reset Citizen Files" never wipes the citizen's 75 MB model.
 * - Privacy: Zero audio ever leaves the citizen's browser tab ($0.00 spend, 0 server compute).
 */

const WHISPER_IDB_NAME = 'provadia_whisper_models_v322';
const WHISPER_IDB_STORE = 'models';
const WHISPER_MODEL_KEY = 'ggml-tiny.en.bin';
const WHISPER_MODEL_URL = 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.en.bin';
const WHISPER_MODEL_EXPECTED_BYTES = 77704715; // 74.10 MB (~75 MB)
const WHISPER_SAMPLE_WAV_URL = '/computer/assets/whisper/jfk_sample.wav';
const WHISPER_VENDOR_BASE = '/computer/vendor/whisper/';

export function detectLightLayerTier() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('tier') || params.get('light_tier') || '').toLowerCase().trim();
    if (q === 'feather' || q === 'light' || q === 'full') return q;
  } catch (_) {}
  try {
    const saved = (localStorage.getItem('provadia.computer.tier.v322') || localStorage.getItem('provadia_light_tier') || '').toLowerCase().trim();
    if (saved === 'feather' || saved === 'light' || saved === 'full') return saved;
  } catch (_) {}
  try {
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    const mem = Number(navigator.deviceMemory || 0);
    const cores = Number(navigator.hardwareConcurrency || 0);
    if (saveData || (mem > 0 && mem <= 2) || (cores > 0 && cores <= 2)) {
      return 'feather';
    }
  } catch (_) {}
  return 'light';
}

function openWhisperIdb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(WHISPER_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(WHISPER_IDB_STORE)) {
        db.createObjectStore(WHISPER_IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

async function idbGetModel(key = WHISPER_MODEL_KEY) {
  const db = await openWhisperIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WHISPER_IDB_STORE, 'readonly');
    const req = tx.objectStore(WHISPER_IDB_STORE).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error || new Error('IndexedDB read failed'));
  });
}

async function idbPutModel(record, key = WHISPER_MODEL_KEY) {
  const db = await openWhisperIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WHISPER_IDB_STORE, 'readwrite');
    tx.objectStore(WHISPER_IDB_STORE).put(record, key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
  });
}

async function idbDeleteModel(key = WHISPER_MODEL_KEY) {
  const db = await openWhisperIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WHISPER_IDB_STORE, 'readwrite');
    tx.objectStore(WHISPER_IDB_STORE).delete(key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error || new Error('IndexedDB delete failed'));
  });
}

function isValidGgmlHeader(u8) {
  if (!u8 || u8.byteLength < 4) return false;
  // ggml magic little-endian "lmgg" (0x67676d6c) or "ggml"
  const m0 = u8[0], m1 = u8[1], m2 = u8[2], m3 = u8[3];
  const isLmgg = m0 === 0x6c && m1 === 0x6d && m2 === 0x67 && m3 === 0x67;
  const isGgml = m0 === 0x67 && m1 === 0x67 && m2 === 0x6d && m3 === 0x6c;
  return isLmgg || isGgml;
}

function encodeWav16kMono(float32Samples, inputSampleRate) {
  const targetRate = 16000;
  let mono = float32Samples;
  if (inputSampleRate !== targetRate && float32Samples.length > 0) {
    const outLen = Math.max(1, Math.round((float32Samples.length * targetRate) / inputSampleRate));
    const resampled = new Float32Array(outLen);
    const ratio = inputSampleRate / targetRate;
    for (let i = 0; i < outLen; i += 1) {
      const pos = i * ratio;
      const l = Math.floor(pos);
      const r = Math.min(l + 1, float32Samples.length - 1);
      const w = pos - l;
      resampled[i] = float32Samples[l] * (1 - w) + float32Samples[r] * w;
    }
    mono = resampled;
  }

  const dataBytes = mono.length * 2;
  const buf = new ArrayBuffer(44 + dataBytes);
  const v = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i += 1) v.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  v.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  v.setUint32(16, 16, true); // PCM chunk size
  v.setUint16(20, 1, true);  // PCM format
  v.setUint16(22, 1, true);  // mono
  v.setUint32(24, targetRate, true);
  v.setUint32(28, targetRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  writeStr(36, 'data');
  v.setUint32(40, dataBytes, true);
  let off = 44;
  for (let i = 0; i < mono.length; i += 1) {
    const s = Math.max(-1, Math.min(1, mono[i]));
    v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    off += 2;
  }
  return new Uint8Array(buf);
}

export function mountExhibit1WhisperV322(containerEl, opts = {}) {
  if (!containerEl) return null;

  let currentTier = opts.initialTier || detectLightLayerTier();
  let whisperApi = null;
  let whisperCtx = null;
  let modelBlobUrl = null;
  let modelCachedBytes = 0;
  let modelLoadedInWasm = false;
  let isDownloading = false;
  let downloadAbortCtrl = null;
  let isRecording = false;
  let isTranscribing = false;
  let lastTranscript = '';
  let lastLatencyMs = 0;
  let lastSource = '';
  let recAudioCtx = null;
  let recStream = null;
  let recProcessor = null;
  let recChunks = [];
  let recSampleRate = 48000;

  containerEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
      <div class="pc-kicker" style="color:var(--gold);">EXHIBIT 1 · THE COMPUTER LEARNS TO HEAR (WHISPER.CPP WASM · MIT)</div>
      <span class="pc-pill is-gold" id="ex1TierPill">TIER: ${currentTier.toUpperCase()}</span>
    </div>
    <div style="font-size:14px;font-weight:900;color:#fff;margin-top:2px;">Browser Voice-to-Text · <code>ggml-tiny.en.bin</code> (~75 MB On-Demand · Offline)</div>
    <p class="pc-note">
      Runs <code>whisper.cpp</code> compiled to single-threaded WebAssembly entirely inside your browser tab — <strong>no audio ever leaves your device</strong>.
      Once downloaded on demand into isolated browser storage (IndexedDB), voice transcription works with the <strong>network completely off</strong>.
    </p>

    <!-- FEATHER TIER PROTECTION BANNER (never blocks FEATHER, never auto-downloads 75 MB) -->
    <div id="ex1FeatherNotice" style="display:none;padding:9px 11px;border-radius:10px;background:rgba(255,184,77,0.12);border:1px solid rgba(255,184,77,0.45);font-size:11.5px;color:#ffe2a8;line-height:1.45;">
      <strong>FEATHER Tier Active (Light Layer Law):</strong> Whisper (~75 MB) is never downloaded or loaded on FEATHER tier so weaker machines stay instant and unblocked. Exhibits 2 &amp; 3 run offline right below.
      <div style="margin-top:7px;">
        <button type="button" class="pc-btn is-gold" id="btnEx1SwitchToLight" style="font-size:10.5px;padding:5px 9px;">Switch Computer Exhibits to LIGHT Tier to Enable Voice</button>
      </div>
    </div>

    <!-- EXPLICIT CONSENT GATE (plain notice: "this will download about 75 MB") -->
    <div id="ex1ConsentBox" style="padding:10px 12px;border-radius:10px;background:rgba(12,24,44,0.88);border:1px solid rgba(236,196,106,0.42);display:flex;flex-direction:column;gap:8px;">
      <div style="font-size:12px;color:#fff6dc;line-height:1.45;">
        <strong>On-Demand Model Notice:</strong> Enabling browser voice hearing — <strong>this will download about 75 MB</strong> (<code>ggml-tiny.en.bin</code>, 74.1 MB, MIT license) once into your browser's local IndexedDB storage. Zero audio ever leaves your device, and afterward it runs completely offline.
      </div>
      <div class="pc-btn-row">
        <button type="button" class="pc-btn is-gold" id="btnEx1DownloadModel">Accept &amp; Download ~75 MB Whisper Model</button>
        <button type="button" class="pc-btn is-danger" id="btnEx1CancelDownload" style="display:none;">Cancel Download</button>
      </div>
      <div id="ex1ProgressWrap" style="display:none;">
        <div class="pc-boot-track"><div class="pc-boot-fill" id="ex1ProgressBar" style="width:0%;"></div></div>
        <div style="font-family:var(--mono);font-size:10.5px;color:#9cf4ff;margin-top:4px;" id="ex1ProgressText">0.0 MB / 74.1 MB</div>
      </div>
    </div>

    <!-- ACTIVE VOICE CONTROLS (shown once ~75 MB model is cached in IndexedDB) -->
    <div id="ex1ReadyControls" style="display:none;flex-direction:column;gap:8px;padding:10px 12px;border-radius:10px;background:rgba(8,26,38,0.85);border:1px solid rgba(76,240,180,0.42);">
      <div class="pc-btn-row">
        <button type="button" class="pc-btn is-emerald" id="btnEx1Speak">🎙 Speak (Start Mic)</button>
        <button type="button" class="pc-btn is-gold" id="btnEx1RunSample" title="Decodes bundled 16kHz English speech WAV completely offline through whisper.cpp WASM">▶ Test Offline Speech Clip (jfk_sample.wav)</button>
        <label class="pc-btn" style="cursor:pointer;" title="Transcribe any local WAV/audio file inside your tab — zero upload">
          📂 Local WAV File
          <input type="file" id="ex1FileInput" accept="audio/wav,audio/*" style="display:none;" />
        </label>
        <button type="button" class="pc-btn is-danger" id="btnEx1ClearModel" style="font-size:10.5px;">Clear ~75 MB Cache</button>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:11px;color:#b8d7f5;">
        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
          <input type="checkbox" id="ex1AutoTypeTerminal" checked />
          Type spoken words directly into the Computer terminal prompt (no auto-Enter)
        </label>
      </div>
    </div>

    <!-- TRANSCRIPT OUTPUT & TERMINAL PIPE -->
    <div style="display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
        <span style="font-family:var(--mono);font-size:10px;color:var(--cyan);letter-spacing:0.08em;">COMPUTER VOICE TRANSCRIPT (100% IN-TAB · 0 BYTES UPLOADED)</span>
        <div class="pc-btn-row">
          <button type="button" class="pc-btn" id="btnEx1SendTerminal" style="font-size:10px;padding:4px 8px;">Type into Linux Terminal</button>
          <button type="button" class="pc-btn" id="btnEx1ClearText" style="font-size:10px;padding:4px 8px;">Clear Text</button>
        </div>
      </div>
      <textarea id="ex1TranscriptBox" class="pc-input" rows="3" readonly placeholder="Spoken words decoded by whisper.cpp WebAssembly will appear here and type into your computer…" style="font-family:var(--mono);font-size:12px;color:#e8fff6;resize:vertical;"></textarea>
      <div class="pc-status-line" id="ex1Status" style="color:#ffd48a;">Checking browser IndexedDB for cached ~75 MB Whisper Tiny model…</div>
    </div>
  `;

  const tierPill = containerEl.querySelector('#ex1TierPill');
  const featherNotice = containerEl.querySelector('#ex1FeatherNotice');
  const consentBox = containerEl.querySelector('#ex1ConsentBox');
  const readyControls = containerEl.querySelector('#ex1ReadyControls');
  const btnDownload = containerEl.querySelector('#btnEx1DownloadModel');
  const btnCancel = containerEl.querySelector('#btnEx1CancelDownload');
  const progWrap = containerEl.querySelector('#ex1ProgressWrap');
  const progBar = containerEl.querySelector('#ex1ProgressBar');
  const progText = containerEl.querySelector('#ex1ProgressText');
  const btnSpeak = containerEl.querySelector('#btnEx1Speak');
  const btnSample = containerEl.querySelector('#btnEx1RunSample');
  const fileInput = containerEl.querySelector('#ex1FileInput');
  const btnClearModel = containerEl.querySelector('#btnEx1ClearModel');
  const autoTypeCb = containerEl.querySelector('#ex1AutoTypeTerminal');
  const transcriptBox = containerEl.querySelector('#ex1TranscriptBox');
  const statusEl = containerEl.querySelector('#ex1Status');

  function setStatus(msg, color = '#4cf0b4') {
    if (statusEl) {
      statusEl.textContent = msg;
      statusEl.style.color = color;
    }
  }

  function sanitizeForTerminal(text) {
    // Strip control chars & newlines so voice input types safely into the prompt without blind command execution
    return String(text || '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/[^\x20-\x7E]/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function typeIntoComputerTerminal(text) {
    const clean = sanitizeForTerminal(text);
    if (!clean) return false;
    const bridge = window.PROVADIA_COMPUTER_V23;
    if (bridge && typeof bridge.sendRawInput === 'function') {
      try {
        bridge.sendRawInput(clean);
        return true;
      } catch (_) {}
    }
    return false;
  }

  function syncUiState() {
    if (tierPill) {
      tierPill.textContent = `TIER: ${currentTier.toUpperCase()}${modelCachedBytes > 0 ? ' · 74.1 MB CACHED' : ''}`;
      tierPill.className = currentTier === 'feather' ? 'pc-pill is-amber' : (modelCachedBytes > 0 ? 'pc-pill' : 'pc-pill is-gold');
    }
    if (currentTier === 'feather') {
      featherNotice.style.display = 'block';
      consentBox.style.display = 'none';
      readyControls.style.display = 'none';
      setStatus('FEATHER tier active: ~75 MB Whisper download skipped (0 bytes fetched, never blocking).', '#ffd48a');
      return;
    }
    featherNotice.style.display = 'none';
    if (modelCachedBytes > 0) {
      consentBox.style.display = 'none';
      readyControls.style.display = 'flex';
    } else {
      consentBox.style.display = 'flex';
      readyControls.style.display = 'none';
    }
  }

  async function ensureWhisperContextReady() {
    if (whisperCtx && modelLoadedInWasm) return whisperCtx;
    const rec = await idbGetModel();
    if (!rec || !rec.buffer) {
      throw new Error('Whisper ~75 MB model is not downloaded yet. Accept the consent notice first.');
    }
    modelCachedBytes = rec.buffer.byteLength;
    setStatus('Initializing single-threaded whisper.cpp WebAssembly worker from local IndexedDB…', '#8cf2ff');

    if (!whisperApi) {
      const mod = await import(`${WHISPER_VENDOR_BASE}index.js`);
      whisperApi = mod.default || mod;
      // Force single-threaded WASM inside dedicated module worker — zero SharedArrayBuffer required on GitHub Pages!
      whisperApi.configureWasm({
        threads: false,
        worker: true,
        workerPath: `${WHISPER_VENDOR_BASE}worker.js`,
        jsPath: `${WHISPER_VENDOR_BASE}wasm/whisper-node.js`,
        wasmPath: `${WHISPER_VENDOR_BASE}wasm/whisper-node.wasm`,
        cacheModel: false,
      });
    }

    if (modelBlobUrl) {
      try { URL.revokeObjectURL(modelBlobUrl); } catch (_) {}
    }
    modelBlobUrl = URL.createObjectURL(new Blob([rec.buffer], { type: 'application/octet-stream' }));
    whisperCtx = await whisperApi.initWhisper({
      filePath: modelBlobUrl,
      useGpu: false,
      cacheModel: false,
    });
    modelLoadedInWasm = true;
    setStatus(
      `whisper.cpp WASM READY (${(modelCachedBytes / (1024 * 1024)).toFixed(1)} MB loaded from IndexedDB · works 100% offline).`,
      '#4cf0b4'
    );
    return whisperCtx;
  }

  async function downloadAndCacheModel(customUrl = WHISPER_MODEL_URL) {
    if (currentTier === 'feather') {
      throw new Error('Whisper is disabled in FEATHER tier.');
    }
    if (isDownloading) return false;
    if (navigator.onLine === false) {
      setStatus('Offline right now — connect once to download the ~75 MB ggml-tiny.en.bin model into IndexedDB.', '#ff8a96');
      return false;
    }

    isDownloading = true;
    downloadAbortCtrl = new AbortController();
    btnDownload.disabled = true;
    btnCancel.style.display = 'inline-flex';
    progWrap.style.display = 'block';
    progBar.style.width = '2%';
    progText.textContent = 'Connecting to Hugging Face (ggerganov/whisper.cpp · ggml-tiny.en.bin · MIT)…';
    setStatus('Downloading ~75 MB ggml-tiny.en.bin into isolated IndexedDB (0 server storage)…', '#8cf2ff');

    try {
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        const avail = (est.quota || 0) - (est.usage || 0);
        if (est.quota && avail < 95 * 1024 * 1024) {
          throw new Error(`Low browser storage (${Math.round(avail / 1048576)} MB free; need >= 95 MB).`);
        }
      }

      const resp = await fetch(customUrl, {
        cache: 'no-store',
        mode: 'cors',
        signal: downloadAbortCtrl.signal,
      });
      if (!resp.ok) throw new Error(`Download failed: HTTP ${resp.status}`);

      const total = Number(resp.headers.get('content-length') || WHISPER_MODEL_EXPECTED_BYTES);
      let finalBytes;
      if (resp.body && typeof resp.body.getReader === 'function') {
        const reader = resp.body.getReader();
        const chunks = [];
        let received = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.byteLength;
          const pct = Math.min(99, Math.round((received / Math.max(1, total)) * 100));
          progBar.style.width = `${pct}%`;
          progText.textContent = `${(received / 1048576).toFixed(1)} MB / ${(total / 1048576).toFixed(1)} MB (${pct}%)`;
        }
        finalBytes = new Uint8Array(received);
        let off = 0;
        for (const c of chunks) {
          finalBytes.set(c, off);
          off += c.byteLength;
        }
      } else {
        finalBytes = new Uint8Array(await resp.arrayBuffer());
      }

      if (!isValidGgmlHeader(finalBytes)) {
        throw new Error('Downloaded file failed GGML binary header validation.');
      }

      progBar.style.width = '100%';
      progText.textContent = `Saving ${(finalBytes.byteLength / 1048576).toFixed(1)} MB to IndexedDB (${WHISPER_IDB_NAME})…`;
      await idbPutModel({
        key: WHISPER_MODEL_KEY,
        bytes: finalBytes.byteLength,
        savedAtUtc: new Date().toISOString(),
        license: 'MIT',
        sourceUrl: customUrl,
        buffer: finalBytes.buffer,
      });
      modelCachedBytes = finalBytes.byteLength;
      syncUiState();
      await ensureWhisperContextReady();
      return true;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        setStatus('Download cancelled by citizen (0 bytes stored).', '#ffd48a');
      } else {
        setStatus(`Download error: ${err && err.message ? err.message : String(err)}`, '#ff8a96');
      }
      return false;
    } finally {
      isDownloading = false;
      downloadAbortCtrl = null;
      btnDownload.disabled = false;
      btnCancel.style.display = 'none';
      progWrap.style.display = 'none';
    }
  }

  async function transcribeAudioBytes(uint8WavOrPcm, sourceLabel = 'audio') {
    if (isTranscribing) throw new Error('Transcription already in progress.');
    isTranscribing = true;
    btnSample.disabled = true;
    btnSpeak.disabled = true;
    const t0 = performance.now();
    try {
      const ctx = await ensureWhisperContextReady();
      setStatus(`whisper.cpp WASM decoding ${sourceLabel} locally inside tab (network=${navigator.onLine ? 'ONLINE' : 'OFFLINE'})…`, '#8cf2ff');
      const op = ctx.transcribeData(uint8WavOrPcm.buffer.slice(uint8WavOrPcm.byteOffset, uint8WavOrPcm.byteOffset + uint8WavOrPcm.byteLength), {
        language: 'en',
        maxThreads: 1,
      });
      const res = await op.promise;
      const rawText = (res && (res.result || (Array.isArray(res.segments) ? res.segments.map((s) => s.text).join(' ') : ''))) || '';
      const clean = sanitizeForTerminal(rawText);
      lastTranscript = clean;
      lastLatencyMs = Math.round(performance.now() - t0);
      lastSource = sourceLabel;
      transcriptBox.value = clean || '(No speech detected in audio clip.)';

      let piped = false;
      if (clean && autoTypeCb && autoTypeCb.checked) {
        piped = typeIntoComputerTerminal(clean);
      }
      setStatus(
        `Transcribed in ${lastLatencyMs} ms via whisper.cpp WASM (${navigator.onLine ? 'online' : 'OFFLINE / AIRPLANE MODE'}, 0 bytes uploaded)${piped ? ' — typed into terminal!' : '.'}`,
        '#4cf0b4'
      );
      return {
        ok: true,
        text: clean,
        latencyMs: lastLatencyMs,
        offline: navigator.onLine === false,
        source: sourceLabel,
        pipedToTerminal: piped,
      };
    } catch (err) {
      setStatus(`Transcription error: ${err && err.message ? err.message : String(err)}`, '#ff8a96');
      throw err;
    } finally {
      isTranscribing = false;
      btnSample.disabled = false;
      btnSpeak.disabled = false;
    }
  }

  async function transcribeBundledSample() {
    const resp = await fetch(WHISPER_SAMPLE_WAV_URL);
    if (!resp.ok) throw new Error(`Sample WAV fetch failed: HTTP ${resp.status}`);
    const u8 = new Uint8Array(await resp.arrayBuffer());
    return transcribeAudioBytes(u8, 'jfk_sample.wav');
  }

  async function toggleMicRecording() {
    if (isRecording) {
      // Stop recording and run whisper.cpp WASM!
      isRecording = false;
      btnSpeak.textContent = '🎙 Speak (Start Mic)';
      btnSpeak.className = 'pc-btn is-emerald';
      try { if (recProcessor) recProcessor.disconnect(); } catch (_) {}
      try { if (recStream) recStream.getTracks().forEach((t) => t.stop()); } catch (_) {}
      const sr = recSampleRate;
      try { if (recAudioCtx) await recAudioCtx.close(); } catch (_) {}
      recProcessor = null;
      recStream = null;
      recAudioCtx = null;

      const totalLen = recChunks.reduce((acc, a) => acc + a.length, 0);
      if (totalLen < sr * 0.25) {
        setStatus('Recording too short (< 0.25s). Click Speak and say a phrase.', '#ffd48a');
        return;
      }
      const merged = new Float32Array(totalLen);
      let off = 0;
      for (const ch of recChunks) { merged.set(ch, off); off += ch.length; }
      recChunks = [];
      const wavBytes = encodeWav16kMono(merged, sr);
      await transcribeAudioBytes(wavBytes, `microphone (${(totalLen / sr).toFixed(1)}s)`);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('Microphone API unavailable here — use "Test Offline Speech Clip" or "Local WAV File" instead.', '#ffd48a');
      return;
    }
    try {
      await ensureWhisperContextReady();
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      recAudioCtx = new AudioCtx();
      recSampleRate = recAudioCtx.sampleRate || 48000;
      const src = recAudioCtx.createMediaStreamSource(recStream);
      recProcessor = recAudioCtx.createScriptProcessor(4096, 1, 1);
      recChunks = [];
      recProcessor.onaudioprocess = (ev) => {
        if (!isRecording) return;
        recChunks.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
      };
      src.connect(recProcessor);
      recProcessor.connect(recAudioCtx.destination);
      isRecording = true;
      btnSpeak.textContent = '⏹ Stop & Transcribe';
      btnSpeak.className = 'pc-btn is-danger';
      setStatus('Listening inside your browser tab (0 audio sent anywhere)… Speak, then click Stop & Transcribe.', '#54e8ff');
    } catch (err) {
      setStatus(`Microphone unavailable or declined (${err && err.name ? err.name : err}) — use the Offline Speech Clip or Local WAV File button.`, '#ffd48a');
    }
  }

  // Event bindings
  containerEl.querySelector('#btnEx1SwitchToLight')?.addEventListener('click', () => {
    currentTier = 'light';
    try { localStorage.setItem('provadia.computer.tier.v322', 'light'); } catch (_) {}
    syncUiState();
    setStatus('Switched to LIGHT tier. Consent notice ready ("this will download about 75 MB").', '#ffd48a');
  });

  btnDownload?.addEventListener('click', () => { downloadAndCacheModel(); });
  btnCancel?.addEventListener('click', () => { if (downloadAbortCtrl) downloadAbortCtrl.abort(); });
  btnSpeak?.addEventListener('click', () => { toggleMicRecording(); });
  btnSample?.addEventListener('click', () => { transcribeBundledSample().catch(() => {}); });
  fileInput?.addEventListener('change', async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    const u8 = new Uint8Array(await f.arrayBuffer());
    transcribeAudioBytes(u8, f.name).catch(() => {});
    ev.target.value = '';
  });
  btnClearModel?.addEventListener('click', async () => {
    try {
      if (whisperCtx && typeof whisperCtx.release === 'function') await whisperCtx.release();
    } catch (_) {}
    whisperCtx = null;
    modelLoadedInWasm = false;
    if (modelBlobUrl) { try { URL.revokeObjectURL(modelBlobUrl); } catch (_) {} modelBlobUrl = null; }
    await idbDeleteModel();
    modelCachedBytes = 0;
    syncUiState();
    setStatus('Cleared ~75 MB ggml-tiny.en.bin from IndexedDB. Explicit consent is required to download again.', '#ffd48a');
  });
  containerEl.querySelector('#btnEx1SendTerminal')?.addEventListener('click', () => {
    const ok = typeIntoComputerTerminal(transcriptBox.value);
    setStatus(ok ? 'Typed transcript into Linux terminal prompt.' : 'Linux terminal not booted yet — transcript remains ready above.', ok ? '#4cf0b4' : '#ffd48a');
  });
  containerEl.querySelector('#btnEx1ClearText')?.addEventListener('click', () => {
    transcriptBox.value = '';
    lastTranscript = '';
  });

  // Initial IndexedDB status probe (NEVER triggers any network fetch on load!)
  (async () => {
    syncUiState();
    if (currentTier === 'feather') return;
    try {
      const rec = await idbGetModel();
      if (rec && rec.buffer && rec.buffer.byteLength >= 1024 && isValidGgmlHeader(new Uint8Array(rec.buffer, 0, 16))) {
        modelCachedBytes = rec.buffer.byteLength;
        syncUiState();
        setStatus(
          `Cached ggml-tiny.en.bin found in IndexedDB (${(modelCachedBytes / 1048576).toFixed(1)} MB) — ready for 100% offline whisper.cpp WASM transcription!`,
          '#4cf0b4'
        );
      } else {
        setStatus('Ready on demand (0 MB downloaded so far). Accepting the consent notice downloads ~75 MB once into IndexedDB.', '#ffd48a');
      }
    } catch (_) {
      setStatus('Ready on demand (0 MB downloaded so far). Consent notice active.', '#ffd48a');
    }
  })();

  const api = {
    setTier: (t) => {
      const norm = String(t || '').toLowerCase();
      if (norm === 'feather' || norm === 'light' || norm === 'full') {
        currentTier = norm;
        syncUiState();
      }
    },
    downloadAndCacheModel,
    transcribeBundledSample,
    transcribeAudioBytes,
    getStatus: () => ({
      engine: 'whisper.cpp-wasm-single-thread',
      package: '@fugood/node-whisper-wasm@1.2.0-rc.3',
      license: 'MIT',
      tier: currentTier,
      featherNonBlocking: true,
      consentNoticePhrase: 'this will download about 75 MB',
      modelFile: WHISPER_MODEL_KEY,
      modelCached: modelCachedBytes > 0,
      modelCachedBytes,
      modelLoadedInWasm,
      lastTranscript,
      lastLatencyMs,
      lastSource,
      navigatorOnline: navigator.onLine !== false,
      audioUploadedBytes: 0,
      serverComputeUsed: false,
    }),
  };
  window.PROVADIA_EXHIBIT1_WHISPER = api;
  return api;
}
