'use strict';
/*
 * PROVADIA — Solnik shim (the translator between the NEXUS room and Solnik).
 *
 * The room's chat route speaks two local-brain dialects (Ollama-native and
 * OpenAI-compatible). Solnik speaks one: POST /chat {message} -> {reply, mode}.
 * This shim stands between them, per NEXUS_SETTINGS_MAP.md §3:
 *
 *   - POST /api/chat            -> bare 404 (no "model" wording) so the app
 *                                  falls through from the Ollama path to the
 *                                  OpenAI-compatible path immediately.
 *   - POST /v1/chat/completions -> extract the last user message, ask Solnik,
 *                                  stream the reply back as OpenAI SSE.
 *   - GET  /v1/models           -> one model: "solnik" (insurance for the
 *                                  app's model-resolution probe).
 *   - GET  /health              -> the captain's own check.
 *
 * Zero dependencies (node:http only), same pattern as the Solnik service.
 * Binds 127.0.0.1 only — it is a server-side fetch target, never public.
 *
 * The shim never emits tool calls: the resident answers in Solnik's voice
 * but does not operate the room's tool surface (map §3, §6.7).
 */

const http = require('node:http');

const PORT = Number(process.env.SHIM_PORT || 11435);
const HOST = '127.0.0.1';
const SOLNIK_URL = process.env.SOLNIK_URL || 'http://127.0.0.1:8730/chat';
const SOLNIK_TIMEOUT_MS = Number(process.env.SOLNIK_TIMEOUT_MS || 115000);
const MODEL_ID = 'solnik';

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > 4 * 1024 * 1024) {
        reject(new Error('request body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// A message's content may be a plain string or an array of parts.
function contentToText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part.text === 'string') return part.text;
        return '';
      })
      .join('');
  }
  return '';
}

function lastUserText(messages) {
  if (!Array.isArray(messages)) return '';
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m && m.role === 'user') {
      const text = contentToText(m.content).trim();
      if (text) return text;
    }
  }
  return '';
}

async function askSolnik(text, signal) {
  const res = await fetch(SOLNIK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: text }),
    signal,
  });
  if (!res.ok) {
    throw new Error(`solnik answered ${res.status}`);
  }
  const data = await res.json();
  if (!data || typeof data.reply !== 'string') {
    throw new Error('solnik reply missing');
  }
  return data.reply;
}

function sseChunk(id, created, delta, finishReason) {
  return (
    'data: ' +
    JSON.stringify({
      id,
      object: 'chat.completion.chunk',
      created,
      model: MODEL_ID,
      choices: [{ index: 0, delta, finish_reason: finishReason }],
    }) +
    '\n\n'
  );
}

async function handleChatCompletions(req, res) {
  let body;
  try {
    body = JSON.parse(await readBody(req));
  } catch {
    return sendJson(res, 400, { error: { message: 'invalid JSON body' } });
  }

  const text = lastUserText(body.messages);
  if (!text) {
    return sendJson(res, 400, { error: { message: 'no user message found' } });
  }

  // One abort controller: fires on our timeout OR when the visitor's
  // connection goes away (the app passes its abort signal through; a closed
  // tab must not leave the Solnik call hanging — map §6.9).
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SOLNIK_TIMEOUT_MS);
  const onClose = () => controller.abort();
  res.on('close', onClose);

  let reply;
  try {
    reply = await askSolnik(text, controller.signal);
  } catch (err) {
    clearTimeout(timer);
    res.off('close', onClose);
    if (!res.headersSent && !res.destroyed) {
      return sendJson(res, 502, {
        error: { message: 'the resident is not answering right now' },
      });
    }
    return;
  }
  clearTimeout(timer);
  res.off('close', onClose);
  if (res.destroyed) return;

  const id = 'chatcmpl-solnik-' + Date.now().toString(36);
  const created = Math.floor(Date.now() / 1000);

  if (body.stream === false) {
    return sendJson(res, 200, {
      id,
      object: 'chat.completion',
      created,
      model: MODEL_ID,
      choices: [
        {
          index: 0,
          message: { role: 'assistant', content: reply },
          finish_reason: 'stop',
        },
      ],
      usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
    });
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.write(sseChunk(id, created, { role: 'assistant', content: '' }, null));
  res.write(sseChunk(id, created, { content: reply }, null));
  res.write(sseChunk(id, created, {}, 'stop'));
  res.write('data: [DONE]\n\n');
  res.end();
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${HOST}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    return sendJson(res, 200, { status: 'live', service: 'solnik-shim' });
  }
  if (req.method === 'GET' && url.pathname === '/v1/models') {
    return sendJson(res, 200, {
      object: 'list',
      data: [{ id: MODEL_ID, object: 'model', owned_by: 'provadia' }],
    });
  }
  if (req.method === 'POST' && url.pathname === '/v1/chat/completions') {
    handleChatCompletions(req, res).catch(() => {
      if (!res.headersSent && !res.destroyed) {
        sendJson(res, 500, { error: { message: 'shim error' } });
      }
    });
    return;
  }
  // Everything else — including POST /api/chat (the Ollama probe path) —
  // gets a bare 404 with no "model" wording, so the app falls through to
  // the OpenAI-compatible path cleanly (map §3, Path A note).
  return sendJson(res, 404, { error: 'not found' });
});

server.listen(PORT, HOST, () => {
  console.log(`solnik-shim listening on http://${HOST}:${PORT} -> ${SOLNIK_URL}`);
});
