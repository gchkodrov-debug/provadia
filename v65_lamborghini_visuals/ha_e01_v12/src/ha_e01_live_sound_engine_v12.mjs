/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 (v12.0.0-rc1)
 * Live Procedural Mechanical Sound Engine & -22.90 LUFS Observatory Soundscape
 * Strictly separates Cinematic Mechanical Audio from Scientific Sonification (OFF by default).
 * Enforces SE10 immediate mute-stop across all WebAudio nodes, HTMLAudioElements, and speechSynthesis.
 */

export class HaE01LiveSoundEngine {
  constructor() {
    this.ctx = null;
    this.cinematicEnabled = true;
    this.scientificSonificationEnabled = false; // strictly OFF by default
    this.masterMuted = false;
    this.soundscapeAudio = null;
    this.activeNodes = new Set();
    this.sonificationOsc = null;
    this.audioEventsLog = [];
  }

  ensureContext() {
    if (!this.ctx && typeof globalThis.AudioContext !== 'undefined') {
      this.ctx = new globalThis.AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  logCue(cueType, detail = {}) {
    const entry = {
      timestampIso: new Date().toISOString(),
      cueType,
      cinematicEnabled: this.cinematicEnabled,
      scientificSonificationEnabled: this.scientificSonificationEnabled,
      ...detail
    };
    this.audioEventsLog.push(entry);
    if (this.audioEventsLog.length > 150) this.audioEventsLog.shift();
    return entry;
  }

  triggerMechanicalCue(cueName = 'hatch_slide') {
    this.logCue('CINEMATIC_MECHANICAL_CUE', { cueName });
    if (this.masterMuted || !this.cinematicEnabled) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const freqs = {
      activate_chime: [220, 440, 0.35],
      hatch_slide: [148, 96, 0.18],
      cartridge_lock: [310, 520, 0.12],
      iris_aperture: [110, 165, 0.28],
      retract_seal: [240, 110, 0.24]
    };
    const [fStart, fEnd, dur] = freqs[cueName] || [180, 140, 0.15];
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, fEnd), now + dur);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ctx.destination);
    this.activeNodes.add(osc);
    osc.onended = () => this.activeNodes.delete(osc);
    osc.start(now);
    osc.stop(now + dur + 0.02);
    return true;
  }

  toggleObservatorySoundscape(play = true) {
    if (!play || this.masterMuted || !this.cinematicEnabled) {
      if (this.soundscapeAudio) {
        this.soundscapeAudio.pause();
        this.soundscapeAudio.currentTime = 0;
      }
      this.logCue('SOUNDSCAPE_STOP', { targetLufs: -22.90 });
      return false;
    }
    if (typeof globalThis.Audio !== 'undefined') {
      if (!this.soundscapeAudio) {
        this.soundscapeAudio = new globalThis.Audio('./assets/audio/ha_e01_v12_observatory_soundscape_42s.mp3');
        this.soundscapeAudio.loop = true;
      }
      this.soundscapeAudio.play().catch(() => {});
      this.logCue('SOUNDSCAPE_START', { src: './assets/audio/ha_e01_v12_observatory_soundscape_42s.mp3', targetLufs: -22.90 });
      return true;
    }
    return false;
  }

  setScientificSonification(enabled, freqHz = 220) {
    this.scientificSonificationEnabled = Boolean(enabled);
    this.logCue('SCIENTIFIC_SONIFICATION_TOGGLE', { enabled: this.scientificSonificationEnabled, freqHz });
    if (!this.scientificSonificationEnabled || this.masterMuted) {
      if (this.sonificationOsc) {
        try { this.sonificationOsc.stop(); } catch (_) {}
        this.sonificationOsc.disconnect();
        this.sonificationOsc = null;
      }
      return false;
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (!this.sonificationOsc) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(Math.max(40, Math.min(4000, freqHz || 220)), ctx.currentTime);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      this.sonificationOsc = osc;
    } else {
      this.sonificationOsc.frequency.setValueAtTime(Math.max(40, Math.min(4000, freqHz || 220)), ctx.currentTime);
    }
    return true;
  }

  muteAndStopAllImmediately(extraStopCallback = null) {
    this.masterMuted = true;
    if (this.soundscapeAudio) {
      this.soundscapeAudio.pause();
      this.soundscapeAudio.currentTime = 0;
    }
    if (this.sonificationOsc) {
      try { this.sonificationOsc.stop(); } catch (_) {}
      this.sonificationOsc.disconnect();
      this.sonificationOsc = null;
    }
    for (const node of this.activeNodes) {
      try { node.stop(); } catch (_) {}
      try { node.disconnect(); } catch (_) {}
    }
    this.activeNodes.clear();
    if (globalThis.speechSynthesis) {
      try { globalThis.speechSynthesis.cancel(); } catch (_) {}
    }
    if (typeof extraStopCallback === 'function') extraStopCallback();
    this.logCue('SE10_IMMEDIATE_MUTE_STOP_ALL', { activeNodesRemaining: 0 });
    return { stopped: true, activeNodesRemaining: 0 };
  }
}
