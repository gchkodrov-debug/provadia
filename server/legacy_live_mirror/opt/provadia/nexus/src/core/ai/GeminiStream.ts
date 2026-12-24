/**
 * NEXUS — Gemini stream reader (client side)
 *
 * Consumes the NDJSON stream from /api/chat and emits typed events.
 *
 * Abortion is first-class: barge-in must kill an in-flight request instantly,
 * and a half-cancelled request that keeps emitting tokens into a dead UI is the
 * single most common bug in streaming assistants.
 */

import type { AssistantContext, GeminiContent, StreamEvent } from './types';

export interface StreamHandlers {
  onText?: (delta: string) => void;
  onTool?: (name: string, args: Record<string, unknown>, id?: string) => void;
  onSources?: (sources: { title: string; uri: string }[]) => void;
  /** The verbatim model turn — append to history so thoughtSignatures survive. */
  onTurn?: (content: GeminiContent) => void;
  onError?: (message: string, code?: number) => void;
  /** Non-fatal degradation notice. */
  onNotice?: (kind: string, message: string) => void;
  onDone?: (finishReason?: string) => void;
}

export interface StreamRequest {
  contents: GeminiContent[];
  context: AssistantContext;
  enableSearch?: boolean;
  signal?: AbortSignal;
}

export const streamChat = async (
  { contents, context, enableSearch = true, signal }: StreamRequest,
  handlers: StreamHandlers,
): Promise<void> => {
  let response: Response;

  try {
    response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, context, enableSearch }),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') return;
    handlers.onError?.(`Transport failed: ${(err as Error).message}`);
    handlers.onDone?.('error');
    return;
  }

  if (!response.body) {
    handlers.onError?.('No response body');
    handlers.onDone?.('error');
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const dispatch = (event: StreamEvent) => {
    switch (event.type) {
      case 'text':
        handlers.onText?.(event.delta);
        break;
      case 'tool':
        handlers.onTool?.(event.name, event.args, event.id);
        break;
      case 'sources':
        handlers.onSources?.(event.sources);
        break;
      case 'turn':
        handlers.onTurn?.(event.content);
        break;
      case 'notice':
        handlers.onNotice?.(event.kind, event.message);
        break;
      case 'error':
        handlers.onError?.(event.message, event.code);
        break;
      case 'done':
        handlers.onDone?.(event.finishReason);
        break;
    }
  };

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // NDJSON: split on newlines, keep the trailing partial line.
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const raw of lines) {
        const trimmed = raw.trim();
        if (!trimmed) continue;
        try {
          dispatch(JSON.parse(trimmed) as StreamEvent);
        } catch {
          // A malformed line is not worth killing the stream over.
        }
      }
    }

    if (buffer.trim()) {
      try {
        dispatch(JSON.parse(buffer.trim()) as StreamEvent);
      } catch {
        /* ignore trailing garbage */
      }
    }
  } catch (err) {
    if ((err as Error).name !== 'AbortError') {
      handlers.onError?.((err as Error).message);
      handlers.onDone?.('error');
    }
  } finally {
    reader.releaseLock();
  }
};

/** Friendly, speakable rendering of transport failures. */
export const describeError = (message: string, code?: number): string => {
  if (code === 429 || /quota|rate limit/i.test(message)) {
    return 'I have hit my request limit for the moment. Give it a minute.';
  }
  if (/not configured/i.test(message)) {
    return 'I have no brain yet. Add a Gemini key or choose a local model in Setup, under Brain.';
  }
  if (code === 401 || code === 403 || /api[ _]key|credential/i.test(message)) {
    return 'My connection is not authorised. Check the API key.';
  }
  if (/unreachable|network|failed to fetch/i.test(message)) {
    return 'I cannot reach the network right now.';
  }
  if (/blocked/i.test(message)) {
    return 'I cannot answer that one.';
  }
  return 'Something went wrong on my side.';
};
