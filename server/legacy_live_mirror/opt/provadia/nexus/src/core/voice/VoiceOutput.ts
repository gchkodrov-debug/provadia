/**
 * NEXUS — Voice Output
 *
 * Turns a stream of sentences into continuous, interruptible speech.
 *
 * The pipeline is the interesting part. Gemini TTS is request/response with
 * ~700ms of latency, so synthesising sentence N+1 only after sentence N has
 * finished playing would leave an audible gap at every full stop. Instead
 * synthesis runs one sentence ahead of playback:
 *
 *      synth:   [S1]--[S2]--[S3]--
 *      play:         [S1----][S2----][S3----]
 *
 * By the time S1 finishes, S2's audio is already decoded and waiting. The only
 * latency the user perceives is on the very first sentence — which is why the
 * segmenter deliberately emits a short first chunk.
 *
 * INTERRUPTION is the other hard requirement. Every async step is tagged with a
 * generation counter; `stop()` bumps it, which invalidates all in-flight
 * synthesis and playback instantly. Without this, a cancelled reply keeps
 * arriving from the network and speaks over the user seconds later.
 *
 * NOTHING MAY HOLD THE QUEUE. Playback is strictly sequential, so a single
 * sentence that never finishes silences every sentence after it. Two things
 * did exactly that, and both are now bounded:
 *
 *   - Studio synthesis with no ceiling. Gemini TTS was measured at 3.8 s,
 *     25 s, 35 s, and two requests still unanswered at 45 s and 60 s — for
 *     one sentence each. The reply was effectively never spoken.
 *   - Chrome accepting an utterance and never playing it (most often straight
 *     after a cancel), firing no start, end or error event.
 */

import { getAudioEngine } from '@/core/audio/AudioEngine';
import { articulation } from '@/core/voice/articulation';
import { sanitiseForSpeech } from '@/core/ai/prompt';
import { preferences } from '@/stores/preferences';

export interface VoiceOutputEvents {
  onSpeakingChange?: (speaking: boolean) => void;
  /** Fired as each sentence begins — drives the holographic text reveal. */
  onSentenceStart?: (text: string, index: number) => void;
  onSentenceEnd?: (text: string, index: number) => void;
  onError?: (message: string) => void;
  /** Studio synthesis failed or timed out; the local synthesiser is standing in. */
  onDegraded?: () => void;
}

interface Ready {
  text: string;
  index: number;
  pcm: ArrayBuffer | null; // null => use the Web Speech fallback
  sampleRate: number;
}

/** How far synthesis may run ahead of playback. */
const PREFETCH_DEPTH = 2;

/**
 * Ceiling on one sentence of studio synthesis. Past it the sentence is spoken
 * by the local synthesiser instead: a voice that arrives thirty seconds after
 * its text is indistinguishable from silence.
 */
const SYNTH_TIMEOUT_MS = 8000;

/** After a studio failure, stay on the local voice this long before retrying. */
const DEGRADE_COOLDOWN_MS = 90_000;

/** Chrome can drop a speak() issued in the same moment as a cancel(). */
const CANCEL_SETTLE_MS = 80;

/** An utterance that has not started by now was dropped; it is queued again once. */
const START_GRACE_MS = 1500;

/** How long after a sentence ends its words still count as a possible echo. */
const ECHO_WINDOW_MS = 6000;

/** Share of a heard transcript that must be NEXUS's own recent words to be echo. */
const ECHO_OVERLAP = 0.6;

const tokens = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);

export class VoiceOutput {
  private pending: string[] = [];
  private ready: Ready[] = [];

  private generation = 0;
  private synthesising = false;
  private draining = false;
  private _speaking = false;
  private inFlight: AbortController | null = null;

  private sentenceIndex = 0;
  private spokenText = '';

  /** Until this time, studio synthesis is skipped in favour of the local voice. */
  private degradedUntil = 0;
  private fallbackVoice: SpeechSynthesisVoice | null = null;
  /** When the synthesiser was last cancelled — see CANCEL_SETTLE_MS. */
  private cancelledAt = 0;
  /** What NEXUS has said recently, for echo rejection. */
  private recent: { text: string; until: number }[] = [];

  private stopCurrent: (() => void) | null = null;

  constructor(private readonly events: VoiceOutputEvents = {}) {}

  get speaking() {
    return this._speaking;
  }

  /** Everything actually spoken this turn — used to annotate interruptions. */
  get spoken() {
    return this.spokenText;
  }

  /* ---------------------------------------------------------------- */

  /** Queue a sentence. Safe to call while speech is already in progress. */
  speak(sentence: string) {
    const clean = sanitiseForSpeech(sentence);
    if (!clean) return;

    this.pending.push(clean);
    void this.runSynthesis();
    void this.runPlayback();
  }

  /**
   * Hard stop. Instant, and safe to call at any point in the pipeline.
   * Invalidating the generation is what makes it instant rather than
   * "stops after the current network request resolves".
   */
  stop() {
    this.generation++;
    this.pending.length = 0;
    this.ready.length = 0;

    this.inFlight?.abort();
    this.inFlight = null;

    this.stopCurrent?.();
    this.stopCurrent = null;

    getAudioEngine().stopVoice();

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.cancelledAt = performance.now();
      window.speechSynthesis.cancel();
    }

    // Words cut off mid-sentence can still reach the microphone.
    const now = performance.now();
    for (const r of this.recent) {
      if (r.until === Number.POSITIVE_INFINITY) r.until = now + ECHO_WINDOW_MS;
    }

    this.setSpeaking(false);
  }

  /** Reset per-turn bookkeeping without cancelling anything. */
  beginTurn() {
    this.sentenceIndex = 0;
    this.spokenText = '';
  }

  /**
   * Whether a transcript is NEXUS hearing itself.
   *
   * On speakers rather than headphones the microphone picks up the voice and
   * the recogniser transcribes it. Taken as the user speaking, that
   * interrupted replies within a syllable, and a transcript that finalised
   * after playback ended was submitted as a new question. NEXUS knows exactly
   * what it has just said, so a transcript made mostly of those words is echo.
   */
  isEcho(heard: string): boolean {
    const now = performance.now();
    this.recent = this.recent.filter((r) => r.until > now);
    if (!this.recent.length) return false;

    const words = tokens(heard);
    if (!words.length) return false;

    const said = new Set(tokens(this.recent.map((r) => r.text).join(' ')));
    const matched = words.filter((w) => said.has(w)).length;
    return matched / words.length >= ECHO_OVERLAP;
  }

  private setSpeaking(value: boolean) {
    if (this._speaking === value) return;
    this._speaking = value;
    getAudioEngine().setSpeechDucking(value);
    this.events.onSpeakingChange?.(value);
  }

  private degrade() {
    this.degradedUntil = performance.now() + DEGRADE_COOLDOWN_MS;
    this.events.onDegraded?.();
  }

  /* ---------------------------------------------------------------- */
  /* Synthesis (runs ahead of playback)                                */
  /* ---------------------------------------------------------------- */

  private async runSynthesis() {
    if (this.synthesising) return;
    this.synthesising = true;
    const generation = this.generation;

    try {
      while (this.pending.length && this.generation === generation) {
        if (this.ready.length >= PREFETCH_DEPTH) break;

        const text = this.pending.shift()!;
        const index = this.sentenceIndex++;

        const audio = await this.synthesise(text, generation);
        if (this.generation !== generation) return;

        this.ready.push({
          text,
          index,
          pcm: audio?.pcm ?? null,
          sampleRate: audio?.sampleRate ?? 24000,
        });

        void this.runPlayback();
      }
    } finally {
      this.synthesising = false;
      // More may have arrived while we were awaiting.
      if (this.pending.length && this.ready.length < PREFETCH_DEPTH && this.generation === generation) {
        void this.runSynthesis();
      }
    }
  }

  private async synthesise(
    text: string,
    generation: number,
  ): Promise<{ pcm: ArrayBuffer; sampleRate: number } | null> {
    if (performance.now() < this.degradedUntil) return null;
    // Instant mode skips the network entirely — returning null routes this
    // sentence to the local synthesiser.
    if (preferences.audio.voiceMode === 'instant') return null;

    const controller = new AbortController();
    this.inFlight = controller;
    let timedOut = false;
    const timer = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, SYNTH_TIMEOUT_MS);

    try {
      const response = await fetch('/api/speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });

      if (this.generation !== generation) return null;

      if (!response.ok) {
        // Quota, auth and upstream timeouts will not fix themselves
        // mid-sentence; retrying each one adds seconds of silence.
        this.degrade();
        return null;
      }

      const pcm = await response.arrayBuffer();
      if (this.generation !== generation || !pcm.byteLength) return null;

      const sampleRate = Number(response.headers.get('X-Sample-Rate') ?? 24000);
      return { pcm, sampleRate };
    } catch (err) {
      // An abort from stop() is not a failure; an abort from the ceiling is.
      if ((err as Error).name === 'AbortError' && !timedOut) return null;
      this.degrade();
      return null;
    } finally {
      window.clearTimeout(timer);
      if (this.inFlight === controller) this.inFlight = null;
    }
  }

  /* ---------------------------------------------------------------- */
  /* Playback                                                          */
  /* ---------------------------------------------------------------- */

  private async runPlayback() {
    if (this.draining) return;
    this.draining = true;
    const generation = this.generation;

    try {
      for (;;) {
        if (this.generation !== generation) return;

        const next = this.ready.shift();
        if (!next) {
          // Nothing decoded yet. If synthesis is still working, wait for it to
          // hand us the next chunk; otherwise the turn is done.
          if (this.synthesising || this.pending.length) {
            await new Promise((r) => setTimeout(r, 40));
            continue;
          }
          break;
        }

        // Keep synthesis topped up the moment a slot frees.
        void this.runSynthesis();

        const said = { text: next.text, until: Number.POSITIVE_INFINITY };
        this.recent.push(said);

        this.setSpeaking(true);
        this.events.onSentenceStart?.(next.text, next.index);

        await this.playOne(next, generation);
        said.until = performance.now() + ECHO_WINDOW_MS;
        if (this.generation !== generation) return;

        this.spokenText = `${this.spokenText} ${next.text}`.trim();
        this.events.onSentenceEnd?.(next.text, next.index);
      }

      this.setSpeaking(false);
    } finally {
      this.draining = false;
    }
  }

  private playOne(item: Ready, generation: number): Promise<void> {
    if (item.pcm) return this.playPcm(item, generation);
    return this.playFallback(item.text, generation);
  }

  private playPcm(item: Ready, generation: number): Promise<void> {
    return new Promise((resolve) => {
      const handle = getAudioEngine().playPcm(item.pcm!, item.sampleRate, {
        onEnded: () => {
          this.stopCurrent = null;
          resolve();
        },
      });

      if (!handle) {
        // Audio context unavailable (never unlocked, or suspended): speak it
        // locally rather than dropping the sentence.
        void this.playFallback(item.text, generation).then(resolve);
        return;
      }

      this.stopCurrent = () => {
        handle.stop();
        resolve();
      };

      if (this.generation !== generation) {
        handle.stop();
        resolve();
      }
    });
  }

  /**
   * Web Speech fallback.
   *
   * Lower quality and no spatialisation — it bypasses the AudioContext
   * entirely, so it cannot be panned or analysed. But it is instant, free and
   * offline, which makes it the right degradation when the TTS route is out of
   * quota or slow. NEXUS keeps talking rather than going mute.
   */
  private playFallback(text: string, generation: number): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        resolve();
        return;
      }

      const synth = window.speechSynthesis;

      if (!this.fallbackVoice) {
        const voices = synth.getVoices();
        // Prefer a natural-sounding English voice; these are the good ones.
        this.fallbackVoice =
          voices.find((v) => /Google UK English Male|Daniel|Alex|Google US English/i.test(v.name)) ??
          voices.find((v) => v.lang.startsWith('en') && v.localService) ??
          voices.find((v) => v.lang.startsWith('en')) ??
          null;
      }

      let settled = false;
      let started = false;
      let active: SpeechSynthesisUtterance | null = null;
      const timers: number[] = [];

      const finish = () => {
        if (settled) return;
        settled = true;
        timers.forEach((t) => window.clearTimeout(t));
        articulation.end();
        this.stopCurrent = null;
        resolve();
      };

      /* A fresh utterance per attempt. Events are honoured only from the
         current one, so the cancel() before a retry cannot end the sentence
         through the dropped attempt's error event. */
      const make = () => {
        const u = new SpeechSynthesisUtterance(text);
        if (this.fallbackVoice) u.voice = this.fallbackVoice;
        u.rate = 1.04;
        u.pitch = 0.92;
        u.volume = 0.95;
        u.onstart = () => {
          if (u !== active) return;
          started = true;
          // The page cannot hear this voice; the figure's mouth follows the
          // words as the synthesiser reaches them instead.
          articulation.begin();
        };
        u.onboundary = (e) => {
          if (u === active && (e.name === 'word' || !e.name)) {
            articulation.boundary(text, e.charIndex, e.charLength);
          }
        };
        u.onend = () => {
          if (u === active) finish();
        };
        u.onerror = () => {
          if (u === active) finish();
        };
        return u;
      };

      this.stopCurrent = () => {
        synth.cancel();
        finish();
      };

      if (this.generation !== generation) {
        finish();
        return;
      }

      const begin = () => {
        if (settled || this.generation !== generation) return;
        active = make();
        synth.speak(active);

        // Dropped: nothing started. Cancel, let it settle, queue it once more.
        timers.push(
          window.setTimeout(() => {
            if (settled || started) return;
            active = make();
            this.cancelledAt = performance.now();
            synth.cancel();
            timers.push(
              window.setTimeout(() => {
                if (!settled && active) synth.speak(active);
              }, CANCEL_SETTLE_MS),
            );
          }, START_GRACE_MS),
        );

        // Hard ceiling: no single sentence may hold the queue.
        timers.push(window.setTimeout(finish, START_GRACE_MS + 6000 + text.length * 110));
      };

      const wait = CANCEL_SETTLE_MS - (performance.now() - this.cancelledAt);
      if (wait > 0) timers.push(window.setTimeout(begin, wait));
      else begin();
    });
  }

  dispose() {
    this.stop();
  }
}
