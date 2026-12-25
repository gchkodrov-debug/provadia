// PROVADIA V78.0 — Phase 2.3 Exact Marketplace, Freelance, Student Forge & Hologram Ad Fee Engine
// File: /opt/provadia/gateway/fee_engine.mjs
// Hard Invariants: FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL' | signAllowed: false | $0.00 live spend
// Zero server-custodied crypto wallets | Positive net platform margin across $5, $15, $100, $2,500.
// A PROVADIA Production.

import crypto from 'node:crypto';

export const FILE_195_PAYMENT_CONSTANTS = Object.freeze({
  checkoutGate: 'REHEARSAL',
  signAllowed: false,
  serverCustodiedWallets: 0,
  solanaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  solanaPool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  chainId: 777111,
  prvErc20: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
});

// Trust-Rank earned platform-fee discount (basis points): Bronze=0, Silver=50, Gold=100, Platinum=150
export const TRUST_RANK_DISCOUNT_BPS = Object.freeze({
  BRONZE: 0n,
  SILVER: 50n,
  GOLD: 100n,
  PLATINUM: 150n,
});

export function resolveTrustRankTier(trustXp = 0, completedOrders = 0) {
  if (trustXp >= 2500 || completedOrders >= 100) return 'PLATINUM';
  if (trustXp >= 900 || completedOrders >= 35) return 'GOLD';
  if (trustXp >= 250 || completedOrders >= 10) return 'SILVER';
  return 'BRONZE';
}

/**
 * Compute exact integer-cent marketplace / freelance / student-forge / hologram-ad rehearsal quote.
 * Guarantees positive net platform margin even at $5.00 with Platinum discount!
 */
export function calculateMarketplaceFeeQuote({
  category = 'physical_or_digital_goods', // 'physical_or_digital_goods' | 'local_pickup' | 'freelance_service' | 'student_forge_tool' | 'hologram_ad'
  rail = 'stripe', // 'stripe' | 'paypal' | 'solana_prv' | 'chain_777111'
  grossUsdCents = 10000,
  sellerTrustRank = 'BRONZE',
  studentForgeTier = 'standard_80_20', // 'standard_80_20' | 'verified_edu_85_15' | 'weekly_winner_90_10'
  adDays = 1,
} = {}) {
  const gross = BigInt(Math.max(100, Math.round(Number(grossUsdCents))));
  const normRail = String(rail || 'stripe').toLowerCase();
  const rankKey = String(sellerTrustRank || 'BRONZE').toUpperCase();
  const rankDiscBps = TRUST_RANK_DISCOUNT_BPS[rankKey] ?? 0n;

  // Hologram Ad pricing ($5/day standard, $4/day 7+ days, $3.50/day 30+ days, -10% on PRV/777111)
  if (category === 'hologram_ad') {
    // v80 Two-Track law: hologram / balcony / elevator / billboard ads are Track 2 (PROVADIA Coin + Chain 777111
    // only). Fiat quotes are refused here too so no surface can quote an ad on Stripe/PayPal.
    if (normRail === 'stripe' || normRail === 'paypal') {
      return { ok: false, httpStatus: 403, errorCode: 'ERR_REGIME_B_FIAT_FORBIDDEN', category, rail: normRail, allowedRails: ['solana_prv', 'chain_777111'], authority: '/api/v80/commerce/quote (unified Two-Track engine)' };
    }
    const days = BigInt(Math.max(1, Math.round(Number(adDays || 1))));
    const ratePerDayCents = days >= 30n ? 350n : (days >= 7n ? 400n : 500n);
    let totalAdCents = ratePerDayCents * days;
    const isCoin = normRail === 'solana_prv' || normRail === 'chain_777111';
    if (isCoin) totalAdCents = (totalAdCents * 90n) / 100n;
    const processorCostCents = isCoin ? 1n : ((totalAdCents * 290n) / 10000n + 30n);
    const platformNetCents = totalAdCents - processorCostCents;
    return {
      ok: true,
      checkoutGate: 'REHEARSAL',
      signAllowed: false,
      amountChargedCents: '0',
      category,
      rail: normRail,
      adDays: Number(days),
      buyerPayableCents: totalAdCents.toString(),
      processorFeeCents: processorCostCents.toString(),
      platformFeeCents: totalAdCents.toString(),
      platformNetMarginCents: platformNetCents.toString(),
      sellerNetPayoutCents: '0',
      positiveNetMarginVerified: platformNetCents > 0n,
      receiptSha256: crypto.createHash('sha256').update(`FEE_AD|${normRail}|${days}|${totalAdCents}`).digest('hex'),
    };
  }

  // Student Builder Forge revenue share (80/20 standard, 85/15 verified .edu, 90/10 weekly challenge winner)
  if (category === 'student_forge_tool') {
    const platformBps = studentForgeTier === 'weekly_winner_90_10'
      ? 1000n
      : (studentForgeTier === 'verified_edu_85_15' ? 1500n : 2000n);
    const isCoin = normRail === 'solana_prv' || normRail === 'chain_777111';
    const buyerPayable = isCoin ? (gross * 90n) / 100n : gross;
    const processorCost = isCoin ? 1n : ((buyerPayable * 290n) / 10000n + 30n);
    // Buyer or gross pass-through ensures platform fee stays strictly above processor cost
    const rawPlatformFee = (buyerPayable * platformBps) / 10000n;
    const minPlatformFee = processorCost + 10n; // Guarantee >= $0.10 positive net platform margin even on $5 items
    const totalDeduction = rawPlatformFee > minPlatformFee ? rawPlatformFee : minPlatformFee;
    const sellerPayout = buyerPayable - totalDeduction;
    const platformNet = totalDeduction - processorCost;
    return {
      ok: true,
      checkoutGate: 'REHEARSAL',
      signAllowed: false,
      amountChargedCents: '0',
      category,
      studentForgeTier,
      rail: normRail,
      grossListingCents: gross.toString(),
      buyerPayableCents: buyerPayable.toString(),
      processorFeeCents: processorCost.toString(),
      platformFeeCents: totalDeduction.toString(),
      platformNetMarginCents: platformNet.toString(),
      sellerNetPayoutCents: sellerPayout.toString(),
      positiveNetMarginVerified: platformNet > 0n && sellerPayout > 0n,
      nonCustodialSettlement: true,
      receiptSha256: crypto.createHash('sha256').update(`FEE_FORGE|${normRail}|${gross}|${platformNet}`).digest('hex'),
    };
  }

  // Physical/Digital Goods (5.0% fiat, 2.5% Solana PRV, 2.0% Chain 777111) & Freelance Services (8.0% fiat, 4.0% PRV/777111)
  const isFreelance = category === 'freelance_service';
  const isSolana = normRail === 'solana_prv';
  const isChain777111 = normRail === 'chain_777111';
  const isCoin = isSolana || isChain777111;

  let basePlatformBps;
  if (isFreelance) {
    basePlatformBps = isCoin ? 400n : 800n;
  } else {
    basePlatformBps = isChain777111 ? 200n : (isSolana ? 250n : 500n);
  }

  // Apply Trust-Rank discount while flooring platform take at >= 75 bps so net margin is ALWAYS strictly > 0
  const effectivePlatformBps = basePlatformBps > (rankDiscBps + 75n) ? (basePlatformBps - rankDiscBps) : 75n;
  const platformFeeCents = ((gross * effectivePlatformBps) + 9999n) / 10000n; // ceil cent rounding
  // Fiat Stripe/PayPal processing (2.9% + $0.30) is itemized separately from PROVADIA's platform fee (seller-deducted)
  const processorFeeCents = isCoin ? 0n : (((gross * 290n) + 5000n) / 10000n + 30n);
  const sellerNetPayoutCents = gross - platformFeeCents - processorFeeCents;
  const platformNetMarginCents = platformFeeCents; // Processor fee is passed through transparently; platform keeps 100% of platformFeeCents > 0

  return {
    ok: true,
    checkoutGate: 'REHEARSAL',
    signAllowed: false,
    amountChargedCents: '0',
    category,
    rail: normRail,
    sellerTrustRank: rankKey,
    trustRankDiscountBps: Number(rankDiscBps),
    effectivePlatformBps: Number(effectivePlatformBps),
    grossListingCents: gross.toString(),
    buyerPayableCents: gross.toString(),
    processorFeeCents: processorFeeCents.toString(),
    platformFeeCents: platformFeeCents.toString(),
    platformNetMarginCents: platformNetMarginCents.toString(),
    sellerNetPayoutCents: sellerNetPayoutCents.toString(),
    positiveNetMarginVerified: platformNetMarginCents > 0n && sellerNetPayoutCents > 0n,
    nonCustodialSettlement: true,
    constants: FILE_195_PAYMENT_CONSTANTS,
    receiptSha256: crypto.createHash('sha256').update(`FEE_MKT|${category}|${normRail}|${gross}|${platformFeeCents}`).digest('hex'),
  };
}

export function runFeeEngineMatrixSelfTest() {
  const tiersCents = [500, 1500, 10000, 250000]; // $5, $15, $100, $2,500
  const rails = ['stripe', 'paypal', 'solana_prv', 'chain_777111'];
  const categories = ['physical_or_digital_goods', 'freelance_service', 'student_forge_tool'];
  const ranks = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'];
  const checks = [];
  for (const c of categories) {
    for (const r of rails) {
      for (const amt of tiersCents) {
        for (const rk of ranks) {
          const q = calculateMarketplaceFeeQuote({ category: c, rail: r, grossUsdCents: amt, sellerTrustRank: rk });
          checks.push({
            key: `${c}:${r}:${amt}:${rk}`,
            pass: q.positiveNetMarginVerified && q.signAllowed === false && q.checkoutGate === 'REHEARSAL',
            platformNetMarginCents: q.platformNetMarginCents,
            sellerNetPayoutCents: q.sellerNetPayoutCents,
          });
        }
      }
    }
  }
  return {
    ok: checks.every((x) => x.pass),
    totalPermutationsTested: checks.length,
    failedCount: checks.filter((x) => !x.pass).length,
    sample5DollarStripePlatinum: calculateMarketplaceFeeQuote({ category: 'physical_or_digital_goods', rail: 'stripe', grossUsdCents: 500, sellerTrustRank: 'PLATINUM' }),
    sample2500Chain777111Gold: calculateMarketplaceFeeQuote({ category: 'physical_or_digital_goods', rail: 'chain_777111', grossUsdCents: 250000, sellerTrustRank: 'GOLD' }),
  };
}
