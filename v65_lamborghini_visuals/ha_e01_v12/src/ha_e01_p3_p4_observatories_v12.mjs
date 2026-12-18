/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 (v12.0.0-rc1)
 * P3 Creative Geometry Observatory (12 Geometries, 11 Palettes, 16 Presets, WebMIDI, MediaRecorder)
 * & P4 Tonal Observatory (12-Pitch Chromagram, Probabilistic Chord/Key Hypotheses, 3D Tonal Spiral)
 */

export const P3_GEOMETRY_FAMILIES = Object.freeze([
  'Astrolabe Torus Knot', 'Chladni Cymatic Plate', 'Lissajous Harmonic Cage', 'Golden Fibonacci Phyllotaxis',
  'Geodesic Quartz Icosahedron', 'Horological Epicycloid Gear', 'Hyperbolic Resonance Funnel', 'Helical Standing Wave',
  'Spherical Harmonics Y_lm', 'Bessel Membrane Drum', 'Torsion Pendulum Ribbon', 'Celestial Armillary Rings'
]);

export const P3_PALETTES = Object.freeze([
  { id: 'antique_bronze_cyan', name: 'Antique Bronze & Solnik Cyan', primary: '#d8a84e', accent: '#38e2ff', bg: '#050608' },
  { id: 'varna_24k_gold', name: 'Varna 24k Gold & Obsidian', primary: '#f2c357', accent: '#fff0b8', bg: '#070604' },
  { id: 'quartz_prism', name: 'Core Quartz Prism', primary: '#63f5ff', accent: '#c98bff', bg: '#060812' },
  { id: 'emerald_chronometer', name: 'Chronometer Radium Emerald', primary: '#47f0a6', accent: '#d8b45c', bg: '#040a08' },
  { id: 'cobalt_astrolabe', name: 'Cobalt Astrolabe', primary: '#4da6ff', accent: '#ffd166', bg: '#040814' },
  { id: 'crimson_forge', name: 'Diamond Forge Ember', primary: '#ff6b4a', accent: '#ffd275', bg: '#0b0504' },
  { id: 'arctic_interferometer', name: 'Arctic Interferometer', primary: '#b8f3ff', accent: '#56cfe1', bg: '#04090d' },
  { id: 'violet_nebula', name: 'Harmonic Overtones Violet', primary: '#b57cff', accent: '#48cae4', bg: '#080510' },
  { id: 'copper_patina', name: 'Weathered Verdigris Patina', primary: '#52b788', accent: '#e09f3e', bg: '#060908' },
  { id: 'monochrome_blueprint', name: 'Horological Silverplate', primary: '#dce5ef', accent: '#72efdd', bg: '#07090c' },
  { id: 'solar_corona', name: 'Solar Corona Brass', primary: '#ffb703', accent: '#fb8500', bg: '#090602' }
]);

export const P3_PRESETS = Object.freeze([
  { id: 'preset_01', name: '01 · Relic Heart Resonance', geometryIndex: 0, paletteIndex: 0, particleGain: 1.0 },
  { id: 'preset_02', name: '02 · Chladni Brass Modal Plate', geometryIndex: 1, paletteIndex: 1, particleGain: 0.85 },
  { id: 'preset_03', name: '03 · Lissajous Phase Lock', geometryIndex: 2, paletteIndex: 2, particleGain: 1.1 },
  { id: 'preset_04', name: '04 · Varna Golden Spiral', geometryIndex: 3, paletteIndex: 1, particleGain: 1.2 },
  { id: 'preset_05', name: '05 · Quartz Core Lattice', geometryIndex: 4, paletteIndex: 2, particleGain: 0.95 },
  { id: 'preset_06', name: '06 · 72-Tooth Epicycloid', geometryIndex: 5, paletteIndex: 0, particleGain: 0.8 },
  { id: 'preset_07', name: '07 · Gravity Well Harmonics', geometryIndex: 6, paletteIndex: 4, particleGain: 1.15 },
  { id: 'preset_08', name: '08 · Standing String Modes', geometryIndex: 7, paletteIndex: 3, particleGain: 0.9 },
  { id: 'preset_09', name: '09 · Multipole Acoustic Sphere', geometryIndex: 8, paletteIndex: 6, particleGain: 1.05 },
  { id: 'preset_10', name: '10 · Tympanic Bessel Eigenmodes', geometryIndex: 9, paletteIndex: 8, particleGain: 0.9 },
  { id: 'preset_11', name: '11 · Escapement Torsion Ribbon', geometryIndex: 10, paletteIndex: 5, particleGain: 1.0 },
  { id: 'preset_12', name: '12 · Armillary Meridian Orbit', geometryIndex: 11, paletteIndex: 0, particleGain: 1.25 },
  { id: 'preset_13', name: '13 · Nebular Overtones', geometryIndex: 8, paletteIndex: 7, particleGain: 1.3 },
  { id: 'preset_14', name: '14 · Silverplate Metrology', geometryIndex: 2, paletteIndex: 9, particleGain: 0.7 },
  { id: 'preset_15', name: '15 · Corona Triad Bloom', geometryIndex: 3, paletteIndex: 10, particleGain: 1.2 },
  { id: 'preset_16', name: '16 · Dormant Minimalist Pulse', geometryIndex: 4, paletteIndex: 0, particleGain: 0.4 }
]);

export const PITCH_CLASSES = Object.freeze(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']);

const CHORD_TEMPLATES = [
  { suffix: 'maj', intervals: [0, 4, 7] },
  { suffix: 'min', intervals: [0, 3, 7] },
  { suffix: 'dim', intervals: [0, 3, 6] },
  { suffix: 'aug', intervals: [0, 4, 8] },
  { suffix: 'sus4', intervals: [0, 5, 7] },
  { suffix: '7', intervals: [0, 4, 7, 10] },
  { suffix: 'maj7', intervals: [0, 4, 7, 11] }
];

const KRUMHANSL_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const KRUMHANSL_MINOR = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

export class HaE01P3P4Observatories {
  constructor() {
    this.geometryIndex = 0;
    this.paletteIndex = 0;
    this.presetIndex = 0;
    this.reducedMotion = false;
    this.snapshots = [];
    this.midiStatus = { supported: false, connectedInputs: 0, lastLearnedCc: null, mode: 'UNINITIALIZED' };
    this.shortChromaHistory = [];
    this.longChromaAvg = new Float64Array(12);
    this.activeRecorder = null;
  }

  applyPreset(presetIdOrIdx) {
    const idx = typeof presetIdOrIdx === 'number'
      ? Math.max(0, Math.min(P3_PRESETS.length - 1, presetIdOrIdx))
      : Math.max(0, P3_PRESETS.findIndex(p => p.id === presetIdOrIdx));
    const p = P3_PRESETS[idx];
    this.presetIndex = idx;
    this.geometryIndex = p.geometryIndex;
    this.paletteIndex = p.paletteIndex;
    return this.getP3State();
  }

  getP3State() {
    return {
      geometryCount: P3_GEOMETRY_FAMILIES.length,
      paletteCount: P3_PALETTES.length,
      presetCount: P3_PRESETS.length,
      activeGeometry: P3_GEOMETRY_FAMILIES[this.geometryIndex],
      activePalette: P3_PALETTES[this.paletteIndex],
      activePreset: P3_PRESETS[this.presetIndex],
      reducedMotion: this.reducedMotion,
      snapshotCount: this.snapshots.length,
      midiStatus: this.midiStatus
    };
  }

  saveP3Snapshot(note = '') {
    const snap = {
      id: `snap_${this.snapshots.length + 1}`,
      savedAt: new Date().toISOString(),
      geometryIndex: this.geometryIndex,
      paletteIndex: this.paletteIndex,
      presetIndex: this.presetIndex,
      note
    };
    this.snapshots.push(snap);
    return snap;
  }

  restoreP3Snapshot(id) {
    const snap = this.snapshots.find(s => s.id === id) || this.snapshots[this.snapshots.length - 1];
    if (!snap) return null;
    this.geometryIndex = snap.geometryIndex;
    this.paletteIndex = snap.paletteIndex;
    this.presetIndex = snap.presetIndex;
    return this.getP3State();
  }

  async initWebMidiGraceful() {
    if (typeof globalThis.navigator?.requestMIDIAccess !== 'function') {
      this.midiStatus = { supported: false, connectedInputs: 0, lastLearnedCc: null, mode: 'GRACEFUL_FALLBACK_NO_WEBMIDI' };
      return this.midiStatus;
    }
    try {
      const access = await globalThis.navigator.requestMIDIAccess({ sysex: false });
      const inputs = Array.from(access.inputs.values());
      inputs.forEach(inp => {
        inp.onmidimessage = (ev) => {
          const [status, d1, d2] = ev.data || [];
          if ((status & 0xf0) === 0xb0) {
            this.midiStatus.lastLearnedCc = { cc: d1, value: d2 };
            this.geometryIndex = d1 % P3_GEOMETRY_FAMILIES.length;
          }
        };
      });
      this.midiStatus = { supported: true, connectedInputs: inputs.length, lastLearnedCc: null, mode: 'WEBMIDI_READY' };
    } catch (err) {
      this.midiStatus = { supported: false, connectedInputs: 0, lastLearnedCc: null, mode: 'GRACEFUL_FALLBACK_PERMISSION_DENIED' };
    }
    return this.midiStatus;
  }

  inspectMediaRecorderSpec(canvasEl, fps = 30) {
    if (!canvasEl || typeof canvasEl.captureStream !== 'function' || typeof globalThis.MediaRecorder === 'undefined') {
      return { supported: false, actualWidth: canvasEl?.width || 0, actualHeight: canvasEl?.height || 0, fps: 0, mimeType: 'UNSUPPORTED' };
    }
    const candidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const mimeType = candidates.find(c => globalThis.MediaRecorder.isTypeSupported(c)) || 'video/webm';
    return {
      supported: true,
      actualWidth: canvasEl.width,
      actualHeight: canvasEl.height,
      fps,
      mimeType,
      honestyNote: 'Browser canvas MediaRecorder stream (not native GPU Spout/Syphon).'
    };
  }

  computeP4TonalState(p2Frame) {
    const chroma = new Float64Array(12);
    if (p2Frame && p2Frame.rawMagLin && p2Frame.binHz > 0) {
      const mag = p2Frame.rawMagLin;
      const binHz = p2Frame.binHz;
      const minBin = Math.max(1, Math.ceil(55 / binHz));
      const maxBin = Math.min(mag.length - 1, Math.floor(3520 / binHz));
      for (let k = minBin; k <= maxBin; k++) {
        const hz = k * binHz;
        const midi = 69 + 12 * Math.log2(hz / 440.0);
        const pc = ((Math.round(midi) % 12) + 12) % 12;
        chroma[pc] += mag[k] * mag[k];
      }
    }
    let maxVal = 0;
    for (let i = 0; i < 12; i++) if (chroma[i] > maxVal) maxVal = chroma[i];
    const normChroma = Array.from(chroma, v => maxVal > 1e-12 ? Number((v / maxVal).toFixed(3)) : 0);

    for (let i = 0; i < 12; i++) {
      this.longChromaAvg[i] = 0.9 * this.longChromaAvg[i] + 0.1 * normChroma[i];
    }
    this.shortChromaHistory.unshift(normChroma);
    if (this.shortChromaHistory.length > 16) this.shortChromaHistory.pop();

    // Nearest note / octave / cents from Fundamental F0
    let detectedNote = null;
    if (p2Frame && p2Frame.fundamentalHz >= 20) {
      const exactMidi = 69 + 12 * Math.log2(p2Frame.fundamentalHz / 440.0);
      const nearestMidi = Math.round(exactMidi);
      const cents = Number(((exactMidi - nearestMidi) * 100).toFixed(1));
      const pc = ((nearestMidi % 12) + 12) % 12;
      const octave = Math.floor(nearestMidi / 12) - 1;
      detectedNote = {
        pitchClass: PITCH_CLASSES[pc],
        octave,
        label: `${PITCH_CLASSES[pc]}${octave}`,
        cents,
        confidence: p2Frame.fundamentalConfidence
      };
    }

    // Probabilistic chord hypotheses (explicitly distinct from acoustic THD)
    const chordScores = [];
    if (maxVal > 1e-9) {
      for (let root = 0; root < 12; root++) {
        for (const tpl of CHORD_TEMPLATES) {
          let inSum = 0, outSum = 0;
          for (let pc = 0; pc < 12; pc++) {
            const rel = (pc - root + 12) % 12;
            if (tpl.intervals.includes(rel)) inSum += normChroma[pc];
            else outSum += normChroma[pc] * 0.45;
          }
          const score = Math.max(0, (inSum / tpl.intervals.length) - (outSum / (12 - tpl.intervals.length)));
          chordScores.push({ chord: `${PITCH_CLASSES[root]}${tpl.suffix}`, probability: Number(Math.min(0.99, score).toFixed(3)) });
        }
      }
      chordScores.sort((a, b) => b.probability - a.probability);
    }

    // Key hypotheses (Krumhansl-Schmuckler correlation)
    const keyScores = [];
    if (maxVal > 1e-9) {
      for (let root = 0; root < 12; root++) {
        let majS = 0, minS = 0;
        for (let i = 0; i < 12; i++) {
          const c = normChroma[(root + i) % 12];
          majS += c * KRUMHANSL_MAJOR[i];
          minS += c * KRUMHANSL_MINOR[i];
        }
        keyScores.push({ key: `${PITCH_CLASSES[root]} Major`, score: Number((majS / 45).toFixed(3)) });
        keyScores.push({ key: `${PITCH_CLASSES[root]} Minor`, score: Number((minS / 45).toFixed(3)) });
      }
      keyScores.sort((a, b) => b.score - a.score);
    }

    // 3D Tonal Spiral Map coordinates (12 pitch nodes ascending along fifths/chromatic helix)
    const spiralNodes3d = PITCH_CLASSES.map((pcName, idx) => {
      const angle = (idx / 12) * Math.PI * 2;
      const r = 1.0 + 0.35 * normChroma[idx];
      return {
        pitchClass: pcName,
        strength: normChroma[idx],
        x: Number((Math.cos(angle) * r).toFixed(3)),
        y: Number(((idx - 5.5) * 0.16).toFixed(3)),
        z: Number((Math.sin(angle) * r).toFixed(3))
      };
    });

    return {
      epistemicLabel: 'PROBABILISTIC_TONAL_HYPOTHESIS_SEPARATE_FROM_ACOUSTIC_THD',
      pitchClasses: PITCH_CLASSES,
      chromagram: normChroma,
      longTermChromagram: Array.from(this.longChromaAvg, v => Number(v.toFixed(3))),
      detectedNote,
      topChordHypotheses: chordScores.slice(0, 3),
      topKeyHypotheses: keyScores.slice(0, 2),
      spiralNodes3d
    };
  }
}
