---
name: chrome-devtools
trigger: "/chrome-devtools"
kind: "SLASH_COMMAND"
description: "Headless Chromium DevTools Protocol (CDP) audit checking zero uncaught console errors, HTTP 200 assets, WebGL context health, and layout bounds (<= 22s timeout)."
timeout_ms: 22000
allowed_tools: ["video_watcher.inspect_frames", "rea.inspect_bundle"]
---
# /chrome-devtools — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Resolve target local/live route and attach `<= 22,000 ms` hard CDP + `SIGKILL` timeout guard.

## Step 2 — Build `/plan` Checklist
Configure CDP listeners for `Runtime.consoleAPICalled`, `Runtime.exceptionThrown`, `Network.responseReceived`, and layout bounding boxes.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Navigate headless Chromium (`--enable-webgl --use-angle=swiftshader`), evaluate WebGL/Canvas readiness and interactive button count, and pause script execution cleanly if capturing screenshot.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Assert `httpStatus === 200`, `pageErrors.length === 0`, and `deadButtons === 0`.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Persist CDP audit report into `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 22000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
