---
name: liquid-healer
trigger: "@LiquidHealer"
kind: "AT_CONNECTOR"
description: "Sub-second (< 1.5s) SHA-256 Merkle, DOM anchor & route self-repair watchdog (`provadia-liquid-healer.service`) + 45s hung-worker reaper."
timeout_ms: 15000
allowed_tools: ["healer.sweep"]
---
# @LiquidHealer — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Load canonical SHA-256 Merkle manifest across `/var/www/provadiacoin/` doors (`/`, `/dashboard/`, `/captain/`, `/softwares/`, `/worlds/`) and `BLUEPRINT_LOCK.json`.

## Step 2 — Build `/plan` Checklist
Emit `/plan` sub-second drift scan & stalled-process (`> 45s`) reaper checklist.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Execute `runLiquidHealSweep()` atomic SHA-256 comparison and snap back any drifted file in `< 1.5 seconds`.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Assert `sweepElapsedMs < 1500` and `100%` Merkle hash match.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Persist healer Merkle root and sweep latency into `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 15000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
