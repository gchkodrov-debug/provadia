---
name: learn
trigger: "/learn"
kind: "SLASH_COMMAND"
description: "Record verified fixes, failed patterns to avoid, and completed build receipts into v72_organism/data/model_lessons_learned.db + 10,016-bit HDC so future runs apply them automatically."
timeout_ms: 15000
allowed_tools: ["ruflo_delta.record_trajectory", "organism.recall_verified_solutions"]
---
# /learn — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Sanitize lesson payload through PII/secret redaction scanner and `A_MEMPOISON_PLANFLIP_FIREWALL` verification check.

## Step 2 — Build `/plan` Checklist
Structure lesson into `(category, triggerPattern, verifiedFix, antiPatternToAvoid, proofSha256)`.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Insert verified rule into `v72_organism/data/model_lessons_learned.db` (SQLite WAL) and encode associative hypervector into 10,016-bit HDC Cortex.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Run immediate read-back and `< 1 ms` HDC associative recall check confirming the new lesson retrieves at rank #1.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Return cumulative lesson count and SHA-256 Merkle receipt.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 15000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
