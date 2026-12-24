/**
 * NEXUS — Text-to-Speech proxy
 *
 * Synthesises one sentence at a time and returns raw PCM.
 *
 * Design notes:
 *
 *  - The TTS models live on `v1alpha`, not `v1beta`. This cost real debugging
 *    time; the model list advertises them but v1beta 404s on the request.
 *
 *  - Gemini TTS has no streaming endpoint, so the *caller* is responsible for
 *    chunking: the client synthesises sentence-by-sentence as tokens arrive,
 *    which is what lets speech begin before the response has finished
 *    generating. Requesting the whole paragraph would serialise the two.
 *
 *  - We return raw 16-bit PCM rather than wrapping it in a WAV container. The
 *    client decodes straight into an AudioBuffer and routes it through the
 *    spatial panner, so a container header would only be stripped again.
 *
 *  - The upstream call has a ceiling. Measured single-sentence latency ranged
 *    from 3.8 s to requests still unanswered after 60 s. A route that simply
 *    waits holds a connection open for a sentence nobody will hear; it now
 *    answers 504 and the client speaks the sentence locally.
 */

import { NextRequest } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const API_ROOT = 'https://generativelanguage.googleapis.com/v1alpha';
const DEFAULT_TTS_MODEL = 'gemini-2.5-flash-preview-tts';

/**
 * Voice choice matters more than it looks.
 *
 * NEXUS is meant to read as a calm operator, so we want a low, even delivery
 * rather than a bright assistant voice. Charon is the darkest of the prebuilt
 * set and sits well against the ambient pad without fighting it.
 */
const DEFAULT_VOICE = 'Charon';

/** Sentence-length guard — anything longer is a prompt-injection or a bug. */
const MAX_CHARS = 700;

/** Upstream ceiling, covering both the request and reading its body. */
const UPSTREAM_TIMEOUT_MS = 12_000;

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: 'GEMINI_API_KEY is not configured' }, { status: 500 });
  }

  let body: { text?: string; voice?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Malformed request' }, { status: 400 });
  }

  const text = (body.text ?? '').trim().slice(0, MAX_CHARS);
  if (!text) return Response.json({ error: 'Empty text' }, { status: 400 });

  const model = process.env.GEMINI_TTS_MODEL || DEFAULT_TTS_MODEL;
  const voice = body.voice || DEFAULT_VOICE;

  /* One controller for the whole upstream exchange: aborted by the ceiling,
     or by the client going away (the user interrupted). */
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, UPSTREAM_TIMEOUT_MS);
  const onClientAbort = () => controller.abort();
  req.signal.addEventListener('abort', onClientAbort);

  try {
    const upstream = await fetch(`${API_ROOT}/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      signal: controller.signal,
      body: JSON.stringify({
        // The style directive shapes prosody. Without it the model reads in a
        // flat announcer register that undercuts the whole interaction.
        contents: [
          {
            parts: [
              {
                text: `Say this calmly and naturally, like a composed assistant speaking to one person in a quiet room. Do not sound theatrical:\n\n${text}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
      }),
    });

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => '');
      let message = `TTS error ${upstream.status}`;
      try {
        const parsed = JSON.parse(detail) as { error?: { message?: string } };
        if (parsed.error?.message) message = parsed.error.message;
      } catch {
        /* keep status line */
      }
      // The client falls back to the Web Speech API on any failure here, so this
      // must stay a clean, fast error rather than a hang.
      return Response.json({ error: message }, { status: upstream.status });
    }

    const json = (await upstream.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> };
      }>;
    };

    const inline = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
    if (!inline?.data) {
      return Response.json({ error: 'No audio returned' }, { status: 502 });
    }

    // mimeType looks like: audio/L16;codec=pcm;rate=24000
    const rate = Number(/rate=(\d+)/.exec(inline.mimeType ?? '')?.[1] ?? 24000);
    const pcm = Buffer.from(inline.data, 'base64');

    return new Response(new Uint8Array(pcm), {
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Sample-Rate': String(rate),
        'X-Channels': '1',
        'X-Bit-Depth': '16',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    if (timedOut) {
      return Response.json(
        { error: `TTS did not answer within ${UPSTREAM_TIMEOUT_MS / 1000}s` },
        { status: 504 },
      );
    }
    return Response.json({ error: (err as Error).message }, { status: 502 });
  } finally {
    clearTimeout(timer);
    req.signal.removeEventListener('abort', onClientAbort);
  }
}
