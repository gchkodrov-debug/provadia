/**
 * NEXUS — Streaming sentence segmentation
 *
 * Gemini TTS has no streaming endpoint, so "speech begins before the response
 * completes" is achieved by segmenting the *token stream* into speakable units
 * and synthesising each one as soon as it closes.
 *
 * The hard part is that a naive split on `.` is wrong in all the ways that
 * matter for spoken output:
 *
 *   "1.24 percent"        -> must not split on the decimal point
 *   "Dr. Chen"            -> must not split on the honorific
 *   "e.g. Nvidia"         -> must not split mid-abbreviation
 *   "N.V.I.D.I.A."        -> must not split per letter
 *
 * Splitting wrongly is audible: you get a hard pause and a dropped intonation
 * contour in the middle of a number. So this is conservative — it only closes a
 * sentence when it is confident, and falls back to a soft break at clause
 * boundaries when a sentence runs long.
 */

/** Emit early for the first chunk so the reply starts fast. */
const FIRST_CHUNK_MIN = 12;
/** Normal minimum — below this, a fragment sounds clipped. */
const MIN_CHARS = 28;
/** Above this we break at the nearest clause boundary even mid-sentence. */
const SOFT_MAX = 220;

const ABBREVIATIONS = new Set([
  'mr', 'mrs', 'ms', 'dr', 'prof', 'sr', 'jr', 'st',
  'vs', 'etc', 'eg', 'ie', 'approx', 'inc', 'ltd', 'co',
  'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec',
  'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun',
  'am', 'pm', 'us', 'uk', 'eu', 'ai', 'no',
]);

/** Is the terminator at `i` a genuine sentence end? */
const isTerminal = (text: string, i: number): boolean => {
  const ch = text[i];
  if (ch !== '.' && ch !== '!' && ch !== '?') return false;

  // '!' and '?' are unambiguous.
  if (ch !== '.') return true;

  const prev = text[i - 1];
  const next = text[i + 1];

  // Decimal number: 1.24
  if (prev >= '0' && prev <= '9' && next >= '0' && next <= '9') return false;

  // Initialism: N.V. — a single capital before the dot, capital after.
  if (prev && /[A-Z]/.test(prev)) {
    const before = text[i - 2];
    if (!before || /[\s.]/.test(before)) return false;
  }

  // Known abbreviation immediately preceding.
  const wordMatch = /([A-Za-z]+)$/.exec(text.slice(Math.max(0, i - 12), i));
  if (wordMatch && ABBREVIATIONS.has(wordMatch[1].toLowerCase())) return false;

  // Ellipsis — treat the run as one terminator, handled by the caller.
  if (next === '.') return false;

  return true;
};

/**
 * Incremental segmenter.
 *
 * Feed it token deltas; it returns complete sentences as they close and retains
 * the remainder. Call `flush()` when the stream ends to drain the tail.
 */
export class SentenceStream {
  private buffer = '';
  private emitted = 0;

  /** @returns sentences ready for synthesis, in order */
  push(delta: string): string[] {
    this.buffer += delta;
    const out: string[] = [];

    for (;;) {
      const sentence = this.extract();
      if (!sentence) break;
      out.push(sentence);
      this.emitted++;
    }

    return out;
  }

  private extract(): string | null {
    const text = this.buffer;
    const minimum = this.emitted === 0 ? FIRST_CHUNK_MIN : MIN_CHARS;

    for (let i = 0; i < text.length; i++) {
      if (!isTerminal(text, i)) continue;

      // Consume any trailing terminators and closing punctuation.
      let end = i + 1;
      while (end < text.length && /[.!?"')\]]/.test(text[end])) end++;

      // Require trailing whitespace so we never cut a sentence the stream is
      // still mid-way through writing.
      if (end >= text.length) return null;
      if (!/\s/.test(text[end])) continue;

      const candidate = text.slice(0, end).trim();
      if (candidate.length < minimum) continue;

      this.buffer = text.slice(end).replace(/^\s+/, '');
      return candidate;
    }

    // No terminator, but the buffer is long — break at a clause boundary so a
    // rambling sentence does not stall speech entirely.
    if (text.length > SOFT_MAX) {
      const window = text.slice(0, SOFT_MAX);
      const boundary = Math.max(
        window.lastIndexOf(', '),
        window.lastIndexOf('; '),
        window.lastIndexOf(' — '),
        window.lastIndexOf(': '),
      );
      const cut = boundary > MIN_CHARS ? boundary + 1 : window.lastIndexOf(' ');
      if (cut > MIN_CHARS) {
        const candidate = text.slice(0, cut).trim();
        this.buffer = text.slice(cut).replace(/^\s+/, '');
        return candidate;
      }
    }

    return null;
  }

  /** Drain whatever is left, regardless of length. */
  flush(): string | null {
    const rest = this.buffer.trim();
    this.buffer = '';
    if (!rest) return null;
    this.emitted++;
    return rest;
  }

  reset() {
    this.buffer = '';
    this.emitted = 0;
  }

  get pending(): string {
    return this.buffer;
  }
}
