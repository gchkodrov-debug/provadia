# PCN-0141 — Shared Living Intelligence Interface Reconciliation & Guardian Hardening

**Baseline:** `FOUNDATION REV 2026-11-28.2`  
**Scope:** `intelligence-army/` (`provadia_providers.js`, `provadia_shim.js`, `provadia_gateway.js`, `acceptance_tests.js`, `guardian_regressions.js`, `pcn0141_final_security_regressions.js`, `run_all_tests.js`), `PCN0141_guardian_extra_regressions.cjs`, & `interfaces/`  
**Certified Engine Preservation:** `product-501/LIVING_501.html` (`c9df5e521563a5314f4c5b1f44a04d3ff02cff16ea227913f52b9466326807ee`) and `product-502/LIVING_502.html` (`a73df0666ba64b34aba53e47c78cff46b6f66a938dbef45fe9325368b2906446`) preserved untouched.

## Closed Seven Interface Divergences (PCN-0141)

| # | Divergence | Legacy Army (`provadia_providers.js`) | Certified #501 (`LIVING_501.html`) | PCN-0141 Canonical Resolution |
|---|---|---|---|---|
| 1 | **Provider-ID spelling** | Hyphenated only; rejected underscored aliases | Returned underscored `ollama_local`, `ollama_cloud`, `custom_openai` | **8 hyphenated canonical IDs** (`openrouter`, `ollama-cloud`, `ollama-local`, `gemini`, `deepseek`, `openai`, `grok`, `generic`); inbound aliases normalized; shim rewrites legacy outbound IDs to hyphenated |
| 2 | **Two extra error codes** | Threw `BAD_CONFIGURATION` & `INVALID_PROVIDER` | Used 5 contract codes only | **5 canonical codes only** (`NOT_CONFIGURED`, `PAID_MODEL_REFUSED`, `NETWORK_ERROR`, `HTTP_ERROR` w/ `.status`, `BAD_RESPONSE`); shim remaps any legacy extra code |
| 3 | **`generic` URL convention** | Appended `/v1/chat/completions` blindly (causing `/v1/v1` on `/v1` base; `TypeError` when missing) | Appended `/chat/completions` directly (missing `/v1` on bare host) | Requires `baseUrl` (`NOT_CONFIGURED` if absent); normalizes bare host to `<host>/v1` while keeping existing `/v\d+` untouched → always `<host>/v1/chat/completions` |
| 4 | **`usage`-null shape** | Returned `null` or `{ promptTokens: undefined }` on empty `{}` | Returned `{ promptTokens: null, completionTokens: null, totalTokens: null }` when absent | Strictly `{ promptTokens, completionTokens, totalTokens }` when finite counts exist, or **`null`** when absent (shim collapses all-null objects & snake_case) |
| 5 | **`configure()` return** | Returned `undefined`, threw `BAD_CONFIGURATION` on empty disconnect | Returned `{ configured, provider, model }`, accepted empty reset | Returns **`undefined`** (void); empty `{}` or `{ provider: "" }` safely clears private closure state without throwing |
| 6 | **Singleton vs factory** | Singleton object only | Factory `createProvadiaProviderEngine()` + default singleton | Exports **both** default singleton and `createProviders()` / `createProvadiaProviderEngine()` factory; gateway shim accepts either singleton or factory |
| 7 | **Cosmetic URL (`deepseek`)** | `https://api.deepseek.com` | `https://api.deepseek.com/v1` | Standardized on **`https://api.deepseek.com/v1`** (and normalizes explicit bare `https://api.deepseek.com` to `/v1`) |

## Guardian Zero-Cost Lock & Isolation Hardening (`GUARDIAN-1` – `GUARDIAN-7`)

- **`GUARDIAN-1`**: Unconfigured provider switch unconditionally wipes prior closure credentials and state (`0` cross-provider leakage).
- **`GUARDIAN-2`**: Strict `isStrictlyZeroPriced()` validator rejects `null`, `""`, whitespace, booleans, missing fields, unknown strings, and non-zero extra fees.
- **`GUARDIAN-3`**: `ollama-cloud` verifies live `$0.00` pricing under Zero-Cost Lock prior to sending any `POST`.
- **`GUARDIAN-4`**: `testConnection()` / `testActiveConnection()` never throws when unconfigured, resolving structured `NOT_CONFIGURED`.
- **`GUARDIAN-5`**: Immutable per-call request snapshot (`reqSnap`) + post-await TOCTOU mutation barrier prevents async model-switch races from ever transmitting to an original paid model (`0` `POST`s).
- **`GUARDIAN-6`**: Remote `generic` (and non-loopback `ollama-local`) endpoints require verified `$0.00` catalogue pricing under `freeOnly: true` (`PAID_MODEL_REFUSED` with `0` `POST`s on unknown pricing), while preserving local loopback (`localhost`, `127.0.0.0/8`, `::1`) offline operation and customer freedom when `freeOnly: false`.
- **`GUARDIAN-7`**: Custom, unverified remote OpenRouter endpoints (`!isOfficialOpenRouterUrl(base) && !isLocalLoopbackUrl(base)`) fail closed immediately with `PAID_MODEL_REFUSED` (`0` requests) under `freeOnly: true`, and the hardcoded `'openrouter/free'` shortcut is removed so every model must pass live `$0.00` `/models` verification while preserving local loopback offline operation and unlocked `freeOnly: false` freedom.
