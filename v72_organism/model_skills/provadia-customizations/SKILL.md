---
name: provadia-customizations
trigger: "/provadia-customizations"
kind: "SLASH_COMMAND"
description: "Inspect active BLUEPRINT_LOCK.json v72.0.0-LIVE hashes, all 29 SKILL.md playbooks, Orchestrator model profiles, and Section 22 payment firewall status."
timeout_ms: 15000
allowed_tools: ["atlas.query", "governor.auditSafety"]
---
# /provadia-customizations — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
Load `BLUEPRINT_LOCK.json`, `v72_organism/skills/SKILLS_MANIFEST.json`, and `v72_organism/config/model_inference_profiles.json`.

## Step 2 — Build `/plan` Checklist
Build audit checklist covering all 17 classic 3D files, 29 `SKILL.md` schemas, 3 Orchestrator profiles, and Section 22 payment rules.

## Step 3 — Execute Exact MCP & Deterministic Module Calls
Verify SHA-256 integrity of every customization artifact and confirm `Orchestrator · Sovereign High` is default on boot.

## Step 4 — Run Automated Verification (`/chrome-devtools` or Unit Test)
Assert `29/29` `SKILL.md` playbooks valid, `17/17` classic 3D files intact, and `section22FiatSoftwareOnlyFirewall === true`.

## Step 5 — Write Outcome to `/learn` SQLite Memory & 10,016-Bit HDC
Log customization audit snapshot to `model_lessons_learned.db`.

## Mandatory Quality & Safety Gates
- `$0.00/mo` recurring extra cloud burn; zero external paid AI APIs; zero `Math.random()` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on non-software fiat) and `BLUEPRINT_LOCK.json` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (`<= 15000 ms`) and anonymous `Citizen Passport` public identity (`"A PROVADIA Production."`).
