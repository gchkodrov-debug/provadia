---
name: mail-vault
trigger: "@MailVault"
kind: "AT_CONNECTOR"
description: "Zero-PII transactional notification queue & Founder-gated draft composer (strict REHEARSAL/approval lock, zero unsolicited outbound send)."
timeout_ms: 15000
allowed_tools: ["governor.auditSafety"]
---
# @MailVault — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Scan draft subject/body through zero-PII & secret redaction filter and enforce `autoSendExternal: false` Founder approval gate.

## Step 2 — Build `/plan` Checklist
Build `/plan` transactional template & compliance checklist.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Queue structured draft inside local MailVault buffer with SHA-256 content seal awaiting explicit Captain sign-off.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Verify `0` leaked credentials/tokens and `status === "QUEUED_AWAITING_CAPTAIN_APPROVAL"`.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Log draft digest to `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 15000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
