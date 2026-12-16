/**
 * PROVADIA OPERATION IMPERIAL ARCHIPELAGO (v33.0.0-rc1)
 * PROCEDURAL ENVIRONMENTAL WEBAUDIO SOUNDSCAPE ENGINE ($0.00, Zero External Audio Files)
 * Muted by default (§11/Accessibility), auto-suspends on hidden tab, full teardown on island swap.
 */

const PROFILES = {
  ocean_citadel:      { filterFreq: 380, q: 1.4, baseHz: 110, chord: [146.8, 220.0, 293.7], gain: 0.08 },
  underwater_reef:    { filterFreq: 210, q: 2.2, baseHz: 82.4, chord: [164.8, 246.9, 329.6], gain: 0.07 },
  underwater_bells:   { filterFreq: 190, q: 2.6, baseHz: 73.4, chord: [146.8, 220.0, 293.7], gain: 0.07 },
  sky_wind_chimes:    { filterFreq: 680, q: 1.8, baseHz: 196.0, chord: [293.7, 392.0, 587.3], gain: 0.06 },
  polar_wind:         { filterFreq: 520, q: 2.5, baseHz: 130.8, chord: [261.6, 329.6, 493.9], gain: 0.06 },
  desert_harmonic:    { filterFreq: 420, q: 1.6, baseHz: 110.0, chord: [164.8, 220.0, 277.2], gain: 0.06 },
  oasis_fountain:     { filterFreq: 740, q: 1.1, baseHz: 146.8, chord: [220.0, 277.2, 329.6], gain: 0.06 },
  crystal_chime:      { filterFreq: 860, q: 2.1, baseHz: 220.0, chord: [329.6, 440.0, 659.3], gain: 0.05 },
  elven_chimes:       { filterFreq: 780, q: 2.0, baseHz: 196.0, chord: [246.9, 370.0, 493.9], gain: 0.05 },
  default:            { filterFreq: 450, q: 1.5, baseHz: 130.8, chord: [196.0, 261.6, 392.0], gain: 0.06 },
};

export class ProvadiaArchipelagoAudioV33 {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.nodes = [];
    this.muted = true; // Strictly muted by default!
    this.currentProfile = 'default';
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden) this.ctx.suspend().catch(() => {});
        else if (!this.muted) this.ctx.resume().catch(() => {});
      });
    }
  }

  _ensureCtx() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.ctx.destination);
    return this.ctx;
  }

  stopProfile() {
    for (const n of this.nodes) {
      try { if (n.stop) n.stop(); } catch (_) {}
      try { n.disconnect(); } catch (_) {}
    }
    this.nodes = [];
  }

  setProfile(profileName) {
    this.currentProfile = PROFILES[profileName] ? profileName : 'default';
    if (this.muted) return;
    this._startCurrentProfile();
  }

  _startCurrentProfile() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this.stopProfile();
    const p = PROFILES[this.currentProfile] || PROFILES.default;

    // Pink-ish filtered ocean/wind noise buffer
    const bufLen = ctx.sampleRate * 2;
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.5;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = p.filterFreq;
    filter.Q.value = p.q;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = p.gain;
    noiseSrc.connect(filter).connect(noiseGain).connect(this.masterGain);
    noiseSrc.start();
    this.nodes.push(noiseSrc, filter, noiseGain);

    // Soft harmonic ambient pad
    for (const freq of p.chord) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = 0.014;
      osc.connect(g).connect(this.masterGain);
      osc.start();
      this.nodes.push(osc, g);
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
      }
      return true;
    }
    const ctx = this._ensureCtx();
    if (!ctx) return true;
    ctx.resume().catch(() => {});
    if (!this.nodes.length) this._startCurrentProfile();
    this.masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.25);
    return false;
  }

  playHarmonicNote(freq = 440) {
    if (this.muted) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.12, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    osc.connect(g).connect(this.masterGain);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
  }

  dispose() {
    this.stopProfile();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
