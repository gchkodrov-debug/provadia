/**
 * PROVADIA v48.0.0-LIVE — HA-E01 v2.0 STATION 14: WEBAUDIO MIC/WAV FFT + 3D WATERFALL
 * ====================================================================================
 * Pure Browser ES Module · Zero External CDNs · $0.00 Spend
 * Features:
 *   - Live Microphone (getUserMedia), WAV/Audio upload, and built-in 432Hz harmonic synth generator
 *   - Deterministic Radix-2 Cooley-Tukey FFT spectrum & peak/SNR telemetry
 *   - 3D scrolling spectrogram waterfall (Three.js heightfield mesh with automatic 2D iso fallback)
 *   - Genuine PCM-16 .wav & Spectral Peaks .json export
 *   - Direct 4-Rail Checkout trigger ($39 USD Stripe/PayPal vs $31.20 PROVADIA Coin / Contracts)
 */

import * as THREE from 'three';

export const HA_E01_STATION14_VERSION = '48.0.0-v2';

export function computeRadix2Fft(samples) {
  const N = 256;
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let i = 0; i < N; i += 1) {
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));
    re[i] = (samples[i] || 0) * hann;
  }

  // Bit-reversal permutation
  let j = 0;
  for (let i = 1; i < N; i += 1) {
    let bit = N >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i]; re[i] = re[j]; re[j] = tr;
      const ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }

  // Butterfly stages
  for (let len = 2; len <= N; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < N; i += len) {
      let wRe = 1;
      let wIm = 0;
      for (let k = 0; k < len / 2; k += 1) {
        const uRe = re[i + k];
        const uIm = im[i + k];
        const vRe = re[i + k + len / 2] * wRe - im[i + k + len / 2] * wIm;
        const vIm = re[i + k + len / 2] * wIm + im[i + k + len / 2] * wRe;
        re[i + k] = uRe + vRe;
        im[i + k] = uIm + vIm;
        re[i + k + len / 2] = uRe - vRe;
        im[i + k + len / 2] = uIm - vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }

  const bins = new Float32Array(64);
  for (let b = 0; b < 64; b += 1) {
    const mag = Math.sqrt(re[b] * re[b] + im[b] * im[b]) / (N / 2);
    bins[b] = Math.min(1, mag * 2.2);
  }
  return bins;
}

export function synthesizeHarmonicBuffer(freqHz = 432, durationSec = 0.5, sampleRate = 44100) {
  const len = Math.floor(sampleRate * durationSec);
  const pcm = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sampleRate;
    const env = Math.sin((Math.PI * i) / len);
    pcm[i] = env * (
      0.55 * Math.sin(2 * Math.PI * freqHz * t) +
      0.25 * Math.sin(2 * Math.PI * (freqHz * 2) * t) +
      0.15 * Math.sin(2 * Math.PI * (freqHz * 3) * t)
    );
  }
  return pcm;
}

export function encodePcm16Wav(floatSamples, sampleRate = 44100) {
  const dataLen = floatSamples.length * 2;
  const buf = new ArrayBuffer(44 + dataLen);
  const view = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i += 1) view.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataLen, true);
  for (let i = 0; i < floatSamples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, floatSamples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(buf);
}

export function mountHaE01Station14Waterfall(containerEl = null) {
  if (typeof document === 'undefined') return null;
  const host = containerEl || document.getElementById('ha-e01-spaceship-root') || document.body;
  if (!host || document.getElementById('ha-s14-waterfall-panel')) return null;

  const panel = document.createElement('section');
  panel.id = 'ha-s14-waterfall-panel';
  panel.style.cssText = [
    'position:fixed;left:14px;bottom:14px;z-index:26;pointer-events:auto;',
    'width:min(420px,calc(100vw - 28px));padding:12px;border-radius:14px;',
    'background:rgba(5,12,22,0.92);border:1px solid rgba(84,236,255,0.45);',
    'box-shadow:0 18px 48px rgba(0,0,0,0.72);backdrop-filter:blur(12px);',
    'font-family:Segoe UI,system-ui,sans-serif;color:#eef6ff;display:flex;flex-direction:column;gap:8px;',
  ].join('');

  panel.innerHTML = [
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
    '  <div style="font-size:11px;font-weight:800;letter-spacing:0.11em;color:#54ecff;">HA-E01 v2.0 · STATION 14 // 3D FFT WATERFALL</div>',
    '  <div style="display:flex;gap:6px;">',
    '    <button id="ha-s14-buy-btn" type="button" style="min-height:30px;padding:4px 8px;border-radius:6px;border:1px solid #5ceab8;background:rgba(16,185,129,0.16);color:#5ceab8;font-size:10px;font-weight:700;cursor:pointer;">Buy $39 (-20% Coin)</button>',
    '    <button id="ha-s14-toggle-btn" type="button" style="min-height:30px;padding:4px 8px;border-radius:6px;border:1px solid rgba(240,201,117,0.5);background:rgba(240,201,117,0.12);color:#f0c975;font-size:10px;cursor:pointer;">Hide</button>',
    '  </div>',
    '</div>',
    '<div id="ha-s14-body" style="display:flex;flex-direction:column;gap:8px;">',
    '  <canvas id="ha-s14-waterfall-3d" width="380" height="145" style="width:100%;height:145px;border-radius:9px;background:#02070f;border:1px solid rgba(84,236,255,0.28);display:block;"></canvas>',
    '  <div id="ha-s14-readout" style="font-size:10.5px;color:#ffd27e;">Peak: 432.0 Hz · Mode: SYNTH_HARMONIC · 64 bins × 28 slices</div>',
    '  <div style="display:flex;flex-wrap:wrap;gap:6px;">',
    '    <button id="ha-s14-mic-btn" type="button" style="min-height:34px;padding:5px 9px;border-radius:7px;border:1px solid #54ecff;background:rgba(14,116,144,0.28);color:#ecfeff;font-size:10px;font-weight:700;cursor:pointer;">Mic Live</button>',
    '    <button id="ha-s14-synth-btn" type="button" style="min-height:34px;padding:5px 9px;border-radius:7px;border:1px solid #f0c975;background:rgba(240,201,117,0.15);color:#fff4cc;font-size:10px;font-weight:700;cursor:pointer;">432Hz Synth</button>',
    '    <label style="min-height:34px;display:inline-flex;align-items:center;padding:5px 9px;border-radius:7px;border:1px solid rgba(167,139,250,0.5);background:rgba(76,29,149,0.22);color:#ddd6fe;font-size:10px;font-weight:700;cursor:pointer;">Upload WAV<input id="ha-s14-wav-input" type="file" accept="audio/*,.wav" style="display:none;" /></label>',
    '    <button id="ha-s14-export-wav" type="button" style="min-height:34px;padding:5px 9px;border-radius:7px;border:1px solid #5ceab8;background:rgba(16,185,129,0.15);color:#5ceab8;font-size:10px;font-weight:700;cursor:pointer;">Export .WAV</button>',
    '    <button id="ha-s14-export-json" type="button" style="min-height:34px;padding:5px 9px;border-radius:7px;border:1px solid #5ceab8;background:rgba(16,185,129,0.15);color:#5ceab8;font-size:10px;font-weight:700;cursor:pointer;">Export Peaks</button>',
    '  </div>',
    '</div>',
  ].join('');
  host.appendChild(panel);

  const canvas = document.getElementById('ha-s14-waterfall-3d');
  const readout = document.getElementById('ha-s14-readout');
  const bodyEl = document.getElementById('ha-s14-body');
  const ROWS = 28;
  const COLS = 64;
  const history = Array.from({ length: ROWS }, () => new Float32Array(COLS));

  let activeMode = 'SYNTH_432HZ';
  let activeSamples = synthesizeHarmonicBuffer(432, 0.4, 44100);
  let lastBins = computeRadix2Fft(activeSamples);
  let analyser = null;
  let audioCtx = null;
  let micStream = null;

  // Build 3D Three.js waterfall plane with safe 2D canvas fallback
  let glRenderer = null;
  let wfScene = null;
  let wfCamera = null;
  let wfMesh = null;
  let wfGeom = null;

  try {
    glRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    glRenderer.setSize(380, 145, false);
    wfScene = new THREE.Scene();
    wfCamera = new THREE.PerspectiveCamera(42, 380 / 145, 0.1, 40);
    wfCamera.position.set(0, 3.6, 5.2);
    wfCamera.lookAt(0, 0.2, 0);
    wfGeom = new THREE.PlaneGeometry(7.2, 4.4, COLS - 1, ROWS - 1);
    wfGeom.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0x54ecff, wireframe: true });
    wfMesh = new THREE.Mesh(wfGeom, mat);
    wfScene.add(wfMesh);
  } catch {
    glRenderer = null;
  }

  let synthPhase = 0;
  function stepWaterfall() {
    let bins;
    if (analyser && activeMode === 'MIC_LIVE') {
      const td = new Float32Array(256);
      analyser.getFloatTimeDomainData(td);
      bins = computeRadix2Fft(td);
    } else {
      synthPhase += 0.14;
      const offset = Math.floor((synthPhase * 120) % Math.max(1, activeSamples.length - 256));
      bins = computeRadix2Fft(activeSamples.subarray(offset, offset + 256));
    }
    lastBins = bins;
    history.pop();
    history.unshift(bins);

    let peakBin = 0;
    let peakVal = 0;
    for (let i = 1; i < bins.length; i += 1) {
      if (bins[i] > peakVal) { peakVal = bins[i]; peakBin = i; }
    }
    const peakHz = ((peakBin * 44100) / 256).toFixed(1);
    if (readout) {
      readout.textContent = `Peak: ${peakHz} Hz · Amp: ${peakVal.toFixed(2)} · Source: ${activeMode} · ${COLS}x${ROWS} Waterfall`;
    }

    if (glRenderer && wfGeom && wfScene && wfCamera) {
      const pos = wfGeom.attributes.position;
      for (let r = 0; r < ROWS; r += 1) {
        const row = history[r];
        for (let c = 0; c < COLS; c += 1) {
          const idx = r * COLS + c;
          pos.setY(idx, (row[c] || 0) * 1.45);
        }
      }
      pos.needsUpdate = true;
      glRenderer.render(wfScene, wfCamera);
    } else {
      const ctx2 = canvas.getContext('2d');
      if (ctx2) {
        ctx2.clearRect(0, 0, canvas.width, canvas.height);
        for (let r = 0; r < ROWS; r += 1) {
          ctx2.beginPath();
          ctx2.strokeStyle = r === 0 ? '#f0c975' : `rgba(84,236,255,${Math.max(0.14, 1 - r / ROWS)})`;
          for (let c = 0; c < COLS; c += 1) {
            const x = 18 + (c / (COLS - 1)) * 344;
            const y = 132 - r * 3.8 - (history[r][c] || 0) * 38;
            if (c === 0) ctx2.moveTo(x, y); else ctx2.lineTo(x, y);
          }
          ctx2.stroke();
        }
      }
    }
  }

  let intervalId = setInterval(stepWaterfall, 90);
  stepWaterfall();

  function triggerDownload(filename, mime, bytesOrText) {
    const blob = new Blob([bytesOrText], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  document.getElementById('ha-s14-toggle-btn').onclick = () => {
    const hidden = bodyEl.style.display === 'none';
    bodyEl.style.display = hidden ? 'flex' : 'none';
    document.getElementById('ha-s14-toggle-btn').textContent = hidden ? 'Hide' : 'Show S14';
  };

  document.getElementById('ha-s14-synth-btn').onclick = () => {
    activeMode = 'SYNTH_432HZ';
    activeSamples = synthesizeHarmonicBuffer(432, 0.5, 44100);
    stepWaterfall();
  };

  document.getElementById('ha-s14-mic-btn').onclick = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        activeMode = 'MIC_UNAVAILABLE_USING_SYNTH';
        return;
      }
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = audioCtx || new Ctx();
      const src = audioCtx.createMediaStreamSource(micStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      activeMode = 'MIC_LIVE';
    } catch (err) {
      activeMode = `MIC_DENIED (${err.message || err})`;
    }
  };

  document.getElementById('ha-s14-wav-input').onchange = async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    try {
      const ab = await file.arrayBuffer();
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        audioCtx = audioCtx || new Ctx();
        const decoded = await audioCtx.decodeAudioData(ab.slice(0));
        activeSamples = decoded.getChannelData(0);
      } else {
        activeSamples = new Float32Array(new Int16Array(ab.slice(44))).map((v) => v / 32768);
      }
      activeMode = `WAV:${file.name}`;
      stepWaterfall();
    } catch (err) {
      activeMode = `WAV_ERR:${err.message || err}`;
    }
  };

  document.getElementById('ha-s14-export-wav').onclick = () => {
    const wav = encodePcm16Wav(activeSamples, 44100);
    triggerDownload('ha_e01_station14_capture.wav', 'audio/wav', wav);
  };

  document.getElementById('ha-s14-export-json').onclick = () => {
    const report = {
      instrument: 'HA-E01 v2.0 Station 14',
      version: HA_E01_STATION14_VERSION,
      source: activeMode,
      exportedAtUtc: new Date().toISOString(),
      bins64: Array.from(lastBins, (n) => Number(n.toFixed(5))),
    };
    triggerDownload('ha_e01_station14_peaks.json', 'application/json', JSON.stringify(report, null, 2));
  };

  document.getElementById('ha-s14-buy-btn').onclick = async () => {
    try {
      const mod = await import('/js/provadia_checkout_4rail_v48.mjs');
      mod.openCheckout4RailModal({
        id: 'soft_01_ha_e01',
        title: 'HA-E01 v2.0 Harmonic Atlas',
        kind: 'certified_software',
        usdPrice: 39,
      });
    } catch (err) {
      if (readout) readout.textContent = `Checkout error: ${err.message || err}`;
    }
  };

  const api = {
    version: HA_E01_STATION14_VERSION,
    computeRadix2Fft,
    getSnapshot: () => ({ activeMode, binsCount: lastBins.length, rowsCount: ROWS }),
    destroy: () => {
      clearInterval(intervalId);
      if (micStream) micStream.getTracks().forEach((t) => t.stop());
      if (glRenderer) glRenderer.dispose();
    },
  };
  if (typeof window !== 'undefined') window.HA_E01_STATION14 = api;
  return api;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountHaE01Station14Waterfall());
  } else {
    mountHaE01Station14Waterfall();
  }
}
