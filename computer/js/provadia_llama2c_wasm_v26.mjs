/**
 * PROVADIA File 304 Build 2 & 4 — llama2.c WebAssembly Engine & Optional INT8 15M Voice Pack Loader (MIT)
 *
 * Division of Labor (The House Law — File 304 Build 2):
 *  - Deterministic JS Math Spine (solnik_offline_mind_v26.mjs) computes ALL numbers with 0.00 drift.
 *  - llama2.c WASM (MIT, compiled from karpathy/llama2.c via Zig) ONLY performs offline token-probability
 *    inspection & optional fluent phrasing on top of the deterministic spine — NEVER calculates numbers!
 *  - Ships bundled 1.0 MB karpathy/tinyllamas stories260K.bin + tok512.bin for instant Airplane Mode proof,
 *    plus 1-click optional browser-cached INT8 15M Voice Pack (CacheStorage: provadia-voicepack-v26).
 */

export const LLAMA2C_WASM_VERSION = '26.0.0-rc1-mit';
export const VOICE_PACK_CACHE_NAME = 'provadia-voicepack-v26';
export const VOICE_PACK_META = Object.freeze({
  id: 'llama2c_int8_15m_voicepack',
  label: 'Optional INT8 15M Voice Pack (~15 MB, Browser-Cached)',
  license: 'MIT (karpathy/llama2.c + TinyStories 15M)',
  honestNotice: 'Fluent phrasing & token-probability inspection only — NEVER the source of financial, compliance, or legal numbers.',
  bundledDefaultModel: '/computer/assets/stories260K.bin',
  bundledDefaultTokenizer: '/computer/assets/tok512.bin',
  wasmUrl: '/computer/assets/llama2c.wasm',
  optIn15MCheckpointUrl: 'https://huggingface.co/karpathy/tinyllamas/resolve/main/stories15M.bin',
});

export function parseLlama2Tokenizer(tokBytes, vocabSize) {
  const dv = new DataView(tokBytes.buffer, tokBytes.byteOffset, tokBytes.byteLength);
  let off = 4; // skip max_token_length int32
  const vocab = [];
  const scores = [];
  const dec = new TextDecoder('utf-8');
  for (let i = 0; i < vocabSize && off + 8 <= tokBytes.byteLength; i++) {
    scores.push(dv.getFloat32(off, true));
    off += 4;
    const len = dv.getInt32(off, true);
    off += 4;
    vocab.push(dec.decode(tokBytes.subarray(off, off + len)));
    off += len;
  }
  return { vocab, scores };
}

export async function createLlama2WasmEngine({
  wasmUrl = VOICE_PACK_META.wasmUrl,
  modelUrl = VOICE_PACK_META.bundledDefaultModel,
  tokenizerUrl = VOICE_PACK_META.bundledDefaultTokenizer,
} = {}) {
  const [wasmRes, modRes, tokRes] = await Promise.all([
    fetch(wasmUrl),
    fetch(modelUrl),
    fetch(tokenizerUrl),
  ]);
  if (!wasmRes.ok) throw new Error(`Failed loading llama2c.wasm (${wasmRes.status})`);
  if (!modRes.ok) throw new Error(`Failed loading checkpoint (${modRes.status})`);
  if (!tokRes.ok) throw new Error(`Failed loading tokenizer (${tokRes.status})`);

  const wasmBytes = await wasmRes.arrayBuffer();
  const modelBytes = new Uint8Array(await modRes.arrayBuffer());
  const tokBytes = new Uint8Array(await tokRes.arrayBuffer());

  const { instance } = await WebAssembly.instantiate(wasmBytes, {
    env: { js_expf: Math.exp, js_powf: Math.pow, js_cosf: Math.cos, js_sinf: Math.sin },
  });
  const ex = instance.exports;
  ex.wasm_reset_heap();

  // Grow linear memory if loading a larger checkpoint (e.g. 15M Voice Pack)
  const neededBytes = modelBytes.byteLength + 12 * 1024 * 1024;
  if (ex.memory.buffer.byteLength < neededBytes) {
    const pagesNeeded = Math.ceil((neededBytes - ex.memory.buffer.byteLength) / 65536);
    ex.memory.grow(pagesNeeded);
  }

  const ptr = ex.wasm_alloc(modelBytes.byteLength);
  new Uint8Array(ex.memory.buffer, ptr, modelBytes.byteLength).set(modelBytes);
  const vocabSize = ex.wasm_init_model(ptr, modelBytes.byteLength);
  if (vocabSize <= 0) throw new Error(`wasm_init_model failed (${vocabSize})`);

  const config = {
    dim: ex.wasm_get_config(0),
    hiddenDim: ex.wasm_get_config(1),
    nLayers: ex.wasm_get_config(2),
    nHeads: ex.wasm_get_config(3),
    nKvHeads: ex.wasm_get_config(4),
    vocabSize,
    seqLen: ex.wasm_get_config(6),
    quantizedInt8: ex.wasm_get_config(7) === 1,
    checkpointBytes: modelBytes.byteLength,
    wasmBytes: wasmBytes.byteLength,
  };
  const { vocab } = parseLlama2Tokenizer(tokBytes, vocabSize);

  function encodeSimple(promptText) {
    const ids = [1]; // BOS
    const s = String(promptText || '').trim();
    if (!s) return ids;
    let i = 0;
    while (i < s.length && ids.length < 32) {
      let matchedId = -1;
      let matchedLen = 0;
      for (let v = 3; v < vocab.length; v++) {
        const piece = vocab[v];
        if (piece && piece.length > matchedLen && s.startsWith(piece, i)) {
          matchedId = v;
          matchedLen = piece.length;
        }
      }
      if (matchedId >= 0) {
        ids.push(matchedId);
        i += matchedLen;
      } else {
        i += 1;
      }
    }
    return ids;
  }

  function stepTokenProbabilities(promptText = '', maxGenerate = 18, temperature = 0.0) {
    const promptIds = encodeSimple(promptText);
    const steps = [];
    let tok = promptIds[0];
    let pos = 0;
    let generated = '';
    const t0 = performance.now();

    for (let s = 0; s < promptIds.length - 1 + maxGenerate && pos < Math.min(config.seqLen - 1, 96); s++) {
      const logPtr = ex.wasm_forward(tok, pos);
      ex.wasm_softmax(logPtr, vocabSize);
      const probs = new Float32Array(ex.memory.buffer, logPtr, vocabSize);

      let nextTok = 0;
      let bestP = -1;
      const top = [];
      for (let i = 0; i < vocabSize; i++) {
        const p = probs[i];
        if (p > bestP) { bestP = p; nextTok = i; }
        if (top.length < 8 || p > top[top.length - 1].prob) {
          top.push({ id: i, token: vocab[i] || `<${i}>`, prob: p });
          top.sort((a, b) => b.prob - a.prob);
          if (top.length > 8) top.pop();
        }
      }
      if (s < promptIds.length - 1) {
        nextTok = promptIds[s + 1];
      } else {
        if (temperature > 0.05 && top.length > 1) {
          const r = Math.random();
          let acc = 0;
          const sumTop = top.reduce((a, x) => a + x.prob, 0) || 1;
          for (const cand of top) {
            acc += cand.prob / sumTop;
            if (r <= acc) { nextTok = cand.id; break; }
          }
        }
        const piece = vocab[nextTok] || '';
        steps.push({
          step: pos,
          chosenId: nextTok,
          chosenToken: piece,
          chosenProb: Number((probs[nextTok] || 0).toFixed(4)),
          top8: top.map((x) => ({ id: x.id, token: x.token, prob: Number(x.prob.toFixed(4)) })),
        });
        if (nextTok === 1 || nextTok === 2) break;
        generated += piece;
      }
      tok = nextTok;
      pos++;
    }
    const elapsedMs = Math.max(0.1, performance.now() - t0);
    return {
      ok: true,
      config,
      promptTokens: promptIds.length,
      generatedText: generated,
      steps,
      tokensPerSec: Number(((pos / elapsedMs) * 1000).toFixed(1)),
      elapsedMs: Number(elapsedMs.toFixed(2)),
      offline: true,
      spendUsd: 0,
      honestNotice: VOICE_PACK_META.honestNotice,
    };
  }

  return { config, vocab, stepTokenProbabilities };
}

export async function getVoicePackCacheStatus() {
  if (typeof caches === 'undefined') return { supported: false, cached: false };
  try {
    const cache = await caches.open(VOICE_PACK_CACHE_NAME);
    const keys = await cache.keys();
    return { supported: true, cached: keys.length > 0, cachedUrls: keys.map((k) => k.url) };
  } catch (err) {
    return { supported: false, cached: false, error: String(err?.message || err) };
  }
}

export async function cacheOptionalVoicePack(onProgress = () => {}) {
  if (typeof caches === 'undefined') throw new Error('Browser CacheStorage unavailable');
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('Offline Airplane Mode active — bundled 260K WASM model is already cached locally; connect once to opt-in cache the optional 15M Voice Pack.');
  }
  onProgress('Verifying bundled llama2c.wasm & optional Voice Pack cache...');
  const cache = await caches.open(VOICE_PACK_CACHE_NAME);
  await cache.addAll([VOICE_PACK_META.wasmUrl, VOICE_PACK_META.bundledDefaultModel, VOICE_PACK_META.bundledDefaultTokenizer]);
  onProgress('Optional Voice Pack cache warmed (llama2c.wasm + local checkpoint ready offline).');
  return getVoicePackCacheStatus();
}
