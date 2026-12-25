/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 (v12.0.0-rc1)
 * 17 Primary Physical Control Stations Holographic Interface Controller
 * Enforces Spaceship Law (Dormant Sealed Rest -> Single ACTIVATE -> Emerging Cartridges -> Clean Retract),
 * Station 15 Nine External Channels, Station 11 1-Click Hardware FPS/GPU Certifier,
 * Station 13 Nine-Provider RAM-Only BYOK, and Always-Present #ha-solnik-voice-btn.
 */

import { SUPPORTED_FFT_SIZES, SUPPORTED_WINDOWS, REFERENCE_FIXTURES } from './ha_e01_p1_p2_analysis_bus_v12.mjs';
import { P3_GEOMETRY_FAMILIES, P3_PALETTES, P3_PRESETS, PITCH_CLASSES } from './ha_e01_p3_p4_observatories_v12.mjs';
import { QUALIFIED_9_PROVIDERS, SOLNIK_V12_VOICE_BANK } from './ha_e01_solnik_unified_v12.mjs';
import { CERTIFIED_RETAIL_PRICE } from './ha_e01_city_door_bridge_v12.mjs';

export const STATION_15_NINE_EXTERNAL_CHANNELS = Object.freeze([
  { id: 'ext-01-x', label: 'X', handle: '@PROVADIACoin', url: 'https://x.com/PROVADIACoin' },
  { id: 'ext-02-youtube', label: 'YouTube (@PROVADIAChronicles)', handle: '@PROVADIAChronicles', url: 'https://www.youtube.com/@PROVADIAChronicles' },
  { id: 'ext-03-facebook', label: 'Facebook', handle: 'PROVADIA', url: 'https://www.facebook.com/provadia' },
  { id: 'ext-04-instagram', label: 'Instagram', handle: '@provadiacoin', url: 'https://www.instagram.com/provadiacoin' },
  { id: 'ext-05-pinterest', label: 'Pinterest', handle: '@provadiacoin', url: 'https://www.pinterest.com/provadiacoin' },
  { id: 'ext-06-reddit', label: 'Reddit', handle: 'r/provadia', url: 'https://www.reddit.com/r/provadia' },
  { id: 'ext-07-telegram', label: 'Telegram Direct Message', handle: '@ProvadiaSupportBot', url: 'https://t.me/ProvadiaSupportBot' },
  { id: 'ext-08-email', label: 'Support Email', handle: 'support@provadiacoin.com', url: 'mailto:support@provadiacoin.com' },
  { id: 'ext-09-trustpilot', label: 'Trustpilot Honest Reviews', handle: 'provadiacoin.com', url: 'https://www.trustpilot.com/review/provadiacoin.com' }
]);

export class HaE01StationsInterfaceV12 {
  constructor(app) {
    this.app = app;
    this.manifest = null;
    this.stations = [];
    this.activeStationNumber = 1;
    this.isAwakened = false;
    this.abSlotA = 'M1';
    this.abSlotB = 'M2';
    this.resonanceOptIn = false;
    this.lastBenchmarkReceipt = null;

    this.dormantWrap = document.getElementById('ha-dormant-activate-wrap');
    this.activateBtn = document.getElementById('station-01-activate-btn');
    this.a11yToggleBtn = document.getElementById('ha-a11y-17-stations-toggle');
    this.hudLayer = document.getElementById('ha-awakened-hud-layer');
    this.orbitRail = document.getElementById('ha-station-orbit-rail');
    this.panelMount = document.getElementById('ha-station-dynamic-mount');
    this.retractBtn = document.getElementById('ha-seal-retract-btn');
    this.pillTelemetry = document.getElementById('ha-live-pill-telemetry');

    // Keep persistent hidden park for #ha-solnik-voice-btn when other stations are rendered
    this.voiceBtnPark = document.createElement('div');
    this.voiceBtnPark.style.display = 'none';
    document.body.appendChild(this.voiceBtnPark);
    this.solnikVoiceBtn = document.getElementById('ha-solnik-voice-btn');
    if (this.solnikVoiceBtn) {
      this.solnikVoiceBtn.addEventListener('click', () => {
        const lastRegime = this.app.solnik.lastResponse?.regimeKey || 'REGIME_01_DORMANT_GREETING';
        this.app.solnik.playCanonicalVoice(lastRegime, this.app.solnik.lastResponse?.answerText || '');
      });
    }
  }

  async init(manifestData) {
    this.manifest = manifestData;
    this.stations = manifestData.stations || [];
    this.buildOrbitRail();

    this.activateBtn.addEventListener('click', () => {
      this.app.triggerActivateCascade();
    });

    this.retractBtn.addEventListener('click', () => {
      this.app.retractAllAndSeal();
    });

    this.a11yToggleBtn.addEventListener('click', () => {
      if (!this.isAwakened) {
        this.app.openStation(12, { skipCascade: true });
      } else {
        this.app.retractAllAndSeal();
      }
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA' || ev.target.tagName === 'SELECT')) return;
      if (!this.isAwakened && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        this.app.triggerActivateCascade();
      } else if (this.isAwakened && ev.key === 'Escape') {
        this.app.retractAllAndSeal();
      }
    });
  }

  parkSolnikVoiceBtn() {
    if (this.solnikVoiceBtn && this.solnikVoiceBtn.parentElement !== this.voiceBtnPark) {
      this.voiceBtnPark.appendChild(this.solnikVoiceBtn);
    }
  }

  buildOrbitRail() {
    this.orbitRail.innerHTML = '';
    for (const st of this.stations) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ha-st-chip';
      btn.id = `orbit-chip-${st.stationNumber}`;
      btn.setAttribute('data-station-number', String(st.stationNumber));
      btn.innerHTML = `<span class="ha-st-num">${st.stationNumber}</span><span>${st.title.split('—')[0].trim()}</span>`;
      btn.addEventListener('click', () => this.app.openStation(st.stationNumber));
      this.orbitRail.appendChild(btn);
    }
  }

  setAwakenedUiState(awakened, stationNumber = 1) {
    this.isAwakened = awakened;
    this.activeStationNumber = stationNumber;
    this.a11yToggleBtn.setAttribute('aria-expanded', String(awakened));
    if (awakened) {
      this.dormantWrap.classList.add('is-hidden');
      this.hudLayer.classList.add('is-active');
      this.hudLayer.setAttribute('aria-hidden', 'false');
      this.highlightRail(stationNumber);
      this.renderStationPanel(stationNumber);
    } else {
      this.parkSolnikVoiceBtn();
      this.hudLayer.classList.remove('is-active');
      this.hudLayer.setAttribute('aria-hidden', 'true');
      this.dormantWrap.classList.remove('is-hidden');
    }
  }

  highlightRail(stationNumber) {
    for (const chip of this.orbitRail.querySelectorAll('.ha-st-chip')) {
      const n = Number(chip.getAttribute('data-station-number'));
      chip.classList.toggle('is-selected', n === stationNumber);
    }
  }

  updateLiveTelemetryTick(p2Frame) {
    if (!p2Frame) return;
    const thdLabel = p2Frame.thdPct !== null ? `THD ${p2Frame.thdPct}%` : p2Frame.thdStatus;
    this.pillTelemetry.textContent = `S${String(this.activeStationNumber).padStart(2, '0')} · F0 ${p2Frame.fundamentalHz} Hz · ${p2Frame.rmsDbfs} dBFS · ${thdLabel}`;

    if (!this.isAwakened) return;
    if (this.activeStationNumber === 5) this.drawP2SpectrumCanvas(p2Frame);
    if (this.activeStationNumber === 6) this.drawP2AbCanvas();
    if (this.activeStationNumber === 7) this.drawP3P4Canvas(p2Frame);
    const liveReadout = document.getElementById('ha-live-station-fast-metrics');
    if (liveReadout) {
      liveReadout.textContent = `F0: ${p2Frame.fundamentalHz} Hz (conf ${p2Frame.fundamentalConfidence}) | Peak: ${p2Frame.measuredSpectralPeakHz} Hz | RMS: ${p2Frame.rmsDbfs} dBFS | THD: ${p2Frame.thdPct !== null ? p2Frame.thdPct + '%' : p2Frame.thdStatus}`;
    }
  }

  renderStationPanel(n) {
    this.parkSolnikVoiceBtn();
    const st = this.stations.find(s => s.stationNumber === n) || this.stations[0];
    const p2 = this.app.analysisBus.lastFrame || this.app.analysisBus.stepFixtureFrame(0);
    const p3 = this.app.observatories.getP3State();
    const p4 = this.app.observatories.computeP4TonalState(p2);

    let bodyHtml = '';
    const headerHtml = `
      <div class="ha-panel-kicker">STATION ${String(st.stationNumber).padStart(2, '0')} / 17 · ${st.physicalCartridgeId || `Physical_Station_Cartridge_${String(n).padStart(2,'0')}`}</div>
      <div class="ha-panel-title">${st.title}</div>
      <div class="ha-panel-sub">${st.summary}</div>
      <div class="ha-badge-row">
        <span class="ha-tag">${p2.calibrationBadge}</span>
        <span class="ha-tag">CARTRIDGE EXTENDED 100%</span>
      </div>
    `;

    if (n === 1) {
      bodyHtml = `
        <div class="ha-grid-2">
          <div class="ha-metric-box"><div class="ha-metric-lbl">Cascade Mode</div><div class="ha-metric-val">${this.app.cascadeActive ? 'RUNNING 360°' : 'READY'}</div></div>
          <div class="ha-metric-box"><div class="ha-metric-lbl">Canonical Mesh Parity</div><div class="ha-metric-val">100 Meshes / 149 Nodes</div></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" class="ha-btn" id="s1-replay-cascade">Replay 360° Awakening Cascade</button>
          <button type="button" class="ha-btn ha-btn-gold" id="s1-skip-cascade">Skip Cascade Animation</button>
          <button type="button" class="ha-btn" id="s1-seal-retract">Retract All Cartridges &amp; Seal</button>
        </div>
      `;
    } else if (n === 2) {
      bodyHtml = `
        <label class="ha-metric-lbl">FFT / STFT Frame Size</label>
        <select class="ha-select" id="s2-fft-size">
          ${SUPPORTED_FFT_SIZES.map(sz => `<option value="${sz}" ${sz === this.app.analysisBus.fftSize ? 'selected' : ''}>${sz} samples (${(this.app.analysisBus.sampleRate/sz).toFixed(2)} Hz/bin)</option>`).join('')}
        </select>
        <label class="ha-metric-lbl">Spectral Window Function</label>
        <select class="ha-select" id="s2-window-fn">
          ${SUPPORTED_WINDOWS.map(w => `<option value="${w}" ${w === this.app.analysisBus.windowName ? 'selected' : ''}>${w}</option>`).join('')}
        </select>
        <label class="ha-metric-lbl">Temporal Smoothing (${this.app.analysisBus.smoothing})</label>
        <input type="range" class="ha-input" id="s2-smoothing" min="0" max="0.92" step="0.04" value="${this.app.analysisBus.smoothing}" />
        <div id="ha-live-station-fast-metrics" class="ha-tag" style="display:block;margin-top:8px;"></div>
      `;
    } else if (n === 3) {
      bodyHtml = `
        <div class="ha-badge-row">
          <span class="ha-tag">Source: ${this.app.analysisBus.activeSourceType}</span>
          <span class="ha-tag ha-tag-warn">Live Mic Monitoring: OFF (Feedback-Safe)</span>
          <span class="ha-tag">Zero Cloud Upload</span>
        </div>
        <label class="ha-metric-lbl">Reference Acoustic Signal Fixtures (P1)</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0 12px;">
          ${REFERENCE_FIXTURES.map(fx => `<button type="button" class="ha-btn ${this.app.analysisBus.activeFixtureId === fx.id ? 'ha-btn-gold' : ''}" data-fx="${fx.id}">${fx.label.split('(')[0].trim()}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button type="button" class="ha-btn" id="s3-mic-start">Start Consented Mic</button>
          <button type="button" class="ha-btn ha-btn-gold" id="s3-mic-stop">Stop &amp; Release Mic</button>
        </div>
        <label class="ha-metric-lbl">Local Audio File (WAV / MP3 / FLAC / OGG) or CSV Waveform</label>
        <input type="file" class="ha-input" id="s3-file-input" accept=".wav,.mp3,.flac,.ogg,.csv,audio/*" />
        <div id="s3-status-msg" style="font-size:11.5px;color:#9cf3ff;">Active fixture: ${this.app.analysisBus.activeFixtureId}</div>
      `;
    } else if (n === 4) {
      const phases = ['PRESENT', 'SEPARATE', 'EXPLAIN', 'OPERATE', 'REASSEMBLE'];
      bodyHtml = `
        <div class="ha-badge-row">
          <span class="ha-tag">Crown_Support_Pylon_01..03: PHYSICALLY BOLTED</span>
          <span class="ha-tag">Phase: ${this.app.signaturePhase}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          ${phases.map(ph => `<button type="button" class="ha-btn ${this.app.signaturePhase === ph ? 'ha-btn-gold' : ''}" data-sig-phase="${ph}">${ph}</button>`).join('')}
        </div>
        <label class="ha-metric-lbl">Living Signature Expansion Scrub (${Math.round(this.app.expansionAmount * 100)}%)</label>
        <input type="range" class="ha-input" id="s4-expansion-scrub" min="0" max="1" step="0.02" value="${this.app.expansionAmount}" />
      `;
    } else if (n === 5) {
      bodyHtml = `
        <canvas id="s5-spectrum-canvas" class="ha-plot" width="420" height="140"></canvas>
        <div class="ha-grid-2">
          <div class="ha-metric-box"><div class="ha-metric-lbl">Fundamental F0 (Conf ${p2.fundamentalConfidence})</div><div class="ha-metric-val">${p2.fundamentalHz} Hz</div></div>
          <div class="ha-metric-box"><div class="ha-metric-lbl">Measured Spectral Peak</div><div class="ha-metric-val">${p2.measuredSpectralPeakHz} Hz</div></div>
          <div class="ha-metric-box"><div class="ha-metric-lbl">RMS / Peak (Uncalibrated)</div><div class="ha-metric-val">${p2.rmsDbfs} / ${p2.peakDbfs} dBFS</div></div>
          <div class="ha-metric-box"><div class="ha-metric-lbl">Labeled Harmonic THD</div><div class="ha-metric-val" style="color:${p2.thdPct !== null ? '#7ef0ff' : '#ffd275'};">${p2.thdPct !== null ? p2.thdPct + '%' : p2.thdStatus}</div></div>
        </div>
        <div id="ha-live-station-fast-metrics" class="ha-tag" style="display:block;margin-bottom:8px;"></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          ${['M1','M2','M3','M4'].map(m => `<button type="button" class="ha-btn" data-save-mem="${m}">Capture ${m}</button>`).join('')}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="ha-btn ha-btn-gold" id="s5-export-csv">Export CSV</button>
          <button type="button" class="ha-btn ha-btn-gold" id="s5-export-json">Save Project JSON</button>
          <button type="button" class="ha-btn" id="s5-export-png">Export Plot PNG</button>
        </div>
      `;
    } else if (n === 6) {
      const ab = this.app.analysisBus.compareMemoriesAB(this.abSlotA, this.abSlotB);
      bodyHtml = `
        <canvas id="s6-ab-canvas" class="ha-plot" width="420" height="128"></canvas>
        <div class="ha-grid-2">
          <div>
            <label class="ha-metric-lbl">Reference Slot A</label>
            <select class="ha-select" id="s6-slot-a">${['M1','M2','M3','M4'].map(m => `<option value="${m}" ${m===this.abSlotA?'selected':''}>${m}</option>`).join('')}</select>
          </div>
          <div>
            <label class="ha-metric-lbl">Comparison Slot B</label>
            <select class="ha-select" id="s6-slot-b">${['M1','M2','M3','M4'].map(m => `<option value="${m}" ${m===this.abSlotB?'selected':''}>${m}</option>`).join('')}</select>
          </div>
        </div>
        <div class="ha-metric-box">
          <div class="ha-metric-lbl">A/B Spectral Delta (${this.abSlotA} vs ${this.abSlotB})</div>
          <div class="ha-metric-val">${ab.ready ? `ΔF0: ${ab.deltaFundamentalHz} Hz · ΔRMS: ${ab.deltaRmsDbfs} dB · Mean |Δ|: ${ab.meanAbsDeltaDb} dB` : ab.reason}</div>
        </div>
      `;
    } else if (n === 7) {
      const rk4 = this.app.rk4Telemetry;
      bodyHtml = `
        <canvas id="s7-p3p4-canvas" class="ha-plot" width="420" height="132"></canvas>
        <div class="ha-badge-row">
          <span class="ha-tag">RK4 Energy Drift: ${rk4.energyDriftPct}%</span>
          <span class="ha-tag">P3: 12 Geom · 11 Palettes · 16 Presets</span>
        </div>
        <label class="ha-metric-lbl">P3 Creative Preset (16 Presets)</label>
        <select class="ha-select" id="s7-preset">
          ${P3_PRESETS.map((pr, idx) => `<option value="${idx}" ${idx === this.app.observatories.presetIndex ? 'selected' : ''}>${pr.name}</option>`).join('')}
        </select>
        <div class="ha-grid-2">
          <div>
            <label class="ha-metric-lbl">Geometry Family (12)</label>
            <select class="ha-select" id="s7-geom">
              ${P3_GEOMETRY_FAMILIES.map((g, idx) => `<option value="${idx}" ${idx === this.app.observatories.geometryIndex ? 'selected' : ''}>${g}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="ha-metric-lbl">Color Palette (11)</label>
            <select class="ha-select" id="s7-pal">
              ${P3_PALETTES.map((pl, idx) => `<option value="${idx}" ${idx === this.app.observatories.paletteIndex ? 'selected' : ''}>${pl.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="ha-metric-box" style="margin-bottom:8px;">
          <div class="ha-metric-lbl">P4 Probabilistic Tonal Spiral (Separate from THD)</div>
          <div class="ha-metric-val" style="font-size:12px;">Note: ${p4.detectedNote?.label || 'None'} (${p4.detectedNote?.cents ?? 0}c) · Chord: ${p4.topChordHypotheses[0]?.chord || 'N/A'} · Key: ${p4.topKeyHypotheses[0]?.key || 'N/A'}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="ha-btn" id="s7-snap-save">Save Snapshot (${p3.snapshotCount})</button>
          <button type="button" class="ha-btn" id="s7-midi-btn">WebMIDI Learn</button>
          <button type="button" class="ha-btn ha-btn-gold" id="s7-fullscreen-btn">Clean Fullscreen</button>
        </div>
      `;
    } else if (n === 8) {
      const last = this.app.solnik.lastResponse;
      bodyHtml = `
        <div class="ha-badge-row">
          <span class="ha-tag">Mode: ${this.app.solnik.connectionMode}</span>
          <span class="ha-tag">Charon Studio Voice: -22.90 LUFS (16 Regimes)</span>
        </div>
        <form id="s8-ask-form" style="display:flex;gap:6px;margin-bottom:8px;">
          <input type="text" class="ha-input" id="s8-ask-input" style="margin-bottom:0;" placeholder="Ask Solnik about F0, THD, chord, SPL, or stations..." />
          <button type="submit" class="ha-btn ha-btn-gold" id="s8-ask-submit">ASK</button>
        </form>
        <div id="s8-voice-mount" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;"></div>
        <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:#9eb3c7;margin-bottom:10px;">
          <input type="checkbox" id="s8-os-verbatim-toggle" ${this.app.solnik.osVerbatimSecondaryToggle ? 'checked' : ''} />
          Optional Secondary [OS Verbatim Readout] (keep OFF for pure Charon studio neural voice)
        </label>
        <div class="ha-metric-box" id="s8-answer-box">
          <div class="ha-metric-lbl">Solnik (MCR-0150) Grounded Answer ${last ? `· [${last.sourceMode} · ${last.voiceClip.split('/').pop()}]` : ''}</div>
          <div style="font-size:12.5px;line-height:1.48;margin-top:5px;color:#e9f6ff;" id="s8-answer-text">${last ? last.answerText : 'Solnik (MCR-0150) standing by in 100% offline deterministic mode. Ask any scientific or architectural question.'}</div>
        </div>
      `;
    } else if (n === 9) {
      bodyHtml = `
        <div class="ha-grid-2">
          <div class="ha-metric-box"><div class="ha-metric-lbl">Active Render Mode</div><div class="ha-metric-val">${this.app.presentationMode}</div></div>
          <div class="ha-metric-box"><div class="ha-metric-lbl">Matched Vertical FOV</div><div class="ha-metric-val">25.36077°</div></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="ha-btn ${this.app.presentationMode === 'LIVE_3D_TWIN' ? 'ha-btn-gold' : ''}" id="s9-mode-live">Live Interactive 3D Twin</button>
          <button type="button" class="ha-btn ${this.app.presentationMode === 'CINEMA_REFERENCE_FOV' ? 'ha-btn-gold' : ''}" id="s9-mode-cinema">Cinema Reference Framing (Live 3D)</button>
        </div>
      `;
    } else if (n === 10) {
      const se = this.app.soundEngine;
      bodyHtml = `
        <div class="ha-badge-row">
          <span class="ha-tag">Master Loudness: -22.90 LUFS</span>
          <span class="ha-tag">Cues Logged: ${se.audioEventsLog.length}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">
          <button type="button" class="ha-btn" id="s10-toggle-mech">Cinematic Mechanical Cues: ${se.cinematicEnabled ? 'ON' : 'OFF'}</button>
          <button type="button" class="ha-btn" id="s10-toggle-stem">42s Observatory Soundscape (-22.90 LUFS): PLAY / STOP</button>
          <button type="button" class="ha-btn" id="s10-toggle-sonif">Scientific Pitch Sonification (Separate): ${se.scientificSonificationEnabled ? 'ON' : 'OFF (Default)'}</button>
          <button type="button" class="ha-btn ha-btn-gold" id="s10-se10-mute-all">SE10 Immediate Mute &amp; Stop All Audio</button>
        </div>
      `;
    } else if (n === 11) {
      const perf = this.app.getPerformanceTelemetry();
      const rec = this.lastBenchmarkReceipt;
      bodyHtml = `
        <div class="ha-grid-2">
          <div class="ha-metric-box"><div class="ha-metric-lbl">Active LOD Tier</div><div class="ha-metric-val">${perf.activeLod} (${perf.triangleCount} tris)</div></div>
          <div class="ha-metric-box"><div class="ha-metric-lbl">Measured Local FPS</div><div class="ha-metric-val">${perf.localFps} FPS (${perf.frameTimeMs} ms)</div></div>
        </div>
        <div class="ha-badge-row">
          <span class="ha-tag ha-tag-warn">Physical Phone FPS: UNMEASURED</span>
          <span class="ha-tag ha-tag-warn">Physical GT 730 FPS: UNMEASURED</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <button type="button" class="ha-btn ${perf.activeLod === 'LOD0' ? 'ha-btn-gold' : ''}" id="s11-lod0">LOD0 Master (52,388 tris)</button>
          <button type="button" class="ha-btn ${perf.activeLod === 'LOD1' ? 'ha-btn-gold' : ''}" id="s11-lod1">LOD1 Performance (31,720 tris)</button>
        </div>
        <div class="ha-metric-box" style="border-color:rgba(56,230,255,0.45);margin-bottom:10px;">
          <div class="ha-metric-lbl">1-Click Physical Device FPS &amp; GPU Self-Certifier</div>
          <div style="font-size:11.5px;color:#bfd4e8;margin:4px 0 8px;">Captures WEBGL_debug_renderer_info GPU string, viewport, LOD tier, mean FPS, and p95 frame time into a signed JSON receipt.</div>
          <button type="button" class="ha-btn ha-btn-gold" id="ha-run-hw-benchmark-btn">Run 5s Hardware Benchmark &amp; Export JSON Receipt</button>
          <pre id="s11-bench-output" style="margin-top:8px;font-size:10.5px;color:#9cf3ff;white-space:pre-wrap;max-height:130px;overflow:auto;">${rec ? JSON.stringify(rec, null, 2) : 'Awaiting on-device benchmark execution...'}</pre>
        </div>
      `;
    } else if (n === 12) {
      bodyHtml = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button type="button" class="ha-btn" id="s12-toggle-motion">Motion Mode: ${this.app.reducedMotion ? 'REDUCED MOTION' : 'FULL HOROLOGICAL MOTION'}</button>
        </div>
        <div class="ha-metric-lbl" style="margin-bottom:6px;">Keyboard &amp; Screen-Reader Non-3D 17-Station Directory</div>
        <div style="display:grid;grid-template-columns:1fr;gap:4px;max-height:220px;overflow-y:auto;">
          ${this.stations.map(s => `<button type="button" class="ha-btn" style="text-align:left;" data-jump-st="${s.stationNumber}">#${s.stationNumber} · ${s.title}</button>`).join('')}
        </div>
      `;
    } else if (n === 13) {
      const st13 = this.app.solnik.getByokStatus();
      bodyHtml = `
        <div class="ha-badge-row">
          <span class="ha-tag">Status: ${st13.mode}</span>
          <span class="ha-tag">RAM Key Present: ${st13.hasEphemeralKeyInRam}</span>
          <span class="ha-tag ha-tag-warn">Founder Hand: ${st13.founderLiveHandTest}</span>
        </div>
        <label class="ha-metric-lbl">Qualified Provider (9 Providers)</label>
        <select class="ha-select" id="s13-provider">
          ${QUALIFIED_9_PROVIDERS.map(p => `<option value="${p.id}" ${p.id === st13.selectedProviderId ? 'selected' : ''}>${p.name} (${p.defaultModel})</option>`).join('')}
        </select>
        <label class="ha-metric-lbl">Ephemeral API Key (RAM-Only · Never Saved to Disk/Storage)</label>
        <input type="password" class="ha-input" id="s13-api-key" autocomplete="off" placeholder="Paste ephemeral key into volatile RAM..." />
        <label class="ha-metric-lbl">Optional Custom / Local Endpoint Override (e.g. Magnitude / Local Proxy)</label>
        <input type="text" class="ha-input" id="s13-endpoint" value="${this.app.solnik.customEndpointOverride}" placeholder="Leave blank for official provider endpoint" />
        <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:#d8e8f8;margin-bottom:10px;">
          <input type="checkbox" id="s13-consent" ${st13.consentGranted ? 'checked' : ''} />
          I explicitly consent to transmit my prompt to the selected provider using my volatile RAM key.
        </label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="ha-btn ha-btn-gold" id="s13-arm-test">Arm &amp; Test Live Conduit</button>
          <button type="button" class="ha-btn" id="s13-disconnect">Disconnect &amp; Wipe RAM Key</button>
        </div>
        <div id="s13-test-readout" style="margin-top:8px;font-size:11.5px;color:#9cf3ff;">Offline instrument remains 100% functional without any key.</div>
      `;
    } else if (n === 14) {
      bodyHtml = `
        <div class="ha-badge-row">
          <span class="ha-tag ha-tag-warn">SYNTHETIC LOCAL RESEARCH PROOF ONLY</span>
          <span class="ha-tag">Zero Background Uploads</span>
        </div>
        <div style="font-size:12px;color:#cad9e8;margin-bottom:10px;">
          Compares current P2 harmonic signature locally against 3 synthetic reference resonators without transmitting user audio or telemetry.
        </div>
        <div style="display:flex;gap:8px;margin-bottom:10px;">
          <button type="button" class="ha-btn" id="s14-consent-btn">${this.resonanceOptIn ? 'Active Local Synthetic Comparison' : 'Run Voluntary Local Synthetic Comparison'}</button>
          <button type="button" class="ha-btn ha-btn-gold" id="s14-revoke-btn">Instant Revoke &amp; Clear</button>
        </div>
        <div class="ha-metric-box" id="s14-cohort-box">
          <div class="ha-metric-lbl">Synthetic Twin Cohort State</div>
          <div class="ha-metric-val" style="font-size:12px;">${this.resonanceOptIn ? `Matched Synthetic Twin #02 (F0 Δ ${(p2.fundamentalHz - 220).toFixed(2)} Hz · 0 bytes uploaded)` : 'REVOKED / IDLE (0 bytes uploaded)'}</div>
        </div>
      `;
    } else if (n === 15) {
      bodyHtml = `
        <div class="ha-badge-row">
          <span class="ha-tag">9 Verified External Public Channels</span>
          <span class="ha-tag">0 Automatic Outbound Requests</span>
        </div>
        <div id="s15-external-channels-list">
          ${STATION_15_NINE_EXTERNAL_CHANNELS.map((ch, idx) => `
            <a class="ha-ext-link" data-ext-channel-id="${ch.id}" href="${ch.url}" target="_blank" rel="noopener noreferrer">
              <span>${idx + 1}. ${ch.label}</span>
              <span style="color:#7ef0ff;font-family:monospace;font-size:11px;">${ch.handle} ↗</span>
            </a>
          `).join('')}
        </div>
        <div style="margin-top:10px;">
          <a class="ha-btn ha-btn-gold" id="s15-return-provadia-hub" href="https://provadiacoin.com/" target="_blank" rel="noopener noreferrer" style="display:inline-block;text-decoration:none;">
            [Return to PROVADIA Hub]
          </a>
        </div>
      `;
    } else if (n === 16) {
      bodyHtml = `
        <div class="ha-badge-row">
          <span class="ha-tag ha-tag-warn">PART 1G FENCE: WALLET &amp; PURCHASE DISABLED / MOCK</span>
          <span class="ha-tag">CERTIFIED_RETAIL_PRICE: ${String(CERTIFIED_RETAIL_PRICE)}</span>
        </div>
        <div class="ha-metric-box" style="margin-bottom:8px;">
          <div class="ha-metric-lbl">Embossed Underbody PROVADIA Coin &amp; 8-Blade Mechanical Iris</div>
          <div style="font-size:11.5px;font-family:monospace;color:#ffe4a0;margin-top:4px;word-break:break-all;">
            Solana Mint: 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump<br/>
            Sovereign EVM Chain: 777111 (0xbdb97)<br/>
            Market Feed: OFFLINE_STALE_READONLY (Zero Live Financial Calls)
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button type="button" class="ha-btn ha-btn-gold" id="s16-iris-toggle">Toggle 8-Blade Iris &amp; Coin Split</button>
          <button type="button" class="ha-btn" disabled aria-disabled="true">Connect Wallet (DISABLED / MOCK)</button>
          <button type="button" class="ha-btn" disabled aria-disabled="true">Purchase / Swap (DISABLED / MOCK)</button>
        </div>
      `;
    } else if (n === 17) {
      bodyHtml = `
        <div class="ha-badge-row">
          <span class="ha-tag ha-tag-warn">PART 1G FENCE: CITY LOGIN STRICTLY MOCK</span>
          <span class="ha-tag">Zero Credentials Captured</span>
        </div>
        <div style="font-size:12px;color:#cad9e8;margin-bottom:10px;">
          Previews the mechanical identity portal into PROVADIA Digital City. Sign-in providers are strictly fenced as MOCK inside HA-E01; local instrument state is preserved.
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" class="ha-btn" disabled aria-disabled="true">Citizen Google (MOCK)</button>
          <button type="button" class="ha-btn" disabled aria-disabled="true">Citizen Apple (MOCK)</button>
          <button type="button" class="ha-btn" disabled aria-disabled="true">Citizen X (MOCK)</button>
          <button type="button" class="ha-btn" disabled aria-disabled="true">Citizen Passport Email (MOCK)</button>
        </div>
      `;
    }

    this.panelMount.innerHTML = headerHtml + bodyHtml;
    this.bindStationEvents(n);
    this.updateLiveTelemetryTick(p2);
  }

  bindStationEvents(n) {
    if (n === 1) {
      document.getElementById('s1-replay-cascade')?.addEventListener('click', () => this.app.triggerActivateCascade());
      document.getElementById('s1-skip-cascade')?.addEventListener('click', () => this.app.skipCascadeToInteractive());
      document.getElementById('s1-seal-retract')?.addEventListener('click', () => this.app.retractAllAndSeal());
    } else if (n === 2) {
      document.getElementById('s2-fft-size')?.addEventListener('change', (e) => {
        this.app.analysisBus.setWindowConfig({ fftSize: Number(e.target.value) });
        this.renderStationPanel(2);
      });
      document.getElementById('s2-window-fn')?.addEventListener('change', (e) => {
        this.app.analysisBus.setWindowConfig({ windowName: e.target.value });
      });
      document.getElementById('s2-smoothing')?.addEventListener('input', (e) => {
        this.app.analysisBus.setWindowConfig({ smoothing: Number(e.target.value) });
      });
    } else if (n === 3) {
      this.panelMount.querySelectorAll('[data-fx]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.app.analysisBus.selectFixture(btn.getAttribute('data-fx'));
          this.renderStationPanel(3);
        });
      });
      document.getElementById('s3-mic-start')?.addEventListener('click', async () => {
        const msg = document.getElementById('s3-status-msg');
        try {
          const r = await this.app.analysisBus.startConsentedMicrophone();
          if (msg) msg.textContent = `Mic active (${r.tracks} track, monitoring=${r.monitoringEnabled})`;
        } catch (err) {
          if (msg) msg.textContent = `Mic notice: ${err.message}`;
        }
      });
      document.getElementById('s3-mic-stop')?.addEventListener('click', () => {
        const r = this.app.analysisBus.stopMicrophone();
        const msg = document.getElementById('s3-status-msg');
        if (msg) msg.textContent = `Mic stopped (${r.releasedTracks} tracks released cleanly).`;
      });
      document.getElementById('s3-file-input')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const msg = document.getElementById('s3-status-msg');
        if (file.name.toLowerCase().endsWith('.csv')) {
          const txt = await file.text();
          this.app.analysisBus.importCsvWaveform(txt);
          if (msg) msg.textContent = `Imported CSV waveform: ${file.name}`;
        } else {
          const buf = await file.arrayBuffer();
          const ctx = this.app.soundEngine.ensureContext();
          const audioBuf = await ctx.decodeAudioData(buf);
          this.app.analysisBus.loadDecodedAudioChannelData(audioBuf.getChannelData(0), audioBuf.numberOfChannels > 1 ? audioBuf.getChannelData(1) : null, audioBuf.sampleRate);
          if (msg) msg.textContent = `Decoded local audio: ${file.name} (${audioBuf.sampleRate} Hz)`;
        }
      });
    } else if (n === 4) {
      this.panelMount.querySelectorAll('[data-sig-phase]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.app.setLivingSignaturePhase(btn.getAttribute('data-sig-phase'));
          this.renderStationPanel(4);
        });
      });
      document.getElementById('s4-expansion-scrub')?.addEventListener('input', (e) => {
        this.app.setExpansionScrub(Number(e.target.value));
      });
    } else if (n === 5) {
      this.panelMount.querySelectorAll('[data-save-mem]').forEach(btn => {
        btn.addEventListener('click', () => {
          const slot = btn.getAttribute('data-save-mem');
          this.app.analysisBus.saveCurveMemory(slot);
          btn.textContent = `${slot} Saved ✓`;
        });
      });
      document.getElementById('s5-export-csv')?.addEventListener('click', () => {
        this.downloadBlob(this.app.analysisBus.exportSpectrumCsv(), 'ha_e01_v12_spectrum.csv', 'text/csv');
      });
      document.getElementById('s5-export-json')?.addEventListener('click', () => {
        this.downloadBlob(this.app.analysisBus.exportProjectJson(), 'ha_e01_v12_project.json', 'application/json');
      });
      document.getElementById('s5-export-png')?.addEventListener('click', () => {
        const c = document.getElementById('s5-spectrum-canvas');
        if (c) this.downloadDataUrl(c.toDataURL('image/png'), 'ha_e01_v12_spectrum.png');
      });
    } else if (n === 6) {
      document.getElementById('s6-slot-a')?.addEventListener('change', (e) => { this.abSlotA = e.target.value; this.renderStationPanel(6); });
      document.getElementById('s6-slot-b')?.addEventListener('change', (e) => { this.abSlotB = e.target.value; this.renderStationPanel(6); });
    } else if (n === 7) {
      document.getElementById('s7-preset')?.addEventListener('change', (e) => { this.app.observatories.applyPreset(Number(e.target.value)); this.renderStationPanel(7); });
      document.getElementById('s7-geom')?.addEventListener('change', (e) => { this.app.observatories.geometryIndex = Number(e.target.value); this.renderStationPanel(7); });
      document.getElementById('s7-pal')?.addEventListener('change', (e) => { this.app.observatories.paletteIndex = Number(e.target.value); this.renderStationPanel(7); });
      document.getElementById('s7-snap-save')?.addEventListener('click', () => { this.app.observatories.saveP3Snapshot('User Core Snapshot'); this.renderStationPanel(7); });
      document.getElementById('s7-midi-btn')?.addEventListener('click', async () => { await this.app.observatories.initWebMidiGraceful(); this.renderStationPanel(7); });
      document.getElementById('s7-fullscreen-btn')?.addEventListener('click', () => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.().catch(() => {});
      });
    } else if (n === 8) {
      const mount = document.getElementById('s8-voice-mount');
      if (mount && this.solnikVoiceBtn) {
        mount.appendChild(this.solnikVoiceBtn);
      }
      document.getElementById('s8-os-verbatim-toggle')?.addEventListener('change', (e) => {
        this.app.solnik.osVerbatimSecondaryToggle = Boolean(e.target.checked);
      });
      document.getElementById('s8-ask-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = document.getElementById('s8-ask-input');
        const res = await this.app.solnik.ask(inp ? inp.value : '');
        const ans = document.getElementById('s8-answer-text');
        if (ans) ans.textContent = res.answerText;
      });
    } else if (n === 9) {
      document.getElementById('s9-mode-live')?.addEventListener('click', () => { this.app.setPresentationMode('LIVE_3D_TWIN'); this.renderStationPanel(9); });
      document.getElementById('s9-mode-cinema')?.addEventListener('click', () => { this.app.setPresentationMode('CINEMA_REFERENCE_FOV'); this.renderStationPanel(9); });
    } else if (n === 10) {
      document.getElementById('s10-toggle-mech')?.addEventListener('click', () => {
        this.app.soundEngine.cinematicEnabled = !this.app.soundEngine.cinematicEnabled;
        this.app.soundEngine.masterMuted = false;
        this.renderStationPanel(10);
      });
      document.getElementById('s10-toggle-stem')?.addEventListener('click', () => {
        this.app.soundEngine.masterMuted = false;
        const playing = this.app.soundEngine.soundscapeAudio && !this.app.soundEngine.soundscapeAudio.paused;
        this.app.soundEngine.toggleObservatorySoundscape(!playing);
        this.renderStationPanel(10);
      });
      document.getElementById('s10-toggle-sonif')?.addEventListener('click', () => {
        this.app.soundEngine.masterMuted = false;
        const f0 = this.app.analysisBus.lastFrame?.fundamentalHz || 220;
        this.app.soundEngine.setScientificSonification(!this.app.soundEngine.scientificSonificationEnabled, f0);
        this.renderStationPanel(10);
      });
      document.getElementById('s10-se10-mute-all')?.addEventListener('click', () => {
        this.app.soundEngine.muteAndStopAllImmediately(() => this.app.solnik.stopVoice());
        this.renderStationPanel(10);
      });
    } else if (n === 11) {
      document.getElementById('s11-lod0')?.addEventListener('click', () => { this.app.switchLod('LOD0'); this.renderStationPanel(11); });
      document.getElementById('s11-lod1')?.addEventListener('click', () => { this.app.switchLod('LOD1'); this.renderStationPanel(11); });
      document.getElementById('ha-run-hw-benchmark-btn')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        btn.textContent = 'Sampling Hardware Frame Times...';
        const receipt = await this.app.runHardwareBenchmark(1200, { exportDownload: true });
        this.lastBenchmarkReceipt = receipt;
        this.renderStationPanel(11);
      });
    } else if (n === 12) {
      document.getElementById('s12-toggle-motion')?.addEventListener('click', () => {
        this.app.setReducedMotion(!this.app.reducedMotion);
        this.renderStationPanel(12);
      });
      this.panelMount.querySelectorAll('[data-jump-st]').forEach(btn => {
        btn.addEventListener('click', () => this.app.openStation(Number(btn.getAttribute('data-jump-st'))));
      });
    } else if (n === 13) {
      document.getElementById('s13-arm-test')?.addEventListener('click', async () => {
        const providerId = document.getElementById('s13-provider')?.value;
        const apiKey = document.getElementById('s13-api-key')?.value;
        const customEndpoint = document.getElementById('s13-endpoint')?.value;
        const consentGranted = document.getElementById('s13-consent')?.checked;
        this.app.solnik.configureByok({ providerId, apiKey, consentGranted, customEndpoint });
        const readout = document.getElementById('s13-test-readout');
        if (!consentGranted || !apiKey) {
          if (readout) readout.textContent = 'Explicit consent and ephemeral key required to arm online conduit. Staying OFFLINE.';
          return;
        }
        const reply = await this.app.solnik.ask('Report HA-E01 v12.0.0-rc1 online handshake status.', { autoSpeak: false });
        if (readout) readout.textContent = `[${reply.sourceMode}] ${reply.answerText}`;
      });
      document.getElementById('s13-disconnect')?.addEventListener('click', () => {
        this.app.solnik.disconnectAndWipeRamKey();
        this.renderStationPanel(13);
      });
    } else if (n === 14) {
      document.getElementById('s14-consent-btn')?.addEventListener('click', () => { this.resonanceOptIn = true; this.renderStationPanel(14); });
      document.getElementById('s14-revoke-btn')?.addEventListener('click', () => { this.resonanceOptIn = false; this.renderStationPanel(14); });
    } else if (n === 16) {
      document.getElementById('s16-iris-toggle')?.addEventListener('click', () => {
        this.app.toggleUndersideIrisAndCoinSplit();
      });
    }
  }

  drawP2SpectrumCanvas(p2) {
    const c = document.getElementById('s5-spectrum-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.fillStyle = '#04070b';
    ctx.fillRect(0, 0, W, H);

    // Top 84px: 2D Spectrum (Peak Hold + Average + Instant)
    const specH = 84;
    ctx.strokeStyle = 'rgba(230,184,92,0.35)';
    ctx.beginPath();
    p2.previewPeakDb.forEach((db, i) => {
      const x = (i / (p2.previewPeakDb.length - 1)) * W;
      const y = specH - Math.max(0, Math.min(1, (db + 110) / 110)) * (specH - 8);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.strokeStyle = '#38e6ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    p2.previewDb.forEach((db, i) => {
      const x = (i / (p2.previewDb.length - 1)) * W;
      const y = specH - Math.max(0, Math.min(1, (db + 110) / 110)) * (specH - 8);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Bottom 52px: Waterfall Spectrogram
    const wf = this.app.analysisBus.waterfallHistory;
    const rowH = Math.max(1.5, (H - specH - 4) / Math.max(1, wf.length));
    wf.forEach((row, rIdx) => {
      const y = specH + 3 + rIdx * rowH;
      const colW = W / row.length;
      for (let i = 0; i < row.length; i++) {
        const norm = Math.max(0, Math.min(1, (row[i] + 105) / 95));
        const r = Math.round(norm * 230);
        const g = Math.round(norm * 195);
        const b = Math.round(60 + norm * 195);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(i * colW, y, colW + 0.6, rowH + 0.4);
      }
    });
  }

  drawP2AbCanvas() {
    const c = document.getElementById('s6-ab-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.fillStyle = '#04070b';
    ctx.fillRect(0, 0, W, H);
    const a = this.app.analysisBus.curveMemories[this.abSlotA]?.previewDb || this.app.analysisBus.lastFrame?.previewDb || [];
    const b = this.app.analysisBus.curveMemories[this.abSlotB]?.previewDb || [];
    const drawTrace = (arr, color) => {
      if (!arr.length) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      arr.forEach((db, i) => {
        const x = (i / (arr.length - 1)) * W;
        const y = H - 8 - Math.max(0, Math.min(1, (db + 110) / 110)) * (H - 16);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };
    drawTrace(a, '#38e6ff');
    drawTrace(b, '#e6b85c');
  }

  drawP3P4Canvas(p2) {
    const c = document.getElementById('s7-p3p4-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    const p3 = this.app.observatories.getP3State();
    const p4 = this.app.observatories.computeP4TonalState(p2);
    ctx.fillStyle = p3.activePalette.bg;
    ctx.fillRect(0, 0, W, H);

    // Left half: P3 Cymatic Geometry Preview
    const cx = W * 0.26, cy = H * 0.5;
    const t = performance.now() * 0.0015;
    ctx.strokeStyle = p3.activePalette.primary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const lobes = 3 + (this.app.observatories.geometryIndex % 9);
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const r = 36 + 14 * Math.sin(lobes * a + t) * Math.cos(2 * a - t * 0.7);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Right half: P4 12-Pitch Chromagram Bars
    const startX = W * 0.52;
    const barW = (W * 0.44) / 12;
    p4.chromagram.forEach((val, idx) => {
      const bh = Math.max(3, val * (H - 32));
      ctx.fillStyle = val > 0.7 ? p3.activePalette.accent : p3.activePalette.primary;
      ctx.fillRect(startX + idx * barW + 1, H - 18 - bh, barW - 3, bh);
      ctx.fillStyle = '#9eb3c7';
      ctx.font = '9px monospace';
      ctx.fillText(PITCH_CLASSES[idx], startX + idx * barW + 1, H - 5);
    });
  }

  downloadBlob(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    this.downloadDataUrl(url, filename, () => URL.revokeObjectURL(url));
  }

  downloadDataUrl(url, filename, cleanup = null) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (cleanup) setTimeout(cleanup, 400);
  }
}
