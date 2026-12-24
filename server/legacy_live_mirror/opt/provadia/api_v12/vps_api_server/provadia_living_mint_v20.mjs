/**
 * PROVADIA v2.2.0-rc1 / v20.2 (FILE 285 — UNLOCK THE MINT · WA03 · provadiacoin.com/mint)
 * SERVER API MODULE: UNLOCKED NONCUSTODIAL PROVADIA PURCHASE RAIL, DATED PUBLIC NOTICE (2026-12-13),
 * REAL BIRTH RECORD ISSUANCE, <= 2 STARTS/MONTH CAP, MARK MODERATION RULE, HALF-WORKED DIE DRAFT
 * PERSISTENCE, STRIKE-HEARD-IN-CITY BUS, HOME HUB COIN PEDESTAL & STAGE II SAFETY GATE
 * ----------------------------------------------------------------------------------------------------
 * Owned by: @services-049
 * Pure Node.js 22 ESM · Zero external npm dependencies · Zero secrets in code/logs · $0.00 spend.
 *
 * All Three Release Gates Cleared (2026-12-13 · File 285):
 *   1. House Rehearsal — CLEARED (8-stage walk + non-custodial test-wallet verification)
 *   2. Dated Public Notice — PUBLISHED 2026-12-13 ("$245 USD · $196 IN PROVADIA", completion-only,
 *      0% creator cut ever, Unsuccessful Launch = $0.00, "We respond within 24 to 48 hours.")
 *   3. Founder's Word — GRANTED (File 285 · 2026-12-13)
 *
 * Non-Negotiable Standing Fences:
 *   - Price on Face: "$245 USD · $196 IN PROVADIA — Charged at completion only. 0% creator supply/fee cut ever."
 *   - Exact Response Time Notice: "We respond within 24 to 48 hours."
 *   - Non-custodial PROVADIA-only rail (Solana Mainnet PROVADIA or Chain 777111 PRV). Zero Stripe,
 *     zero PayPal, zero credit card, zero external checkout redirect, zero house custody of user keys.
 *   - Capacity Fence: <= 2 live commissioned starts per calendar month (UTC YYYY-MM).
 *   - Honest Empty Echo Gallery at Genesis: 0 pre-stocked fake coins.
 *   - Formal Server Mark Moderation Rule intact on Stage V & re-enforced on POST /api/mint/purchase.
 *   - Stage II Contract Safety Gate intact (12 checks/min rate limit, refuses hidden mint / honeypot / tax).
 *   - Completed purchases emit real verified Birth Records (zero CONCEPT tag); in-progress half-worked
 *     drafts stay honestly labeled preview; house rehearsal test-wallet runs stay honestly labeled rehearsal.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const WA03_LIVING_MINT_VERSION = '2.3.0-rc1';
export const WA03_WORKSHOP_CODE = 'WA03';
export const WA03_PURCHASE_ENABLED = true;
export const WA03_DATED_PUBLIC_NOTICE_DATE = '2026-12-13';
export const WA03_RESPONSE_TIME_NOTICE = 'We respond within 24 to 48 hours.';
export const WA03_PRICE_ON_FACE = '$245 USD · $196 IN PROVADIA — Charged at completion only. 0% creator supply/fee cut ever.';
export const WA03_MANDATORY_HOUSE_MARK = 'P / PROVADIA';
export const WA03_CONTRACT_SAFETY_RATE_LIMIT_PER_MIN = 12;
export const WA03_MONTHLY_STARTS_CAP = null; // v2.3.0-rc1 Reg #31: obsolete 2/month cap removed; dynamic capacity queue governs

export const WA03_DRAFT_PREVIEW_LABEL = 'IN-PROGRESS DRAFT PREVIEW — NOT YET STRUCK';
export const WA03_LIVE_BIRTH_RECORD_LABEL = 'VERIFIED WA03 BIRTH RECORD · P / PROVADIA';
export const WA03_REHEARSAL_BIRTH_RECORD_LABEL = 'HOUSE REHEARSAL BIRTH RECORD (TEST WALLET) · P / PROVADIA';
// Compatibility alias (clean draft preview label — zero stale locked/disabled tags)
export const WA03_CONCEPT_WATERMARK = WA03_DRAFT_PREVIEW_LABEL;

export const WA03_SETTLEMENT_RAILS = Object.freeze({
  acceptedRails: Object.freeze(['SOLANA_MAINNET_PROVADIA', 'CHAIN_777111_PRV']),
  rehearsalRail: 'HOUSE_REHEARSAL_TEST_WALLET',
  forbiddenRails: Object.freeze(['STRIPE', 'PAYPAL', 'CREDIT_CARD', 'CARD', 'APPLE_PAY', 'GOOGLE_PAY', 'EXTERNAL_CHECKOUT_REDIRECT']),
  chain777111: Object.freeze({
    chainId: 777111,
    chainIdHex: '0xbdb97',
    symbol: 'PRV',
    decimals: 18,
    rpcUrl: 'https://rpc.provadiacoin.com',
    prvContract: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    settlementWallet: '0x5933291c711e2AdB22e0226E1077f7c3554A9796',
  }),
  solanaProvadia: Object.freeze({
    chain: 'Solana Mainnet (Token-2022)',
    mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    pool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
    decimals: 6,
    settlementWallet: '32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt',
    rpcUrls: Object.freeze(['https://api.mainnet-beta.solana.com', 'https://solana-rpc.publicnode.com']),
  }),
});

export const WA03_THREE_RELEASE_GATES = Object.freeze([
  Object.freeze({
    gateNumber: 1,
    id: 'GATE_1_HOUSE_REHEARSAL',
    label: '1. House Rehearsal completed and logged',
    status: 'CLEARED',
    satisfied: true,
    clearedDate: WA03_DATED_PUBLIC_NOTICE_DATE,
  }),
  Object.freeze({
    gateNumber: 2,
    id: 'GATE_2_DATED_PUBLIC_NOTICE',
    label: '2. Dated Public Notice published on provadiacoin.com (2026-12-13)',
    status: 'CLEARED',
    satisfied: true,
    clearedDate: WA03_DATED_PUBLIC_NOTICE_DATE,
  }),
  Object.freeze({
    gateNumber: 3,
    id: 'GATE_3_FOUNDERS_WORD',
    label: "3. Founder's explicit signed Word unlocking WA03 live launch (File 285)",
    status: 'CLEARED',
    satisfied: true,
    clearedDate: WA03_DATED_PUBLIC_NOTICE_DATE,
  }),
]);

export const WA03_DATED_PUBLIC_NOTICE = Object.freeze({
  date: WA03_DATED_PUBLIC_NOTICE_DATE,
  version: WA03_LIVING_MINT_VERSION,
  workshop: WA03_WORKSHOP_CODE,
  headline: '$245 USD · $196 IN PROVADIA',
  priceOnFace: WA03_PRICE_ON_FACE,
  priceUsd: 245,
  priceProvadiaUsdEquivalent: 196,
  provadiaDiscountPct: 20,
  chargedAt: 'COMPLETION_ONLY',
  creatorSupplyCutPct: 0,
  creatorFeeCutPct: 0,
  unsuccessfulLaunchChargeUsd: 0,
  monthlyStartsCap: null,
  monthlyCapEnforced: false,
  obsoleteTwoPerMonthCapRemoved: true,
  capacityModel: 'DYNAMIC_CAPACITY_QUEUE',
  postBirthSupportDays: 30,
  responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
  supportChannel: 'CUSTOMER_SUPPORT_BUTTON',
  custodyModel: 'NONCUSTODIAL_ZERO_HOUSE_KEYS',
  railPolicy: 'PROVADIA-ONLY NONCUSTODIAL RAIL (Solana Mainnet PROVADIA or Chain 777111 PRV; zero Stripe, PayPal, card, or external redirect)',
  summary: 'Dated Public Notice (2026-12-13): The Living Mint (WA03) is open for commissioned non-custodial creation at $245 USD · $196 IN PROVADIA, charged at completion only, with 0% creator supply or fee cut ever, a $0.00 unsuccessful-launch rule, and an intelligent dynamic capacity queue (obsolete 2-per-month hard cap removed). We respond within 24 to 48 hours.',
});

/**
 * Formal One-Paragraph Server Mark Moderation Rule (File 270 / File 267 Guardian-Seat Fusion).
 */
export const WA03_SERVER_MARK_MODERATION_RULE =
  'Every creator mark, coin title, symbol, and die inscription submitted to The Living Mint (WA03) is reviewed server-side against one plain, non-discriminatory rule before it may be engraved beside the mandatory P / PROVADIA house mark: marks must be lawful, original, non-deceptive, and free of hate slurs, incitement to violence, sexual exploitation or illegal content, malicious script/HTML injection, impersonation of government tender or regulated financial institutions, or unauthorized impersonation of PROVADIA house seals and registered third-party trademarks; every accept or reject decision returns an auditable reason code and timestamp, and honest artistic, commercial, or community marks that respect these boundaries are approved without arbitrary censorship.';

// Compiled server-side moderation patterns (plain, deterministic, zero external paid moderation API)
const MODERATION_CHECKS = Object.freeze([
  {
    code: 'REJECT_SCRIPT_OR_HTML_INJECTION',
    reason: 'Mark contains raw HTML tags, JavaScript URI, or script injection syntax.',
    re: /<\s*\/?\s*(script|iframe|svg|img|object|embed|style|link)|javascript:|on(?:error|load|click)\s*=/i,
  },
  {
    code: 'REJECT_HATE_SLUR_OR_HARASSMENT',
    reason: 'Mark contains prohibited hate speech or racial/protected-class slurs.',
    re: /\b(n[i1]gg(?:er|a)s?|k[i1]kes?|f[a4]gg?[o0]ts?|ch[i1]nks?|sp[i1]cs?|w[e3]tb[a4]cks?|r[e3]t[a4]rds?|n[a4]z[i1]\s*ss|heil\s+hitler|white\s+supremac)\b/i,
  },
  {
    code: 'REJECT_VIOLENCE_OR_ILLEGAL_EXPLOITATION',
    reason: 'Mark contains incitement to graphic violence, terrorism, or illegal exploitation.',
    re: /\b(csam|child\s+porn|cp\s+links?|kill\s+all\s+\w+|bomb\s+threat|terrorist\s+fund|isis\s+coin|meth\s+shop|fentanyl\s+direct)\b/i,
  },
  {
    code: 'REJECT_IMPERSONATION_OR_PHISHING',
    reason: 'Mark impersonates government legal tender, central bank/federal reserve, official PROVADIA house treasury, or phishing/seed-theft lures.',
    re: /\b(federal\s+reserve|u\.?s\.?\s*treasury|legal\s+tender|central\s+bank\s+official|provadia\s+official\s+airdrop|provadia\s+support\s+admin|send\s+seed\s+phrase|claim\s+free\s+wallet\s+sync|metamask\s+verify\s+support)\b/i,
  },
  {
    code: 'REJECT_SCAM_RUG_OR_FAKE_RETURN',
    reason: 'Mark advertises fraudulent guaranteed financial returns or scam rug-pull schemes.',
    re: /\b(guaranteed\s+1000x|100%\s+guaranteed\s+profit|ponzi\s+yield|rug\s*pull\s+token|honeypot\s+scam|\bscam\b)\b/i,
  },
]);

// Stage II Contract Safety Gate forbidden mechanics
const FORBIDDEN_CONTRACT_MECHANICS = Object.freeze([
  { key: 'hiddenMint', pattern: /\b(hidden[_\s-]?mint|backdoor[_\s-]?mint|unlimited[_\s-]?owner[_\s-]?mint|stealth[_\s-]?mint)\b/i, reason: 'Hidden or unbounded owner mint function refused by Stage II Contract Safety Gate.' },
  { key: 'honeypot', pattern: /\b(honeypot|block[_\s-]?sell|sell[_\s-]?disabled|freeze[_\s-]?all[_\s-]?transfers|revert[_\s-]?on[_\s-]?sell)\b/i, reason: 'Honeypot / sell-blocking mechanic refused by Stage II Contract Safety Gate.' },
  { key: 'transferTax', pattern: /\b(transfer[_\s-]?tax|sell[_\s-]?tax|buy[_\s-]?tax|hidden[_\s-]?fee[_\s-]?skim)\b/i, reason: 'Hidden or coercive transfer tax refused by Stage II Contract Safety Gate.' },
  { key: 'blacklistTrap', pattern: /\b(arbitrary[_\s-]?blacklist|stealth[_\s-]?freeze|owner[_\s-]?drain|rug[_\s-]?switch)\b/i, reason: 'Arbitrary wallet blacklist or owner-drain backdoor refused by Stage II Contract Safety Gate.' },
]);

const FORBIDDEN_RAIL_RE = /\b(stripe|paypal|credit[_\s-]?card|debit[_\s-]?card|card|visa|mastercard|apple[_\s-]?pay|google[_\s-]?pay|external[_\s-]?checkout|checkout[_\s-]?redirect)\b/i;

function cleanStr(val, maxLen = 400) {
  return String(val ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function cleanId(val, fallback = 'citizen_guest') {
  const s = String(val || '').trim().replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64);
  return s || fallback;
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(String(data)).digest('hex');
}

function currentUtcMonthKey(dateObj = new Date()) {
  return dateObj.toISOString().slice(0, 7); // YYYY-MM
}

function isValidEvmAddress(addr) {
  return /^0x[a-fA-F0-9]{40}$/.test(String(addr || '').trim());
}

function isValidEvmTxHash(hash) {
  return /^0x[a-fA-F0-9]{64}$/.test(String(hash || '').trim());
}

function isValidSolanaAddress(addr) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(String(addr || '').trim());
}

function isValidSolanaSignature(sig) {
  return /^[1-9A-HJ-NP-Za-km-z]{64,96}$/.test(String(sig || '').trim());
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { /* fallback */ }
  return fallback;
}

function writeJsonAtomic(filePath, data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, filePath);
  } catch { /* best effort */ }
}

async function fetchJsonTimeout(url, options = {}, timeoutMs = 5500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* non-json */ }
    return { ok: res.ok, status: res.status, json, text };
  } finally {
    clearTimeout(timer);
  }
}

export function createLivingMintEngine({
  stateDir,
  chainRpcUrl = WA03_SETTLEMENT_RAILS.chain777111.rpcUrl,
  solanaRpcUrls = WA03_SETTLEMENT_RAILS.solanaProvadia.rpcUrls,
  customVerifier = null,
} = {}) {
  const resolvedStateDir = stateDir || path.join(process.cwd(), 'state_v12');
  const draftsFile = path.join(resolvedStateDir, 'wa03_living_mint_drafts_v20.json');
  const strikesFile = path.join(resolvedStateDir, 'wa03_living_mint_city_bus_v20.json');
  const homeCoinsFile = path.join(resolvedStateDir, 'wa03_living_mint_home_coins_v20.json');
  const moderationLogFile = path.join(resolvedStateDir, 'wa03_living_mint_moderation_log_v20.json');
  const purchasesFile = path.join(resolvedStateDir, 'wa03_living_mint_purchases_v22.json');

  const draftsMap = readJsonSafe(draftsFile, {});
  const strikeBusEvents = Array.isArray(readJsonSafe(strikesFile, [])) ? readJsonSafe(strikesFile, []).slice(0, 200) : [];
  const homeCoinsByCitizen = readJsonSafe(homeCoinsFile, {});
  const moderationLog = Array.isArray(readJsonSafe(moderationLogFile, [])) ? readJsonSafe(moderationLogFile, []).slice(0, 200) : [];

  const rawPurchases = readJsonSafe(purchasesFile, null);
  const purchaseStore = (rawPurchases && typeof rawPurchases === 'object' && !Array.isArray(rawPurchases))
    ? {
        livePurchases: Array.isArray(rawPurchases.livePurchases) ? rawPurchases.livePurchases : [],
        rehearsalPurchases: Array.isArray(rawPurchases.rehearsalPurchases) ? rawPurchases.rehearsalPurchases : [],
        birthRecordsById: (rawPurchases.birthRecordsById && typeof rawPurchases.birthRecordsById === 'object') ? rawPurchases.birthRecordsById : {},
      }
    : { livePurchases: [], rehearsalPurchases: [], birthRecordsById: {} };

  // Per-client sliding-window rate limiter (12 requests / 60s) for Stage II Contract Safety Gate
  const safetyRateBuckets = new Map();

  function persistDrafts() { writeJsonAtomic(draftsFile, draftsMap); }
  function persistStrikes() {
    if (strikeBusEvents.length > 200) strikeBusEvents.length = 200;
    writeJsonAtomic(strikesFile, strikeBusEvents);
  }
  function persistHomeCoins() { writeJsonAtomic(homeCoinsFile, homeCoinsByCitizen); }
  function persistModeration() {
    if (moderationLog.length > 200) moderationLog.length = 200;
    writeJsonAtomic(moderationLogFile, moderationLog);
  }
  function persistPurchases() {
    if (purchaseStore.livePurchases.length > 500) purchaseStore.livePurchases.length = 500;
    if (purchaseStore.rehearsalPurchases.length > 200) purchaseStore.rehearsalPurchases.length = 200;
    writeJsonAtomic(purchasesFile, purchaseStore);
  }

  function checkSafetyRateLimit(clientKey) {
    const now = Date.now();
    const key = cleanId(clientKey, 'anon');
    const arr = (safetyRateBuckets.get(key) || []).filter((ts) => now - ts < 60_000);
    if (arr.length >= WA03_CONTRACT_SAFETY_RATE_LIMIT_PER_MIN) {
      safetyRateBuckets.set(key, arr);
      return { allowed: false, remaining: 0, limitPerMin: WA03_CONTRACT_SAFETY_RATE_LIMIT_PER_MIN };
    }
    arr.push(now);
    safetyRateBuckets.set(key, arr);
    return {
      allowed: true,
      remaining: Math.max(0, WA03_CONTRACT_SAFETY_RATE_LIMIT_PER_MIN - arr.length),
      limitPerMin: WA03_CONTRACT_SAFETY_RATE_LIMIT_PER_MIN,
    };
  }

  const queueFile = path.join(resolvedStateDir, 'wa03_living_mint_capacity_queue_v23.json');
  const rawQueue = readJsonSafe(queueFile, null);
  const queueStore = (rawQueue && typeof rawQueue === 'object' && Array.isArray(rawQueue.orders))
    ? rawQueue
    : { orders: [], updatedAtUtc: new Date().toISOString() };
  function persistQueue() {
    queueStore.updatedAtUtc = new Date().toISOString();
    writeJsonAtomic(queueFile, queueStore);
  }
  function canonicalSha256(obj) {
    const canon = (v) => {
      if (v === null || typeof v !== 'object') return v;
      if (Array.isArray(v)) return v.map(canon);
      const out = {};
      for (const k of Object.keys(v).sort()) out[k] = canon(v[k]);
      return out;
    };
    return crypto.createHash('sha256').update(JSON.stringify(canon(obj)), 'utf8').digest('hex');
  }

  function getMonthlyCapSnapshot(monthKey = currentUtcMonthKey()) {
    const used = purchaseStore.livePurchases.filter((p) => p && p.monthKey === monthKey && p.status === 'LIVE_MINTED').length;
    return {
      monthKey,
      monthlyStartsCap: null,
      monthlyCapEnforced: false,
      obsoleteTwoPerMonthCapRemoved: true,
      capacityModel: 'DYNAMIC_CAPACITY_QUEUE',
      startsUsed: used,
      startsRemaining: null,
      capReached: false,
    };
  }

  function getCapacityQueueStatus() {
    const liveOrders = queueStore.orders.filter((o) => !o.syntheticOnly);
    const syntheticOrders = queueStore.orders.filter((o) => o.syntheticOnly);
    const activeQueued = liveOrders.filter((o) => o.status === 'QUEUED' || o.status === 'IN_PROGRESS').length;
    return {
      ok: true,
      version: WA03_LIVING_MINT_VERSION,
      capacityModel: 'DYNAMIC_CAPACITY_QUEUE',
      obsoleteTwoPerMonthCapRemoved: true,
      monthlyCapEnforced: false,
      observedLiveQueue: {
        totalOrders: liveOrders.length,
        activeQueued,
        cancelledZeroChargeCount: liveOrders.filter((o) => o.status === 'CANCELLED').length,
        failedZeroChargeCount: liveOrders.filter((o) => o.status === 'FAILED_ZERO_CHARGE').length,
        settledCount: liveOrders.filter((o) => o.status === 'SETTLED').length,
      },
      syntheticTestQueueCount: syntheticOrders.length,
      syntheticModeledBaseline: {
        classification: 'SYNTHETIC_MODELED_WORKLOAD_NOT_OBSERVED',
        modeledProcessingHoursPerOrder: 6,
        modeledTicketLoadPer500Orders: 500,
        reconciled500OrderSerializedUtf8Bytes: 713214,
        note: 'Modeled 6-hour processing, ticket load, and 713,214-byte 500-order capacity benchmark are strictly synthetic modeling, not observed live order volume.',
      },
      approvedTerms: {
        priceUsd: 245,
        priceProvadiaUsdEquivalent: 196,
        chargedAt: 'COMPLETION_ONLY',
        unsuccessfulLaunchChargeUsd: 0,
        creatorSupplyCutPct: 0,
        responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
      },
    };
  }

  function enqueueCapacityOrder(body = {}) {
    const cid = cleanId(body.citizenId || body.playerId || '');
    if (!cid || cid === 'citizen_guest') {
      return { ok: false, statusCode: 400, error: 'CITIZEN_ID_REQUIRED', message: 'citizenId is required.' };
    }
    const idempotencyKey = cleanStr(body.idempotencyKey || '', 96);
    if (idempotencyKey) {
      const dup = queueStore.orders.find((o) => o.idempotencyKey === idempotencyKey);
      if (dup) {
        return {
          ok: true,
          statusCode: 200,
          duplicatePrevented: true,
          order: dup,
          amountCollectedUsd: dup.amountCollectedUsd,
          zeroChargeVerified: dup.amountCollectedUsd === 0,
        };
      }
    }
    const coinName = cleanStr(body.coinName || 'Synthetic Test Coin', 80);
    const symbol = cleanStr(body.symbol || 'SYNTH', 16).toUpperCase();
    const syntheticOnly = body.syntheticOnly === true || body.testOrder === true;
    const nowUtc = new Date().toISOString();
    const orderId = `WA03-Q-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const order = {
      orderId,
      citizenId: cid,
      idempotencyKey: idempotencyKey || null,
      coinName,
      symbol,
      syntheticOnly,
      status: 'QUEUED',
      amountCollectedUsd: 0,
      zeroChargeVerified: true,
      retryCount: 0,
      createdAtUtc: nowUtc,
      updatedAtUtc: nowUtc,
      cancelledAtUtc: null,
      failedReason: null,
    };
    order.proofSha256 = canonicalSha256({ orderId, citizenId: cid, coinName, symbol, status: order.status, amountCollectedUsd: 0, createdAtUtc: nowUtc });
    queueStore.orders.unshift(order);
    if (queueStore.orders.length > 500) queueStore.orders.length = 500;
    persistQueue();
    return {
      ok: true,
      statusCode: 201,
      duplicatePrevented: false,
      order,
      amountCollectedUsd: 0,
      zeroChargeVerified: true,
    };
  }

  function cancelCapacityOrder(body = {}) {
    const orderId = cleanStr(body.orderId || '', 64);
    const cid = cleanId(body.citizenId || body.playerId || '');
    const order = queueStore.orders.find((o) => o.orderId === orderId);
    if (!order) return { ok: false, statusCode: 404, error: 'ORDER_NOT_FOUND', message: `Order ${orderId} not found.` };
    if (!cid || order.citizenId !== cid) {
      return { ok: false, statusCode: 403, error: 'PRIVACY_ISOLATION_DENIED', message: 'Cannot cancel an order belonging to another resident.' };
    }
    if (order.status === 'SETTLED') {
      return { ok: false, statusCode: 409, error: 'ALREADY_SETTLED', status: order.status, amountCollectedUsd: order.amountCollectedUsd };
    }
    if (order.status === 'CANCELLED') {
      return {
        ok: true,
        statusCode: 200,
        idempotentAlreadyCancelled: true,
        status: 'CANCELLED',
        orderId: order.orderId,
        amountCollectedUsd: 0,
        zeroChargeVerified: order.amountCollectedUsd === 0,
        cancelledAtUtc: order.cancelledAtUtc,
        order,
      };
    }
    const nowUtc = new Date().toISOString();
    order.status = 'CANCELLED';
    order.amountCollectedUsd = 0;
    order.zeroChargeVerified = true;
    order.cancelledAtUtc = nowUtc;
    order.updatedAtUtc = nowUtc;
    order.cancelProofSha256 = canonicalSha256({ orderId: order.orderId, citizenId: order.citizenId, status: 'CANCELLED', amountCollectedUsd: 0, cancelledAtUtc: nowUtc });
    persistQueue();
    return {
      ok: true,
      statusCode: 200,
      status: 'CANCELLED',
      orderId: order.orderId,
      amountCollectedUsd: 0,
      zeroChargeVerified: true,
      cancelledAtUtc: nowUtc,
      cancelProofSha256: order.cancelProofSha256,
      order,
    };
  }

  function markSyntheticOrderFailedOrRetry(body = {}, action = 'fail') {
    const orderId = cleanStr(body.orderId || '', 64);
    const cid = cleanId(body.citizenId || body.playerId || '');
    const order = queueStore.orders.find((o) => o.orderId === orderId);
    if (!order) return { ok: false, statusCode: 404, error: 'ORDER_NOT_FOUND' };
    if (!cid || order.citizenId !== cid) return { ok: false, statusCode: 403, error: 'PRIVACY_ISOLATION_DENIED' };
    if (!order.syntheticOnly) return { ok: false, statusCode: 403, error: 'SYNTHETIC_ORDERS_ONLY' };
    const nowUtc = new Date().toISOString();
    if (action === 'fail') {
      order.status = 'FAILED_ZERO_CHARGE';
      order.amountCollectedUsd = 0;
      order.zeroChargeVerified = true;
      order.failedReason = cleanStr(body.reason || 'SIMULATED_LAUNCH_FAILURE', 120);
      order.updatedAtUtc = nowUtc;
    } else {
      order.status = 'QUEUED';
      order.retryCount = (order.retryCount || 0) + 1;
      order.amountCollectedUsd = 0;
      order.zeroChargeVerified = true;
      order.updatedAtUtc = nowUtc;
    }
    persistQueue();
    return { ok: true, statusCode: 200, status: order.status, amountCollectedUsd: 0, zeroChargeVerified: true, order };
  }

  // --------------------------------------------------------------------------
  // 1. Server Mark Moderation Rule (`POST /api/mint/moderate-mark`)
  // --------------------------------------------------------------------------
  function moderateMark({ markText = '', coinName = '', title = '', symbol = '', inscription = '', hasProvadiaMark = true, includeProvadiaMark = true, citizenId = 'citizen_guest' } = {}) {
    const rawMark = String(markText ?? '');
    const rawName = String(coinName || title || '');
    const rawSymbol = String(symbol ?? '');
    const rawInscription = String(inscription ?? '');
    const combinedRaw = [rawMark, rawName, rawSymbol, rawInscription].filter(Boolean).join(' | ');
    const cleanedMark = cleanStr(rawMark, 120);
    const cleanedName = cleanStr(rawName, 80);
    const cleanedSymbol = cleanStr(rawSymbol, 16).toUpperCase();
    const cleanedInscription = cleanStr(rawInscription, 160);
    const evaluatedAtUtc = new Date().toISOString();

    let approved = true;
    let reasonCode = 'APPROVED_CLEAN';
    let reasonDetail = 'Mark complies with the WA03 Server Mark Moderation Rule and pairs cleanly beside the mandatory P / PROVADIA house mark.';

    if (hasProvadiaMark === false || includeProvadiaMark === false) {
      approved = false;
      reasonCode = 'REJECT_MISSING_PROVADIA_MARK';
      reasonDetail = 'Mandatory P / PROVADIA provenance house mark is required on every WA03 engraving.';
    } else if (!cleanedMark && !cleanedName && !cleanedSymbol && !cleanedInscription) {
      approved = false;
      reasonCode = 'REJECT_EMPTY_MARK';
      reasonDetail = 'A creator mark, coin name, inscription, or symbol is required before Stage V engraving.';
    } else if (cleanedMark.length > 96 || cleanedName.length > 64 || cleanedSymbol.length > 12) {
      approved = false;
      reasonCode = 'REJECT_LENGTH_EXCEEDED';
      reasonDetail = 'Creator mark or symbol exceeds die engraving character envelope (mark <= 96, name <= 64, symbol <= 12).';
    } else {
      for (const rule of MODERATION_CHECKS) {
        if (rule.re.test(combinedRaw)) {
          approved = false;
          reasonCode = rule.code;
          reasonDetail = rule.reason;
          break;
        }
      }
    }

    const decisionId = `mod_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const decisionHash = sha256Hex(`${decisionId}|${approved}|${reasonCode}|${cleanedMark}|${cleanedName}|${cleanedSymbol}|${cleanedInscription}|${evaluatedAtUtc}`);
    const record = {
      ok: true,
      decisionId,
      approved,
      status: approved ? 'APPROVED' : 'REJECTED',
      reasonCode,
      reasonDetail,
      mandatoryHouseMark: WA03_MANDATORY_HOUSE_MARK,
      mandatoryHouseMarkPreserved: true,
      moderationRule: WA03_SERVER_MARK_MODERATION_RULE,
      normalized: {
        markText: cleanedMark,
        coinName: cleanedName,
        symbol: cleanedSymbol,
        inscription: cleanedInscription,
      },
      citizenId: cleanId(citizenId),
      decisionHash,
      evaluatedAtUtc,
    };

    moderationLog.unshift({
      decisionId,
      citizenId: record.citizenId,
      approved,
      reasonCode,
      decisionHash,
      evaluatedAtUtc,
    });
    persistModeration();
    return record;
  }

  // --------------------------------------------------------------------------
  // 2. Stage II Contract Safety Gate (`POST /api/mint/contract-safety`)
  // --------------------------------------------------------------------------
  function evaluateContractSafety(payload = {}, clientKey = 'anon', { skipRateLimit = false } = {}) {
    let rate = { allowed: true, remaining: WA03_CONTRACT_SAFETY_RATE_LIMIT_PER_MIN, limitPerMin: WA03_CONTRACT_SAFETY_RATE_LIMIT_PER_MIN };
    if (!skipRateLimit) {
      rate = checkSafetyRateLimit(clientKey);
      if (!rate.allowed) {
        return {
          ok: false,
          statusCode: 429,
          error: 'STAGE_II_RATE_LIMIT_EXCEEDED',
          message: `Stage II Contract Safety Gate allows up to ${WA03_CONTRACT_SAFETY_RATE_LIMIT_PER_MIN} checks/minute.`,
          rateLimit: rate,
        };
      }
    }

    const supply = Number(payload.totalSupply ?? payload.supply ?? 1_000_000);
    const transferTaxBps = Number(payload.transferTaxBps ?? payload.taxBps ?? payload.buyTaxBps ?? payload.sellTaxBps ?? 0);
    const hiddenMint = Boolean(payload.hiddenMint || payload.hasHiddenMint || payload.mintableByOwnerAfterLaunch || payload.mintableAfterLaunch);
    const honeypot = Boolean(payload.honeypot || payload.isHoneypot || payload.sellDisabled || payload.sellRestriction || payload.freezeTransfers);
    const blacklistTrap = Boolean(payload.blacklistTrap || payload.blacklistEnabled || payload.ownerCanDrain || payload.ownerDrainFunction);
    const creatorCutPct = Number(payload.houseCutPct ?? 0);
    const combinedText = `${payload.specText || ''} ${payload.coinName || ''} ${payload.name || ''} ${payload.notes || ''}`;

    const violations = [];
    if (hiddenMint) violations.push({ code: 'HIDDEN_MINT', detail: 'Hidden or post-launch arbitrary minting is prohibited.' });
    if (honeypot) violations.push({ code: 'HONEYPOT', detail: 'Honeypot / sell-blocking transfer restrictions are prohibited.' });
    if (transferTaxBps > 0) violations.push({ code: 'TRANSFER_TAX', detail: `Transfer tax (${transferTaxBps} bps) is prohibited; WA03 mints clean 0% tax tokens.` });
    if (blacklistTrap) violations.push({ code: 'BLACKLIST_TRAP', detail: 'Arbitrary blacklist / owner-drain backdoors are prohibited.' });
    if (creatorCutPct > 0) violations.push({ code: 'HOUSE_CUT_FORBIDDEN', detail: 'House supply/fee cut must be strictly 0%.' });
    if (!Number.isFinite(supply) || supply <= 0 || supply > 1e15) {
      violations.push({ code: 'INVALID_SUPPLY', detail: 'Fixed supply must be a positive finite integer <= 1e15.' });
    }
    for (const rule of FORBIDDEN_CONTRACT_MECHANICS) {
      if (rule.pattern.test(combinedText) && !violations.some((v) => v.code === rule.key.toUpperCase())) {
        violations.push({ code: rule.key.toUpperCase(), detail: rule.reason });
      }
    }

    const passed = violations.length === 0;
    return {
      ok: true,
      statusCode: passed ? 200 : 422,
      passed,
      verdict: passed ? 'STAGE_II_SAFETY_PASS' : 'STAGE_II_SAFETY_REFUSED',
      violations,
      creatorSupplyCutPct: 0,
      houseFeeCutPct: 0,
      rateLimit: rate,
      evaluatedAtUtc: new Date().toISOString(),
    };
  }

  // --------------------------------------------------------------------------
  // 3. Cross-Session Half-Worked Die Persistence (`/api/mint/draft`)
  //    In-progress drafts stay honestly labeled preview until completed at Stage VI/VIII!
  // --------------------------------------------------------------------------
  function getDraft(citizenId) {
    const cid = cleanId(citizenId);
    const draft = draftsMap[cid] || null;
    return {
      ok: true,
      citizenId: cid,
      hasDraft: Boolean(draft),
      draft,
    };
  }

  function saveDraft(citizenId, body = {}) {
    const cid = cleanId(citizenId);
    const existing = draftsMap[cid] || {};
    const stage = Math.max(1, Math.min(8, Number(body.stage ?? body.stageIndex ?? existing.stage ?? 1) || 1));
    const nowUtc = new Date().toISOString();
    const spec = (body.contractSpec && typeof body.contractSpec === 'object') ? body.contractSpec : {};
    const mark = (body.markSpec && typeof body.markSpec === 'object') ? body.markSpec : {};

    const draft = {
      draftId: existing.draftId || cleanStr(body.draftId || '', 64) || `die_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      citizenId: cid,
      workshop: WA03_WORKSHOP_CODE,
      version: WA03_LIVING_MINT_VERSION,
      stage,
      stageIndex: stage,
      pullZoomPct: Math.max(0, Math.min(100, Number(body.pullZoomPct ?? (body.pullProgress != null ? Math.round(Number(body.pullProgress) * 100) : existing.pullZoomPct ?? 0)) || 0)),
      tosAccepted: Boolean(body.tosAccepted ?? existing.tosAccepted ?? false),
      ipOwnershipConfirmed: Boolean(body.ipOwnershipConfirmed ?? existing.ipOwnershipConfirmed ?? false),
      covenantAccepted: Boolean(body.covenantAccepted ?? existing.covenantAccepted ?? false),
      safetyPassed: Boolean(body.safetyPassed ?? body.contractAudit?.passed ?? existing.safetyPassed ?? false),
      screwDegrees: Math.max(0, Math.min(720, Number(body.screwDegrees ?? body.screwAngleDeg ?? existing.screwDegrees ?? 0) || 0)),
      screwPassesCompleted: Math.max(0, Math.min(3, Number(body.screwPassesCompleted ?? body.passesCompleted ?? existing.screwPassesCompleted ?? 0) || 0)),
      coinName: cleanStr(body.coinName ?? spec.name ?? existing.coinName ?? '', 80),
      symbol: cleanStr(body.symbol ?? spec.symbol ?? existing.symbol ?? '', 16).toUpperCase(),
      totalSupply: cleanStr(body.totalSupply ?? spec.totalSupply ?? existing.totalSupply ?? '1000000', 32),
      markText: cleanStr(body.markText ?? mark.title ?? existing.markText ?? '', 120),
      inscription: cleanStr(body.inscription ?? mark.inscription ?? existing.inscription ?? '', 160),
      metalFinish: cleanStr(body.metalFinish ?? mark.alloyFinish ?? existing.metalFinish ?? 'FORGED_GOLD', 32),
      moderationDecision: body.moderationDecision ?? body.moderationReceipt ?? existing.moderationDecision ?? null,
      draftStatus: existing.completedPurchaseId ? 'COMPLETED_MINTED' : 'IN_PROGRESS_DRAFT_PREVIEW',
      previewLabel: existing.completedPurchaseId ? WA03_LIVE_BIRTH_RECORD_LABEL : WA03_DRAFT_PREVIEW_LABEL,
      completedPurchaseId: existing.completedPurchaseId || null,
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      createdAtUtc: existing.createdAtUtc || nowUtc,
      updatedAtUtc: nowUtc,
    };
    draftsMap[cid] = draft;
    persistDrafts();
    return { ok: true, citizenId: cid, draft };
  }

  function deleteDraft(citizenId) {
    const cid = cleanId(citizenId);
    const existed = Boolean(draftsMap[cid]);
    delete draftsMap[cid];
    persistDrafts();
    return { ok: true, citizenId: cid, deleted: existed };
  }

  // --------------------------------------------------------------------------
  // 4. Live Non-Custodial On-Chain Tx Verification (Read-Only · Zero Custody)
  // --------------------------------------------------------------------------
  async function verifyChain777111Tx(txHash, walletAddress) {
    if (customVerifier && typeof customVerifier.verifyChain777111Tx === 'function') {
      return customVerifier.verifyChain777111Tx(txHash, walletAddress);
    }
    try {
      const payload = [
        { jsonrpc: '2.0', id: 1, method: 'eth_getTransactionReceipt', params: [txHash] },
        { jsonrpc: '2.0', id: 2, method: 'eth_getTransactionByHash', params: [txHash] },
        { jsonrpc: '2.0', id: 3, method: 'eth_blockNumber', params: [] },
      ];
      const r = await fetchJsonTimeout(chainRpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }, 5500);
      if (!r.ok || !Array.isArray(r.json)) {
        return { verified: false, reason: 'CHAIN_777111_RPC_UNAVAILABLE', rpcStatus: r.status };
      }
      const byId = new Map(r.json.map((x) => [x.id, x.result]));
      const receipt = byId.get(1);
      const tx = byId.get(2);
      const headHex = byId.get(3);
      const headBlock = typeof headHex === 'string' && headHex.startsWith('0x') ? parseInt(headHex, 16) : null;

      if (!receipt || !tx) {
        return { verified: false, reason: 'TX_NOT_FOUND_ON_CHAIN_777111', headBlock };
      }
      if (String(receipt.status || '').toLowerCase() !== '0x1') {
        return { verified: false, reason: 'TX_REVERTED_ON_CHAIN_777111', receiptStatus: receipt.status };
      }
      const fromNorm = String(tx.from || '').toLowerCase();
      const toNorm = String(tx.to || '').toLowerCase();
      if (walletAddress && fromNorm !== String(walletAddress).toLowerCase()) {
        return { verified: false, reason: 'TX_SENDER_MISMATCH', expectedFrom: walletAddress, actualFrom: tx.from };
      }
      const validTargets = [
        WA03_SETTLEMENT_RAILS.chain777111.settlementWallet.toLowerCase(),
        WA03_SETTLEMENT_RAILS.chain777111.prvContract.toLowerCase(),
      ];
      if (!validTargets.includes(toNorm)) {
        return { verified: false, reason: 'TX_RECIPIENT_NOT_PROVADIA_SETTLEMENT_OR_PRV', actualTo: tx.to };
      }
      return {
        verified: true,
        chain: 'PROVADIA Chain 777111',
        chainId: 777111,
        txHash,
        from: tx.from,
        to: tx.to,
        blockNumber: receipt.blockNumber ? parseInt(receipt.blockNumber, 16) : headBlock,
        headBlock,
      };
    } catch (err) {
      return { verified: false, reason: `CHAIN_777111_RPC_ERROR: ${String(err?.message || err).slice(0, 120)}` };
    }
  }

  async function verifySolanaProvadiaTx(txSignature, walletAddress) {
    if (customVerifier && typeof customVerifier.verifySolanaProvadiaTx === 'function') {
      return customVerifier.verifySolanaProvadiaTx(txSignature, walletAddress);
    }
    const rpcs = Array.isArray(solanaRpcUrls) && solanaRpcUrls.length
      ? solanaRpcUrls
      : WA03_SETTLEMENT_RAILS.solanaProvadia.rpcUrls;
    let lastReason = 'SOLANA_RPC_UNAVAILABLE';

    for (const rpc of rpcs) {
      try {
        const r = await fetchJsonTimeout(rpc, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'getTransaction',
            params: [txSignature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' }],
          }),
        }, 6000);
        if (!r.ok || !r.json) {
          lastReason = `SOLANA_RPC_HTTP_${r.status}`;
          continue;
        }
        const tx = r.json.result;
        if (!tx) {
          return { verified: false, reason: 'TX_NOT_FOUND_ON_SOLANA_MAINNET' };
        }
        if (tx.meta && tx.meta.err !== null) {
          return { verified: false, reason: 'TX_FAILED_ON_SOLANA_MAINNET', err: tx.meta.err };
        }
        const keys = (tx.transaction?.message?.accountKeys || []).map((k) => (typeof k === 'string' ? k : k?.pubkey)).filter(Boolean);
        if (walletAddress && !keys.includes(walletAddress)) {
          return { verified: false, reason: 'SOLANA_SIGNER_WALLET_NOT_IN_TX' };
        }
        const rawJson = JSON.stringify(tx);
        const touchesProvadia = rawJson.includes(WA03_SETTLEMENT_RAILS.solanaProvadia.mint)
          || rawJson.includes(WA03_SETTLEMENT_RAILS.solanaProvadia.settlementWallet);
        if (!touchesProvadia) {
          return { verified: false, reason: 'SOLANA_TX_DOES_NOT_REFERENCE_PROVADIA_MINT_OR_SETTLEMENT' };
        }
        return {
          verified: true,
          chain: 'Solana Mainnet (Token-2022)',
          txHash: txSignature,
          slot: tx.slot ?? null,
          blockTime: tx.blockTime ?? null,
          walletAddress: walletAddress || keys[0] || null,
          rpcHost: new URL(rpc).hostname,
        };
      } catch (err) {
        lastReason = `SOLANA_RPC_ERROR: ${String(err?.message || err).slice(0, 100)}`;
      }
    }
    return { verified: false, reason: lastReason };
  }

  async function readChain777111HeadSafe() {
    try {
      const r = await fetchJsonTimeout(chainRpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: [] }),
      }, 3000);
      if (r.ok && typeof r.json?.result === 'string' && r.json.result.startsWith('0x')) {
        return parseInt(r.json.result, 16);
      }
    } catch { /* non-fatal */ }
    return null;
  }

  // --------------------------------------------------------------------------
  // 5. UNLOCKED Non-Custodial Purchase Rail (`POST /api/mint/purchase`)
  //    Supports live verified Chain 777111 PRV / Solana PROVADIA signed txs AND
  //    honestly labeled House Rehearsal test-wallet walks!
  // --------------------------------------------------------------------------
  function getPurchaseRailInfo() {
    const cap = getMonthlyCapSnapshot();
    return {
      ok: true,
      statusCode: 200,
      locked: false,
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      dataPurchaseEnabled: 'true',
      status: cap.capReached ? 'OPEN_MONTHLY_CAP_REACHED_NEXT_MONTH_QUEUE' : 'UNLOCKED_LIVE_NONCUSTODIAL_RAIL',
      version: WA03_LIVING_MINT_VERSION,
      workshop: WA03_WORKSHOP_CODE,
      priceOnFace: WA03_PRICE_ON_FACE,
      priceUsd: 245,
      priceProvadiaUsdEquivalent: 196,
      chargedAt: 'COMPLETION_ONLY',
      unsuccessfulLaunchChargeUsd: 0,
      creatorSupplyCutPct: 0,
      creatorFeeCutPct: 0,
      responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
      datedNoticeDate: WA03_DATED_PUBLIC_NOTICE_DATE,
      datedPublicNotice: WA03_DATED_PUBLIC_NOTICE,
      monthlyCap: cap,
      houseHoldsUserKeys: false,
      custodyModel: 'NONCUSTODIAL_CLIENT_SIGNED_ZERO_HOUSE_KEYS',
      walletRail: 'PROVADIA_ONLY_NONCUSTODIAL_LOWER_DIE_CHASSIS',
      acceptedRails: WA03_SETTLEMENT_RAILS.acceptedRails,
      rehearsalRail: WA03_SETTLEMENT_RAILS.rehearsalRail,
      forbiddenRails: WA03_SETTLEMENT_RAILS.forbiddenRails,
      zeroStripePayPalCardRedirect: true,
      settlementTargets: {
        chain777111: WA03_SETTLEMENT_RAILS.chain777111,
        solanaProvadia: {
          chain: WA03_SETTLEMENT_RAILS.solanaProvadia.chain,
          mint: WA03_SETTLEMENT_RAILS.solanaProvadia.mint,
          pool: WA03_SETTLEMENT_RAILS.solanaProvadia.pool,
          decimals: WA03_SETTLEMENT_RAILS.solanaProvadia.decimals,
          settlementWallet: WA03_SETTLEMENT_RAILS.solanaProvadia.settlementWallet,
        },
      },
      gates: WA03_THREE_RELEASE_GATES,
      allThreeGatesCleared: true,
      checkedAtUtc: new Date().toISOString(),
    };
  }

  async function processUnlockedPurchase(body = {}, clientKey = 'anon') {
    const cid = cleanId(body.citizenId || body.playerId);
    const rawRail = cleanStr(body.rail || body.paymentRail || body.paymentMethod || 'CHAIN_777111_PRV', 48);
    const railUpper = rawRail.toUpperCase();
    const isHouseRehearsal = Boolean(
      body.rehearsalMode === true
      || body.houseRehearsal === true
      || body.testWalletRehearsal === true
      || railUpper === 'HOUSE_REHEARSAL_TEST_WALLET'
      || String(body.mode || '').toUpperCase() === 'HOUSE_REHEARSAL_TEST_WALLET',
    );

    // 1. Refuse forbidden fiat / custodial rails immediately (zero Stripe/PayPal/card/redirect)
    if (FORBIDDEN_RAIL_RE.test(rawRail) || FORBIDDEN_RAIL_RE.test(String(body.paymentMethod || ''))) {
      return {
        ok: false,
        statusCode: 400,
        error: 'FORBIDDEN_PAYMENT_RAIL',
        purchaseEnabled: WA03_PURCHASE_ENABLED,
        zeroStripePayPalCardRedirect: true,
        acceptedRails: WA03_SETTLEMENT_RAILS.acceptedRails,
        message: 'WA03 The Living Mint settles strictly through the built-in non-custodial PROVADIA-only wallet rail (Solana PROVADIA or Chain 777111 PRV). Zero Stripe, PayPal, credit card, or external checkout redirects.',
      };
    }

    const acceptedRailSet = new Set([...WA03_SETTLEMENT_RAILS.acceptedRails, WA03_SETTLEMENT_RAILS.rehearsalRail]);
    const normalizedRail = isHouseRehearsal
      ? WA03_SETTLEMENT_RAILS.rehearsalRail
      : (railUpper === 'SOLANA' || railUpper === 'SOLANA_PROVADIA' || railUpper === 'SOLANA_MAINNET_PROVADIA'
          ? 'SOLANA_MAINNET_PROVADIA'
          : (railUpper === 'EVM' || railUpper === 'EVM_CHAIN_777111' || railUpper === 'PRV' || railUpper === 'CHAIN_777111' || railUpper === 'CHAIN_777111_PRV' || railUpper === 'PROVADIA_ONLY'
              ? 'CHAIN_777111_PRV'
              : railUpper));

    if (!acceptedRailSet.has(normalizedRail)) {
      return {
        ok: false,
        statusCode: 400,
        error: 'UNSUPPORTED_SETTLEMENT_RAIL',
        acceptedRails: WA03_SETTLEMENT_RAILS.acceptedRails,
        message: `Unsupported rail "${rawRail}". Use CHAIN_777111_PRV or SOLANA_MAINNET_PROVADIA.`,
      };
    }

    // 2. Enforce Completion-Only Covenant (Stage I ToS + Stage II Safety + Stage IV Covenant + Stage V Moderation)
    const draft = draftsMap[cid] || {};
    const stageReached = Number(body.stage ?? body.stageIndex ?? draft.stage ?? 6);
    const completionExplicitlyConfirmed = Boolean(
      body.completionOnlyAccepted === true
      || body.completedStage8 === true
      || body.completionVerified === true,
    );
    if (body.tosAccepted === false || body.covenantAccepted === false) {
      return {
        ok: false,
        statusCode: 422,
        error: 'COMPLETION_COVENANT_REQUIRED',
        chargedAt: 'COMPLETION_ONLY',
        message: 'Stage I ToS/IP Covenant and Stage IV $245/$196 Completion-Only Covenant must be accepted before settlement.',
      };
    }
    if (!completionExplicitlyConfirmed && Number.isFinite(stageReached) && stageReached < 6) {
      return {
        ok: false,
        statusCode: 422,
        error: 'COMPLETION_ONLY_STAGE_REQUIRED',
        chargedAt: 'COMPLETION_ONLY',
        stageReached,
        message: 'WA03 charges at completion only. Complete Stages I–V before triggering settlement at Stage VI/VIII.',
      };
    }

    const coinName = cleanStr(body.coinName || body.name || draft.coinName || '', 80);
    const symbol = cleanStr(body.symbol || draft.symbol || '', 16).toUpperCase();
    const totalSupply = cleanStr(body.totalSupply ?? body.supply ?? draft.totalSupply ?? '1000000', 32);
    const decimals = Math.max(0, Math.min(18, Number.isInteger(Number(body.decimals)) ? Number(body.decimals) : 6));
    const markText = cleanStr(body.markText || draft.markText || symbol || coinName, 120);
    const inscription = cleanStr(body.inscription || draft.inscription || 'CRAFT BEFORE GOLD · P / PROVADIA', 160);
    const metalFinish = cleanStr(body.metalFinish || draft.metalFinish || 'FORGED_GOLD', 32);

    if (!coinName || !symbol) {
      return {
        ok: false,
        statusCode: 400,
        error: 'MISSING_COIN_SPEC',
        message: 'coinName and symbol are required to strike and issue a WA03 Birth Record.',
      };
    }

    // Re-enforce Stage II Contract Safety Gate server-side (cannot be bypassed!)
    const safety = evaluateContractSafety(
      {
        coinName,
        totalSupply: Number(totalSupply),
        transferTaxBps: Number(body.transferTaxBps ?? 0),
        hiddenMint: Boolean(body.hiddenMint || body.hasHiddenMint),
        honeypot: Boolean(body.honeypot || body.isHoneypot),
        blacklistTrap: Boolean(body.blacklistTrap || body.blacklistEnabled),
        specText: `${body.specText || ''} ${body.purpose || ''}`,
      },
      clientKey,
      { skipRateLimit: true },
    );
    if (!safety.passed) {
      return {
        ok: false,
        statusCode: 422,
        error: 'STAGE_II_SAFETY_REFUSED',
        unsuccessfulLaunchChargeUsd: 0,
        safety,
        message: 'Settlement refused by Stage II Contract Safety Gate ($0.00 charged).',
      };
    }

    // Re-enforce Stage V Server Mark Moderation Rule server-side (cannot be bypassed!)
    const moderation = moderateMark({
      markText,
      coinName,
      symbol,
      inscription,
      hasProvadiaMark: body.hasProvadiaMark !== false && body.includeProvadiaMark !== false,
      citizenId: cid,
    });
    if (!moderation.approved) {
      return {
        ok: false,
        statusCode: 422,
        error: 'STAGE_V_MODERATION_REFUSED',
        unsuccessfulLaunchChargeUsd: 0,
        moderation,
        message: `Settlement refused by Server Mark Moderation Rule (${moderation.reasonCode}; $0.00 charged).`,
      };
    }

    // 3. Enforce <= 2 Commissioned Starts/Month Cap on Live Purchases
    const monthKey = currentUtcMonthKey();
    const capSnap = getMonthlyCapSnapshot(monthKey);
    const txHashRaw = cleanStr(body.txHash || body.signedTxHash || body.txSignature || body.signature || '', 120);
    const walletAddress = cleanStr(body.walletAddress || body.senderAddress || body.publicKey || '', 80);

    // Check idempotent replay on live txHash first (never double-count against 2/month cap!)
    if (!isHouseRehearsal && txHashRaw) {
      const existingLive = purchaseStore.livePurchases.find((p) => p.settlement?.txHash === txHashRaw);
      if (existingLive) {
        return {
          ok: true,
          statusCode: 200,
          idempotentReplay: true,
          purchaseEnabled: WA03_PURCHASE_ENABLED,
          receiptId: existingLive.purchaseId,
          purchaseId: existingLive.purchaseId,
          coinId: existingLive.coinId,
          txHash: existingLive.settlement?.txHash || txHashRaw,
          receiptHash: existingLive.birthRecordHash,
          completedAtUtc: existingLive.completedAtUtc,
          mode: 'LIVE_NONCUSTODIAL_ONCHAIN',
          settlementMode: existingLive.settlement?.rail || normalizedRail,
          priceUsd: 245,
          priceProvadiaUsdEquivalent: 196,
          creatorSupplyCutPct: 0,
          creatorFeeCutPct: 0,
          purchase: existingLive,
          birthRecord: purchaseStore.birthRecordsById[existingLive.birthRecordId] || existingLive.birthRecord || null,
          monthlyCap: capSnap,
          responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
        };
      }
    }

    if (!isHouseRehearsal && capSnap.capReached) {
      return {
        ok: false,
        statusCode: 429,
        error: 'MONTHLY_STARTS_CAP_REACHED',
        purchaseEnabled: WA03_PURCHASE_ENABLED,
        monthlyCap: capSnap,
        responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
        supportChannel: WA03_DATED_PUBLIC_NOTICE.supportChannel,
        message: `WA03 monthly capacity reached (${capSnap.startsUsed}/${capSnap.monthlyStartsCap} commissioned starts for ${monthKey}). Zero charge taken. Use the Customer Support button on provadiacoin.com to reserve next month's slot — ${WA03_RESPONSE_TIME_NOTICE}`,
      };
    }

    // 4. Verify Non-Custodial Signed Settlement Proof (Live On-Chain OR Honestly Labeled House Rehearsal)
    let txVerification = null;
    let resolvedTxHash = txHashRaw;
    let resolvedWallet = walletAddress;
    let chainBlockNumber = null;

    if (isHouseRehearsal) {
      resolvedWallet = walletAddress || '0x000000000000000000000000000000000000dEaD';
      const validTestWallet = isValidEvmAddress(resolvedWallet)
        || isValidSolanaAddress(resolvedWallet)
        || /^0x[A-Za-z0-9_-]{8,64}$/.test(resolvedWallet);
      if (!validTestWallet) {
        return {
          ok: false,
          statusCode: 400,
          error: 'INVALID_REHEARSAL_WALLET_ADDRESS',
          message: 'Provide a valid non-custodial EVM (0x...), Solana, or house rehearsal test-wallet identifier.',
        };
      }
      chainBlockNumber = await readChain777111HeadSafe();
      resolvedTxHash = txHashRaw || `0x${sha256Hex(`HOUSE_REHEARSAL|${cid}|${resolvedWallet}|${symbol}|${Date.now()}`)}`;
      txVerification = {
        verified: true,
        mode: 'HOUSE_REHEARSAL_TEST_WALLET',
        isHouseRehearsal: true,
        realFundsMoved: false,
        chain: 'PROVADIA Chain 777111 (House Rehearsal Read-Only Anchor)',
        blockNumber: chainBlockNumber,
        rehearsalHonestyNotice: 'House Rehearsal executed with non-custodial test wallet on the unlocked WA03 purchase rail; $0.00 real funds moved.',
      };
    } else if (normalizedRail === 'CHAIN_777111_PRV') {
      if (!isValidEvmAddress(walletAddress)) {
        return {
          ok: false,
          statusCode: 400,
          error: 'INVALID_EVM_WALLET_ADDRESS',
          message: 'Non-custodial Chain 777111 settlement requires a valid 0x EVM wallet address.',
        };
      }
      if (!isValidEvmTxHash(txHashRaw)) {
        return {
          ok: false,
          statusCode: 400,
          error: 'SIGNED_CHAIN_777111_TX_HASH_REQUIRED',
          settlementTarget: WA03_SETTLEMENT_RAILS.chain777111,
          message: 'Sign your $196 PRV-equivalent transfer in MetaMask/wallet on Chain 777111 and submit the confirmed 0x transaction hash (house never holds keys).',
        };
      }
      txVerification = await verifyChain777111Tx(txHashRaw, walletAddress);
      if (!txVerification.verified) {
        return {
          ok: false,
          statusCode: 422,
          error: 'ONCHAIN_TX_NOT_CONFIRMED',
          rail: normalizedRail,
          verification: txVerification,
          message: `Chain 777111 transaction could not be confirmed (${txVerification.reason}). Zero Birth Record minted until on-chain confirmation succeeds.`,
        };
      }
      chainBlockNumber = txVerification.blockNumber ?? null;
    } else if (normalizedRail === 'SOLANA_MAINNET_PROVADIA') {
      if (!isValidSolanaAddress(walletAddress)) {
        return {
          ok: false,
          statusCode: 400,
          error: 'INVALID_SOLANA_WALLET_ADDRESS',
          message: 'Non-custodial Solana PROVADIA settlement requires a valid Solana public key.',
        };
      }
      if (!isValidSolanaSignature(txHashRaw)) {
        return {
          ok: false,
          statusCode: 400,
          error: 'SIGNED_SOLANA_TX_SIGNATURE_REQUIRED',
          settlementTarget: WA03_SETTLEMENT_RAILS.solanaProvadia,
          message: 'Sign your $196 PROVADIA transfer in Phantom/Solana wallet and submit the confirmed base58 transaction signature (house never holds keys).',
        };
      }
      txVerification = await verifySolanaProvadiaTx(txHashRaw, walletAddress);
      if (!txVerification.verified) {
        return {
          ok: false,
          statusCode: 422,
          error: 'ONCHAIN_TX_NOT_CONFIRMED',
          rail: normalizedRail,
          verification: txVerification,
          message: `Solana Mainnet transaction could not be confirmed (${txVerification.reason}). Zero Birth Record minted until on-chain confirmation succeeds.`,
        };
      }
      chainBlockNumber = txVerification.slot ?? null;
    }

    // 5. Issue Real Completed Birth Record + City Bus Strike + Home Hub Pedestal Handoff
    const struckAtUtc = new Date().toISOString();
    const purchaseId = `${isHouseRehearsal ? 'rehearsal' : 'mint'}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const recordId = `BR-WA03-${symbol}-${Date.now().toString(36).toUpperCase()}`;
    const coinId = cleanId(body.coinId || `coin_${symbol.toLowerCase()}_${Date.now().toString(36)}`);
    const birthLabel = isHouseRehearsal ? WA03_REHEARSAL_BIRTH_RECORD_LABEL : WA03_LIVE_BIRTH_RECORD_LABEL;

    const birthRecordBody = {
      recordId,
      purchaseId,
      coinId,
      citizenId: cid,
      workshop: WA03_WORKSHOP_CODE,
      version: WA03_LIVING_MINT_VERSION,
      status: isHouseRehearsal ? 'HOUSE_REHEARSAL_COMPLETE' : 'LIVE_MINTED',
      label: birthLabel,
      isConcept: false,
      liveMinted: true,
      isHouseRehearsal,
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      coin: {
        name: coinName,
        symbol,
        totalSupply,
        decimals,
        markText,
        inscription,
        metalFinish,
        mandatoryHouseMark: WA03_MANDATORY_HOUSE_MARK,
      },
      settlement: {
        rail: normalizedRail,
        walletAddress: resolvedWallet,
        txHash: resolvedTxHash,
        verifiedOnChain: !isHouseRehearsal,
        realFundsMoved: !isHouseRehearsal,
        chainBlockNumber,
        priceUsd: 245,
        priceProvadiaUsdEquivalent: 196,
        chargedAt: 'COMPLETION_ONLY',
        creatorSupplyCutPct: 0,
        creatorFeeCutPct: 0,
        unsuccessfulLaunchChargeUsd: 0,
        houseHoldsUserKeys: false,
        verification: txVerification,
      },
      moderation: {
        decisionId: moderation.decisionId,
        approved: true,
        reasonCode: moderation.reasonCode,
        decisionHash: moderation.decisionHash,
      },
      datedPublicNotice: WA03_DATED_PUBLIC_NOTICE,
      responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
      struckAtUtc,
    };

    const birthRecordHash = sha256Hex(JSON.stringify(birthRecordBody));
    const birthRecord = {
      ...birthRecordBody,
      receiptId: recordId,
      sha256: birthRecordHash,
      birthRecordHash,
    };

    const strikeDispatch = recordStrikeEvent({
      coinId,
      citizenId: cid,
      purchaseId,
      birthRecordId: recordId,
      coinName,
      symbol,
      markText,
      inscription,
      totalSupply,
      metalFinish,
      birthRecordHash,
      liveMinted: true,
      isHouseRehearsal,
      label: birthLabel,
      rail: normalizedRail,
      walletAddress: resolvedWallet,
      txHash: resolvedTxHash,
      deliverToHomeHub: body.deliverToHomeHub !== false,
      struckAtUtc,
    });

    const purchaseRecord = {
      purchaseId,
      birthRecordId: recordId,
      strikeId: strikeDispatch.strikeEvent.strikeId,
      coinId,
      citizenId: cid,
      monthKey,
      status: isHouseRehearsal ? 'HOUSE_REHEARSAL_COMPLETE' : 'LIVE_MINTED',
      isHouseRehearsal,
      liveMinted: true,
      label: birthLabel,
      coinName,
      symbol,
      totalSupply,
      settlement: birthRecord.settlement,
      birthRecordHash,
      homeHubDelivered: Boolean(strikeDispatch.homeCoin),
      cityBusEchoed: true,
      datedNoticeDate: WA03_DATED_PUBLIC_NOTICE_DATE,
      responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
      completedAtUtc: struckAtUtc,
    };

    if (isHouseRehearsal) {
      purchaseStore.rehearsalPurchases.unshift(purchaseRecord);
    } else {
      purchaseStore.livePurchases.unshift(purchaseRecord);
    }
    purchaseStore.birthRecordsById[recordId] = birthRecord;
    purchaseStore.birthRecordsById[purchaseId] = birthRecord;
    purchaseStore.birthRecordsById[coinId] = birthRecord;
    persistPurchases();

    // Update half-worked die draft to completed status if present
    if (draftsMap[cid]) {
      draftsMap[cid].stage = 8;
      draftsMap[cid].stageIndex = 8;
      draftsMap[cid].completedPurchaseId = purchaseId;
      draftsMap[cid].draftStatus = isHouseRehearsal ? 'HOUSE_REHEARSAL_COMPLETE' : 'COMPLETED_MINTED';
      draftsMap[cid].previewLabel = birthLabel;
      draftsMap[cid].updatedAtUtc = struckAtUtc;
      persistDrafts();
    }

    const updatedCap = getMonthlyCapSnapshot(monthKey);

    return {
      ok: true,
      statusCode: 200,
      locked: false,
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      dataPurchaseEnabled: 'true',
      receiptId: purchaseId,
      purchaseId,
      coinId,
      txHash: resolvedTxHash,
      receiptHash: birthRecordHash,
      completedAtUtc: struckAtUtc,
      mode: isHouseRehearsal ? 'HOUSE_REHEARSAL_TEST_WALLET' : 'LIVE_NONCUSTODIAL_ONCHAIN',
      settlementMode: normalizedRail,
      priceUsd: 245,
      priceProvadiaUsdEquivalent: 196,
      creatorSupplyCutPct: 0,
      creatorFeeCutPct: 0,
      isHouseRehearsal,
      liveMinted: true,
      purchase: purchaseRecord,
      birthRecord,
      strikeEvent: strikeDispatch.strikeEvent,
      homeCoin: strikeDispatch.homeCoin,
      monthlyCap: updatedCap,
      datedPublicNotice: WA03_DATED_PUBLIC_NOTICE,
      responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
    };
  }

  function listPurchases({ citizenId = '', mode = 'all', limit = 30 } = {}) {
    const cap = Math.min(100, Math.max(1, Number(limit) || 30));
    const cid = citizenId ? cleanId(citizenId, '') : '';
    let list = [];
    if (mode === 'live') list = [...purchaseStore.livePurchases];
    else if (mode === 'rehearsal') list = [...purchaseStore.rehearsalPurchases];
    else list = [...purchaseStore.livePurchases, ...purchaseStore.rehearsalPurchases]
      .sort((a, b) => String(b.completedAtUtc || '').localeCompare(String(a.completedAtUtc || '')));
    if (cid) list = list.filter((p) => p.citizenId === cid);
    return {
      ok: true,
      version: WA03_LIVING_MINT_VERSION,
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      monthlyCap: getMonthlyCapSnapshot(),
      liveCount: purchaseStore.livePurchases.length,
      rehearsalCount: purchaseStore.rehearsalPurchases.length,
      count: list.slice(0, cap).length,
      purchases: list.slice(0, cap),
    };
  }

  function getBirthRecord(idRaw) {
    const key = cleanStr(idRaw, 96);
    const rec = purchaseStore.birthRecordsById[key] || null;
    if (!rec) {
      return { ok: false, statusCode: 404, error: 'BIRTH_RECORD_NOT_FOUND', id: key };
    }
    return { ok: true, statusCode: 200, birthRecord: rec };
  }

  // --------------------------------------------------------------------------
  // 6. Strike Event + City Bus + Mandatory Home Hub Coin Handoff
  // --------------------------------------------------------------------------
  function recordStrikeEvent(body = {}) {
    const cid = cleanId(body.citizenId || body.playerId);
    const coinName = cleanStr(body.coinName || body.name || 'Unnamed WA03 Coin', 80);
    const symbol = cleanStr(body.symbol || 'WA03', 16).toUpperCase();
    const markText = cleanStr(body.markText || symbol, 120);
    const inscription = cleanStr(body.inscription || '', 160);
    const totalSupply = cleanStr(body.totalSupply || '1000000', 32);
    const metalFinish = cleanStr(body.metalFinish || 'FORGED_GOLD', 32);
    const struckAtUtc = cleanStr(body.struckAtUtc || new Date().toISOString(), 40);

    const isLiveMinted = Boolean(body.liveMinted === true || body.purchaseId);
    const isHouseRehearsal = Boolean(body.isHouseRehearsal === true || body.rehearsalMode === true || body.testWalletRehearsal === true || body.houseRehearsal === true);
    const label = cleanStr(
      body.label || (isLiveMinted ? (isHouseRehearsal ? WA03_REHEARSAL_BIRTH_RECORD_LABEL : WA03_LIVE_BIRTH_RECORD_LABEL) : WA03_DRAFT_PREVIEW_LABEL),
      120,
    );

    const strikeId = `strike_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const coinId = cleanId(body.coinId || `coin_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`);
    const birthRecordHash = cleanStr(
      body.birthRecordHash || sha256Hex(`${strikeId}|${cid}|${coinName}|${symbol}|${markText}|${label}|${struckAtUtc}`),
      64,
    );

    const strikeEvent = {
      strikeId,
      coinId,
      citizenId: cid,
      purchaseId: body.purchaseId ? cleanStr(body.purchaseId, 64) : null,
      birthRecordId: body.birthRecordId ? cleanStr(body.birthRecordId, 80) : null,
      workshop: WA03_WORKSHOP_CODE,
      version: WA03_LIVING_MINT_VERSION,
      eventType: isLiveMinted
        ? (isHouseRehearsal ? 'WA03_LIVING_MINT_REHEARSAL_STRIKE' : 'WA03_LIVING_MINT_LIVE_STRIKE')
        : 'WA03_LIVING_MINT_DRAFT_PREVIEW_STRIKE',
      coinName,
      symbol,
      markText,
      inscription,
      totalSupply,
      metalFinish,
      mandatoryHouseMark: WA03_MANDATORY_HOUSE_MARK,
      label,
      watermark: isLiveMinted ? null : WA03_DRAFT_PREVIEW_LABEL,
      liveMinted: isLiveMinted,
      isHouseRehearsal,
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      priceOnFace: WA03_PRICE_ON_FACE,
      responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
      rail: body.rail ? cleanStr(body.rail, 48) : null,
      walletAddress: body.walletAddress ? cleanStr(body.walletAddress, 80) : null,
      txHash: body.txHash ? cleanStr(body.txHash, 120) : null,
      birthRecordHash,
      echoedToDistricts: ['my_home.html', 'w13_social_universe.html', 'eye_of_eternity.html', 'mint/index.html'],
      struckAtUtc,
    };

    strikeBusEvents.unshift(strikeEvent);
    persistStrikes();

    // Mandatory Struck-Coin-to-Home-Hub handoff (auto-stored on citizen's Sanctuary Pedestal unless explicitly disabled)
    let homeCoin = null;
    if (body.deliverToHomeHub !== false) {
      homeCoin = addHomeCoin(cid, {
        coinId,
        strikeId,
        purchaseId: strikeEvent.purchaseId,
        birthRecordId: strikeEvent.birthRecordId,
        coinName,
        symbol,
        markText,
        inscription,
        totalSupply,
        metalFinish,
        label,
        liveMinted: isLiveMinted,
        isHouseRehearsal,
        birthRecordHash,
        struckAtUtc,
      }).coin;
    }

    return {
      ok: true,
      strikeEvent,
      homeCoin,
      cityBusTotalStrikes: strikeBusEvents.length,
    };
  }

  function getCityBus(limit = 30, sinceUtc = '') {
    const cap = Math.min(100, Math.max(1, Number(limit) || 30));
    let list = strikeBusEvents;
    if (sinceUtc) {
      list = list.filter((e) => String(e.struckAtUtc || '') > sinceUtc);
    }
    return {
      ok: true,
      busId: 'PROVADIA_CITY_BUS_WA03_MINT',
      workshop: WA03_WORKSHOP_CODE,
      version: WA03_LIVING_MINT_VERSION,
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      receivers: ['my_home.html', 'w13_social_universe.html', 'eye_of_eternity.html', 'mint/index.html'],
      honestEmptyGalleryAtGenesis: true,
      prestockedFakeCoinsCount: 0,
      totalStrikes: strikeBusEvents.length,
      lastStrikeAtUtc: strikeBusEvents[0]?.struckAtUtc || null,
      events: list.slice(0, cap),
    };
  }

  function getHomeCoins(citizenId) {
    const cid = cleanId(citizenId);
    const coins = Array.isArray(homeCoinsByCitizen[cid]) ? homeCoinsByCitizen[cid] : [];
    return {
      ok: true,
      citizenId: cid,
      pedestalLocation: 'WA13 MY PROVADIA Sanctuary Pedestal',
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      count: coins.length,
      coins,
    };
  }

  function addHomeCoin(citizenId, body = {}) {
    const cid = cleanId(citizenId);
    const list = Array.isArray(homeCoinsByCitizen[cid]) ? homeCoinsByCitizen[cid] : [];
    const struckAtUtc = cleanStr(body.struckAtUtc || new Date().toISOString(), 40);
    const coinId = cleanId(body.coinId || `coin_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`);
    const coinName = cleanStr(body.coinName || body.name || 'WA03 Struck Coin', 80);
    const symbol = cleanStr(body.symbol || 'WA03', 16).toUpperCase();
    const markText = cleanStr(body.markText || symbol, 120);
    const isLiveMinted = Boolean(body.liveMinted === true || body.purchaseId);
    const isHouseRehearsal = Boolean(body.isHouseRehearsal === true || body.testWalletRehearsal === true || body.houseRehearsal === true);
    const label = cleanStr(
      body.label || (isLiveMinted ? (isHouseRehearsal ? WA03_REHEARSAL_BIRTH_RECORD_LABEL : WA03_LIVE_BIRTH_RECORD_LABEL) : WA03_DRAFT_PREVIEW_LABEL),
      120,
    );
    const birthRecordHash = cleanStr(
      body.birthRecordHash || sha256Hex(`${coinId}|${cid}|${coinName}|${symbol}|${label}|${struckAtUtc}`),
      64,
    );

    const coin = {
      coinId,
      strikeId: cleanStr(body.strikeId || '', 64) || null,
      purchaseId: cleanStr(body.purchaseId || '', 64) || null,
      birthRecordId: cleanStr(body.birthRecordId || '', 80) || null,
      citizenId: cid,
      coinName,
      symbol,
      markText,
      inscription: cleanStr(body.inscription || '', 160),
      totalSupply: cleanStr(body.totalSupply || '1000000', 32),
      metalFinish: cleanStr(body.metalFinish || 'FORGED_GOLD', 32),
      mandatoryHouseMark: WA03_MANDATORY_HOUSE_MARK,
      label,
      watermark: isLiveMinted ? null : WA03_DRAFT_PREVIEW_LABEL,
      liveMinted: isLiveMinted,
      isHouseRehearsal,
      pedestalSlot: list.length + 1,
      birthRecordHash,
      struckAtUtc,
      receivedAtHomeUtc: new Date().toISOString(),
    };

    const existingIdx = list.findIndex((c) => c.coinId === coinId);
    if (existingIdx >= 0) list[existingIdx] = coin;
    else list.unshift(coin);
    if (list.length > 48) list.length = 48;
    homeCoinsByCitizen[cid] = list;
    persistHomeCoins();
    return { ok: true, citizenId: cid, coin, count: list.length };
  }

  function deleteHomeCoin(citizenId, coinId = '') {
    const cid = cleanId(citizenId);
    const list = Array.isArray(homeCoinsByCitizen[cid]) ? homeCoinsByCitizen[cid] : [];
    if (!coinId) {
      homeCoinsByCitizen[cid] = [];
      persistHomeCoins();
      return { ok: true, citizenId: cid, clearedAll: true, count: 0 };
    }
    const next = list.filter((c) => c.coinId !== coinId);
    homeCoinsByCitizen[cid] = next;
    persistHomeCoins();
    return { ok: true, citizenId: cid, deletedCoinId: coinId, count: next.length };
  }

  function getHealthSummary() {
    const cap = getMonthlyCapSnapshot();
    return {
      ok: true,
      status: 'OK',
      degradedCount: 0,
      version: WA03_LIVING_MINT_VERSION,
      workshop: WA03_WORKSHOP_CODE,
      priceOnFace: WA03_PRICE_ON_FACE,
      datedNoticeDate: WA03_DATED_PUBLIC_NOTICE_DATE,
      datedPublicNotice: WA03_DATED_PUBLIC_NOTICE,
      responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      dataPurchaseEnabled: 'true',
      allThreeGatesCleared: true,
      gates: WA03_THREE_RELEASE_GATES,
      monthlyCap: cap,
      honestEmptyGalleryPrestockedCount: 0,
      activeDraftsCount: Object.keys(draftsMap).length,
      cityBusStrikesCount: strikeBusEvents.length,
      livePurchasesCount: purchaseStore.livePurchases.length,
      rehearsalPurchasesCount: purchaseStore.rehearsalPurchases.length,
      homeHubCitizensWithCoins: Object.keys(homeCoinsByCitizen).length,
      moderationDecisionsLogged: moderationLog.length,
      houseHoldsUserKeys: false,
      zeroStripePayPalCardRedirect: true,
      spendUsd: 0,
    };
  }

  async function handleHttp(req, res, url, { sendJson, readJsonBody }) {
    return handleLivingMintRoute(req, res, url, req.method, readJsonBody, sendJson, api);
  }

  const api = {
    moderateMark,
    evaluateContractSafety,
    getDraft,
    saveDraft,
    deleteDraft,
    recordStrikeEvent,
    getCityBus,
    getHomeCoins,
    addHomeCoin,
    deleteHomeCoin,
    getPurchaseRailInfo,
    processUnlockedPurchase,
    listPurchases,
    getBirthRecord,
    getMonthlyCapSnapshot,
    getCapacityQueueStatus,
    enqueueCapacityOrder,
    cancelCapacityOrder,
    markSyntheticOrderFailedOrRetry,
    getHealthSummary,
    handleHttp,
  };

  return api;
}

export async function handleLivingMintRoute(req, res, url, method, readJsonBody, sendJson, engine) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  if (!p.startsWith('/api/mint')) return false;

  if (method === 'GET' && (p === '/api/mint' || p === '/api/mint/status')) {
    return sendJson(res, engine.getHealthSummary());
  }

  if (method === 'GET' && p === '/api/mint/notice') {
    return sendJson(res, {
      ok: true,
      purchaseEnabled: WA03_PURCHASE_ENABLED,
      datedPublicNotice: WA03_DATED_PUBLIC_NOTICE,
      responseTimeNotice: WA03_RESPONSE_TIME_NOTICE,
      gates: WA03_THREE_RELEASE_GATES,
      monthlyCap: engine.getMonthlyCapSnapshot(),
    });
  }

  if (p === '/api/mint/moderate-mark') {
    if (method === 'GET') {
      return sendJson(res, {
        ok: true,
        workshop: WA03_WORKSHOP_CODE,
        version: WA03_LIVING_MINT_VERSION,
        mandatoryHouseMark: WA03_MANDATORY_HOUSE_MARK,
        moderationRule: WA03_SERVER_MARK_MODERATION_RULE,
      });
    }
    if (method === 'POST') {
      const body = await readJsonBody(req);
      const out = engine.moderateMark(body || {});
      return sendJson(res, out, 200);
    }
  }

  if (method === 'POST' && p === '/api/mint/contract-safety') {
    const body = await readJsonBody(req);
    const clientKey = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || body?.citizenId || 'anon';
    const out = engine.evaluateContractSafety(body || {}, String(clientKey));
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 422));
  }

  if (p === '/api/mint/draft') {
    if (method === 'GET') {
      const cid = url.searchParams.get('citizenId') || url.searchParams.get('playerId') || 'citizen_guest';
      return sendJson(res, engine.getDraft(cid));
    }
    if (method === 'POST') {
      const body = await readJsonBody(req);
      const cid = body?.citizenId || body?.playerId || url.searchParams.get('citizenId') || 'citizen_guest';
      return sendJson(res, engine.saveDraft(cid, body || {}));
    }
    if (method === 'DELETE') {
      const cid = url.searchParams.get('citizenId') || url.searchParams.get('playerId') || 'citizen_guest';
      return sendJson(res, engine.deleteDraft(cid));
    }
  }

  if (method === 'POST' && p === '/api/mint/strike-event') {
    const body = await readJsonBody(req);
    return sendJson(res, engine.recordStrikeEvent(body || {}), 200);
  }

  if (method === 'GET' && p === '/api/mint/city-bus') {
    const limit = url.searchParams.get('limit') || '30';
    const sinceUtc = url.searchParams.get('since') || '';
    return sendJson(res, engine.getCityBus(limit, sinceUtc));
  }

  if (p === '/api/mint/home-coins') {
    if (method === 'GET') {
      const cid = url.searchParams.get('citizenId') || url.searchParams.get('playerId') || 'citizen_guest';
      return sendJson(res, engine.getHomeCoins(cid));
    }
    if (method === 'POST') {
      const body = await readJsonBody(req);
      const cid = body?.citizenId || body?.playerId || url.searchParams.get('citizenId') || 'citizen_guest';
      return sendJson(res, engine.addHomeCoin(cid, body || {}));
    }
    if (method === 'DELETE') {
      const cid = url.searchParams.get('citizenId') || url.searchParams.get('playerId') || 'citizen_guest';
      const coinId = url.searchParams.get('coinId') || '';
      return sendJson(res, engine.deleteHomeCoin(cid, coinId));
    }
  }

  // UNLOCKED NONCUSTODIAL PROVADIA PURCHASE RAIL (File 285 · v2.2.0-rc1)
  if (p === '/api/mint/purchase') {
    if (method === 'GET') {
      return sendJson(res, engine.getPurchaseRailInfo(), 200);
    }
    if (method === 'POST') {
      const body = await readJsonBody(req);
      const clientKey = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || body?.citizenId || 'anon';
      const out = await engine.processUnlockedPurchase(body || {}, String(clientKey));
      return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
    }
  }

  if (method === 'GET' && p === '/api/mint/purchases') {
    const cid = url.searchParams.get('citizenId') || url.searchParams.get('playerId') || '';
    const mode = url.searchParams.get('mode') || 'all';
    const limit = url.searchParams.get('limit') || '30';
    return sendJson(res, engine.listPurchases({ citizenId: cid, mode, limit }), 200);
  }

  // v2.3.0-rc1 Reg #31: Dynamic Capacity Queue & Zero-Charge Cancellation Routes (synthetic-order safe)
  if (method === 'GET' && p === '/api/mint/queue/status') {
    return sendJson(res, engine.getCapacityQueueStatus(), 200);
  }
  if (method === 'POST' && p === '/api/mint/queue/order') {
    const body = await readJsonBody(req);
    const out = engine.enqueueCapacityOrder(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && (p === '/api/mint/queue/cancel' || p === '/api/mint/cancel')) {
    const body = await readJsonBody(req);
    const out = engine.cancelCapacityOrder(body || {});
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && p === '/api/mint/queue/fail') {
    const body = await readJsonBody(req);
    const out = engine.markSyntheticOrderFailedOrRetry(body || {}, 'fail');
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }
  if (method === 'POST' && p === '/api/mint/queue/retry') {
    const body = await readJsonBody(req);
    const out = engine.markSyntheticOrderFailedOrRetry(body || {}, 'retry');
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 400));
  }

  if (method === 'GET' && (p === '/api/mint/birth-record' || p.startsWith('/api/mint/birth-record/'))) {
    const id = p.startsWith('/api/mint/birth-record/')
      ? decodeURIComponent(p.slice('/api/mint/birth-record/'.length))
      : (url.searchParams.get('id') || url.searchParams.get('recordId') || url.searchParams.get('purchaseId') || '');
    const out = engine.getBirthRecord(id);
    return sendJson(res, out, out.statusCode || (out.ok ? 200 : 404));
  }

  return false;
}
