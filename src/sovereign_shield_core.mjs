// PROVADIA v79.0.0-LIVE — Canonical Re-export of Hardened Sovereign Shield Kernel
// File: /root/provadia-forge/src/sovereign_shield_core.mjs
// Preserves 100% of exports and SovereignShieldKernel methods from ./security/sovereign_shield_core_v79.mjs.
// A PROVADIA Production.

export * from './security/sovereign_shield_core_v79.mjs';
import { runSovereignShield11GateSelfTest } from './security/sovereign_shield_core_v79.mjs';

if (import.meta.url === `file://${process.argv[1]}` && process.argv.includes('--selftest')) {
  const res = runSovereignShield11GateSelfTest();
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 1);
}
