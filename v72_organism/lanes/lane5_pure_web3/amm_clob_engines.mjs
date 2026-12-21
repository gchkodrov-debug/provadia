// Lane 5 Pure Web3 Protocol Engines — Constant-Product AMM, Q64.96 Concentrated-Liquidity AMM & FIFO CLOB
// Pure Node.js ES Module (BigInt + node:crypto, Zero Floating-Point Arithmetic)
// A PROVADIA Production.

import crypto from 'node:crypto';

export const BPS_DENOMINATOR = 10_000n;
export const Q96 = 1n << 96n;
export const MIN_TICK = -887272;
export const MAX_TICK = 887272;

/**
 * Exact integer floor square root via Newton-Raphson over BigInt.
 * Returns floor(sqrt(n)) for n >= 0n.
 */
export function bigintSqrt(n) {
  if (typeof n !== 'bigint') {
    throw new TypeError('bigintSqrt requires a BigInt argument');
  }
  if (n < 0n) {
    throw new RangeError('bigintSqrt cannot compute square root of negative BigInt');
  }
  if (n < 2n) {
    return n;
  }
  // Initial power-of-two upper bound estimate using bit length
  const bitLen = BigInt(n.toString(2).length);
  let x0 = 1n << ((bitLen + 1n) >> 1n);
  let x1 = (x0 + n / x0) >> 1n;
  while (x1 < x0) {
    x0 = x1;
    x1 = (x0 + n / x0) >> 1n;
  }
  return x0;
}

export function mulDivFloor(a, b, denominator) {
  if (denominator <= 0n) {
    throw new RangeError('mulDivFloor: denominator must be > 0n');
  }
  return (a * b) / denominator;
}

export function mulDivCeil(a, b, denominator) {
  if (denominator <= 0n) {
    throw new RangeError('mulDivCeil: denominator must be > 0n');
  }
  const prod = a * b;
  if (prod === 0n) return 0n;
  return (prod + denominator - 1n) / denominator;
}

function assertPositiveBigInt(value, label) {
  if (typeof value !== 'bigint' || value <= 0n) {
    throw new RangeError(`${label} must be a positive BigInt (> 0n)`);
  }
}

function assertNonNegativeBigInt(value, label) {
  if (typeof value !== 'bigint' || value < 0n) {
    throw new RangeError(`${label} must be a non-negative BigInt (>= 0n)`);
  }
}

// ============================================================================
// 1. CONSTANT-PRODUCT AMM (x * y = k, exact fee in bps, pro-rata LP shares)
// ============================================================================

export class ConstantProductAmm {
  constructor({
    poolId = 'PROVADIA-CPAMM-01',
    token0 = 'TOKEN0',
    token1 = 'TOKEN1',
    feeBps = 30n,
    minimumLiquidityLock = 0n,
  } = {}) {
    assertNonNegativeBigInt(feeBps, 'feeBps');
    if (feeBps >= BPS_DENOMINATOR) {
      throw new RangeError('feeBps must be strictly less than 10000n');
    }
    assertNonNegativeBigInt(minimumLiquidityLock, 'minimumLiquidityLock');

    this.poolId = String(poolId);
    this.token0 = String(token0);
    this.token1 = String(token1);
    this.feeBps = feeBps;
    this.minimumLiquidityLock = minimumLiquidityLock;

    this.reserve0 = 0n;
    this.reserve1 = 0n;
    this.totalSupply = 0n;
    this.lockedLiquidity = 0n;
    this.lpBalances = new Map();
    this.cumulativeFees0 = 0n;
    this.cumulativeFees1 = 0n;
    this.swapCount = 0n;
  }

  getInvariantK() {
    return this.reserve0 * this.reserve1;
  }

  getLpBalance(providerId) {
    return this.lpBalances.get(String(providerId)) ?? 0n;
  }

  /**
   * Mints LP shares pro-rata against current reserves (or geometric mean on genesis).
   */
  addLiquidity({ providerId = 'LP_DEFAULT', amount0Desired, amount1Desired }) {
    assertPositiveBigInt(amount0Desired, 'amount0Desired');
    assertPositiveBigInt(amount1Desired, 'amount1Desired');
    const provider = String(providerId);

    let sharesMinted = 0n;
    let amount0Used = amount0Desired;
    let amount1Used = amount1Desired;
    const kBefore = this.getInvariantK();

    if (this.totalSupply === 0n) {
      const rootK = bigintSqrt(amount0Desired * amount1Desired);
      if (rootK <= this.minimumLiquidityLock) {
        throw new RangeError('Initial liquidity insufficient to cover minimumLiquidityLock');
      }
      this.lockedLiquidity = this.minimumLiquidityLock;
      sharesMinted = rootK - this.minimumLiquidityLock;
      this.totalSupply = rootK;
      if (this.minimumLiquidityLock > 0n) {
        this.lpBalances.set('PROTOCOL_LOCK', this.minimumLiquidityLock);
      }
    } else {
      // Exact optimal pro-rata deposit Amounts so LP never donates excess single-sided value
      const amount1Optimal = (amount0Desired * this.reserve1) / this.reserve0;
      if (amount1Optimal <= amount1Desired && amount1Optimal > 0n) {
        amount0Used = amount0Desired;
        amount1Used = amount1Optimal;
      } else {
        const amount0Optimal = (amount1Desired * this.reserve0) / this.reserve1;
        if (amount0Optimal <= 0n || amount0Optimal > amount0Desired) {
          throw new RangeError('Insufficient pro-rata liquidity deposit');
        }
        amount0Used = amount0Optimal;
        amount1Used = amount1Desired;
      }

      const shares0 = (amount0Used * this.totalSupply) / this.reserve0;
      const shares1 = (amount1Used * this.totalSupply) / this.reserve1;
      sharesMinted = shares0 < shares1 ? shares0 : shares1;
      if (sharesMinted <= 0n) {
        throw new RangeError('Zero LP shares minted: deposit below atomic share threshold');
      }
      this.totalSupply += sharesMinted;
    }

    this.reserve0 += amount0Used;
    this.reserve1 += amount1Used;
    this.lpBalances.set(provider, this.getLpBalance(provider) + sharesMinted);

    const kAfter = this.getInvariantK();
    if (kAfter < kBefore) {
      throw new Error('CPAMM invariant violation on addLiquidity: kAfter < kBefore');
    }

    return {
      providerId: provider,
      sharesMinted,
      amount0Used,
      amount1Used,
      amount0Refund: amount0Desired - amount0Used,
      amount1Refund: amount1Desired - amount1Used,
      reserve0: this.reserve0,
      reserve1: this.reserve1,
      totalSupply: this.totalSupply,
      kBefore,
      kAfter,
    };
  }

  /**
   * Burns LP shares pro-rata, returning floor(shares * reserve / totalSupply).
   */
  removeLiquidity({ providerId = 'LP_DEFAULT', shares }) {
    assertPositiveBigInt(shares, 'shares');
    const provider = String(providerId);
    const holderBalance = this.getLpBalance(provider);
    if (shares > holderBalance) {
      throw new RangeError(`Insufficient LP balance for ${provider}: have ${holderBalance}, burn ${shares}`);
    }
    if (this.totalSupply <= 0n) {
      throw new Error('Pool has zero totalSupply');
    }

    const amount0Out = (shares * this.reserve0) / this.totalSupply;
    const amount1Out = (shares * this.reserve1) / this.totalSupply;
    if (amount0Out <= 0n && amount1Out <= 0n) {
      throw new RangeError('Burn amount yields zero underlying tokens');
    }

    this.lpBalances.set(provider, holderBalance - shares);
    this.totalSupply -= shares;
    this.reserve0 -= amount0Out;
    this.reserve1 -= amount1Out;

    return {
      providerId: provider,
      sharesBurned: shares,
      amount0Out,
      amount1Out,
      reserve0: this.reserve0,
      reserve1: this.reserve1,
      totalSupply: this.totalSupply,
      kAfter: this.getInvariantK(),
    };
  }

  /**
   * Quotes exact output and fee for an exact-input swap without mutating state.
   */
  quoteExactIn({ zeroForOne, amountIn }) {
    assertPositiveBigInt(amountIn, 'amountIn');
    if (this.reserve0 <= 0n || this.reserve1 <= 0n) {
      throw new Error('Pool has uninitialized reserves');
    }

    const reserveIn = zeroForOne ? this.reserve0 : this.reserve1;
    const reserveOut = zeroForOne ? this.reserve1 : this.reserve0;

    const feeMultiplier = BPS_DENOMINATOR - this.feeBps;
    const amountInWithFee = amountIn * feeMultiplier;
    const numerator = amountInWithFee * reserveOut;
    const denominator = reserveIn * BPS_DENOMINATOR + amountInWithFee;
    const amountOut = numerator / denominator;
    const feePaid = mulDivCeil(amountIn, this.feeBps, BPS_DENOMINATOR);

    return {
      zeroForOne: Boolean(zeroForOne),
      amountIn,
      amountOut,
      feePaid,
      reserveInAfter: reserveIn + amountIn,
      reserveOutAfter: reserveOut - amountOut,
    };
  }

  /**
   * Executes an atomic constant-product swap and asserts x' * y' >= x * y.
   */
  swap({ zeroForOne, amountIn, minAmountOut = 0n, traderId = 'TRADER_DEFAULT' }) {
    assertPositiveBigInt(amountIn, 'amountIn');
    assertNonNegativeBigInt(minAmountOut, 'minAmountOut');

    const kBefore = this.getInvariantK();
    const quote = this.quoteExactIn({ zeroForOne, amountIn });
    if (quote.amountOut <= 0n) {
      throw new RangeError('Swap produces zero output amount');
    }
    if (quote.amountOut < minAmountOut) {
      throw new RangeError(`Slippage check failed: out ${quote.amountOut} < min ${minAmountOut}`);
    }

    const nextReserve0 = zeroForOne ? this.reserve0 + amountIn : this.reserve0 - quote.amountOut;
    const nextReserve1 = zeroForOne ? this.reserve1 - quote.amountOut : this.reserve1 + amountIn;
    const kAfter = nextReserve0 * nextReserve1;

    // Strict post-swap constant-product invariant assertion: x' * y' >= x * y
    if (kAfter < kBefore) {
      throw new Error(`CPAMM post-swap invariant violated: kAfter (${kAfter}) < kBefore (${kBefore})`);
    }

    // Fee-adjusted Uniswap-v2 invariant check:
    // (x' * 10000 - dx * feeBps) * (y' * 10000 - dy * feeBps) >= x * y * 10000^2
    const amount0In = zeroForOne ? amountIn : 0n;
    const amount1In = zeroForOne ? 0n : amountIn;
    const adjBalance0 = nextReserve0 * BPS_DENOMINATOR - amount0In * this.feeBps;
    const adjBalance1 = nextReserve1 * BPS_DENOMINATOR - amount1In * this.feeBps;
    if (adjBalance0 * adjBalance1 < kBefore * BPS_DENOMINATOR * BPS_DENOMINATOR) {
      throw new Error('CPAMM fee-adjusted k-invariant violated');
    }

    this.reserve0 = nextReserve0;
    this.reserve1 = nextReserve1;
    if (zeroForOne) {
      this.cumulativeFees0 += quote.feePaid;
    } else {
      this.cumulativeFees1 += quote.feePaid;
    }
    this.swapCount += 1n;

    return {
      poolId: this.poolId,
      traderId: String(traderId),
      zeroForOne: Boolean(zeroForOne),
      amountIn,
      amountOut: quote.amountOut,
      feePaid: quote.feePaid,
      feeBps: this.feeBps,
      reserve0: this.reserve0,
      reserve1: this.reserve1,
      kBefore,
      kAfter,
      kDelta: kAfter - kBefore,
      invariantSatisfied: kAfter >= kBefore,
    };
  }
}

// ============================================================================
// 2. CONCENTRATED-LIQUIDITY TICK-CROSSING AMM (Q64.96 Fixed-Point sqrt(P))
// ============================================================================

const TICK_BIT_RATIOS = Object.freeze([
  [0x1, 0xfffcb933bd6fad37aa2d162d1a594001n],
  [0x2, 0xfff97272373d413259a46990580e213an],
  [0x4, 0xfff2e50f5f656932ef12357cf3c7fdccn],
  [0x8, 0xffe5caca7e10e4e61c3624eaa0941cd0n],
  [0x10, 0xffcb9843d60f6159c9db58835c926644n],
  [0x20, 0xff973b41fa98c081472e6896dfb254c0n],
  [0x40, 0xff2ea16466c96a3843ec78b326b52861n],
  [0x80, 0xfe5dee046a99a2a811c461f1969c3053n],
  [0x100, 0xfcbe86c7900a88aedcffc83b479aa3a4n],
  [0x200, 0xf987a7253ac413176f2b074cf7815e54n],
  [0x400, 0xf3392b0822b70005940c7a398e4b70f3n],
  [0x800, 0xe7159475a2c29b7443b29c7fa6e889d9n],
  [0x1000, 0xd097f3bdfd2022b8845ad8f792aa5825n],
  [0x2000, 0xa9f746462d870fdf8a65dc1f90e061e5n],
  [0x4000, 0x70d869a156d2a1b890bb3df62baf32f7n],
  [0x8000, 0x31be135f97d08fd981231505542fcfa6n],
  [0x10000, 0x9aa508b5b7a84e1c677de54f3e99bc9n],
  [0x20000, 0x5d6af8dedb81196699c329225ee604n],
  [0x40000, 0x2216e584f5fa1ea926041bedfe98n],
  [0x80000, 0x48a170391f7dc42444e8fa2n],
]);

const MAX_UINT256 = (1n << 256n) - 1n;
const TWO_POW_32 = 1n << 32n;

/**
 * Pure-BigInt Q64.96 sqrt(1.0001^tick) * 2^96 calculator (exact TickMath).
 */
export function tickToSqrtPriceX96(tick) {
  if (!Number.isInteger(tick) || tick < MIN_TICK || tick > MAX_TICK) {
    throw new RangeError(`tick ${tick} out of bounds [${MIN_TICK}, ${MAX_TICK}]`);
  }
  const absTick = Math.abs(tick);
  let ratio = (absTick & 0x1) !== 0
    ? 0xfffcb933bd6fad37aa2d162d1a594001n
    : 0x100000000000000000000000000000000n;

  for (let i = 1; i < TICK_BIT_RATIOS.length; i++) {
    const [mask, factor] = TICK_BIT_RATIOS[i];
    if ((absTick & mask) !== 0) {
      ratio = (ratio * factor) >> 128n;
    }
  }

  if (tick > 0) {
    ratio = MAX_UINT256 / ratio;
  }

  return (ratio >> 32n) + (ratio % TWO_POW_32 === 0n ? 0n : 1n);
}

export const MIN_SQRT_RATIO = tickToSqrtPriceX96(MIN_TICK);
export const MAX_SQRT_RATIO = tickToSqrtPriceX96(MAX_TICK);

/**
 * Exact inverse binary search finding largest tick in [MIN_TICK, MAX_TICK - 1]
 * such that tickToSqrtPriceX96(tick) <= sqrtPriceX96. Zero floats.
 */
export function sqrtPriceX96ToTick(sqrtPriceX96) {
  if (typeof sqrtPriceX96 !== 'bigint') {
    throw new TypeError('sqrtPriceX96 must be a BigInt');
  }
  if (sqrtPriceX96 < MIN_SQRT_RATIO || sqrtPriceX96 > MAX_SQRT_RATIO) {
    throw new RangeError('sqrtPriceX96 out of [MIN_SQRT_RATIO, MAX_SQRT_RATIO]');
  }
  if (sqrtPriceX96 === MAX_SQRT_RATIO) {
    return MAX_TICK;
  }
  let lo = MIN_TICK;
  let hi = MAX_TICK - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const midSqrt = tickToSqrtPriceX96(mid);
    if (midSqrt <= sqrtPriceX96) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return hi;
}

/**
 * Exact token0 delta across [sqrtRatioAX96, sqrtRatioBX96] for liquidity L:
 * dx = L * 2^96 * (sqrtB - sqrtA) / (sqrtB * sqrtA)
 */
export function getAmount0Delta(sqrtRatioAX96, sqrtRatioBX96, liquidity, roundUp = true) {
  assertPositiveBigInt(sqrtRatioAX96, 'sqrtRatioAX96');
  assertPositiveBigInt(sqrtRatioBX96, 'sqrtRatioBX96');
  assertNonNegativeBigInt(liquidity, 'liquidity');
  if (liquidity === 0n || sqrtRatioAX96 === sqrtRatioBX96) return 0n;

  const [sqrtA, sqrtB] = sqrtRatioAX96 < sqrtRatioBX96
    ? [sqrtRatioAX96, sqrtRatioBX96]
    : [sqrtRatioBX96, sqrtRatioAX96];

  const numerator = (liquidity << 96n) * (sqrtB - sqrtA);
  const denominator = sqrtB * sqrtA;
  return roundUp ? mulDivCeil(numerator, 1n, denominator) : numerator / denominator;
}

/**
 * Exact token1 delta across [sqrtRatioAX96, sqrtRatioBX96] for liquidity L:
 * dy = L * (sqrtB - sqrtA) / 2^96
 */
export function getAmount1Delta(sqrtRatioAX96, sqrtRatioBX96, liquidity, roundUp = true) {
  assertPositiveBigInt(sqrtRatioAX96, 'sqrtRatioAX96');
  assertPositiveBigInt(sqrtRatioBX96, 'sqrtRatioBX96');
  assertNonNegativeBigInt(liquidity, 'liquidity');
  if (liquidity === 0n || sqrtRatioAX96 === sqrtRatioBX96) return 0n;

  const [sqrtA, sqrtB] = sqrtRatioAX96 < sqrtRatioBX96
    ? [sqrtRatioAX96, sqrtRatioBX96]
    : [sqrtRatioBX96, sqrtRatioAX96];

  const diff = sqrtB - sqrtA;
  return roundUp ? mulDivCeil(liquidity, diff, Q96) : (liquidity * diff) / Q96;
}

/**
 * Computes next Q64.96 sqrtPrice given token0 input (zeroForOne, price decreasing).
 * Rounds UP so price moves conservatively.
 */
export function getNextSqrtPriceFromAmount0RoundingUp(sqrtPX96, liquidity, amount0In) {
  if (amount0In === 0n) return sqrtPX96;
  const numerator1 = liquidity << 96n;
  const denominator = numerator1 + amount0In * sqrtPX96;
  return mulDivCeil(numerator1, sqrtPX96, denominator);
}

/**
 * Computes next Q64.96 sqrtPrice given token1 input (!zeroForOne, price increasing).
 * Rounds DOWN so price moves conservatively.
 */
export function getNextSqrtPriceFromAmount1RoundingDown(sqrtPX96, liquidity, amount1In) {
  if (amount1In === 0n) return sqrtPX96;
  const quotient = (amount1In << 96n) / liquidity;
  return sqrtPX96 + quotient;
}

export class ConcentratedLiquidityAmm {
  constructor({
    poolId = 'PROVADIA-CLAMM-Q96-01',
    initialTick = 0,
    initialSqrtPriceX96 = null,
    feeBps = 30n,
  } = {}) {
    assertNonNegativeBigInt(feeBps, 'feeBps');
    if (feeBps >= BPS_DENOMINATOR) {
      throw new RangeError('feeBps must be < 10000n');
    }

    this.poolId = String(poolId);
    this.feeBps = feeBps;
    if (initialSqrtPriceX96 !== null) {
      assertPositiveBigInt(initialSqrtPriceX96, 'initialSqrtPriceX96');
      this.sqrtPriceX96 = initialSqrtPriceX96;
      this.currentTick = sqrtPriceX96ToTick(initialSqrtPriceX96);
    } else {
      this.currentTick = initialTick;
      this.sqrtPriceX96 = tickToSqrtPriceX96(initialTick);
    }

    this.activeLiquidity = 0n;
    this.ticks = new Map(); // tick -> { tick, sqrtPriceX96, liquidityNet, liquidityGross }
    this.positions = new Map();
    this.nextPositionSeq = 1;
    this.feeAccum0 = 0n;
    this.feeAccum1 = 0n;
    this.vaultBalance0 = 0n;
    this.vaultBalance1 = 0n;
  }

  _updateTick(tick, liquidityDelta, isUpper) {
    const existing = this.ticks.get(tick) ?? {
      tick,
      sqrtPriceX96: tickToSqrtPriceX96(tick),
      liquidityNet: 0n,
      liquidityGross: 0n,
    };
    const nextGross = existing.liquidityGross + liquidityDelta;
    if (nextGross < 0n) {
      throw new Error(`Negative liquidityGross at tick ${tick}`);
    }
    existing.liquidityGross = nextGross;
    existing.liquidityNet = isUpper
      ? existing.liquidityNet - liquidityDelta
      : existing.liquidityNet + liquidityDelta;

    if (existing.liquidityGross === 0n) {
      this.ticks.delete(tick);
    } else {
      this.ticks.set(tick, existing);
    }
  }

  _sortedInitializedTicks() {
    return [...this.ticks.keys()].sort((a, b) => a - b);
  }

  /**
   * Mints concentrated liquidity L inside [tickLower, tickUpper).
   */
  mintPosition({ owner = 'LP_CLAMM', tickLower, tickUpper, liquidity }) {
    if (!Number.isInteger(tickLower) || !Number.isInteger(tickUpper) || tickLower >= tickUpper) {
      throw new RangeError('tickLower and tickUpper must be integers with tickLower < tickUpper');
    }
    if (tickLower < MIN_TICK || tickUpper > MAX_TICK) {
      throw new RangeError('Tick range out of protocol bounds');
    }
    assertPositiveBigInt(liquidity, 'liquidity');

    const sqrtLowerX96 = tickToSqrtPriceX96(tickLower);
    const sqrtUpperX96 = tickToSqrtPriceX96(tickUpper);

    this._updateTick(tickLower, liquidity, false);
    this._updateTick(tickUpper, liquidity, true);

    let amount0Required = 0n;
    let amount1Required = 0n;

    if (this.currentTick < tickLower) {
      amount0Required = getAmount0Delta(sqrtLowerX96, sqrtUpperX96, liquidity, true);
    } else if (this.currentTick < tickUpper) {
      amount0Required = getAmount0Delta(this.sqrtPriceX96, sqrtUpperX96, liquidity, true);
      amount1Required = getAmount1Delta(sqrtLowerX96, this.sqrtPriceX96, liquidity, true);
      this.activeLiquidity += liquidity;
    } else {
      amount1Required = getAmount1Delta(sqrtLowerX96, sqrtUpperX96, liquidity, true);
    }

    this.vaultBalance0 += amount0Required;
    this.vaultBalance1 += amount1Required;

    const positionId = `POS-${this.nextPositionSeq++}`;
    const position = {
      positionId,
      owner: String(owner),
      tickLower,
      tickUpper,
      sqrtLowerX96,
      sqrtUpperX96,
      liquidity,
    };
    this.positions.set(positionId, position);

    return {
      ...position,
      amount0Required,
      amount1Required,
      activeLiquidity: this.activeLiquidity,
    };
  }

  /**
   * Burns liquidity from an existing concentrated position.
   */
  burnPosition({ positionId, liquidityToBurn = null }) {
    const pos = this.positions.get(String(positionId));
    if (!pos) {
      throw new RangeError(`Unknown positionId: ${positionId}`);
    }
    const deltaL = liquidityToBurn === null ? pos.liquidity : liquidityToBurn;
    assertPositiveBigInt(deltaL, 'liquidityToBurn');
    if (deltaL > pos.liquidity) {
      throw new RangeError('Cannot burn more liquidity than position holds');
    }

    this._updateTick(pos.tickLower, -deltaL, false);
    this._updateTick(pos.tickUpper, -deltaL, true);

    let amount0Out = 0n;
    let amount1Out = 0n;
    if (this.currentTick < pos.tickLower) {
      amount0Out = getAmount0Delta(pos.sqrtLowerX96, pos.sqrtUpperX96, deltaL, false);
    } else if (this.currentTick < pos.tickUpper) {
      amount0Out = getAmount0Delta(this.sqrtPriceX96, pos.sqrtUpperX96, deltaL, false);
      amount1Out = getAmount1Delta(pos.sqrtLowerX96, this.sqrtPriceX96, deltaL, false);
      this.activeLiquidity -= deltaL;
    } else {
      amount1Out = getAmount1Delta(pos.sqrtLowerX96, pos.sqrtUpperX96, deltaL, false);
    }

    pos.liquidity -= deltaL;
    if (pos.liquidity === 0n) {
      this.positions.delete(pos.positionId);
    }
    this.vaultBalance0 = this.vaultBalance0 >= amount0Out ? this.vaultBalance0 - amount0Out : 0n;
    this.vaultBalance1 = this.vaultBalance1 >= amount1Out ? this.vaultBalance1 - amount1Out : 0n;

    return {
      positionId: pos.positionId,
      liquidityBurned: deltaL,
      remainingLiquidity: pos.liquidity,
      amount0Out,
      amount1Out,
      activeLiquidity: this.activeLiquidity,
    };
  }

  _findNextInitializedTick(zeroForOne) {
    const sorted = this._sortedInitializedTicks();
    if (zeroForOne) {
      // Highest initialized tick <= currentTick
      for (let i = sorted.length - 1; i >= 0; i--) {
        if (sorted[i] <= this.currentTick) {
          return this.ticks.get(sorted[i]);
        }
      }
      return null;
    }
    // Lowest initialized tick > currentTick
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] > this.currentTick) {
        return this.ticks.get(sorted[i]);
      }
    }
    return null;
  }

  /**
   * Executes a multi-tick crossing exact-input swap in Q64.96 fixed-point space.
   */
  swap({
    zeroForOne,
    amountIn,
    sqrtPriceLimitX96 = null,
    minAmountOut = 0n,
  }) {
    assertPositiveBigInt(amountIn, 'amountIn');
    assertNonNegativeBigInt(minAmountOut, 'minAmountOut');

    const limitX96 = sqrtPriceLimitX96 ?? (zeroForOne ? MIN_SQRT_RATIO + 1n : MAX_SQRT_RATIO - 1n);
    if (zeroForOne) {
      if (limitX96 >= this.sqrtPriceX96 || limitX96 <= MIN_SQRT_RATIO) {
        throw new RangeError('Invalid sqrtPriceLimitX96 for zeroForOne swap');
      }
    } else if (limitX96 <= this.sqrtPriceX96 || limitX96 >= MAX_SQRT_RATIO) {
      throw new RangeError('Invalid sqrtPriceLimitX96 for oneForZero swap');
    }

    const sqrtPriceBeforeX96 = this.sqrtPriceX96;
    const tickBefore = this.currentTick;

    let amountRemaining = amountIn;
    let amountInConsumed = 0n;
    let amountOutTotal = 0n;
    let totalFeePaid = 0n;
    const crossedTicks = [];
    const steps = [];

    let guardCounter = 0;
    while (amountRemaining > 0n && this.sqrtPriceX96 !== limitX96) {
      if (++guardCounter > 4096) {
        throw new Error('CLAMM swap stepper exceeded maximum tick iterations');
      }

      const nextTickNode = this._findNextInitializedTick(zeroForOne);
      if (!nextTickNode && this.activeLiquidity === 0n) {
        break;
      }

      let stepTargetSqrtX96;
      let hasTickTarget = false;
      if (nextTickNode) {
        if (zeroForOne) {
          if (nextTickNode.sqrtPriceX96 >= limitX96) {
            stepTargetSqrtX96 = nextTickNode.sqrtPriceX96;
            hasTickTarget = true;
          } else {
            stepTargetSqrtX96 = limitX96;
          }
        } else if (nextTickNode.sqrtPriceX96 <= limitX96) {
          stepTargetSqrtX96 = nextTickNode.sqrtPriceX96;
          hasTickTarget = true;
        } else {
          stepTargetSqrtX96 = limitX96;
        }
      } else {
        stepTargetSqrtX96 = limitX96;
      }

      const stepStartSqrtX96 = this.sqrtPriceX96;
      const L = this.activeLiquidity;

      if (L === 0n) {
        // Jump across zero-liquidity gap to next initialized tick if reachable
        if (!hasTickTarget) break;
        this.sqrtPriceX96 = stepTargetSqrtX96;
        if (zeroForOne) {
          this.activeLiquidity -= nextTickNode.liquidityNet;
          this.currentTick = nextTickNode.tick - 1;
        } else {
          this.activeLiquidity += nextTickNode.liquidityNet;
          this.currentTick = nextTickNode.tick;
        }
        crossedTicks.push(nextTickNode.tick);
        continue;
      }

      const feeComplement = BPS_DENOMINATOR - this.feeBps;
      const amountRemainingLessFee = (amountRemaining * feeComplement) / BPS_DENOMINATOR;

      const amountInToTarget = zeroForOne
        ? getAmount0Delta(stepTargetSqrtX96, stepStartSqrtX96, L, true)
        : getAmount1Delta(stepStartSqrtX96, stepTargetSqrtX96, L, true);

      let sqrtNextX96;
      let stepAmountIn;
      let stepAmountOut;
      let stepFee;
      const reachedTarget = amountRemainingLessFee >= amountInToTarget;

      if (reachedTarget) {
        sqrtNextX96 = stepTargetSqrtX96;
        stepAmountIn = amountInToTarget;
        stepAmountOut = zeroForOne
          ? getAmount1Delta(stepTargetSqrtX96, stepStartSqrtX96, L, false)
          : getAmount0Delta(stepStartSqrtX96, stepTargetSqrtX96, L, false);
        stepFee = stepAmountIn === 0n
          ? 0n
          : mulDivCeil(stepAmountIn, this.feeBps, feeComplement);
        if (stepAmountIn + stepFee > amountRemaining) {
          stepFee = amountRemaining - stepAmountIn;
        }
      } else {
        sqrtNextX96 = zeroForOne
          ? getNextSqrtPriceFromAmount0RoundingUp(stepStartSqrtX96, L, amountRemainingLessFee)
          : getNextSqrtPriceFromAmount1RoundingDown(stepStartSqrtX96, L, amountRemainingLessFee);
        stepAmountIn = zeroForOne
          ? getAmount0Delta(sqrtNextX96, stepStartSqrtX96, L, true)
          : getAmount1Delta(stepStartSqrtX96, sqrtNextX96, L, true);
        stepAmountOut = zeroForOne
          ? getAmount1Delta(sqrtNextX96, stepStartSqrtX96, L, false)
          : getAmount0Delta(stepStartSqrtX96, sqrtNextX96, L, false);
        stepFee = amountRemaining - stepAmountIn;
      }

      this.sqrtPriceX96 = sqrtNextX96;
      amountRemaining -= (stepAmountIn + stepFee);
      amountInConsumed += (stepAmountIn + stepFee);
      amountOutTotal += stepAmountOut;
      totalFeePaid += stepFee;

      steps.push({
        sqrtStartX96: stepStartSqrtX96,
        sqrtEndX96: sqrtNextX96,
        liquidityUsed: L,
        stepAmountIn,
        stepFee,
        stepAmountOut,
        crossedTick: reachedTarget && hasTickTarget ? nextTickNode.tick : null,
      });

      if (reachedTarget && hasTickTarget) {
        if (zeroForOne) {
          this.activeLiquidity -= nextTickNode.liquidityNet;
          this.currentTick = nextTickNode.tick - 1;
        } else {
          this.activeLiquidity += nextTickNode.liquidityNet;
          this.currentTick = nextTickNode.tick;
        }
        if (this.activeLiquidity < 0n) {
          throw new Error('Negative activeLiquidity after tick crossing');
        }
        crossedTicks.push(nextTickNode.tick);
      } else {
        this.currentTick = sqrtPriceX96ToTick(this.sqrtPriceX96);
        break;
      }
    }

    if (amountOutTotal < minAmountOut) {
      throw new RangeError(`CLAMM slippage failed: out ${amountOutTotal} < min ${minAmountOut}`);
    }

    if (zeroForOne) {
      this.vaultBalance0 += amountInConsumed;
      this.vaultBalance1 = this.vaultBalance1 >= amountOutTotal ? this.vaultBalance1 - amountOutTotal : 0n;
      this.feeAccum0 += totalFeePaid;
    } else {
      this.vaultBalance1 += amountInConsumed;
      this.vaultBalance0 = this.vaultBalance0 >= amountOutTotal ? this.vaultBalance0 - amountOutTotal : 0n;
      this.feeAccum1 += totalFeePaid;
    }

    return {
      poolId: this.poolId,
      zeroForOne: Boolean(zeroForOne),
      amountInRequested: amountIn,
      amountInConsumed,
      amountInRefunded: amountRemaining,
      amountOut: amountOutTotal,
      totalFeePaid,
      sqrtPriceBeforeX96,
      sqrtPriceAfterX96: this.sqrtPriceX96,
      tickBefore,
      tickAfter: this.currentTick,
      activeLiquidityAfter: this.activeLiquidity,
      crossedTicks,
      steps,
    };
  }
}

// ============================================================================
// 3. PRICE-TIME PRIORITY (FIFO) CENTRAL LIMIT ORDER BOOK (CLOB) ENGINE
// ============================================================================

const VALID_SIDES = new Set(['BUY', 'SELL']);
const VALID_ORDER_TYPES = new Set(['LIMIT', 'MARKET', 'IOC', 'POST_ONLY']);

export class ClobMatchingEngine {
  constructor({
    symbol = 'PRV-USDC',
    makerFeeBps = 2n,
    takerFeeBps = 5n,
    qtyScale = 1n,
  } = {}) {
    assertNonNegativeBigInt(makerFeeBps, 'makerFeeBps');
    assertNonNegativeBigInt(takerFeeBps, 'takerFeeBps');
    assertPositiveBigInt(qtyScale, 'qtyScale');

    this.symbol = String(symbol);
    this.makerFeeBps = makerFeeBps;
    this.takerFeeBps = takerFeeBps;
    this.qtyScale = qtyScale;

    this.bids = new Map(); // price (BigInt) -> Array<Order> (FIFO queue)
    this.asks = new Map(); // price (BigInt) -> Array<Order> (FIFO queue)
    this.orderIndex = new Map(); // orderId -> Order

    this.sequence = 1n;
    this.tradeSequence = 1n;
    this.makerFeesCollected = 0n;
    this.takerFeesCollected = 0n;
    this.totalBaseVolume = 0n;
    this.totalQuoteVolume = 0n;
    this.accountFeeLedger = new Map();
  }

  _sortedBidPrices() {
    return [...this.bids.keys()].sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
  }

  _sortedAskPrices() {
    return [...this.asks.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }

  getBestBid() {
    const prices = this._sortedBidPrices();
    return prices.length > 0 ? prices[0] : null;
  }

  getBestAsk() {
    const prices = this._sortedAskPrices();
    return prices.length > 0 ? prices[0] : null;
  }

  _recordFee(accountId, role, feeAmount) {
    const entry = this.accountFeeLedger.get(accountId) ?? { makerFees: 0n, takerFees: 0n };
    if (role === 'MAKER') {
      entry.makerFees += feeAmount;
      this.makerFeesCollected += feeAmount;
    } else {
      entry.takerFees += feeAmount;
      this.takerFeesCollected += feeAmount;
    }
    this.accountFeeLedger.set(accountId, entry);
  }

  /**
   * Submits an order with Price-Time Priority (FIFO) matching, partial fills,
   * maker/taker fee accounting, and strict accountId Self-Trade Prevention (STP).
   */
  submitOrder({
    orderId = null,
    accountId,
    side,
    type = 'LIMIT',
    price = null,
    quantity,
  }) {
    if (!accountId || typeof accountId !== 'string' || accountId.trim().length === 0) {
      throw new TypeError('accountId must be a non-empty string');
    }
    const normalizedSide = String(side).toUpperCase();
    const normalizedType = String(type).toUpperCase();
    if (!VALID_SIDES.has(normalizedSide)) {
      throw new RangeError(`Invalid order side: ${side}`);
    }
    if (!VALID_ORDER_TYPES.has(normalizedType)) {
      throw new RangeError(`Invalid order type: ${type}`);
    }
    assertPositiveBigInt(quantity, 'quantity');

    if (normalizedType !== 'MARKET') {
      assertPositiveBigInt(price, 'price');
    }

    const seq = this.sequence++;
    const resolvedOrderId = orderId ? String(orderId) : `ORD-${seq}`;
    if (this.orderIndex.has(resolvedOrderId)) {
      throw new Error(`Duplicate orderId: ${resolvedOrderId}`);
    }

    const oppositeBook = normalizedSide === 'BUY' ? this.asks : this.bids;
    const sortedOppositePrices = normalizedSide === 'BUY'
      ? this._sortedAskPrices()
      : this._sortedBidPrices();

    const priceCrosses = (makerPrice) => {
      if (normalizedType === 'MARKET') return true;
      return normalizedSide === 'BUY' ? price >= makerPrice : price <= makerPrice;
    };

    // 1. POST_ONLY check: reject immediately if order would cross best resting opposite price
    if (normalizedType === 'POST_ONLY') {
      if (sortedOppositePrices.length > 0 && priceCrosses(sortedOppositePrices[0])) {
        return {
          orderId: resolvedOrderId,
          accountId,
          side: normalizedSide,
          type: normalizedType,
          price,
          requestedQty: quantity,
          filledQty: 0n,
          remainingQty: 0n,
          restingQty: 0n,
          status: 'REJECTED_POST_ONLY',
          selfTradePrevented: false,
          fills: [],
        };
      }
    }

    // 2. Atomic Self-Trade Prevention (STP) pre-match scan along crossing FIFO path:
    // If matching this order would collide with a resting order owned by the same accountId,
    // reject atomically before mutating resting queues (zero wash trades).
    let simulatedRemaining = quantity;
    for (const levelPrice of sortedOppositePrices) {
      if (!priceCrosses(levelPrice) || simulatedRemaining <= 0n) break;
      const queue = oppositeBook.get(levelPrice) ?? [];
      for (const resting of queue) {
        if (simulatedRemaining <= 0n) break;
        if (resting.accountId === accountId) {
          return {
            orderId: resolvedOrderId,
            accountId,
            side: normalizedSide,
            type: normalizedType,
            price,
            requestedQty: quantity,
            filledQty: 0n,
            remainingQty: 0n,
            restingQty: 0n,
            status: 'REJECTED_SELF_TRADE',
            selfTradePrevented: true,
            rejectedAgainstOrderId: resting.orderId,
            fills: [],
          };
        }
        const matchable = resting.remainingQty < simulatedRemaining
          ? resting.remainingQty
          : simulatedRemaining;
        simulatedRemaining -= matchable;
      }
    }

    // 3. Execute FIFO Price-Time Priority Matching
    let remainingQty = quantity;
    const fills = [];
    let totalTakerFee = 0n;

    if (normalizedType !== 'POST_ONLY') {
      for (const levelPrice of sortedOppositePrices) {
        if (!priceCrosses(levelPrice) || remainingQty <= 0n) break;
        const queue = oppositeBook.get(levelPrice);
        if (!queue || queue.length === 0) continue;

        while (queue.length > 0 && remainingQty > 0n) {
          const maker = queue[0];
          const fillQty = maker.remainingQty < remainingQty ? maker.remainingQty : remainingQty;
          const quoteNotional = (levelPrice * fillQty) / this.qtyScale;
          const makerFee = (quoteNotional * this.makerFeeBps) / BPS_DENOMINATOR;
          const takerFee = (quoteNotional * this.takerFeeBps) / BPS_DENOMINATOR;

          maker.remainingQty -= fillQty;
          maker.filledQty += fillQty;
          remainingQty -= fillQty;

          this._recordFee(maker.accountId, 'MAKER', makerFee);
          this._recordFee(accountId, 'TAKER', takerFee);
          totalTakerFee += takerFee;
          this.totalBaseVolume += fillQty;
          this.totalQuoteVolume += quoteNotional;

          const tradeId = `TRD-${this.tradeSequence++}`;
          fills.push({
            tradeId,
            makerOrderId: maker.orderId,
            takerOrderId: resolvedOrderId,
            makerAccountId: maker.accountId,
            takerAccountId: accountId,
            price: levelPrice,
            quantity: fillQty,
            quoteNotional,
            makerFee,
            takerFee,
            makerRemainingQty: maker.remainingQty,
          });

          if (maker.remainingQty === 0n) {
            maker.status = 'FILLED';
            queue.shift();
            this.orderIndex.delete(maker.orderId);
          } else {
            maker.status = 'PARTIALLY_FILLED';
          }
        }

        if (queue.length === 0) {
          oppositeBook.delete(levelPrice);
        }
      }
    }

    const filledQty = quantity - remainingQty;
    let restingQty = 0n;
    let status;

    if (remainingQty === 0n) {
      status = 'FILLED';
    } else if (normalizedType === 'LIMIT' || normalizedType === 'POST_ONLY') {
      // Rest remaining quantity at tail of price-level FIFO queue
      const ownBook = normalizedSide === 'BUY' ? this.bids : this.asks;
      const levelQueue = ownBook.get(price) ?? [];
      restingQty = remainingQty;
      status = filledQty > 0n ? 'PARTIALLY_FILLED_RESTING' : 'OPEN';
      const restingOrder = {
        orderId: resolvedOrderId,
        sequence: seq,
        accountId,
        side: normalizedSide,
        type: normalizedType,
        price,
        originalQty: quantity,
        filledQty,
        remainingQty,
        status,
      };
      levelQueue.push(restingOrder);
      ownBook.set(price, levelQueue);
      this.orderIndex.set(resolvedOrderId, restingOrder);
    } else {
      // MARKET or IOC: cancel unfilled remainder immediately
      status = filledQty > 0n ? 'PARTIALLY_FILLED_CANCELLED' : 'CANCELLED_UNFILLED';
      remainingQty = 0n;
    }

    return {
      orderId: resolvedOrderId,
      sequence: seq,
      accountId,
      side: normalizedSide,
      type: normalizedType,
      price,
      requestedQty: quantity,
      filledQty,
      remainingQty,
      restingQty,
      totalTakerFee,
      status,
      selfTradePrevented: false,
      fills,
    };
  }

  cancelOrder({ orderId, accountId }) {
    const order = this.orderIndex.get(String(orderId));
    if (!order) {
      throw new RangeError(`Order not active on book: ${orderId}`);
    }
    if (accountId && order.accountId !== accountId) {
      throw new Error(`Unauthorized cancel attempt on ${orderId} by ${accountId}`);
    }
    const book = order.side === 'BUY' ? this.bids : this.asks;
    const queue = book.get(order.price);
    if (queue) {
      const idx = queue.findIndex((o) => o.orderId === order.orderId);
      if (idx !== -1) queue.splice(idx, 1);
      if (queue.length === 0) book.delete(order.price);
    }
    this.orderIndex.delete(order.orderId);
    const cancelledQty = order.remainingQty;
    order.remainingQty = 0n;
    order.status = 'CANCELLED';
    return {
      orderId: order.orderId,
      accountId: order.accountId,
      cancelledQty,
      status: 'CANCELLED',
    };
  }

  getOrderBookSnapshot(depth = 10) {
    const bids = this._sortedBidPrices().slice(0, depth).map((p) => {
      const q = this.bids.get(p) ?? [];
      return {
        price: p,
        orderCount: q.length,
        totalQuantity: q.reduce((acc, o) => acc + o.remainingQty, 0n),
        headOrderId: q[0]?.orderId ?? null,
      };
    });
    const asks = this._sortedAskPrices().slice(0, depth).map((p) => {
      const q = this.asks.get(p) ?? [];
      return {
        price: p,
        orderCount: q.length,
        totalQuantity: q.reduce((acc, o) => acc + o.remainingQty, 0n),
        headOrderId: q[0]?.orderId ?? null,
      };
    });
    const digest = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          symbol: this.symbol,
          bids: bids.map((b) => [b.price.toString(), b.totalQuantity.toString(), b.headOrderId]),
          asks: asks.map((a) => [a.price.toString(), a.totalQuantity.toString(), a.headOrderId]),
        }),
      )
      .digest('hex');

    return {
      symbol: this.symbol,
      bestBid: this.getBestBid(),
      bestAsk: this.getBestAsk(),
      bids,
      asks,
      makerFeesCollected: this.makerFeesCollected,
      takerFeesCollected: this.takerFeesCollected,
      totalBaseVolume: this.totalBaseVolume,
      totalQuoteVolume: this.totalQuoteVolume,
      bookCommitmentSha256: digest,
    };
  }
}
