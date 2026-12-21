// PROVADIA v72.0.0 — Lane 3 Flagship Standalone Engines (#137, #140, #141, #142)
// #137 Aeternum Market DNA Pro | #140 Quote Studio & 3D Router | #141 Kooima Spatial Frustum | #142 GGUF Model Forge
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';

const BPS_BASE = 10000n;
const MICRO_BPS_SCALE = 1_000_000n;
const SOLANA_COIN_SCALE = 1_000_000n;
export const GGUF_MAGIC_LE = 0x46554747; // ASCII 'GGUF' [0x47, 0x47, 0x55, 0x46] in Little-Endian uint32

function roundDivHalfUp(numerator, denominator) {
  const num = BigInt(numerator);
  const den = BigInt(denominator);
  if (den === 0n) throw new RangeError('Division by zero in BigInt fixed-point engine');
  const sign = (num < 0n) !== (den < 0n) ? -1n : 1n;
  const absNum = num < 0n ? -num : num;
  const absDen = den < 0n ? -den : den;
  return sign * ((absNum + absDen / 2n) / absDen);
}

function bigIntSqrt(value) {
  const n = BigInt(value);
  if (n < 0n) throw new RangeError('Negative BigInt in bigIntSqrt');
  if (n < 2n) return n;
  let x0 = n;
  let x1 = (x0 + 1n) >> 1n;
  while (x1 < x0) {
    x0 = x1;
    x1 = (x1 + n / x1) >> 1n;
  }
  return x0;
}

/**
 * ============================================================================
 * SOFTWARE #137 — Aeternum Blue-Hologram Market DNA Pro Workstation (W-AET-01)
 * Exact BigInt TWAP, VWAP, Max Drawdown (bps), Realized Volatility Integer Variance & Orderflow DNA
 * ============================================================================
 */
const DEFAULT_MARKET_BARS = Object.freeze([
  { timestampMs: 1700000000000n, durationMs: 60000n, priceCents: 10000n, volumeUnits: 1200n, buyVolumeUnits: 750n, sellVolumeUnits: 450n },
  { timestampMs: 1700000060000n, durationMs: 60000n, priceCents: 10800n, volumeUnits: 1800n, buyVolumeUnits: 1300n, sellVolumeUnits: 500n },
  { timestampMs: 1700000120000n, durationMs: 60000n, priceCents: 12000n, volumeUnits: 2500n, buyVolumeUnits: 1900n, sellVolumeUnits: 600n },
  { timestampMs: 1700000180000n, durationMs: 60000n, priceCents: 9600n, volumeUnits: 3100n, buyVolumeUnits: 800n, sellVolumeUnits: 2300n },
  { timestampMs: 1700000240000n, durationMs: 60000n, priceCents: 9000n, volumeUnits: 2200n, buyVolumeUnits: 700n, sellVolumeUnits: 1500n },
  { timestampMs: 1700000300000n, durationMs: 60000n, priceCents: 11200n, volumeUnits: 1900n, buyVolumeUnits: 1400n, sellVolumeUnits: 500n },
]);

export function executeSoftware137AeternumDnaPro(payload = {}) {
  let bars = payload.bars;
  if (!Array.isArray(bars) && Array.isArray(payload.pricesCents)) {
    bars = payload.pricesCents.map((p, idx) => ({
      timestampMs: BigInt(idx) * 60000n,
      durationMs: 60000n,
      priceCents: BigInt(p),
      volumeUnits: BigInt(payload.volumes?.[idx] ?? 1000n),
      buyVolumeUnits: payload.buyVolumes?.[idx] !== undefined ? BigInt(payload.buyVolumes[idx]) : undefined,
      sellVolumeUnits: payload.sellVolumes?.[idx] !== undefined ? BigInt(payload.sellVolumes[idx]) : undefined,
    }));
  }
  if (!Array.isArray(bars) || bars.length === 0) {
    bars = DEFAULT_MARKET_BARS;
  }
  if (bars.length < 2) {
    throw new RangeError('Software #137 requires at least 2 market observations');
  }

  const normalized = bars.map((b, i) => {
    const price = BigInt(b.priceCents);
    const vol = BigInt(b.volumeUnits ?? 1000n);
    if (price <= 0n || vol < 0n) throw new RangeError(`Invalid price/volume at bar ${i}`);
    return {
      timestampMs: b.timestampMs !== undefined ? BigInt(b.timestampMs) : BigInt(i) * 60000n,
      durationMs: b.durationMs !== undefined ? BigInt(b.durationMs) : null,
      priceCents: price,
      volumeUnits: vol,
      buyVolumeUnits: b.buyVolumeUnits !== undefined ? BigInt(b.buyVolumeUnits) : null,
      sellVolumeUnits: b.sellVolumeUnits !== undefined ? BigInt(b.sellVolumeUnits) : null,
    };
  });

  const n = BigInt(normalized.length);
  let sumPrices = 0n;
  let totalPv = 0n;
  let totalVol = 0n;
  let twapDurationWeightedNum = 0n;
  let twapDurationDen = 0n;
  let twapTrapezoidNum = 0n;
  let twapTrapezoidDen = 0n;

  let runningPeak = normalized[0].priceCents;
  let maxDrawdownBps = 0n;
  let maxDrawdownPeakCents = runningPeak;
  let maxDrawdownTroughCents = runningPeak;

  let totalBuyVol = 0n;
  let totalSellVol = 0n;

  for (let i = 0; i < normalized.length; i += 1) {
    const cur = normalized[i];
    sumPrices += cur.priceCents;
    totalPv += cur.priceCents * cur.volumeUnits;
    totalVol += cur.volumeUnits;

    if (cur.durationMs !== null && cur.durationMs > 0n) {
      twapDurationWeightedNum += cur.priceCents * cur.durationMs;
      twapDurationDen += cur.durationMs;
    }

    if (i > 0) {
      const prev = normalized[i - 1];
      const dt = cur.timestampMs - prev.timestampMs;
      if (dt > 0n) {
        twapTrapezoidNum += (prev.priceCents + cur.priceCents) * dt;
        twapTrapezoidDen += 2n * dt;
      }
    }

    if (cur.priceCents > runningPeak) {
      runningPeak = cur.priceCents;
    } else {
      const ddBps = ((runningPeak - cur.priceCents) * BPS_BASE) / runningPeak;
      if (ddBps > maxDrawdownBps) {
        maxDrawdownBps = ddBps;
        maxDrawdownPeakCents = runningPeak;
        maxDrawdownTroughCents = cur.priceCents;
      }
    }

    if (cur.buyVolumeUnits !== null && cur.sellVolumeUnits !== null) {
      totalBuyVol += cur.buyVolumeUnits;
      totalSellVol += cur.sellVolumeUnits;
    } else if (i === 0) {
      const half = cur.volumeUnits / 2n;
      totalBuyVol += cur.volumeUnits - half;
      totalSellVol += half;
    } else {
      const prevP = normalized[i - 1].priceCents;
      if (cur.priceCents > prevP) {
        totalBuyVol += cur.volumeUnits;
      } else if (cur.priceCents < prevP) {
        totalSellVol += cur.volumeUnits;
      } else {
        const half = cur.volumeUnits / 2n;
        totalBuyVol += cur.volumeUnits - half;
        totalSellVol += half;
      }
    }
  }

  if (totalVol <= 0n) throw new RangeError('Total volume must be > 0 for VWAP');

  const arithmeticMeanCents = roundDivHalfUp(sumPrices, n);
  const twapCents = twapDurationDen > 0n
    ? roundDivHalfUp(twapDurationWeightedNum, twapDurationDen)
    : twapTrapezoidDen > 0n
      ? roundDivHalfUp(twapTrapezoidNum, twapTrapezoidDen)
      : arithmeticMeanCents;
  const twapTrapezoidalCents = twapTrapezoidDen > 0n
    ? roundDivHalfUp(twapTrapezoidNum, twapTrapezoidDen)
    : arithmeticMeanCents;
  const vwapCents = roundDivHalfUp(totalPv, totalVol);

  // Scaled integer return variance (returns scaled by 1_000_000n => 100 units = 1 bps)
  const returnsMicroBps = [];
  for (let i = 1; i < normalized.length; i += 1) {
    const p0 = normalized[i - 1].priceCents;
    const p1 = normalized[i].priceCents;
    returnsMicroBps.push(roundDivHalfUp((p1 - p0) * MICRO_BPS_SCALE, p0));
  }

  const m = BigInt(returnsMicroBps.length);
  const sumRet = returnsMicroBps.reduce((a, b) => a + b, 0n);
  const meanReturnMicroBps = roundDivHalfUp(sumRet, m);

  let sumSqDiffRet = 0n;
  for (const r of returnsMicroBps) {
    const d = r - meanReturnMicroBps;
    sumSqDiffRet += d * d;
  }
  const realizedVarianceScaled = roundDivHalfUp(sumSqDiffRet, m);
  const realizedVolatilityMicroBps = bigIntSqrt(realizedVarianceScaled);
  const realizedVolatilityBps = roundDivHalfUp(realizedVolatilityMicroBps, 100n);

  let sumSqPriceDiff = 0n;
  for (const cur of normalized) {
    const dp = cur.priceCents - arithmeticMeanCents;
    sumSqPriceDiff += dp * dp;
  }
  const priceVarianceCentsSq = roundDivHalfUp(sumSqPriceDiff, n);

  const flowDenom = totalBuyVol + totalSellVol;
  const orderflowImbalanceBps = flowDenom > 0n
    ? roundDivHalfUp((totalBuyVol - totalSellVol) * BPS_BASE, flowDenom)
    : 0n;

  // Encode Quaternary Market DNA Strand (A=Accumulation, C=Markup, G=Consolidation, T=Distribution)
  const avgVol = totalVol / n;
  const bases = [];
  let gcCount = 0n;
  for (let i = 0; i < normalized.length; i += 1) {
    const cur = normalized[i];
    const prevPrice = i > 0 ? normalized[i - 1].priceCents : cur.priceCents;
    const up = cur.priceCents >= prevPrice;
    const highVol = cur.volumeUnits >= avgVol;
    let base;
    if (up && highVol) base = 'A';
    else if (up && !highVol) {
      base = 'C';
      gcCount += 1n;
    } else if (!up && !highVol) {
      base = 'G';
      gcCount += 1n;
    } else {
      base = 'T';
    }
    bases.push(base);
  }
  const dnaStrand = bases.join('');
  const dnaStrandSha256 = crypto.createHash('sha256').update(dnaStrand).digest('hex');

  return {
    status: 'OK',
    softwareId: 137,
    code: 'CORE-137',
    worldId: 'W-AET-01',
    title: 'Aeternum Blue-Hologram Market DNA Pro Workstation (W-AET-01)',
    regime: 'REGIME_A_4RAIL',
    coinDiscountBps: '2000',
    credit: 'A PROVADIA Production.',
    result: {
      sampleCount: normalized.length,
      twapCents: twapCents.toString(),
      twapTrapezoidalCents: twapTrapezoidalCents.toString(),
      vwapCents: vwapCents.toString(),
      arithmeticMeanCents: arithmeticMeanCents.toString(),
      totalVolumeUnits: totalVol.toString(),
      maxDrawdownBps: maxDrawdownBps.toString(),
      maxDrawdownPeakCents: maxDrawdownPeakCents.toString(),
      maxDrawdownTroughCents: maxDrawdownTroughCents.toString(),
      realizedVarianceScaled: realizedVarianceScaled.toString(),
      realizedVolatilityMicroBps: realizedVolatilityMicroBps.toString(),
      realizedVolatilityBps: realizedVolatilityBps.toString(),
      priceVarianceCentsSq: priceVarianceCentsSq.toString(),
      totalBuyVolumeUnits: totalBuyVol.toString(),
      totalSellVolumeUnits: totalSellVol.toString(),
      orderflowImbalanceBps: orderflowImbalanceBps.toString(),
      dnaStrand,
      dnaStabilityGcBps: roundDivHalfUp(gcCount * BPS_BASE, n).toString(),
      dnaStrandSha256,
      zeroFloats: true,
    },
  };
}

/**
 * ============================================================================
 * SOFTWARE #140 — Quote Studio & Three-Dimensions Router (v70.0.0)
 * Multi-SKU Two-Regime Invoice Engine + Constitutional Rehearsal Locks
 * ============================================================================
 */
export const QUOTE_STUDIO_LOCKS = Object.freeze({
  FOUNDER_LIVE_CHECKOUT_GATE: 'REHEARSAL',
  signAllowed: false,
  customBridgeFrozen: true,
  metamaskPendingLock: true,
  airGapped: true,
  solanaDecimals: 6,
  chainId: 777111,
});

function resolveDimensionRoute(assetType, softwareId) {
  if (assetType === 'REAL_ESTATE' || assetType === 'AD_SLOT') {
    return { dimension: 'DIM_1_LIVING_EARTH', door: 'DOOR_1_CADASTRAL_METROPOLIS' };
  }
  if (assetType === 'PLANET' || assetType === 'NFT') {
    return { dimension: 'DIM_2_CONNECTED_MULTIVERSE', door: 'DOOR_2_GALACTIC_CITADEL' };
  }
  const sid = Number(softwareId || 0);
  if (sid >= 61 && sid <= 96) {
    return { dimension: 'DIM_1_LIVING_EARTH', door: 'DOOR_3_WORLD_FLAGSHIP_PAVILION' };
  }
  if (sid >= 97 && sid <= 142) {
    return { dimension: 'DIM_2_CONNECTED_MULTIVERSE', door: 'DOOR_4_CHRONO_AETERNUM_NEXUS' };
  }
  return { dimension: 'DIM_3_SOVEREIGN_SOFTWARE_VAULT', door: 'DOOR_5_OMNI_SUITE_SANCTUARY' };
}

export function executeSoftware140QuoteStudio(payload = {}) {
  const rail = String(payload.rail ?? 'PROVADIA_COIN');
  const usdCentsPerCoin = BigInt(payload.usdCentsPerCoin ?? 100n);
  if (usdCentsPerCoin <= 0n) throw new RangeError('usdCentsPerCoin must be > 0');

  const rawItems = payload.items ?? [
    { skuId: 'CORE-001', softwareId: 1, retailUsdCents: 29900n, quantity: 1 },
    { skuId: 'CORE-137', softwareId: 137, retailUsdCents: 69900n, quantity: 1 },
    { skuId: 'SUITE-TA-143', softwareId: 143, retailUsdCents: 199900n, quantity: 1 },
  ];
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new RangeError('Quote Studio requires at least 1 SKU item');
  }

  let grossRetailCents = 0n;
  let totalDiscountCents = 0n;
  let netPayableCents = 0n;
  const lineItems = [];
  const dimensionSummary = {
    DIM_1_LIVING_EARTH: 0,
    DIM_2_CONNECTED_MULTIVERSE: 0,
    DIM_3_SOVEREIGN_SOFTWARE_VAULT: 0,
  };

  for (let i = 0; i < rawItems.length; i += 1) {
    const item = rawItems[i];
    const sid = item.softwareId !== undefined ? Number(item.softwareId) : null;
    let assetType = item.assetType;
    if (!assetType) {
      if (sid !== null && sid >= 1 && sid <= 142) assetType = 'SOFTWARE_CORE';
      else if (sid !== null && sid >= 143 && sid <= 221) assetType = 'SOFTWARE_SUITE';
      else assetType = 'SOFTWARE_CORE';
    }

    const isRegimeA = assetType === 'SOFTWARE_CORE' || assetType === 'SOFTWARE_SUITE';
    const regime = isRegimeA ? 'REGIME_A_4RAIL' : 'REGIME_B_2RAIL';
    const allowedRails = isRegimeA
      ? ['CARD', 'BANK', 'PROVADIA_COIN', 'CHAIN_777111']
      : ['PROVADIA_COIN', 'CHAIN_777111'];

    if (!allowedRails.includes(rail)) {
      throw new Error(
        `RAIL_REJECTED_REGIME_B_FIAT_FORBIDDEN: rail ${rail} is prohibited under ${regime} for assetType ${assetType}`
      );
    }

    const unitRetail = BigInt(item.retailUsdCents);
    const qty = BigInt(item.quantity ?? 1);
    if (unitRetail <= 0n || qty <= 0n) {
      throw new RangeError(`Positive retailUsdCents and quantity required on line ${i}`);
    }

    const lineGross = unitRetail * qty;
    let discountBps = 0n;
    if (rail === 'PROVADIA_COIN') {
      if (assetType === 'SOFTWARE_CORE') discountBps = 2000n; // -20% Core #1-#142
      else if (assetType === 'SOFTWARE_SUITE') discountBps = 1000n; // -10% Suites #143-#221
    }

    const lineDiscount = (lineGross * discountBps) / BPS_BASE;
    const lineNet = lineGross - lineDiscount;
    const lineCoinAtomic = (lineNet * SOLANA_COIN_SCALE) / usdCentsPerCoin;

    grossRetailCents += lineGross;
    totalDiscountCents += lineDiscount;
    netPayableCents += lineNet;

    const route = resolveDimensionRoute(assetType, sid);
    dimensionSummary[route.dimension] += 1;

    lineItems.push({
      lineNumber: i + 1,
      skuId: item.skuId ?? (sid ? `SKU-${sid}` : `SKU-LINE-${i + 1}`),
      softwareId: sid,
      assetType,
      regime,
      quantity: Number(qty),
      unitRetailUsdCents: unitRetail.toString(),
      lineGrossUsdCents: lineGross.toString(),
      discountBps: discountBps.toString(),
      lineDiscountUsdCents: lineDiscount.toString(),
      lineNetUsdCents: lineNet.toString(),
      lineCoinAtomic6Dec: lineCoinAtomic.toString(),
      dimension: route.dimension,
      showroomDoor: route.door,
    });
  }

  const totalCoinAtomic6Dec = (netPayableCents * SOLANA_COIN_SCALE) / usdCentsPerCoin;
  const quoteCanonical = JSON.stringify({
    rail,
    grossRetailCents: grossRetailCents.toString(),
    netPayableCents: netPayableCents.toString(),
    lines: lineItems.map((l) => [l.skuId, l.lineNetUsdCents, l.regime]),
    gate: QUOTE_STUDIO_LOCKS.FOUNDER_LIVE_CHECKOUT_GATE,
  });
  const rehearsalQuoteSha256 = crypto.createHash('sha256').update(quoteCanonical).digest('hex');

  return {
    status: 'OK',
    softwareId: 140,
    code: 'CORE-140',
    title: 'One Sovereign Infrastructure & Three Connected 3D Dimensions — Quote Studio (v70.0.0)',
    regime: 'REGIME_A_4RAIL',
    coinDiscountBps: '2000',
    credit: 'A PROVADIA Production.',
    result: {
      rail,
      FOUNDER_LIVE_CHECKOUT_GATE: QUOTE_STUDIO_LOCKS.FOUNDER_LIVE_CHECKOUT_GATE,
      signAllowed: QUOTE_STUDIO_LOCKS.signAllowed,
      customBridgeFrozen: QUOTE_STUDIO_LOCKS.customBridgeFrozen,
      metamaskPendingLock: QUOTE_STUDIO_LOCKS.metamaskPendingLock,
      airGapped: QUOTE_STUDIO_LOCKS.airGapped,
      lineCount: lineItems.length,
      grossRetailUsdCents: grossRetailCents.toString(),
      totalDiscountUsdCents: totalDiscountCents.toString(),
      netPayableUsdCents: netPayableCents.toString(),
      totalCoinAtomic6Dec: totalCoinAtomic6Dec.toString(),
      invoiceConserved: grossRetailCents - totalDiscountCents === netPayableCents,
      dimensionRoutingCounts: dimensionSummary,
      rehearsalQuoteSha256,
      lineItems,
    },
  };
}

/**
 * ============================================================================
 * SOFTWARE #141 — Holographic 3D Spatial Depth-Window Engine (v71.0.0)
 * Full 4x4 Column-Major Kooima Generalized Off-Axis Perspective Matrix,
 * 6-Plane Gribb-Hartmann Frustum Extraction & 3D Sphere / AABB Frustum Culling
 * ============================================================================
 */
function vec3Sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function vec3Dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function vec3Cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function vec3Normalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]);
  if (len < 1e-12) throw new RangeError('Zero-length basis vector in Kooima screen configuration');
  return [v[0] / len, v[1] / len, v[2] / len];
}

// Multiply two 4x4 column-major matrices: C = A * B
export function mat4MultiplyColMajor(A, B) {
  const C = new Array(16).fill(0);
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      let sum = 0;
      for (let k = 0; k < 4; k += 1) {
        sum += A[k * 4 + row] * B[col * 4 + k];
      }
      C[col * 4 + row] = sum;
    }
  }
  return C;
}

export function buildKooimaOffAxisMatrices({
  eyePosition = [0.12, -0.08, 0.70],
  screenBottomLeft,
  screenBottomRight,
  screenTopLeft,
  screenWidthM = 0.60,
  screenHeightM = 0.34,
  near = 0.1,
  far = 100.0,
} = {}) {
  const pe = eyePosition.map(Number);
  const pa = (screenBottomLeft ?? [-screenWidthM * 0.5, -screenHeightM * 0.5, 0]).map(Number);
  const pb = (screenBottomRight ?? [screenWidthM * 0.5, -screenHeightM * 0.5, 0]).map(Number);
  const pc = (screenTopLeft ?? [-screenWidthM * 0.5, screenHeightM * 0.5, 0]).map(Number);
  const n = Number(near);
  const f = Number(far);

  if (!(n > 0) || !(f > n)) throw new RangeError('Frustum requires 0 < near < far');

  // Step 1: Orthonormal screen basis (vr = right, vu = up, vn = screen normal toward viewer)
  const vr = vec3Normalize(vec3Sub(pb, pa));
  const vu = vec3Normalize(vec3Sub(pc, pa));
  const vn = vec3Normalize(vec3Cross(vr, vu));

  // Step 2: Screen-corner vectors relative to eye pe
  const va = vec3Sub(pa, pe);
  const vb = vec3Sub(pb, pe);
  const vc = vec3Sub(pc, pe);

  // Step 3: Perpendicular distance from eye to screen plane
  const d = -vec3Dot(va, vn);
  if (!(d > 1e-6)) {
    throw new RangeError('Eye position must lie strictly in front of the display plane (d > 0)');
  }

  // Step 4: Near-plane off-axis frustum extents
  const left = (vec3Dot(vr, va) * n) / d;
  const right = (vec3Dot(vr, vb) * n) / d;
  const bottom = (vec3Dot(vu, va) * n) / d;
  const top = (vec3Dot(vu, vc) * n) / d;

  // Step 5: 4x4 Column-Major Generalized Frustum Matrix P
  const rl = right - left;
  const tb = top - bottom;
  const fn = f - n;

  const projectionMatrixColMajor = [
    (2 * n) / rl, 0, 0, 0,
    0, (2 * n) / tb, 0, 0,
    (right + left) / rl, (top + bottom) / tb, -(f + n) / fn, -1,
    0, 0, -(2 * f * n) / fn, 0,
  ];

  // Step 6: Screen-orientation transpose M^T * eye-translation T(-pe) in column-major
  const mtColMajor = [
    vr[0], vu[0], vn[0], 0,
    vr[1], vu[1], vn[1], 0,
    vr[2], vu[2], vn[2], 0,
    0, 0, 0, 1,
  ];
  const translateEyeColMajor = [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    -pe[0], -pe[1], -pe[2], 1,
  ];

  const viewMatrixColMajor = mat4MultiplyColMajor(mtColMajor, translateEyeColMajor);
  const viewProjectionMatrixColMajor = mat4MultiplyColMajor(projectionMatrixColMajor, viewMatrixColMajor);

  return {
    frustumExtents: { left, right, bottom, top, near: n, far: f, eyeToScreenDistanceM: d },
    screenBasis: { vr, vu, vn },
    screenCorners: {
      bottomLeft: pa,
      bottomRight: pb,
      topLeft: pc,
      topRight: [pb[0] + (pc[0] - pa[0]), pb[1] + (pc[1] - pa[1]), pb[2] + (pc[2] - pa[2])],
    },
    eyePosition: pe,
    projectionMatrixColMajor,
    viewMatrixColMajor,
    viewProjectionMatrixColMajor,
  };
}

export function extractFrustumPlanesGribbHartmann(matrixColMajor) {
  const M = matrixColMajor;
  const row = (r) => [M[0 * 4 + r], M[1 * 4 + r], M[2 * 4 + r], M[3 * 4 + r]];
  const r0 = row(0);
  const r1 = row(1);
  const r2 = row(2);
  const r3 = row(3);

  const normalizePlane = (name, a, b, c, d) => {
    const len = Math.hypot(a, b, c);
    return {
      name,
      normal: [a / len, b / len, c / len],
      offset: d / len,
    };
  };

  return {
    left: normalizePlane('LEFT', r3[0] + r0[0], r3[1] + r0[1], r3[2] + r0[2], r3[3] + r0[3]),
    right: normalizePlane('RIGHT', r3[0] - r0[0], r3[1] - r0[1], r3[2] - r0[2], r3[3] - r0[3]),
    bottom: normalizePlane('BOTTOM', r3[0] + r1[0], r3[1] + r1[1], r3[2] + r1[2], r3[3] + r1[3]),
    top: normalizePlane('TOP', r3[0] - r1[0], r3[1] - r1[1], r3[2] - r1[2], r3[3] - r1[3]),
    near: normalizePlane('NEAR', r3[0] + r2[0], r3[1] + r2[1], r3[2] + r2[2], r3[3] + r2[3]),
    far: normalizePlane('FAR', r3[0] - r2[0], r3[1] - r2[1], r3[2] - r2[2], r3[3] - r2[3]),
  };
}

export function projectPointToNdc(matrixColMajor, point3D) {
  const M = matrixColMajor;
  const [x, y, z] = point3D;
  const cx = M[0] * x + M[4] * y + M[8] * z + M[12];
  const cy = M[1] * x + M[5] * y + M[9] * z + M[13];
  const cz = M[2] * x + M[6] * y + M[10] * z + M[14];
  const cw = M[3] * x + M[7] * y + M[11] * z + M[15];
  if (Math.abs(cw) < 1e-12) return { clip: [cx, cy, cz, cw], ndc: null };
  return {
    clip: [cx, cy, cz, cw],
    ndc: [cx / cw, cy / cw, cz / cw],
  };
}

export function cullSphereAgainstFrustum(planesObj, center, radius) {
  const planeList = Object.values(planesObj);
  const r = Number(radius);
  let minSignedDist = Infinity;
  let intersecting = false;

  for (const pl of planeList) {
    const dist = vec3Dot(pl.normal, center) + pl.offset;
    if (dist < minSignedDist) minSignedDist = dist;
    if (dist < -r) {
      return {
        classification: 'OUTSIDE',
        visible: false,
        culledByPlane: pl.name,
        minSignedDistance: Number(dist.toFixed(6)),
      };
    }
    if (dist < r) {
      intersecting = true;
    }
  }

  return {
    classification: intersecting ? 'INTERSECTING' : 'INSIDE',
    visible: true,
    culledByPlane: null,
    minSignedDistance: Number(minSignedDist.toFixed(6)),
  };
}

export function cullBoxAgainstFrustum(planesObj, boxMin, boxMax) {
  const planeList = Object.values(planesObj);
  let intersecting = false;
  let minPVertexDist = Infinity;

  for (const pl of planeList) {
    const [nx, ny, nz] = pl.normal;
    // Positive vertex (furthest along inward normal) & Negative vertex (furthest against inward normal)
    const pVertex = [
      nx >= 0 ? boxMax[0] : boxMin[0],
      ny >= 0 ? boxMax[1] : boxMin[1],
      nz >= 0 ? boxMax[2] : boxMin[2],
    ];
    const nVertex = [
      nx >= 0 ? boxMin[0] : boxMax[0],
      ny >= 0 ? boxMin[1] : boxMax[1],
      nz >= 0 ? boxMin[2] : boxMax[2],
    ];

    const pDist = vec3Dot(pl.normal, pVertex) + pl.offset;
    const nDist = vec3Dot(pl.normal, nVertex) + pl.offset;
    if (pDist < minPVertexDist) minPVertexDist = pDist;

    if (pDist < 0) {
      return {
        classification: 'OUTSIDE',
        visible: false,
        culledByPlane: pl.name,
        minPVertexDistance: Number(pDist.toFixed(6)),
      };
    }
    if (nDist < 0) {
      intersecting = true;
    }
  }

  return {
    classification: intersecting ? 'INTERSECTING' : 'INSIDE',
    visible: true,
    culledByPlane: null,
    minPVertexDistance: Number(minPVertexDist.toFixed(6)),
  };
}

export function executeSoftware141SpatialDepthWindow(payload = {}) {
  const kooima = buildKooimaOffAxisMatrices({
    eyePosition: payload.eyePosition ?? [0.12, -0.08, 0.70],
    screenBottomLeft: payload.screenBottomLeft,
    screenBottomRight: payload.screenBottomRight,
    screenTopLeft: payload.screenTopLeft,
    screenWidthM: payload.screenWidthM ?? 0.60,
    screenHeightM: payload.screenHeightM ?? 0.34,
    near: payload.near ?? 0.1,
    far: payload.far ?? 100.0,
  });

  const eyeSpacePlanes = extractFrustumPlanesGribbHartmann(kooima.projectionMatrixColMajor);
  const worldSpacePlanes = extractFrustumPlanesGribbHartmann(kooima.viewProjectionMatrixColMajor);
  const activePlanes = payload.cullSpace === 'eye' ? eyeSpacePlanes : worldSpacePlanes;

  // Verify Kooima screen-corner NDC invariant: physical screen corners map to (+/-1, +/-1)
  const blNdc = projectPointToNdc(kooima.viewProjectionMatrixColMajor, kooima.screenCorners.bottomLeft).ndc;
  const brNdc = projectPointToNdc(kooima.viewProjectionMatrixColMajor, kooima.screenCorners.bottomRight).ndc;
  const tlNdc = projectPointToNdc(kooima.viewProjectionMatrixColMajor, kooima.screenCorners.topLeft).ndc;
  const trNdc = projectPointToNdc(kooima.viewProjectionMatrixColMajor, kooima.screenCorners.topRight).ndc;
  const cornerNdcLocked =
    Math.abs(blNdc[0] + 1) < 1e-9 && Math.abs(blNdc[1] + 1) < 1e-9 &&
    Math.abs(brNdc[0] - 1) < 1e-9 && Math.abs(brNdc[1] + 1) < 1e-9 &&
    Math.abs(tlNdc[0] + 1) < 1e-9 && Math.abs(tlNdc[1] - 1) < 1e-9 &&
    Math.abs(trNdc[0] - 1) < 1e-9 && Math.abs(trNdc[1] - 1) < 1e-9;

  const testSpheres = payload.spheres ?? [
    { id: 'HOLOGRAM_CORE_INSIDE', center: [0.0, 0.0, 0.0], radius: 0.08 },
    { id: 'LEFT_EDGE_INTERSECTING', center: [-0.30, 0.0, 0.0], radius: 0.05 },
    { id: 'FAR_LEFT_CULLED', center: [-4.0, 0.0, -1.0], radius: 0.25 },
    { id: 'BEHIND_VIEWER_CULLED', center: [0.12, -0.08, 1.5], radius: 0.20 },
  ];

  const testBoxes = payload.boxes ?? [
    { id: 'STAGE_PODIUM_INSIDE', min: [-0.10, -0.08, -0.50], max: [0.10, 0.08, -0.10] },
    { id: 'FRAME_BORDER_INTERSECTING', min: [0.25, -0.05, -0.10], max: [0.40, 0.05, 0.05] },
    { id: 'BEYOND_FAR_PLANE_CULLED', min: [-1.0, -1.0, -150.0], max: [1.0, 1.0, -120.0] },
  ];

  const sphereResults = testSpheres.map((s) => ({
    id: s.id,
    ...cullSphereAgainstFrustum(activePlanes, s.center, s.radius),
  }));

  const boxResults = testBoxes.map((b) => ({
    id: b.id,
    ...cullBoxAgainstFrustum(activePlanes, b.min, b.max),
  }));

  return {
    status: 'OK',
    softwareId: 141,
    code: 'CORE-141',
    title: 'Holographic 3D Spatial Depth-Window Engine (v71.0.0)',
    regime: 'REGIME_A_4RAIL',
    coinDiscountBps: '2000',
    credit: 'A PROVADIA Production.',
    result: {
      frustumExtents: kooima.frustumExtents,
      projectionMatrixColMajor: kooima.projectionMatrixColMajor,
      viewMatrixColMajor: kooima.viewMatrixColMajor,
      viewProjectionMatrixColMajor: kooima.viewProjectionMatrixColMajor,
      eyeSpacePlanes,
      worldSpacePlanes,
      screenCornerNdcInvariantVerified: cornerNdcLocked,
      sphereCulling: sphereResults,
      boxCulling: boxResults,
    },
  };
}

/**
 * ============================================================================
 * SOFTWARE #142 — v72.0.0 PROVADIA Model Forge Studio Telemetry
 * GGUF Binary Header & KV Metadata Parser (0x46554747) + RAM / VRAM / NVMe Tiering Planner
 * ============================================================================
 */
const GGUF_VALUE_TYPES = Object.freeze({
  UINT8: 0,
  INT8: 1,
  UINT16: 2,
  INT16: 3,
  UINT32: 4,
  INT32: 5,
  FLOAT32: 6,
  BOOL: 7,
  STRING: 8,
  ARRAY: 9,
  UINT64: 10,
  INT64: 11,
  FLOAT64: 12,
});

export function buildValidGgufHeaderBuffer({
  version = 3,
  tensorCount = 291n,
  metadata = {
    'general.architecture': 'provadia_moe',
    'general.name': 'provadia-v72-sovereign-forge',
    'general.quantization_version': 2,
  },
} = {}) {
  const entries = Object.entries(metadata);
  const chunks = [];

  const header = Buffer.alloc(24);
  header.writeUInt32LE(GGUF_MAGIC_LE, 0);
  header.writeUInt32LE(Number(version), 4);
  header.writeBigUInt64LE(BigInt(tensorCount), 8);
  header.writeBigUInt64LE(BigInt(entries.length), 16);
  chunks.push(header);

  for (const [key, val] of entries) {
    const keyBuf = Buffer.from(key, 'utf8');
    const keyLen = Buffer.alloc(8);
    keyLen.writeBigUInt64LE(BigInt(keyBuf.length), 0);
    chunks.push(keyLen, keyBuf);

    if (typeof val === 'string') {
      const tBuf = Buffer.alloc(4);
      tBuf.writeUInt32LE(GGUF_VALUE_TYPES.STRING, 0);
      const sBuf = Buffer.from(val, 'utf8');
      const sLen = Buffer.alloc(8);
      sLen.writeBigUInt64LE(BigInt(sBuf.length), 0);
      chunks.push(tBuf, sLen, sBuf);
    } else if (typeof val === 'boolean') {
      const tBuf = Buffer.alloc(5);
      tBuf.writeUInt32LE(GGUF_VALUE_TYPES.BOOL, 0);
      tBuf.writeUInt8(val ? 1 : 0, 4);
      chunks.push(tBuf);
    } else if (typeof val === 'bigint') {
      const tBuf = Buffer.alloc(12);
      tBuf.writeUInt32LE(GGUF_VALUE_TYPES.UINT64, 0);
      tBuf.writeBigUInt64LE(val, 4);
      chunks.push(tBuf);
    } else {
      const tBuf = Buffer.alloc(8);
      tBuf.writeUInt32LE(GGUF_VALUE_TYPES.UINT32, 0);
      tBuf.writeUInt32LE(Number(val) >>> 0, 4);
      chunks.push(tBuf);
    }
  }

  return Buffer.concat(chunks);
}

function readGgufScalarOrString(buf, offset, typeCode) {
  switch (typeCode) {
    case GGUF_VALUE_TYPES.UINT8:
      if (offset + 1 > buf.length) return null;
      return { value: buf.readUInt8(offset), nextOffset: offset + 1 };
    case GGUF_VALUE_TYPES.INT8:
      if (offset + 1 > buf.length) return null;
      return { value: buf.readInt8(offset), nextOffset: offset + 1 };
    case GGUF_VALUE_TYPES.UINT16:
      if (offset + 2 > buf.length) return null;
      return { value: buf.readUInt16LE(offset), nextOffset: offset + 2 };
    case GGUF_VALUE_TYPES.INT16:
      if (offset + 2 > buf.length) return null;
      return { value: buf.readInt16LE(offset), nextOffset: offset + 2 };
    case GGUF_VALUE_TYPES.UINT32:
      if (offset + 4 > buf.length) return null;
      return { value: buf.readUInt32LE(offset), nextOffset: offset + 4 };
    case GGUF_VALUE_TYPES.INT32:
      if (offset + 4 > buf.length) return null;
      return { value: buf.readInt32LE(offset), nextOffset: offset + 4 };
    case GGUF_VALUE_TYPES.FLOAT32:
      if (offset + 4 > buf.length) return null;
      return { value: Number(buf.readFloatLE(offset).toFixed(6)), nextOffset: offset + 4 };
    case GGUF_VALUE_TYPES.BOOL:
      if (offset + 1 > buf.length) return null;
      return { value: buf.readUInt8(offset) !== 0, nextOffset: offset + 1 };
    case GGUF_VALUE_TYPES.STRING: {
      if (offset + 8 > buf.length) return null;
      const len = Number(buf.readBigUInt64LE(offset));
      if (len < 0 || len > 1_048_576 || offset + 8 + len > buf.length) return null;
      const str = buf.subarray(offset + 8, offset + 8 + len).toString('utf8');
      return { value: str, nextOffset: offset + 8 + len };
    }
    case GGUF_VALUE_TYPES.UINT64:
      if (offset + 8 > buf.length) return null;
      return { value: buf.readBigUInt64LE(offset).toString(), nextOffset: offset + 8 };
    case GGUF_VALUE_TYPES.INT64:
      if (offset + 8 > buf.length) return null;
      return { value: buf.readBigInt64LE(offset).toString(), nextOffset: offset + 8 };
    case GGUF_VALUE_TYPES.FLOAT64:
      if (offset + 8 > buf.length) return null;
      return { value: buf.readDoubleLE(offset), nextOffset: offset + 8 };
    case GGUF_VALUE_TYPES.ARRAY: {
      if (offset + 12 > buf.length) return null;
      const elemType = buf.readUInt32LE(offset);
      const count = Number(buf.readBigUInt64LE(offset + 4));
      if (count < 0 || count > 65536) return null;
      let cur = offset + 12;
      const arr = [];
      for (let i = 0; i < count; i += 1) {
        const parsed = readGgufScalarOrString(buf, cur, elemType);
        if (!parsed) return null;
        if (i < 32) arr.push(parsed.value);
        cur = parsed.nextOffset;
      }
      return { value: arr, nextOffset: cur };
    }
    default:
      return null;
  }
}

export function parseGgufBinaryHeader({ filePath, buffer, maxReadBytes = 65536 } = {}) {
  let buf;
  let sourceKind;
  if (filePath) {
    sourceKind = 'FILE';
    const fd = fs.openSync(filePath, 'r');
    try {
      const stat = fs.fstatSync(fd);
      const toRead = Math.min(Number(stat.size), Number(maxReadBytes));
      buf = Buffer.alloc(toRead);
      fs.readSync(fd, buf, 0, toRead, 0);
    } finally {
      fs.closeSync(fd);
    }
  } else if (buffer) {
    sourceKind = 'BUFFER';
    if (Buffer.isBuffer(buffer)) buf = buffer;
    else if (buffer instanceof Uint8Array) buf = Buffer.from(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    else if (typeof buffer === 'string') buf = Buffer.from(buffer, 'hex');
    else throw new TypeError('Unsupported GGUF buffer type');
  } else {
    sourceKind = 'SYNTHETIC_DEFAULT_HEADER';
    buf = buildValidGgufHeaderBuffer();
  }

  if (buf.length < 24) {
    throw new RangeError(`GGUF header requires at least 24 bytes, received ${buf.length}`);
  }

  const magicHex = `0x${buf.readUInt32LE(0).toString(16).toUpperCase()}`;
  const magicUInt32LE = buf.readUInt32LE(0);
  if (magicUInt32LE !== GGUF_MAGIC_LE) {
    throw new Error(`INVALID_GGUF_MAGIC: expected 0x46554747 ('GGUF'), got ${magicHex}`);
  }

  const version = buf.readUInt32LE(4);
  if (version < 2 || version > 3) {
    throw new Error(`UNSUPPORTED_GGUF_VERSION: expected v2 or v3, got v${version}`);
  }

  const tensorCount = buf.readBigUInt64LE(8);
  const metadataKvCount = buf.readBigUInt64LE(16);

  // Opportunistically decode available metadata KV entries within bounded header window
  const parsedMetadata = {};
  let cursor = 24;
  const maxKvToInspect = Number(metadataKvCount < 128n ? metadataKvCount : 128n);
  let decodedKvCount = 0;

  for (let i = 0; i < maxKvToInspect && cursor + 12 <= buf.length; i += 1) {
    const keyLen = Number(buf.readBigUInt64LE(cursor));
    if (keyLen <= 0 || keyLen > 4096 || cursor + 8 + keyLen + 4 > buf.length) break;
    const key = buf.subarray(cursor + 8, cursor + 8 + keyLen).toString('utf8');
    const valType = buf.readUInt32LE(cursor + 8 + keyLen);
    const valParsed = readGgufScalarOrString(buf, cursor + 8 + keyLen + 4, valType);
    if (!valParsed) break;
    parsedMetadata[key] = valParsed.value;
    cursor = valParsed.nextOffset;
    decodedKvCount += 1;
  }

  return {
    sourceKind,
    magicAscii: 'GGUF',
    magicUInt32LE,
    magicHex,
    version,
    tensorCount: tensorCount.toString(),
    metadataKvCount: metadataKvCount.toString(),
    decodedKvCount,
    headerBytesConsumed: cursor,
    parsedMetadata,
  };
}

export function planModelTieringBudget({
  parameterCount = 32_000_000_000n,
  bitsPerWeightHundredths = 485n, // Q4_K_M ~ 4.85 bits/weight
  totalLayers = 64n,
  kvHeads = 8n,
  headDim = 128n,
  contextLengthTokens = 32768n,
  kvCacheBits = 16n,
  gpuVramBudgetGiB = 24n,
  systemRamBudgetGiB = 96n,
  osAndRuntimeReserveGiB = 8n,
  vramBandwidthGBps = 936n,
  ddr5BandwidthGBps = 153n,
  nvmeReadBandwidthMBps = 7000n,
} = {}) {
  const GiB = 1024n * 1024n * 1024n;
  const MiB = 1024n * 1024n;

  const params = BigInt(parameterCount);
  const bpw100 = BigInt(bitsPerWeightHundredths);
  const layers = BigInt(totalLayers);
  const kvh = BigInt(kvHeads);
  const hd = BigInt(headDim);
  const ctx = BigInt(contextLengthTokens);
  const kvBits = BigInt(kvCacheBits);

  const weightBytes = roundDivHalfUp(params * bpw100, 800n);
  // KV cache bytes = 2 (K & V) * layers * kvHeads * headDim * contextTokens * (kvBits / 8)
  const kvCacheBytes = (2n * layers * kvh * hd * ctx * kvBits) / 8n;
  const computeScratchBytes = 768n * MiB;
  const totalModelFootprintBytes = weightBytes + kvCacheBytes + computeScratchBytes;

  const vramAvailableBytes = BigInt(gpuVramBudgetGiB) * GiB;
  const sysRamUsableBytes = (BigInt(systemRamBudgetGiB) - BigInt(osAndRuntimeReserveGiB)) * GiB;

  // Allocate KV cache + compute scratch first into VRAM, then fit as many weight layers as possible
  const fixedHotBytes = kvCacheBytes + computeScratchBytes;
  const bytesPerLayer = roundDivHalfUp(weightBytes, layers);

  let vramUsedBytes = 0n;
  let ramUsedBytes = 0n;
  let nvmeSpillBytes = 0n;

  let remainingFootprint = totalModelFootprintBytes;
  if (vramAvailableBytes > 0n) {
    vramUsedBytes = remainingFootprint <= vramAvailableBytes ? remainingFootprint : vramAvailableBytes;
    remainingFootprint -= vramUsedBytes;
  }
  if (remainingFootprint > 0n && sysRamUsableBytes > 0n) {
    ramUsedBytes = remainingFootprint <= sysRamUsableBytes ? remainingFootprint : sysRamUsableBytes;
    remainingFootprint -= ramUsedBytes;
  }
  if (remainingFootprint > 0n) {
    nvmeSpillBytes = remainingFootprint;
  }

  const vramWeightBudget = vramUsedBytes > fixedHotBytes ? vramUsedBytes - fixedHotBytes : 0n;
  const gpuOffloadedLayers = bytesPerLayer > 0n
    ? (vramWeightBudget / bytesPerLayer > layers ? layers : vramWeightBudget / bytesPerLayer)
    : 0n;
  const ramResidentLayers = bytesPerLayer > 0n
    ? ((layers - gpuOffloadedLayers) * ramUsedBytes) / (ramUsedBytes + nvmeSpillBytes || 1n)
    : 0n;
  const nvmeMmapLayers = layers - gpuOffloadedLayers - ramResidentLayers;

  // Memory-bandwidth bound step time estimate in microseconds/token
  const vramTimeUs = (vramUsedBytes * 1_000_000n) / (BigInt(vramBandwidthGBps) * 1_000_000_000n || 1n);
  const ramTimeUs = (ramUsedBytes * 1_000_000n) / (BigInt(ddr5BandwidthGBps) * 1_000_000_000n || 1n);
  const nvmeTimeUs = (nvmeSpillBytes * 1_000_000n) / (BigInt(nvmeReadBandwidthMBps) * 1_000_000n || 1n);
  const stepLatencyUs = (vramTimeUs + ramTimeUs + nvmeTimeUs) || 1n;
  const estimatedTokensPerSec = Number(1_000_000n / stepLatencyUs);

  return {
    weightBytes: weightBytes.toString(),
    kvCacheBytes: kvCacheBytes.toString(),
    computeScratchBytes: computeScratchBytes.toString(),
    totalModelFootprintBytes: totalModelFootprintBytes.toString(),
    vramAllocatedBytes: vramUsedBytes.toString(),
    systemRamAllocatedBytes: ramUsedBytes.toString(),
    nvmeMmapSpillBytes: nvmeSpillBytes.toString(),
    tieringConserved: vramUsedBytes + ramUsedBytes + nvmeSpillBytes === totalModelFootprintBytes,
    zeroNvmeSpillResident: nvmeSpillBytes === 0n,
    layerPlacement: {
      totalLayers: Number(layers),
      gpuVramLayers: Number(gpuOffloadedLayers),
      systemRamLayers: Number(ramResidentLayers),
      nvmeSpillLayers: Number(nvmeMmapLayers),
    },
    estimatedDecodeTokensPerSec: estimatedTokensPerSec,
  };
}

export function executeSoftware142ModelForgeTelemetry(payload = {}) {
  const ggufHeader = parseGgufBinaryHeader({
    filePath: payload.filePath,
    buffer: payload.buffer,
    maxReadBytes: payload.maxReadBytes ?? 65536,
  });

  const tieringPlan = planModelTieringBudget(payload.tiering ?? payload);

  return {
    status: 'OK',
    softwareId: 142,
    code: 'CORE-142',
    title: 'v72.0.0 PROVADIA Model Core Factory — GGUF Forge Telemetry & RAM/NVMe Tiering Planner',
    regime: 'REGIME_A_4RAIL',
    coinDiscountBps: '2000',
    credit: 'A PROVADIA Production.',
    result: {
      ggufHeader,
      tieringPlan,
      zeroLegacyBackends: true,
      licenseFirewall: 'APACHE-2.0_MIT_ONLY',
    },
  };
}
