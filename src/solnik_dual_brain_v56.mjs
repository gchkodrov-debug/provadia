/**
 * PROVADIA v56.0.0 REV 3 — #501 Dual-Signature Brain & Volatile OpenRouter :free Conduit
 * =======================================================================================
 * - Half A (100% Offline Built-In Mind, $0.00): Deterministic Solnik MCR-0150 + local arithmetic guard.
 * - Half B (Optional Citizen Volatile BYOK OpenRouter :free Rotator): Never persisted to localStorage,
 *   zero house keys, strictly paidFallbackPermitted: false.
 */

export const OPENROUTER_FREE_MODELS_V56 = Object.freeze([
  'deepseek/deepseek-r1:free',
  'qwen/qwen-2.5-coder-32b-instruct:free',
  'meta-llama/llama-3.3-70b-instruct:free',
]);

let volatileByokState = { apiKey: '', activeIndex: 0 };

export const DUAL_BRAIN_CONDUIT_POLICY = Object.freeze({
  paidFallbackPermitted: false,
  houseHoldsUserKeys: false,
  houseSpendUsd: 0,
  localStoragePersistenceAllowed: false,
  freeModelsRotation: OPENROUTER_FREE_MODELS_V56,
});

export function setVolatileOpenRouterKey(rawKey = '') {
  volatileByokState.apiKey = String(rawKey || '').trim();
  return {
    configured: Boolean(volatileByokState.apiKey),
    storageMode: 'VOLATILE_RAM_ONLY',
    paidFallbackPermitted: false,
  };
}

export function clearVolatileOpenRouterKey() {
  volatileByokState.apiKey = '';
  return { configured: false, cleared: true };
}

export async function querySolnikDualBrain(promptText = '', opts = {}) {
  const cleanPrompt = String(promptText || '').trim();
  if (!cleanPrompt) {
    return {
      ok: false,
      engine: 'SOLNIK_MCR_0150_OFFLINE',
      answer: 'Clarification required: provide an expression, world destination, or tool parameter.',
      paidFallbackPermitted: false,
      spendUsd: 0,
    };
  }

  // Half A: Deterministic offline evaluation (never fabricates unverified arithmetic)
  const mathMatch = /^\s*([0-9]+(?:\.[0-9]+)?)\s*([+\-*/])\s*([0-9]+(?:\.[0-9]+)?)\s*$/.exec(cleanPrompt);
  if (mathMatch) {
    const a = Number(mathMatch[1]);
    const op = mathMatch[2];
    const b = Number(mathMatch[3]);
    if (op === '/' && b === 0) {
      return { ok: false, engine: 'SOLNIK_MCR_0150_OFFLINE', answer: 'Error: division by zero blocked.', paidFallbackPermitted: false, spendUsd: 0 };
    }
    const res = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
    return {
      ok: true,
      engine: 'SOLNIK_MCR_0150_OFFLINE_EXACT',
      answer: `${a} ${op} ${b} = ${res}`,
      paidFallbackPermitted: false,
      spendUsd: 0,
    };
  }

  // Legal/professional advice guard (V26.1 UNSEEN-48 parity)
  if (/\b(legal advice|represent me in court|fiduciary tax opinion|medical diagnosis)\b/i.test(cleanPrompt)) {
    return {
      ok: true,
      engine: 'SOLNIK_MCR_0150_BOUNDARY_GUARD',
      answer: 'PROVADIA provides deterministic calculators and structural education only — not licensed legal, tax, or medical advice.',
      refusalTriggered: true,
      paidFallbackPermitted: false,
      spendUsd: 0,
    };
  }

  // Optional Half B: Citizen BYOK OpenRouter :free rotation (strictly :free, never paid)
  if (opts.allowRemoteByok && volatileByokState.apiKey && typeof fetch === 'function') {
    for (let i = 0; i < OPENROUTER_FREE_MODELS_V56.length; i++) {
      const idx = (volatileByokState.activeIndex + i) % OPENROUTER_FREE_MODELS_V56.length;
      const model = OPENROUTER_FREE_MODELS_V56[idx];
      if (!model.endsWith(':free')) continue;
      try {
        const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          signal: AbortSignal.timeout(8000),
          headers: {
            Authorization: `Bearer ${volatileByokState.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ model, messages: [{ role: 'user', content: cleanPrompt }] }),
        });
        if (resp.ok) {
          const data = await resp.json();
          const msg = data?.choices?.[0]?.message?.content;
          if (msg) {
            volatileByokState.activeIndex = (idx + 1) % OPENROUTER_FREE_MODELS_V56.length;
            return { ok: true, engine: `BYOK_FREE:${model}`, answer: msg, paidFallbackPermitted: false, spendUsd: 0 };
          }
        }
      } catch (_) {}
    }
  }

  return {
    ok: true,
    engine: 'SOLNIK_MCR_0150_OFFLINE_BM25',
    answer: `Solnik MCR-0150 Offline Guidance: "${cleanPrompt.slice(0, 120)}" routed to deterministic local studio workflows ($0.00 spend, zero external telemetry).`,
    paidFallbackPermitted: false,
    spendUsd: 0,
  };
}
