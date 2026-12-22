#!/usr/bin/env node
// PROVADIA v72.0.0-LIVE — Sections 25, 26.3 & 27.3:
// Materialize all 29 Step-by-Step SKILL.md Playbooks (16 `/` Slash Commands + 13 `@` Connectors)
// into `v72_organism/skills/<slug>/SKILL.md` (mirrored to `v72_organism/model_skills/<slug>/SKILL.md`)
// plus `v72_organism/skills/SKILLS_MANIFEST.json`.
// Uses verbatim Section 26.3 `@Robotics` and verbatim Section 27.3 `@EnterpriseApex` playbooks.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_DIR = path.join(ROOT, 'v72_organism/skills');
const MIRROR_DIR = path.join(ROOT, 'v72_organism/model_skills');

const VERBATIM_ROBOTICS_MD = `---
name: robotics
trigger: "@Robotics"
description: "Robotics skills for any robot: 3D perception, collision-free motion planning, visual servoing, robot bring-up, sim2real, agent iteration, MuJoCo simulation, SimReady 3D asset authoring and physics auditing, and a live MuJoCo Studio 3D web sidecar."
timeout_ms: 25000
---
# @Robotics Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Robot Embodiment, Task Constraints & Safety Envelope
1. Identify the robot kinematic topology (\`6-DOF/7-DOF arm\`, \`dual-arm\`, \`wheeled AMR\`, \`quadruped\`, or \`23-bone humanoid / Ivo v44\`) and load or compile its \`URDF\` / \`MJCF\` specification via \`OMNI-ROB-031\`.
2. Audit \`SimReady\` physics integrity FIRST via \`OMNI-ROB-061\` and \`OMNI-ROB-062\`: confirm every link mass \`m > 0\`, principal moments satisfy \`I_1 + I_2 >= I_3\` (\`SPD\` \`3x3\` inertia tensor), watertight collision hulls pass \`V - E + F = 2(1 - g)\`, and joint velocity/torque limits and ISO 10218/15066 separation distances (\`OMNI-ROB-081\`) are active.

## Step 2 — Generate Mandatory \`/plan\` Checklist
Emit a concise 5-step execution checklist covering: (a) 3D perception & obstacle registration, (b) IK & collision-free \`RRT*\` trajectory generation, (c) MuJoCo soft-contact simulation rollout, (d) Sim2Real domain-randomized robustness check, and (e) Live MuJoCo Studio 3D Web Sidecar render verification.

## Step 3 — Execute Deterministic Robotics & Physics Solvers (\`SUITE-OMNI-ROBOTICS-100\`)
1. **3D Perception (\`OMNI-ROB-001..010\`)**: Register point-cloud / stereo depth frames into world coordinates and extract obstacle AABBs/capsules and 6D target grasp pose.
2. **Collision-Free Motion & Visual Servoing (\`OMNI-ROB-011..030\`)**: Solve damped-least-squares IK (\`lambda = 0.04\`) with null-space manipulability maximization, plan a zero-collision \`RRT*\` + quintic spline trajectory (\`0\` obstacle penetrations), and close the terminal grasp loop with \`IBVS\`/\`PBVS\` visual servoing and Ferrari-Canny force-closure verification.
3. **MuJoCo Soft-Contact Simulation & Sim2Real (\`OMNI-ROB-041..060\`)**: Step the semi-implicit Euler + Featherstone \`RNEA/ABA\` physics solver across \`N = 16\` \`SplitMix64\` domain-randomized perturbations (\`+-12.5%\` payload mass, \`+-15%\` Coulomb friction, \`0-8 ms\` bus latency) and verify \`100%\` task completion and \`0\` torque/thermal limit breaches.

## Step 4 — Update Live MuJoCo Studio 3D Web Sidecar & Run \`/chrome-devtools\` Gate
Stream the joint trajectory \`q(t)\`, green \`RRT*\` path arc, contact force vectors \`(Fx, Fy, Fz)\`, and \`SimReady SPD Audit: PASS\` badge to \`/softwares/suite_334.html\` (or embedded sidecar drawer) and verify \`0\` console errors and \`60fps\` canvas health.

## Step 5 — Record Verified Episode in \`/learn\` SQLite & 10,016-Bit HDC Memory
Persist the verified \`MJCF\`/\`.glb\` asset hash, Sim2Real pass rate, and trajectory receipt into \`model_lessons_learned.db\` and \`OMNI-ROB-099\` HDC memory.
`;

const VERBATIM_ENTERPRISE_APEX_MD = `---
name: enterprise-apex
trigger: "@EnterpriseApex"
description: "Top-100 ($100M-$1B/Yr ARR) Enterprise Digital-Thread & Sub-4ms OLAP Mega-Suite skill uniting Cloud Lakehouse OLAP, CI/CD Canary Delivery, Observability/FinOps, Multi-Entity BigInt ERP, Work Graph Search, Industrial CAE/BIM, Supply-Chain Max-Flow, CPQ/RevOps, Defensive SOC2 Governance, and Multi-Model Council synthesis."
timeout_ms: 25000
---
# @EnterpriseApex Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Scope Enterprise Domain & Data Invariants
Identify which of the 10 \`$100M-$1B\` enterprise pillars (\`CENT-BIL-001..100\`) apply and enforce \`BigInt\` penny-exact accounting (\`0\` float drift) and defensive-only zero-trust ACL isolation.

## Step 2 — Emit \`/plan\` Digital-Thread Checklist
Outline data ingestion, deterministic solver execution across \`#335\` (and cross-bus handoff to \`#334 SUITE-OMNI-ROBOTICS-100\` whenever physical robotics/factory twins are involved), invariant checks, and UI sidecar verification.

## Step 3 — Execute Vectorized OLAP, ERP, Supply-Chain & Governance Solvers
Run \`CENT-BIL-001..100\` locally on Hostinger KVM 8 (\`0 ms\` cold load, \`$0.00/mo\` third-party API burn) and verify \`sum(debits) === sum(credits)\`, \`flow_conservation === true\`, and \`SOC2_controls === 100%\`.

## Step 4 — Render Live Enterprise Digital-Thread Studio & \`/chrome-devtools\` Gate
Update \`/softwares/suite_335.html\` (\`VID-0015\`, \`VID-0016\`, \`VID-0017\` 4K \`#050505\` stage + Live OLAP/ERP/Supply-Chain Sidecar) with \`0\` console errors.

## Step 5 — Commit Receipt to \`/learn\` SQLite & 10,016-Bit HDC Cortex
Log verified throughput, variance \`0.00%\`, and SHA-256 audit digest into \`model_lessons_learned.db\` and 10,016-bit HDC Cortex.
`;

function renderStandardPlaybook({ slug, trigger, kind, description, timeoutMs, step1, step2, step3, step4, step5, allowedTools }) {
  return `---
name: ${slug}
trigger: "${trigger}"
kind: "${kind}"
description: "${description.replace(/"/g, '\\"')}"
timeout_ms: ${timeoutMs}
allowed_tools: [${allowedTools.map((t) => `"${t}"`).join(', ')}]
---
# ${trigger} — Exact Step-by-Step Execution Playbook (Model #1 & Model #2)

## Step 1 — Parse Inputs & Check Constitutional Constraints
${step1}

## Step 2 — Build \`/plan\` Checklist
${step2}

## Step 3 — Execute Exact MCP & Deterministic Module Calls
${step3}

## Step 4 — Run Automated Verification (\`/chrome-devtools\` or Unit Test)
${step4}

## Step 5 — Write Outcome to \`/learn\` SQLite Memory & 10,016-Bit HDC
${step5}

## Mandatory Quality & Safety Gates
- \`$0.00/mo\` recurring extra cloud burn; zero external paid AI APIs; zero \`Math.random()\` fake telemetry.
- Enforce Section 22 Two-Regime Payment Firewall (\`HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW\` on non-software fiat) and \`BLUEPRINT_LOCK.json\` v72.0.0-LIVE integrity.
- Enforce hard bounded timeout (\`<= ${timeoutMs} ms\`) and anonymous \`Citizen Passport\` public identity (\`"A PROVADIA Production."\`).
`;
}

export const ALL_29_SKILL_SPECS = [
  // === 16 `/` SLASH COMMANDS ===
  {
    slug: 'btw',
    trigger: '/btw',
    kind: 'SLASH_COMMAND',
    description: 'Side-channel read-only query routed on a dedicated fast request lane (Direct Fast profile) so asking a status question never cancels or interrupts an active background /goal or autonomous build.',
    timeoutMs: 15000,
    allowedTools: ['atlas.query', 'organism.recall_verified_solutions', 'hotbus.health'],
    step1: 'Classify query as strictly read-only side-channel inspection and switch inference profile to `Direct Fast` (`temperature: 0.30`, `planning_overhead: 0`). Verify active `/goal` jobs remain untouched.',
    step2: 'Skip heavy mutation planning (`0 ms` planning overhead) and bind read-only state snapshot pointers (`activeGoalJobs`, `hotBusSummary`, `hdcRecall`).',
    step3: 'Query 10,016-bit HDC Cortex (`< 1 ms`), live Hot-Bus telemetry (`495/495` SKUs), and active `/goal` job tracker without acquiring write locks.',
    step4: 'Verify active background `/goal` task IDs and worker states are unchanged (`interruptedActiveJobs === 0`).',
    step5: 'Emit side-lane SHA-256 receipt and append read-only latency telemetry to `model_lessons_learned.db`.',
  },
  {
    slug: 'plan',
    trigger: '/plan',
    kind: 'SLASH_COMMAND',
    description: 'Generate a structured numbered dependency-checked execution, file-lock, and verification checklist before running any mutations.',
    timeoutMs: 20000,
    allowedTools: ['atlas.query', 'paperclip.create_ticket', 'governor.auditSafety'],
    step1: 'Parse objective, query `self_atlas.json` + 10,016-bit HDC Cortex for exact target files/modules, and check `BLUEPRINT_LOCK.json` and Section 22 constraints.',
    step2: 'Synthesize numbered 5-to-7 step DAG checklist naming exact files, deterministic solvers, test commands, and rollback checkpoints.',
    step3: 'Run `governor.auditSafety` pre-flight check (disk headroom, zero secret exposure, strict module boundary).',
    step4: 'Validate that every planned step includes an explicit deterministic exit criterion (`unit test` or `/chrome-devtools` HTTP 200 check).',
    step5: 'Persist approved `/plan` DAG hash into `model_lessons_learned.db` for downstream `/goal` execution.',
  },
  {
    slug: 'goal',
    trigger: '/goal',
    kind: 'SLASH_COMMAND',
    description: 'Bounded iterative execution loop (max_iterations: 12, per-step timeout guard) running plan -> execute -> test -> fix until exit criteria pass (Meta-Gate >= 95/100).',
    timeoutMs: 30000,
    allowedTools: ['factory.generateSoftwareSandbox', 'factory.testAndRepair', 'hotbus.execute'],
    step1: 'Initialize isolated background goal job (`goal_<id>`, `max_iterations: 12`, `per_step_timeout_ms: 25000`) on non-blocking worker lane so `/btw` queries remain instant.',
    step2: 'Generate `/plan` checklist and lock target sandbox/worktree paths via SQLite WAL.',
    step3: 'Execute iterative `Plan -> Execute -> Test -> Auto-Repair` cycles across deterministic solvers and sandboxed code synthesis.',
    step4: 'Evaluate exit gates (`unitTestsPass`, `zeroConsoleErrors`, `metaGateScore >= 95.0`); rollback automatically if max iterations expire without pass.',
    step5: 'Write verified goal completion receipt and repair trajectory into `model_lessons_learned.db` and 10,016-bit HDC.',
  },
  {
    slug: 'compact',
    trigger: '/compact',
    kind: 'SLASH_COMMAND',
    description: 'Summarize older turns and verbose logs into structured state JSON while preserving active goals, file paths, and verification hashes (auto-triggers at 75% of 32,768 context = 24,576 tokens).',
    timeoutMs: 15000,
    allowedTools: ['bdo.compress_output', 'atlas.query'],
    step1: 'Measure active token footprint against `ctx_size: 32768` (`auto_compact_threshold: 0.75` = `24,576` tokens) and extract immutable anchors (active goals, modified paths, SHA-256 receipts).',
    step2: 'Build lossless preservation manifest listing active `/plan` steps, open file locks, and latest test errors.',
    step3: 'Run `bdo_output_compressor` smart deduplication + structured JSON state folding to cut context bloat by 65%–95%.',
    step4: 'Verify 100% of active file paths, error lines, and goal IDs survive inside the compacted JSON state.',
    step5: 'Store SHA-256 compaction checkpoint in `model_lessons_learned.db`.',
  },
  {
    slug: 'schedule',
    trigger: '/schedule',
    kind: 'SLASH_COMMAND',
    description: 'Register, inspect, pause, or remove recurring systemd / SQLite scheduled research-and-build jobs visible in /captain/.',
    timeoutMs: 15000,
    allowedTools: ['atlas.query', 'governor.auditSafety'],
    step1: 'Parse schedule action (`list`, `add`, `pause`, `resume`, `remove`), cron/interval cadence, and resource caps (`Nice=19`, `$0.00/mo` CPU-only).',
    step2: 'Build schedule validation checklist confirming zero conflict with live `provadia-*` production units.',
    step3: 'Upsert or query scheduled job records in SQLite WAL (`scheduled_jobs`) and inspect live `systemd` timer states (`provadia-autonomous-governor.timer`, `provadia-v72-self-improve.timer`).',
    step4: 'Confirm valid cadence, bounded per-run timeout, and `HTTP 200` visibility in `/captain/`.',
    step5: 'Record schedule mutation receipt in `model_lessons_learned.db`.',
  },
  {
    slug: 'browser',
    trigger: '/browser',
    kind: 'SLASH_COMMAND',
    description: 'Sandboxed headless Chromium / Playwright + local SearXNG web inspection & DOM verification agent (<= 25s hard timeout per page).',
    timeoutMs: 25000,
    allowedTools: ['scrapegraph.extract_structured', 'video_watcher.inspect_frames'],
    step1: 'Validate target URL against SSRF/private-credential firewall and attach hard `<= 25,000 ms` `AbortController` + `SIGKILL` process watchdog.',
    step2: 'Plan headless DOM navigation, selector inspection, and structured schema extraction steps.',
    step3: 'Launch headless Chromium CDP session (`--headless=new`), capture status code, title, interactive button count, console errors, and structured DOM text.',
    step4: 'Assert `HTTP 200`, `0` uncaught page exceptions, and clean Chrome process termination.',
    step5: 'Log verified DOM audit digest into `model_lessons_learned.db`.',
  },
  {
    slug: 'grill-me',
    trigger: '/grill-me',
    kind: 'SLASH_COMMAND',
    description: 'Clarifying 3-question specification interview to resolve design ambiguity before starting a new build.',
    timeoutMs: 15000,
    allowedTools: ['atlas.query', 'organism.recall_verified_solutions'],
    step1: 'Inspect prompt against `self_atlas.json` (`31` Lanes / `495` Hot SKUs / `173` Worlds) to identify genuinely unresolved architectural choices.',
    step2: 'Select the top 3 highest-leverage design decision axes (e.g., target Lane/World, pricing tier under Section 22, interactive 3D/240-frame stage behavior).',
    step3: 'Formulate 3 crisp multiple-choice alignment questions with a recommended default option on each.',
    step4: 'Verify zero redundant questions about already-locked constitutional rules (`#050505`, `Citizen Passport`, Section 22 firewall).',
    step5: 'Store interview spec template in `model_lessons_learned.db`.',
  },
  {
    slug: 'teamwork',
    trigger: '/teamwork',
    kind: 'SLASH_COMMAND',
    description: 'Parallel task decomposition across specialized worker roles (Architect, Coder, 3D Scene Builder, QA Verifier) coordinated via Paperclip SQLite WAL.',
    timeoutMs: 25000,
    allowedTools: ['paperclip.create_ticket', 'paperclip.checkout_files', 'paperclip.handoff_seat'],
    step1: 'Decompose request into 4 non-overlapping role slices: `Architect` (Seat 1), `Coder` (Seat 2), `3D Scene Builder` (`#333 EVOLUTION`), and `QA Verifier` (`/chrome-devtools`).',
    step2: 'Emit `/plan` role assignment matrix and atomic file-lock map (`paperclip_council/file_locks.mjs`).',
    step3: 'Create coordinated tickets on Paperclip SQLite WAL bus and execute deterministic role handoffs respecting the 31 GiB Bindwidth RAM guard.',
    step4: 'Verify zero file-lock collisions and `100%` QA Verifier gate pass across all 4 role outputs.',
    step5: 'Persist multi-agent teamwork receipt and RFC-6962 audit hash into `model_lessons_learned.db`.',
  },
  {
    slug: 'learn',
    trigger: '/learn',
    kind: 'SLASH_COMMAND',
    description: 'Record verified fixes, failed patterns to avoid, and completed build receipts into v72_organism/data/model_lessons_learned.db + 10,016-bit HDC so future runs apply them automatically.',
    timeoutMs: 15000,
    allowedTools: ['ruflo_delta.record_trajectory', 'organism.recall_verified_solutions'],
    step1: 'Sanitize lesson payload through PII/secret redaction scanner and `A_MEMPOISON_PLANFLIP_FIREWALL` verification check.',
    step2: 'Structure lesson into `(category, triggerPattern, verifiedFix, antiPatternToAvoid, proofSha256)`.',
    step3: 'Insert verified rule into `v72_organism/data/model_lessons_learned.db` (SQLite WAL) and encode associative hypervector into 10,016-bit HDC Cortex.',
    step4: 'Run immediate read-back and `< 1 ms` HDC associative recall check confirming the new lesson retrieves at rank #1.',
    step5: 'Return cumulative lesson count and SHA-256 Merkle receipt.',
  },
  {
    slug: 'boost',
    trigger: '/boost',
    kind: 'SLASH_COMMAND',
    description: 'Dual-model cross-check mode (Model #1 + Model #2 consensus & code/test critique when Seat 2 is online, with automatic deterministic 5-role self-critique pass while Seat 1 runs solo).',
    timeoutMs: 30000,
    allowedTools: ['paperclip.run_dual_model_cycle', 'council.routeMultiBrain', 'hotbus.execute'],
    step1: 'Probe Model #1 (`:4681`) and Model #2 hot-swap dock (`:4682`) availability under `Orchestrator · Sovereign High`.',
    step2: 'Build 5-perspective critique checklist (Architecture, Deterministic Math/BigInt, Security/Section 22, 4K WebGL/UX, Edge-Case Verification).',
    step3: 'Run dual-seat Paperclip cross-check when `:4682` is online, or execute File 318 5-Role deterministic self-critique + solver verification with Model #1 solo.',
    step4: 'Require `5/5` role consensus (`Meta-Gate >= 95/100`) before approving output.',
    step5: 'Write consensus critique receipt to `model_lessons_learned.db`.',
  },
  {
    slug: 'mcp-engine-new-scene',
    trigger: '/mcp:engine:new_scene',
    kind: 'SLASH_COMMAND',
    description: 'Scaffold and register a verified Three.js r187 / WebGL2 / Draco .glb + 4K sky-dome world or island room directly into world_evolution_ledger.db and /worlds/ manifest.',
    timeoutMs: 25000,
    allowedTools: ['lane1.evolution_sprout', 'hotbus.execute'],
    step1: 'Parse scene title, target City (`01 Atlantis .. 10 The Sovereign Capital`), Dimension (`I..IV`), and clean-room architectural theme (`0` third-party copyrighted IP).',
    step2: 'Compute deterministic Golden-Angle spiral parcel coordinates (`137.507764°` `autoSproutVein`) and PBR/Draco budget (`OPT-925` 93% compression).',
    step3: 'Scaffold Three.js r187 PBR scene descriptor + 4K sky-dome binding and persist permanent parcel record into `world_evolution_ledger.db` with `"NEWLY BUILT BY AUTONOMOUS ENGINE"` plaque.',
    step4: 'Verify SQLite WAL persistence, zero coordinate overlap, and live visibility on `/api/v72/world-evolution/structures` and `/worlds/`.',
    step5: 'Log new 3D scene parcel ID and SHA-256 deed into `model_lessons_learned.db`.',
  },
  {
    slug: 'chrome-devtools',
    trigger: '/chrome-devtools',
    kind: 'SLASH_COMMAND',
    description: 'Headless Chromium DevTools Protocol (CDP) audit checking zero uncaught console errors, HTTP 200 assets, WebGL context health, and layout bounds (<= 22s timeout).',
    timeoutMs: 22000,
    allowedTools: ['video_watcher.inspect_frames', 'rea.inspect_bundle'],
    step1: 'Resolve target local/live route and attach `<= 22,000 ms` hard CDP + `SIGKILL` timeout guard.',
    step2: 'Configure CDP listeners for `Runtime.consoleAPICalled`, `Runtime.exceptionThrown`, `Network.responseReceived`, and layout bounding boxes.',
    step3: 'Navigate headless Chromium (`--enable-webgl --use-angle=swiftshader`), evaluate WebGL/Canvas readiness and interactive button count, and pause script execution cleanly if capturing screenshot.',
    step4: 'Assert `httpStatus === 200`, `pageErrors.length === 0`, and `deadButtons === 0`.',
    step5: 'Persist CDP audit report into `model_lessons_learned.db`.',
  },
  {
    slug: 'a11y-debugging',
    trigger: '/a11y-debugging',
    kind: 'SLASH_COMMAND',
    description: 'Automated WCAG contrast, keyboard focus, ARIA label, button hit-target, and 4-width mobile overflow (320/375/390/430px) audit.',
    timeoutMs: 22000,
    allowedTools: ['video_watcher.inspect_frames'],
    step1: 'Select target route HTML/DOM and define WCAG AA contrast (`>= 4.5:1`), ARIA landmark, and mobile viewport (`320, 375, 390, 430px`) invariants.',
    step2: 'Build accessibility & responsive hit-target inspection checklist.',
    step3: 'Audit interactive `<button>`, `<a>`, `<input>`, and `<canvas>` elements for accessible labels, focusable tab order, `#050505` vs `#ffe8a3/#f5f2e9` contrast (`> 14:1`), and `0px` horizontal overflow.',
    step4: 'Verify zero inaccessible controls and pass responsive mobile bounds check.',
    step5: 'Record WCAG + 4-width audit score in `model_lessons_learned.db`.',
  },
  {
    slug: 'compose-preview',
    trigger: '/compose-preview',
    kind: 'SLASH_COMMAND',
    description: 'Responsive multi-viewport layout preview check across Mobile/PWA/Android (390x844), Desktop Studio (1440x900), and 4K UHD Cinema (3840x2160).',
    timeoutMs: 25000,
    allowedTools: ['video_watcher.inspect_frames'],
    step1: 'Validate target showroom/door URL and configure the 3 canonical viewports (`390x844`, `1440x900`, `3840x2160`).',
    step2: 'Plan multi-viewport layout, grid reflow, and canvas aspect-ratio checks.',
    step3: 'Evaluate responsive CSS grid rules and viewport metrics across all 3 form factors under bounded timeout.',
    step4: 'Confirm `0` clipped CTAs, `0` horizontal scrollbars, and crisp 4K canvas scaling across all 3 viewports.',
    step5: 'Save multi-viewport preview manifest hash to `model_lessons_learned.db`.',
  },
  {
    slug: 'provadia-customizations',
    trigger: '/provadia-customizations',
    kind: 'SLASH_COMMAND',
    description: 'Inspect active BLUEPRINT_LOCK.json v72.0.0-LIVE hashes, all 29 SKILL.md playbooks, Orchestrator model profiles, and Section 22 payment firewall status.',
    timeoutMs: 15000,
    allowedTools: ['atlas.query', 'governor.auditSafety'],
    step1: 'Load `BLUEPRINT_LOCK.json`, `v72_organism/skills/SKILLS_MANIFEST.json`, and `v72_organism/config/model_inference_profiles.json`.',
    step2: 'Build audit checklist covering all 17 classic 3D files, 29 `SKILL.md` schemas, 3 Orchestrator profiles, and Section 22 payment rules.',
    step3: 'Verify SHA-256 integrity of every customization artifact and confirm `Orchestrator · Sovereign High` is default on boot.',
    step4: 'Assert `29/29` `SKILL.md` playbooks valid, `17/17` classic 3D files intact, and `section22FiatSoftwareOnlyFirewall === true`.',
    step5: 'Log customization audit snapshot to `model_lessons_learned.db`.',
  },
  {
    slug: 'five-doors-hub',
    trigger: '/five-doors-hub',
    kind: 'SLASH_COMMAND',
    description: 'Package and verify synchronized Web/PWA, Desktop (.exe/.dmg/Linux), Android (.apk), CLI (provadia-dev), and WebXR Walk-Inside build targets.',
    timeoutMs: 20000,
    allowedTools: ['atlas.query', 'computer298.health_and_feather_audit'],
    step1: 'Load 5-Door distribution manifest (Web/PWA, Desktop Windows/macOS/Linux, Android/Mobile, `provadia-dev` CLI, Apple Vision Pro + Android XR WebXR).',
    step2: 'Build synchronization checklist ensuring all 5 doors point to `v72.0.0-LIVE` (`495` Hot SKUs, `173` Worlds, Section 22 firewall).',
    step3: 'Verify entrypoints, PWA/WebXR capabilities, `provadia-dev` CLI binary, and File 298 `/computer/` 35-tool Linux bridge.',
    step4: 'Confirm `5/5` Native Device Doors synchronized with zero broken asset links.',
    step5: 'Record 5-Door synchronization receipt into `model_lessons_learned.db`.',
  },

  // === 13 `@` TOOL & DOMAIN CONNECTORS ===
  {
    slug: 'robotics',
    trigger: '@Robotics',
    kind: 'AT_CONNECTOR',
    description: 'Robotics skills for any robot (#334 SUITE-OMNI-ROBOTICS-100): 3D perception, collision-free RRT* motion planning, IBVS/PBVS visual servoing, bring-up, 16x SplitMix64 Sim2Real, MuJoCo simulation, SimReady SPD physics auditing, and Live 60fps MuJoCo 3D Web Sidecar.',
    timeoutMs: 25000,
    verbatimMarkdown: VERBATIM_ROBOTICS_MD,
  },
  {
    slug: 'enterprise-apex',
    trigger: '@EnterpriseApex',
    kind: 'AT_CONNECTOR',
    description: 'Top-100 ($100M-$1B/Yr ARR) Enterprise Digital-Thread & Sub-4ms 1M-Row OLAP Mega-Suite connector (#335 SUITE-CENTAUR-BILLION-100): Lakehouse OLAP, Canary CI/CD, Observability/FinOps, Multi-Entity BigInt ERP, Supply-Chain Max-Flow & Defensive SOC2.',
    timeoutMs: 25000,
    verbatimMarkdown: VERBATIM_ENTERPRISE_APEX_MD,
  },
  {
    slug: 'swarm',
    trigger: '@Swarm',
    kind: 'AT_CONNECTOR',
    description: 'Multi-worker task queue uniting RuFlo v47.1.0 clean-room firewall, Quorum CRDT, Paperclip SQLite WAL coordinator, and 238 Embodied W15 AI Agents.',
    timeoutMs: 25000,
    allowedTools: ['paperclip.create_ticket', 'ruflo_delta.quorum_merge', 'ruflo_delta.retrieve_hints'],
    step1: 'Validate swarm task brief through `A_MEMPOISON_PLANFLIP_FIREWALL` (`Meta-Gate >= 95`) and select specialist W15 agent squad.',
    step2: 'Emit `/plan` parallel shard graph with SQLite WAL file-lock isolation.',
    step3: 'Dispatch shards across RuFlo + Paperclip worker queue and merge results via deterministic CRDT quorum.',
    step4: 'Verify `100%` shard completion and zero lock contention.',
    step5: 'Commit swarm quorum receipt to `model_lessons_learned.db`.',
  },
  {
    slug: 'forge3d',
    trigger: '@Forge3D',
    kind: 'AT_CONNECTOR',
    description: 'Clean-room #333 EVOLUTION PBR .glb + Lane 18 Hyper-3D/4D + OPT-925 93% Draco/Meshopt 3D scene, architecture & prop generator ($0.00/mo).',
    timeoutMs: 25000,
    allowedTools: ['organism.execute_software', 'hotbus.execute'],
    step1: 'Parse 3D asset/architecture dimensions, PBR material channels (obsidian/24k-gold/marble/sapphire), and manifold watertightness requirements.',
    step2: 'Generate `/plan` 5-stage `#333 EVOLUTION` + `OPT-925` Draco budget checklist.',
    step3: 'Execute Lane 18 (`#266-#269`) parametric quad-mesh/CSG + OpenUSD/glTF 2.0 serializer and `OPT-925` LOD optimizer.',
    step4: 'Verify watertight manifold (`V - E + F = 2(1 - g)`) and VRAM budget compliance.',
    step5: 'Persist `.glb`/`.usda` provenance hash in `model_lessons_learned.db`.',
  },
  {
    slug: 'prior-art-ip',
    trigger: '@PriorArtIP',
    kind: 'AT_CONNECTOR',
    description: 'Lane 27 Legal/IP + local SearXNG SimHash prior-art, MIT/Apache-2.0 permissive license & clean-room originality verifier (0 copyrighted IP).',
    timeoutMs: 20000,
    allowedTools: ['organism.execute_software', 'scrapegraph.extract_structured'],
    step1: 'Extract technical claims, dependency licenses, and creative world/brand terms from candidate specification.',
    step2: 'Build `/plan` clean-room IP & permissive-license audit checklist.',
    step3: 'Execute Lane 27 (`#316-#320`) citation graph + SimHash clean-room originality check and `MIT / Apache-2.0 / BSD-3-Clause` license gate (blocking AGPL/proprietary copies).',
    step4: 'Assert `0` third-party trademark/copyright collisions and `100%` permissive dependency graph.',
    step5: 'Record signed IP clearance receipt into `model_lessons_learned.db`.',
  },
  {
    slug: 'software-foundry',
    trigger: '@SoftwareFoundry',
    kind: 'AT_CONNECTOR',
    description: 'Engines #322 & #333 9-Stage AST Software-Inside-Software Foundry generating, unit-testing, and hot-plugging deterministic Node 22 ESM suites.',
    timeoutMs: 30000,
    allowedTools: ['factory.generateSoftwareSandbox', 'factory.testAndRepair', 'hotbus.execute'],
    step1: 'Validate software specification, domain equations, `BigInt` pricing tier, and `STRICT_MODULE_BOUNDARY` isolation.',
    step2: 'Emit `/plan` 9-stage `#322` AST synthesis + `#333 EVOLUTION` 240-frame showroom checklist.',
    step3: 'Run `factory.generateSoftwareSandbox` + `EVO-BUILDER-333` on the Always-Hot Bus to synthesize ESM code and run automated Node 22 unit tests.',
    step4: 'Verify `100%` unit-test pass, `0` `Math.random()`, and `0` console errors.',
    step5: 'Log new software foundry receipt to `model_lessons_learned.db` and 10,016-bit HDC.',
  },
  {
    slug: 'hotbus495',
    trigger: '@HotBus495',
    aliases: ['@HotBus489'],
    kind: 'AT_CONNECTOR',
    description: 'Direct sub-millisecond JSON-RPC execution across all 495 Always-Hot Softwares ($19 HY-01 up to $299,999 #334+#335 Combined Global Holding Crown, 0ms cold load).',
    timeoutMs: 15000,
    allowedTools: ['hotbus.execute', 'hotbus.skus'],
    step1: 'Resolve target SKU ID (`HY-01` .. `SW-334` .. `SW-335` .. `BUNDLE-CROWN-334-335`) across all `495` RAM-resident softwares.',
    step2: 'Build `/plan` input payload & deterministic invariant check.',
    step3: 'Invoke `AllSoftwaresAlwaysHotBus.executeHotSku(skuId, input)` in `< 5 ms` with `0 ms` cold load and increment live horological gear heartbeat.',
    step4: 'Verify `ok === true`, `coldLoadMs === 0`, and cryptographic SHA-256 execution receipt.',
    step5: 'Record Hot-Bus execution receipt in `model_lessons_learned.db`.',
  },
  {
    slug: 'sheets-olap',
    trigger: '@SheetsOLAP',
    kind: 'AT_CONNECTOR',
    description: 'Sub-4ms Vectorized Columnar OLAP, DuckDB-class SQL pivot, CSV/XLSX & fixed-point BigInt financial spreadsheet engine (wired to #335 CENT-BIL-001..010).',
    timeoutMs: 15000,
    allowedTools: ['lane31.scan_1m_vectorized_olap', 'lane31.close_multi_entity_bigint_gl'],
    step1: 'Inspect tabular schema, row cardinality, and numeric precision rules (`BigInt` cents for currency; `Float64Array` 4x-unrolled vector scan for analytics).',
    step2: 'Build `/plan` vectorized scan, group-by aggregation, and balance reconciliation checklist.',
    step3: 'Execute `lane31.scan_1m_vectorized_olap` (`1,000,000` rows in `< 4 ms`) and `lane31.close_multi_entity_bigint_gl` (`0`-cent variance).',
    step4: 'Verify sub-4ms scan latency and exact double-entry accounting conservation.',
    step5: 'Store tabular OLAP digest in `model_lessons_learned.db`.',
  },
  {
    slug: 'deck-studio',
    trigger: '@DeckStudio',
    kind: 'AT_CONNECTOR',
    description: 'Obsidian & 24k-Gold executive presentation, 240-Frame #050505 visual storyboard & cryptographic board report generator.',
    timeoutMs: 20000,
    allowedTools: ['hotbus.execute', 'bdo.compress_output'],
    step1: 'Parse presentation audience, KPI metrics, and visual Master Plate references (`Plates 1–13`).',
    step2: 'Emit `/plan` slide-deck narrative arc (Problem, Sovereign Architecture, Live Metrics, TCO Consolidation, Cryptographic Proof).',
    step3: 'Compile structured executive slides with exact verified telemetry, BigInt TCO savings, and `#050505` / 24k-gold design tokens.',
    step4: 'Verify `0` unverified claims, `Citizen Passport` anonymity (`0` personal names), and `"A PROVADIA Production."` sole credit.',
    step5: 'Persist deck manifest hash in `model_lessons_learned.db`.',
  },
  {
    slug: 'mail-vault',
    trigger: '@MailVault',
    kind: 'AT_CONNECTOR',
    description: 'Zero-PII transactional notification queue & Founder-gated draft composer (strict REHEARSAL/approval lock, zero unsolicited outbound send).',
    timeoutMs: 15000,
    allowedTools: ['governor.auditSafety'],
    step1: 'Scan draft subject/body through zero-PII & secret redaction filter and enforce `autoSendExternal: false` Founder approval gate.',
    step2: 'Build `/plan` transactional template & compliance checklist.',
    step3: 'Queue structured draft inside local MailVault buffer with SHA-256 content seal awaiting explicit Captain sign-off.',
    step4: 'Verify `0` leaked credentials/tokens and `status === "QUEUED_AWAITING_CAPTAIN_APPROVAL"`.',
    step5: 'Log draft digest to `model_lessons_learned.db`.',
  },
  {
    slug: 'edge-infra',
    trigger: '@EdgeInfra',
    kind: 'AT_CONNECTOR',
    description: 'Zero-downtime Nginx TLS, systemd unit health, DNS/CORS & Hostinger KVM 8 memory/disk headroom inspector ($0.00/mo sovereign edge shield).',
    timeoutMs: 15000,
    allowedTools: ['bindwidth.size_profile', 'cubesandbox.probe_host'],
    step1: 'Inspect target Hostinger KVM 8 edge components (`nginx`, `provadia-*` systemd services, RAM RSS vs 31 GiB ceiling, NVMe free GiB).',
    step2: 'Emit `/plan` read-only infrastructure health & TLS/CORS verification checklist.',
    step3: 'Run `Bindwidth` RAM/disk headroom check, `CubeSandbox` host probe, and `HTTP 200` / `401` / `403` gateway health assertions.',
    step4: 'Confirm zero downtime on live production units and `totalRss <= 23.5 GiB`.',
    step5: 'Save edge infrastructure health receipt to `model_lessons_learned.db`.',
  },
  {
    slug: 'payment-law',
    trigger: '@PaymentLaw',
    kind: 'AT_CONNECTOR',
    description: 'Section 22 Constitutional Two-Regime validator (Regime A 4-Rail Standalone Softwares vs. Regime B strict 2-Rail PROVADIA Coin & Public 22 Chain 777111 Smart Contracts, HTTP 403 fiat block).',
    timeoutMs: 15000,
    allowedTools: ['organism.quote_mega_checkout'],
    step1: 'Classify SKU into `Regime A` (Standalone Software) or `Regime B` (Villa, Skyscraper, Parcel, Planet, Balcony Ad, 1/1 NFT, Resale Deed).',
    step2: 'Build `/plan` Two-Regime rail eligibility, `BigInt` discount (`-10%` Coin/777111; `-20%` `WA03`), and `WA26` No-Loss floor check.',
    step3: 'Run `evaluateSovereignEconomySettlement` and assert `HTTP 403 ERR_FIAT_FORBIDDEN_NON_SOFTWARE_LAW` on any non-software Stripe/PayPal attempt, `customBridgeFrozen: true`, and `autoSign: false`.',
    step4: 'Verify exact integer-cent / 6-dec Solana / 18-dec Wei settlement math (`0` float drift) and `#M1/#M2` `NOT FOR SALE` lock.',
    step5: 'Record Section 22 compliance proof in `model_lessons_learned.db`.',
  },
  {
    slug: 'liquid-healer',
    trigger: '@LiquidHealer',
    kind: 'AT_CONNECTOR',
    description: 'Sub-second (< 1.5s) SHA-256 Merkle, DOM anchor & route self-repair watchdog (`provadia-liquid-healer.service`) + 45s hung-worker reaper.',
    timeoutMs: 15000,
    allowedTools: ['healer.sweep'],
    step1: 'Load canonical SHA-256 Merkle manifest across `/var/www/provadiacoin/` doors (`/`, `/dashboard/`, `/captain/`, `/softwares/`, `/worlds/`) and `BLUEPRINT_LOCK.json`.',
    step2: 'Emit `/plan` sub-second drift scan & stalled-process (`> 45s`) reaper checklist.',
    step3: 'Execute `runLiquidHealSweep()` atomic SHA-256 comparison and snap back any drifted file in `< 1.5 seconds`.',
    step4: 'Assert `sweepElapsedMs < 1500` and `100%` Merkle hash match.',
    step5: 'Persist healer Merkle root and sweep latency into `model_lessons_learned.db`.',
  },
];

export function buildAll29SkillsOnDisk() {
  fs.mkdirSync(SKILLS_DIR, { recursive: true });
  fs.mkdirSync(MIRROR_DIR, { recursive: true });

  const manifestEntries = [];
  for (const spec of ALL_29_SKILL_SPECS) {
    const md = spec.verbatimMarkdown
      ? spec.verbatimMarkdown
      : renderStandardPlaybook(spec);

    const dir1 = path.join(SKILLS_DIR, spec.slug);
    const dir2 = path.join(MIRROR_DIR, spec.slug);
    fs.mkdirSync(dir1, { recursive: true });
    fs.mkdirSync(dir2, { recursive: true });

    const fp1 = path.join(dir1, 'SKILL.md');
    const fp2 = path.join(dir2, 'SKILL.md');
    fs.writeFileSync(fp1, md, 'utf8');
    fs.writeFileSync(fp2, md, 'utf8');

    const sha256 = crypto.createHash('sha256').update(md).digest('hex');
    // Validate YAML frontmatter & 5 steps
    const hasFrontmatter = /^---\n[\s\S]+?\n---\n/.test(md);
    const hasName = /\nname:\s*\S+|^---\nname:\s*\S+/.test(md);
    const hasTrigger = /\ntrigger:\s*"/.test(md);
    const hasDesc = /\ndescription:\s*"/.test(md);
    const hasTimeout = /\ntimeout_ms:\s*\d+/.test(md);
    const hasAll5Steps = ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'].every((s) => md.includes(s));

    if (!(hasFrontmatter && hasName && hasTrigger && hasDesc && hasTimeout && hasAll5Steps)) {
      throw new Error(`SKILL_SCHEMA_VALIDATION_FAILED: ${spec.slug}`);
    }

    manifestEntries.push({
      slug: spec.slug,
      trigger: spec.trigger,
      aliases: spec.aliases || [],
      kind: spec.kind,
      description: spec.description,
      timeoutMs: spec.timeoutMs,
      skillMdPath: `v72_organism/skills/${spec.slug}/SKILL.md`,
      mirrorPath: `v72_organism/model_skills/${spec.slug}/SKILL.md`,
      bytes: Buffer.byteLength(md, 'utf8'),
      sha256,
      schemaValid: true,
    });
  }

  const manifest = {
    schema: 'PROVADIA_V72_29_SKILLS_AND_CONNECTORS_MANIFEST',
    version: '72.0.0-SECTIONS-25-TO-27',
    generatedAtUtc: new Date().toISOString(),
    credit: 'A PROVADIA Production.',
    counts: {
      totalPlaybooks: manifestEntries.length,
      slashCommands: manifestEntries.filter((x) => x.kind === 'SLASH_COMMAND').length,
      atConnectors: manifestEntries.filter((x) => x.kind === 'AT_CONNECTOR').length,
      allSchemasValid: manifestEntries.every((x) => x.schemaValid),
    },
    skills: manifestEntries,
  };

  fs.writeFileSync(path.join(SKILLS_DIR, 'SKILLS_MANIFEST.json'), JSON.stringify(manifest, null, 2));
  fs.writeFileSync(path.join(MIRROR_DIR, 'SKILLS_MANIFEST.json'), JSON.stringify(manifest, null, 2));
  return manifest;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const m = buildAll29SkillsOnDisk();
  console.log(JSON.stringify(m.counts, null, 2));
}
