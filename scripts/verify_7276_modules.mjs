#!/usr/bin/env node
// Verify ALL 221 Softwares & Execute Deterministic Test Vectors Across ALL 7,276 Modules!
// A PROVADIA Production.

import fs from 'node:fs';
import { AiosMcpKernel } from '../v72_organism/kernel/aios_mcp_kernel.mjs';

const kernel = new AiosMcpKernel();
const swReg = kernel.softwaresReg;
const modReg = kernel.modulesReg;

let passed = 0;
let failed = 0;
const engineCounts = {};

for (const m of modReg.modules) {
  engineCounts[m.engine] = (engineCounts[m.engine] || 0) + 1;
  try {
    const r = kernel.executeModule(m.moduleId);
    if (r && r.ok) passed++;
    else failed++;
  } catch {
    failed++;
  }
}

const checks = {
  softwaresEq221: swReg.counts.totalSoftwares === 221,
  modulesEq7276: modReg.counts.totalModules === 7276,
  nonWeb3Eq3626: modReg.counts.nonWeb3 === 3626,
  pureWeb3Eq3650: modReg.counts.pureWeb3 === 3650,
  crownJewelRetailEq324490: swReg.crownJewelApexSubtotalsCents.combinedRetail === '32449000',
  crownJewelCoinEq292041: swReg.crownJewelApexSubtotalsCents.combinedCoin === '29204100',
  allModulesPassed: passed === 7276 && failed === 0,
};

const ok = Object.values(checks).every(Boolean);
console.log(JSON.stringify({
  gate: 'verify_7276_modules',
  status: ok ? 'PASS' : 'FAIL',
  totalSoftwares: swReg.counts.totalSoftwares,
  totalModules: modReg.counts.totalModules,
  passedModules: passed,
  failedModules: failed,
  engineCounts,
  checks,
}, null, 2));

if (!ok) process.exit(1);
