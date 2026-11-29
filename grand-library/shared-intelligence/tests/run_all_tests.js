#!/usr/bin/env node
/*!
 * run_all_tests.js
 * Cross-platform master runner for PROVADIA Shared Living Intelligence (PCN-0141 + Guardian Hardening 1–7)
 * Executes all 50 checks across all 7 independent suites:
 *   - Suites 1–5: 43 foundational & Guardian 1–4 checks
 *   - Suite 6:    2 attached Guardian 5–6 checks (PCN0141_guardian_extra_regressions.cjs)
 *   - Suite 7:    5 PCN-0141 Final Security Repair checks (pcn0141_final_security_regressions.js)
 */
'use strict';

const { spawnSync } = require('node:child_process');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');

const suites = [
  { label: '1. PCN-0141 Normalization Shim Self-Test (5 checks)', args: [path.join(ROOT_DIR, 'provadia_shim.js')] },
  { label: '2. Canonical 8-Provider Adapter Self-Test (11 checks)', args: [path.join(ROOT_DIR, 'provadia_providers.js')] },
  { label: '3. Reusable Shared Gateway Self-Test (8 checks)', args: [path.join(ROOT_DIR, 'provadia_gateway.js')] },
  { label: '4. End-to-End PCN-0141 & Acceptance Suite (10 checks)', args: [path.join(__dirname, 'acceptance_tests.js')] },
  { label: '5. Guardian 1–4 Independent Regression Suite (9 checks)', args: [path.join(__dirname, 'guardian_regressions.js')] },
  {
    label: '6. Attached Guardian 5–6 Extra Regression Suite (2 checks)',
    args: [path.join(__dirname, 'PCN0141_guardian_extra_regressions.cjs'), path.join(ROOT_DIR, 'provadia_providers.js')]
  },
  {
    label: '7. PCN-0141 Final Security Repair Regression Suite — Custom OpenRouter Endpoint (5 checks)',
    args: [path.join(__dirname, 'pcn0141_final_security_regressions.js')]
  }
];

let failed = 0;
for (const suite of suites) {
  console.log(`\n=== ${suite.label} ===`);
  const res = spawnSync(process.execPath, suite.args, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    env: process.env
  });
  if (res.status !== 0) {
    failed++;
  }
}

console.log('\n============================================================');
if (failed === 0) {
  console.log(`MASTER VERDICT: ${suites.length}/${suites.length} SUITES PASS (50/50 CHECKS)`);
  process.exit(0);
} else {
  console.log(`MASTER VERDICT: ${failed}/${suites.length} SUITES FAILED`);
  process.exit(1);
}
