import assert from 'node:assert/strict';
import test from 'node:test';
import { UTILITY_META, solveSovereignUtilityAllocation } from './module.mjs';

test('penny-exact BigInt conservation across prime cent amounts', () => {
  for (const gross of [0n, 1n, 99999n, 12500003n, 9876543211n]) {
    const out = solveSovereignUtilityAllocation({ grossCents: gross, reserveBps: 5125n, operationsBps: 3333n });
    assert.equal(out.ok, true);
    assert.equal(out.invariantVerified, true);
    assert.equal(out.conservationResidualCents, '0');
    const sum = BigInt(out.reserveCents) + BigInt(out.operationsCents) + BigInt(out.researchCents);
    assert.equal(sum, gross);
  }
});

test('boundary refusal on invalid negative gross or >10000 bps split', () => {
  assert.throws(() => solveSovereignUtilityAllocation({ grossCents: -5n }), /INVALID_GROSS_CENTS/);
  assert.throws(() => solveSovereignUtilityAllocation({ reserveBps: 7000n, operationsBps: 4000n }), /INVALID_BPS_SPLIT/);
});

test('constitutional governance locks enforced', () => {
  assert.equal(UTILITY_META.checkoutGate, 'REHEARSAL');
  assert.equal(UTILITY_META.signAllowed, false);
  assert.equal(UTILITY_META.customBridgeFrozen, true);
  assert.equal(UTILITY_META.autoDeployToLive, false);
});
