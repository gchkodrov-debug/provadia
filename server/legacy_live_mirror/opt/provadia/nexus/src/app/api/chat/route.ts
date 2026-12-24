/**
 * NEXUS — Gemini streaming proxy
 *
 * The browser never sees the API key. It posts conversation state here; this
 * route attaches credentials, injects the system instruction and tool schema,
 * calls `streamGenerateContent`, and re-streams the result as NDJSON.
 *
 * Why translate SSE → NDJSON instead of piping Gemini's stream straight
 * through:
 *   - Gemini's SSE frames can split mid-JSON across network chunks; parsing
 *     must happen somewhere, and doing it once here beats doing it in every
 *     client.
 *   - It lets us collapse Gemini's payload into the handful of events the UI
 *     actually cares about, so the client never touches a raw model response.
 *   - Errors (quota, auth, safety) become first-class stream events instead of
 *     a dead connection.
 */

import { openOllama, pumpOllama } from './_ollama';
import { NextRequest } from 'next/server';

import { SYSTEM_INSTRUCTION, buildContextBlock } from '@/core/ai/prompt';
import { FUNCTION_DECLARATIONS, buildTools } from '@/core/ai/tools';
import { getSettings } from '../_settings';
import { needsLiveWeb, openOpenAICompatible, pumpOpenAICompatible, toOpenAIMessages, toOpenAITools } from './_openai';
import type { AssistantContext, GeminiContent, GroundingSource } from '@/core/ai/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta';

/**
 * Model fallback chain.
 *
 * Free-tier keys are metered *per model per day* — `gemini-3-flash-preview`
 * allows only 20 requests/day, which a single afternoon of development
 * exhausts. Rather than the assistant simply dying at that point, we walk down
 * a chain of progressively lighter models until one has headroom.
 *
 * Order is capability-first: the best model that still answers wins. Each
 * exhausted model is remembered for the rest of the hour so subsequent turns
 * skip straight past it instead of paying a failed round trip every time.
 */
const MODEL_CHAIN = ['gemini-3-flash-preview', 'gemini-flash-lite-latest'];
const MODEL_COOLDOWN_MS = 60 * 60_000;
const exhaustedModels = new Map<string, number>();

/** Hard ceiling on reply length. The output is spoken and rendered in 3D. */
const MAX_OUTPUT_TOKENS = 460;

/**
 * Search-grounding circuit breaker.
 *
 * Google Search grounding sits in a *separate, much smaller* quota bucket than
 * ordinary generation — on a free-tier key it is routinely exhausted while
 * plain generation still has plenty of headroom. Discovering this the hard way
 * cost real debugging time, so the behaviour is now explicit:
 *
 *   1. Try the request with grounding.
 *   2. If it 429s, immediately retry WITHOUT grounding rather than failing.
 *   3. Remember the failure for a few minutes so every subsequent turn skips
 *      straight to the ungrounded call instead of paying the round trip.
 *
 * The assistant loses live web facts but keeps working, and the client is told
 * so it can say "grounding offline" rather than silently inventing answers.
 */
const GROUNDING_COOLDOWN_MS = 5 * 60_000;
let groundingBlockedUntil = 0;

interface ChatRequestBody {
  /** Full conversation in Gemini wire format, oldest first. */
  contents: GeminiContent[];
  context: AssistantContext;
  /** Disabled on tool-response turns — grounding is only useful on the first pass. */
  enableSearch?: boolean;
}

const encoder = new TextEncoder();

const line = (obj: unknown) => encoder.encode(`${JSON.stringify(obj)}\n`);

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  /** Why local first handed this turn to Gemini, when it did. */
  let localFallback: string | null = null;

  let body: ChatRequestBody;
  try {
    body = (await req.json()) as ChatRequestBody;
  } catch {
    return new Response(JSON.stringify({ type: 'error', message: 'Malformed request' }), {
      status: 400,
    });
  }

  /* ---- Which brain answers ----
     Gemini is the default. A local model (Ollama) or an OpenJarvis server
     can take over entirely, or — "local first", after OpenJarvis — answer
     everything except questions that need the live web, falling back to
     Gemini whenever the local engine cannot be reached. */
  const { settings } = await getSettings();
  const brain = settings.brain;
  const wantsLocal =
    brain.engine === 'local' ||
    brain.engine === 'openjarvis' ||
    (brain.engine === 'auto' && !needsLiveWeb(body.contents));

  if (wantsLocal) {
    const viaOpenJarvis = brain.engine === 'openjarvis';
    const baseUrl = viaOpenJarvis ? brain.openjarvisUrl : brain.localUrl;
    const model = viaOpenJarvis ? brain.openjarvisModel : brain.localModel;
    const label = viaOpenJarvis ? 'OpenJarvis' : 'The local model';

    const system = `${SYSTEM_INSTRUCTION}\n\n${buildContextBlock(body.context)}\n\nYou are running on ${
      viaOpenJarvis ? 'an OpenJarvis server' : "a model on the user's own machine"
    }. You have no live web search on this engine; for breaking news or live facts, say you would need the cloud engine.`;

    const messages = toOpenAIMessages(system, body.contents);
    const tools = toOpenAITools(FUNCTION_DECLARATIONS as unknown as Record<string, unknown>[]);
    let opened: Awaited<ReturnType<typeof openOpenAICompatible>> = null;
    /** Which wire format the stream uses — Ollama's own, or OpenAI's. */
    let native = false;
    try {
      // Local engines: Ollama's own API first — it alone lets NEXUS set the
      // context window (see _ollama.ts). Anything that isn't Ollama falls
      // through to the OpenAI-compatible endpoint.
      const viaOllama = viaOpenJarvis
        ? 'not-ollama'
        : await openOllama({ baseUrl, model, messages, tools, maxTokens: MAX_OUTPUT_TOKENS, signal: req.signal });
      if (viaOllama !== 'not-ollama') {
        opened = viaOllama;
        native = true;
      } else {
        opened = await openOpenAICompatible({
          baseUrl,
          model,
          messages,
          tools,
          maxTokens: MAX_OUTPUT_TOKENS,
          signal: req.signal,
          label,
          noThinking: !viaOpenJarvis,
        });
      }
    } catch {
      return new Response(null, { status: 499 }); // the user interrupted
    }

    // Refused (bad model, bad request, server error). Local first falls back
    // to Gemini and says why; the other engines report the reason.
    if (opened && 'fatal' in opened && brain.engine === 'auto' && apiKey) {
      localFallback = `${opened.fatal} Gemini answered.`;
    } else if (opened && 'fatal' in opened) {
      return new Response(line({ type: 'error', message: opened.fatal }), {
        status: 200,
        headers: { 'Content-Type': 'application/x-ndjson' },
      });
    }

    if (opened && 'res' in opened) {
      const res = opened.res;
      const servedModel = opened.model;
      return new Response(
        new ReadableStream<Uint8Array>({
          async start(controller) {
            try {
              const emit = (e: Record<string, unknown>) => controller.enqueue(line(e));
              await (native ? pumpOllama(res, emit) : pumpOpenAICompatible(res, emit));
            } catch (err) {
              if ((err as Error)?.name !== 'AbortError') {
                controller.enqueue(line({ type: 'error', message: `${label} stopped: ${(err as Error).message}` }));
              }
            } finally {
              controller.close();
            }
          },
        }),
        {
          headers: {
            'Content-Type': 'application/x-ndjson; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            'X-Accel-Buffering': 'no',
            'X-Nexus-Model': `${viaOpenJarvis ? 'openjarvis' : 'local'}:${servedModel || 'default'}`,
          },
        },
      );
    }

    // Unreachable. Only "local first" may fall back — "local only" means local only.
    if (!opened && (brain.engine !== 'auto' || !apiKey)) {
      return new Response(
        line({
          type: 'error',
          message: `${label} isn't answering at ${baseUrl}. Start it${viaOpenJarvis ? ' (jarvis serve)' : ' (ollama serve)'}, or change the engine in Setup → Brain.`,
        }),
        { status: 200, headers: { 'Content-Type': 'application/x-ndjson' } },
      );
    }
    if (!opened) localFallback = 'Local model unreachable — Gemini answered.';
  }

  if (!apiKey) {
    return new Response(
      JSON.stringify({ type: 'error', message: 'GEMINI_API_KEY is not configured' }),
      { status: 500, headers: { 'Content-Type': 'application/x-ndjson' } },
    );
  }

  // An explicit override pins the chain to one model; otherwise walk the chain.
  const override = process.env.GEMINI_MODEL;
  const chain = override ? [override, ...MODEL_CHAIN.filter((m) => m !== override)] : MODEL_CHAIN;

  const buildPayload = (withSearch: boolean) => ({
    contents: body.contents,
    // Static persona first, volatile state second — keeps the cacheable part stable.
    systemInstruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }, { text: buildContextBlock(body.context) }],
    },
    tools: buildTools(withSearch),
    generationConfig: {
      temperature: 0.75,
      topP: 0.94,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
    safetySettings: [
      'HARM_CATEGORY_HARASSMENT',
      'HARM_CATEGORY_HATE_SPEECH',
      'HARM_CATEGORY_SEXUALLY_EXPLICIT',
      'HARM_CATEGORY_DANGEROUS_CONTENT',
    ].map((category) => ({ category, threshold: 'BLOCK_ONLY_HIGH' })),
  });

  const call = (targetModel: string, withSearch: boolean) =>
    fetch(`${API_ROOT}/models/${targetModel}:streamGenerateContent?alt=sse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(buildPayload(withSearch)),
      signal: req.signal,
    });

  const searchRequested = body.enableSearch !== false;
  let searchAllowed = searchRequested && Date.now() > groundingBlockedUntil;

  let upstream: Response | null = null;
  let groundingDropped = searchRequested && !searchAllowed;
  let usedModel = chain[0];

  try {
    for (const candidate of chain) {
      const cooldown = exhaustedModels.get(candidate);
      if (cooldown && Date.now() < cooldown) continue;

      usedModel = candidate;
      upstream = await call(candidate, searchAllowed);

      // Grounding quota is separate and much smaller than generation quota.
      // Drop it before giving up on the model entirely.
      if (upstream.status === 429 && searchAllowed) {
        groundingBlockedUntil = Date.now() + GROUNDING_COOLDOWN_MS;
        groundingDropped = true;
        searchAllowed = false;
        upstream = await call(candidate, false);
      }

      if (upstream.status !== 429) break;

      // Daily quota for this model is gone — remember and try the next one.
      exhaustedModels.set(candidate, Date.now() + MODEL_COOLDOWN_MS);
      upstream = null;
    }

    if (!upstream) {
      // Every model in the chain is exhausted. Retry the last one so the client
      // receives the real upstream error rather than a synthetic one.
      upstream = await call(chain[chain.length - 1], false);
      usedModel = chain[chain.length - 1];
    }
  } catch (err) {
    return new Response(
      line({ type: 'error', message: `Upstream unreachable: ${(err as Error).message}` }),
      { status: 200, headers: { 'Content-Type': 'application/x-ndjson' } },
    );
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => '');
    let message = `Gemini error ${upstream.status}`;
    try {
      const parsed = JSON.parse(detail) as { error?: { message?: string } };
      if (parsed.error?.message) message = parsed.error.message;
    } catch {
      /* non-JSON error body — keep the status line */
    }

    // 429 is the common one on free-tier keys. Surface it as a stream event so
    // the UI can degrade to a spoken apology rather than a dead connection.
    return new Response(
      line({
        type: 'error',
        message,
        code: upstream.status,
        retryAfter: Number(upstream.headers.get('retry-after') ?? 0) || undefined,
      }),
      { status: 200, headers: { 'Content-Type': 'application/x-ndjson' } },
    );
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body!.getReader();
      const decoder = new TextDecoder();

      let buffer = '';
      /** Reconstructed model turn — replayed into history so signatures survive. */
      const modelParts: GeminiContent['parts'] = [];

      if (localFallback) {
        controller.enqueue(
          line({ type: 'notice', kind: 'local-unavailable', message: localFallback }),
        );
      }

      if (groundingDropped) {
        controller.enqueue(
          line({
            type: 'notice',
            kind: 'grounding-unavailable',
            message: 'Search grounding is out of quota — answering without live web results.',
          }),
        );
      }
      let textAccum = '';
      let finishReason: string | undefined;
      const sources = new Map<string, GroundingSource>();

      const flushText = () => {
        if (textAccum) {
          modelParts.push({ text: textAccum });
          textAccum = '';
        }
      };

      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // SSE frames are newline-delimited; a chunk may end mid-line.
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const raw of lines) {
            const trimmed = raw.trim();
            if (!trimmed.startsWith('data:')) continue;

            const json = trimmed.slice(5).trim();
            if (!json || json === '[DONE]') continue;

            let chunk: {
              candidates?: Array<{
                content?: { parts?: Array<Record<string, unknown>> };
                finishReason?: string;
                groundingMetadata?: {
                  groundingChunks?: Array<{ web?: { title?: string; uri?: string } }>;
                };
              }>;
              promptFeedback?: { blockReason?: string };
            };

            try {
              chunk = JSON.parse(json);
            } catch {
              continue; // partial frame; the next read completes it
            }

            if (chunk.promptFeedback?.blockReason) {
              controller.enqueue(
                line({ type: 'error', message: `Blocked: ${chunk.promptFeedback.blockReason}` }),
              );
              continue;
            }

            const candidate = chunk.candidates?.[0];
            if (!candidate) continue;

            if (candidate.finishReason) finishReason = candidate.finishReason;

            for (const web of candidate.groundingMetadata?.groundingChunks ?? []) {
              if (web.web?.uri) {
                sources.set(web.web.uri, {
                  title: web.web.title || new URL(web.web.uri).hostname,
                  uri: web.web.uri,
                });
              }
            }

            for (const part of candidate.content?.parts ?? []) {
              // Thought summaries are internal reasoning — never spoken.
              if (part.thought === true) continue;

              if (typeof part.text === 'string' && part.text.length) {
                textAccum += part.text;
                controller.enqueue(line({ type: 'text', delta: part.text }));
              }

              if (part.functionCall) {
                flushText();
                const call = part.functionCall as {
                  name: string;
                  args?: Record<string, unknown>;
                  id?: string;
                };
                // Preserve thoughtSignature: Gemini 3 requires it echoed back.
                modelParts.push({
                  functionCall: { name: call.name, args: call.args ?? {}, id: call.id },
                  ...(typeof part.thoughtSignature === 'string'
                    ? { thoughtSignature: part.thoughtSignature }
                    : {}),
                });
                controller.enqueue(
                  line({
                    type: 'tool',
                    name: call.name,
                    args: call.args ?? {},
                    id: call.id,
                  }),
                );
              }
            }
          }
        }

        flushText();

        if (sources.size) {
          controller.enqueue(line({ type: 'sources', sources: [...sources.values()] }));
        }

        // Hand back the exact model turn so the client can append it verbatim.
        if (modelParts.length) {
          controller.enqueue(line({ type: 'turn', content: { role: 'model', parts: modelParts } }));
        }

        controller.enqueue(line({ type: 'done', finishReason }));
      } catch (err) {
        if ((err as Error)?.name !== 'AbortError') {
          controller.enqueue(line({ type: 'error', message: (err as Error).message }));
        }
      } finally {
        controller.close();
        reader.releaseLock();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      // Defeats proxy buffering, which would otherwise defeat the whole point.
      'X-Accel-Buffering': 'no',
      'X-Nexus-Model': usedModel,
    },
  });
}
