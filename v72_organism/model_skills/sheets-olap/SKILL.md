---
name: sheets-olap
trigger: "@SheetsOLAP"
kind: "AT_CONNECTOR"
description: "Sub-4ms Vectorized Columnar OLAP, DuckDB-class SQL pivot, CSV/XLSX & fixed-point BigInt financial spreadsheet engine (wired to #335 CENT-BIL-001..010)."
timeout_ms: 15000
allowed_tools: ["lane31.scan_1m_vectorized_olap", "lane31.close_multi_entity_bigint_gl"]
---
# @SheetsOLAP — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Inspect tabular schema, row cardinality, and numeric precision rules (`BigInt` cents for currency; `Float64Array` 4x-unrolled vector scan for analytics).

## Step 2 — Build `/plan` Checklist
Build `/plan` vectorized scan, group-by aggregation, and balance reconciliation checklist.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Execute `lane31.scan_1m_vectorized_olap` (`1,000,000` rows in `< 4 ms`) and `lane31.close_multi_entity_bigint_gl` (`0`-cent variance).

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Verify sub-4ms scan latency and exact double-entry accounting conservation.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Store tabular OLAP digest in `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 15000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
