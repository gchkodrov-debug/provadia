/**
 * PROVADIA v58.0.0 — Unified 100-Blade 5x 20-in-1 Super-Suites + 36 World Flagships (= 136 Living Softwares + #137 Aeternum)
 * Preserves 100% of v49–v55 exports (TRILOGY_SUITES, SUPER_SUITES_3, SUPER_SUITES_4, ALL_60_BLADES, ALL_80_BLADES) additively.
 */

import { HYPERNOVA_YOUTH_SUITE } from './hypernova-youth/index.mjs';
import { APEX_CREATOR_SUITE } from './apex-creator/index.mjs';
import { SOVEREIGN_EMPIRE_SUITE } from './sovereign-empire/index.mjs';
import { WEB3_SOVEREIGN_SUITE } from './web3-sovereign/index.mjs';
import { SPATIAL_EMPIRE_SUITE } from './spatial-empire/index.mjs';

export const TRILOGY_VERSION = '58.0.0-live';
export const COIN_DISCOUNT_PCT_V49 = 10;
export const COIN_MULTIPLIER_V49 = 0.90;

export const SUITE_SURFER_PACK_MAP = Object.freeze({
  hypernova_youth_20in1: 'engineering_foundry_240',
  apex_creator_20in1: 'harmonic_atlas_240',
  sovereign_empire_20in1: 'notary_ledger_502_240',
  web3_sovereign_20in1: 'scroll_501_horology_240',
  spatial_empire_20in1: 'software_factory_foundry_240',
});

export const SUPER_SUITES_3 = Object.freeze([
  HYPERNOVA_YOUTH_SUITE,
  APEX_CREATOR_SUITE,
  SOVEREIGN_EMPIRE_SUITE,
]);

export const SUPER_SUITES_4 = Object.freeze([
  HYPERNOVA_YOUTH_SUITE,
  APEX_CREATOR_SUITE,
  SOVEREIGN_EMPIRE_SUITE,
  WEB3_SOVEREIGN_SUITE,
]);

export const SUPER_SUITES_5 = Object.freeze([
  HYPERNOVA_YOUTH_SUITE,
  APEX_CREATOR_SUITE,
  SOVEREIGN_EMPIRE_SUITE,
  WEB3_SOVEREIGN_SUITE,
  SPATIAL_EMPIRE_SUITE,
]);

export const TRILOGY_SUITES = SUPER_SUITES_5;

export const EXTRA_TRILOGY_SKUS = Object.freeze([
  {
    id: 'sovereign_empire_team10',
    title: 'PROVADIA SOVEREIGN EMPIRE 20-IN-1 (Enterprise 10-Seat Team)',
    kind: 'certified_software',
    usdPrice: 1499.00,
    coinUsdPrice: 1349.10,
    badge: '10-SEAT ENTERPRISE',
  },
  {
    id: 'all5_pantheon_pack',
    title: 'PROVADIA ALL-5 SOVEREIGN PANTHEON MASTER PACK (All 100 Blades)',
    kind: 'certified_software',
    usdPrice: 1199.00,
    coinUsdPrice: 1079.10,
    badge: 'ALL 100 BLADES PANTHEON PACK',
  },
  {
    id: 'all4_dynasty_pack',
    title: 'PROVADIA ALL-4 GENERATIONAL + WEB3 DYNASTY PACK (80 Blades)',
    kind: 'certified_software',
    usdPrice: 999.00,
    coinUsdPrice: 899.10,
    badge: '80 BLADES SOVEREIGN DYNASTY',
  },
  {
    id: 'all3_dynasty_pack',
    title: 'PROVADIA ALL-3 GENERATIONAL DYNASTY PACK (60 Classic Blades: Ages 13-18 + 18-25 + 25-60)',
    kind: 'certified_software',
    usdPrice: 749.00,
    coinUsdPrice: 674.10,
    badge: '60 CLASSIC BLADES PACK',
  },
]);

export const ALL_60_BLADES = Object.freeze([
  ...HYPERNOVA_YOUTH_SUITE.blades.map((b) => ({ ...b, suiteId: HYPERNOVA_YOUTH_SUITE.id, suiteLabel: HYPERNOVA_YOUTH_SUITE.shortLabel })),
  ...APEX_CREATOR_SUITE.blades.map((b) => ({ ...b, suiteId: APEX_CREATOR_SUITE.id, suiteLabel: APEX_CREATOR_SUITE.shortLabel })),
  ...SOVEREIGN_EMPIRE_SUITE.blades.map((b) => ({ ...b, suiteId: SOVEREIGN_EMPIRE_SUITE.id, suiteLabel: SOVEREIGN_EMPIRE_SUITE.shortLabel })),
]);

export const ALL_80_BLADES = Object.freeze([
  ...ALL_60_BLADES,
  ...WEB3_SOVEREIGN_SUITE.blades.map((b) => ({ ...b, suiteId: WEB3_SOVEREIGN_SUITE.id, suiteLabel: WEB3_SOVEREIGN_SUITE.shortLabel })),
]);

export const ALL_100_BLADES = Object.freeze([
  ...ALL_80_BLADES,
  ...SPATIAL_EMPIRE_SUITE.blades.map((b) => ({ ...b, suiteId: SPATIAL_EMPIRE_SUITE.id, suiteLabel: SPATIAL_EMPIRE_SUITE.shortLabel })),
]);

export function resolveSuiteByQuery(rawQuery = '') {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q || q === 'youth' || q === 'hypernova' || q === 'hypernova_youth_20in1') return HYPERNOVA_YOUTH_SUITE.id;
  if (q === 'creator' || q === 'apex' || q === 'apex_creator_20in1') return APEX_CREATOR_SUITE.id;
  if (q === 'empire' || q === 'sovereign' || q === 'sovereign_empire_20in1') return SOVEREIGN_EMPIRE_SUITE.id;
  if (q === 'web3' || q === 'vault' || q === 'web3_sovereign_20in1') return WEB3_SOVEREIGN_SUITE.id;
  if (q === 'spatial' || q === 'spatial_empire' || q === 'spatial_empire_20in1') return SPATIAL_EMPIRE_SUITE.id;
  const hit = SUPER_SUITES_5.find((s) => s.id.toLowerCase() === q);
  return hit ? hit.id : HYPERNOVA_YOUTH_SUITE.id;
}

export function getSuiteById(suiteId) {
  const resolved = resolveSuiteByQuery(suiteId);
  return SUPER_SUITES_5.find((s) => s.id === resolved) || HYPERNOVA_YOUTH_SUITE;
}

export function findBladeById(bladeId) {
  return ALL_100_BLADES.find((b) => b.id === String(bladeId || '').toUpperCase()) || ALL_100_BLADES[0];
}

export const WORLD_TRILOGY_MAP = Object.freeze({
  W01: { pavilion: 'Origin Crown Plaza — Quad Golden Horology Rotunda (All 4 Super-Suites)', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['HY-01', 'AP-01', 'SE-01', 'W3-01', 'W3-11'] },
  W02: { pavilion: 'Living Die & Coin Vault Observatory (Realm 1 Solana + Mint Gate)', primarySuiteId: 'web3_sovereign_20in1', featuredBlades: ['W3-02', 'W3-11', 'W3-19', 'W3-20'] },
  W06: { pavilion: 'Cinema & Creator District (Apex + Hypernova Media Studio)', primarySuiteId: 'apex_creator_20in1', featuredBlades: ['AP-02', 'AP-03', 'AP-04', 'HY-01', 'HY-05'] },
  W10: { pavilion: 'Youth, Anime & Gaming Arena (Hypernova Flagship)', primarySuiteId: 'hypernova_youth_20in1', featuredBlades: ['HY-02', 'HY-03', 'HY-04', 'HY-05', 'HY-08'] },
  W12: { pavilion: 'Sovereign Financial & Trade Citadel', primarySuiteId: 'web3_sovereign_20in1', featuredBlades: ['W3-01', 'W3-04', 'W3-17', 'SE-01', 'SE-19'] },
  W13: { pavilion: 'Aurelia — Eye of Eternity Social Universe (7-Platform Creator Bridge)', primarySuiteId: 'apex_creator_20in1', featuredBlades: ['AP-08', 'AP-09', 'AP-07', 'AP-17', 'AP-20'] },
  W16: { pavilion: 'Web3 Sovereign Services & Firewall Hub', primarySuiteId: 'web3_sovereign_20in1', featuredBlades: ['W3-03', 'W3-06', 'W3-07', 'W3-15', 'W3-20'] },
  W18: { pavilion: 'Mechanical & CAD Foundry (CAD #10 & Exploded-View #925)', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['SE-10', 'SE-07', 'HY-18', 'SE-05', 'SE-08'] },
  W19: { pavilion: 'Global Affiliate & Partner Command World (10%-30% Direct Minting)', primarySuiteId: 'apex_creator_20in1', featuredBlades: ['AP-08', 'AP-13', 'SE-03', 'W3-17'] },
  W20: { pavilion: 'Wallet Exchange & Asset Safety Command', primarySuiteId: 'web3_sovereign_20in1', featuredBlades: ['W3-02', 'W3-03', 'W3-08', 'W3-09', 'W3-12'] },
  W21: { pavilion: 'Chain 777111 Sovereign Nervous System', primarySuiteId: 'web3_sovereign_20in1', featuredBlades: ['W3-06', 'W3-07', 'W3-13', 'W3-14', 'W3-20'] },
  W22: { pavilion: 'Eternal Gallery of NFTs & 1/1 Provenance Vault', primarySuiteId: 'web3_sovereign_20in1', featuredBlades: ['W3-11', 'W3-18', 'W3-20'] },
  W24: { pavilion: 'Iron Salt Cyber Citadel (PLAT-CYB-01 & Defensive Shield)', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['SE-17', 'W3-03', 'W3-15', 'SE-14'] },
  W29: { pavilion: 'Sovereign Crown Observatory (Enterprise 10-Seat & All-4 Dynasty)', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['SE-01', 'SE-03', 'W3-01', 'W3-18', 'W3-20'] },
});

export function getWorldPavilionSpec(worldCode = 'W01') {
  const code = String(worldCode || 'W01').toUpperCase();
  if (WORLD_TRILOGY_MAP[code]) return { worldCode: code, ...WORLD_TRILOGY_MAP[code] };
  const idx = Math.max(1, Math.min(29, parseInt(code.replace(/\D/g, ''), 10) || 1));
  const suite = SUPER_SUITES_5[idx % 5];
  return {
    worldCode: code,
    pavilion: `${code} Hologram Kiosk (${suite.shortLabel})`,
    primarySuiteId: suite.id,
    featuredBlades: suite.blades.slice(0, 5).map((b) => b.id),
  };
}
