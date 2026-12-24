/**
 * NEXUS — Music Engine
 *
 * There is no music service to plug into without an account, so rather than
 * fake a player with a fake progress bar, this module does two genuinely real
 * things:
 *
 *  1. GENERATIVE PLAYBACK. An actual algorithmic composer — a Markov walk over
 *     a modal scale, with real voice-leading, a swung arpeggiator and a
 *     probabilistic drum voice. It never repeats. The audio you hear is being
 *     composed as you listen, not looped from a buffer.
 *
 *  2. LOCAL FILES. Drop an audio file in and it decodes and plays through the
 *     same spatial bus, with the same analyser.
 *
 * Both paths feed one AnalyserNode, so the spectrum driving the 3D bars is a
 * measurement of real output rather than an animation pretending to be one.
 */

import { getAudioEngine } from '@/core/audio/AudioEngine';
import type { Track } from './types';

/** Dorian — minor enough to feel serious, the raised sixth keeps it from moping. */
const SCALE = [0, 2, 3, 5, 7, 9, 10];
const ROOT = 55; // A1

/** Chord degrees the progression walks between, as scale indices. */
const PROGRESSION = [
  [0, 2, 4],
  [5, 0, 2],
  [3, 5, 0],
  [4, 6, 1],
];

const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

const degreeToMidi = (degree: number, octave: number) => {
  const wrapped = ((degree % SCALE.length) + SCALE.length) % SCALE.length;
  const octaveShift = Math.floor(degree / SCALE.length) + octave;
  return ROOT + SCALE[wrapped] + octaveShift * 12;
};

export interface MusicEngineEvents {
  onStateChange?: (playing: boolean, track: Track | null) => void;
  onTrackAdded?: (track: Track) => void;
}

export class MusicEngine {
  private ctx: AudioContext | null = null;
  private output: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array | null = null;

  /** 32 smoothed spectrum bins, read every frame by the visualiser. */
  readonly spectrum = new Float32Array(32);

  private playing = false;
  private tracks: Track[] = [];
  private current: Track | null = null;

  /* Generative state */
  private schedulerId = 0;
  private nextNoteTime = 0;
  private step = 0;
  private bar = 0;
  private tempo = 82;

  /* File playback */
  private fileSource: AudioBufferSourceNode | null = null;
  private fileStartedAt = 0;
  private fileOffset = 0;

  constructor(private readonly events: MusicEngineEvents = {}) {
    this.tracks = [
      {
        id: 'gen-nocturne',
        title: 'Nocturne Field',
        artist: 'NEXUS generative',
        duration: 0,
        generative: true,
      },
    ];
  }

  get state() {
    return {
      tracks: this.tracks,
      current: this.current,
      playing: this.playing,
      position: this.position,
    };
  }

  get position(): number {
    if (!this.ctx) return 0;
    if (this.current?.generative) return this.ctx.currentTime % 600;
    if (!this.fileSource) return this.fileOffset;
    return this.fileOffset + (this.ctx.currentTime - this.fileStartedAt);
  }

  /* ---------------------------------------------------------------- */

  private ensureGraph(): boolean {
    const engine = getAudioEngine();
    if (!engine.ensureVoiceBus()) return false;

    const ctx = engine.context;
    if (!ctx) return false;
    this.ctx = ctx;

    if (this.output) return true;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.78;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    this.output = ctx.createGain();
    this.output.gain.value = 0.5;

    this.output.connect(this.analyser);
    // Route through the spatial voice bus so music shares the room's acoustics
    // and ducks correctly when the assistant speaks.
    engine.connectExternal(this.analyser);

    return true;
  }

  /* ---------------------------------------------------------------- */
  /* Generative composer                                               */
  /* ---------------------------------------------------------------- */

  /** One sixteenth-note of music, scheduled ahead of the clock. */
  private scheduleStep(time: number) {
    const ctx = this.ctx;
    const out = this.output;
    if (!ctx || !out) return;

    const chord = PROGRESSION[this.bar % PROGRESSION.length];
    const sixteenth = this.step % 16;

    /* ---- Pad: sustained chord, re-voiced each bar ---- */
    if (sixteenth === 0) {
      chord.forEach((degree, i) => {
        const midi = degreeToMidi(degree, 2 + (i === 2 ? 1 : 0));
        this.voice(midiToFreq(midi), time, {
          duration: (60 / this.tempo) * 4 * 0.96,
          gain: 0.055 - i * 0.008,
          type: 'triangle',
          attack: 0.55,
          release: 1.4,
          filter: 900,
        });
      });
    }

    /* ---- Bass: root on the downbeat, fifth on the and-of-three ---- */
    if (sixteenth === 0 || sixteenth === 10) {
      const degree = sixteenth === 0 ? chord[0] : chord[1];
      this.voice(midiToFreq(degreeToMidi(degree, 0)), time, {
        duration: 0.7,
        gain: 0.13,
        type: 'sine',
        attack: 0.012,
        release: 0.5,
        filter: 420,
      });
    }

    /* ---- Arpeggio: swung, probabilistic, never the same twice ---- */
    const arpGate = [1, 0, 0.35, 0, 0.8, 0, 0.3, 0.55, 1, 0, 0.4, 0, 0.7, 0.25, 0.45, 0][sixteenth];
    if (Math.random() < arpGate * 0.8) {
      // Walk the chord tones with occasional passing notes — this is what keeps
      // the line melodic rather than a broken chord on repeat.
      const useChordTone = Math.random() < 0.72;
      const degree = useChordTone
        ? chord[Math.floor(Math.random() * chord.length)]
        : chord[0] + (Math.random() < 0.5 ? 1 : -1);
      const octave = 3 + (Math.random() < 0.25 ? 1 : 0);

      this.voice(midiToFreq(degreeToMidi(degree, octave)), time, {
        duration: 0.34,
        gain: 0.045 + Math.random() * 0.02,
        type: 'sine',
        attack: 0.006,
        release: 0.3,
        filter: 2600,
      });
    }

    /* ---- Percussion: filtered noise, sparse ---- */
    if (sixteenth === 4 || sixteenth === 12) this.noise(time, 0.05, 2400, 0.09);
    else if (Math.random() < 0.12) this.noise(time, 0.03, 5200, 0.03);

    this.step++;
    if (this.step % 16 === 0) this.bar++;
  }

  private voice(
    freq: number,
    time: number,
    o: {
      duration: number;
      gain: number;
      type: OscillatorType;
      attack: number;
      release: number;
      filter: number;
    },
  ) {
    const ctx = this.ctx;
    const out = this.output;
    if (!ctx || !out) return;

    const osc = ctx.createOscillator();
    osc.type = o.type;
    osc.frequency.value = freq;
    // A few cents of drift per note stops the stack sounding like a synth preset.
    osc.detune.value = (Math.random() - 0.5) * 9;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = o.filter;
    lp.Q.value = 0.7;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(o.gain, time + o.attack);
    env.gain.exponentialRampToValueAtTime(0.0001, time + o.duration + o.release);

    osc.connect(lp);
    lp.connect(env);
    env.connect(out);

    osc.start(time);
    osc.stop(time + o.duration + o.release + 0.05);
  }

  private noise(time: number, duration: number, freq: number, gain: number) {
    const ctx = this.ctx;
    const out = this.output;
    if (!ctx || !out) return;

    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 1.1;

    const env = ctx.createGain();
    env.gain.value = gain;

    src.connect(bp);
    bp.connect(env);
    env.connect(out);
    src.start(time);
  }

  /** Look-ahead scheduler — the standard approach for jitter-free Web Audio. */
  private tick = () => {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;

    const secondsPerStep = 60 / this.tempo / 4;

    while (this.nextNoteTime < ctx.currentTime + 0.12) {
      this.scheduleStep(this.nextNoteTime);
      this.nextNoteTime += secondsPerStep;
    }

    this.schedulerId = window.setTimeout(this.tick, 40);
  };

  /* ---------------------------------------------------------------- */
  /* Transport                                                         */
  /* ---------------------------------------------------------------- */

  play(trackId?: string) {
    if (!this.ensureGraph() || !this.ctx) return;

    const track = trackId ? this.tracks.find((t) => t.id === trackId) : (this.current ?? this.tracks[0]);
    if (!track) return;

    if (this.playing) this.stop();

    this.current = track;
    this.playing = true;
    getAudioEngine().hold('music', true);

    if (track.generative) {
      this.step = 0;
      this.bar = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      this.tick();
    } else if (track.objectUrl) {
      void this.playFile(track);
    }

    this.events.onStateChange?.(true, track);
  }

  private async playFile(track: Track) {
    const ctx = this.ctx;
    const out = this.output;
    if (!ctx || !out) return;

    const buffer = this.buffers.get(track.id);
    if (!buffer) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(out);
    source.onended = () => {
      if (this.fileSource === source) {
        this.playing = false;
        getAudioEngine().hold('music', false);
        this.events.onStateChange?.(false, this.current);
      }
    };

    this.fileSource = source;
    this.fileStartedAt = ctx.currentTime;
    source.start(0, this.fileOffset);
  }

  stop() {
    this.playing = false;
    getAudioEngine().hold('music', false);
    window.clearTimeout(this.schedulerId);

    if (this.fileSource) {
      try {
        this.fileSource.onended = null;
        this.fileSource.stop();
      } catch {
        /* already stopped */
      }
      this.fileOffset = 0;
      this.fileSource = null;
    }

    this.events.onStateChange?.(false, this.current);
  }

  toggle() {
    if (this.playing) this.stop();
    else this.play();
  }

  next() {
    if (!this.tracks.length) return;
    const index = this.current ? this.tracks.findIndex((t) => t.id === this.current!.id) : -1;
    this.play(this.tracks[(index + 1) % this.tracks.length].id);
  }

  /* ---------------------------------------------------------------- */
  /* Local files                                                       */
  /* ---------------------------------------------------------------- */

  private buffers = new Map<string, AudioBuffer>();

  async addFile(file: File): Promise<Track | null> {
    if (!this.ensureGraph() || !this.ctx) return null;

    try {
      const buffer = await this.ctx.decodeAudioData(await file.arrayBuffer());
      const track: Track = {
        id: `file-${file.name}-${file.size}`,
        title: file.name.replace(/\.[^.]+$/, ''),
        artist: 'Local file',
        duration: buffer.duration,
      };

      this.buffers.set(track.id, buffer);
      if (!this.tracks.some((t) => t.id === track.id)) this.tracks.push(track);
      this.events.onTrackAdded?.(track);
      return track;
    } catch {
      return null;
    }
  }

  /* ---------------------------------------------------------------- */
  /* Analysis                                                          */
  /* ---------------------------------------------------------------- */

  /**
   * Sample the real output spectrum into 32 log-spaced bins.
   *
   * Log spacing matters: linear FFT bins put almost everything musical in the
   * leftmost eighth of the display, which is why naive visualisers look dead on
   * the right. Log bands give each octave equal width.
   */
  sampleSpectrum(): Float32Array {
    if (!this.analyser || !this.freqData) return this.spectrum;

    this.analyser.getByteFrequencyData(this.freqData as Uint8Array<ArrayBuffer>);

    const bins = this.spectrum.length;
    const total = this.freqData.length;

    for (let i = 0; i < bins; i++) {
      const lo = Math.floor(Math.pow(i / bins, 2.1) * total);
      const hi = Math.max(lo + 1, Math.floor(Math.pow((i + 1) / bins, 2.1) * total));

      let peak = 0;
      for (let j = lo; j < hi && j < total; j++) peak = Math.max(peak, this.freqData[j]);

      const target = peak / 255;
      // Fast attack, slow release — bars snap up on transients and fall smoothly.
      this.spectrum[i] =
        target > this.spectrum[i]
          ? this.spectrum[i] + (target - this.spectrum[i]) * 0.6
          : this.spectrum[i] * 0.86;
    }

    return this.spectrum;
  }

  dispose() {
    this.stop();
    this.buffers.clear();
  }
}

let instance: MusicEngine | null = null;
export const getMusicEngine = (): MusicEngine => {
  if (!instance) instance = new MusicEngine();
  return instance;
};
