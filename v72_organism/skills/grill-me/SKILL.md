---
name: grill-me
trigger: "/grill-me"
kind: "SLASH_COMMAND"
description: "Clarifying 3-question specification interview to resolve design ambiguity before starting a new build."
timeout_ms: 15000
allowed_tools: ["atlas.query", "organism.recall_verified_solutions"]
---
# /grill-me — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Inspect prompt against `self_atlas.json` (`31` Lanes / `495` Hot SKUs / `173` Worlds) to identify genuinely unresolved architectural choices.

## Step 2 — Build `/plan` Checklist
Select the top 3 highest-leverage design decision axes (e.g., target Lane/World, pricing tier under Section 22, interactive 3D/240-frame stage behavior).

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Formulate 3 crisp multiple-choice alignment questions with a recommended default option on each.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Verify zero redundant questions about already-locked constitutional rules (`#050505`, `Citizen Passport`, Section 22 firewall).

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Store interview spec template in `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 15000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
