# INTEGRATION ACCEPTANCE — Living Intelligence v2 (#501 Reseller Business OS)

Captain's acceptance checklist for the intelligence build. Every item must be proven by
independent execution (captain-run, real browser / headless CDP), never by a builder's
self-report. Standard: PCN-0054 — execution is the only acceptance route.

Prepared: 2026-11-28 ~16:30 CT · Captain build line, founder's Living Intelligence order (16:27 CT).

## Working files

- **Preserved v1 (NEVER EDITED):** `../PRESERVED_v1_2026-11-28/reseller_business_os.html`
  sha256 `2082035a8a0029b5ce46e7c0711957a7169344eb628f17fa474c4e172ff1df60` (162,162 B) + 4 plates,
  all byte-identical to `gemini-build/` (cmp-verified 2026-11-28).
- **v2 working copy (integration target):** `reseller_business_os_v2.html` in this folder,
  copied from the same source, sha256 identical at copy time; plates copied alongside.
- **Free-model evidence:** `OPENROUTER_FREE_CATALOGUE_2026-11-28.json` (live API pull, see §8).

## Acceptance checklist

### 1. Preserved v1 untouched
- [ ] Re-hash `PRESERVED_v1_2026-11-28/reseller_business_os.html` at acceptance time.
      Must equal `2082035a8a0029b5ce46e7c0711957a7169344eb628f17fa474c4e172ff1df60`.
- [ ] Re-hash all 4 plates in the preserved folder; must match the gemini-build originals.
- [ ] Any mismatch = FAIL, integration halts, preserved copy restored from gemini-build.

### 2. v2 loads clean
- [ ] Load `reseller_business_os_v2.html` via file:// in the CDP capture pipeline (see §9).
- [ ] Console errors = 0, uncaught exceptions = 0 (benign Canvas2D `willReadFrequently`
      warnings acceptable — same as the v1 page run).
- [ ] Awakening veil present on load and dismisses on the Enter control click.
- [ ] Instrument canvas draws (sampled non-black pixels > 10,000 after veil dismissal);
      Solnik canvas renders; all 13 v1 capabilities still present and clickable.

### 3. Offline regression (no network)
- [ ] Run with network fully unavailable (file://, no server).
- [ ] `window.runResellerOSTests()` returns **33/33 PASS** — identical to the v1 result.
- [ ] Every essential tool operates offline; intelligence panel degrades gracefully to a
      clear "offline / not connected" state — no crash, no spinner-forever, no fake reply.

### 4. Intelligence UI present inside the instrument
All of the following must exist as working controls inside the golden instrument
(not a side page, not a conventional dashboard):
- [ ] Provider select (OpenRouter, Ollama Local, Ollama Cloud, Google Gemini API,
      DeepSeek, OpenAI, Grok, custom endpoint).
- [ ] Model select, populated from the chosen provider (OpenRouter list filtered to the
      verified free catalogue by default).
- [ ] API key field (password-type input).
- [ ] Test-connection control that performs a REAL request and reports the real result.
- [ ] Connection status indicator (disconnected / testing / connected / error).
- [ ] Disconnect control that clears the live session and returns Solnik to offline mode.
- [ ] Usage / error surface: transparent error text on failure, no silent swallowing.

### 5. Credential security — grep proof
- [ ] Keys live ONLY in the customer's localStorage on their machine.
- [ ] Grep the full v2 source for key-shaped strings and provider key prefixes
      (`sk-or-`, `sk-`, `AIza`, `sk-proj`) — zero embedded keys.
- [ ] Grep for any logging of the key field (`console.log` of key/token variables) — zero.
- [ ] No key or business data leaves the machine except to the provider endpoint the
      customer selected and connected themselves.
- [ ] Disconnect clears the in-memory session; stored-key removal is offered in the UI.

### 6. Live conversation test protocol (genuine, no simulation)
- [ ] Provider: OpenRouter. Model: a verified free id from the evidence file
      (first choice `google/gemma-4-31b-it:free`, second `google/gemma-4-26b-a4b-it:free`,
      third `openrouter/free`).
- [ ] Load the synthetic sample deal (eBay $50 sale + $5 shipping — the v1 spot-check case).
- [ ] Ask Solnik a question about a REAL calculation the engine performed
      (e.g. the itemized fee breakdown: engine's verified fee $7.69).
- [ ] PASS only if Solnik's answer cites the engine's verified numbers exactly.
      An invented, rounded-differently, or generic answer = FAIL.
- [ ] The request/response must be a genuine API round-trip (network evidence /
      response metadata), never a hardcoded or simulated reply.
- [ ] Instrument must visibly react to AI activity, completion, and error states.

### 7. No paid-model fallback
- [ ] Code inspection: no code path substitutes a paid model when a free model fails.
- [ ] On free-model failure (rate limit, 404, timeout) the UI reports the error and stops,
      or offers ONLY other verified zero-priced ids from the evidence file.
- [ ] Model list defaults never include a priced id as an automatic next step.

### 8. Verified free catalogue (live pull, 2026-11-28 ~16:28 CT)
- Source: `GET https://openrouter.ai/api/v1/models` — HTTP 200, 476 models total.
- **13 models priced exactly zero** (prompt = 0 AND completion = 0).
- Gemma 4 26B free: **CONFIRMED** — `google/gemma-4-26b-a4b-it:free` (ctx 262,144).
- Gemma 4 31B free: **CONFIRMED** — `google/gemma-4-31b-it:free` (ctx 262,144).
- Free router: **CONFIRMED** — `openrouter/free` ("Free Models Router", ctx 200,000).
- Full zero-priced list: `OPENROUTER_FREE_CATALOGUE_2026-11-28.json` in this folder.
- Note: free endpoints are rate-limited; availability must be re-verified at test time,
  and a rate-limit response is an error state to display — never a reason to fall back
  to a paid model (§7).

### 9. CDP capture pipeline — state
- Driver: `/tmp/walk/cdp.js` — **EXISTS** (7,787 B, last modified 2026-11-28 21:55 UTC /
  15:55 CT, i.e. the version fixed during today's foundation walkthrough:
  no `Target.createTarget`, attach-to-existing-target, sandbox env var required).
- Caution: `/tmp` is ephemeral — the driver can vanish on VM restart. If a future
  acceptance run finds it missing, rebuild it from the walkthrough notes before
  executing §2/§3; do not substitute screenshots for execution.

## Verdict rule

All of §1–§7 checked with evidence (hashes, console log, test return, grep output,
live transcript) = PASS. Any single failure = the item is named, the build returns
to the builder, and nothing is reported to the founder as working.

## FOUNDER AMENDMENT — FOUR ADDITIONAL CHECKS + ERROR-CARD INVESTIGATION (George, 2026-11-28 16:41 CT)
These gate the intelligent build exactly as the engine tests gated #502. Nothing is certified until ALL pass on the captain's own execution.

- CHECK 0 — ERROR CARD: the updated #501 preview showed "Something went wrong / There was a problem when running your code" while reading 33/33. Investigate to a named cause. An engine passing 33 tests does NOT establish that the intelligence interface works — the interface is executed separately, function by function.
- CHECK 8 — OFFLINE INTEGRITY: with the internet completely disconnected (network blocked at the harness level, not merely unconfigured), verify ALL original software functions still work: full 33/33, every capability operable, persistence intact. Offline is the default state and must be complete, not degraded.
- CHECK 9 — FREE-MODEL PROTECTION: deliberately configure a PAID OpenRouter model with freeOnly on and attempt a chat. Bar: the call is refused with PAID_MODEL_REFUSED and the network log shows ZERO transmitted requests — refusal happens before anything leaves the machine.
- CHECK 10 — INTELLIGENCE SWITCHING: with customer data loaded (a deal in progress, saved state present), switch providers mid-session. Bar: no data loss, no application restart, the deal and its figures are identical after the switch, and the new provider's status shows correctly.
- CHECK 11 — REAL SOLNIK: ask the connected Solnik to explain an actual calculation the Reseller engine performed (the synthetic eBay $50 + $5 shipping deal; engine fee $7.69). Bar: his answer's figures match the engine's verified outputs exactly — the fee, its components, the resulting margin. Any invented or drifting number fails the check. Live-call method: the identical provider module executed against the real API (Node run of the same code the browser loads, house Ollama/Gemini rails; OpenRouter when the founder's key exists) + in-app wiring executed headless.
- CHECK 9b — DELIBERATE PAID FREEDOM (founder distinction, 2026-11-28 16:46 CT): with freeOnly deliberately turned OFF by the customer and a paid model configured with the customer's own key, the guard must NOT refuse: no PAID_MODEL_REFUSED may be thrown; the chat request must be attempted/constructed normally (in the sandbox it will fail on network/auth with a dummy key — the graded behavior is the ABSENCE of the guard's refusal). Protection prevents accidents; it never restricts a deliberate choice.
- CHECK 12 — GRACEFUL DEGRADATION (founder requirement, George, 2026-11-28 16:49 CT): when Solnik cannot reach an AI provider (unreachable endpoint, bad key, provider error), he must return to his OFFLINE guidance without interrupting the customer's work. Bar: the failure is surfaced transparently, the application never blocks or loses state, the in-progress deal remains fully operable, and Solnik continues guiding from the verified engine state in offline mode.
