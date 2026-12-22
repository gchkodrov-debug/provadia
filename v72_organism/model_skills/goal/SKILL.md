---
name: goal
trigger: "/goal"
kind: "SLASH_COMMAND"
description: "Bounded iterative execution loop (max_iterations: 12, per-step timeout guard) running plan -> execute -> test -> fix until exit criteria pass (Meta-Gate >= 95/100)."
timeout_ms: 30000
allowed_tools: ["factory.generateSoftwareSandbox", "factory.testAndRepair", "hotbus.execute"]
---
# /goal — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Initialize isolated background goal job (`goal_<id>`, `max_iterations: 12`, `per_step_timeout_ms: 25000`) on non-blocking worker lane so `/btw` queries remain instant.

## Step 2 — Build `/plan` Checklist
Generate `/plan` checklist and lock target sandbox/worktree paths via SQLite WAL.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Execute iterative `Plan -> Execute -> Test -> Auto-Repair` cycles across deterministic solvers and sandboxed code synthesis.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Evaluate exit gates (`unitTestsPass`, `zeroConsoleErrors`, `metaGateScore >= 95.0`); rollback automatically if max iterations expire without pass.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Write verified goal completion receipt and repair trajectory into `model_lessons_learned.db` and 10,016-bit HDC.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 30000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
