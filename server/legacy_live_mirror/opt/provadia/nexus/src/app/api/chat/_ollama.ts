/**
 * NEXUS — Ollama, natively (server only)
 *
 * The local engines talk to Ollama through its own /api/chat rather than its
 * OpenAI-compatible endpoint, because only the native API lets a request set
 * the context window (`num_ctx`). NEXUS's instructions and 26 tool
 * definitions come to ~6,500 tokens — 7,500 with a full memory and a long
 * conversation. Ollama's default window is chosen from GPU memory: 4,096
 * tokens below 24 GB. On Apple silicon its MLX runner grows the window as
 * needed (tested: a code word at the very start of a 6,500-token prompt was
 * recalled every time), but its llama.cpp runner — Windows, Linux, Intel
 * Macs — treats the window as a hard limit and silently drops the start of a
 * longer prompt, which is where NEXUS's instructions are. So every request
 * asks for LOCAL_CONTEXT. (OpenJarvis does the same, at 16K by default.)
 *
 * The native API also takes `think: false`, which keeps thinking models
 * (Qwen 3.5, DeepSeek-R1) from spending the reply on hidden reasoning.
 *
 * If the server isn't Ollama — LM Studio, llama.cpp's server — /api/chat is
 * missing and the caller falls back to the OpenAI-compatible endpoint.
 */

import { errorReason, type OAIMessage } from './_openai';

type Json = Record<string, unknown>;

/**
 * Measured worst case 7,503 tokens (instructions, 26 tools, 24 facts, 60
 * apps, 8 earlier exchanges); 12K leaves headroom. Memory follows the window:
 * qwen3.5:2b loaded at 12K took ~3.2–3.5 GB on Apple silicon, at 16K ~8 GB.
 */
export const LOCAL_CONTEXT = 12_288;

/**
 * How long Ollama keeps the model loaded after a request. Its default is five
 * minutes, and an assistant is asked something every so often, not
 * continuously: every question after a pause waited 10–40 s for the model to
 * load again (qwen3.5:9b on an RTX 3060), which read as NEXUS not answering.
 */
export const KEEP_ALIVE = '30m';

interface OllamaMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_calls?: { function: { name: string; arguments: Json } }[];
  tool_name?: string;
}

/** OpenAI-shaped messages → Ollama's: tool arguments as objects, tool results named. */
export const toOllamaMessages = (messages: OAIMessage[]): OllamaMessage[] => {
  const names = new Map<string, string>();
  return messages.map((m) => {
    if (m.role === 'assistant') {
      const calls = (m.tool_calls ?? []).map((c) => {
        names.set(c.id, c.function.name);
        let args: Json = {};
        try {
          args = c.function.arguments ? (JSON.parse(c.function.arguments) as Json) : {};
        } catch {
          /* keep {} */
        }
        return { function: { name: c.function.name, arguments: args } };
      });
      return { role: 'assistant', content: m.content ?? '', ...(calls.length ? { tool_calls: calls } : {}) };
    }
    if (m.role === 'tool') return { role: 'tool', content: m.content, tool_name: names.get(m.tool_call_id) };
    return { role: m.role, content: m.content };
  });
};

/**
 * Open a streamed native chat.
 *   { res }       streaming NDJSON — pump with pumpOllama
 *   { fatal }     Ollama answered and refused (e.g. model not pulled)
 *   'not-ollama'  no /api/chat here — use the OpenAI-compatible endpoint
 *   null          nothing answered
 */
export const openOllama = async (opts: {
  baseUrl: string;
  model: string;
  messages: OAIMessage[];
  tools: unknown[];
  maxTokens: number;
  signal: AbortSignal;
}): Promise<{ res: Response; model: string } | { fatal: string } | 'not-ollama' | null> => {
  const send = (think: boolean) =>
    fetch(`${opts.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: opts.model,
        messages: toOllamaMessages(opts.messages),
        tools: opts.tools,
        stream: true,
        keep_alive: KEEP_ALIVE,
        ...(think ? {} : { think: false }),
        options: { num_ctx: LOCAL_CONTEXT, num_predict: opts.maxTokens, temperature: 0.7 },
      }),
      signal: opts.signal,
    });
  let res: Response;
  try {
    res = await send(false);
    // A model that rejects the think flag outright: once more without it.
    if (res.status === 400) {
      const body = await res.clone().text().catch(() => '');
      if (/think/i.test(body)) res = await send(true);
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    return null;
  }
  if (res.ok && res.body) return { res, model: opts.model };
  const body = await res.text().catch(() => '');
  const reason = errorReason(body);
  if (res.status === 404 && /model/i.test(reason)) {
    return { fatal: `Ollama does not have the model "${opts.model}". Run: ollama pull ${opts.model} — or pick another in Setup → Brain.` };
  }
  if (res.status === 404 || res.status === 405) return 'not-ollama';
  return { fatal: `Ollama refused the request (${res.status}${reason ? `: ${reason}` : ''}).` };
};

/** Ollama's NDJSON stream → NEXUS events (same shapes as the other engines). */
export const pumpOllama = async (res: Response, emit: (event: Json) => void): Promise<void> => {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  let doneReason: string | undefined;
  const calls: { name: string; args: Json; id: string }[] = [];

  const handle = (line: string) => {
    if (!line.trim()) return;
    let chunk: { message?: { content?: string; tool_calls?: { function?: { name?: string; arguments?: Json | string } }[] }; done?: boolean; done_reason?: string; error?: string };
    try {
      chunk = JSON.parse(line);
    } catch {
      return;
    }
    if (chunk.error) throw new Error(chunk.error);
    const piece = chunk.message?.content ?? '';
    if (piece) {
      text += piece;
      emit({ type: 'text', delta: piece });
    }
    for (const c of chunk.message?.tool_calls ?? []) {
      if (!c.function?.name) continue;
      let args: Json = {};
      const raw = c.function.arguments;
      if (typeof raw === 'string') {
        try {
          args = JSON.parse(raw) as Json;
        } catch {
          /* keep {} */
        }
      } else if (raw && typeof raw === 'object') args = raw;
      calls.push({ name: c.function.name, args, id: `call_${Date.now().toString(36)}_${calls.length}` });
    }
    if (chunk.done) doneReason = chunk.done_reason;
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let i: number;
    while ((i = buffer.indexOf('\n')) >= 0) {
      handle(buffer.slice(0, i));
      buffer = buffer.slice(i + 1);
    }
  }
  handle(buffer);

  const parts: Json[] = [];
  if (text) parts.push({ text });
  for (const c of calls) {
    parts.push({ functionCall: { name: c.name, args: c.args, id: c.id } });
    emit({ type: 'tool', name: c.name, args: c.args, id: c.id });
  }
  if (parts.length) emit({ type: 'turn', content: { role: 'model', parts } });
  else if (doneReason === 'length') {
    emit({
      type: 'error',
      message: 'The model used its whole reply thinking and never answered. Pick a model without "thinking" in Setup → Brain, or update Ollama.',
    });
  }
  emit({ type: 'done', finishReason: doneReason === 'length' ? 'length' : 'stop' });
};

/** One real native request for Setup's Test — loads the model with NEXUS's context, so the first real turn is warm. */
export const probeOllama = async (
  baseUrl: string,
  model: string,
): Promise<{ ok: true; ms: number; reply: string } | { ok: false; error: string }> => {
  const t0 = Date.now();
  try {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        think: false,
        keep_alive: KEEP_ALIVE,
        messages: [{ role: 'user', content: 'Reply with the single word: ready' }],
        options: { num_ctx: LOCAL_CONTEXT, num_predict: 32, temperature: 0 },
      }),
      signal: AbortSignal.timeout(120_000),
    });
    const body = await res.text();
    if (!res.ok) return { ok: false, error: `${res.status}: ${errorReason(body)}` };
    const reply = ((JSON.parse(body) as { message?: { content?: string } }).message?.content ?? '').trim();
    if (!reply) return { ok: false, error: 'it answered with nothing' };
    return { ok: true, ms: Date.now() - t0, reply: reply.slice(0, 60) };
  } catch (err) {
    return { ok: false, error: /timeout|abort/i.test(String(err)) ? 'no reply within two minutes' : (err as Error).message };
  }
};
