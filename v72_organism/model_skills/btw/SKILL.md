---
name: btw
trigger: "/btw"
kind: "SLASH_COMMAND"
description: "Side-channel read-only query routed on a dedicated fast request lane (Direct Fast profile) so asking a status question never cancels or interrupts an active background /goal or autonomous build."
timeout_ms: 15000
allowed_tools: ["atlas.query", "organism.recall_verified_solutions", "hotbus.health"]
---
# /btw — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Classify query as strictly read-only side-channel inspection and switch inference profile to `Direct Fast` (`temperature: 0.30`, `planning_overhead: 0`). Verify active `/goal` jobs remain untouched.

## Step 2 — Build `/plan` Checklist
Skip heavy mutation planning (`0 ms` planning overhead) and bind read-only state snapshot pointers (`activeGoalJobs`, `hotBusSummary`, `hdcRecall`).

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Query 10,016-bit HDC Cortex (`< 1 ms`), live Hot-Bus telemetry (`495/495` SKUs), and active `/goal` job tracker without acquiring write locks.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Verify active background `/goal` task IDs and worker states are unchanged (`interruptedActiveJobs === 0`).

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Emit side-lane SHA-256 receipt and append read-only latency telemetry to `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 15000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
