// PROVADIA v80.0 — Section 4.3: ONE authoritative strict non-mixing Two-Track Commerce engine
// File: /root/provadia-forge/src/commerce/provadia_unified_treasury_ads_leases_and_resale_v80.mjs
//
// Used server-side by :4578 (v72_organism/runtime/live_stripe_paypal_4rail_service.mjs, REGIME_B_* now derive
// from this table) and by the v78 marketplace engine (server/opt_provadia/v78/marketplace_v78_engine.mjs,
// rail guard on rehearsal orders). The pure exports at the top have NO side effects; only the
// UnifiedCommerceEngineV80 class opens SQLite.
//
// TRACK 1 (Regime A · 4 rails: Stripe hosted SAQ-A, PayPal hosted, Solana PROVADIA Coin, Chain 777111)
//   physical local/shipped goods, freelance gigs (milestone escrow), digital goods/kits, .edu forge add-ons
//   (85/15), house Regime-A catalog (software deeds, WA03 $245/$196, Quote Studio $149/$399/$1,250,
//   Citizen Pro $9/mo, Merchant Pro $29/mo, OneJobKits PDFs).
//   Fees: USD rails 6% with processor floor (goods/gigs) · 80/20 digital · 85/15 .edu;
//         PROVADIA Coin 3% goods/gigs · 85/15 digital; Chain 777111 2.5% goods/gigs · 85/15 digital;
//         14-day refund reserve on fiat proceeds.
// TRACK 2 (Regime B · 2 rails ONLY: PROVADIA Coin + Chain 777111; Stripe/PayPal → HTTP 403
//   ERR_REGIME_B_FIAT_FORBIDDEN): hologram/balcony/elevator/billboard ads, 3D store-space leases, permanent
//   store deeds, primary apartments / penthouses / orbital suites / islands / 1-of-1 NFTs, ALL vehicles /
//   vessels / aircraft / shuttle berths / naval assets (forensic gap #10 closed), decorated resales 80/20 or
//   80/15/5 (verified single-level W19 referrer, maxDepth 1) with No-Loss floor, atomic deed+furniture transfer.
// FREE: 2 WA13 citizen homes at $0 forever; all 495 in-city softwares $0.00.
//
// Honesty rules: prices are ALWAYS server-side (client priceUsd ignored). Fulfilment ONLY on a verified
// webhook (Track 1 fiat, handled by :4578) or a verified on-chain confirmation. With no Founder keys / no
// configured treasury receive address the engine returns honest UNARMED states — it never fakes a payment.
// FVR-19: AI has NO wallet-signing authority (walletSigningAllowedForAi = false); this engine never signs or
// broadcasts a chain transaction — it only verifies confirmations that citizens' own wallets produced.
// Public treasury label: "PROVADIA TREASURY & PROPERTY AUTHORITY". A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { V79_MACRO_DISTRICTS_13 } from '../../v77-hypercity/v79_world_multifloor_registry_173.mjs';
import { canonicalJson, loadOrCreateEd25519Signer, sniffMime, VERDICTS } from '../security/ad_and_ugc_safety_moderation_gate_v80.mjs';

export const UNIFIED_COMMERCE_VERSION = '80.0.0-two-track-unified-commerce';
export const TREASURY_LABEL = 'PROVADIA TREASURY & PROPERTY AUTHORITY';
export const CREDIT = 'A PROVADIA Production.';
export const FVR19 = Object.freeze({ walletSigningAllowedForAi: false, sovereignShieldMutationsByAi: 'signAllowed:false', chain777111WalletMutationsByAi: 'signAllowed:false' });
export const GATE23_UNARMED = 'WEBHOOK_AND_SERVICE_VERIFIED_AWAITING_FOUNDER_LIVE_KEYS';
export const FILE_195_REFERENCE_USD_PER_PRV = 0.0001224; // reference constant (not a live oracle)

// ---------------------------------------------------------------------------------------------------
// Rails
// ---------------------------------------------------------------------------------------------------
export const RAILS = Object.freeze({
  stripe: { id: 'stripe', label: 'Stripe Hosted Checkout (SAQ-A)', fiat: true },
  paypal: { id: 'paypal', label: 'PayPal Hosted Checkout', fiat: true },
  solana_prv: { id: 'solana_prv', label: 'Solana PROVADIA Coin', fiat: false, mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump' },
  chain_777111: { id: 'chain_777111', label: 'Sovereign Chain 777111', fiat: false, chainId: 777111, prvErc20: '0x5FbDB2315678afecb367f032d93F642f64180aa3' },
});
export const TRACK1_RAILS = Object.freeze(['stripe', 'paypal', 'solana_prv', 'chain_777111']);
export const TRACK2_RAILS = Object.freeze(['solana_prv', 'chain_777111']);

export function normalizeRail(raw) {
  const r = String(raw || '').toLowerCase().replace(/[^a-z0-9_]/g, '_');
  if (r.startsWith('stripe') || r === 'card' || r === 'usd_card') return 'stripe';
  if (r.startsWith('paypal')) return 'paypal';
  if (r === 'solana' || r === 'solana_prv' || r === 'prv' || r === 'provadia_coin' || r === 'solana_provadia_coin' || r === 'coin') return 'solana_prv';
  if (r === 'chain_777111' || r === '777111' || r === 'chain' || r === 'evm_777111' || r === 'chain777111') return 'chain_777111';
  return r || 'unknown';
}

// Chain 777111 contract adapters referenced by each track (from v79 22-contract registry — references only,
// this engine never signs/broadcasts).
export const CONTRACT_ADAPTERS = Object.freeze({
  C10: { name: 'ProvadiaChamberEscrow', address: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788', use: 'gig milestone escrow / resale escrow' },
  C11: { name: 'ProvadiaAtomicSwap', address: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e', use: 'atomic deed + furniture transfer settlement' },
  C12: { name: 'ProvadiaMerchantCommerce', address: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0', use: 'goods / ads checkout' },
  C13: { name: 'ProvadiaStreamingSubscriptions', address: '0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82', use: 'time-locked ad terms / lease renewals' },
  C18: { name: 'ProvadiaPropertyAndProductDeeds', address: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d', use: 'property, store, vehicle deeds + No-Loss floor' },
});

// ---------------------------------------------------------------------------------------------------
// Explicit asset-type → track / regime table (THE authority)
// ---------------------------------------------------------------------------------------------------
const T1 = (feeKind, label, extra = {}) => Object.freeze({ track: 1, regime: 'A', rails: TRACK1_RAILS, feeKind, label, contract: 'C12', ...extra });
const T2 = (label, extra = {}) => Object.freeze({ track: 2, regime: 'B', rails: TRACK2_RAILS, feeKind: 'TRACK2', label, contract: 'C18', ...extra });
export const ASSET_TYPE_TABLE = Object.freeze({
  // ---- Track 1 ----
  physical_local_pickup: T1('goods', 'Physical goods — local pickup (2-tap QR/PIN escrow)'),
  physical_shipped: T1('goods', 'Physical goods — shipped'),
  freelance_gig: T1('goods', 'Freelance gig (milestone escrow)', { contract: 'C10', escrow: 'MILESTONE' }),
  digital_good: T1('digital', 'Digital good'),
  digital_kit: T1('digital', 'Digital kit / template'),
  edu_forge_addon: T1('edu_forge', '.edu Student Forge add-on (85/15)'),
  house_software_deed: T1('digital', 'House software offline deed (Regime A catalog)'),
  living_mint_wa03: T1('digital', 'WA03 Living Mint ($245 USD / $196 PROVADIA Coin −20%)'),
  quote_studio: T1('digital', '1,086-Video Quote Studio ($149 / $399 / $1,250)'),
  citizen_pro_subscription: T1('digital', 'Citizen Pro $9/mo'),
  merchant_pro_subscription: T1('digital', 'Merchant Pro $29/mo'),
  onejobkits_pdf: T1('digital', 'OneJobKits PDF (unarmed until deliverable files exist)'),
  // ---- Track 2 ----
  hologram_ad: T2('Hologram pedestal ad', { contract: 'C13', ad: true }),
  balcony_ad: T2('Balcony video ad', { contract: 'C13', ad: true }),
  elevator_ad_frame: T2('Glass-elevator ad frame', { contract: 'C13', ad: true }),
  billboard_ad: T2('Billboard ad', { contract: 'C13', ad: true }),
  store_space_lease: T2('3D store-space lease ($19/mo · $99/6mo · $179/yr)', { contract: 'C13', lease: true }),
  permanent_store_deed: T2('Permanent store deed ($299–$499)'),
  virtual_apartment: T2('Primary virtual apartment'),
  highrise_penthouse: T2('High-rise penthouse'),
  orbital_suite: T2('Orbital suite'),
  island: T2('Island'),
  nft_1of1: T2('1-of-1 NFT'),
  vehicle: T2('Vehicle (car / skycar / hypercar)', { vehicleClass: 'VEHICLE' }),
  vessel: T2('Vessel (yacht / boat / submarine)', { vehicleClass: 'VESSEL' }),
  aircraft: T2('Aircraft (jet / helicopter / VTOL)', { vehicleClass: 'AIRCRAFT' }),
  shuttle_berth: T2('Orbital shuttle berth', { vehicleClass: 'SHUTTLE_BERTH' }),
  naval_asset: T2('#336 naval asset', { vehicleClass: 'NAVAL' }),
  decorated_resale: T2('Decorated resale (80/20 or 80/15/5, No-Loss floor)', { contract: 'C11', resale: true }),
  // ---- Free ----
  wa13_free_home: Object.freeze({ track: 'FREE', regime: 'FREE', rails: Object.freeze([]), feeKind: 'FREE', label: 'WA13 free citizen home ($0 forever)', contract: 'C18' }),
});
export const TRACK1_ASSET_TYPES = Object.freeze(Object.keys(ASSET_TYPE_TABLE).filter((k) => ASSET_TYPE_TABLE[k].track === 1));
export const TRACK2_ASSET_TYPES = Object.freeze(Object.keys(ASSET_TYPE_TABLE).filter((k) => ASSET_TYPE_TABLE[k].track === 2));

// Legacy / alias categories (lower-case) that MUST be treated as Track 2. Superset of the old REGIME_B_TYPES,
// plus the vehicle / vessel / aircraft / shuttle / naval rule the v80 forensic audit found missing (gap #10).
export const TRACK2_TYPE_SET = Object.freeze(new Set([
  ...TRACK2_ASSET_TYPES,
  'property', 'property_deed', 'resale_deed', 'house', 'villa', 'townhouse', 'skyscraper', 'sky_apartment', 'penthouse',
  'orbital_unit', 'planet', 'island', 'balcony_video_ad', 'plaza_video_ad', 'ad_frame', 'nft', '1of1_nft', 'living_coin_1of1_nft',
  'wa26_real_estate', 'wa26_resale', 'store_lease', 'store_deed', 'lease', 'apartment',
  'car', 'cars', 'skycar', 'hypercar', 'motorcycle', 'truck', 'yacht', 'boat', 'ship', 'submarine', 'jet', 'plane', 'airplane',
  'helicopter', 'vtol', 'drone_vehicle', 'bus', 'maglev', 'train', 'tram', 'shuttle_berth_deed', 'orbital_berth', 'starship', 'shuttle', 'spacecraft', 'naval', 'warship', 'vehicle_deed', 'vessel_deed', 'aircraft_deed',
]));
export const TRACK2_SKU_PREFIX_RE = /^(WA26|WA13|DIM4-|ORBIT-|ORBITAL-|CP-0|PARCEL-|AUTO-PARCEL|AD-FRAME|AD-|BALCONY-AD|HOLO-AD|ELEV-AD|BILLBOARD-AD|WA30|NFT-|VILLA-|HOUSE-|SKY-APT|PENTHOUSE-|ISLAND-|IA-\d|LEASE-|STORE-LEASE|STORE-DEED|SPACE-|RESALE-|VEH-|VEHICLE-|BUS-|MAGLEV-|TRAIN-|TRAM-|CAR-|SKYCAR-|HYPERCAR-|VESSEL-|YACHT-|BOAT-|SUBMARINE-|AIRCRAFT-|JET-|HELI-|VTOL-|SHUTTLE-|BERTH-|NAVAL-|N336-|336-)/i;

/** Classify any request into exactly one track. Track 2 wins on ANY Track 2 signal (fail-closed toward crypto-only). */
export function classifyAsset({ assetType = '', skuId = '', itemCategory = '', itemType = '', regime = '' } = {}) {
  const at = String(assetType || '').toLowerCase();
  const cat = String(itemCategory || itemType || '').toLowerCase();
  const sku = String(skuId || '').trim();
  const signals = [];
  if (ASSET_TYPE_TABLE[at]) signals.push({ via: 'assetType', value: at, track: ASSET_TYPE_TABLE[at].track });
  if (cat && TRACK2_TYPE_SET.has(cat)) signals.push({ via: 'itemCategory', value: cat, track: 2 });
  if (sku && TRACK2_SKU_PREFIX_RE.test(sku)) signals.push({ via: 'skuPrefix', value: sku, track: 2 });
  if (String(regime || '').toUpperCase() === 'B') signals.push({ via: 'regime', value: 'B', track: 2 });
  const isFree = at === 'wa13_free_home' || /^WA13-FREE/i.test(sku);
  if (isFree) return { track: 'FREE', regime: 'FREE', assetType: 'wa13_free_home', rails: [], signals, label: ASSET_TYPE_TABLE.wa13_free_home.label };
  const track2 = signals.some((s) => s.track === 2);
  const resolvedType = ASSET_TYPE_TABLE[at] ? at : (track2 ? (TRACK2_ASSET_TYPES.includes(cat) ? cat : 'track2_generic') : (at || 'house_software_deed'));
  if (track2) return { track: 2, regime: 'B', assetType: resolvedType, rails: [...TRACK2_RAILS], signals, label: ASSET_TYPE_TABLE[resolvedType]?.label || 'Track 2 asset' };
  return { track: 1, regime: 'A', assetType: resolvedType, rails: [...TRACK1_RAILS], signals, label: ASSET_TYPE_TABLE[resolvedType]?.label || 'Track 1 asset' };
}

/** Rail law. Returns { ok:true } or the exact 403 / 400 body. */
export function assertRailPermitted(classification, rawRail) {
  const rail = normalizeRail(rawRail);
  if (!RAILS[rail]) return { ok: false, httpStatus: 400, errorCode: 'ERR_UNKNOWN_RAIL', rail };
  if (classification.track === 'FREE') return { ok: false, httpStatus: 400, errorCode: 'ERR_FREE_ASSET_NO_PAYMENT', rail, message: 'WA13 citizen homes are $0 forever — no payment rail is used.' };
  if (classification.track === 2 && RAILS[rail].fiat) {
    return {
      ok: false, httpStatus: 403, errorCode: 'ERR_REGIME_B_FIAT_FORBIDDEN', rail, track: 2,
      allowedRails: [...TRACK2_RAILS],
      message: 'Track 2 (virtual real estate, store leases & deeds, hologram/balcony/elevator/billboard ads, 1-of-1 NFTs, vehicles, vessels, aircraft, shuttle berths, decorated resales) settles strictly on Solana PROVADIA Coin or Sovereign Chain 777111.',
    };
  }
  return { ok: true, rail, track: classification.track };
}

// ---------------------------------------------------------------------------------------------------
// Track 1 fee engine (integer cents, BigInt)
// ---------------------------------------------------------------------------------------------------
export const TRACK1_FEE_SCHEDULE = Object.freeze({
  goods: { fiatBps: 600, solanaBps: 300, chainBps: 250, label: '6% USD (processor floor) · 3% PROVADIA Coin · 2.5% Chain 777111' },
  digital: { fiatBps: 2000, solanaBps: 1500, chainBps: 1500, label: '80/20 USD · 85/15 PROVADIA Coin · 85/15 Chain 777111' },
  edu_forge: { fiatBps: 1500, solanaBps: 1500, chainBps: 1500, label: '85/15 on all rails (.edu verified)' },
  processor: { pctBps: 290, fixedCents: 30, floorMarginCents: 10, label: 'Stripe/PayPal 2.9% + $0.30; platform fee never below processor cost + $0.10' },
  fiatRefundReserveDays: 14,
});
export const TRUST_RANK_GOODS_DISCOUNT_BPS = Object.freeze({ BRONZE: 0, SILVER: 25, GOLD: 50, PLATINUM: 75 });

export function calculateTrack1FeeQuote({ feeKind = 'goods', assetType = '', rail = 'stripe', grossCents = 10000, sellerTrustRank = 'BRONZE' } = {}) {
  const kind = ASSET_TYPE_TABLE[assetType]?.feeKind || feeKind;
  const sched = TRACK1_FEE_SCHEDULE[kind];
  if (!sched) throw Object.assign(new Error('UNKNOWN_TRACK1_FEE_KIND: ' + kind), { httpStatus: 400 });
  const r = normalizeRail(rail);
  if (!TRACK1_RAILS.includes(r)) throw Object.assign(new Error('ERR_UNKNOWN_RAIL'), { httpStatus: 400 });
  const gross = BigInt(Math.max(100, Math.round(Number(grossCents))));
  const isFiat = RAILS[r].fiat;
  let bps = BigInt(isFiat ? sched.fiatBps : (r === 'solana_prv' ? sched.solanaBps : sched.chainBps));
  const rank = String(sellerTrustRank || 'BRONZE').toUpperCase();
  if (kind === 'goods') bps -= BigInt(TRUST_RANK_GOODS_DISCOUNT_BPS[rank] ?? 0);
  const ceilDiv = (a, b) => (a + b - 1n) / b;
  const pctFee = ceilDiv(gross * bps, 10000n);
  const processorCents = isFiat ? ceilDiv(gross * BigInt(TRACK1_FEE_SCHEDULE.processor.pctBps), 10000n) + BigInt(TRACK1_FEE_SCHEDULE.processor.fixedCents) : 0n;
  const floor = isFiat ? processorCents + BigInt(TRACK1_FEE_SCHEDULE.processor.floorMarginCents) : 1n;
  const houseFeeCents = pctFee > floor ? pctFee : floor;
  const sellerNetCents = gross - houseFeeCents;
  const platformNetCents = houseFeeCents - processorCents;
  const releaseRule = isFiat ? `RESERVED_${TRACK1_FEE_SCHEDULE.fiatRefundReserveDays}_DAYS_THEN_RELEASE` : 'RELEASE_ON_VERIFIED_ONCHAIN_CONFIRMATION';
  const split = kind === 'goods' ? `${(Number(bps) / 100).toFixed(2)}%` : `${100 - Number(bps) / 100}/${Number(bps) / 100}`;
  return {
    ok: true, track: 1, feeKind: kind, rail: r, sellerTrustRank: rank,
    effectiveBps: Number(bps), split,
    grossCents: Number(gross), processorCents: Number(processorCents), houseFeeCents: Number(houseFeeCents),
    platformNetCents: Number(platformNetCents), sellerNetCents: Number(sellerNetCents),
    processorFloorApplied: isFiat && floor >= pctFee,
    fiatRefundReserveDays: isFiat ? TRACK1_FEE_SCHEDULE.fiatRefundReserveDays : 0,
    sellerReleaseRule: releaseRule,
    positiveMarginVerified: platformNetCents > 0n && sellerNetCents > 0n,
    treasury: TREASURY_LABEL,
  };
}

export function runTrack1FeeMatrixSelfTest() {
  const kinds = ['goods', 'digital', 'edu_forge'];
  const amounts = [500, 1500, 10000, 250000];
  const ranks = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'];
  const checks = [];
  for (const k of kinds) for (const r of TRACK1_RAILS) for (const a of amounts) for (const rk of ranks) {
    const q = calculateTrack1FeeQuote({ feeKind: k, rail: r, grossCents: a, sellerTrustRank: rk });
    checks.push({ key: `${k}:${r}:${a}:${rk}`, pass: q.positiveMarginVerified && q.houseFeeCents + q.sellerNetCents === a, platformNetCents: q.platformNetCents, sellerNetCents: q.sellerNetCents });
  }
  const minNet = checks.reduce((m, c) => Math.min(m, c.platformNetCents), Infinity);
  return { ok: checks.every((c) => c.pass), totalPermutationsTested: checks.length, failedCount: checks.filter((c) => !c.pass).length, minPlatformNetCents: minNet, failures: checks.filter((c) => !c.pass).slice(0, 5) };
}

// ---------------------------------------------------------------------------------------------------
// Track 2 server-side price book (USD-equivalent cents; settled in PROVADIA Coin / Chain 777111 only)
// ---------------------------------------------------------------------------------------------------
export const AD_MONTHLY_CENTS = Object.freeze({ local: 1500, prime: 4900 });
export const AD_PLANS = Object.freeze({
  AD_24H: { label: '24 hours', days: 1, priceFor: () => 500 },
  AD_1MO: { label: '1 month', days: 30, priceFor: (pl) => AD_MONTHLY_CENTS[pl] },
  AD_6MO: { label: '6 months (−15%)', days: 182, priceFor: (pl) => Math.round(AD_MONTHLY_CENTS[pl] * 6 * 0.85) },
  AD_1YR: { label: '1 year (−25%)', days: 365, priceFor: (pl) => Math.round(AD_MONTHLY_CENTS[pl] * 12 * 0.75) },
});
export const LEASE_PLANS = Object.freeze({
  LEASE_1MO: { label: '1 month', days: 30, cents: 1900 },
  LEASE_6MO: { label: '6 months', days: 182, cents: 9900 },
  LEASE_1YR: { label: '1 year', days: 365, cents: 17900 },
});
export const LEASE_RENEWAL_NOTICE_DAYS = 7;
export const STORE_DEED_TIERS = Object.freeze({ STANDARD: 29900, CORNER: 39900, PRIME: 49900 });
export const PRIMARY_PROPERTY_CENTS = Object.freeze({ virtual_apartment: 15200, highrise_penthouse: 199200, orbital_suite: 249000, island: 499000, nft_1of1: 99900 });
export const VEHICLE_CATALOG = Object.freeze([
  { id: 'VEH-SKYCAR-AURELIAN-01', type: 'vehicle', title: 'Aurelian Gold Skycar', cents: 14900 },
  { id: 'VEH-HYPERCAR-OBSIDIAN-01', type: 'vehicle', title: 'Obsidian Hypercar (Grand Prix livery)', cents: 34900 },
  { id: 'VESSEL-YACHT-VARNA-01', type: 'vessel', title: 'Varna Harbor Super-Yacht', cents: 89900 },
  { id: 'VESSEL-SUBMARINE-ABYSS-01', type: 'vessel', title: 'Abyssal −240 m Submarine', cents: 129900 },
  { id: 'AIRCRAFT-JET-SAPPHIRE-01', type: 'aircraft', title: 'Sapphire Sky-Jet', cents: 199900 },
  { id: 'BERTH-SHUTTLE-ORBITAL-01', type: 'shuttle_berth', title: 'Orbital Shuttle Berth (Starport Bay 1)', cents: 59900 },
  { id: 'NAVAL-336-SOVEREIGN-01', type: 'naval_asset', title: '#336 Sovereign Naval Flagship', cents: 249900 },
]);

export function quoteAdPlan({ planId = 'AD_1MO', placement = 'local' } = {}) {
  const plan = AD_PLANS[planId];
  if (!plan) throw Object.assign(new Error('UNKNOWN_AD_PLAN: ' + planId), { httpStatus: 400 });
  const pl = placement === 'prime' ? 'prime' : 'local';
  return { planId, placement: pl, label: plan.label, days: plan.days, cents: plan.priceFor(pl) };
}

/** Decorated resale split. 80/20, or 80/15/5 with a VERIFIED single-level W19 referrer (maxDepth 1). No-Loss floor enforced. */
export function computeResaleSplit({ askCents, noLossFloorCents, referrer = null, sellerPassportId = null, buyerPassportId = null } = {}) {
  const ask = Math.round(Number(askCents));
  const floor = Math.round(Number(noLossFloorCents || 0));
  if (!Number.isFinite(ask) || ask <= 0) return { valid: false, errorCode: 'INVALID_ASK' };
  if (ask < floor) return { valid: false, errorCode: 'NO_LOSS_FLOOR_VIOLATION', askCents: ask, noLossFloorCents: floor, message: `Resale ask ${(ask / 100).toFixed(2)} is below the No-Loss floor ${(floor / 100).toFixed(2)}.` };
  const refOk = Boolean(referrer && referrer.verified === true && Number(referrer.depth ?? 1) === 1 && referrer.passportId && referrer.passportId !== sellerPassportId && referrer.passportId !== buyerPassportId);
  const sellerCents = Math.floor((ask * 80) / 100);
  const referrerCents = refOk ? Math.floor((ask * 5) / 100) : 0;
  const treasuryCents = ask - sellerCents - referrerCents;
  return {
    valid: true, askCents: ask, noLossFloorCents: floor, ratio: refOk ? '80/15/5' : '80/20',
    sellerCents, treasuryCents, referrerCents, referrerPassportId: refOk ? referrer.passportId : null,
    referrerRejectedReason: referrer && !refOk ? 'W19_REFERRER_MUST_BE_VERIFIED_SINGLE_LEVEL_DEPTH_1_AND_NOT_PARTY' : null,
    maxReferralDepth: 1, rails: [...TRACK2_RAILS], fiatPermitted: false, treasury: TREASURY_LABEL,
    sumCheck: sellerCents + treasuryCents + referrerCents === ask,
  };
}

// Freelance milestone escrow state machine
export const GIG_ESCROW_TRANSITIONS = Object.freeze({
  LOCKED_IN_ESCROW: { deliver: { to: 'DELIVERED_FOR_REVIEW', role: 'seller' }, dispute: { to: 'DISPUTE_HOLD', role: 'either' } },
  DELIVERED_FOR_REVIEW: { approve: { to: 'APPROVED_RELEASED', role: 'buyer' }, dispute: { to: 'DISPUTE_HOLD', role: 'either' } },
  APPROVED_RELEASED: {},
  DISPUTE_HOLD: {},
});

// ---------------------------------------------------------------------------------------------------
// On-chain confirmation verifier (default: honest, unarmed unless Founder configures treasury addresses)
// ---------------------------------------------------------------------------------------------------
export function createDefaultOnchainVerifier({ rpcUrl = 'http://127.0.0.1:8577', treasuryEvmAddress = process.env.PROVADIA_V80_TREASURY_EVM_ADDRESS || '', treasurySolAddress = process.env.PROVADIA_V80_TREASURY_SOL_ADDRESS || '' } = {}) {
  const TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
  return {
    mode: 'DEFAULT_HONEST_VERIFIER',
    armed: { chain_777111: Boolean(treasuryEvmAddress), solana_prv: false },
    async verify(intent, { txHash } = {}) {
      if (intent.rail === 'solana_prv') {
        return { verified: false, status: 'SOLANA_RPC_VERIFIER_NOT_ARMED', detail: 'No Solana RPC verifier + treasury receive address configured by the Founder; payment cannot be confirmed, nothing fulfilled.' };
      }
      if (intent.rail !== 'chain_777111') return { verified: false, status: 'RAIL_NOT_ONCHAIN' };
      if (!/^0x[0-9a-fA-F]{64}$/.test(String(txHash || ''))) return { verified: false, status: 'INVALID_TX_HASH' };
      let receipt = null;
      try {
        const r = await fetch(rpcUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_getTransactionReceipt', params: [txHash] }), signal: AbortSignal.timeout(4000) });
        const j = await r.json();
        receipt = j.result || null;
      } catch (e) {
        return { verified: false, status: 'CHAIN_777111_RPC_UNREACHABLE', detail: String(e.message || e) };
      }
      if (!receipt) return { verified: false, status: 'TX_RECEIPT_NOT_FOUND_ON_CHAIN_777111' };
      if (receipt.status !== '0x1') return { verified: false, status: 'TX_REVERTED' };
      if (!treasuryEvmAddress) return { verified: false, status: 'TREASURY_RECEIVE_ADDRESS_NOT_CONFIGURED_BY_FOUNDER', detail: 'Receipt exists but there is no configured treasury address to match the PRV Transfer log against.' };
      const want = BigInt(intent.amount_prv_wei || '0');
      const toTopic = '0x' + treasuryEvmAddress.toLowerCase().replace(/^0x/, '').padStart(64, '0');
      const paid = (receipt.logs || []).filter((l) => String(l.address).toLowerCase() === RAILS.chain_777111.prvErc20.toLowerCase() && l.topics?.[0] === TRANSFER_TOPIC && String(l.topics?.[2]).toLowerCase() === toTopic)
        .reduce((s, l) => s + BigInt(l.data || '0x0'), 0n);
      if (paid < want) return { verified: false, status: 'PRV_TRANSFER_TO_TREASURY_INSUFFICIENT', paidWei: paid.toString(), wantWei: want.toString() };
      return { verified: true, status: 'CHAIN_777111_PRV_TRANSFER_VERIFIED', blockNumber: receipt.blockNumber, paidWei: paid.toString() };
    },
  };
}

export function fiatKeysConfiguredBySize({ stripeEnvPath = '/opt/provadia/secrets/stripe.env', paypalEnvPath = '/opt/provadia/secrets/paypal.env' } = {}) {
  // SIZE ONLY — the file contents are never read by this engine.
  const size = (fp) => { try { return fs.statSync(fp).size; } catch { return 0; } };
  return (rail) => (rail === 'stripe' ? size(stripeEnvPath) > 0 : rail === 'paypal' ? size(paypalEnvPath) > 0 : false);
}

// ---------------------------------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------------------------------
const DAY_MS = 86400000;
const PLAQUES = Object.freeze({
  FOR_SALE: 'FOR SALE', STORE_LEASE: 'STORE LEASE $19/MO PRV', ADVERTISE_HERE: 'ADVERTISE HERE $15/MO PRV', DECORATED_RESALE: 'DECORATED RESALE', OPEN_SHOP: 'OPEN SHOP',
});
export { PLAQUES };

function anonId(passportId) { return passportId ? 'CITIZEN-' + crypto.createHash('sha256').update('v80anon|' + passportId).digest('hex').slice(0, 10).toUpperCase() : null; }

export class UnifiedCommerceEngineV80 {
  constructor({ dbPath = '/opt/provadia/data/v80_commerce/unified_commerce_v80.sqlite', signer = null, keyDir = null, moderationGate = null, fiatKeysConfigured = null, onchainVerifier = null, usdPerPrv = null, now = () => Date.now(), snapshotDir = null } = {}) {
    this.dbPath = dbPath;
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    this.signer = signer || loadOrCreateEd25519Signer({ keyDir: keyDir || dir });
    this.moderationGate = moderationGate;
    this.fiatKeysConfigured = fiatKeysConfigured || fiatKeysConfiguredBySize();
    this.onchainVerifier = onchainVerifier || createDefaultOnchainVerifier();
    this.usdPerPrv = usdPerPrv || (() => FILE_195_REFERENCE_USD_PER_PRV);
    this.now = now;
    this.snapshotDir = snapshotDir || path.join(dir, 'tour_snapshots');
    fs.mkdirSync(this.snapshotDir, { recursive: true, mode: 0o700 });
    this.db = new DatabaseSync(dbPath);
    this._schema();
    this._enforce0600();
    this._seed();
    this._enforce0600();
  }

  _enforce0600() {
    for (const s of ['', '-wal', '-shm']) { try { if (fs.existsSync(this.dbPath + s)) fs.chmodSync(this.dbPath + s, 0o600); } catch {} }
  }

  _schema() {
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      CREATE TABLE IF NOT EXISTS spaces (
        space_id TEXT PRIMARY KEY, kind TEXT NOT NULL, asset_type TEXT NOT NULL, district_id TEXT NOT NULL, floor_id TEXT NOT NULL,
        title TEXT NOT NULL, placement TEXT NOT NULL DEFAULT 'local', status TEXT NOT NULL, owner_passport_id TEXT,
        primary_price_cents INTEGER NOT NULL DEFAULT 0, acquired_price_cents INTEGER NOT NULL DEFAULT 0, store_tier TEXT,
        pos_x REAL NOT NULL DEFAULT 0, pos_y REAL NOT NULL DEFAULT 0, pos_z REAL NOT NULL DEFAULT 0,
        storefront_ref TEXT, hold_intent_id TEXT, hold_expires_ms INTEGER, updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_spaces_df ON spaces(district_id, floor_id);
      CREATE TABLE IF NOT EXISTS vehicles (
        vehicle_id TEXT PRIMARY KEY, asset_type TEXT NOT NULL, title TEXT NOT NULL, price_cents INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'AVAILABLE_PRIMARY', owner_passport_id TEXT, hold_intent_id TEXT, hold_expires_ms INTEGER, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS ad_campaigns (
        campaign_id TEXT PRIMARY KEY, slot_id TEXT NOT NULL, owner_passport_id TEXT NOT NULL, plan_id TEXT NOT NULL, placement TEXT NOT NULL,
        headline TEXT NOT NULL, description TEXT, cta TEXT, cta_url TEXT, media_sha256 TEXT, media_mime TEXT,
        moderation_receipt_id TEXT NOT NULL, moderation_verdict TEXT NOT NULL, auto_renew INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL, starts_ms INTEGER, expires_ms INTEGER, intent_id TEXT, renewal_intent_id TEXT, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS leases (
        lease_id TEXT PRIMARY KEY, space_id TEXT NOT NULL, tenant_passport_id TEXT NOT NULL, plan_id TEXT NOT NULL, auto_renew INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL, starts_ms INTEGER, ends_ms INTEGER, renewal_notice_ms INTEGER, renewal_notice_sent INTEGER NOT NULL DEFAULT 0,
        intent_id TEXT, renewal_intent_id TEXT, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS deeds (
        deed_id TEXT PRIMARY KEY, asset_ref TEXT NOT NULL, asset_type TEXT NOT NULL, owner_passport_id TEXT NOT NULL,
        acquired_price_cents INTEGER NOT NULL, no_loss_floor_cents INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'ACTIVE',
        signature_hex TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS decorations (
        space_id TEXT PRIMARY KEY, owner_passport_id TEXT NOT NULL, items_json TEXT NOT NULL DEFAULT '[]', item_count INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS resale_listings (
        listing_id TEXT PRIMARY KEY, space_id TEXT NOT NULL, seller_passport_id TEXT NOT NULL, ask_cents INTEGER NOT NULL, no_loss_floor_cents INTEGER NOT NULL,
        referrer_passport_id TEXT, referrer_verified INTEGER NOT NULL DEFAULT 0, blurb TEXT, moderation_receipt_id TEXT,
        status TEXT NOT NULL DEFAULT 'LISTED', buyer_passport_id TEXT, settlement_json TEXT, created_at TEXT NOT NULL, settled_at TEXT
      );
      CREATE TABLE IF NOT EXISTS payment_intents (
        intent_id TEXT PRIMARY KEY, track TEXT NOT NULL, asset_type TEXT NOT NULL, asset_ref TEXT NOT NULL, plan_id TEXT, rail TEXT NOT NULL,
        buyer_passport_id TEXT NOT NULL, price_cents INTEGER NOT NULL, amount_prv TEXT, amount_prv_wei TEXT, usd_per_prv REAL,
        status TEXT NOT NULL, meta_json TEXT NOT NULL DEFAULT '{}', tx_ref TEXT, verification_json TEXT,
        created_at TEXT NOT NULL, expires_ms INTEGER, confirmed_at TEXT
      );
      CREATE TABLE IF NOT EXISTS gig_escrows (
        escrow_id TEXT PRIMARY KEY, intent_id TEXT, gig_ref TEXT NOT NULL, buyer_passport_id TEXT NOT NULL, seller_passport_id TEXT NOT NULL,
        milestone TEXT NOT NULL, amount_cents INTEGER NOT NULL, rail TEXT NOT NULL, state TEXT NOT NULL, history_json TEXT NOT NULL DEFAULT '[]', updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS notices (
        notice_id TEXT PRIMARY KEY, passport_id TEXT NOT NULL, kind TEXT NOT NULL, ref TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS tour_snapshots (
        space_id TEXT PRIMARY KEY, file_name TEXT NOT NULL, sha256 TEXT NOT NULL, width INTEGER NOT NULL, height INTEGER NOT NULL, moderation_verdict TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS state_snapshots (
        seq INTEGER PRIMARY KEY AUTOINCREMENT, reason TEXT NOT NULL, state_sha256 TEXT NOT NULL, prev_sha256 TEXT NOT NULL,
        chain_sha256 TEXT NOT NULL, signature_hex TEXT NOT NULL, key_id TEXT NOT NULL, counts_json TEXT NOT NULL, created_at TEXT NOT NULL
      );
    `);
  }

  _seed() {
    const have = this.db.prepare('SELECT COUNT(*) AS n FROM spaces').get().n;
    const nowIso = new Date(this.now()).toISOString();
    if (!have) {
      const ins = this.db.prepare(`INSERT INTO spaces (space_id, kind, asset_type, district_id, floor_id, title, placement, status, primary_price_cents, store_tier, pos_x, pos_y, pos_z, storefront_ref, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
      this.db.exec('BEGIN');
      for (const d of V79_MACRO_DISTRICTS_13) {
        const short = d.districtId.split('_')[0];
        const name = (d.stationName.split('. ')[1] || d.districtId).split(' & ')[0].slice(0, 48);
        const prime = short === 'D01' || short === 'D13';
        const c = d.worldCenter;
        const floors = d.floors;
        floors.forEach((f, fi) => {
          const y = f.y;
          const sid = (slot) => `SPACE-${short}-${f.id}-${slot}`;
          const isF1 = f.id === 'F1';
          if (isF1 || f.id === 'F2') {
            if (isF1 && short === 'D01') ins.run(sid('SHOP-A'), 'store', 'permanent_store_deed', d.districtId, f.id, `${name} · ${f.id} Flagship Shop A`, 'prime', 'OPEN_SHOP', STORE_DEED_TIERS.PRIME, 'PRIME', c.x + 18, y, c.z + 10, 'SF-FLAGSHIP-01', nowIso);
            else ins.run(sid('SHOP-A'), 'store', 'permanent_store_deed', d.districtId, f.id, `${name} · ${f.id} Store Deed A`, prime ? 'prime' : 'local', 'AVAILABLE_FOR_SALE', prime ? STORE_DEED_TIERS.PRIME : STORE_DEED_TIERS.CORNER, prime ? 'PRIME' : 'CORNER', c.x + 18, y, c.z + 10, null, nowIso);
            ins.run(sid('SHOP-B'), 'store', 'store_space_lease', d.districtId, f.id, `${name} · ${f.id} Lease Bay B`, prime ? 'prime' : 'local', 'AVAILABLE_FOR_LEASE', 0, null, c.x + 26, y, c.z + 10, null, nowIso);
            ins.run(sid('SHOP-C'), 'store', 'permanent_store_deed', d.districtId, f.id, `${name} · ${f.id} Store Deed C`, prime ? 'prime' : 'local', 'AVAILABLE_FOR_SALE', STORE_DEED_TIERS.STANDARD, 'STANDARD', c.x + 34, y, c.z + 10, null, nowIso);
          }
          if (!d.sacredAdFreeInterior) {
            if (isF1) {
              ins.run(sid('AD-HOLO'), 'ad_slot', 'hologram_ad', d.districtId, f.id, `${name} · Hologram Pedestal`, prime ? 'prime' : 'local', 'AD_AVAILABLE', 0, null, c.x + 8, y, c.z + 16, null, nowIso);
              ins.run(sid('AD-BILLBOARD'), 'ad_slot', 'billboard_ad', d.districtId, f.id, `${name} · Plaza Billboard`, prime ? 'prime' : 'local', 'AD_AVAILABLE', 0, null, c.x - 10, y, c.z + 18, null, nowIso);
            }
            ins.run(sid('AD-ELEVATOR'), 'ad_slot', 'elevator_ad_frame', d.districtId, f.id, `${name} · ${f.id} Glass-Elevator Ad Frame`, prime ? 'prime' : 'local', 'AD_AVAILABLE', 0, null, c.x + 4, y, c.z - 6, null, nowIso);
            if (fi === floors.length - 1 && fi > 0) ins.run(sid('AD-BALCONY'), 'ad_slot', 'balcony_ad', d.districtId, f.id, `${name} · ${f.id} Balcony Video Frame`, prime ? 'prime' : 'local', 'AD_AVAILABLE', 0, null, c.x, y + 3, c.z - 20, null, nowIso);
          }
          if (f.id === 'F3' || (floors.length <= 3 && fi === floors.length - 1)) {
            ins.run(sid('APT-1'), 'residence', 'virtual_apartment', d.districtId, f.id, `${name} · ${f.id} Panoramic Apartment`, 'local', 'AVAILABLE_FOR_SALE', PRIMARY_PROPERTY_CENTS.virtual_apartment, null, c.x - 20, y, c.z + 8, null, nowIso);
          }
          if (fi === floors.length - 1 && floors.length > 3) {
            ins.run(sid('PENTHOUSE'), 'residence', 'highrise_penthouse', d.districtId, f.id, `${name} · ${f.id} Crown Penthouse`, 'prime', 'AVAILABLE_FOR_SALE', PRIMARY_PROPERTY_CENTS.highrise_penthouse, null, c.x, y, c.z - 22, null, nowIso);
          }
        });
        if (short === 'D05') for (const n of [1, 2]) ins.run(`SPACE-D05-ORBIT-SUITE-0${n}`, 'residence', 'orbital_suite', d.districtId, 'F5', `Orbital Suite 0${n} (above the Aeternum Dome)`, 'prime', 'AVAILABLE_FOR_SALE', PRIMARY_PROPERTY_CENTS.orbital_suite, null, c.x + n * 12, 60, c.z, null, nowIso);
        if (short === 'D09') for (const n of [1, 2, 3]) ins.run(`SPACE-D09-ISLAND-IA-0${n}`, 'residence', 'island', d.districtId, 'F1', `Imperial Lagoon Sky-Island IA-0${n}`, 'prime', 'AVAILABLE_FOR_SALE', PRIMARY_PROPERTY_CENTS.island, null, c.x + n * 30, 14, c.z - 30, null, nowIso);
        if (short === 'D13') ins.run('SPACE-D13-NFT-LIVING-COIN-1OF1', 'collectible', 'nft_1of1', d.districtId, 'F1', 'Living Coin 1-of-1 Hologram Plinth (display NFT)', 'prime', 'AVAILABLE_FOR_SALE', PRIMARY_PROPERTY_CENTS.nft_1of1, null, c.x, 0, c.z + 24, null, nowIso);
      }
      this.db.exec('COMMIT');
    }
    const vIns = this.db.prepare('INSERT OR IGNORE INTO vehicles (vehicle_id, asset_type, title, price_cents, updated_at) VALUES (?, ?, ?, ?, ?)');
    for (const v of VEHICLE_CATALOG) vIns.run(v.id, v.type, v.title, v.cents, nowIso);
    if (!this.db.prepare('SELECT COUNT(*) AS n FROM state_snapshots').get().n) this.signStateSnapshot('GENESIS_SEED');
  }

  // ------------------------------------------------------------------ catalog & directory
  getAssetTypeTable() {
    return Object.fromEntries(Object.entries(ASSET_TYPE_TABLE).map(([k, v]) => [k, { track: v.track, regime: v.regime, rails: [...v.rails], feeKind: v.feeKind, label: v.label, contract: v.contract, contractAddress: CONTRACT_ADAPTERS[v.contract]?.address || null }]));
  }

  getCatalog({ track = null } = {}) {
    const out = { treasury: TREASURY_LABEL, credit: CREDIT, priceSource: 'SERVER_SIDE_ONLY' };
    if (!track || String(track) === '2') {
      out.track2 = {
        rails: [...TRACK2_RAILS], fiat: 'HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN',
        adPlans: Object.keys(AD_PLANS).flatMap((id) => ['local', 'prime'].map((pl) => quoteAdPlan({ planId: id, placement: pl }))),
        leasePlans: Object.entries(LEASE_PLANS).map(([id, p]) => ({ planId: id, label: p.label, days: p.days, cents: p.cents, autoRenewDefault: true, renewalNoticeDays: LEASE_RENEWAL_NOTICE_DAYS })),
        storeDeedTiers: STORE_DEED_TIERS,
        primaryProperty: PRIMARY_PROPERTY_CENTS,
        vehicles: this.db.prepare('SELECT vehicle_id, asset_type, title, price_cents, status FROM vehicles ORDER BY price_cents').all(),
        resale: { ratios: ['80/20', '80/15/5 (verified single-level W19 referrer, maxDepth 1)'], noLossFloor: true, atomicDeedAndFurnitureTransfer: true },
        free: { wa13FreeHomes: 2, priceCents: 0 },
      };
    }
    if (!track || String(track) === '1') {
      out.track1 = { rails: [...TRACK1_RAILS], feeSchedule: TRACK1_FEE_SCHEDULE, assetTypes: TRACK1_ASSET_TYPES, houseCatalog: 'served by :4578 catalog_495 (server-side prices)', marketplace: 'v78 storefront listings (server-side prices)' };
    }
    return out;
  }

  getDirectory({ districtId = null } = {}) {
    const rows = districtId
      ? this.db.prepare('SELECT * FROM spaces WHERE district_id = ? OR district_id LIKE ?').all(districtId, `${districtId}%`)
      : this.db.prepare('SELECT * FROM spaces').all();
    const floors = new Map();
    for (const s of rows) {
      const key = `${s.district_id}|${s.floor_id}`;
      if (!floors.has(key)) floors.set(key, { districtId: s.district_id, floorId: s.floor_id, openShops: 0, storeSpacesForLease: 0, storeDeedsForSale: 0, adFramesAvailable: 0, adFramesActive: 0, residencesForSale: 0, decoratedResales: 0, leased: 0, owned: 0 });
      const f = floors.get(key);
      if (s.status === 'OPEN_SHOP') f.openShops++;
      else if (s.status === 'AVAILABLE_FOR_LEASE') f.storeSpacesForLease++;
      else if (s.status === 'AVAILABLE_FOR_SALE' && s.kind === 'store') f.storeDeedsForSale++;
      else if (s.status === 'AVAILABLE_FOR_SALE') f.residencesForSale++;
      else if (s.status === 'AD_AVAILABLE') f.adFramesAvailable++;
      else if (s.status === 'AD_ACTIVE') f.adFramesActive++;
      else if (s.status === 'FOR_RESALE') f.decoratedResales++;
      else if (s.status === 'LEASED') f.leased++;
      else if (s.status === 'OWNED') f.owned++;
    }
    const order = (id) => (id.startsWith('B') ? -Number(id.slice(1)) : Number(id.slice(1)));
    const list = [...floors.values()].sort((a, b) => a.districtId.localeCompare(b.districtId) || order(a.floorId) - order(b.floorId));
    const totals = list.reduce((t, f) => { for (const k of Object.keys(f)) if (typeof f[k] === 'number') t[k] = (t[k] || 0) + f[k]; return t; }, {});
    return { ok: true, districtId, floors: list, totals, plaques: PLAQUES };
  }

  listSpaces({ districtId = null, floorId = null, kind = null, limit = 400 } = {}) {
    let rows = this.db.prepare('SELECT * FROM spaces ORDER BY district_id, floor_id, space_id').all();
    if (districtId) rows = rows.filter((r) => r.district_id === districtId || r.district_id.startsWith(districtId));
    if (floorId) rows = rows.filter((r) => r.floor_id === floorId);
    if (kind) rows = rows.filter((r) => r.kind === kind);
    return rows.slice(0, limit).map((r) => this._publicSpace(r));
  }

  _plaqueFor(s) {
    if (s.status === 'OPEN_SHOP' || (s.kind === 'store' && (s.status === 'LEASED' || s.status === 'OWNED'))) return PLAQUES.OPEN_SHOP;
    if (s.status === 'AVAILABLE_FOR_LEASE') return PLAQUES.STORE_LEASE;
    if (s.status === 'AD_AVAILABLE') return PLAQUES.ADVERTISE_HERE;
    if (s.status === 'FOR_RESALE') return PLAQUES.DECORATED_RESALE;
    if (s.status === 'AVAILABLE_FOR_SALE') return PLAQUES.FOR_SALE;
    return null;
  }

  _publicSpace(r) {
    const cls = ASSET_TYPE_TABLE[r.asset_type] || {};
    const listing = r.status === 'FOR_RESALE' ? this.db.prepare("SELECT listing_id, ask_cents, no_loss_floor_cents FROM resale_listings WHERE space_id = ? AND status = 'LISTED'").get(r.space_id) : null;
    const deco = this.db.prepare('SELECT item_count FROM decorations WHERE space_id = ?').get(r.space_id);
    return {
      spaceId: r.space_id, kind: r.kind, assetType: r.asset_type, track: cls.track, rails: cls.rails ? [...cls.rails] : [],
      districtId: r.district_id, floorId: r.floor_id, title: r.title, placement: r.placement, status: r.status, plaque: this._plaqueFor(r),
      primaryPriceCents: r.primary_price_cents, storeTier: r.store_tier, position: { x: r.pos_x, y: r.pos_y, z: r.pos_z },
      storefrontRef: r.storefront_ref, ownerAnon: anonId(r.owner_passport_id), decorationItems: deco?.item_count || 0,
      resale: listing ? { listingId: listing.listing_id, askCents: listing.ask_cents, noLossFloorCents: listing.no_loss_floor_cents } : null,
      tourUrl: `https://provadiacoin.com/v77-hypercity/?tour=${encodeURIComponent(r.space_id)}`,
    };
  }

  // ------------------------------------------------------------------ pricing
  /** Server-side price resolution. Client-provided priceUsd is NEVER used. */
  resolvePrice({ assetType, assetRef, planId, placement } = {}) {
    const at = String(assetType || '');
    const cls = ASSET_TYPE_TABLE[at];
    if (!cls) throw Object.assign(new Error('UNKNOWN_ASSET_TYPE: ' + at), { httpStatus: 400, errorCode: 'ERR_UNKNOWN_ASSET_TYPE' });
    if (cls.ad) {
      const slot = this.db.prepare('SELECT * FROM spaces WHERE space_id = ? AND kind = ?').get(String(assetRef || ''), 'ad_slot');
      if (!slot) throw Object.assign(new Error('AD_SLOT_NOT_FOUND'), { httpStatus: 404, errorCode: 'AD_SLOT_NOT_FOUND' });
      if (slot.asset_type !== at) throw Object.assign(new Error('AD_SLOT_TYPE_MISMATCH'), { httpStatus: 400, errorCode: 'AD_SLOT_TYPE_MISMATCH' });
      const q = quoteAdPlan({ planId: planId || 'AD_1MO', placement: slot.placement });
      return { cents: q.cents, planId: q.planId, days: q.days, placement: q.placement, subject: slot };
    }
    if (cls.lease) {
      const sp = this.db.prepare("SELECT * FROM spaces WHERE space_id = ? AND asset_type = 'store_space_lease'").get(String(assetRef || ''));
      if (!sp) throw Object.assign(new Error('LEASE_SPACE_NOT_FOUND'), { httpStatus: 404, errorCode: 'LEASE_SPACE_NOT_FOUND' });
      const p = LEASE_PLANS[planId || 'LEASE_1MO'];
      if (!p) throw Object.assign(new Error('UNKNOWN_LEASE_PLAN'), { httpStatus: 400, errorCode: 'UNKNOWN_LEASE_PLAN' });
      return { cents: p.cents, planId: planId || 'LEASE_1MO', days: p.days, subject: sp };
    }
    if (cls.resale) {
      const l = this.db.prepare("SELECT * FROM resale_listings WHERE listing_id = ? AND status = 'LISTED'").get(String(assetRef || ''));
      if (!l) throw Object.assign(new Error('RESALE_LISTING_NOT_FOUND'), { httpStatus: 404, errorCode: 'RESALE_LISTING_NOT_FOUND' });
      return { cents: l.ask_cents, subject: l };
    }
    if (cls.vehicleClass) {
      const v = this.db.prepare('SELECT * FROM vehicles WHERE vehicle_id = ?').get(String(assetRef || ''));
      if (!v || v.asset_type !== at) throw Object.assign(new Error('VEHICLE_NOT_FOUND'), { httpStatus: 404, errorCode: 'VEHICLE_NOT_FOUND' });
      return { cents: v.price_cents, subject: v };
    }
    if (cls.track === 2) {
      const sp = this.db.prepare('SELECT * FROM spaces WHERE space_id = ? AND asset_type = ?').get(String(assetRef || ''), at);
      if (!sp) throw Object.assign(new Error('SPACE_NOT_FOUND'), { httpStatus: 404, errorCode: 'SPACE_NOT_FOUND' });
      return { cents: sp.primary_price_cents, subject: sp };
    }
    throw Object.assign(new Error('TRACK1_PRICES_LIVE_IN_CATALOG_495_OR_V78_LISTINGS'), { httpStatus: 400, errorCode: 'TRACK1_PRICE_SOURCE_ELSEWHERE' });
  }

  _assertAvailable(cls, priced, buyerPassportId) {
    const s = priced.subject;
    const held = s.hold_intent_id && Number(s.hold_expires_ms || 0) > this.now();
    if (cls.ad && !(s.status === 'AD_AVAILABLE' && !held)) throw Object.assign(new Error('AD_SLOT_NOT_AVAILABLE'), { httpStatus: 409, errorCode: 'AD_SLOT_NOT_AVAILABLE', status: s.status });
    if (cls.lease && !(s.status === 'AVAILABLE_FOR_LEASE' && !held)) throw Object.assign(new Error('SPACE_NOT_AVAILABLE_FOR_LEASE'), { httpStatus: 409, errorCode: 'SPACE_NOT_AVAILABLE_FOR_LEASE', status: s.status });
    if (cls.vehicleClass && !(s.status === 'AVAILABLE_PRIMARY' && !held)) throw Object.assign(new Error('VEHICLE_NOT_AVAILABLE'), { httpStatus: 409, errorCode: 'VEHICLE_NOT_AVAILABLE' });
    if (cls.resale && s.seller_passport_id === buyerPassportId) throw Object.assign(new Error('CANNOT_BUY_OWN_LISTING'), { httpStatus: 409, errorCode: 'CANNOT_BUY_OWN_LISTING' });
    if (!cls.ad && !cls.lease && !cls.vehicleClass && !cls.resale && cls.track === 2 && !(s.status === 'AVAILABLE_FOR_SALE' && !held)) throw Object.assign(new Error('NOT_AVAILABLE_FOR_SALE'), { httpStatus: 409, errorCode: 'NOT_AVAILABLE_FOR_SALE', status: s.status });
  }

  // ------------------------------------------------------------------ checkout (Track 2 primary path; Track 1 rail law)
  /**
   * @returns {Promise<{httpStatus:number, body:object}>}
   */
  async createCheckout(req = {}) {
    const buyer = String(req.buyerPassportId || '').trim();
    const cls0 = classifyAsset({ assetType: req.assetType, skuId: req.skuId || req.assetRef, itemCategory: req.itemCategory, regime: req.regime });
    const railLaw = assertRailPermitted(cls0, req.rail);
    if (!railLaw.ok) return { httpStatus: railLaw.httpStatus, body: { ok: false, ...railLaw, classification: cls0, paymentTaken: false } };
    const rail = railLaw.rail;
    if (!buyer) return { httpStatus: 401, body: { ok: false, errorCode: 'CITIZEN_PASSPORT_REQUIRED' } };
    const cls = ASSET_TYPE_TABLE[cls0.assetType];

    if (cls0.track === 1) {
      // Track 1: all 4 rails permitted. Fiat requires Founder keys + the hosted session in :4578.
      if (RAILS[rail].fiat && !this.fiatKeysConfigured(rail)) {
        return { httpStatus: 503, body: { ok: false, errorCode: 'AWAITING_FOUNDER_LIVE_KEYS', rail, track: 1, keysConfiguredByFounder: false, gate23Status: GATE23_UNARMED, paymentTaken: false, message: `${RAILS[rail].label} is a permitted Track 1 rail, but live merchant keys are not installed (env file is 0 B). Failing closed — no session, no charge, no receipt.` } };
      }
      return { httpStatus: 200, body: { ok: true, track: 1, rail, allowedRails: [...TRACK1_RAILS], handoff: RAILS[rail].fiat ? '/api/checkout/live/create-session' : '/api/checkout/live/create-session (crypto rail session)', note: 'Track 1 prices are resolved server-side by :4578 catalog_495 or v78 listings; this engine enforces the rail law only.', paymentTaken: false } };
    }

    // ---- Track 2 ----
    let priced;
    try { priced = this.resolvePrice({ assetType: cls0.assetType, assetRef: req.assetRef, planId: req.planId }); this._assertAvailable(cls, priced, buyer); }
    catch (e) { return { httpStatus: e.httpStatus || 400, body: { ok: false, errorCode: e.errorCode || 'CHECKOUT_REJECTED', message: e.message, status: e.status, paymentTaken: false } }; }
    const clientPriceIgnored = req.priceUsd != null && Math.round(Number(req.priceUsd) * 100) !== priced.cents;

    // Moderation runs BEFORE any payment intent exists.
    let moderation = null;
    const needsModeration = Boolean(cls.ad || req.creative);
    if (needsModeration) {
      if (cls.ad && !(req.creative && (req.creative.headline || req.creative.media?.length))) return { httpStatus: 400, body: { ok: false, errorCode: 'AD_CREATIVE_REQUIRED', paymentTaken: false } };
      if (!this.moderationGate) return { httpStatus: 503, body: { ok: false, errorCode: 'MODERATION_GATE_UNAVAILABLE_FAIL_CLOSED', paymentTaken: false } };
      moderation = await this.moderationGate.evaluate({ context: String(cls0.assetType).toUpperCase(), ...(req.creative || {}) });
      if (moderation.verdict !== VERDICTS.APPROVED) {
        return { httpStatus: moderation.verdict === VERDICTS.REJECTED ? 422 : 202, body: { ok: false, errorCode: moderation.verdict === VERDICTS.REJECTED ? 'REJECTED_POLICY_VIOLATION' : 'QUARANTINE_REVIEW', rule: moderation.rule, category: moderation.category, moderationReceipt: moderation, paymentTaken: false, intentCreated: false } };
      }
    }

    const usdPerPrv = Number(this.usdPerPrv()) || FILE_195_REFERENCE_USD_PER_PRV;
    const amountPrv = (priced.cents / 100) / usdPerPrv;
    const amountPrvWei = BigInt(Math.ceil(amountPrv * 1e6)) * 10n ** 12n; // 18-dec ERC-20 wei, rounded up at 6 dp
    const intentId = 'PI-V80-' + crypto.randomUUID();
    const nowMs = this.now();
    const expiresMs = nowMs + 30 * 60 * 1000;
    const meta = {
      placement: priced.placement || null, days: priced.days || null, autoRenew: req.autoRenew !== false && Boolean(cls.ad || cls.lease) ? Boolean(req.autoRenew ?? true) : false,
      creative: cls.ad ? { headline: String(req.creative.headline || '').slice(0, 80), description: String(req.creative.description || '').slice(0, 280), cta: String(req.creative.cta || '').slice(0, 32), ctaUrl: req.creative.ctaUrl || null, mediaSha256: moderation?.media?.[0]?.sha256 || null, mediaMime: moderation?.media?.[0]?.sniffedMime || null } : null,
      moderationReceiptId: moderation?.receiptId || null, moderationVerdict: moderation?.verdict || null,
      referrer: req.referrer || null, clientPriceIgnored,
    };
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db.prepare(`INSERT INTO payment_intents (intent_id, track, asset_type, asset_ref, plan_id, rail, buyer_passport_id, price_cents, amount_prv, amount_prv_wei, usd_per_prv, status, meta_json, created_at, expires_ms)
        VALUES (?, '2', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'AWAITING_ONCHAIN_CONFIRMATION', ?, ?, ?)`).run(intentId, cls0.assetType, String(req.assetRef), priced.planId || null, rail, buyer, priced.cents, amountPrv.toFixed(6), amountPrvWei.toString(), usdPerPrv, JSON.stringify(meta), new Date(nowMs).toISOString(), expiresMs);
      if (cls.vehicleClass) this.db.prepare('UPDATE vehicles SET hold_intent_id = ?, hold_expires_ms = ? WHERE vehicle_id = ?').run(intentId, expiresMs, req.assetRef);
      else if (!cls.resale) this.db.prepare('UPDATE spaces SET hold_intent_id = ?, hold_expires_ms = ? WHERE space_id = ?').run(intentId, expiresMs, req.assetRef);
      this.db.exec('COMMIT');
    } catch (e) { this.db.exec('ROLLBACK'); throw e; }
    const adapter = CONTRACT_ADAPTERS[cls.contract];
    return {
      httpStatus: 202,
      body: {
        ok: true, track: 2, status: 'AWAITING_ONCHAIN_CONFIRMATION', intentId, rail, allowedRails: [...TRACK2_RAILS],
        assetType: cls0.assetType, assetRef: req.assetRef, planId: priced.planId || null, placement: priced.placement || null,
        serverAuthoritativePriceCents: priced.cents, clientPriceIgnored,
        amountPrv: amountPrv.toFixed(6), usdPerPrv, usdPerPrvSource: usdPerPrv === FILE_195_REFERENCE_USD_PER_PRV ? 'FILE_195_REFERENCE_CONSTANT_NOT_LIVE_ORACLE' : 'CONFIGURED_RATE',
        payTo: rail === 'chain_777111'
          ? { chainId: 777111, prvErc20: RAILS.chain_777111.prvErc20, settlementAdapter: { id: cls.contract, ...adapter }, treasuryReceiveAddressConfigured: Boolean(this.onchainVerifier.armed?.chain_777111), memo: intentId }
          : { mint: RAILS.solana_prv.mint, settlementAdapter: { id: cls.contract, ...adapter }, verifierArmed: Boolean(this.onchainVerifier.armed?.solana_prv), memo: intentId },
        holdExpiresAtUtc: new Date(expiresMs).toISOString(),
        fulfilmentRule: 'ONLY_ON_VERIFIED_ONCHAIN_CONFIRMATION — nothing is delivered on redirect or on client claim',
        walletSigningAllowedForAi: false,
        moderationReceipt: moderation ? { receiptId: moderation.receiptId, verdict: moderation.verdict, signature: moderation.signature } : null,
        paymentTaken: false, treasury: TREASURY_LABEL,
      },
    };
  }

  /** Citizen submits their own tx hash / signature; the engine verifies it. Fulfil only if verified. */
  async confirmOnchainPayment({ intentId, txHash, buyerPassportId } = {}) {
    const intent = this.db.prepare('SELECT * FROM payment_intents WHERE intent_id = ?').get(String(intentId || ''));
    if (!intent) return { httpStatus: 404, body: { ok: false, errorCode: 'INTENT_NOT_FOUND' } };
    if (buyerPassportId && intent.buyer_passport_id !== buyerPassportId) return { httpStatus: 403, body: { ok: false, errorCode: 'INTENT_OWNERSHIP_MISMATCH' } };
    if (intent.status === 'CONFIRMED_FULFILLED') return { httpStatus: 200, body: { ok: true, idempotentReplay: true, intentId, status: intent.status } };
    if (intent.status !== 'AWAITING_ONCHAIN_CONFIRMATION' && intent.status !== 'RENEWAL_INTENT_ISSUED') return { httpStatus: 409, body: { ok: false, errorCode: 'INTENT_NOT_PAYABLE', status: intent.status } };
    const v = await this.onchainVerifier.verify(intent, { txHash });
    this.db.prepare('UPDATE payment_intents SET verification_json = ?, tx_ref = ? WHERE intent_id = ?').run(JSON.stringify(v), txHash || null, intent.intent_id);
    if (!v.verified) return { httpStatus: 402, body: { ok: false, errorCode: 'ONCHAIN_CONFIRMATION_NOT_VERIFIED', verification: v, fulfilled: false, paymentRecorded: false } };
    return this._fulfil(intent, v);
  }

  _fulfil(intent, verification, { injectFailureAfterDeedUpdate = false } = {}) {
    const meta = JSON.parse(intent.meta_json || '{}');
    const nowMs = this.now();
    const nowIso = new Date(nowMs).toISOString();
    const at = intent.asset_type;
    const cls = ASSET_TYPE_TABLE[at];
    const result = { intentId: intent.intent_id, assetType: at, assetRef: intent.asset_ref, track: 2 };
    this.db.exec('BEGIN IMMEDIATE');
    try {
      if (cls.ad) {
        const isRenewal = intent.status === 'RENEWAL_INTENT_ISSUED';
        if (isRenewal) {
          const camp = this.db.prepare('SELECT * FROM ad_campaigns WHERE renewal_intent_id = ?').get(intent.intent_id);
          const base = Math.max(nowMs, Number(camp.expires_ms));
          this.db.prepare("UPDATE ad_campaigns SET status = 'ACTIVE', expires_ms = ?, renewal_intent_id = NULL WHERE campaign_id = ?").run(base + meta.days * DAY_MS, camp.campaign_id);
          this.db.prepare("UPDATE spaces SET status = 'AD_ACTIVE', updated_at = ? WHERE space_id = ?").run(nowIso, camp.slot_id);
          result.campaignId = camp.campaign_id; result.renewed = true; result.expiresMs = base + meta.days * DAY_MS;
        } else {
          const campaignId = 'ADC-V80-' + crypto.randomUUID();
          const c = meta.creative || {};
          this.db.prepare(`INSERT INTO ad_campaigns (campaign_id, slot_id, owner_passport_id, plan_id, placement, headline, description, cta, cta_url, media_sha256, media_mime, moderation_receipt_id, moderation_verdict, auto_renew, status, starts_ms, expires_ms, intent_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?, ?)`).run(campaignId, intent.asset_ref, intent.buyer_passport_id, intent.plan_id, meta.placement || 'local', c.headline || '', c.description || '', c.cta || '', c.ctaUrl || null, c.mediaSha256 || null, c.mediaMime || null, meta.moderationReceiptId, meta.moderationVerdict, meta.autoRenew ? 1 : 0, nowMs, nowMs + meta.days * DAY_MS, intent.intent_id, nowIso);
          this.db.prepare("UPDATE spaces SET status = 'AD_ACTIVE', hold_intent_id = NULL, hold_expires_ms = NULL, updated_at = ? WHERE space_id = ?").run(nowIso, intent.asset_ref);
          result.campaignId = campaignId; result.expiresMs = nowMs + meta.days * DAY_MS;
        }
      } else if (cls.lease) {
        const plan = LEASE_PLANS[intent.plan_id];
        const isRenewal = intent.status === 'RENEWAL_INTENT_ISSUED';
        if (isRenewal) {
          const lease = this.db.prepare('SELECT * FROM leases WHERE renewal_intent_id = ?').get(intent.intent_id);
          const ends = Math.max(nowMs, Number(lease.ends_ms)) + plan.days * DAY_MS;
          this.db.prepare("UPDATE leases SET status = 'ACTIVE', ends_ms = ?, renewal_notice_ms = ?, renewal_notice_sent = 0, renewal_intent_id = NULL WHERE lease_id = ?").run(ends, ends - LEASE_RENEWAL_NOTICE_DAYS * DAY_MS, lease.lease_id);
          result.leaseId = lease.lease_id; result.renewed = true; result.endsMs = ends;
        } else {
          const leaseId = 'LSE-V80-' + crypto.randomUUID();
          const ends = nowMs + plan.days * DAY_MS;
          this.db.prepare(`INSERT INTO leases (lease_id, space_id, tenant_passport_id, plan_id, auto_renew, status, starts_ms, ends_ms, renewal_notice_ms, intent_id, created_at) VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?, ?, ?)`)
            .run(leaseId, intent.asset_ref, intent.buyer_passport_id, intent.plan_id, meta.autoRenew ? 1 : 0, nowMs, ends, ends - LEASE_RENEWAL_NOTICE_DAYS * DAY_MS, intent.intent_id, nowIso);
          this.db.prepare("UPDATE spaces SET status = 'LEASED', owner_passport_id = ?, hold_intent_id = NULL, hold_expires_ms = NULL, updated_at = ? WHERE space_id = ?").run(intent.buyer_passport_id, nowIso, intent.asset_ref);
          result.leaseId = leaseId; result.endsMs = ends;
        }
      } else if (cls.resale) {
        Object.assign(result, this._atomicResaleTransferInTx(intent, nowIso, { injectFailureAfterDeedUpdate }));
      } else {
        // primary deed: store deed, residence, island, orbital, NFT, or vehicle class
        const isVehicle = Boolean(cls.vehicleClass);
        const deedId = 'DEED-V80-' + crypto.randomBytes(8).toString('hex').toUpperCase();
        const deedBody = { deedId, assetRef: intent.asset_ref, assetType: at, owner: anonId(intent.buyer_passport_id), acquiredPriceCents: intent.price_cents, issuedAt: nowIso, issuer: TREASURY_LABEL };
        const sig = this.signer.sign(Buffer.from(canonicalJson(deedBody)));
        this.db.prepare(`INSERT INTO deeds (deed_id, asset_ref, asset_type, owner_passport_id, acquired_price_cents, no_loss_floor_cents, status, signature_hex, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?)`)
          .run(deedId, intent.asset_ref, at, intent.buyer_passport_id, intent.price_cents, intent.price_cents, sig, nowIso, nowIso);
        if (isVehicle) this.db.prepare("UPDATE vehicles SET status = 'OWNED', owner_passport_id = ?, hold_intent_id = NULL, hold_expires_ms = NULL, updated_at = ? WHERE vehicle_id = ?").run(intent.buyer_passport_id, nowIso, intent.asset_ref);
        else {
          this.db.prepare("UPDATE spaces SET status = ?, owner_passport_id = ?, acquired_price_cents = ?, hold_intent_id = NULL, hold_expires_ms = NULL, updated_at = ? WHERE space_id = ?")
            .run(at === 'permanent_store_deed' ? 'OPEN_SHOP' : 'OWNED', intent.buyer_passport_id, intent.price_cents, nowIso, intent.asset_ref);
        }
        result.deedId = deedId; result.deedSignatureHex = sig;
      }
      this.db.prepare("UPDATE payment_intents SET status = 'CONFIRMED_FULFILLED', confirmed_at = ? WHERE intent_id = ?").run(nowIso, intent.intent_id);
      this.db.exec('COMMIT');
    } catch (e) {
      this.db.exec('ROLLBACK');
      return { httpStatus: e.httpStatus || 500, body: { ok: false, errorCode: e.errorCode || 'FULFILMENT_ROLLED_BACK', message: e.message, atomicRollback: true } };
    }
    const snap = this.signStateSnapshot(`FULFIL_${at.toUpperCase()}`);
    const receiptBody = { schema: 'PROVADIA_V80_TRACK2_FULFILMENT_RECEIPT', ...result, rail: intent.rail, priceCents: intent.price_cents, amountPrv: intent.amount_prv, verification: verification ? { status: verification.status, verifierMode: verification.testVerifier ? 'TEST_VERIFIER_UNIT_TEST_ONLY' : (this.onchainVerifier.mode || 'CUSTOM') } : null, stateSnapshotSeq: snap.seq, treasury: TREASURY_LABEL, fulfilledAtUtc: nowIso };
    return { httpStatus: 200, body: { ok: true, status: 'CONFIRMED_FULFILLED', receipt: { ...receiptBody, signature: { algorithm: 'Ed25519', keyId: this.signer.keyId, sigHex: this.signer.sign(Buffer.from(canonicalJson(receiptBody))) } } } };
  }

  /** Must be called inside an open transaction. Moves deed + furniture + space status atomically. */
  _atomicResaleTransferInTx(intent, nowIso, { injectFailureAfterDeedUpdate = false } = {}) {
    const l = this.db.prepare("SELECT * FROM resale_listings WHERE listing_id = ? AND status = 'LISTED'").get(intent.asset_ref);
    if (!l) throw Object.assign(new Error('RESALE_LISTING_NOT_LISTED'), { httpStatus: 409, errorCode: 'RESALE_LISTING_NOT_LISTED' });
    const deed = this.db.prepare("SELECT * FROM deeds WHERE asset_ref = ? AND status = 'ACTIVE'").get(l.space_id);
    if (!deed || deed.owner_passport_id !== l.seller_passport_id) throw Object.assign(new Error('SELLER_NO_LONGER_OWNS_DEED'), { httpStatus: 409, errorCode: 'SELLER_NO_LONGER_OWNS_DEED' });
    const meta = JSON.parse(intent.meta_json || '{}');
    const split = computeResaleSplit({ askCents: l.ask_cents, noLossFloorCents: l.no_loss_floor_cents, referrer: l.referrer_passport_id ? { passportId: l.referrer_passport_id, verified: l.referrer_verified === 1, depth: 1 } : null, sellerPassportId: l.seller_passport_id, buyerPassportId: intent.buyer_passport_id });
    if (!split.valid) throw Object.assign(new Error(split.errorCode), { httpStatus: 409, errorCode: split.errorCode });
    const newDeedId = 'DEED-V80-' + crypto.randomBytes(8).toString('hex').toUpperCase();
    const deedBody = { deedId: newDeedId, previousDeedId: deed.deed_id, assetRef: l.space_id, assetType: deed.asset_type, owner: anonId(intent.buyer_passport_id), acquiredPriceCents: l.ask_cents, issuedAt: nowIso, issuer: TREASURY_LABEL };
    const sig = this.signer.sign(Buffer.from(canonicalJson(deedBody)));
    this.db.prepare("UPDATE deeds SET status = 'TRANSFERRED', updated_at = ? WHERE deed_id = ?").run(nowIso, deed.deed_id);
    this.db.prepare(`INSERT INTO deeds (deed_id, asset_ref, asset_type, owner_passport_id, acquired_price_cents, no_loss_floor_cents, status, signature_hex, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?)`)
      .run(newDeedId, l.space_id, deed.asset_type, intent.buyer_passport_id, l.ask_cents, Math.max(l.ask_cents, deed.no_loss_floor_cents), sig, nowIso, nowIso);
    if (injectFailureAfterDeedUpdate) throw Object.assign(new Error('INJECTED_FAILURE_MID_TRANSFER (atomicity test)'), { httpStatus: 500, errorCode: 'INJECTED_FAILURE_MID_TRANSFER' });
    const deco = this.db.prepare('SELECT * FROM decorations WHERE space_id = ?').get(l.space_id);
    if (deco) this.db.prepare('UPDATE decorations SET owner_passport_id = ?, updated_at = ? WHERE space_id = ?').run(intent.buyer_passport_id, nowIso, l.space_id);
    const sp = this.db.prepare('SELECT * FROM spaces WHERE space_id = ?').get(l.space_id);
    this.db.prepare('UPDATE spaces SET status = ?, owner_passport_id = ?, acquired_price_cents = ?, updated_at = ? WHERE space_id = ?').run(sp.kind === 'store' ? 'OPEN_SHOP' : 'OWNED', intent.buyer_passport_id, l.ask_cents, nowIso, l.space_id);
    this.db.prepare("UPDATE resale_listings SET status = 'SOLD', buyer_passport_id = ?, settlement_json = ?, settled_at = ? WHERE listing_id = ?").run(intent.buyer_passport_id, JSON.stringify(split), nowIso, l.listing_id);
    return { resaleListingId: l.listing_id, spaceId: l.space_id, previousDeedId: deed.deed_id, newDeedId, furnitureItemsTransferred: deco?.item_count || 0, settlement: split, meta: { referrerFromIntent: meta.referrer || null } };
  }

  // ------------------------------------------------------------------ resale & decorations
  saveDecorations({ spaceId, ownerPassportId, items = [] } = {}) {
    const sp = this.db.prepare('SELECT * FROM spaces WHERE space_id = ?').get(String(spaceId || ''));
    if (!sp) return { httpStatus: 404, body: { ok: false, errorCode: 'SPACE_NOT_FOUND' } };
    if (sp.owner_passport_id !== ownerPassportId) return { httpStatus: 403, body: { ok: false, errorCode: 'NOT_SPACE_OWNER' } };
    const clean = (Array.isArray(items) ? items : []).slice(0, 400).map((it) => ({ kind: String(it.kind || 'object').slice(0, 40), title: String(it.title || '').slice(0, 80), pos: Array.isArray(it.pos) ? it.pos.slice(0, 3).map(Number) : [0, 0, 0], rotY: Number(it.rotY || 0), glb: it.glb ? String(it.glb).slice(0, 200) : null }));
    const nowIso = new Date(this.now()).toISOString();
    this.db.prepare(`INSERT INTO decorations (space_id, owner_passport_id, items_json, item_count, updated_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(space_id) DO UPDATE SET owner_passport_id = excluded.owner_passport_id, items_json = excluded.items_json, item_count = excluded.item_count, updated_at = excluded.updated_at`).run(sp.space_id, ownerPassportId, JSON.stringify(clean), clean.length, nowIso);
    const snap = this.signStateSnapshot('DECORATIONS_SAVED');
    return { httpStatus: 200, body: { ok: true, spaceId: sp.space_id, itemCount: clean.length, stateSnapshotSeq: snap.seq } };
  }

  async listDecoratedResale({ spaceId, sellerPassportId, askCents, referrerPassportId = null, referrerVerified = false, blurb = '' } = {}) {
    const sp = this.db.prepare('SELECT * FROM spaces WHERE space_id = ?').get(String(spaceId || ''));
    if (!sp) return { httpStatus: 404, body: { ok: false, errorCode: 'SPACE_NOT_FOUND' } };
    const deed = this.db.prepare("SELECT * FROM deeds WHERE asset_ref = ? AND status = 'ACTIVE'").get(sp.space_id);
    if (!deed || deed.owner_passport_id !== sellerPassportId) return { httpStatus: 403, body: { ok: false, errorCode: 'NOT_DEED_OWNER' } };
    if (deed.asset_type === 'wa13_free_home') return { httpStatus: 403, body: { ok: false, errorCode: 'WA13_FREE_HOMES_ARE_NOT_RESALEABLE' } };
    const floor = Math.max(deed.no_loss_floor_cents, sp.primary_price_cents);
    const split = computeResaleSplit({ askCents, noLossFloorCents: floor, referrer: referrerPassportId ? { passportId: referrerPassportId, verified: Boolean(referrerVerified), depth: 1 } : null, sellerPassportId });
    if (!split.valid) return { httpStatus: 409, body: { ok: false, ...split } };
    let moderation = null;
    if (blurb && this.moderationGate) {
      moderation = await this.moderationGate.evaluate({ context: 'RESALE_BLURB', text: blurb });
      if (moderation.verdict !== VERDICTS.APPROVED) return { httpStatus: moderation.verdict === VERDICTS.REJECTED ? 422 : 202, body: { ok: false, errorCode: moderation.verdict, rule: moderation.rule, moderationReceipt: moderation } };
    }
    const listingId = 'RESALE-V80-' + crypto.randomBytes(6).toString('hex').toUpperCase();
    const nowIso = new Date(this.now()).toISOString();
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db.prepare("UPDATE resale_listings SET status = 'WITHDRAWN' WHERE space_id = ? AND status = 'LISTED'").run(sp.space_id);
      this.db.prepare(`INSERT INTO resale_listings (listing_id, space_id, seller_passport_id, ask_cents, no_loss_floor_cents, referrer_passport_id, referrer_verified, blurb, moderation_receipt_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(listingId, sp.space_id, sellerPassportId, Math.round(askCents), floor, split.referrerPassportId, split.referrerPassportId ? 1 : 0, String(blurb || '').slice(0, 400), moderation?.receiptId || null, nowIso);
      this.db.prepare("UPDATE spaces SET status = 'FOR_RESALE', updated_at = ? WHERE space_id = ?").run(nowIso, sp.space_id);
      this.db.exec('COMMIT');
    } catch (e) { this.db.exec('ROLLBACK'); throw e; }
    const snap = this.signStateSnapshot('RESALE_LISTED');
    return { httpStatus: 200, body: { ok: true, listingId, spaceId: sp.space_id, askCents: Math.round(askCents), noLossFloorCents: floor, projectedSettlement: split, plaque: PLAQUES.DECORATED_RESALE, tourUrl: `https://provadiacoin.com/v77-hypercity/?tour=${encodeURIComponent(sp.space_id)}`, stateSnapshotSeq: snap.seq } };
  }

  claimFreeWa13Homes({ passportId } = {}) {
    if (!passportId) return { httpStatus: 401, body: { ok: false, errorCode: 'CITIZEN_PASSPORT_REQUIRED' } };
    const homes = [['WA13-FREE-HOME-01', 'F4 Villa (Metropolis Floor F4 Suite)'], ['WA13-FREE-HOME-02', 'Waterfall Suite (Cliff Sanctuary)']];
    const nowIso = new Date(this.now()).toISOString();
    const out = [];
    for (const [ref, title] of homes) {
      const assetRef = `${ref}:${anonId(passportId)}`;
      let d = this.db.prepare("SELECT * FROM deeds WHERE asset_ref = ? AND status = 'ACTIVE'").get(assetRef);
      if (!d) {
        const deedId = 'DEED-V80-FREE-' + crypto.randomBytes(6).toString('hex').toUpperCase();
        const sig = this.signer.sign(Buffer.from(canonicalJson({ deedId, assetRef, title, priceCents: 0, issuer: TREASURY_LABEL })));
        this.db.prepare(`INSERT INTO deeds (deed_id, asset_ref, asset_type, owner_passport_id, acquired_price_cents, no_loss_floor_cents, status, signature_hex, created_at, updated_at) VALUES (?, ?, 'wa13_free_home', ?, 0, 0, 'ACTIVE', ?, ?, ?)`).run(deedId, assetRef, passportId, sig, nowIso, nowIso);
        d = this.db.prepare('SELECT * FROM deeds WHERE deed_id = ?').get(deedId);
      }
      out.push({ deedId: d.deed_id, assetRef, title, priceCents: 0, railsUsed: [] });
    }
    return { httpStatus: 200, body: { ok: true, track: 'FREE', homes: out, priceCents: 0, forever: true } };
  }

  // ------------------------------------------------------------------ freelance milestone escrow
  openGigEscrow({ intentId = null, gigRef, buyerPassportId, sellerPassportId, milestone = 'M1', amountCents, rail, fundingVerified = false } = {}) {
    if (!fundingVerified) return { httpStatus: 402, body: { ok: false, errorCode: 'ESCROW_REQUIRES_VERIFIED_FUNDING', detail: 'Escrow opens only after a verified webhook (fiat) or verified on-chain confirmation.' } };
    const escrowId = 'ESC-V80-' + crypto.randomBytes(6).toString('hex').toUpperCase();
    const nowIso = new Date(this.now()).toISOString();
    this.db.prepare(`INSERT INTO gig_escrows (escrow_id, intent_id, gig_ref, buyer_passport_id, seller_passport_id, milestone, amount_cents, rail, state, history_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'LOCKED_IN_ESCROW', ?, ?)`)
      .run(escrowId, intentId, gigRef, buyerPassportId, sellerPassportId, milestone, Math.round(amountCents), normalizeRail(rail), JSON.stringify([{ state: 'LOCKED_IN_ESCROW', at: nowIso }]), nowIso);
    const snap = this.signStateSnapshot('GIG_ESCROW_LOCKED');
    return { httpStatus: 200, body: { ok: true, escrowId, state: 'LOCKED_IN_ESCROW', stateSnapshotSeq: snap.seq } };
  }

  transitionGigEscrow({ escrowId, actorPassportId, action } = {}) {
    const e = this.db.prepare('SELECT * FROM gig_escrows WHERE escrow_id = ?').get(String(escrowId || ''));
    if (!e) return { httpStatus: 404, body: { ok: false, errorCode: 'ESCROW_NOT_FOUND' } };
    const role = actorPassportId === e.buyer_passport_id ? 'buyer' : (actorPassportId === e.seller_passport_id ? 'seller' : null);
    if (!role) return { httpStatus: 403, body: { ok: false, errorCode: 'NOT_A_PARTY_TO_ESCROW' } };
    const t = GIG_ESCROW_TRANSITIONS[e.state]?.[action];
    if (!t) return { httpStatus: 409, body: { ok: false, errorCode: 'ILLEGAL_ESCROW_TRANSITION', from: e.state, action } };
    if (t.role !== 'either' && t.role !== role) return { httpStatus: 403, body: { ok: false, errorCode: 'WRONG_PARTY_FOR_TRANSITION', requiredRole: t.role, actorRole: role } };
    const hist = JSON.parse(e.history_json || '[]');
    const nowIso = new Date(this.now()).toISOString();
    hist.push({ state: t.to, action, by: role, at: nowIso });
    this.db.prepare('UPDATE gig_escrows SET state = ?, history_json = ?, updated_at = ? WHERE escrow_id = ?').run(t.to, JSON.stringify(hist), nowIso, e.escrow_id);
    const snap = this.signStateSnapshot(`GIG_ESCROW_${t.to}`);
    return { httpStatus: 200, body: { ok: true, escrowId: e.escrow_id, from: e.state, to: t.to, history: hist, stateSnapshotSeq: snap.seq } };
  }

  // ------------------------------------------------------------------ expiry / auto-renew sweep
  sweepExpirations() {
    const nowMs = this.now();
    const nowIso = new Date(nowMs).toISOString();
    const out = { adsExpired: 0, adRenewalIntentsIssued: 0, leaseNoticesSent: 0, leaseRenewalIntentsIssued: 0, leasesExpired: 0, holdsReleased: 0 };
    this.db.exec('BEGIN IMMEDIATE');
    try {
      // stale holds
      out.holdsReleased += Number(this.db.prepare('UPDATE spaces SET hold_intent_id = NULL, hold_expires_ms = NULL WHERE hold_intent_id IS NOT NULL AND hold_expires_ms < ?').run(nowMs).changes);
      out.holdsReleased += Number(this.db.prepare('UPDATE vehicles SET hold_intent_id = NULL, hold_expires_ms = NULL WHERE hold_intent_id IS NOT NULL AND hold_expires_ms < ?').run(nowMs).changes);
      this.db.prepare("UPDATE payment_intents SET status = 'EXPIRED_UNPAID' WHERE status = 'AWAITING_ONCHAIN_CONFIRMATION' AND expires_ms < ?").run(nowMs);
      // ads: issue renewal intent 24h before expiry when auto-renew; expire at end if unpaid → AVAILABLE
      for (const c of this.db.prepare("SELECT * FROM ad_campaigns WHERE status = 'ACTIVE'").all()) {
        if (c.auto_renew && !c.renewal_intent_id && Number(c.expires_ms) - nowMs <= DAY_MS) {
          const slot = this.db.prepare('SELECT * FROM spaces WHERE space_id = ?').get(c.slot_id);
          const q = quoteAdPlan({ planId: c.plan_id, placement: slot.placement });
          const iid = 'PI-V80-RENEW-' + crypto.randomUUID();
          const prior = this.db.prepare('SELECT rail, usd_per_prv FROM payment_intents WHERE intent_id = ?').get(c.intent_id) || { rail: 'chain_777111', usd_per_prv: FILE_195_REFERENCE_USD_PER_PRV };
          const amountPrv = (q.cents / 100) / prior.usd_per_prv;
          this.db.prepare(`INSERT INTO payment_intents (intent_id, track, asset_type, asset_ref, plan_id, rail, buyer_passport_id, price_cents, amount_prv, amount_prv_wei, usd_per_prv, status, meta_json, created_at, expires_ms) VALUES (?, '2', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RENEWAL_INTENT_ISSUED', ?, ?, ?)`)
            .run(iid, slot.asset_type, c.slot_id, c.plan_id, prior.rail, c.owner_passport_id, q.cents, amountPrv.toFixed(6), (BigInt(Math.ceil(amountPrv * 1e6)) * 10n ** 12n).toString(), prior.usd_per_prv, JSON.stringify({ days: q.days, placement: q.placement, renewalOf: c.campaign_id }), nowIso, Number(c.expires_ms));
          this.db.prepare('UPDATE ad_campaigns SET renewal_intent_id = ? WHERE campaign_id = ?').run(iid, c.campaign_id);
          this.db.prepare('INSERT INTO notices (notice_id, passport_id, kind, ref, body, created_at) VALUES (?, ?, ?, ?, ?, ?)').run('NTC-' + crypto.randomUUID(), c.owner_passport_id, 'AD_AUTO_RENEW_INTENT', c.campaign_id, `Auto-renew: pay ${(q.cents / 100).toFixed(2)} USD-equivalent in PROVADIA Coin / Chain 777111 before expiry to keep "${c.headline}" live.`, nowIso);
          out.adRenewalIntentsIssued++;
        }
        if (Number(c.expires_ms) <= nowMs) {
          this.db.prepare("UPDATE ad_campaigns SET status = 'EXPIRED' WHERE campaign_id = ?").run(c.campaign_id);
          this.db.prepare("UPDATE spaces SET status = 'AD_AVAILABLE', updated_at = ? WHERE space_id = ?").run(nowIso, c.slot_id);
          if (c.renewal_intent_id) this.db.prepare("UPDATE payment_intents SET status = 'EXPIRED_UNPAID' WHERE intent_id = ? AND status = 'RENEWAL_INTENT_ISSUED'").run(c.renewal_intent_id);
          out.adsExpired++;
        }
      }
      // leases: 7-day renewal notice (+ renewal intent if auto-renew); expire at end if unpaid → AVAILABLE_FOR_LEASE
      for (const l of this.db.prepare("SELECT * FROM leases WHERE status = 'ACTIVE'").all()) {
        if (!l.renewal_notice_sent && nowMs >= Number(l.renewal_notice_ms)) {
          let iid = null;
          if (l.auto_renew) {
            const plan = LEASE_PLANS[l.plan_id];
            const prior = this.db.prepare('SELECT rail, usd_per_prv FROM payment_intents WHERE intent_id = ?').get(l.intent_id) || { rail: 'chain_777111', usd_per_prv: FILE_195_REFERENCE_USD_PER_PRV };
            const amountPrv = (plan.cents / 100) / prior.usd_per_prv;
            iid = 'PI-V80-RENEW-' + crypto.randomUUID();
            this.db.prepare(`INSERT INTO payment_intents (intent_id, track, asset_type, asset_ref, plan_id, rail, buyer_passport_id, price_cents, amount_prv, amount_prv_wei, usd_per_prv, status, meta_json, created_at, expires_ms) VALUES (?, '2', 'store_space_lease', ?, ?, ?, ?, ?, ?, ?, ?, 'RENEWAL_INTENT_ISSUED', ?, ?, ?)`)
              .run(iid, l.space_id, l.plan_id, prior.rail, l.tenant_passport_id, plan.cents, amountPrv.toFixed(6), (BigInt(Math.ceil(amountPrv * 1e6)) * 10n ** 12n).toString(), prior.usd_per_prv, JSON.stringify({ renewalOf: l.lease_id }), nowIso, Number(l.ends_ms));
            out.leaseRenewalIntentsIssued++;
          }
          this.db.prepare('UPDATE leases SET renewal_notice_sent = 1, renewal_intent_id = ? WHERE lease_id = ?').run(iid, l.lease_id);
          this.db.prepare('INSERT INTO notices (notice_id, passport_id, kind, ref, body, created_at) VALUES (?, ?, ?, ?, ?, ?)').run('NTC-' + crypto.randomUUID(), l.tenant_passport_id, 'LEASE_7_DAY_RENEWAL_NOTICE', l.lease_id, `Your store lease on ${l.space_id} ends in ${LEASE_RENEWAL_NOTICE_DAYS} days.${l.auto_renew ? ' A renewal payment intent has been issued (PROVADIA Coin / Chain 777111).' : ''}`, nowIso);
          out.leaseNoticesSent++;
        }
        if (Number(l.ends_ms) <= nowMs) {
          this.db.prepare("UPDATE leases SET status = 'EXPIRED' WHERE lease_id = ?").run(l.lease_id);
          this.db.prepare("UPDATE spaces SET status = 'AVAILABLE_FOR_LEASE', owner_passport_id = NULL, updated_at = ? WHERE space_id = ?").run(nowIso, l.space_id);
          if (l.renewal_intent_id) this.db.prepare("UPDATE payment_intents SET status = 'EXPIRED_UNPAID' WHERE intent_id = ? AND status = 'RENEWAL_INTENT_ISSUED'").run(l.renewal_intent_id);
          out.leasesExpired++;
        }
      }
      this.db.exec('COMMIT');
    } catch (e) { this.db.exec('ROLLBACK'); throw e; }
    if (out.adsExpired || out.leasesExpired || out.adRenewalIntentsIssued || out.leaseNoticesSent) out.stateSnapshotSeq = this.signStateSnapshot('SWEEP').seq;
    return out;
  }

  // ------------------------------------------------------------------ tour & snapshots
  getTour(spaceId) {
    const sp = this.db.prepare('SELECT * FROM spaces WHERE space_id = ?').get(String(spaceId || ''));
    if (!sp) return { httpStatus: 404, body: { ok: false, errorCode: 'SPACE_NOT_FOUND' } };
    const pub = this._publicSpace(sp);
    const deco = this.db.prepare('SELECT items_json, item_count FROM decorations WHERE space_id = ?').get(sp.space_id);
    const ad = this.db.prepare("SELECT headline, description, cta, cta_url, plan_id FROM ad_campaigns WHERE slot_id = ? AND status = 'ACTIVE' ORDER BY created_at DESC LIMIT 1").get(sp.space_id);
    const snap = this.db.prepare('SELECT * FROM tour_snapshots WHERE space_id = ?').get(sp.space_id);
    const url = pub.tourUrl;
    const imagePath = `/api/v80/commerce/tour/${encodeURIComponent(sp.space_id)}/snapshot.png`;
    const title = `${sp.title} — PROVADIA 3D Tour`;
    const description = `${pub.plaque || sp.status} · ${sp.district_id.replace(/_/g, ' ')} · Floor ${sp.floor_id}${pub.resale ? ` · Decorated resale ${(pub.resale.askCents / 100).toFixed(2)} USD-eq (PROVADIA Coin / Chain 777111)` : ''}`;
    return {
      httpStatus: 200,
      body: {
        ok: true, readOnly: true, visitorMode: 'TOUR_READ_ONLY_NO_PURCHASE_ACTIONS', space: pub,
        decorations: deco ? JSON.parse(deco.items_json) : [], decorationItemCount: deco?.item_count || 0,
        activeAd: ad || null,
        camera: { teleport: pub.position, lookAt: { x: pub.position.x, y: pub.position.y + 1.6, z: pub.position.z - 4 } },
        openGraph: { 'og:type': 'website', 'og:site_name': 'PROVADIA', 'og:title': title, 'og:description': description, 'og:url': url, 'og:image': snap ? `https://api.provadiacoin.com${imagePath}` : 'https://provadiacoin.com/favicon.ico', 'og:image:width': snap ? 1920 : null, 'og:image:height': snap ? 1080 : null, 'twitter:card': 'summary_large_image' },
        snapshot1080p: snap ? { available: true, url: imagePath, width: snap.width, height: snap.height, sha256: snap.sha256 } : { available: false, uploadHook: `POST /api/v80/commerce/tour/${encodeURIComponent(sp.space_id)}/snapshot (image/png 1920x1080, owner only, moderated)` },
        credit: CREDIT,
      },
    };
  }

  renderTourHtml(spaceId) {
    const t = this.getTour(spaceId);
    if (t.httpStatus !== 200) return null;
    const og = t.body.openGraph;
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const metas = Object.entries(og).filter(([, v]) => v != null).map(([k, v]) => `<meta ${k.startsWith('og:') ? 'property' : 'name'}="${esc(k)}" content="${esc(v)}">`).join('\n');
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(og['og:title'])}</title>${metas}<meta http-equiv="refresh" content="0;url=${esc(og['og:url'])}"></head><body style="background:#050505;color:#f5c85b;font-family:system-ui">Opening read-only tour… <a href="${esc(og['og:url'])}" style="color:#f5c85b">${esc(og['og:title'])}</a><br>A PROVADIA Production.</body></html>`;
  }

  async registerTourSnapshot({ spaceId, ownerPassportId, pngBuffer } = {}) {
    const sp = this.db.prepare('SELECT * FROM spaces WHERE space_id = ?').get(String(spaceId || ''));
    if (!sp) return { httpStatus: 404, body: { ok: false, errorCode: 'SPACE_NOT_FOUND' } };
    if (!sp.owner_passport_id || sp.owner_passport_id !== ownerPassportId) return { httpStatus: 403, body: { ok: false, errorCode: 'NOT_SPACE_OWNER' } };
    if (!Buffer.isBuffer(pngBuffer) || sniffMime(pngBuffer) !== 'image/png') return { httpStatus: 415, body: { ok: false, errorCode: 'SNAPSHOT_MUST_BE_PNG' } };
    const w = pngBuffer.readUInt32BE(16), h = pngBuffer.readUInt32BE(20);
    if (w !== 1920 || h !== 1080) return { httpStatus: 422, body: { ok: false, errorCode: 'SNAPSHOT_MUST_BE_1920x1080', width: w, height: h } };
    let verdict = 'NOT_MODERATED';
    if (this.moderationGate) {
      const m = await this.moderationGate.evaluate({ context: 'TOUR_SNAPSHOT', headline: sp.title, media: [{ mime: 'image/png', buffer: pngBuffer, name: 'tour.png' }] });
      verdict = m.verdict;
      if (m.verdict !== VERDICTS.APPROVED) return { httpStatus: m.verdict === VERDICTS.REJECTED ? 422 : 202, body: { ok: false, errorCode: m.verdict, rule: m.rule, moderationReceipt: m } };
    }
    const fileName = sp.space_id.replace(/[^A-Za-z0-9_-]/g, '_') + '.png';
    fs.writeFileSync(path.join(this.snapshotDir, fileName), pngBuffer, { mode: 0o644 });
    const sha = crypto.createHash('sha256').update(pngBuffer).digest('hex');
    this.db.prepare(`INSERT INTO tour_snapshots (space_id, file_name, sha256, width, height, moderation_verdict, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(space_id) DO UPDATE SET file_name = excluded.file_name, sha256 = excluded.sha256, moderation_verdict = excluded.moderation_verdict, created_at = excluded.created_at`).run(sp.space_id, fileName, sha, w, h, verdict, new Date(this.now()).toISOString());
    return { httpStatus: 200, body: { ok: true, spaceId: sp.space_id, sha256: sha, width: w, height: h, moderationVerdict: verdict } };
  }

  readTourSnapshot(spaceId) {
    const s = this.db.prepare('SELECT * FROM tour_snapshots WHERE space_id = ?').get(String(spaceId || ''));
    if (!s) return null;
    const fp = path.join(this.snapshotDir, s.file_name);
    return fs.existsSync(fp) ? fs.readFileSync(fp) : null;
  }

  // ------------------------------------------------------------------ signed state snapshots
  _stateDigest() {
    // Ownership / entitlement state only (payment intents and transient checkout holds are excluded so the
    // signed chain reflects what citizens actually own, lease, advertise or escrow).
    const tables = {
      spaces: 'space_id, kind, asset_type, district_id, floor_id, status, owner_passport_id, primary_price_cents, acquired_price_cents',
      vehicles: 'vehicle_id, asset_type, price_cents, status, owner_passport_id',
      ad_campaigns: '*', leases: '*', deeds: '*', decorations: '*', resale_listings: '*', gig_escrows: '*',
    };
    const h = crypto.createHash('sha256');
    const counts = {};
    for (const [t, cols] of Object.entries(tables)) {
      const rows = this.db.prepare(`SELECT ${cols} FROM ${t} ORDER BY 1`).all();
      counts[t] = rows.length;
      h.update(t + '|');
      for (const r of rows) h.update(canonicalJson(r) + '\n');
    }
    return { stateSha256: h.digest('hex'), counts };
  }

  signStateSnapshot(reason = 'MANUAL') {
    const { stateSha256, counts } = this._stateDigest();
    const prev = this.db.prepare('SELECT chain_sha256 FROM state_snapshots ORDER BY seq DESC LIMIT 1').get()?.chain_sha256 || '0'.repeat(64);
    const createdAt = new Date(this.now()).toISOString();
    const chain = crypto.createHash('sha256').update(`${prev}|${stateSha256}|${reason}|${createdAt}`).digest('hex');
    const sig = this.signer.sign(Buffer.from(chain));
    const r = this.db.prepare('INSERT INTO state_snapshots (reason, state_sha256, prev_sha256, chain_sha256, signature_hex, key_id, counts_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(reason, stateSha256, prev, chain, sig, this.signer.keyId, JSON.stringify(counts), createdAt);
    this._enforce0600();
    return { seq: Number(r.lastInsertRowid), stateSha256, chainSha256: chain, prevSha256: prev, signatureHex: sig, counts, createdAt };
  }

  verifyStateSnapshotChain() {
    const rows = this.db.prepare('SELECT * FROM state_snapshots ORDER BY seq').all();
    let prev = '0'.repeat(64);
    let ok = true; let badSeq = null;
    for (const r of rows) {
      const chain = crypto.createHash('sha256').update(`${prev}|${r.state_sha256}|${r.reason}|${r.created_at}`).digest('hex');
      if (r.prev_sha256 !== prev || chain !== r.chain_sha256 || !this.signer.verify(Buffer.from(chain), r.signature_hex)) { ok = false; badSeq = r.seq; break; }
      prev = chain;
    }
    const latest = rows[rows.length - 1] || null;
    const live = this._stateDigest();
    return { ok, snapshots: rows.length, badSeq, latestSeq: latest?.seq || null, latestStateMatchesLive: latest ? latest.state_sha256 === live.stateSha256 : false, keyId: this.signer.keyId, publicKeySpkiHex: this.signer.publicKeySpkiHex };
  }

  health() {
    const c = (sql) => this.db.prepare(sql).get().n;
    const st = (() => { try { return '0' + (fs.statSync(this.dbPath).mode & 0o777).toString(8); } catch { return null; } })();
    return {
      ok: true, version: UNIFIED_COMMERCE_VERSION, treasury: TREASURY_LABEL, dbMode: st,
      spaces: c('SELECT COUNT(*) AS n FROM spaces'), vehicles: c('SELECT COUNT(*) AS n FROM vehicles'),
      activeAds: c("SELECT COUNT(*) AS n FROM ad_campaigns WHERE status = 'ACTIVE'"), activeLeases: c("SELECT COUNT(*) AS n FROM leases WHERE status = 'ACTIVE'"),
      activeDeeds: c("SELECT COUNT(*) AS n FROM deeds WHERE status = 'ACTIVE'"), openResales: c("SELECT COUNT(*) AS n FROM resale_listings WHERE status = 'LISTED'"),
      pendingIntents: c("SELECT COUNT(*) AS n FROM payment_intents WHERE status IN ('AWAITING_ONCHAIN_CONFIRMATION','RENEWAL_INTENT_ISSUED')"),
      stateSnapshots: c('SELECT COUNT(*) AS n FROM state_snapshots'),
      rails: { track1: [...TRACK1_RAILS], track2: [...TRACK2_RAILS] },
      fiatKeysConfiguredByFounder: { stripe: this.fiatKeysConfigured('stripe'), paypal: this.fiatKeysConfigured('paypal') },
      gate23Status: this.fiatKeysConfigured('stripe') && this.fiatKeysConfigured('paypal') ? 'LIVE_PROCESSOR_KEYS_PRESENT' : GATE23_UNARMED,
      onchainVerifier: { mode: this.onchainVerifier.mode || 'CUSTOM', armed: this.onchainVerifier.armed || null },
      fvr19: FVR19, signingKeyId: this.signer.keyId, credit: CREDIT,
    };
  }
}

export default UnifiedCommerceEngineV80;
