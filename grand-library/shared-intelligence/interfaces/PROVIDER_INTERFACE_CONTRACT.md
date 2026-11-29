# PROVIDER INTERFACE CONTRACT — One Intelligence Engine (FOUNDER REQUIREMENT, George, 2026-11-28 16:33 CT)

George's requirement: Gemini and the Army use COMPATIBLE interfaces so the captain integrates their work without rebuilding it. This contract is the single standard for every seat — Gemini's in-product engine, the army adapters (ORCH-0131), the shared gateway (ORCH-0133), and every future product.

## The interface (exact)
- `configure({provider, model, apiKey, baseUrl})` — sets active configuration. The apiKey lives ONLY in module closure state set by this call: never written to storage by the module, never logged, never in error messages, never a literal in any file. (The HOST application may persist the customer's key in the customer's own localStorage and pass it to configure() at runtime — that is the customer's machine and the customer's choice.)
- `testConnection()` — cheapest real check the provider supports. NEVER throws. Returns `{ok, provider, model, latencyMs, error}` (error null on success, plain-language string on failure).
- `chat(messages, opts)` — messages = `[{role, content}]` (OpenAI-style). Resolves `{text, usage, provider, model}`; usage = `{promptTokens, completionTokens, totalTokens}` or null. Throws a typed Error with `.code`: NOT_CONFIGURED · PAID_MODEL_REFUSED · NETWORK_ERROR · HTTP_ERROR (with `.status`) · BAD_RESPONSE.
- `opts.freeOnly` — when provider is openrouter and freeOnly is true: verify the model is `openrouter/free` or in the live zero-priced list BEFORE sending; if not zero-priced, throw PAID_MODEL_REFUSED and make NO request. Never substitute or fall back to a paid model under any option.

## Providers behind the interface
openrouter · ollama-cloud · ollama-local (http://localhost:11434) · gemini (Google Gemini API) · deepseek · openai · grok (xAI) · generic (any OpenAI-compatible endpoint, baseUrl required).

## Consumption rules
- The gateway (ORCH-0133) receives the providers object by INJECTION (`createGateway({providers, storage})`) and never duplicates adapter code.
- Product UI + Solnik layers call ONLY this interface — no provider-specific code in products.
- Gemini's Living Intelligence PART 2 (provider engine) must expose exactly these signatures and result/error shapes. His PART 1 (UI) and PART 3 (Solnik) call this interface only.
- Module shape: zero-dependency vanilla JS, plain <script> in browser, module.exports under Node, global fetch only.

## Verification note (George, 16:33 CT)
All current statuses (ORCH-0131 running, 0132/0133 queued, Gemini parts) are REPORTED construction statuses, not verified deliverables. A component becomes a deliverable only after the captain's independent execution.

## FOUNDER DISTINCTION — PROTECTION, NOT RESTRICTION (George, 2026-11-28 16:46 CT)
The freeOnly guard exists to prevent ACCIDENTAL charges. It is a customer-controlled protection, NOT a restriction on the customer. The finished software must ALSO allow a customer to deliberately choose a paid model with their own account and their own key, and serve that choice fully. Maximum freedom for the customer: the guard refuses only while the customer has the protection ON; a deliberate paid choice (guard off, own key) is the customer's right and must never be blocked by our testing defaults.

## THE SIGNATURE STANDARD (George, 2026-11-28 16:49 CT — every future PROVADIA product inherits these)
1. Cinematic beauty. 2. Genuine professional functionality. 3. Complete offline independence. 4. Optional real AI intelligence. 5. Freedom of model selection. 6. Customer ownership and privacy.
Plus: graceful degradation — when Solnik cannot reach a provider, he returns to offline guidance without interrupting the customer's work (Acceptance Check 12).
