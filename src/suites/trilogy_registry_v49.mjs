/**
 * PROVADIA v49.0.0 — Unified 60-Blade Trilogy + 25 Standalone + 10 OneJobKits PDFs Registry
 * =========================================================================================
 * Preserves 100% of v48 (25 Certified Living Softwares + Ivo Cyborg Desk + 10 OneJobKits PDFs)
 * while adding the 3x "20-in-1" Super-Suites (60 blades), Dynasty Bundle & 10-Seat Team SKU.
 */

import { HYPERNOVA_YOUTH_SUITE } from './hypernova-youth/index.mjs';
import { APEX_CREATOR_SUITE } from './apex-creator/index.mjs';
import { SOVEREIGN_EMPIRE_SUITE } from './sovereign-empire/index.mjs';

export const TRILOGY_VERSION = '49.0.0-live';
export const COIN_DISCOUNT_PCT_V49 = 10;
export const COIN_MULTIPLIER_V49 = 0.90;

export const SUPER_SUITES_3 = Object.freeze([
  HYPERNOVA_YOUTH_SUITE,
  APEX_CREATOR_SUITE,
  SOVEREIGN_EMPIRE_SUITE,
]);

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
    id: 'all3_dynasty_pack',
    title: 'PROVADIA ALL-3 GENERATIONAL DYNASTY PACK (All 60 Blades: Ages 13-18 + 18-25 + 25-60)',
    kind: 'certified_software',
    usdPrice: 749.00,
    coinUsdPrice: 674.10,
    badge: 'ALL 60 BLADES FAMILY DYNASTY',
  },
]);

export const ALL_60_BLADES = Object.freeze([
  ...HYPERNOVA_YOUTH_SUITE.blades.map((b) => ({ ...b, suiteId: HYPERNOVA_YOUTH_SUITE.id, suiteLabel: HYPERNOVA_YOUTH_SUITE.shortLabel })),
  ...APEX_CREATOR_SUITE.blades.map((b) => ({ ...b, suiteId: APEX_CREATOR_SUITE.id, suiteLabel: APEX_CREATOR_SUITE.shortLabel })),
  ...SOVEREIGN_EMPIRE_SUITE.blades.map((b) => ({ ...b, suiteId: SOVEREIGN_EMPIRE_SUITE.id, suiteLabel: SOVEREIGN_EMPIRE_SUITE.shortLabel })),
]);

export function getSuiteById(suiteId) {
  return SUPER_SUITES_3.find((s) => s.id === suiteId) || HYPERNOVA_YOUTH_SUITE;
}

export function findBladeById(bladeId) {
  return ALL_60_BLADES.find((b) => b.id === String(bladeId || '').toUpperCase()) || ALL_60_BLADES[0];
}

export const WORLD_TRILOGY_MAP = Object.freeze({
  W01: { pavilion: 'Origin Crown Plaza — Triple Golden Hologram Rotunda (All 3 Super-Suites)', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['HY-01', 'AP-01', 'SE-01', 'SE-02', 'SE-07'] },
  W06: { pavilion: 'Cinema & Creator District (Apex + Hypernova Media Studio)', primarySuiteId: 'apex_creator_20in1', featuredBlades: ['AP-02', 'AP-03', 'AP-04', 'HY-01', 'HY-05'] },
  W10: { pavilion: 'Youth, Anime & Gaming Arena (Hypernova Flagship)', primarySuiteId: 'hypernova_youth_20in1', featuredBlades: ['HY-02', 'HY-03', 'HY-04', 'HY-05', 'HY-08'] },
  W12: { pavilion: 'Sovereign Financial & Trade Citadel', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['SE-01', 'SE-02', 'SE-16', 'SE-13', 'SE-19'] },
  W13: { pavilion: 'Aurelia — Eye of Eternity Social Universe (7-Platform Creator Bridge)', primarySuiteId: 'apex_creator_20in1', featuredBlades: ['AP-08', 'AP-09', 'AP-07', 'AP-17', 'AP-20'] },
  W18: { pavilion: 'Mechanical & CAD Foundry (CAD #10 & Exploded-View #925)', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['SE-10', 'SE-07', 'HY-18', 'SE-05', 'SE-08'] },
  W19: { pavilion: 'Global Affiliate & Partner Command World (10%-30% Direct Minting)', primarySuiteId: 'apex_creator_20in1', featuredBlades: ['AP-08', 'AP-13', 'SE-03', 'SE-11'] },
  W20: { pavilion: 'Grand Library & OneJobKits Exhibition Hall (AP-14 & Enterprise Compliance)', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['AP-14', 'SE-08', 'SE-12', 'SE-13', 'SE-16', 'SE-18', 'SE-20'] },
  W24: { pavilion: 'Iron Salt Cyber Citadel (PLAT-CYB-01 & Defensive Shield)', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['SE-17', 'AP-01', 'AP-11', 'SE-14'] },
  W29: { pavilion: 'Sovereign Crown Observatory (Enterprise 10-Seat & Dynasty Bundle)', primarySuiteId: 'sovereign_empire_20in1', featuredBlades: ['SE-01', 'SE-03', 'SE-15', 'SE-16', 'SE-19'] },
});

export function getWorldPavilionSpec(worldCode = 'W01') {
  const code = String(worldCode || 'W01').toUpperCase();
  if (WORLD_TRILOGY_MAP[code]) return { worldCode: code, ...WORLD_TRILOGY_MAP[code] };
  const idx = Math.max(1, Math.min(29, parseInt(code.replace(/\D/g, ''), 10) || 1));
  const suite = SUPER_SUITES_3[idx % 3];
  return {
    worldCode: code,
    pavilion: `${code} Hologram Kiosk (${suite.shortLabel})`,
    primarySuiteId: suite.id,
    featuredBlades: suite.blades.slice(0, 5).map((b) => b.id),
  };
}
