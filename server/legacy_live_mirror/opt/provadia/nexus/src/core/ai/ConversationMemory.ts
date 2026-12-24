/**
 * NEXUS — Conversation Memory
 *
 * Holds the dialogue in Gemini's wire format.
 *
 * Two things this deliberately does NOT do:
 *
 *  1. It does not normalise parts into a friendlier shape. Gemini 3 attaches
 *     `thoughtSignature` to function calls and requires it echoed back verbatim
 *     on the following turn; any lossy transform silently degrades multi-step
 *     reasoning. Parts are stored exactly as received.
 *
 *  2. It does not store the environment context. That is rebuilt fresh every
 *     turn from live state — stale context in history is worse than none,
 *     because the model treats it as fact.
 */

import type { GeminiContent, GeminiPart } from './types';

/**
 * Turn budget.
 *
 * Long histories are the main driver of latency and token cost, and voice
 * conversations rarely reference more than a few turns back. We keep the tail
 * and always cut on a user boundary so the model never opens on a dangling
 * model turn or an orphaned functionResponse.
 */
const MAX_TURNS = 16;

export class ConversationMemory {
  private contents: GeminiContent[] = [];

  /** Everything in wire format, ready to send. */
  get history(): GeminiContent[] {
    return this.contents;
  }

  get isEmpty(): boolean {
    return this.contents.length === 0;
  }

  get turnCount(): number {
    return this.contents.length;
  }

  addUser(text: string) {
    this.contents.push({ role: 'user', parts: [{ text }] });
    this.trim();
    return this;
  }

  /** Append the model turn exactly as the server reconstructed it. */
  addModelTurn(content: GeminiContent) {
    if (!content.parts?.length) return this;
    this.contents.push(content);
    this.trim();
    return this;
  }

  addModelText(text: string) {
    if (!text.trim()) return this;
    return this.addModelTurn({ role: 'model', parts: [{ text }] });
  }

  /**
   * Tool results go back as a `user` turn containing functionResponse parts —
   * that is the shape the API expects, despite them not being user speech.
   */
  addToolResponses(responses: { name: string; response: Record<string, unknown>; id?: string }[]) {
    if (!responses.length) return this;
    const parts: GeminiPart[] = responses.map((r) => ({
      functionResponse: { name: r.name, response: r.response, ...(r.id ? { id: r.id } : {}) },
    }));
    this.contents.push({ role: 'user', parts });
    this.trim();
    return this;
  }

  /**
   * Mark a reply as cut short.
   *
   * Without this the model has no idea it was interrupted and will happily
   * assume the user heard the whole thing — so follow-ups like "what was that
   * last bit?" fail. A short annotation costs almost nothing and fixes it.
   */
  markInterrupted(spokenSoFar: string) {
    const last = this.contents[this.contents.length - 1];
    if (last?.role !== 'model') return this;

    const note = spokenSoFar.trim()
      ? `[The user interrupted you here. They only heard: "${spokenSoFar.trim().slice(-160)}"]`
      : '[The user interrupted you before you were audible.]';

    last.parts.push({ text: note });
    return this;
  }

  private trim() {
    if (this.contents.length <= MAX_TURNS) return;

    let cut = this.contents.length - MAX_TURNS;

    // Advance to the next plain user turn so we never begin mid-exchange or on
    // a functionResponse whose originating call has been dropped.
    while (cut < this.contents.length) {
      const candidate = this.contents[cut];
      const isPlainUser =
        candidate.role === 'user' && candidate.parts.every((p) => p.functionResponse === undefined);
      if (isPlainUser) break;
      cut++;
    }

    this.contents = this.contents.slice(cut);
  }

  clear() {
    this.contents = [];
    return this;
  }
}
