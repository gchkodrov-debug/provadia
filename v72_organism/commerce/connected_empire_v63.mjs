// PROVADIA v63.0.0 — Connected Empire Commerce Engine
// Exact BigInt fixed-point USD cents + 6-decimal Solana PROVADIA Coin math (0 floats)
// Regime A (4-Rail): Softwares (-20% Core #1-#142, -10% Sovereign Suites #143-#221 Coin discount)
// Regime B (2-Rail): Real estate, planets, NFTs, ad slots (PROVADIA Coin / Chain 777111 ONLY)
// FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL, signAllowed = false, customBridgeFrozen = true
// A PROVADIA Production.

import fs from 'node:fs';

export const CHECKOUT_LOCK = Object.freeze({
  FOUNDER_LIVE_CHECKOUT_GATE: 'REHEARSAL',
  signAllowed: false,
  customBridgeFrozen: true,
  metamaskPendingLock: true,
  solanaDecimals: 6,
  solanaScale: 1_000_000n,
  chain777111Contracts: 22,
  airGapped: true,
});

export function quoteTwoRegimeCheckout({
  assetType, // 'SOFTWARE_CORE' | 'SOFTWARE_SUITE' | 'REAL_ESTATE' | 'PLANET' | 'NFT' | 'AD_SLOT'
  retailUsdCents,
  rail, // 'CARD' | 'BANK' | 'PROVADIA_COIN' | 'CHAIN_777111'
  usdCentsPerCoin = 100n, // $1.00 = 100 cents reference rate for rehearsal quoting
}) {
  const retail = BigInt(retailUsdCents);
  const rate = BigInt(usdCentsPerCoin);
  if (retail <= 0n || rate <= 0n) throw new RangeError('Positive BigInt values required');

  const isSoftware = assetType === 'SOFTWARE_CORE' || assetType === 'SOFTWARE_SUITE';
  const regime = isSoftware ? 'REGIME_A_4RAIL' : 'REGIME_B_2RAIL';
  const allowedRails = isSoftware
    ? ['CARD', 'BANK', 'PROVADIA_COIN', 'CHAIN_777111']
    : ['PROVADIA_COIN', 'CHAIN_777111'];

  if (!allowedRails.includes(rail)) {
    throw new Error(`RAIL_REJECTED: ${rail} is forbidden under ${regime} for ${assetType}`);
  }

  let discountBps = 0n;
  if (rail === 'PROVADIA_COIN') {
    discountBps = assetType === 'SOFTWARE_CORE' ? 2000n : assetType === 'SOFTWARE_SUITE' ? 1000n : 0n;
  }
  const discountCents = (retail * discountBps) / 10000n;
  const netUsdCents = retail - discountCents;
  const coinAtomicUnits = (netUsdCents * CHECKOUT_LOCK.solanaScale) / rate;

  return {
    assetType,
    regime,
    rail,
    retailUsdCents: retail.toString(),
    discountBps: discountBps.toString(),
    discountUsdCents: discountCents.toString(),
    netUsdCents: netUsdCents.toString(),
    coinAtomicUnits6Dec: coinAtomicUnits.toString(),
    wa26CadastralSign: true,
    hologramShowroom: true,
    videoAdFrame30fps: true,
    gate: CHECKOUT_LOCK.FOUNDER_LIVE_CHECKOUT_GATE,
    signAllowed: CHECKOUT_LOCK.signAllowed,
    airGapped: CHECKOUT_LOCK.airGapped,
  };
}

export function loadWorldGraph156Plus(filePath = '/root/provadia-forge/v72_organism/commerce/world_graph_156plus.json') {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const g = loadWorldGraph156Plus();
  const q1 = quoteTwoRegimeCheckout({ assetType: 'SOFTWARE_SUITE', retailUsdCents: 4009900n, rail: 'PROVADIA_COIN' });
  const q2 = quoteTwoRegimeCheckout({ assetType: 'SOFTWARE_CORE', retailUsdCents: 100000n, rail: 'PROVADIA_COIN' });
  let regimeBBlockedCard = false;
  try {
    quoteTwoRegimeCheckout({ assetType: 'REAL_ESTATE', retailUsdCents: 5000000n, rail: 'CARD' });
  } catch {
    regimeBBlockedCard = true;
  }
  console.log(JSON.stringify({ worlds: g.counts.totalWorlds, suite221CoinCents: q1.netUsdCents, coreCoinCents: q2.netUsdCents, regimeBBlockedCard }));
  if (q1.netUsdCents !== '3608910' || q2.netUsdCents !== '80000' || !regimeBBlockedCard) process.exit(1);
}
