# PROVADIA — Reusable Shared Living Intelligence Engine (PCN-0141 + Final Security Repair)

This package contains the runnable, zero-dependency Shared Living Intelligence engine for all PROVADIA Living Software products (`#501`, `#502`, `#503+`, Grand Library, and Living Heart), reconciled under **PCN-0141** and hardened with **all seven Guardian security corrections** (`GUARDIAN-1` through `GUARDIAN-7`) without modifying any certified product build (`product-501/LIVING_501.html`, `#501` Journey Chamber, `product-502/LIVING_502.html`, and `Baseline 001` remain byte-for-byte untouched).

## 1. Guardian Security Corrections Implemented & Verified (`50/50` Node Checks + `4/4` Chromium Checks)

1. **Unconfigured Provider Switch Isolation (`GUARDIAN-1A / 1B / 1C`)**:
   - `gateway.setActiveProvider(id)`, `providers.configure(cfg)`, and `shim.configure(cfg)` unconditionally clear any prior provider's closure state (`provider`, `model`, `apiKey`, `baseUrl`) whenever switching to an unconfigured or partially configured provider.
2. **Strict Zero-Price Validation (`GUARDIAN-2A / 2B`)**:
   - `Providers.isStrictlyZeroPriced(pricing)` requires a plain object with exact numeric/decimal-string `0` values for `prompt`, `completion`, and every auxiliary fee field present (`request`, `image`, `web_search`, `internal_reasoning`, `audio`, etc.).
3. **Ollama Cloud Zero-Cost Lock & Pre-Send Pricing Verification (`GUARDIAN-3A / 3B`)**:
   - `ollama-cloud` verifies live `$0.00` catalogue pricing before sending any chat `POST` under Zero-Cost Lock, failing closed with `PAID_MODEL_REFUSED` and `0` `POST`s on unknown, non-zero, or unreachable pricing.
4. **Safe Structured Error on Unconfigured Connection Tests (`GUARDIAN-4A / 4B`)**:
   - `gateway.testActiveConnection()`, `providers.testConnection()`, and `shim.testConnection()` never throw, always resolving structured `NOT_CONFIGURED` when unconfigured.
5. **Async Pricing Verification Model-Switch Race Protection (`GUARDIAN-5`)**:
   - `chat()` freezes an immutable per-request snapshot (`reqSnap`) prior to any `await` and enforces a post-await TOCTOU mutation barrier so switching models mid-verification never transmits to the original paid model (`0` `POST`s).
6. **Remote Generic Endpoint Zero-Cost Lock Verification (`GUARDIAN-6`)**:
   - Remote `generic` (and non-loopback `ollama-local`) endpoints require live `$0.00` `/models` pricing verification under `freeOnly: true` (`PAID_MODEL_REFUSED` with `0` `POST`s on unknown pricing), while preserving local loopback (`localhost`, `127.0.0.0/8`, `::1`) operation and unlocked `freeOnly: false` freedom.
7. **Custom, Unverified OpenRouter Endpoint Bypass Repair (`GUARDIAN-7A / 7B / 7C / 7D / 7E`)**:
   - **Custom Remote Endpoint Refusal Under Zero-Cost Lock**: `Providers.isOfficialOpenRouterUrl(url)` strictly validates `https://openrouter.ai/api/v1` (rejecting non-HTTPS schemes, custom hosts, subdomain/path/userinfo/query/fragment spoofs, and non-443 ports). Any non-official, non-loopback `openrouter` (as well as `ollama-cloud` and `gemini`) `baseUrl` fails closed immediately with `PAID_MODEL_REFUSED` and `0` HTTP requests while Zero-Cost Lock (`freeOnly: true`) is enabled, even if a spoofed endpoint claims `$0.00` pricing.
   - **Zero Blind `openrouter/free` Shortcut**: Removed the hardcoded `model === 'openrouter/free'` bypass so `'openrouter/free'` must also be explicitly verified in the live `/models` catalogue with `isStrictlyZeroPriced(entry.pricing) === true` before any `POST` is sent.
   - **Legacy Adapter Guard + Local & Unlocked Freedom Preserved**: `provadia_shim.js` and `provadia_gateway.js` guard wrapped legacy engines against custom unverified OpenRouter endpoints; legitimate local offline operation (`localhost`, `127.0.0.0/8`, `::1`) and deliberate unlocked customer freedom (`gateway.setFreeOnly(false)` / `{ freeOnly: false }`) remain fully operational.

## 2. Package Contents

| Path | Description |
| :--- | :--- |
| `intelligence-army/provadia_providers.js` | Canonical 8-provider adapter engine (`11/11 PASS`). |
| `intelligence-army/provadia_shim.js` | Thin PCN-0141 + Guardian 1–7 normalization shim (`5/5 PASS`). |
| `intelligence-army/provadia_gateway.js` | Reusable Shared Living Intelligence gateway (`8/8 PASS`). |
| `intelligence-army/acceptance_tests.js` | End-to-end PCN-0141 & Captain acceptance suite (`10/10 PASS`). |
| `intelligence-army/guardian_regressions.js` | Independent regression suite for Guardian 1–4 (`9/9 PASS`). |
| `PCN0141_guardian_extra_regressions.cjs` | Attached Guardian regression script for Guardian 5–6 (`2/2 PASS`). |
| `intelligence-army/pcn0141_final_security_regressions.js` | Independent regression suite for Final Security Repair (`GUARDIAN-7A..7E`, `5/5 PASS`). |
| `intelligence-army/run_all_tests.js` | Cross-platform master runner (`7/7 SUITES PASS — 50/50 CHECKS`). |
| `intelligence-army/offline_regression.py` | Static offline gate checker (`Gates 1–5`). |
| `interfaces/*` | `PCN-0141_RECONCILIATION.md`, `PROVIDER_INTERFACE_CONTRACT.md`, `INTEGRATION_ACCEPTANCE.md`, `OPENROUTER_FREE_CATALOGUE_2026-11-28.json`. |
| `EXECUTED_TEST_RESULTS.txt` | Verbatim stdout from all 7 Node suites (`50/50`), Headless Chromium 156 (`4/4`), static offline gates (`2/2`), credential grep scan (`0` matches), and SHA-256 preservation verification (`49/49` OK). |
| `SHA256SUMS.txt` | SHA-256 manifest for all 15 package files (`sha256sum -c SHA256SUMS.txt`). |

## 3. Quick Verification

```bash
sha256sum -c SHA256SUMS.txt
node intelligence-army/run_all_tests.js
```
