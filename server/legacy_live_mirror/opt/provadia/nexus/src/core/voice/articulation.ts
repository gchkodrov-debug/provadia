/**
 * NEXUS — Articulation
 *
 * A speech envelope for a voice that has no audio.
 *
 * The studio voice plays through the audio graph, so an analyser can read its
 * level and the figure's mouth follows the actual sound. The local voice
 * (Web Speech) never enters the graph: it is synthesised and played by the
 * operating system, and the page hears nothing. Without this, the figure
 * would speak with its mouth shut whenever the local voice is in use — which
 * is the default, and the one that starts instantly.
 *
 * So the envelope is inferred. The synthesiser reports word boundaries as it
 * speaks; each word becomes a pulse whose length follows the word's length
 * and whose shape opens and closes once per syllable. Between words the
 * mouth closes briefly. Some voices never report boundaries, so after a
 * quarter second without one a generic cadence takes over: a syllable rate,
 * a slower phrase contour, occasional pauses. Either way the result is a
 * level in the same range the analyser produces, so everything downstream —
 * the mouth, the eyes, the light — reads the two identically.
 */

/** Level range, matched to what the analyser reports for the studio voice. */
const PEAK = 0.5;
/** Word pulse: a floor plus a per-character allowance, in milliseconds. */
const WORD_MIN_MS = 70;
const WORD_CHAR_MS = 46;
/** Characters per syllable, roughly, for English. */
const CHARS_PER_SYLLABLE = 2.7;
/** After the last boundary, fall back to a generic cadence. */
const BOUNDARY_PATIENCE_MS = 250;

interface Word {
  at: number;
  dur: number;
  /** 0..1 — per-word loudness variation. */
  weight: number;
  syllables: number;
}

const hash = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

class Articulation {
  private speaking = false;
  private startedAt = 0;
  private word: Word | null = null;
  private lastBoundaryAt = 0;
  private counter = 0;
  /** Asymmetric smoothing, as the analyser applies: fast attack, slow release. */
  private smoothed = 0;
  private lastSample = 0;

  /** Whether an utterance is in progress. */
  get active() {
    return this.speaking;
  }

  /** An utterance has started playing. */
  begin() {
    this.speaking = true;
    this.startedAt = performance.now();
    this.word = null;
    this.lastBoundaryAt = 0;
  }

  /** The synthesiser reached a word. `length` may be absent on some browsers. */
  boundary(text: string, charIndex: number, length?: number) {
    if (!this.speaking) return;
    const len = length && length > 0 ? length : (/^\S+/.exec(text.slice(charIndex))?.[0].length ?? 4);
    const now = performance.now();
    this.counter++;
    this.word = {
      at: now,
      dur: WORD_MIN_MS + len * WORD_CHAR_MS,
      weight: hash(this.counter),
      syllables: Math.max(1, Math.round(len / CHARS_PER_SYLLABLE)),
    };
    this.lastBoundaryAt = now;
  }

  /** The utterance ended, was cancelled, or failed. */
  end() {
    this.speaking = false;
    this.word = null;
  }

  /**
   * The level right now, 0..PEAK. Call once per frame; the smoothing assumes
   * roughly frame-spaced samples.
   */
  level(now = performance.now()): number {
    const raw = this.raw(now);
    // The analyser's own constants: consonants register, syllables do not strobe.
    const dt = Math.min(now - this.lastSample, 100) / 16.7;
    this.lastSample = now;
    const rate = raw > this.smoothed ? 1 - Math.pow(0.45, dt) : 1 - Math.pow(0.88, dt);
    this.smoothed += (raw - this.smoothed) * rate;
    if (this.smoothed < 0.002) this.smoothed = 0;
    return this.smoothed;
  }

  private raw(now: number): number {
    if (!this.speaking) return 0;

    const word = this.word;
    if (word) {
      const age = now - word.at;
      if (age < word.dur) {
        const t = age / word.dur;
        const syllable = Math.abs(Math.sin(Math.PI * t * word.syllables));
        const amp = 0.55 + 0.45 * word.weight;
        return PEAK * amp * (0.3 + 0.7 * syllable);
      }
      // Between words — but only briefly; if boundaries stop arriving the
      // cadence below takes over rather than leaving the mouth shut.
      if (now - this.lastBoundaryAt < BOUNDARY_PATIENCE_MS) return PEAK * 0.08;
    }

    if (now - this.startedAt < 120) return 0;

    /* Generic cadence: no boundaries, or none lately. */
    const t = (now - this.startedAt) / 1000;
    const syllable = Math.abs(Math.sin(t * Math.PI * 4.6 + hash(Math.floor(t)) * 2.0));
    const phrase = 0.65 + 0.35 * Math.sin(t * 1.9 + 0.7);
    // A pause roughly every second and a half, a fifth of a second long.
    const pause = Math.sin(t * 4.2) > 0.94 ? 0.1 : 1.0;
    return PEAK * phrase * (0.3 + 0.7 * syllable) * pause;
  }
}

/** One model; there is one voice. */
export const articulation = new Articulation();
