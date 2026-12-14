/**
 * PROVADIA v39.0.0-rc1 — Reg #30 Bidirectional Unit-Safe Solana Quote Guard
 * Pure ES Module (Browser + Node.js, zero external dependencies, $0.00 spend).
 *
 * Enforces:
 *  - Canonical File 195 Solana Token-2022 mint & pool identity (case-sensitive).
 *  - Exact BigInt unit conversion: 0.1 SOL === 100_000_000n lamports (9 dec),
 *    PROVADIA Token-2022 (6 dec). Zero IEEE-754 float drift.
 *  - Bidirectional BUY (SOL -> PROVADIA) and SELL (PROVADIA -> SOL).
 *  - Rejection of conflicting params (amountUi vs amountRaw, side vs mints).
 *  - Rejection of impossible outputs (>= reserve, > max supply, <= 0, > impact cap).
 *  - Rejection of stale or missing reserve snapshots.
 *  - Hard lock: estimates NEVER enable signing (`signAllowed: false` frozen).
 */

export const CANONICAL_SOLANA_POOL_SPEC = Object.freeze({
  solMint: 'So11111111111111111111111111111111111111112',
  provadiaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  poolAddress: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  solDecimals: 9,
  provadiaDecimals: 6,
  provadiaMaxSupplyBase: 1_000_000_000n * 1_000_000n, // 1,000,000,000 PROVADIA (6 dec)
  defaultFeeBps: 25,
  defaultMaxStaleMs: 120_000,
  defaultMaxFutureSkewMs: 30_000,
  defaultMaxPriceImpactPct: 50.0,
});

function pow10BigInt(decimals) {
  return 10n ** BigInt(decimals);
}

/**
 * Exact decimal string / number -> BigInt base units converter (zero float multiplication).
 */
export function uiToBaseUnitsBigInt(value, decimals) {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    return { ok: false, code: 'ERR_INVALID_DECIMALS', message: `Invalid decimals: ${decimals}` };
  }
  if (value === null || value === undefined || value === '') {
    return { ok: false, code: 'ERR_MISSING_AMOUNT', message: 'Amount is required.' };
  }
  if (typeof value === 'number' && !Number.isFinite(value)) {
    return { ok: false, code: 'ERR_NON_FINITE_AMOUNT', message: 'Amount must be finite.' };
  }
  const rawStr = typeof value === 'number' ? value.toFixed(decimals + 4).replace(/\.?0+$/, '') : String(value).trim();
  if (!/^\d+(?:\.\d+)?$/.test(rawStr)) {
    return { ok: false, code: 'ERR_INVALID_AMOUNT_FORMAT', message: `Amount must be a positive decimal: "${value}"` };
  }
  const [intPart, fracPart = ''] = rawStr.split('.');
  const trimmedFrac = fracPart.replace(/0+$/, '');
  if (trimmedFrac.length > decimals) {
    return {
      ok: false,
      code: 'ERR_EXCESSIVE_DECIMAL_PRECISION',
      message: `Amount "${value}" exceeds ${decimals} decimal places.`,
    };
  }
  const paddedFrac = trimmedFrac.padEnd(decimals, '0');
  const baseUnits = BigInt(intPart) * pow10BigInt(decimals) + BigInt(paddedFrac || '0');
  if (baseUnits <= 0n) {
    return { ok: false, code: 'ERR_NON_POSITIVE_AMOUNT', message: 'Amount must be greater than zero.' };
  }
  return { ok: true, baseUnits };
}

export function parseStrictBaseUnits(value) {
  if (typeof value === 'bigint') {
    return value > 0n
      ? { ok: true, baseUnits: value }
      : { ok: false, code: 'ERR_NON_POSITIVE_AMOUNT', message: 'Base units must be > 0.' };
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || !Number.isSafeInteger(value) || value <= 0) {
      return { ok: false, code: 'ERR_INVALID_BASE_UNITS', message: 'Base units must be a positive safe integer.' };
    }
    return { ok: true, baseUnits: BigInt(value) };
  }
  const s = String(value ?? '').trim();
  if (!/^\d+$/.test(s)) {
    return { ok: false, code: 'ERR_INVALID_BASE_UNITS', message: `Base units must be an integer string: "${value}"` };
  }
  const bi = BigInt(s);
  if (bi <= 0n) {
    return { ok: false, code: 'ERR_NON_POSITIVE_AMOUNT', message: 'Base units must be > 0.' };
  }
  return { ok: true, baseUnits: bi };
}

export function baseUnitsToUiString(baseUnits, decimals) {
  const bi = BigInt(baseUnits);
  const scale = pow10BigInt(decimals);
  const whole = bi / scale;
  const frac = (bi % scale).toString().padStart(decimals, '0').replace(/0+$/, '');
  return frac ? `${whole.toString()}.${frac}` : whole.toString();
}

export function validatePoolReserveSnapshot(snapshot, nowMs = Date.now(), options = {}) {
  const maxStaleMs = options.maxStaleMs ?? CANONICAL_SOLANA_POOL_SPEC.defaultMaxStaleMs;
  const maxFutureSkewMs = options.maxFutureSkewMs ?? CANONICAL_SOLANA_POOL_SPEC.defaultMaxFutureSkewMs;
  if (!snapshot || typeof snapshot !== 'object') {
    return { ok: false, code: 'ERR_MISSING_RESERVE_SNAPSHOT', message: 'Pool reserve snapshot is missing.' };
  }
  if (snapshot.poolAddress !== CANONICAL_SOLANA_POOL_SPEC.poolAddress) {
    return { ok: false, code: 'ERR_UNSUPPORTED_POOL_ADDRESS', message: `Pool address mismatch: ${snapshot.poolAddress}` };
  }
  if (snapshot.provadiaMint !== CANONICAL_SOLANA_POOL_SPEC.provadiaMint) {
    return { ok: false, code: 'ERR_UNSUPPORTED_MINT', message: `Mint mismatch: ${snapshot.provadiaMint}` };
  }
  const ts = Date.parse(snapshot.updatedAtUtc || '');
  if (!Number.isFinite(ts)) {
    return { ok: false, code: 'ERR_STALE_RESERVE_SNAPSHOT', message: 'Reserve snapshot missing valid updatedAtUtc.' };
  }
  const ageMs = nowMs - ts;
  if (ageMs < -maxFutureSkewMs) {
    return { ok: false, code: 'ERR_FUTURE_RESERVE_TIMESTAMP', message: 'Reserve snapshot timestamp is in the future.' };
  }
  if (ageMs > maxStaleMs) {
    return { ok: false, code: 'ERR_STALE_RESERVE_SNAPSHOT', message: `Reserve snapshot stale (${ageMs}ms > ${maxStaleMs}ms).` };
  }
  const rSol = parseStrictBaseUnits(snapshot.reserveSolLamports);
  const rPrv = parseStrictBaseUnits(snapshot.reserveProvadiaBase);
  if (!rSol.ok || !rPrv.ok) {
    return { ok: false, code: 'ERR_INVALID_RESERVE_STATE', message: 'Pool reserves must be positive integer base units.' };
  }
  if (rPrv.baseUnits > CANONICAL_SOLANA_POOL_SPEC.provadiaMaxSupplyBase) {
    return { ok: false, code: 'ERR_INVALID_RESERVE_STATE', message: 'Reserve PROVADIA exceeds total supply.' };
  }
  return { ok: true, ageMs: Math.max(0, ageMs), reserveSolLamports: rSol.baseUnits, reserveProvadiaBase: rPrv.baseUnits };
}

export function validateQuoteRequest(req = {}) {
  const side = String(req.side || '').toUpperCase();
  if (side !== 'BUY_PROVADIA' && side !== 'SELL_PROVADIA') {
    return { ok: false, code: 'ERR_INVALID_SIDE', message: `Unsupported side: ${req.side}` };
  }
  const isBuy = side === 'BUY_PROVADIA';
  const expectedInMint = isBuy ? CANONICAL_SOLANA_POOL_SPEC.solMint : CANONICAL_SOLANA_POOL_SPEC.provadiaMint;
  const expectedOutMint = isBuy ? CANONICAL_SOLANA_POOL_SPEC.provadiaMint : CANONICAL_SOLANA_POOL_SPEC.solMint;
  const decimalsIn = isBuy ? CANONICAL_SOLANA_POOL_SPEC.solDecimals : CANONICAL_SOLANA_POOL_SPEC.provadiaDecimals;
  const decimalsOut = isBuy ? CANONICAL_SOLANA_POOL_SPEC.provadiaDecimals : CANONICAL_SOLANA_POOL_SPEC.solDecimals;

  if (req.inputMint !== undefined && req.inputMint !== expectedInMint) {
    return { ok: false, code: 'ERR_CONFLICTING_SIDE_AND_MINTS', message: `inputMint does not match side ${side}.` };
  }
  if (req.outputMint !== undefined && req.outputMint !== expectedOutMint) {
    return { ok: false, code: 'ERR_CONFLICTING_SIDE_AND_MINTS', message: `outputMint does not match side ${side}.` };
  }
  if (req.poolAddress !== undefined && req.poolAddress !== CANONICAL_SOLANA_POOL_SPEC.poolAddress) {
    return { ok: false, code: 'ERR_UNSUPPORTED_POOL_ADDRESS', message: 'Pool address does not match File 195.' };
  }

  const slippageBps = req.slippageBps === undefined ? 100 : Number(req.slippageBps);
  if (!Number.isInteger(slippageBps) || slippageBps < 1 || slippageBps > 5000) {
    return { ok: false, code: 'ERR_INVALID_SLIPPAGE_BPS', message: 'slippageBps must be an integer in [1, 5000].' };
  }

  const hasUi = req.amountUi !== undefined && req.amountUi !== null && req.amountUi !== '';
  const rawCandidate = req.amountBaseUnits ?? req.amountLamports ?? req.amountRaw;
  const hasRaw = rawCandidate !== undefined && rawCandidate !== null && rawCandidate !== '';

  if (!hasUi && !hasRaw) {
    return { ok: false, code: 'ERR_MISSING_AMOUNT', message: 'Provide amountUi or amountBaseUnits.' };
  }
  if (req.amountLamports !== undefined && !isBuy) {
    return { ok: false, code: 'ERR_CONFLICTING_AMOUNT_UNITS', message: 'amountLamports is only valid for BUY_PROVADIA (SOL input).' };
  }

  let parsedUi = null;
  let parsedRaw = null;
  if (hasUi) {
    parsedUi = uiToBaseUnitsBigInt(req.amountUi, decimalsIn);
    if (!parsedUi.ok) return parsedUi;
  }
  if (hasRaw) {
    parsedRaw = parseStrictBaseUnits(rawCandidate);
    if (!parsedRaw.ok) return parsedRaw;
  }
  if (parsedUi && parsedRaw && parsedUi.baseUnits !== parsedRaw.baseUnits) {
    return {
      ok: false,
      code: 'ERR_CONFLICTING_AMOUNT_UNITS',
      message: `Contradictory inputs: amountUi (${parsedUi.baseUnits}) !== amountBaseUnits (${parsedRaw.baseUnits}).`,
    };
  }

  const amountInBase = (parsedUi || parsedRaw).baseUnits;
  return {
    ok: true,
    side,
    isBuy,
    inputMint: expectedInMint,
    outputMint: expectedOutMint,
    decimalsIn,
    decimalsOut,
    amountInBase,
    amountInUi: baseUnitsToUiString(amountInBase, decimalsIn),
    slippageBps,
  };
}

/**
 * Constant-product (x * y = k) bidirectional estimate. ALWAYS returns signAllowed: false.
 */
export function computeUnitSafeSolanaQuote(req, reserveSnapshot, options = {}) {
  const nowMs = options.nowMs ?? Date.now();
  const vReq = validateQuoteRequest(req);
  if (!vReq.ok) {
    return Object.freeze({ ok: false, signAllowed: false, isEstimate: true, ...vReq });
  }
  const vRes = validatePoolReserveSnapshot(reserveSnapshot, nowMs, options);
  if (!vRes.ok) {
    return Object.freeze({ ok: false, signAllowed: false, isEstimate: true, ...vRes });
  }

  const feeBps = BigInt(options.feeBps ?? CANONICAL_SOLANA_POOL_SPEC.defaultFeeBps);
  const reserveIn = vReq.isBuy ? vRes.reserveSolLamports : vRes.reserveProvadiaBase;
  const reserveOut = vReq.isBuy ? vRes.reserveProvadiaBase : vRes.reserveSolLamports;

  const amountInAfterFee = (vReq.amountInBase * (10000n - feeBps)) / 10000n;
  if (amountInAfterFee <= 0n) {
    return Object.freeze({
      ok: false,
      signAllowed: false,
      isEstimate: true,
      code: 'ERR_OUTPUT_DUST_ZERO',
      message: 'Input amount too small after AMM fee.',
    });
  }

  const amountOutBase = (reserveOut * amountInAfterFee) / (reserveIn + amountInAfterFee);
  if (amountOutBase <= 0n) {
    return Object.freeze({
      ok: false,
      signAllowed: false,
      isEstimate: true,
      code: 'ERR_OUTPUT_DUST_ZERO',
      message: 'Quoted output rounds to 0 base units.',
    });
  }
  if (amountOutBase >= reserveOut) {
    return Object.freeze({
      ok: false,
      signAllowed: false,
      isEstimate: true,
      code: 'ERR_IMPOSSIBLE_OUTPUT_EXCEEDS_RESERVE',
      message: 'Quoted output cannot meet or exceed pool reserve.',
    });
  }
  if (vReq.isBuy && amountOutBase > CANONICAL_SOLANA_POOL_SPEC.provadiaMaxSupplyBase) {
    return Object.freeze({
      ok: false,
      signAllowed: false,
      isEstimate: true,
      code: 'ERR_IMPOSSIBLE_OUTPUT_EXCEEDS_SUPPLY',
      message: 'Quoted PROVADIA output exceeds total token supply.',
    });
  }

  const impactPct = (Number(vReq.amountInBase) / (Number(reserveIn) + Number(vReq.amountInBase))) * 100;
  const maxImpactPct = options.maxPriceImpactPct ?? CANONICAL_SOLANA_POOL_SPEC.defaultMaxPriceImpactPct;
  if (!Number.isFinite(impactPct) || impactPct > maxImpactPct) {
    return Object.freeze({
      ok: false,
      signAllowed: false,
      isEstimate: true,
      code: 'ERR_EXCESSIVE_PRICE_IMPACT',
      priceImpactPct: Number(impactPct.toFixed(4)),
      message: `Price impact ${impactPct.toFixed(2)}% exceeds safety cap ${maxImpactPct}%.`,
    });
  }

  const minOutBase = (amountOutBase * BigInt(10000 - vReq.slippageBps)) / 10000n;
  return Object.freeze({
    ok: true,
    mode: 'CONSTANT_PRODUCT_RESERVE_ESTIMATE',
    isEstimate: true,
    signAllowed: false, // NON-NEGOTIABLE: Estimates NEVER enable wallet signing
    signingBlockedReason: 'ESTIMATE_ONLY_NEVER_ENABLES_SIGNING',
    side: vReq.side,
    poolAddress: CANONICAL_SOLANA_POOL_SPEC.poolAddress,
    inputMint: vReq.inputMint,
    outputMint: vReq.outputMint,
    decimalsIn: vReq.decimalsIn,
    decimalsOut: vReq.decimalsOut,
    inAmountBase: vReq.amountInBase.toString(),
    inAmountUi: vReq.amountInUi,
    outAmountBase: amountOutBase.toString(),
    outAmountUi: baseUnitsToUiString(amountOutBase, vReq.decimalsOut),
    minOutAmountBase: minOutBase.toString(),
    minOutAmountUi: baseUnitsToUiString(minOutBase, vReq.decimalsOut),
    priceImpactPct: Number(impactPct.toFixed(4)),
    reserveAgeMs: vRes.ageMs,
  });
}

/**
 * Gatekeeper for live proxy quotes before enabling Phantom signing button.
 */
export function validateProxyQuoteForSigning(proxyPayload, req, reserveSnapshot, options = {}) {
  const nowMs = options.nowMs ?? Date.now();
  const vReq = validateQuoteRequest(req);
  if (!vReq.ok) return Object.freeze({ ok: false, signAllowed: false, ...vReq });
  const vRes = validatePoolReserveSnapshot(reserveSnapshot, nowMs, options);
  if (!vRes.ok) return Object.freeze({ ok: false, signAllowed: false, ...vRes });

  if (!proxyPayload || proxyPayload.isEstimate === true || proxyPayload.mode === 'RESERVE_SPOT_ESTIMATE' || !proxyPayload.quote) {
    return Object.freeze({
      ok: false,
      signAllowed: false,
      code: 'ERR_ESTIMATE_CANNOT_ENABLE_SIGNING',
      message: 'Reserve estimates cannot enable wallet signing.',
    });
  }
  const q = proxyPayload.quote;
  if (q.inputMint !== vReq.inputMint || q.outputMint !== vReq.outputMint) {
    return Object.freeze({ ok: false, signAllowed: false, code: 'ERR_QUOTE_MINT_MISMATCH', message: 'Proxy quote mints do not match request.' });
  }
  const inParsed = parseStrictBaseUnits(q.inAmount);
  const outParsed = parseStrictBaseUnits(q.outAmount);
  if (!inParsed.ok || inParsed.baseUnits !== vReq.amountInBase) {
    return Object.freeze({ ok: false, signAllowed: false, code: 'ERR_QUOTE_INPUT_MISMATCH', message: 'Proxy quote inAmount disagrees with requested base units.' });
  }
  const reserveOut = vReq.isBuy ? vRes.reserveProvadiaBase : vRes.reserveSolLamports;
  if (!outParsed.ok || outParsed.baseUnits >= reserveOut) {
    return Object.freeze({ ok: false, signAllowed: false, code: 'ERR_IMPOSSIBLE_OUTPUT_EXCEEDS_RESERVE', message: 'Proxy quote output is impossible vs pool reserve.' });
  }
  if (vReq.isBuy && outParsed.baseUnits > CANONICAL_SOLANA_POOL_SPEC.provadiaMaxSupplyBase) {
    return Object.freeze({ ok: false, signAllowed: false, code: 'ERR_IMPOSSIBLE_OUTPUT_EXCEEDS_SUPPLY', message: 'Proxy quote output exceeds total token supply.' });
  }
  if (!Array.isArray(q.routePlan) || q.routePlan.length === 0) {
    return Object.freeze({ ok: false, signAllowed: false, code: 'ERR_MISSING_ROUTE_PLAN', message: 'Proxy quote missing verifiable routePlan.' });
  }
  const quoteTs = Date.parse(proxyPayload.fetchedAtUtc || '');
  if (!Number.isFinite(quoteTs) || nowMs - quoteTs > (options.maxQuoteAgeMs ?? 60_000)) {
    return Object.freeze({ ok: false, signAllowed: false, code: 'ERR_STALE_PROXY_QUOTE', message: 'Proxy quote is stale; re-fetch required.' });
  }
  return Object.freeze({
    ok: true,
    signAllowed: true,
    isEstimate: false,
    inAmountBase: inParsed.baseUnits.toString(),
    outAmountBase: outParsed.baseUnits.toString(),
    outAmountUi: baseUnitsToUiString(outParsed.baseUnits, vReq.decimalsOut),
  });
}
