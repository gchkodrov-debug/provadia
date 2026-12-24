/**
 * NEXUS — OpenAI-compatible engine (server only)
 *
 * Lets NEXUS think with a model on this machine (Ollama) or through an
 * OpenJarvis server — both speak the OpenAI chat-completions protocol — while
 * everything above the chat route stays exactly as it is.
 *
 * The conversation is stored in Gemini's wire format (that is what the cloud
 * engine needs, thought signatures and all), so this module translates both
 * ways: Gemini contents → OpenAI messages on the way out, and OpenAI stream
 * chunks → the same NDJSON events the Gemini path emits on the way back,
 * including a reconstructed model turn so history stays coherent whichever
 * engine answered which turn.
 *
 * Tool calls survive the trip. Gemini parts often carry no call id, so ids are
 * assigned deterministically by position and matched to the function
 * responses that follow, name by name.
 */

import type { GeminiContent } from '@/core/ai/types';

type Json = Record<string, unknown>;

interface OAIToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

export type OAIMessage =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string; tool_calls?: OAIToolCall[] }
  | { role: 'tool'; tool_call_id: string; content: string };

/** Gemini contents → OpenAI messages, with tool-call ids paired up. */
export const toOpenAIMessages = (system: string, contents: GeminiContent[]): OAIMessage[] => {
  const out: OAIMessage[] = [{ role: 'system', content: system }];
  /** Ids issued for calls not yet answered, by function name, oldest first. */
  const open = new Map<string, string[]>();

  contents.forEach((turn, t) => {
    if (turn.role === 'model') {
      const text = turn.parts.map((p) => p.text ?? '').join('');
      const calls: OAIToolCall[] = [];
      turn.parts.forEach((p, k) => {
        if (!p.functionCall) return;
        const id = p.functionCall.id || `call_${t}_${k}`;
        calls.push({ id, type: 'function', function: { name: p.functionCall.name, arguments: JSON.stringify(p.functionCall.args ?? {}) } });
        open.set(p.functionCall.name, [...(open.get(p.functionCall.name) ?? []), id]);
      });
      // '' rather than null: OpenAI accepts either, but OpenJarvis (and other strict servers) require a string.
      if (text || calls.length) out.push({ role: 'assistant', content: text, ...(calls.length ? { tool_calls: calls } : {}) });
      return;
    }

    // User turn: plain text, or the results of the model's tool calls.
    const text = turn.parts.map((p) => p.text ?? '').join('').trim();
    for (const p of turn.parts) {
      if (!p.functionResponse) continue;
      const queue = open.get(p.functionResponse.name) ?? [];
      const id = p.functionResponse.id || queue.shift() || `call_orphan_${t}`;
      open.set(p.functionResponse.name, queue);
      out.push({ role: 'tool', tool_call_id: id, content: JSON.stringify(p.functionResponse.response ?? {}) });
    }
    if (text) out.push({ role: 'user', content: text });
  });

  return out;
};

/** Gemini's schema dialect (TYPE in capitals) → JSON Schema. */
const toJsonSchema = (s: unknown): unknown => {
  if (Array.isArray(s)) return s.map(toJsonSchema);
  if (!s || typeof s !== 'object') return s;
  const out: Json = {};
  for (const [k, v] of Object.entries(s as Json)) {
    out[k] = k === 'type' && typeof v === 'string' ? v.toLowerCase() : toJsonSchema(v);
  }
  return out;
};

export const toOpenAITools = (declarations: readonly Json[]) =>
  declarations.map((d) => ({
    type: 'function' as const,
    function: {
      name: d.name as string,
      description: d.description as string,
      parameters: toJsonSchema(d.parameters ?? { type: 'OBJECT', properties: {} }),
    },
  }));

/**
 * Open a streaming completion. Resolves to the live response, to a fatal
 * message the user should hear (a missing model), or to null when the engine
 * could not be reached at all — decided before a single byte is sent, so the
 * caller can still fall back to the cloud cleanly.
 */
/* ---------------------------------------------------------------- */
/* Which model                                                       */
/* ---------------------------------------------------------------- */

const modelCache = new Map<string, { id: string; at: number }>();

/**
 * The model to ask for. An empty setting means "the server's default" — but
 * OpenJarvis's API, like OpenAI's, requires a model name on every request, so
 * the default is looked up from the server's own /v1/models (the first entry
 * is the one it is configured to serve) and remembered for a minute.
 */
export const resolveModel = async (baseUrl: string, model: string): Promise<string> => {
  if (model.trim()) return model.trim();
  const hit = modelCache.get(baseUrl);
  if (hit && Date.now() - hit.at < 60_000) return hit.id;
  try {
    const res = await fetch(`${baseUrl}/v1/models`, { signal: AbortSignal.timeout(3000) });
    const j = (await res.json()) as { data?: { id?: string }[] };
    const id = j.data?.find((m) => m.id)?.id ?? '';
    if (id) modelCache.set(baseUrl, { id, at: Date.now() });
    return id;
  } catch {
    return '';
  }
};

/** A short, readable reason from an error body — FastAPI's `detail`, OpenAI's `error.message`, or text. */
export const errorReason = (body: string): string => {
  try {
    const j = JSON.parse(body) as { detail?: unknown; error?: { message?: string } | string };
    if (typeof j.error === 'string') return j.error;
    if (j.error?.message) return j.error.message;
    if (Array.isArray(j.detail)) {
      return j.detail.map((d: { loc?: unknown[]; msg?: string }) => `${(d.loc ?? []).slice(1).join('.')}: ${d.msg ?? ''}`).join('; ');
    }
    if (typeof j.detail === 'string') return j.detail;
  } catch {
    /* not JSON */
  }
  return body.trim().slice(0, 160);
};

/**
 * Open a streamed chat completion.
 *
 *   { res }    — streaming; pump it
 *   { fatal }  — the server answered and refused (bad model, bad request,
 *                server error): say exactly why
 *   null       — nothing answered at that address
 */
export const openOpenAICompatible = async (opts: {
  baseUrl: string;
  model: string;
  messages: OAIMessage[];
  tools: ReturnType<typeof toOpenAITools>;
  maxTokens: number;
  signal: AbortSignal;
  label: string;
  /**
   * Ask the server not to "think" before answering. Thinking models (Qwen
   * 3.5, DeepSeek-R1…) otherwise spend the whole reply budget reasoning and
   * answer nothing — and a voice assistant can't wait for an essay. Ollama
   * takes this as `reasoning_effort: "none"` on its OpenAI-compatible API.
   * (OpenJarvis already turns thinking off itself.)
   */
  noThinking?: boolean;
}): Promise<{ res: Response; model: string } | { fatal: string } | null> => {
  const model = await resolveModel(opts.baseUrl, opts.model);
  const send = (noThinking: boolean) =>
    fetch(`${opts.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model || 'default',
        messages: opts.messages,
        tools: opts.tools,
        stream: true,
        temperature: 0.7,
        max_tokens: opts.maxTokens,
        ...(noThinking ? { reasoning_effort: 'none' } : {}),
      }),
      signal: opts.signal,
    });
  let res: Response;
  try {
    res = await send(!!opts.noThinking);
    // An older server, or a model that rejects the option: once more without it.
    if (!res.ok && opts.noThinking && res.status === 400) {
      const body = await res.clone().text().catch(() => '');
      if (/reason|think/i.test(body)) res = await send(false);
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    return null;
  }
  if (res.ok && res.body) return { res, model };
  const reason = errorReason(await res.text().catch(() => ''));
  if (res.status === 404 && /model/i.test(reason)) {
    return { fatal: `${opts.label} does not have the model "${model}". Pull it, or pick another in Setup → Brain.` };
  }
  return { fatal: `${opts.label} refused the request (${res.status}${reason ? `: ${reason}` : ''}).` };
};

/**
 * One tiny real request — what Setup's Test uses, so "it works" means NEXUS
 * can actually talk to it, not merely that something answers /health.
 * A cold model can take a while to load the first time.
 */
export const probeChat = async (
  baseUrl: string,
  model: string,
  noThinking = false,
): Promise<{ ok: true; model: string; ms: number; reply: string } | { ok: false; error: string }> => {
  const m = await resolveModel(baseUrl, model);
  const t0 = Date.now();
  try {
    const res = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: m || 'default',
        messages: [{ role: 'user', content: 'Reply with the single word: ready' }],
        stream: false,
        max_tokens: 64,
        temperature: 0,
        ...(noThinking ? { reasoning_effort: 'none' } : {}),
      }),
      signal: AbortSignal.timeout(120_000),
    });
    const body = await res.text();
    if (!res.ok) return { ok: false, error: `${res.status}: ${errorReason(body)}` };
    const j = JSON.parse(body) as { choices?: { message?: { content?: string }; finish_reason?: string }[] };
    const reply = (j.choices?.[0]?.message?.content ?? '').trim();
    if (!reply) {
      return {
        ok: false,
        error:
          j.choices?.[0]?.finish_reason === 'length'
            ? 'it spent its whole reply thinking and gave no answer — use a model without "thinking", or a newer Ollama'
            : 'it answered with nothing',
      };
    }
    return { ok: true, model: m, ms: Date.now() - t0, reply: reply.slice(0, 60) };
  } catch (err) {
    return { ok: false, error: /timeout|abort/i.test(String(err)) ? 'no reply within two minutes' : (err as Error).message };
  }
};

/** Translate an OpenAI-compatible SSE stream into NEXUS's events, as they arrive. */
export const pumpOpenAICompatible = async (res: Response, emit: (event: Json) => void): Promise<void> => {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  let finishReason: string | undefined;
  const calls = new Map<number, { id: string; name: string; args: string }>();

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const raw of lines) {
        const line = raw.trim();
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        let chunk: {
          choices?: {
            delta?: { content?: string | null; tool_calls?: { index?: number; id?: string; function?: { name?: string; arguments?: string } }[] };
            finish_reason?: string | null;
          }[];
        };
        try {
          chunk = JSON.parse(data);
        } catch {
          continue;
        }
        const choice = chunk.choices?.[0];
        if (!choice) continue;
        if (choice.finish_reason) finishReason = choice.finish_reason;
        const delta = choice.delta ?? {};
        if (delta.content) {
          text += delta.content;
          emit({ type: 'text', delta: delta.content });
        }
        for (const tc of delta.tool_calls ?? []) {
          const i = tc.index ?? calls.size;
          const cur = calls.get(i) ?? { id: tc.id || `call_local_${Date.now().toString(36)}_${i}`, name: '', args: '' };
          if (tc.id) cur.id = tc.id;
          if (tc.function?.name) cur.name += tc.function.name;
          if (tc.function?.arguments) cur.args += tc.function.arguments;
          calls.set(i, cur);
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  // Tool calls are emitted whole, once their arguments have finished arriving.
  const parts: GeminiContent['parts'] = [];
  if (text) parts.push({ text });
  for (const c of calls.values()) {
    if (!c.name) continue;
    let args: Json = {};
    try {
      args = c.args ? (JSON.parse(c.args) as Json) : {};
    } catch {
      /* a small model producing malformed JSON: call with no arguments rather than fail */
    }
    parts.push({ functionCall: { name: c.name, args, id: c.id } });
    emit({ type: 'tool', name: c.name, args, id: c.id });
  }
  if (parts.length) emit({ type: 'turn', content: { role: 'model', parts } });
  else if (finishReason === 'length') {
    // Nothing said and nothing done: the budget went on hidden reasoning.
    emit({
      type: 'error',
      message: 'The model used its whole reply thinking and never answered. Pick a model without "thinking" in Setup → Brain, or update Ollama.',
    });
  }
  emit({ type: 'done', finishReason });
};

/**
 * Local first: does this question need the live web? Those go to the cloud
 * engine with search; everything else is answered on the device.
 */
export const needsLiveWeb = (contents: GeminiContent[]): boolean => {
  const lastUser = [...contents].reverse().find((c) => c.role === 'user' && c.parts.some((p) => p.text));
  const text = lastUser?.parts.map((p) => p.text ?? '').join(' ') ?? '';
  return /\b(latest|news|headlines?|score|who won|price of|stock price|this week|search (?:the web|for)|look up|google|current(?:ly)? (?:happening|events?)|what happened)\b/i.test(
    text,
  );
};
