---
name: compact
trigger: "/compact"
kind: "SLASH_COMMAND"
description: "Summarize older turns and verbose logs into structured state JSON while preserving active goals, file paths, and verification hashes (auto-triggers at 75% of 32,768 context = 24,576 tokens)."
timeout_ms: 15000
allowed_tools: ["bdo.compress_output", "atlas.query"]
---
# /compact — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Measure active token footprint against `ctx_size: 32768` (`auto_compact_threshold: 0.75` = `24,576` tokens) and extract immutable anchors (active goals, modified paths, SHA-256 receipts).

## Step 2 — Build `/plan` Checklist
Build lossless preservation manifest listing active `/plan` steps, open file locks, and latest test errors.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Run `bdo_output_compressor` smart deduplication + structured JSON state folding to cut context bloat by 65%–95%.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Verify 100% of active file paths, error lines, and goal IDs survive inside the compacted JSON state.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Store SHA-256 compaction checkpoint in `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 15000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
