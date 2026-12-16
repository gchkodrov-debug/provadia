/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 v11.5.0-rc1
 * P3 CREATIVE OBSERVATORY (C01 K-OSMOS + C02 Cymatik) & P4 TONAL OBSERVATORY (C03 MuSA_RT)
 *
 * Pure ES Module — Zero external dependencies — Browser + Node safe.
 * - P3 Creative Observatory:
 *     * 12 Geometry Families, 11 Palettes, 16 Curated Presets
 *     * Particle field + volumetric shader backdrop driven STRICTLY from measured P2 Analysis Bus state
 *     * Camera orbit presets, snapshot save/restore, fullscreen clean output
 *     * MediaRecorder canvas recording reporting ACTUAL width, height, fps, codec, bytes
 *     * Web MIDI Learn (navigator.requestMIDIAccess with graceful fallback)
 *     * No mic capture by default (micCaptureEnabled: false), reduced-motion support
 * - P4 Tonal Observatory:
 *     * 12 Pitch-Class Chromagram (C..B) from measured FFT bins
 *     * Note / Octave / Cents / Confidence (A4 = 440 Hz reference)
 *     * Chord & Key Hypotheses EXPLICITLY labeled probabilistic & distinct from acoustic THD
 *     * Short & Long Tonal History ring buffers
 *     * Original Interactive 3D Tonal Spiral Map (Three.js Group + 2D Canvas renderer)
 *     * Built-in deterministic Self-Test Suite (single notes, triads, modulations, detuned, ambiguous/noise)
 */

// ============================================================================
// P3 CREATIVE OBSERVATORY CONSTANTS (12 GEOMETRIES, 11 PALETTES, 16 PRESETS)
// ============================================================================

export const P3_GEOMETRY_FAMILIES = Object.freeze([
  { id: 'CHLADNI_PLATE_NODAL', name: 'Chladni Nodal Sand Plate', category: 'CYMATIK', modes: [3, 5] },
  { id: 'LISSAJOUS_HARMONIC_KNOT', name: 'Lissajous Harmonic Knot', category: 'KOSMOS', modes: [3, 4] },
  { id: 'CYMATIC_WATER_RIPPLE', name: 'Cymatic Standing-Wave Ripple', category: 'CYMATIK', modes: [6, 2] },
  { id: 'TOROIDAL_RESONANCE_COIL', name: 'Toroidal Resonance Coil', category: 'KOSMOS', modes: [5, 8] },
  { id: 'SPHERICAL_HARMONICS_YLM', name: 'Spherical Harmonics Y(l,m)', category: 'CYMATIK', modes: [4, 3] },
  { id: 'SPIRAL_GALAXY_ORBITAL', name: 'Logarithmic Harmonic Vortex', category: 'KOSMOS', modes: [2, 7] },
  { id: 'SACRED_DODECA_LATTICE', name: 'Bronze Dodecahedral Lattice', category: 'KOSMOS', modes: [5, 5] },
  { id: 'FOURIER_EPICYCLE_ROSETTE', name: 'Fourier Epicycle Rosette', category: 'CYMATIK', modes: [7, 3] },
  { id: 'ANTIKYTHERA_GEAR_WAVE', name: 'Antikythera Clockwork Wave', category: 'HYBRID', modes: [12, 4] },
  { id: 'RIBBON_WAVEFORM_CATHEDRAL', name: 'Spectral Ribbon Cathedral', category: 'KOSMOS', modes: [8, 2] },
  { id: 'PARTICLE_ATTRACTOR_CLOUD', name: 'Harmonic Attractor Cloud', category: 'KOSMOS', modes: [9, 6] },
  { id: 'ORICHALCUM_MANDALA_IRIS', name: 'Orichalcum Mandala Iris', category: 'HYBRID', modes: [8, 8] },
]);

export const P3_PALETTES = Object.freeze([
  { id: 'ATLANTEAN_BRONZE_CYAN', name: 'Atlantean Bronze & Cyan', bg: '#050a12', primary: '#54ecff', secondary: '#e2bc6b', accent: '#ffffff' },
  { id: 'SOLNIK_SAPPHIRE_CORE', name: 'Solnik Sapphire Core', bg: '#030814', primary: '#3ce4ff', secondary: '#70a8ff', accent: '#e8ffff' },
  { id: 'AURELIAN_GOLD_EMBER', name: 'Aurelian Gold Ember', bg: '#0d0804', primary: '#f4c758', secondary: '#e87a38', accent: '#fff4cf' },
  { id: 'OBSIDIAN_QUARTZ_ICE', name: 'Obsidian Quartz Ice', bg: '#04060c', primary: '#b4f4ff', secondary: '#5e7694', accent: '#ffffff' },
  { id: 'SOLNITSATA_SALT_COPPER', name: 'Solnitsata Salt & Copper', bg: '#0c0907', primary: '#d88c52', secondary: '#f2e8d4', accent: '#54ecff' },
  { id: 'MIDNIGHT_ULTRAVIOLET', name: 'Midnight Ultraviolet', bg: '#060412', primary: '#a878ff', secondary: '#54ecff', accent: '#f2dcff' },
  { id: 'EMERALD_LEY_CIRCUIT', name: 'Emerald Ley Circuit', bg: '#030e0b', primary: '#4cf0b4', secondary: '#54ecff', accent: '#d8fff0' },
  { id: 'CRIMSON_HARMONIC_FORGE', name: 'Crimson Harmonic Forge', bg: '#120506', primary: '#ff6454', secondary: '#f0c464', accent: '#ffe4d8' },
  { id: 'SOLAR_CORONA_AMBER', name: 'Solar Corona Amber', bg: '#100a03', primary: '#ffb844', secondary: '#ffe484', accent: '#ffffff' },
  { id: 'MONOCHROME_OSCILLOSCOPE', name: 'Monochrome Oscilloscope', bg: '#020905', primary: '#58ff8a', secondary: '#24984c', accent: '#d8ffe4' },
  { id: 'SPECTRAL_PRISM_SCIENTIFIC', name: 'Spectral Prism Scientific', bg: '#04070d', primary: '#54ecff', secondary: '#ff9654', accent: '#a8ff78' },
]);

export const P3_CAMERA_ORBIT_PRESETS = Object.freeze({
  ORBIT_HERO: { id: 'ORBIT_HERO', label: 'Hero 3/4 Orbit', distance: 6.2, azimuthDeg: 32, elevationDeg: 22, autoSpeed: 0.18 },
  POLAR_TOP: { id: 'POLAR_TOP', label: 'Polar Cymatic Top', distance: 6.8, azimuthDeg: 0, elevationDeg: 82, autoSpeed: 0.08 },
  EQUATORIAL_MACRO: { id: 'EQUATORIAL_MACRO', label: 'Equatorial Macro', distance: 4.4, azimuthDeg: -18, elevationDeg: 8, autoSpeed: 0.14 },
  SPIRAL_DRIFT: { id: 'SPIRAL_DRIFT', label: 'Slow Spiral Drift', distance: 5.8, azimuthDeg: 64, elevationDeg: 36, autoSpeed: 0.24 },
});

export const P3_PRESETS = Object.freeze([
  { id: 'PR-01', name: 'HA-E01 Living Chladni', geometry: 'CHLADNI_PLATE_NODAL', palette: 'ATLANTEAN_BRONZE_CYAN', camera: 'POLAR_TOP', particles: 720, reactivity: 1.0 },
  { id: 'PR-02', name: 'Solnik Sapphire Knot', geometry: 'LISSAJOUS_HARMONIC_KNOT', palette: 'SOLNIK_SAPPHIRE_CORE', camera: 'ORBIT_HERO', particles: 640, reactivity: 1.15 },
  { id: 'PR-03', name: 'Aurelia Water Cymatics', geometry: 'CYMATIC_WATER_RIPPLE', palette: 'AURELIAN_GOLD_EMBER', camera: 'POLAR_TOP', particles: 800, reactivity: 0.95 },
  { id: 'PR-04', name: 'Toroidal Ley Coil', geometry: 'TOROIDAL_RESONANCE_COIL', palette: 'EMERALD_LEY_CIRCUIT', camera: 'ORBIT_HERO', particles: 700, reactivity: 1.1 },
  { id: 'PR-05', name: 'Quartz Spherical Shell', geometry: 'SPHERICAL_HARMONICS_YLM', palette: 'OBSIDIAN_QUARTZ_ICE', camera: 'EQUATORIAL_MACRO', particles: 680, reactivity: 1.05 },
  { id: 'PR-06', name: 'Galactic Overtone Vortex', geometry: 'SPIRAL_GALAXY_ORBITAL', palette: 'MIDNIGHT_ULTRAVIOLET', camera: 'SPIRAL_DRIFT', particles: 900, reactivity: 1.2 },
  { id: 'PR-07', name: 'Bronze Dodeca Sanctuary', geometry: 'SACRED_DODECA_LATTICE', palette: 'SOLNITSATA_SALT_COPPER', camera: 'ORBIT_HERO', particles: 520, reactivity: 0.9 },
  { id: 'PR-08', name: 'Epicycle Rosette Clock', geometry: 'FOURIER_EPICYCLE_ROSETTE', palette: 'SOLAR_CORONA_AMBER', camera: 'POLAR_TOP', particles: 760, reactivity: 1.0 },
  { id: 'PR-09', name: 'Antikythera Gear Pulse', geometry: 'ANTIKYTHERA_GEAR_WAVE', palette: 'ATLANTEAN_BRONZE_CYAN', camera: 'EQUATORIAL_MACRO', particles: 620, reactivity: 1.05 },
  { id: 'PR-10', name: 'Spectral Cathedral', geometry: 'RIBBON_WAVEFORM_CATHEDRAL', palette: 'SPECTRAL_PRISM_SCIENTIFIC', camera: 'SPIRAL_DRIFT', particles: 840, reactivity: 1.25 },
  { id: 'PR-11', name: 'Forge Attractor Field', geometry: 'PARTICLE_ATTRACTOR_CLOUD', palette: 'CRIMSON_HARMONIC_FORGE', camera: 'ORBIT_HERO', particles: 960, reactivity: 1.15 },
  { id: 'PR-12', name: 'Orichalcum Mandala Iris', geometry: 'ORICHALCUM_MANDALA_IRIS', palette: 'AURELIAN_GOLD_EMBER', camera: 'POLAR_TOP', particles: 740, reactivity: 1.0 },
  { id: 'PR-13', name: 'Green Scope Lissajous', geometry: 'LISSAJOUS_HARMONIC_KNOT', palette: 'MONOCHROME_OSCILLOSCOPE', camera: 'EQUATORIAL_MACRO', particles: 480, reactivity: 0.85 },
  { id: 'PR-14', name: 'Cyan Resonance Ripples', geometry: 'CYMATIC_WATER_RIPPLE', palette: 'SOLNIK_SAPPHIRE_CORE', camera: 'ORBIT_HERO', particles: 780, reactivity: 1.0 },
  { id: 'PR-15', name: 'Salt-Copper Chladni', geometry: 'CHLADNI_PLATE_NODAL', palette: 'SOLNITSATA_SALT_COPPER', camera: 'POLAR_TOP', particles: 680, reactivity: 0.95 },
  { id: 'PR-16', name: 'Deep Prism Harmonic Iris', geometry: 'ORICHALCUM_MANDALA_IRIS', palette: 'SPECTRAL_PRISM_SCIENTIFIC', camera: 'SPIRAL_DRIFT', particles: 880, reactivity: 1.15 },
]);

// ============================================================================
// P4 TONAL OBSERVATORY CONSTANTS (12 PITCH CLASSES, CHORD & KEY TEMPLATES)
// ============================================================================

export const PITCH_CLASS_NAMES = Object.freeze(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']);

const CHORD_QUALITIES = Object.freeze([
  { id: 'major', suffix: 'major', intervals: [0, 4, 7] },
  { id: 'minor', suffix: 'minor', intervals: [0, 3, 7] },
  { id: 'dim', suffix: 'dim', intervals: [0, 3, 6] },
  { id: 'aug', suffix: 'aug', intervals: [0, 4, 8] },
  { id: 'sus4', suffix: 'sus4', intervals: [0, 5, 7] },
  { id: 'maj7', suffix: 'maj7', intervals: [0, 4, 7, 11] },
  { id: 'min7', suffix: 'min7', intervals: [0, 3, 7, 10] },
  { id: 'dom7', suffix: '7', intervals: [0, 4, 7, 10] },
]);

// Krumhansl-Schmuckler tonal key profiles (C major & C minor rotated across all 12 roots)
const KS_MAJOR_PROFILE = Object.freeze([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]);
const KS_MINOR_PROFILE = Object.freeze([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]);

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function cosineSim(a, b) {
  let dot = 0;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    ma += a[i] * a[i];
    mb += b[i] * b[i];
  }
  const denom = Math.sqrt(ma * mb);
  return denom > 1e-12 ? dot / denom : 0;
}

/**
 * Converts a frequency in Hz to exact A4=440Hz note, octave, MIDI number, and signed cents (-50..+50).
 */
export function frequencyToNoteInfo(freqHz) {
  const f = Number(freqHz);
  if (!Number.isFinite(f) || f < 16 || f > 16000) {
    return { valid: false, note: null, pitchClass: -1, octave: null, midi: null, cents: 0, freqHz: 0 };
  }
  const midiFloat = 69 + 12 * Math.log2(f / 440.0);
  const midiRound = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midiRound) * 100);
  const pitchClass = ((midiRound % 12) + 12) % 12;
  const octave = Math.floor(midiRound / 12) - 1;
  return {
    valid: true,
    note: `${PITCH_CLASS_NAMES[pitchClass]}${octave}`,
    pitchClassName: PITCH_CLASS_NAMES[pitchClass],
    pitchClass,
    octave,
    midi: midiRound,
    cents,
    freqHz: Number(f.toFixed(3)),
  };
}

/**
 * Folds measured FFT magnitude bins into a normalized 12-element pitch-class chromagram (C..B).
 */
export function computeChromagramFromSpectrum(spectrumBins, sampleRate = 48000, fftSize = 2048) {
  const chroma = new Array(12).fill(0);
  if (!spectrumBins || !spectrumBins.length) {
    return { chroma, energy: 0, flatness: 1, peakHz: 0, peakMag: 0 };
  }
  const binHz = sampleRate / Math.max(2, fftSize);
  let totalEnergy = 0;
  let logSum = 0;
  let validBins = 0;
  let peakMag = 0;
  let peakBin = 0;

  for (let k = 1; k < spectrumBins.length; k += 1) {
    const freq = k * binHz;
    if (freq < 27.5 || freq > 4400) continue;
    const raw = Number(spectrumBins[k]);
    const mag = Number.isFinite(raw) ? Math.max(0, raw) : 0;
    if (mag > peakMag) {
      peakMag = mag;
      peakBin = k;
    }
    const power = mag * mag;
    totalEnergy += power;
    logSum += Math.log(Math.max(mag, 1e-9));
    validBins += 1;

    const midiFloat = 69 + 12 * Math.log2(freq / 440.0);
    const pc = ((Math.round(midiFloat) % 12) + 12) % 12;
    chroma[pc] += power;
  }

  const maxC = Math.max(...chroma, 0);
  const normChroma = maxC > 1e-12 ? chroma.map((v) => Number((v / maxC).toFixed(4))) : chroma.map(() => 0);

  // Spectral flatness estimate (0 = tonal, ~1 = broadband noise)
  let flatness = 1.0;
  if (validBins > 0 && totalEnergy > 1e-12) {
    const geomMean = Math.exp(logSum / validBins);
    const arithMean = Math.sqrt(totalEnergy / validBins);
    flatness = clamp(geomMean / Math.max(arithMean, 1e-9), 0, 1);
  }

  return {
    chroma: normChroma,
    energy: totalEnergy,
    flatness: Number(flatness.toFixed(4)),
    peakHz: Number((peakBin * binHz).toFixed(3)),
    peakMag,
  };
}

// ============================================================================
// P4 TONAL OBSERVATORY CONTROLLER (C03 MuSA_RT)
// ============================================================================

export function createP4TonalObservatoryV11_5(opts = {}) {
  const shortLimit = Math.max(4, Number(opts.shortHistorySize) || 16);
  const longLimit = Math.max(16, Number(opts.longHistorySize) || 128);
  const shortHistory = [];
  const longHistory = [];
  let latestAnalysis = null;

  function scoreChords(chroma) {
    const scores = [];
    for (let root = 0; root < 12; root += 1) {
      for (let q = 0; q < CHORD_QUALITIES.length; q += 1) {
        const qual = CHORD_QUALITIES[q];
        const tpl = new Array(12).fill(0);
        for (let idx = 0; idx < qual.intervals.length; idx += 1) {
          tpl[(root + qual.intervals[idx]) % 12] = idx === 0 ? 1.0 : 0.85;
        }
        const sim = cosineSim(chroma, tpl);
        scores.push({
          label: `${PITCH_CLASS_NAMES[root]} ${qual.suffix}`,
          root: PITCH_CLASS_NAMES[root],
          quality: qual.id,
          score: Number(sim.toFixed(4)),
        });
      }
    }
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, 3);
  }

  function scoreKeys(chroma) {
    const scores = [];
    for (let root = 0; root < 12; root += 1) {
      const majRot = new Array(12);
      const minRot = new Array(12);
      for (let i = 0; i < 12; i += 1) {
        majRot[(i + root) % 12] = KS_MAJOR_PROFILE[i];
        minRot[(i + root) % 12] = KS_MINOR_PROFILE[i];
      }
      scores.push({ key: `${PITCH_CLASS_NAMES[root]} major`, mode: 'major', root: PITCH_CLASS_NAMES[root], score: Number(cosineSim(chroma, majRot).toFixed(4)) });
      scores.push({ key: `${PITCH_CLASS_NAMES[root]} minor`, mode: 'minor', root: PITCH_CLASS_NAMES[root], score: Number(cosineSim(chroma, minRot).toFixed(4)) });
    }
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, 3);
  }

  function analyzeP2Frame(p2Frame = {}) {
    const rms = Number(p2Frame.rms) || 0;
    const sampleRate = Number(p2Frame.sampleRate) || 48000;
    const fftSize = Number(p2Frame.fftSize) || 2048;
    const bins = p2Frame.spectrumBins || p2Frame.magnitudes || null;

    let chromaInfo;
    if (bins && bins.length > 0) {
      chromaInfo = computeChromagramFromSpectrum(bins, sampleRate, fftSize);
    } else if (Array.isArray(p2Frame.harmonics) && p2Frame.harmonics.length > 0) {
      const ch = new Array(12).fill(0);
      for (const h of p2Frame.harmonics) {
        const ni = frequencyToNoteInfo(h.freqHz || h.hz);
        if (ni.valid) ch[ni.pitchClass] += Math.pow(Number(h.mag || h.amplitude || 1), 2);
      }
      const mx = Math.max(...ch, 0);
      chromaInfo = {
        chroma: mx > 1e-12 ? ch.map((v) => Number((v / mx).toFixed(4))) : ch,
        energy: mx,
        flatness: 0.15,
        peakHz: Number(p2Frame.fundamentalHz || p2Frame.peakHz || 0),
        peakMag: mx,
      };
    } else if (Number(p2Frame.fundamentalHz) > 16) {
      const ni = frequencyToNoteInfo(p2Frame.fundamentalHz);
      const ch = new Array(12).fill(0);
      if (ni.valid) ch[ni.pitchClass] = 1.0;
      chromaInfo = { chroma: ch, energy: rms * rms, flatness: 0.08, peakHz: Number(p2Frame.fundamentalHz), peakMag: rms };
    } else {
      chromaInfo = { chroma: new Array(12).fill(0), energy: 0, flatness: 1.0, peakHz: 0, peakMag: 0 };
    }

    const isSilent = rms < 1e-4 && chromaInfo.energy < 1e-8;
    const activePitchClasses = chromaInfo.chroma.filter((v) => v >= 0.22).length;
    const isNoiseOrAmbiguous = !isSilent && (chromaInfo.flatness > 0.62 || activePitchClasses >= 8);

    const primaryHz = Number(p2Frame.fundamentalHz) > 16 ? Number(p2Frame.fundamentalHz) : chromaInfo.peakHz;
    const noteInfo = (isSilent || isNoiseOrAmbiguous)
      ? { valid: false, note: null, pitchClass: -1, pitchClassName: null, octave: null, midi: null, cents: 0, freqHz: 0 }
      : frequencyToNoteInfo(primaryHz);

    const noteConfidence = (isSilent || isNoiseOrAmbiguous || !noteInfo.valid)
      ? 0
      : Number(clamp(1.0 - chromaInfo.flatness * 0.9, 0.1, 0.99).toFixed(3));

    const chordHypotheses = (isSilent || isNoiseOrAmbiguous) ? [] : scoreChords(chromaInfo.chroma);
    const keyHypotheses = (isSilent || isNoiseOrAmbiguous) ? [] : scoreKeys(chromaInfo.chroma);

    let classification = 'SINGLE_NOTE';
    if (isSilent) classification = 'SILENT';
    else if (isNoiseOrAmbiguous) classification = 'NOISE_OR_AMBIGUOUS';
    else if (activePitchClasses >= 3 && chordHypotheses[0] && chordHypotheses[0].score >= 0.78) classification = 'CHORD_HYPOTHESIS';

    const result = {
      timestampMs: Number(p2Frame.timestampMs) || Date.now(),
      classification,
      ambiguous: isSilent || isNoiseOrAmbiguous,
      chromagram: chromaInfo.chroma,
      pitchClassNames: PITCH_CLASS_NAMES,
      note: noteInfo.note,
      pitchClass: noteInfo.pitchClass,
      octave: noteInfo.octave,
      cents: noteInfo.cents,
      freqHz: noteInfo.freqHz,
      confidence: noteConfidence,
      spectralFlatness: chromaInfo.flatness,
      chordHypotheses,
      keyHypotheses,
      topChord: chordHypotheses[0] ? chordHypotheses[0].label : null,
      topKey: keyHypotheses[0] ? keyHypotheses[0].key : null,
      probabilisticHypothesis: true,
      distinctFromAcousticTHD: true,
      disclaimer: 'PROBABILISTIC HYPOTHESIS (tonal) — explicitly distinct from deterministic acoustic THD.',
    };

    latestAnalysis = result;
    const histEntry = {
      timestampMs: result.timestampMs,
      classification: result.classification,
      note: result.note,
      topChord: result.topChord,
      topKey: result.topKey,
      confidence: result.confidence,
    };
    shortHistory.push(histEntry);
    if (shortHistory.length > shortLimit) shortHistory.shift();
    longHistory.push(histEntry);
    if (longHistory.length > longLimit) longHistory.shift();

    return result;
  }

  /**
   * Builds an original interactive 3D Tonal Spiral Map (5 octaves x 12 pitch classes in Three.js).
   */
  function createP4TonalSpiral3D(THREE) {
    const group = new THREE.Group();
    group.name = 'HA_E01_P4_3D_Tonal_Spiral_Map';

    const nodeMeshes = [];
    const spiralPts = [];
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x4b3a26, metalness: 0.82, roughness: 0.34 });
    const activeMat = new THREE.MeshStandardMaterial({
      color: 0x54ecff,
      emissive: new THREE.Color(0x4ae8ff),
      emissiveIntensity: 1.65,
      roughness: 0.18,
    });

    for (let oct = 0; oct < 5; oct += 1) {
      for (let pc = 0; pc < 12; pc += 1) {
        const ang = (pc / 12) * Math.PI * 2;
        const r = 1.65 - oct * 0.12;
        const y = (oct - 2) * 0.58 + (pc / 12) * 0.58;
        const x = Math.cos(ang) * r;
        const z = Math.sin(ang) * r;
        spiralPts.push(new THREE.Vector3(x, y, z));

        const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), baseMat.clone());
        sphere.position.set(x, y, z);
        sphere.userData = { pitchClass: pc, octave: oct + 2, name: `${PITCH_CLASS_NAMES[pc]}${oct + 2}` };
        group.add(sphere);
        nodeMeshes.push(sphere);
      }
    }

    const railGeo = new THREE.BufferGeometry().setFromPoints(spiralPts);
    const rail = new THREE.Line(railGeo, new THREE.LineBasicMaterial({ color: 0xe2bc6b, transparent: true, opacity: 0.65 }));
    group.add(rail);

    function updateFromTonal(analysis) {
      const chroma = (analysis && analysis.chromagram) || new Array(12).fill(0);
      for (let i = 0; i < nodeMeshes.length; i += 1) {
        const m = nodeMeshes[i];
        const energy = chroma[m.userData.pitchClass] || 0;
        const isPrimary = analysis && analysis.note === m.userData.name;
        const sc = 0.85 + energy * 0.85 + (isPrimary ? 0.45 : 0);
        m.scale.setScalar(sc);
        m.material.color.setHex(energy > 0.25 ? 0x54ecff : 0x5a4630);
        m.material.emissive.setHex(isPrimary ? 0xffd268 : (energy > 0.25 ? 0x38dcff : 0x000000));
        m.material.emissiveIntensity = isPrimary ? 1.85 : energy * 1.3;
      }
      group.rotation.y += 0.004;
    }

    return { group, nodeMeshes, activeMat, updateFromTonal };
  }

  /**
   * Renders the 12-class Chromagram & Tonal Spiral neatly onto a 2D HUD canvas.
   */
  function renderP4Spiral2D(canvas, analysis = latestAnalysis) {
    if (!canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#050a14';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const maxR = Math.min(w, h) * 0.36;
    const chroma = (analysis && analysis.chromagram) || new Array(12).fill(0);

    for (let pc = 0; pc < 12; pc += 1) {
      const ang = (pc / 12) * Math.PI * 2 - Math.PI * 0.5;
      const val = chroma[pc] || 0;
      const x = cx + Math.cos(ang) * maxR;
      const y = cy + Math.sin(ang) * maxR;
      ctx.beginPath();
      ctx.arc(x, y, 8 + val * 14, 0, Math.PI * 2);
      ctx.fillStyle = val > 0.35 ? `rgba(84,236,255,${0.35 + val * 0.65})` : 'rgba(226,188,107,0.22)';
      ctx.fill();
      ctx.strokeStyle = val > 0.35 ? '#ffe082' : 'rgba(84,236,255,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#eef6ff';
      ctx.font = '700 12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(PITCH_CLASS_NAMES[pc], x, y);
    }

    ctx.fillStyle = '#f8dea0';
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const label = analysis
      ? (analysis.ambiguous ? `${analysis.classification} (No false chord)` : `${analysis.note || '—'} · ${analysis.topChord || 'Single Pitch'} · ${analysis.topKey || ''}`)
      : 'P4 Tonal Observatory Ready';
    ctx.fillText(label, cx, 22);
  }

  /**
   * Built-in Deterministic Self-Test Suite verifying known single notes, triads,
   * modulations, detuned pitches, and ambiguous/noise inputs!
   */
  function runP4TonalSelfTests() {
    const sampleRate = 48000;
    const fftSize = 4096;
    const binHz = sampleRate / fftSize;
    const synthSpectrum = (freqs) => {
      const bins = new Float32Array(fftSize / 2);
      for (const [hz, amp] of freqs) {
        const k = Math.round(hz / binHz);
        if (k > 0 && k < bins.length) bins[k] += amp;
      }
      return bins;
    };

    // 1. Single Note A4 (440 Hz)
    const t1 = analyzeP2Frame({ rms: 0.5, sampleRate, fftSize, fundamentalHz: 440, spectrumBins: synthSpectrum([[440, 1.0], [880, 0.35]]) });
    const pass1 = t1.note === 'A4' && Math.abs(t1.cents) <= 5 && t1.confidence >= 0.8;

    // 2. C Major Triad (C4=261.63, E4=329.63, G4=392.00)
    const t2 = analyzeP2Frame({ rms: 0.6, sampleRate, fftSize, fundamentalHz: 261.63, spectrumBins: synthSpectrum([[261.63, 1.0], [329.63, 0.9], [392.0, 0.9]]) });
    const pass2 = t2.topChord === 'C major' && t2.probabilisticHypothesis === true && t2.distinctFromAcousticTHD === true;

    // 3. Modulation C Major -> G Major (G4=392.00, B4=493.88, D5=587.33)
    const t3 = analyzeP2Frame({ rms: 0.6, sampleRate, fftSize, fundamentalHz: 392.0, spectrumBins: synthSpectrum([[392.0, 1.0], [493.88, 0.9], [587.33, 0.9]]) });
    const pass3 = t3.topChord === 'G major' && shortHistory.length >= 3;

    // 4. Detuned A4 (+28 cents = 447.17 Hz)
    const t4 = analyzeP2Frame({ rms: 0.5, sampleRate, fftSize, fundamentalHz: 447.17, spectrumBins: synthSpectrum([[447.17, 1.0]]) });
    const pass4 = t4.note === 'A4' && t4.cents >= 24 && t4.cents <= 32;

    // 5. Ambiguous Broadband Noise & Silence
    const noiseBins = new Float32Array(fftSize / 2).fill(0.45);
    const t5Noise = analyzeP2Frame({ rms: 0.4, sampleRate, fftSize, spectrumBins: noiseBins });
    const t5Silent = analyzeP2Frame({ rms: 0.0, sampleRate, fftSize, spectrumBins: new Float32Array(fftSize / 2) });
    const pass5 = t5Noise.ambiguous === true && t5Noise.topChord === null && t5Silent.classification === 'SILENT';

    const results = [
      { id: 'SINGLE_NOTE_A4_440', pass: pass1, observed: { note: t1.note, cents: t1.cents, confidence: t1.confidence } },
      { id: 'C_MAJOR_TRIAD', pass: pass2, observed: { topChord: t2.topChord, probabilisticHypothesis: t2.probabilisticHypothesis } },
      { id: 'MODULATION_C_TO_G', pass: pass3, observed: { topChord: t3.topChord, historyLength: shortHistory.length } },
      { id: 'DETUNED_A4_PLUS_28C', pass: pass4, observed: { note: t4.note, cents: t4.cents } },
      { id: 'AMBIGUOUS_NOISE_AND_SILENCE', pass: pass5, observed: { noiseAmbiguous: t5Noise.ambiguous, silentClass: t5Silent.classification } },
    ];

    return {
      ok: results.every((r) => r.pass),
      passedCount: results.filter((r) => r.pass).length,
      totalCount: results.length,
      results,
    };
  }

  return {
    PITCH_CLASS_NAMES,
    analyzeP2Frame,
    createP4TonalSpiral3D,
    renderP4Spiral2D,
    runP4TonalSelfTests,
    getHistory: () => ({ short: shortHistory.slice(), long: longHistory.slice() }),
    getLatest: () => latestAnalysis,
  };
}

// ============================================================================
// P3 CREATIVE OBSERVATORY CONTROLLER (C01 K-OSMOS + C02 CYMATIK)
// ============================================================================

export function createP3CreativeObservatoryV11_5(opts = {}) {
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  const prefersReduced = isBrowser && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const state = {
    presetId: P3_PRESETS[0].id,
    geometryId: P3_PRESETS[0].geometry,
    paletteId: P3_PRESETS[0].palette,
    cameraPresetId: P3_PRESETS[0].camera,
    particleCount: P3_PRESETS[0].particles,
    reactivity: P3_PRESETS[0].reactivity,
    reducedMotion: Boolean(opts.reducedMotion ?? prefersReduced),
    micCaptureEnabled: false, // STRICT LAW: no mic capture by default!
    midiAvailable: false,
    midiLearningParam: null,
    midiBindings: {}, // ccNumber -> paramName
    recording: false,
    lastRecordingReport: null,
    lastMeasuredP2: { rms: 0, peak: 0, fundamentalHz: 0, spectralCentroidHz: 0, harmonicsCount: 0 },
    simTime: 0,
  };

  const snapshots = [];
  let mediaRecorder = null;
  let recordedChunks = [];
  let recordStartTs = 0;
  let recordMeta = null;
  let mountedCanvas = null;

  function applyPreset(presetId) {
    const p = P3_PRESETS.find((x) => x.id === presetId || x.name === presetId);
    if (!p) return null;
    state.presetId = p.id;
    state.geometryId = p.geometry;
    state.paletteId = p.palette;
    state.cameraPresetId = p.camera;
    state.particleCount = p.particles;
    state.reactivity = p.reactivity;
    return Object.assign({}, p);
  }

  function setGeometryFamily(geometryId) {
    if (!P3_GEOMETRY_FAMILIES.some((g) => g.id === geometryId)) return false;
    state.geometryId = geometryId;
    return true;
  }

  function setPalette(paletteId) {
    if (!P3_PALETTES.some((p) => p.id === paletteId)) return false;
    state.paletteId = paletteId;
    return true;
  }

  function setCameraPreset(cameraId) {
    if (!P3_CAMERA_ORBIT_PRESETS[cameraId]) return false;
    state.cameraPresetId = cameraId;
    return true;
  }

  function setReducedMotion(flag) {
    state.reducedMotion = Boolean(flag);
    return state.reducedMotion;
  }

  function updateFromP2Frame(p2Frame = {}) {
    state.lastMeasuredP2 = {
      rms: clamp(Number(p2Frame.rms) || 0, 0, 2),
      peak: clamp(Number(p2Frame.peak) || 0, 0, 2),
      fundamentalHz: Number(p2Frame.fundamentalHz) || 0,
      spectralCentroidHz: Number(p2Frame.spectralCentroidHz) || 0,
      harmonicsCount: Array.isArray(p2Frame.harmonics) ? p2Frame.harmonics.length : 0,
      timestampMs: Number(p2Frame.timestampMs) || Date.now(),
    };
    return state.lastMeasuredP2;
  }

  function saveSnapshot(label = '') {
    const snap = {
      id: `SNAP-${snapshots.length + 1}`,
      label: label || `${state.geometryId} · ${state.paletteId}`,
      savedAtUtc: new Date().toISOString(),
      presetId: state.presetId,
      geometryId: state.geometryId,
      paletteId: state.paletteId,
      cameraPresetId: state.cameraPresetId,
      particleCount: state.particleCount,
      reactivity: state.reactivity,
    };
    snapshots.push(snap);
    return snap;
  }

  function restoreSnapshot(snapId) {
    const snap = snapshots.find((s) => s.id === snapId);
    if (!snap) return null;
    state.presetId = snap.presetId;
    state.geometryId = snap.geometryId;
    state.paletteId = snap.paletteId;
    state.cameraPresetId = snap.cameraPresetId;
    state.particleCount = snap.particleCount;
    state.reactivity = snap.reactivity;
    return Object.assign({}, snap);
  }

  // --- Web MIDI Learn (graceful fallback when unavailable) ---
  async function initMidiLearn() {
    if (!isBrowser || !navigator || typeof navigator.requestMIDIAccess !== 'function') {
      state.midiAvailable = false;
      return { ok: false, midiAvailable: false, reason: 'WEB_MIDI_UNAVAILABLE' };
    }
    try {
      const access = await navigator.requestMIDIAccess();
      state.midiAvailable = true;
      for (const input of access.inputs.values()) {
        input.onmidimessage = (ev) => handleMidiMessage(ev.data);
      }
      return { ok: true, midiAvailable: true, inputsCount: access.inputs.size };
    } catch (err) {
      state.midiAvailable = false;
      return { ok: false, midiAvailable: false, reason: String(err && err.message ? err.message : err) };
    }
  }

  function armMidiLearn(paramName) {
    state.midiLearningParam = paramName ? String(paramName) : null;
    return state.midiLearningParam;
  }

  function bindMidiCC(ccNumber, paramName) {
    state.midiBindings[Number(ccNumber)] = String(paramName);
    return Object.assign({}, state.midiBindings);
  }

  function handleMidiMessage(data) {
    if (!data || data.length < 3) return null;
    const status = data[0] & 0xf0;
    const cc = data[1];
    const val = data[2] / 127.0;
    if (status !== 0xb0) return null; // Control Change
    if (state.midiLearningParam) {
      state.midiBindings[cc] = state.midiLearningParam;
      const bound = state.midiLearningParam;
      state.midiLearningParam = null;
      return { learned: true, cc, param: bound };
    }
    const target = state.midiBindings[cc];
    if (target === 'reactivity') state.reactivity = Number((0.4 + val * 1.4).toFixed(2));
    else if (target === 'geometry') setGeometryFamily(P3_GEOMETRY_FAMILIES[Math.min(11, Math.floor(val * 12))].id);
    else if (target === 'palette') setPalette(P3_PALETTES[Math.min(10, Math.floor(val * 11))].id);
    return { cc, value: val, target: target || null };
  }

  // --- Fullscreen Clean Output & MediaRecorder Canvas Recording ---
  async function enterFullscreen(el = mountedCanvas) {
    if (!isBrowser || !el || typeof el.requestFullscreen !== 'function') return false;
    try { await el.requestFullscreen(); return true; } catch (_) { return false; }
  }

  async function exitFullscreen() {
    if (!isBrowser || !document.fullscreenElement || typeof document.exitFullscreen !== 'function') return false;
    try { await document.exitFullscreen(); return true; } catch (_) { return false; }
  }

  function startRecording(canvas = mountedCanvas, fps = 30) {
    if (!isBrowser || !canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      return { ok: false, reason: 'MEDIA_RECORDER_UNAVAILABLE' };
    }
    const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    const stream = canvas.captureStream(fps);
    recordedChunks = [];
    recordStartTs = performance.now();
    recordMeta = { width: canvas.width, height: canvas.height, fps, mimeType: mimeType || 'video/webm' };
    mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
    };
    mediaRecorder.start(250);
    state.recording = true;
    return { ok: true, recording: true, ...recordMeta };
  }

  function stopRecording() {
    if (!mediaRecorder || !state.recording) {
      return Promise.resolve({ ok: false, reason: 'NOT_RECORDING' });
    }
    return new Promise((resolve) => {
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: (recordMeta && recordMeta.mimeType) || 'video/webm' });
        const report = {
          ok: true,
          width: recordMeta ? recordMeta.width : 0,
          height: recordMeta ? recordMeta.height : 0,
          fps: recordMeta ? recordMeta.fps : 0,
          codec: recordMeta ? recordMeta.mimeType : 'video/webm',
          bytes: blob.size,
          durationMs: Math.round(performance.now() - recordStartTs),
          blob,
        };
        state.recording = false;
        state.lastRecordingReport = { width: report.width, height: report.height, fps: report.fps, codec: report.codec, bytes: report.bytes, durationMs: report.durationMs };
        resolve(report);
      };
      mediaRecorder.stop();
    });
  }

  // --- Three.js P3 Particle Field + Volumetric Shader Backdrop ---
  function createP3SceneGroup(THREE) {
    const group = new THREE.Group();
    group.name = 'HA_E01_P3_Creative_Observatory';

    // Volumetric Shader Backdrop driven strictly from measured P2 RMS & centroid
    const backdropUniforms = {
      uTime: { value: 0 },
      uRms: { value: 0 },
      uPrimary: { value: new THREE.Color('#54ecff') },
      uSecondary: { value: new THREE.Color('#e2bc6b') },
    };
    const backdropMat = new THREE.ShaderMaterial({
      uniforms: backdropUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform float uTime; uniform float uRms; uniform vec3 uPrimary; uniform vec3 uSecondary;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          float ring = sin(r * 14.0 - uTime * 2.0) * 0.5 + 0.5;
          vec3 col = mix(uSecondary, uPrimary, ring) * (0.14 + uRms * 0.48);
          float alpha = smoothstep(1.0, 0.15, r) * (0.22 + uRms * 0.35);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), backdropMat);
    backdrop.position.z = -2.2;
    group.add(backdrop);

    // Particle Field (up to 960 harmonic particles positioned by active geometry family!)
    const maxPts = 960;
    const posArr = new Float32Array(maxPts * 3);
    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const ptMat = new THREE.PointsMaterial({ color: 0x54ecff, size: 0.065, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false });
    const points = new THREE.Points(ptGeo, ptMat);
    group.add(points);

    function step(dt = 1 / 60) {
      const speedScale = state.reducedMotion ? 0.15 : 1.0;
      state.simTime += dt * speedScale;
      const t = state.simTime;
      const rms = state.lastMeasuredP2.rms * state.reactivity;
      const pal = P3_PALETTES.find((x) => x.id === state.paletteId) || P3_PALETTES[0];
      const geom = P3_GEOMETRY_FAMILIES.find((x) => x.id === state.geometryId) || P3_GEOMETRY_FAMILIES[0];
      const m1 = geom.modes[0];
      const m2 = geom.modes[1];

      backdropUniforms.uTime.value = t;
      backdropUniforms.uRms.value = rms;
      backdropUniforms.uPrimary.value.set(pal.primary);
      backdropUniforms.uSecondary.value.set(pal.secondary);
      ptMat.color.set(pal.primary);

      const n = Math.min(maxPts, state.particleCount);
      for (let i = 0; i < n; i += 1) {
        const u = (i / n) * Math.PI * 2;
        const v = ((i * 1.6180339) % 1) * Math.PI;
        const rBase = 1.6 + Math.sin(u * m1 + t) * Math.cos(v * m2) * (0.28 + rms * 0.65);
        posArr[i * 3] = Math.cos(u * (m1 * 0.5)) * Math.sin(v) * rBase;
        posArr[i * 3 + 1] = Math.cos(v) * rBase * (geom.category === 'CYMATIK' ? 0.45 : 0.9);
        posArr[i * 3 + 2] = Math.sin(u * (m2 * 0.5)) * Math.sin(v) * rBase;
      }
      ptGeo.setDrawRange(0, n);
      ptGeo.attributes.position.needsUpdate = true;
      points.rotation.y = t * (P3_CAMERA_ORBIT_PRESETS[state.cameraPresetId]?.autoSpeed || 0.15);
    }

    step(0);
    return { group, points, backdrop, step };
  }

  function mountP3Canvas(canvas) {
    mountedCanvas = canvas;
    return Boolean(canvas);
  }

  return {
    P3_GEOMETRY_FAMILIES,
    P3_PALETTES,
    P3_PRESETS,
    P3_CAMERA_ORBIT_PRESETS,
    applyPreset,
    setGeometryFamily,
    setPalette,
    setCameraPreset,
    setReducedMotion,
    updateFromP2Frame,
    saveSnapshot,
    restoreSnapshot,
    listSnapshots: () => snapshots.slice(),
    initMidiLearn,
    armMidiLearn,
    bindMidiCC,
    handleMidiMessage,
    mountP3Canvas,
    enterFullscreen,
    exitFullscreen,
    startRecording,
    stopRecording,
    createP3SceneGroup,
    getState: () => Object.assign({}, state, {
      geometryCount: P3_GEOMETRY_FAMILIES.length,
      paletteCount: P3_PALETTES.length,
      presetCount: P3_PRESETS.length,
      snapshotsCount: snapshots.length,
    }),
  };
}

/**
 * Combined factory mounting both P3 Creative Observatory & P4 Tonal Observatory cleanly.
 */
export function createP3P4ObservatoriesV11_5(opts = {}) {
  const p3 = createP3CreativeObservatoryV11_5(opts);
  const p4 = createP4TonalObservatoryV11_5(opts);
  return {
    p3,
    p4,
    updateFromP2Frame: (frame) => ({
      p3: p3.updateFromP2Frame(frame),
      p4: p4.analyzeP2Frame(frame),
    }),
    runSelfTests: () => p4.runP4TonalSelfTests(),
    getAuditSummary: () => ({
      p3GeometryFamiliesCount: P3_GEOMETRY_FAMILIES.length,
      p3PalettesCount: P3_PALETTES.length,
      p3PresetsCount: P3_PRESETS.length,
      micCaptureByDefault: p3.getState().micCaptureEnabled,
      p4SelfTests: p4.runP4TonalSelfTests(),
    }),
  };
}

export default {
  P3_GEOMETRY_FAMILIES,
  P3_PALETTES,
  P3_PRESETS,
  P3_CAMERA_ORBIT_PRESETS,
  PITCH_CLASS_NAMES,
  frequencyToNoteInfo,
  computeChromagramFromSpectrum,
  createP3CreativeObservatoryV11_5,
  createP4TonalObservatoryV11_5,
  createP3P4ObservatoriesV11_5,
};
