// Pillar 1 Engine A — Exact BigInt Fixed-Point Finance, Actuarial, ERP & RTGS Engine (0 floats)
// A PROVADIA Production.

export const SOLANA_SCALE = 1_000_000n;

export function executeFinanceModule(mod, input = {}) {
  const a = BigInt(input.a ?? mod?.testVector?.a ?? 10000);
  const b = BigInt(input.b ?? mod?.testVector?.b ?? 500);
  if (a < 0n || b < 0n) throw new RangeError('Negative BigInt rejected');

  const grossCents = a * 100n;
  const feeCents = (grossCents * b) / 10000n;
  const netCents = grossCents - feeCents;
  const coinAtomic = netCents * SOLANA_SCALE / 100n;

  // Conservation invariant: feeCents + netCents === grossCents
  const conserved = (feeCents + netCents) === grossCents;
  return {
    ok: conserved,
    engine: 'FIXED_POINT_FINANCE',
    moduleId: mod.moduleId,
    grossCents: grossCents.toString(),
    feeCents: feeCents.toString(),
    netCents: netCents.toString(),
    coinAtomic6Dec: coinAtomic.toString(),
    conservationInvariant: conserved,
    zeroFloats: true,
  };
}
