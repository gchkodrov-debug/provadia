/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 v11.5.0-rc1
 * Real-Time Event-Synchronized Mechanical Sound Engine + Separate Scientific Sonification
 *
 * Pure ES Module · Zero external dependencies · 100% offline procedural WebAudio.
 * Addresses Examination 032 Finding #6 & Station #10 (Sound):
 *   - Strictly separates CINEMATIC_MECHANICAL cues from SCIENTIFIC_SONIFICATION.
 *   - Records every triggered sound event into a timestamped `audioEventsLog` for
 *     independent automated verification (even in headless/muted environments).
 */

export const SOUND_ENGINE_VERSION = 'v11.5.0-rc1';

export const LIVE_SOUND_CUES = Object.freeze([
  'activate_cascade',
  'hatch_open',
  'hatch_close',
  'cartridge_emerge',
  'cartridge_retract',
  'hologram_ignite',
  'crown_telescoping',
  'iris_open',
  'iris_close',
  'clockwork_tick',
  'station_select',
  'coin_chime',
]);

export function createLiveSoundEngineV11_5(options = {}) {
  const maxLogEntries = Number(options.maxLogEntries) || 500;
  let audioCtx = null;
  let masterGainNode = null;
  let cinematicGainNode = null;
  let scientificGainNode = null;

  const state = {
    version: SOUND_ENGINE_VERSION,
    muted: Boolean(options.muted ?? false),
    cinematicEnabled: options.cinematicEnabled !== false,
    scientificSonificationEnabled: Boolean(options.scientificSonificationEnabled ?? false), // OFF by default (Station #10 separation)
    cinematicVolume: typeof options.cinematicVolume === 'number' ? options.cinematicVolume : 0.42,
    scientificVolume: typeof options.scientificVolume === 'number' ? options.scientificVolume : 0.28,
    seqCounter: 0,
  };

  const audioEventsLog = [];

  function ensureAudioContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      try {
        audioCtx = new AudioCtx();
        masterGainNode = audioCtx.createGain();
        cinematicGainNode = audioCtx.createGain();
        scientificGainNode = audioCtx.createGain();
        cinematicGainNode.connect(masterGainNode);
        scientificGainNode.connect(masterGainNode);
        masterGainNode.connect(audioCtx.destination);
        syncGains();
      } catch {
        audioCtx = null;
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume().catch(() => {}); } catch { /* headless/autoplay */ }
    }
    return audioCtx;
  }

  function syncGains() {
    if (!audioCtx || !masterGainNode) return;
    const now = audioCtx.currentTime;
    masterGainNode.gain.setTargetAtTime(state.muted ? 0.0 : 1.0, now, 0.015);
    if (cinematicGainNode) {
      cinematicGainNode.gain.setTargetAtTime(state.cinematicEnabled ? state.cinematicVolume : 0.0, now, 0.015);
    }
    if (scientificGainNode) {
      scientificGainNode.gain.setTargetAtTime(state.scientificSonificationEnabled ? state.scientificVolume : 0.0, now, 0.015);
    }
  }

  function logEvent({ cue, channel, stationId = null, phase = null, durationMs = 120, audible = false, metadata = {} }) {
    state.seqCounter += 1;
    const entry = {
      seq: state.seqCounter,
      eventId: `ha_snd_${Date.now()}_${state.seqCounter}`,
      cue,
      channel,
      stationId,
      phase,
      audioContextState: audioCtx ? audioCtx.state : 'UNINITIALIZED',
      audible,
      cinematicEnabled: state.cinematicEnabled,
      scientificSonificationEnabled: state.scientificSonificationEnabled,
      muted: state.muted,
      durationMs,
      metadata,
      timestampUtc: new Date().toISOString(),
      perfNowMs: typeof performance !== 'undefined' ? Number(performance.now().toFixed(2)) : 0,
    };
    audioEventsLog.push(entry);
    if (audioEventsLog.length > maxLogEntries) {
      audioEventsLog.splice(0, audioEventsLog.length - maxLogEntries);
    }
    return entry;
  }

  function synthOsc({ ctx, dest, type = 'sine', freqStart, freqEnd = null, startOffset = 0, duration = 0.25, gain = 0.2 }) {
    const t0 = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t0);
    if (freqEnd !== null && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.018, duration * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(dest);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function triggerMechanicalCue(cueName, meta = {}) {
    const cue = String(cueName || 'station_select');
    const ctx = state.cinematicEnabled && !state.muted ? ensureAudioContext() : audioCtx;
    const canSound = Boolean(ctx && ctx.state === 'running' && state.cinematicEnabled && !state.muted && cinematicGainNode);
    let durationMs = 220;

    if (canSound) {
      try {
        switch (cue) {
          case 'activate_cascade':
            durationMs = 950;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'triangle', freqStart: 140, freqEnd: 82, startOffset: 0, duration: 0.16, gain: 0.34 });
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 440, freqEnd: 660, startOffset: 0.12, duration: 0.45, gain: 0.18 });
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 880, freqEnd: 1320, startOffset: 0.24, duration: 0.65, gain: 0.12 });
            break;
          case 'hatch_open':
            durationMs = 280;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'triangle', freqStart: 165, freqEnd: 105, startOffset: 0, duration: 0.12, gain: 0.28 });
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 1180, freqEnd: 920, startOffset: 0.04, duration: 0.18, gain: 0.10 });
            break;
          case 'hatch_close':
            durationMs = 220;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'triangle', freqStart: 120, freqEnd: 74, startOffset: 0, duration: 0.14, gain: 0.26 });
            break;
          case 'cartridge_emerge':
            durationMs = 340;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 240, freqEnd: 390, startOffset: 0, duration: 0.32, gain: 0.14 });
            break;
          case 'cartridge_retract':
            durationMs = 300;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 360, freqEnd: 210, startOffset: 0, duration: 0.28, gain: 0.12 });
            break;
          case 'hologram_ignite':
            durationMs = 620;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 880, freqEnd: 880, startOffset: 0, duration: 0.55, gain: 0.12 });
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 1318.5, freqEnd: 1318.5, startOffset: 0.05, duration: 0.52, gain: 0.08 });
            break;
          case 'crown_telescoping':
            durationMs = 700;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'triangle', freqStart: 185, freqEnd: 320, startOffset: 0, duration: 0.65, gain: 0.18 });
            break;
          case 'iris_open':
            durationMs = 880;
            for (let b = 0; b < 8; b += 1) {
              synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 620 + b * 65, freqEnd: 540 + b * 55, startOffset: b * 0.065, duration: 0.09, gain: 0.08 });
            }
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 528, freqEnd: 528, startOffset: 0.45, duration: 0.42, gain: 0.16 });
            break;
          case 'iris_close':
            durationMs = 560;
            for (let b = 0; b < 8; b += 1) {
              synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 1080 - b * 65, freqEnd: 920 - b * 55, startOffset: b * 0.055, duration: 0.08, gain: 0.07 });
            }
            break;
          case 'coin_chime':
            durationMs = 900;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 528, freqEnd: 528, startOffset: 0, duration: 0.85, gain: 0.18 });
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 792, freqEnd: 792, startOffset: 0.02, duration: 0.72, gain: 0.10 });
            break;
          case 'clockwork_tick':
            durationMs = 45;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 2860, freqEnd: 2400, startOffset: 0, duration: 0.03, gain: 0.05 });
            break;
          default:
            durationMs = 180;
            synthOsc({ ctx, dest: cinematicGainNode, type: 'sine', freqStart: 660, freqEnd: 880, startOffset: 0, duration: 0.16, gain: 0.10 });
            break;
        }
      } catch { /* non-fatal */ }
    }

    return logEvent({
      cue,
      channel: 'CINEMATIC_MECHANICAL',
      stationId: meta.stationId ?? null,
      phase: meta.phase ?? null,
      durationMs,
      audible: canSound,
      metadata: meta,
    });
  }

  function playScientificProbe({ fundamentalHz = 440, confidence = 0.9, rmsDbfs = -20 } = {}) {
    const freq = Math.min(4000, Math.max(55, Number(fundamentalHz) || 440));
    const ctx = state.scientificSonificationEnabled && !state.muted ? ensureAudioContext() : audioCtx;
    const canSound = Boolean(ctx && ctx.state === 'running' && state.scientificSonificationEnabled && !state.muted && scientificGainNode);
    if (canSound) {
      try {
        synthOsc({ ctx, dest: scientificGainNode, type: 'sine', freqStart: freq, freqEnd: freq, startOffset: 0, duration: 0.28, gain: 0.18 });
      } catch { /* non-fatal */ }
    }
    return logEvent({
      cue: 'scientific_probe_tone',
      channel: 'SCIENTIFIC_SONIFICATION',
      durationMs: 280,
      audible: canSound,
      metadata: { fundamentalHz: freq, confidence, rmsDbfs },
    });
  }

  function setMuted(val) {
    state.muted = Boolean(val);
    syncGains();
    return state.muted;
  }

  function setCinematicEnabled(val) {
    state.cinematicEnabled = Boolean(val);
    syncGains();
    return state.cinematicEnabled;
  }

  function setScientificSonificationEnabled(val) {
    state.scientificSonificationEnabled = Boolean(val);
    syncGains();
    return state.scientificSonificationEnabled;
  }

  function getAudioEventsLog() {
    return audioEventsLog.slice();
  }

  function clearAudioEventsLog() {
    audioEventsLog.length = 0;
  }

  function getAuditState() {
    return {
      version: SOUND_ENGINE_VERSION,
      muted: state.muted,
      cinematicEnabled: state.cinematicEnabled,
      scientificSonificationEnabled: state.scientificSonificationEnabled,
      channelsStrictlySeparated: true,
      audioContextState: audioCtx ? audioCtx.state : 'UNINITIALIZED',
      eventsLoggedCount: audioEventsLog.length,
      recentEvents: audioEventsLog.slice(-15),
    };
  }

  const api = {
    SOUND_ENGINE_VERSION,
    LIVE_SOUND_CUES,
    unlock: ensureAudioContext,
    triggerMechanicalCue,
    playScientificProbe,
    setMuted,
    setCinematicEnabled,
    setScientificSonificationEnabled,
    getAudioEventsLog,
    clearAudioEventsLog,
    getAuditState,
  };

  if (typeof window !== 'undefined') {
    window.__HA_E01_SOUND_ENGINE__ = api;
  }
  return api;
}
