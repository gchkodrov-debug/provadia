---
name: browser
trigger: "/browser"
kind: "SLASH_COMMAND"
description: "Sandboxed headless Chromium / Playwright + local SearXNG web inspection & DOM verification agent (<= 25s hard timeout per page)."
timeout_ms: 25000
allowed_tools: ["scrapegraph.extract_structured", "video_watcher.inspect_frames"]
---
# /browser — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Validate target URL against SSRF/private-credential firewall and attach hard `<= 25,000 ms` `AbortController` + `SIGKILL` process watchdog.

## Step 2 — Build `/plan` Checklist
Plan headless DOM navigation, selector inspection, and structured schema extraction steps.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Launch headless Chromium CDP session (`--headless=new`), capture status code, title, interactive button count, console errors, and structured DOM text.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Assert `HTTP 200`, `0` uncaught page exceptions, and clean Chrome process termination.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Log verified DOM audit digest into `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 25000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
