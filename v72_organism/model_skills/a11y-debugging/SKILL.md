---
name: a11y-debugging
trigger: "/a11y-debugging"
kind: "SLASH_COMMAND"
description: "Automated WCAG contrast, keyboard focus, ARIA label, button hit-target, and 4-width mobile overflow (320/375/390/430px) audit."
timeout_ms: 22000
allowed_tools: ["video_watcher.inspect_frames"]
---
# /a11y-debugging — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Select target route HTML/DOM and define WCAG AA contrast (`>= 4.5:1`), ARIA landmark, and mobile viewport (`320, 375, 390, 430px`) invariants.

## Step 2 — Build `/plan` Checklist
Build accessibility & responsive hit-target inspection checklist.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Audit interactive `<button>`, `<a>`, `<input>`, and `<canvas>` elements for accessible labels, focusable tab order, `#050505` vs `#ffe8a3/#f5f2e9` contrast (`> 14:1`), and `0px` horizontal overflow.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Verify zero inaccessible controls and pass responsive mobile bounds check.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Record WCAG + 4-width audit score in `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 22000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
