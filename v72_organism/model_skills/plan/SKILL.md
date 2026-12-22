---
name: plan
trigger: "/plan"
kind: "SLASH_COMMAND"
description: "Generate a structured numbered dependency-checked execution, file-lock, and verification checklist before running any mutations."
timeout_ms: 20000
allowed_tools: ["atlas.query", "paperclip.create_ticket", "governor.auditSafety"]
---
# /plan — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Parse objective, query `self_atlas.json` + 10,016-bit HDC Cortex for exact target files/modules, and check `BLUEPRINT_LOCK.json` and Section 22 constraints.

## Step 2 — Build `/plan` Checklist
Synthesize numbered 5-to-7 step DAG checklist naming exact files, deterministic solvers, test commands, and rollback checkpoints.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Run `governor.auditSafety` pre-flight check (disk headroom, zero secret exposure, strict module boundary).

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Validate that every planned step includes an explicit deterministic exit criterion (`unit test` or `/chrome-devtools` HTTP 200 check).

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Persist approved `/plan` DAG hash into `model_lessons_learned.db` for downstream `/goal` execution.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 20000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
