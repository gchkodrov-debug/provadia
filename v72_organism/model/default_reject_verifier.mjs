// Pillar 2 — Apache-2.0 Default-Reject Self-Verifier Loop
// Automatically runs deterministic tests, critiques failures, and triggers repair retries.
// Note: Strictly uses pure Apache-2.0/MIT patterns. ZERO proprietary/AGPL code.
// A PROVADIA Production.

export function runDefaultRejectVerifier({ candidate, checks, repairFn = null, maxRetries = 2 }) {
  let current = candidate;
  const history = [];

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const failures = [];
    for (const chk of checks) {
      try {
        const ok = Boolean(chk.fn(current));
        if (!ok) failures.push({ check: chk.name, reason: 'ASSERTION_FALSE' });
      } catch (e) {
        failures.push({ check: chk.name, reason: e.message });
      }
    }
    history.push({ attempt, passed: failures.length === 0, failures });
    if (failures.length === 0) {
      return { accepted: true, attempt, candidate: current, history, gate: 'DEFAULT_REJECT_PASS' };
    }
    if (typeof repairFn === 'function' && attempt < maxRetries) {
      current = repairFn(current, failures, attempt);
    } else {
      break;
    }
  }
  return { accepted: false, candidate: current, history, gate: 'DEFAULT_REJECT_BLOCKED' };
}
