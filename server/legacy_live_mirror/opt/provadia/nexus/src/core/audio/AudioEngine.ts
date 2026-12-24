/**
 * NEXUS — Audio Engine
 *
 * Every sound is synthesised at runtime with the Web Audio API. No samples, no
 * network requests, no licensing, ~0 KB of assets.
 *
 * Architecture:
 *
 *   [pad voices] ──┐
 *   [ui voices]  ──┼──► bus ──► compressor ──► master ──► destination
 *                  └──► convolver (procedural IR) ──┘
 *
 * The ambient bed is a slowly-detuning stack of sine partials through a
 * breathing low-pass — a synth pad, not a loop, so it never repeats.
 *
 * No voice. No speech. Only ambience and confirmation tones.
 *
 * Idle cost: a running AudioContext renders every 2.7ms whether or not
 * anything is audible, and the reverb convolves a 3-second tail on top. So
 * the ambient bed can be switched off (Assistant mode and the Saver power
 * profile do), and once nothing has sounded for IDLE_SUSPEND_MS — no bed, no
 * tone, no voice, no music — the context is suspended outright. The next
 * sound wakes it; sticky user activation lets that happen without a click.
 */

export type UISound =
  | 'hover'
  | 'select'
  | 'expand'
  | 'collapse'
  | 'grab'
  | 'drop'
  | 'rotate'
  | 'freeze'
  | 'resume'
  | 'boot'
  | 'acquire'
  | 'lost'
  | 'reserved'
  | 'transform'
  | 'coalesce'
  | 'embody'
  | 'disperse';

interface Voice {
  osc: OscillatorNode[];
  gain: GainNode;
  lfo?: OscillatorNode;
}

const IDLE_SUSPEND_MS = 30_000;

/** Pentatonic-ish set in a low register — always consonant, never resolves. */
const PAD_PARTIALS = [55, 82.41, 110, 164.81, 220, 329.63];

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverb: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private padVoices: Voice[] = [];
  private padGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;

  private _enabled = false;
  private _volume = 0.55;
  /** Unlocked by a user gesture at least once. */
  private started = false;
  /** Whether the ambient bed should play, and whether it is. */
  private ambientWanted = true;
  private ambientOn = false;
  private ambientStopTimer: ReturnType<typeof setTimeout> | null = null;
  /** Suspended by us for idleness — distinct from a browser suspension. */
  private idleSuspended = false;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private lastSoundAt = 0;
  /** Things that need the context running though the engine can't see them — music. */
  private holds = new Set<string>();

  /* ---- Phase 2: spatial voice output ---------------------------------
     NEXUS's voice is a separate signal path from the UI layer: it gets its
     own panner (so the voice arrives from the centre of the room rather than
     from nowhere), its own analyser (so the scene can react to speech
     amplitude), and its own gain (so it can be cut instantly on barge-in
     without touching the ambient bed). */
  private voiceGain: GainNode | null = null;
  private voicePanner: PannerNode | null = null;
  private voiceAnalyser: AnalyserNode | null = null;
  private voiceSources = new Set<AudioBufferSourceNode>();
  private voiceLevelData: Uint8Array | null = null;
  private _voiceLevel = 0;
  /** Music shares the spatial panner but keeps its own level. */
  private musicGain: GainNode | null = null;

  get enabled() {
    return this._enabled;
  }

  get volume() {
    return this._volume;
  }

  get isRunning() {
    return this.ctx?.state === 'running';
  }

  /**
   * A background tab or a device sleep can hand the context back suspended.
   * Revives one the user already unlocked; never starts audio on its own.
   */
  reviveIfSuspended() {
    if (!this._enabled || this.idleSuspended || this.ctx?.state !== 'suspended') return;
    void this.ctx.resume().catch(() => {
      /* Needs a gesture — the next click or key will bring it back. */
    });
  }

  /** Must be called from a user gesture — browsers require it. */
  async resume(): Promise<boolean> {
    try {
      if (!this.ctx) this.build();
      if (this.ctx?.state === 'suspended') await this.ctx.resume();
      this.idleSuspended = false;
      if (!this.started) {
        this.started = true;
        if (this.ambientWanted) this.startAmbient();
      }
      this._enabled = true;
      this.applyVolume(0.9);
      this.touch();
      return true;
    } catch {
      return false;
    }
  }

  setEnabled(on: boolean) {
    this._enabled = on;
    if (on) this.touch();
    this.applyVolume(0.35);
    // Muted: nothing can be heard, so stop rendering once the fade is done.
    if (!on) this.scheduleIdle(600);
  }

  /** The ambient bed — off in Assistant mode and on the Saver profile. */
  setAmbient(on: boolean) {
    this.ambientWanted = on;
    if (!this.ctx || !this.started) return;
    if (on && !this.ambientOn) {
      this.touch();
      if (this.ambientStopTimer) {
        clearTimeout(this.ambientStopTimer);
        this.ambientStopTimer = null;
        this.teardownAmbient();
      }
      this.startAmbient();
    } else if (!on && this.ambientOn) {
      this.stopAmbient();
    }
  }

  /**
   * Keep the context running for something the engine doesn't schedule
   * itself — the music player holds it while a track plays.
   */
  hold(reason: string, on: boolean) {
    if (on) {
      this.holds.add(reason);
      this.touch();
    } else {
      this.holds.delete(reason);
      this.scheduleIdle();
    }
  }

  /** Something is about to sound: make sure the context is running. */
  private touch() {
    this.lastSoundAt = performance.now();
    const ctx = this.ctx;
    if (ctx && this.started && ctx.state === 'suspended' && (this.idleSuspended || this._enabled)) {
      this.idleSuspended = false;
      void ctx.resume().catch(() => {
        /* needs a gesture after all — the next click brings it back */
      });
    }
    this.scheduleIdle();
  }

  private scheduleIdle(delay = IDLE_SUSPEND_MS) {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      this.idleTimer = null;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const audible = this._enabled && (this.ambientOn || this.voiceSources.size > 0);
      const quietFor = performance.now() - this.lastSoundAt;
      if (this.holds.size || audible || (this._enabled && quietFor < IDLE_SUSPEND_MS - 50)) {
        this.scheduleIdle();
        return;
      }
      this.idleSuspended = true;
      void ctx.suspend().catch(() => {
        this.idleSuspended = false;
      });
    }, delay);
  }

  setVolume(v: number) {
    this._volume = Math.max(0, Math.min(1, v));
    this.applyVolume(0.2);
  }

  private applyVolume(ramp: number) {
    if (!this.master || !this.ctx) return;
    const target = this._enabled ? this._volume : 0;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(1e-4, this.master.gain.value), now);
    this.master.gain.linearRampToValueAtTime(Math.max(1e-4, target), now + ramp);
  }

  /* ---------------------------------------------------------------- */
  /* Graph construction                                                */
  /* ---------------------------------------------------------------- */

  private build() {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;

    const ctx = new Ctor({ latencyHint: 'interactive' });
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0.0001;

    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -20;
    this.compressor.knee.value = 22;
    this.compressor.ratio.value = 8;
    this.compressor.attack.value = 0.004;
    this.compressor.release.value = 0.22;

    this.bus = ctx.createGain();
    this.bus.gain.value = 1;

    // Procedural reverb: exponentially decaying noise, slightly stereo-decorrelated.
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.makeImpulse(ctx, 3.1, 2.6);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.32;

    this.bus.connect(this.compressor);
    this.bus.connect(this.reverbSend);
    this.reverbSend.connect(this.reverb);
    this.reverb.connect(this.compressor);
    this.compressor.connect(this.master);
    this.master.connect(ctx.destination);
  }

  private makeImpulse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(rate * duration));
    const buffer = ctx.createBuffer(2, length, rate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Slight pre-delay shaping gives the tail a "large room" feel.
        const env = Math.pow(1 - t, decay) * (t < 0.008 ? t / 0.008 : 1);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return buffer;
  }

  /* ---------------------------------------------------------------- */
  /* Ambient pad                                                       */
  /* ---------------------------------------------------------------- */

  private startAmbient() {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;

    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0.0001;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 420;
    this.filter.Q.value = 0.8;

    // Slow breathing of the cutoff — the pad "inhales" roughly every 40 s.
    this.lfo = ctx.createOscillator();
    this.lfo.type = 'sine';
    this.lfo.frequency.value = 0.025;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 240;
    this.lfo.connect(lfoDepth);
    lfoDepth.connect(this.filter.frequency);
    this.lfo.start();

    this.padGain.connect(this.filter);
    this.filter.connect(this.bus);

    PAD_PARTIALS.forEach((freq, i) => {
      const gain = ctx.createGain();
      // Higher partials sit further back — classic pad voicing.
      gain.gain.value = 0.24 / (1 + i * 0.85);

      const oscA = ctx.createOscillator();
      oscA.type = i < 2 ? 'sine' : 'triangle';
      oscA.frequency.value = freq;

      // Detuned twin creates slow beating: the pad never sounds static.
      const oscB = ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.value = freq * 1.0023;

      // Independent per-partial amplitude drift.
      const drift = ctx.createOscillator();
      drift.type = 'sine';
      drift.frequency.value = 0.014 + i * 0.0071;
      const driftDepth = ctx.createGain();
      driftDepth.gain.value = gain.gain.value * 0.6;
      drift.connect(driftDepth);
      driftDepth.connect(gain.gain);
      drift.start();

      oscA.connect(gain);
      oscB.connect(gain);
      gain.connect(this.padGain!);
      oscA.start();
      oscB.start();

      this.padVoices.push({ osc: [oscA, oscB], gain, lfo: drift });
    });

    // Long fade-in so the bed arrives without announcing itself.
    const now = ctx.currentTime;
    this.padGain.gain.setValueAtTime(0.0001, now);
    this.padGain.gain.exponentialRampToValueAtTime(0.16, now + 6);
    this.ambientOn = true;
  }

  /** Fade the bed out, then stop and release every node in it. */
  private stopAmbient() {
    const ctx = this.ctx;
    this.ambientOn = false;
    if (!ctx || !this.padGain) return this.teardownAmbient();
    const now = ctx.currentTime;
    const g = this.padGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, g.value), now);
    g.linearRampToValueAtTime(0.0001, now + 1.2);
    if (this.ambientStopTimer) clearTimeout(this.ambientStopTimer);
    this.ambientStopTimer = setTimeout(() => {
      this.ambientStopTimer = null;
      this.teardownAmbient();
      this.scheduleIdle();
    }, 1400);
  }

  private teardownAmbient() {
    try {
      this.lfo?.stop();
      for (const v of this.padVoices) {
        v.osc.forEach((o) => o.stop());
        v.lfo?.stop();
        v.gain.disconnect();
      }
      this.filter?.disconnect();
      this.padGain?.disconnect();
    } catch {
      /* already stopped */
    }
    this.padVoices = [];
    this.lfo = null;
    this.filter = null;
    this.padGain = null;
  }

  /** Duck the ambient bed briefly — used when the world freezes. */
  duck(amount = 0.4, duration = 0.6) {
    if (!this.ctx || !this.padGain) return;
    const now = this.ctx.currentTime;
    const g = this.padGain.gain;
    const current = g.value;
    g.cancelScheduledValues(now);
    g.setValueAtTime(current, now);
    g.linearRampToValueAtTime(Math.max(0.0001, current * amount), now + 0.12);
    g.linearRampToValueAtTime(Math.max(0.0001, 0.16), now + duration);
  }

  /* ---------------------------------------------------------------- */
  /* UI voices                                                         */
  /* ---------------------------------------------------------------- */

  /**
   * A single percussive tone. Everything in the UI palette is built from this
   * primitive — pitch, shape and envelope carry all the meaning.
   */
  private blip(
    freq: number,
    {
      duration = 0.12,
      type = 'sine' as OscillatorType,
      gain = 0.18,
      sweep = 0,
      delay = 0,
      attack = 0.004,
      detune = 0,
    } = {},
  ) {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this._enabled) return;

    const t0 = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (sweep !== 0) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freq * Math.pow(2, sweep)),
        t0 + duration,
      );
    }
    if (detune) osc.detune.value = detune;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    // A gentle band-pass keeps the UI layer from ever sounding harsh.
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq * 1.4;
    bp.Q.value = 0.9;

    osc.connect(env);
    env.connect(bp);
    bp.connect(this.bus);

    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  /** Filtered noise burst — texture for grabs, drops and transitions. */
  private noise({ duration = 0.18, gain = 0.06, freq = 900, q = 1.4, delay = 0, sweep = 0 } = {}) {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this._enabled) return;

    const t0 = ctx.currentTime + delay;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq, t0);
    if (sweep) bp.frequency.exponentialRampToValueAtTime(Math.max(60, freq * Math.pow(2, sweep)), t0 + duration);
    bp.Q.value = q;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(bp);
    bp.connect(env);
    env.connect(this.bus);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  /**
   * The sound palette.
   * Rising intervals = affirmative. Falling = dismissive. Noise = physical.
   */
  play(sound: UISound) {
    if (!this._enabled || !this.ctx) return;
    this.touch();

    switch (sound) {
      case 'hover':
        this.blip(2100, { duration: 0.055, gain: 0.045, type: 'sine' });
        break;

      case 'select':
        this.blip(880, { duration: 0.1, gain: 0.13, type: 'triangle' });
        this.blip(1320, { duration: 0.16, gain: 0.1, delay: 0.045, type: 'sine' });
        break;

      case 'expand':
        // Rising perfect fifth — opening.
        this.blip(440, { duration: 0.22, gain: 0.12, type: 'triangle', sweep: 0.585 });
        this.blip(1760, { duration: 0.3, gain: 0.05, delay: 0.06, type: 'sine' });
        this.noise({ duration: 0.35, gain: 0.03, freq: 700, sweep: 1.4 });
        break;

      case 'collapse':
        this.blip(660, { duration: 0.2, gain: 0.1, type: 'triangle', sweep: -0.585 });
        this.noise({ duration: 0.22, gain: 0.025, freq: 1200, sweep: -1.6 });
        break;

      case 'grab':
        this.blip(320, { duration: 0.07, gain: 0.11, type: 'square' });
        this.noise({ duration: 0.09, gain: 0.05, freq: 480, q: 2.2 });
        break;

      case 'drop':
        // Physical: a low thud plus a short scatter of debris.
        this.blip(140, { duration: 0.26, gain: 0.15, type: 'sine', sweep: -0.7 });
        this.noise({ duration: 0.3, gain: 0.055, freq: 320, q: 0.8, sweep: -1.1 });
        this.blip(1100, { duration: 0.08, gain: 0.03, delay: 0.02, type: 'sine' });
        break;

      case 'rotate':
        this.blip(1480, { duration: 0.07, gain: 0.055, type: 'sine' });
        this.noise({ duration: 0.16, gain: 0.028, freq: 2600, q: 1.1, sweep: -0.9 });
        break;

      case 'freeze':
        // Two stacked falling tones — the world holding its breath.
        this.blip(520, { duration: 0.4, gain: 0.1, type: 'sine', sweep: -0.4 });
        this.blip(779, { duration: 0.45, gain: 0.06, type: 'sine', sweep: -0.4, delay: 0.02 });
        this.duck(0.35, 0.9);
        break;

      case 'resume':
        this.blip(392, { duration: 0.3, gain: 0.09, type: 'sine', sweep: 0.4 });
        this.blip(587, { duration: 0.34, gain: 0.055, type: 'sine', sweep: 0.4, delay: 0.03 });
        break;

      case 'acquire':
        this.blip(1560, { duration: 0.09, gain: 0.07, type: 'sine' });
        this.blip(2340, { duration: 0.12, gain: 0.045, delay: 0.055, type: 'sine' });
        break;

      case 'lost':
        this.blip(880, { duration: 0.14, gain: 0.05, type: 'sine', sweep: -0.8 });
        break;

      case 'reserved':
        // Circle gesture — an unresolved shimmer. Deliberately incomplete.
        this.blip(1046, { duration: 0.5, gain: 0.06, type: 'sine' });
        this.blip(1568, { duration: 0.5, gain: 0.04, delay: 0.08, type: 'sine' });
        this.blip(2093, { duration: 0.6, gain: 0.028, delay: 0.16, type: 'sine' });
        break;

      /* ---- Embodiment (Phase 7) ----
         Restraint here is the design: no music, no whoosh. A sub pulse the
         room can feel, a shimmer as the core stabilises, a resolved chord as
         the figure completes, and the chord falling apart on the return. */
      case 'transform':
        // The deep spatial pulse — a slow-attack sub with a fifth above it.
        this.blip(48, { duration: 2.4, gain: 0.26, type: 'sine', attack: 0.35 });
        this.blip(72, { duration: 2.0, gain: 0.09, type: 'sine', attack: 0.5, delay: 0.1 });
        this.noise({ duration: 1.8, gain: 0.03, freq: 2400, q: 0.7, sweep: -2.6 });
        break;

      case 'coalesce':
        // Rising shimmer as everything compresses into the core.
        this.blip(1046, { duration: 1.1, gain: 0.05, type: 'sine', sweep: 1.0 });
        this.blip(1568, { duration: 1.2, gain: 0.035, type: 'sine', sweep: 1.0, delay: 0.08 });
        this.noise({ duration: 1.0, gain: 0.02, freq: 900, q: 1.2, sweep: 2.2 });
        this.blip(55, { duration: 1.2, gain: 0.12, type: 'sine', attack: 0.2 });
        break;

      case 'embody': {
        // A resolved, breathing chord. The one moment of consonance.
        const chord = [110, 164.81, 220, 329.63, 440];
        chord.forEach((f, i) =>
          this.blip(f, {
            duration: 2.6,
            gain: 0.055 - i * 0.007,
            attack: 0.5 + i * 0.08,
            delay: i * 0.05,
            type: 'sine',
          }),
        );
        this.blip(880, { duration: 1.4, gain: 0.02, attack: 0.6, delay: 0.3, type: 'sine' });
        break;
      }

      case 'disperse':
        // The chord coming apart — falling, with the sub pulse under it.
        this.blip(659.26, { duration: 1.4, gain: 0.05, type: 'sine', sweep: -1.0 });
        this.blip(440, { duration: 1.6, gain: 0.05, type: 'sine', sweep: -0.8, delay: 0.06 });
        this.blip(48, { duration: 1.8, gain: 0.18, type: 'sine', attack: 0.2 });
        this.noise({ duration: 1.6, gain: 0.025, freq: 1600, q: 0.8, sweep: -2.0 });
        break;

      case 'boot': {
        // Ascending arpeggio through the pad's own harmonic series.
        const seq = [220, 329.63, 440, 659.26, 880];
        seq.forEach((f, i) =>
          this.blip(f, {
            duration: 0.5,
            gain: 0.075 - i * 0.008,
            delay: i * 0.11,
            type: 'sine',
          }),
        );
        this.noise({ duration: 1.4, gain: 0.022, freq: 400, q: 0.6, sweep: 2.2 });
        break;
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Spatial voice bus (Phase 2)                                         */
  /* ------------------------------------------------------------------ */

  /** The shared AudioContext, for callers that need to decode into it. */
  get context(): AudioContext | null {
    return this.ctx;
  }

  /**
   * Lazily construct the voice path.
   *
   * Signal chain:
   *   source -> voiceGain -> analyser -> panner -> compressor -> master
   *
   * The panner is HRTF-based and parked slightly in front of the listener, so
   * the voice is localised to the centre of the room rather than being a flat
   * stereo overlay. The analyser sits before the panner so the level we read is
   * the raw voice envelope, unaffected by spatial attenuation.
   */
  ensureVoiceBus(): boolean {
    if (!this.ctx) this.build();
    const ctx = this.ctx;
    if (!ctx || !this.compressor) return false;
    if (this.voiceGain) return true;

    this.voiceGain = ctx.createGain();
    this.voiceGain.gain.value = 1;

    this.voiceAnalyser = ctx.createAnalyser();
    this.voiceAnalyser.fftSize = 256;
    this.voiceAnalyser.smoothingTimeConstant = 0.72;
    this.voiceLevelData = new Uint8Array(this.voiceAnalyser.frequencyBinCount);

    this.voicePanner = ctx.createPanner();
    this.voicePanner.panningModel = 'HRTF';
    this.voicePanner.distanceModel = 'inverse';
    this.voicePanner.refDistance = 1.6;
    this.voicePanner.maxDistance = 30;
    this.voicePanner.rolloffFactor = 0.6;
    this.voicePanner.positionX.value = 0;
    this.voicePanner.positionY.value = 0.4;
    this.voicePanner.positionZ.value = -2.2;

    this.voiceGain.connect(this.voiceAnalyser);
    this.voiceAnalyser.connect(this.voicePanner);
    this.voicePanner.connect(this.compressor);

    return true;
  }

  setVoicePosition(x: number, y: number, z: number) {
    if (!this.voicePanner || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Ramp rather than jump: an instantly teleporting source clicks.
    this.voicePanner.positionX.linearRampToValueAtTime(x, t + 0.12);
    this.voicePanner.positionY.linearRampToValueAtTime(y, t + 0.12);
    this.voicePanner.positionZ.linearRampToValueAtTime(z, t + 0.12);
  }

  /**
   * Play a chunk of signed 16-bit PCM.
   *
   * Gemini TTS returns raw L16 at 24kHz. We decode it manually rather than
   * going through `decodeAudioData`, which requires a container. Converting to
   * float and letting the context resample is both simpler and faster than
   * synthesising a WAV header just to have it parsed straight back off.
   */
  playPcm(
    pcm: ArrayBuffer,
    sampleRate: number,
    opts: { onEnded?: () => void; gain?: number } = {},
  ): { stop: () => void; duration: number } | null {
    const ctx = this.ctx;
    if (!ctx || !this.ensureVoiceBus() || !this.voiceGain) return null;
    this.touch();

    const samples = new Int16Array(pcm);
    if (!samples.length) return null;

    const buffer = ctx.createBuffer(1, samples.length, sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) channel[i] = samples[i] / 32768;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // Per-chunk gain with short fades. Without the fade-in, concatenated
    // sentences click audibly at the seam.
    const env = ctx.createGain();
    const now = ctx.currentTime;
    const level = opts.gain ?? 1;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(level, now + 0.012);

    source.connect(env);
    env.connect(this.voiceGain);

    this.voiceSources.add(source);

    let stopped = false;
    const cleanup = () => {
      if (stopped) return;
      stopped = true;
      this.voiceSources.delete(source);
      try {
        source.disconnect();
        env.disconnect();
      } catch {
        /* already torn down */
      }
      this.lastSoundAt = performance.now();
      opts.onEnded?.();
    };

    source.onended = cleanup;
    source.start(now);

    return {
      duration: buffer.duration,
      stop: () => {
        if (stopped) return;
        // Fade out over ~25ms. An abrupt stop mid-waveform is a loud click,
        // which is exactly the wrong sound for "I am listening to you now".
        try {
          const t = ctx.currentTime;
          env.gain.cancelScheduledValues(t);
          env.gain.setValueAtTime(env.gain.value, t);
          env.gain.linearRampToValueAtTime(0.0001, t + 0.025);
          source.stop(t + 0.03);
        } catch {
          cleanup();
        }
      },
    };
  }

  /**
   * Route an external source into the spatial bus.
   *
   * Used by the music engine so playback shares the room's panner and
   * compressor — music arrives from the same point in space as the voice, and
   * ducks correctly when the assistant speaks.
   */
  connectExternal(node: AudioNode): boolean {
    if (!this.ensureVoiceBus() || !this.voicePanner || !this.ctx) return false;

    if (!this.musicGain) {
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.85;
      this.musicGain.connect(this.voicePanner);
    }

    node.connect(this.musicGain);
    return true;
  }

  /** Music level, independent of the ambient bed and the voice. */
  setMusicVolume(v: number) {
    if (!this.musicGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
    this.musicGain.gain.linearRampToValueAtTime(Math.max(0.0001, v), now + 0.2);
  }

  /** Cut all voice output immediately. Used for barge-in. */
  stopVoice() {
    for (const source of Array.from(this.voiceSources)) {
      try {
        source.stop();
      } catch {
        /* already stopped */
      }
      this.voiceSources.delete(source);
    }
    this._voiceLevel = 0;
  }

  get isVoiceActive(): boolean {
    return this.voiceSources.size > 0;
  }

  /**
   * Current speech envelope, 0..1. Sampled by the scene so the assistant orb,
   * the holographic text and the bloom can all pulse with the voice.
   */
  voiceLevel(): number {
    if (!this.voiceAnalyser || !this.voiceLevelData) return 0;

    this.voiceAnalyser.getByteFrequencyData(this.voiceLevelData as Uint8Array<ArrayBuffer>);

    // Weight the vocal band (roughly bins 2..40 at fftSize 256 / 24kHz).
    let sum = 0;
    const upper = Math.min(40, this.voiceLevelData.length);
    for (let i = 2; i < upper; i++) sum += this.voiceLevelData[i];
    const mean = sum / Math.max(1, upper - 2) / 255;

    // Asymmetric smoothing: fast attack so consonants register, slow release
    // so the visualisation does not strobe between syllables.
    this._voiceLevel =
      mean > this._voiceLevel
        ? this._voiceLevel + (mean - this._voiceLevel) * 0.55
        : this._voiceLevel + (mean - this._voiceLevel) * 0.12;

    return this._voiceLevel;
  }

  /** Pull the ambient bed down while NEXUS speaks, and restore it after. */
  setSpeechDucking(active: boolean) {
    if (!this.ctx || !this.padGain) return;
    const now = this.ctx.currentTime;
    const g = this.padGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, g.value), now);
    g.linearRampToValueAtTime(active ? 0.05 : 0.16, now + (active ? 0.25 : 0.9));
  }

  dispose() {
    this.stopVoice();
    try {
      this.lfo?.stop();
      for (const v of this.padVoices) {
        v.osc.forEach((o) => o.stop());
        v.lfo?.stop();
      }
      this.ctx?.close();
    } catch {
      /* noop */
    }
    this.padVoices = [];
    this.ctx = null;
    this.started = false;
  }
}

/** Process-wide singleton — audio hardware is a shared resource. */
let instance: AudioEngine | null = null;

export const getAudioEngine = (): AudioEngine => {
  if (!instance) instance = new AudioEngine();
  return instance;
};
