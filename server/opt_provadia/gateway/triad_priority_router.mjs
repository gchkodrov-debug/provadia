// PROVADIA V78.0 — Phase 1.2 3-Tier CPU mmap Triad Priority Router (:4680 Clerk + :4681 Architect + :4682 Forge)
// File: /opt/provadia/gateway/triad_priority_router.mjs
// Strictly CPU --mmap on Hostinger KVM 8 (ZERO GPU flags, $0.00/mo cloud token burn).
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const TRIAD_ENDPOINTS = Object.freeze({
  clerk_4680: {
    tier: 1,
    id: 'CLERK_NANO_4680',
    role: 'Fast Storefront Clerk, Buyer Search & 60s Seller Onboarding Assistant',
    url: 'http://127.0.0.1:4680',
    model: 'provadia-v72-nano-q4_k_m.gguf',
    parallelSlots: 8,
    ctxTokens: 2048,
    mmapOnlyZeroGpuFlags: true,
  },
  architect_4681: {
    tier: 2,
    id: 'ARCHITECT_KING_4681',
    role: 'Sovereign Architect & Business Reasoning OS (Qwen3-30B-A3B 17.50 GiB)',
    url: 'http://127.0.0.1:4681',
    model: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
    parallelSlots: 1,
    ctxTokens: 8192,
    mmapOnlyZeroGpuFlags: true,
    isForSale: false,
  },
  forge_4682: {
    tier: 3,
    id: 'FORGE_KING_4682',
    role: 'Sovereign Agentic Coder, 3D & Sandbox Verifier OS (Qwen3.6-35B-A3B 20.56 GiB)',
    url: 'http://127.0.0.1:4682',
    model: 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf',
    parallelSlots: 1,
    ctxTokens: 8192,
    mmapOnlyZeroGpuFlags: true,
    isForSale: false,
  },
});

export function selectTriadTier(taskKind = 'storefront_clerk', prompt = '') {
  const k = String(taskKind || '').toLowerCase();
  if (k === 'storefront_clerk' || k === 'seller_wizard' || k === 'buyer_faq') {
    return TRIAD_ENDPOINTS.clerk_4680;
  }
  if (k === 'forge_code' || k === 'sandbox_review' || k === 'glb_forge' || /@Forge3D|@SoftwareFoundry|\.mjs|\.glb/i.test(prompt)) {
    return TRIAD_ENDPOINTS.forge_4682;
  }
  return TRIAD_ENDPOINTS.architect_4681;
}

export async function queryStorefrontClerk4680({ storefront, listings = [], citizenQuestion = '', maxTokens = 120 } = {}) {
  const t0 = performance.now();
  const safeStore = storefront?.title || 'PROVADIA Flagship Storefront';
  const catalogFacts = listings.slice(0, 5).map(
    (l) => `${l.title}: $${(Number(l.price_cents) / 100).toFixed(2)} (${l.fulfillment_mode})`
  ).join(' | ');

  // v80 Two-Track rule (kept to one short line so the nano clerk's TTFT stays low): goods/gigs/digital use 4 rails;
  // real estate, leases, ads, NFTs and vehicles are PROVADIA Coin / Chain 777111 only.
  const systemPrompt = `24/7 Clerk at ${safeStore} (REHEARSAL $0, Citizen Passport). Items: ${catalogFacts || 'Open'}. Property, leases, ads, vehicles: PROVADIA Coin/Chain 777111 only. Answer in 1 short sentence using ONLY listed items.`;

  const resp = await fetch(`${TRIAD_ENDPOINTS.clerk_4680.url}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: TRIAD_ENDPOINTS.clerk_4680.model,
      stream: true,
      cache_prompt: true,
      chat_template_kwargs: { enable_thinking: false },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: String(citizenQuestion || 'What do you carry?').slice(0, 240) },
      ],
      max_tokens: Math.min(64, maxTokens),
      temperature: 0.2,
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!resp.ok || !resp.body) {
    throw new Error(`CLERK_4680_HTTP_${resp.status}`);
  }

  const decoder = new TextDecoder();
  let buf = '';
  let ttftMs = null;
  let fullReply = '';
  for await (const chunk of resp.body) {
    buf += decoder.decode(chunk, { stream: true });
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith('data:')) continue;
      const raw = line.slice(5).trim();
      if (!raw || raw === '[DONE]') continue;
      try {
        const j = JSON.parse(raw);
        const tok = j?.choices?.[0]?.delta?.content;
        if (tok) {
          if (ttftMs === null) ttftMs = Number((performance.now() - t0).toFixed(2));
          fullReply += tok;
        }
      } catch {}
    }
  }
  const totalMs = Number((performance.now() - t0).toFixed(2));
  return {
    ok: true,
    tier: 'CLERK_NANO_4680',
    ttftMs: ttftMs ?? totalMs,
    totalElapsedMs: totalMs,
    reply: fullReply.replace(/<think>[\s\S]*?<\/think>/gi, '').trim(),
  };
}

export async function getTriadHealthStatus() {
  const probe = async (ep) => {
    const t0 = performance.now();
    try {
      const r = await fetch(`${ep.url}/health`, { signal: AbortSignal.timeout(1500) });
      return { ...ep, online: r.ok, pingMs: Number((performance.now() - t0).toFixed(2)) };
    } catch {
      return { ...ep, online: false, pingMs: null };
    }
  };
  const [t1, t2, t3] = await Promise.all([
    probe(TRIAD_ENDPOINTS.clerk_4680),
    probe(TRIAD_ENDPOINTS.architect_4681),
    probe(TRIAD_ENDPOINTS.forge_4682),
  ]);
  return { ok: t1.online && t2.online && t3.online, tiers: { clerk_4680: t1, architect_4681: t2, forge_4682: t3 } };
}
