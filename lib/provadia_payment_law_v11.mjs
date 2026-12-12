/**
 * PROVADIA Civilization v11.0.0-rc1 — Constitutional Payment Law Engine (File 174 & PCN-0131)
 *
 * Enforces the exact checkout payment rules across all 29 PROVADIA towns:
 *   1. Non-software items (`property`, `deed`, `service`, `agora`, `w16_service`, `craft`,
 *      and any other non-software/in-world item or mixed cart):
 *        -> PROVADIA Coin ONLY! PayPal, Stripe, eBay, and all fiat rails are HARD-BLOCKED.
 *   2. Direct first-party `software` items (note: software product shelves remain intentionally
 *      EMPTY per File 183 until Founder George releases house products):
 *        -> Exactly 3 permitted checkout methods:
 *           - PayPal (`paypal`) at base USD price
 *           - Stripe (`stripe`) at base USD price
 *           - PROVADIA Coin (`provadia_coin`) with automatic 10% OFF (`coinUsd = baseUsdPrice * 0.90`)
 *        -> eBay remains HARD-BLOCKED everywhere pending qualification.
 *   3. Testnet / simulation accounting only — zero live mainnet charge, zero live Solana mutation.
 */

export const PAYMENT_LAW_RULES = Object.freeze({
  version: '11.0.0-rc1',
  governingReferences: Object.freeze(['FILE_174_PAYMENT_LAW', 'FILE_183_EMPTY_SOFTWARE_SHELVES', 'PCN_0131_NATIVE_CURRENCY_LAW']),
  softwareCategory: 'software',
  nonSoftwareCoinOnlyCategories: Object.freeze([
    'property',
    'deed',
    'service',
    'agora',
    'w16_service',
    'craft',
  ]),
  softwareAllowedMethods: Object.freeze(['paypal', 'stripe', 'provadia_coin']),
  nonSoftwareAllowedMethods: Object.freeze(['provadia_coin']),
  blockedMethodsEverywhere: Object.freeze(['ebay']),
  softwareProvadiaCoinDiscountPct: 10,
  softwareProvadiaCoinMultiplier: 0.90,
  nonSoftwareDiscountPct: 0,
  softwareProductShelvesEmptyPerFile183: true,
  networkScope: 'TESTNET_AND_SIMULATION_ONLY_ZERO_LIVE_PAYMENT',
  summary:
    'File 174 Payment Law: All non-software items (property, deed, service, agora, w16_service, craft) settle in PROVADIA Coin ONLY (PayPal & Stripe hard-blocked). Direct first-party software allows 3 methods: PayPal, Stripe, and PROVADIA Coin with automatic 10% OFF (coinUsd = baseUsdPrice * 0.90). eBay is hard-blocked everywhere.',
});

const METHOD_ALIASES = Object.freeze({
  provadia: 'provadia_coin',
  prv: 'provadia_coin',
  coin: 'provadia_coin',
  provadia_coin: 'provadia_coin',
  'provadia coin': 'provadia_coin',
  paypal: 'paypal',
  stripe: 'stripe',
  ebay: 'ebay',
});

const NON_SOFTWARE_SET = new Set(PAYMENT_LAW_RULES.nonSoftwareCoinOnlyCategories);

function roundUsd(n) {
  return Number(Number(n).toFixed(2));
}

function roundPrv(n) {
  return Number(Number(n).toFixed(6));
}

function normalizeCategory(itemCategory) {
  return String(itemCategory || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
}

function normalizeMethod(selectedMethod) {
  const raw = String(selectedMethod || 'provadia_coin').trim().toLowerCase().replace(/[\s-]+/g, '_');
  return METHOD_ALIASES[raw] || raw;
}

/**
 * Evaluates a checkout request strictly under File 174 Payment Law.
 *
 * @param {object} params
 * @param {string} params.itemCategory - 'software' | 'property' | 'deed' | 'service' | 'agora' | 'w16_service' | 'craft'
 * @param {number} params.baseUsdPrice - Positive authoritative USD reference price
 * @param {number} [params.prvPerUsd=10] - Testnet/reference PRV tokens per 1 USD (must be > 0)
 * @param {string} [params.selectedMethod='provadia_coin'] - 'provadia_coin' | 'paypal' | 'stripe'
 */
export function evaluateCheckoutPaymentLaw({
  itemCategory,
  baseUsdPrice,
  prvPerUsd = 10,
  selectedMethod = 'provadia_coin',
} = {}) {
  const category = normalizeCategory(itemCategory);
  const method = normalizeMethod(selectedMethod);
  const baseUsd = Number(baseUsdPrice);
  const ratePrvPerUsd = Number(prvPerUsd);

  if (!category) {
    return {
      allowed: false,
      reasonCode: 'MISSING_ITEM_CATEGORY',
      reason: 'itemCategory is required (software, property, deed, service, agora, w16_service, or craft).',
      livePaymentExecuted: false,
    };
  }
  if (!Number.isFinite(baseUsd) || baseUsd <= 0) {
    return {
      allowed: false,
      itemCategory: category,
      selectedMethod: method,
      reasonCode: 'INVALID_BASE_USD_PRICE',
      reason: 'baseUsdPrice must be a finite positive number.',
      livePaymentExecuted: false,
    };
  }
  if (!Number.isFinite(ratePrvPerUsd) || ratePrvPerUsd <= 0) {
    return {
      allowed: false,
      itemCategory: category,
      selectedMethod: method,
      reasonCode: 'INVALID_PRV_EXCHANGE_RATE',
      reason: 'prvPerUsd must be a finite positive number.',
      livePaymentExecuted: false,
    };
  }

  const isSoftware = category === PAYMENT_LAW_RULES.softwareCategory;
  const isKnownNonSoftware = NON_SOFTWARE_SET.has(category);
  const effectiveIsNonSoftware = !isSoftware;

  const baseUsdRounded = roundUsd(baseUsd);
  const coinUsd = isSoftware ? roundUsd(baseUsd * PAYMENT_LAW_RULES.softwareProvadiaCoinMultiplier) : baseUsdRounded;
  const savingsUsd = isSoftware ? roundUsd(baseUsdRounded - coinUsd) : 0;
  const coinPrvAmount = roundPrv(coinUsd * ratePrvPerUsd);

  const allowedMethods = isSoftware
    ? [...PAYMENT_LAW_RULES.softwareAllowedMethods]
    : [...PAYMENT_LAW_RULES.nonSoftwareAllowedMethods];

  const checkoutOptions = isSoftware
    ? [
        {
          method: 'paypal',
          label: 'PayPal',
          allowed: true,
          discountPct: 0,
          usdDue: baseUsdRounded,
          prvDue: 0,
        },
        {
          method: 'stripe',
          label: 'Stripe',
          allowed: true,
          discountPct: 0,
          usdDue: baseUsdRounded,
          prvDue: 0,
        },
        {
          method: 'provadia_coin',
          label: 'PROVADIA Coin (10% OFF)',
          allowed: true,
          discountPct: 10,
          usdDue: coinUsd,
          savingsUsd,
          prvDue: coinPrvAmount,
        },
      ]
    : [
        {
          method: 'provadia_coin',
          label: 'PROVADIA Coin (Required by Law)',
          allowed: true,
          discountPct: 0,
          usdDue: coinUsd,
          savingsUsd: 0,
          prvDue: coinPrvAmount,
        },
      ];

  // Hard-block eBay everywhere
  if (method === 'ebay') {
    return {
      allowed: false,
      itemCategory: category,
      categoryClass: isSoftware ? 'SOFTWARE' : 'NON_SOFTWARE',
      selectedMethod: method,
      allowedMethods,
      blockedMethods: ['ebay', ...(effectiveIsNonSoftware ? ['paypal', 'stripe'] : [])],
      baseUsdPrice: baseUsdRounded,
      coinUsd,
      prvPerUsd: ratePrvPerUsd,
      prvAmount: coinPrvAmount,
      discountPct: isSoftware ? 10 : 0,
      reasonCode: 'UNAPPROVED_CHANNEL_EBAY_BLOCKED',
      reason: 'eBay is hard-blocked across all PROVADIA categories pending qualification.',
      checkoutOptions,
      lawReference: 'FILE_174_PAYMENT_LAW / PCN-0131',
      livePaymentExecuted: false,
    };
  }

  // Non-software items: strictly PROVADIA Coin ONLY (PayPal & Stripe hard-blocked!)
  if (effectiveIsNonSoftware) {
    if (method !== 'provadia_coin') {
      const blockedLabel = method === 'paypal' ? 'PayPal' : (method === 'stripe' ? 'Stripe' : method);
      return {
        allowed: false,
        itemCategory: category,
        knownNonSoftwareCategory: isKnownNonSoftware,
        categoryClass: 'NON_SOFTWARE',
        selectedMethod: method,
        allowedMethods,
        blockedMethods: ['paypal', 'stripe', 'ebay'],
        baseUsdPrice: baseUsdRounded,
        coinUsd,
        prvPerUsd: ratePrvPerUsd,
        prvAmount: coinPrvAmount,
        discountPct: 0,
        reasonCode: 'PROVADIA_COIN_ONLY_NON_SOFTWARE',
        reason: `File 174 Payment Law & PCN-0131: Non-software category "${category}" accepts PROVADIA Coin ONLY. "${blockedLabel}" is hard-blocked for property, deed, service, agora, w16_service, craft, and all other non-software items.`,
        checkoutOptions,
        lawReference: 'FILE_174_PAYMENT_LAW / PCN-0131',
        livePaymentExecuted: false,
      };
    }

    return {
      allowed: true,
      itemCategory: category,
      knownNonSoftwareCategory: isKnownNonSoftware,
      categoryClass: 'NON_SOFTWARE',
      selectedMethod: 'provadia_coin',
      allowedMethods,
      blockedMethods: ['paypal', 'stripe', 'ebay'],
      baseUsdPrice: baseUsdRounded,
      coinUsd,
      finalUsdPrice: coinUsd,
      savingsUsd: 0,
      discountPct: 0,
      prvPerUsd: ratePrvPerUsd,
      prvAmount: coinPrvAmount,
      reasonCode: 'APPROVED_NON_SOFTWARE_PROVADIA_COIN_ONLY',
      reason: `Approved under File 174 Payment Law: "${category}" settles exclusively in PROVADIA Coin (${coinPrvAmount} PRV at ${ratePrvPerUsd} PRV/USD, testnet/simulation only).`,
      checkoutOptions,
      lawReference: 'FILE_174_PAYMENT_LAW / PCN-0131',
      livePaymentExecuted: false,
    };
  }

  // Software category: 3 permitted methods (PayPal, Stripe, PROVADIA Coin with automatic 10% OFF!)
  if (!PAYMENT_LAW_RULES.softwareAllowedMethods.includes(method)) {
    return {
      allowed: false,
      itemCategory: 'software',
      categoryClass: 'SOFTWARE',
      selectedMethod: method,
      allowedMethods,
      blockedMethods: ['ebay'],
      baseUsdPrice: baseUsdRounded,
      coinUsd,
      prvPerUsd: ratePrvPerUsd,
      prvAmount: coinPrvAmount,
      discountPct: 0,
      reasonCode: 'UNAPPROVED_PAYMENT_METHOD',
      reason: `Payment method "${method}" is not permitted for software. Permitted methods under File 174: PayPal, Stripe, or PROVADIA Coin (10% OFF).`,
      checkoutOptions,
      lawReference: 'FILE_174_PAYMENT_LAW / PCN-0131',
      softwareProductShelvesEmptyPerFile183: true,
      livePaymentExecuted: false,
    };
  }

  const isCoin = method === 'provadia_coin';
  return {
    allowed: true,
    itemCategory: 'software',
    categoryClass: 'SOFTWARE',
    selectedMethod: method,
    allowedMethods,
    blockedMethods: ['ebay'],
    baseUsdPrice: baseUsdRounded,
    coinUsd,
    finalUsdPrice: isCoin ? coinUsd : baseUsdRounded,
    discountPct: isCoin ? 10 : 0,
    savingsUsd: isCoin ? savingsUsd : 0,
    prvPerUsd: ratePrvPerUsd,
    prvAmount: isCoin ? coinPrvAmount : 0,
    prvAmountIfCoinSelected: coinPrvAmount,
    reasonCode: isCoin ? 'APPROVED_SOFTWARE_PROVADIA_COIN_10_PCT_OFF' : `APPROVED_SOFTWARE_${method.toUpperCase()}`,
    reason: isCoin
      ? `Approved under File 174 Payment Law: Software checkout via PROVADIA Coin applies automatic 10% OFF ($${baseUsdRounded.toFixed(2)} -> $${coinUsd.toFixed(2)} = ${coinPrvAmount} PRV; testnet/simulation only).`
      : `Approved under File 174 Payment Law: Software checkout via ${method === 'paypal' ? 'PayPal' : 'Stripe'} at $${baseUsdRounded.toFixed(2)} (optional PROVADIA Coin discount available at $${coinUsd.toFixed(2)} / 10% OFF; testnet/simulation only).`,
    checkoutOptions,
    lawReference: 'FILE_174_PAYMENT_LAW / PCN-0131',
    softwareProductShelvesEmptyPerFile183: true,
    livePaymentExecuted: false,
  };
}

/**
 * Deterministic verification suite covering every File 174 Payment Law matrix case.
 */
export function verifyPaymentLawSuite() {
  const tests = [];
  const record = (name, passed, detail) => tests.push({ name, passed: Boolean(passed), detail });

  // 1. All 6 non-software categories: PROVADIA Coin allowed, PayPal & Stripe & eBay hard-blocked!
  for (const cat of PAYMENT_LAW_RULES.nonSoftwareCoinOnlyCategories) {
    const coinRes = evaluateCheckoutPaymentLaw({ itemCategory: cat, baseUsdPrice: 100, prvPerUsd: 10, selectedMethod: 'provadia_coin' });
    record(
      `${cat}:provadia_coin_allowed`,
      coinRes.allowed === true && coinRes.coinUsd === 100 && coinRes.prvAmount === 1000 && coinRes.discountPct === 0,
      { reasonCode: coinRes.reasonCode, coinUsd: coinRes.coinUsd, prvAmount: coinRes.prvAmount }
    );

    const ppRes = evaluateCheckoutPaymentLaw({ itemCategory: cat, baseUsdPrice: 100, prvPerUsd: 10, selectedMethod: 'paypal' });
    record(
      `${cat}:paypal_hard_blocked`,
      ppRes.allowed === false && ppRes.reasonCode === 'PROVADIA_COIN_ONLY_NON_SOFTWARE',
      { reasonCode: ppRes.reasonCode }
    );

    const stRes = evaluateCheckoutPaymentLaw({ itemCategory: cat, baseUsdPrice: 100, prvPerUsd: 10, selectedMethod: 'stripe' });
    record(
      `${cat}:stripe_hard_blocked`,
      stRes.allowed === false && stRes.reasonCode === 'PROVADIA_COIN_ONLY_NON_SOFTWARE',
      { reasonCode: stRes.reasonCode }
    );
  }

  // 2. Software category: PayPal, Stripe, and PROVADIA Coin (10% OFF -> $49 * 0.90 = $44.10)
  const swPaypal = evaluateCheckoutPaymentLaw({ itemCategory: 'software', baseUsdPrice: 49, prvPerUsd: 10, selectedMethod: 'paypal' });
  record(
    'software:paypal_allowed',
    swPaypal.allowed === true && swPaypal.finalUsdPrice === 49 && swPaypal.coinUsd === 44.1 && swPaypal.allowedMethods.length === 3,
    { reasonCode: swPaypal.reasonCode, finalUsdPrice: swPaypal.finalUsdPrice, coinUsd: swPaypal.coinUsd }
  );

  const swStripe = evaluateCheckoutPaymentLaw({ itemCategory: 'software', baseUsdPrice: 49, prvPerUsd: 10, selectedMethod: 'stripe' });
  record(
    'software:stripe_allowed',
    swStripe.allowed === true && swStripe.finalUsdPrice === 49 && swStripe.coinUsd === 44.1,
    { reasonCode: swStripe.reasonCode, finalUsdPrice: swStripe.finalUsdPrice, coinUsd: swStripe.coinUsd }
  );

  const swCoin = evaluateCheckoutPaymentLaw({ itemCategory: 'software', baseUsdPrice: 49, prvPerUsd: 10, selectedMethod: 'provadia_coin' });
  record(
    'software:provadia_coin_10pct_off',
    swCoin.allowed === true && swCoin.discountPct === 10 && swCoin.coinUsd === 44.1 && swCoin.finalUsdPrice === 44.1 && swCoin.savingsUsd === 4.9 && swCoin.prvAmount === 441,
    { reasonCode: swCoin.reasonCode, coinUsd: swCoin.coinUsd, savingsUsd: swCoin.savingsUsd, prvAmount: swCoin.prvAmount }
  );

  // 3. eBay hard-blocked on software AND non-software
  const swEbay = evaluateCheckoutPaymentLaw({ itemCategory: 'software', baseUsdPrice: 49, prvPerUsd: 10, selectedMethod: 'ebay' });
  record(
    'software:ebay_hard_blocked',
    swEbay.allowed === false && swEbay.reasonCode === 'UNAPPROVED_CHANNEL_EBAY_BLOCKED',
    { reasonCode: swEbay.reasonCode }
  );

  const propEbay = evaluateCheckoutPaymentLaw({ itemCategory: 'property', baseUsdPrice: 450, prvPerUsd: 10, selectedMethod: 'ebay' });
  record(
    'property:ebay_hard_blocked',
    propEbay.allowed === false && propEbay.reasonCode === 'UNAPPROVED_CHANNEL_EBAY_BLOCKED',
    { reasonCode: propEbay.reasonCode }
  );

  const passedCount = tests.filter((t) => t.passed).length;
  const failedCount = tests.length - passedCount;
  return {
    ok: failedCount === 0,
    lawVersion: PAYMENT_LAW_RULES.version,
    totalTests: tests.length,
    passedCount,
    failedCount,
    livePaymentsExecuted: 0,
    tests,
  };
}
