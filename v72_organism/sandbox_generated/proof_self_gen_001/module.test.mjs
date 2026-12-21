import test from 'node:test';
import assert from 'node:assert/strict';
import { SPEC_META, solveGeneratedModule, quoteGeneratedCheckout } from './module.mjs';

test('Stage 4.1 — Nominal operating point & exact thermal power conservation (LHS === RHS)', () => {
  const res = solveGeneratedModule({ deltaTempK: 150, surfaceAreaM2: 5.0, thicknessM: 0.25, lossFraction: 0.15 });
  assert.equal(res.ok, true, 'Expected ok === true');
  assert.equal(res.invariantVerified, true, 'Expected invariantVerified === true');
  assert.ok(res.conservationResidualW <= 1e-6, `Residual too large: ${res.conservationResidualW}`);
  assert.ok(Math.abs(res.totalThermalPowerW - (res.usefulPowerW + res.dissipatedLossW)) <= 1e-5);
});

test('Stage 4.2 — Zero deltaTempK minimum boundary envelope', () => {
  const res = solveGeneratedModule({ deltaTempK: 0, surfaceAreaM2: 0.01, thicknessM: 1.0, lossFraction: 0 });
  assert.equal(res.ok, true);
  assert.equal(res.totalThermalPowerW, 0);
  assert.equal(res.usefulPowerW, 0);
  assert.equal(res.invariantVerified, true);
});

test('Stage 4.3 — High-scale clamping boundary stability', () => {
  const res = solveGeneratedModule({ deltaTempK: 99999, surfaceAreaM2: 50000, thicknessM: 0.0001, lossFraction: 0.5 });
  assert.equal(res.ok, true);
  assert.equal(res.invariantVerified, true);
  assert.equal(res.inputs.deltaTempK, 5000);
  assert.equal(res.inputs.thicknessM, 0.001);
});

test('Stage 4.4 — Bit-exact determinism across repeated calls', () => {
  const a = solveGeneratedModule({ deltaTempK: 240, surfaceAreaM2: 6.5, thicknessM: 0.4, lossFraction: 0.2 });
  const b = solveGeneratedModule({ deltaTempK: 240, surfaceAreaM2: 6.5, thicknessM: 0.4, lossFraction: 0.2 });
  assert.deepEqual(a, b);
});

test('Stage 4.5 — Constitutional REHEARSAL BigInt checkout & air-gap lock', () => {
  const qUsd = quoteGeneratedCheckout('STRIPE_PAYPAL_USD');
  const qCoin = quoteGeneratedCheckout('SOLANA_FILE_195_COIN');
  assert.equal(qUsd.checkoutGate, 'REHEARSAL');
  assert.equal(qUsd.signAllowed, false);
  assert.equal(qCoin.netUsdCents, SPEC_META.coinPriceUsdCents);
  assert.throws(() => quoteGeneratedCheckout('CROSS_CHAIN_BRIDGE'), /DUAL_REALM_AIRGAP_VIOLATION/);
});
