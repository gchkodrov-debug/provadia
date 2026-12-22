---
name: teamwork
trigger: "/teamwork"
kind: "SLASH_COMMAND"
description: "Parallel task decomposition across specialized worker roles (Architect, Coder, 3D Scene Builder, QA Verifier) coordinated via Paperclip SQLite WAL."
timeout_ms: 25000
allowed_tools: ["paperclip.create_ticket", "paperclip.checkout_files", "paperclip.handoff_seat"]
---
# /teamwork — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Decompose request into 4 non-overlapping role slices: `Architect` (Seat 1), `Coder` (Seat 2), `3D Scene Builder` (`#333 EVOLUTION`), and `QA Verifier` (`/chrome-devtools`).

## Step 2 — Build `/plan` Checklist
Emit `/plan` role assignment matrix and atomic file-lock map (`paperclip_council/file_locks.mjs`).

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Create coordinated tickets on Paperclip SQLite WAL bus and execute deterministic role handoffs respecting the 31 GiB Bindwidth RAM guard.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Verify zero file-lock collisions and `100%` QA Verifier gate pass across all 4 role outputs.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Persist multi-agent teamwork receipt and RFC-6962 audit hash into `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 25000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
