---
name: schedule
trigger: "/schedule"
kind: "SLASH_COMMAND"
description: "Register, inspect, pause, or remove recurring systemd / SQLite scheduled research-and-build jobs visible in /captain/."
timeout_ms: 15000
allowed_tools: ["atlas.query", "governor.auditSafety"]
---
# /schedule — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Parse schedule action (`list`, `add`, `pause`, `resume`, `remove`), cron/interval cadence, and resource caps (`Nice=19`, `$0.00/mo` CPU-only).

## Step 2 — Build `/plan` Checklist
Build schedule validation checklist confirming zero conflict with live `provadia-*` production units.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Upsert or query scheduled job records in SQLite WAL (`scheduled_jobs`) and inspect live `systemd` timer states (`provadia-autonomous-governor.timer`, `provadia-v72-self-improve.timer`).

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Confirm valid cadence, bounded per-run timeout, and `HTTP 200` visibility in `/captain/`.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Record schedule mutation receipt in `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 15000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
