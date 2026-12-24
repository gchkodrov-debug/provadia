/**
 * NEXUS — Speech Recognition
 *
 * Wraps the Web Speech API into something usable for an always-listening
 * assistant. The raw API is hostile to this use case in three specific ways,
 * and each is handled here:
 *
 *  1. IT STOPS ON ITS OWN. Chrome ends recognition after a few seconds of
 *     silence regardless of `continuous`. We auto-restart, with backoff, and
 *     without emitting spurious state changes.
 *
 *  2. IT REPEATS FINAL RESULTS. `results` is cumulative, so naively reading it
 *     re-emits everything. We track the consumed index.
 *
 *  3. IT HEARS THE SPEAKERS. With TTS playing, the mic picks up NEXUS's own
 *     voice and transcribes it. We gate on an explicit "self-speaking" flag
 *     plus an echo-suppression window.
 *
 *  4. ONE SESSION PER BROWSER. Starting recognition aborts any other session
 *     in the browser, in any tab. Two NEXUS tabs restarting on every abort
 *     knocked each other out ~8 times a second, and neither ever opened the
 *     microphone. A Web Lock makes one tab the listener — the one you last
 *     entered or switched to — and a session that dies before the microphone
 *     opens is retried with growing pauses rather than at once.
 *
 * Two modes share one recognition session, because running two is not possible:
 *   WAKE    — scanning for the wake phrase only
 *   COMMAND — capturing an utterance to send to the model
 */

export type RecognizerMode = 'off' | 'wake' | 'command';

export interface RecognizerEvents {
  /** Wake phrase heard. `rest` is anything said after it in the same breath. */
  onWake?: (rest: string) => void;
  /** Live partial transcript while in command mode. */
  onPartial?: (text: string) => void;
  /** Settled utterance, ready to send. */
  onFinal?: (text: string) => void;
  /** Speech detected while NEXUS is talking — barge-in. */
  onBargeIn?: () => void;
  /** True when a transcript is NEXUS hearing its own voice through the speakers. */
  isEcho?: (text: string) => boolean;
  /** `busy`: sessions keep dying before the microphone opens. Not fatal. */
  onError?: (error: string, fatal: boolean) => void;
  onStateChange?: (listening: boolean) => void;
  /** This tab gained (true) or lost (false) the microphone to another NEXUS tab. */
  onClaim?: (owned: boolean) => void;
}

/** The Web Lock that decides which NEXUS tab listens. */
const MIC_LOCK = 'nexus-speech-recognition';

/* Minimal typings — the Web Speech API is still unprefixed-optional. */
interface SRAlternative { transcript: string; confidence: number }
interface SRResult { isFinal: boolean; length: number; 0: SRAlternative }
interface SRResultList { length: number; [i: number]: SRResult }
interface SREvent extends Event { resultIndex: number; results: SRResultList }
interface SRErrorEvent extends Event { error: string; message?: string }

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: SRErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onspeechstart: (() => void) | null;
}

type SRConstructor = new () => SpeechRecognitionLike;

const getConstructor = (): SRConstructor | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SRConstructor;
    webkitSpeechRecognition?: SRConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/**
 * Wake phrase variants.
 *
 * "Nexus" is not in most ASR lexicons, so it is routinely transcribed as
 * "next is", "nexes", "next us"… Matching only the exact spelling makes the
 * wake word feel broken. These are the transcriptions observed in practice.
 */
const WAKE_PATTERNS = [
  /\bnexus\b/i,
  /\bnexis\b/i,
  /\bnexs\b/i,
  /\bnex us\b/i,
  /\bnext us\b/i,
  /\bnext is\b/i,
  /\bnexes\b/i,
  /\bnegus\b/i,
  /\blexus\b/i, // extremely common mishearing
];

const matchWake = (text: string): { hit: boolean; rest: string } => {
  for (const pattern of WAKE_PATTERNS) {
    const m = pattern.exec(text);
    if (m) {
      return { hit: true, rest: text.slice(m.index + m[0].length).replace(/^[\s,.:;!?-]+/, '') };
    }
  }
  return { hit: false, rest: '' };
};

/** Fillers that should never be treated as a command or as barge-in. */
const NOISE = /^(uh+|um+|mm+|hmm+|ah+|oh+|er+|eh+|yeah|yep|ok|okay|mhm)[\s.!?]*$/i;

export class SpeechRecognizer {
  private recognition: SpeechRecognitionLike | null = null;
  private Ctor: SRConstructor | null;

  private _mode: RecognizerMode = 'off';
  private _listening = false;

  /** True while TTS is audible — transcripts are treated as echo unless loud. */
  private selfSpeaking = false;
  /** Timestamp until which results are discarded (post-TTS decay). */
  private echoGuardUntil = 0;

  private consumedIndex = 0;
  private restartTimer = 0;
  private restartDelay = 120;
  private stopping = false;
  private disposed = false;

  private commandBuffer = '';
  private silenceTimer = 0;

  /** Whether the current session got as far as opening the microphone. */
  private heardAudio = false;
  /** Sessions in a row that ended before the microphone opened. */
  private deadStarts = 0;
  /** This tab holds MIC_LOCK — or there are no Web Locks, and it is alone. */
  private ownsMic = false;
  private claiming = false;
  private releaseClaim: (() => void) | null = null;

  constructor(private readonly events: RecognizerEvents = {}) {
    this.Ctor = getConstructor();
    if (typeof window !== 'undefined') {
      window.addEventListener('focus', this.onFocus);
      window.addEventListener('pointerdown', this.onFocus, true);
      window.addEventListener('keydown', this.onFocus, true);
      document.addEventListener('visibilitychange', this.onFocus);
    }
  }

  static isSupported(): boolean {
    return getConstructor() !== null;
  }

  get mode() {
    return this._mode;
  }

  get listening() {
    return this._listening;
  }

  /* ---------------------------------------------------------------- */

  private build(): SpeechRecognitionLike | null {
    if (!this.Ctor) return null;

    const recognition = new this.Ctor();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      this._listening = true;
      this.heardAudio = false;
      this.events.onStateChange?.(true);
    };

    // Only an open microphone proves the session is healthy; `start` fires
    // even for a session that is aborted a tenth of a second later.
    recognition.onaudiostart = () => {
      this.heardAudio = true;
      this.deadStarts = 0;
      this.restartDelay = 120;
    };

    /* No barge-in on speechstart. It fires on any voice the microphone hears —
       including NEXUS's own, through the speakers — so it cut replies off
       within a syllable on any machine without headphones. Barge-in now waits
       for a transcript that is not an echo of what is being said. */

    recognition.onresult = (e) => this.handleResult(e);

    recognition.onerror = (e) => {
      const error = e.error;

      // 'no-speech' and 'aborted' are routine in continuous mode.
      if (error === 'no-speech' || error === 'aborted') return;

      const fatal = error === 'not-allowed' || error === 'service-not-allowed';
      if (fatal) {
        this._mode = 'off';
        this.stopping = true;
      }
      this.events.onError?.(error, fatal);
    };

    recognition.onend = () => {
      this._listening = false;
      this.events.onStateChange?.(false);

      // Chrome ends the session unprompted; restart unless we asked it to stop.
      if (this.stopping || this._mode === 'off' || this.disposed || !this.ownsMic) return;

      if (this.heardAudio) {
        // A normal end after listening (Chrome's silence timeout): straight back.
        this.restartDelay = 120;
      } else {
        // Died before the microphone opened: something else holds the speech
        // service. Restarting at once would only knock it out in turn.
        this.deadStarts++;
        if (this.deadStarts === 6) this.events.onError?.('busy', false);
        this.restartDelay = Math.min(8000, this.restartDelay * 2);
      }

      window.clearTimeout(this.restartTimer);
      this.restartTimer = window.setTimeout(() => this.begin(), this.restartDelay);
    };

    return recognition;
  }

  private handleResult(e: SREvent) {
    // Echo suppression: while NEXUS speaks, its own voice reaches the mic.
    if (this.selfSpeaking || performance.now() < this.echoGuardUntil) {
      let heard = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        heard += e.results[i][0].transcript;
      }
      const cleaned = heard.trim();

      // A short fragment during playback is almost certainly our own audio, and
      // so is a longer one made of the words being spoken. Anything else
      // substantial is a genuine interruption.
      if (cleaned.length > 6 && !NOISE.test(cleaned) && !this.events.isEcho?.(cleaned)) {
        this.events.onBargeIn?.();
      }
      this.consumedIndex = e.results.length;
      return;
    }

    let interim = '';
    let settled = '';

    for (let i = e.resultIndex; i < e.results.length; i++) {
      const result = e.results[i];
      const transcript = result[0].transcript;
      if (result.isFinal) settled += transcript;
      else interim += transcript;
    }

    const combined = `${settled} ${interim}`.trim();
    if (!combined) return;

    /* ---- Wake mode ---- */
    if (this._mode === 'wake') {
      const { hit, rest } = matchWake(combined);
      // "I am NEXUS", heard back from the speakers, must not wake NEXUS.
      if (hit && !this.events.isEcho?.(combined)) {
        this.consumedIndex = e.results.length;
        this.events.onWake?.(rest);
      }
      return;
    }

    /* ---- Command mode ---- */
    if (this._mode !== 'command') return;

    // The wake phrase often lands in the same breath as the command.
    const stripped = matchWake(combined);
    const text = stripped.hit ? stripped.rest : combined;

    if (interim) this.events.onPartial?.(text);

    if (settled) {
      this.commandBuffer = `${this.commandBuffer} ${settled}`.trim();

      // Wait a beat before committing: people pause mid-sentence, and firing on
      // the first final result truncates half of all real utterances.
      window.clearTimeout(this.silenceTimer);
      this.silenceTimer = window.setTimeout(() => this.commit(), 850);
    }
  }

  private commit() {
    const raw = this.commandBuffer.trim();
    this.commandBuffer = '';
    if (!raw) return;

    const stripped = matchWake(raw);
    const text = (stripped.hit ? stripped.rest : raw).trim();

    if (!text || NOISE.test(text)) return;
    // A transcript of NEXUS's own last sentence that finalised after playback
    // ended is not a question from the user.
    if (this.events.isEcho?.(text)) return;
    this.events.onFinal?.(text);
  }

  /** Force-commit whatever has been heard so far. */
  finishNow() {
    window.clearTimeout(this.silenceTimer);
    this.commit();
  }

  /* ---------------------------------------------------------------- */

  private begin() {
    if (this.disposed || this._mode === 'off' || !this.ownsMic) return;
    if (!this.recognition) this.recognition = this.build();
    if (!this.recognition) return;

    try {
      this.recognition.start();
    } catch {
      // "already started" — harmless, the session is alive.
    }
  }

  setMode(mode: RecognizerMode) {
    if (this._mode === mode) return;

    const previous = this._mode;
    this._mode = mode;

    if (mode === 'command') {
      this.commandBuffer = '';
      window.clearTimeout(this.silenceTimer);
    }

    if (mode === 'off') {
      this.stopping = true;
      window.clearTimeout(this.restartTimer);
      window.clearTimeout(this.silenceTimer);
      try {
        this.recognition?.abort();
      } catch {
        /* noop */
      }
      this.ownsMic = false;
      this.releaseClaim?.();
      this.releaseClaim = null;
      return;
    }

    this.stopping = false;
    // Arming comes from a user gesture in this tab, so this tab takes the mic.
    if (previous === 'off') this.claim();
  }

  /**
   * Take the microphone from any other NEXUS tab, then listen. The tab that
   * loses it stops quietly and waits to be switched back to (see onFocus).
   */
  private claim() {
    if (this.ownsMic) {
      this.begin();
      return;
    }
    const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
    if (!locks) {
      this.ownsMic = true;
      this.begin();
      return;
    }
    // One request at a time: a second steal from this same tab would read as
    // another tab taking the microphone.
    if (this.claiming) return;
    this.claiming = true;
    locks
      .request(MIC_LOCK, { steal: true }, () =>
        new Promise<void>((release) => {
          this.claiming = false;
          if (this.disposed || this._mode === 'off') {
            release();
            return;
          }
          this.releaseClaim = release;
          this.ownsMic = true;
          this.deadStarts = 0;
          this.restartDelay = 120;
          this.events.onClaim?.(true);
          this.begin();
        }),
      )
      .catch(() => {
        // Stolen: another NEXUS tab is listening now.
        this.claiming = false;
        if (!this.ownsMic) return;
        this.ownsMic = false;
        this.releaseClaim = null;
        window.clearTimeout(this.restartTimer);
        try {
          this.recognition?.abort();
        } catch {
          /* noop */
        }
        this.events.onClaim?.(false);
      });
  }

  /**
   * Switching to this tab, or using it, brings the microphone with it.
   * (`hasFocus()` is not checked: it is still false when a tab switch's
   * visibilitychange arrives.)
   */
  private onFocus = () => {
    if (this.disposed || this._mode === 'off' || this.ownsMic) return;
    if (document.visibilityState !== 'visible') return;
    this.claim();
  };

  /**
   * Tell the recognizer that NEXUS is speaking.
   *
   * The trailing guard window matters: audio keeps reverberating for a moment
   * after playback ends, and without it the tail of NEXUS's own last word gets
   * transcribed as a user command.
   */
  setSelfSpeaking(speaking: boolean) {
    this.selfSpeaking = speaking;
    if (!speaking) this.echoGuardUntil = performance.now() + 420;
  }

  dispose() {
    this.disposed = true;
    this.setMode('off');
    this.recognition = null;
    if (typeof window !== 'undefined') {
      window.removeEventListener('focus', this.onFocus);
      window.removeEventListener('pointerdown', this.onFocus, true);
      window.removeEventListener('keydown', this.onFocus, true);
      document.removeEventListener('visibilitychange', this.onFocus);
    }
  }
}
