/**
 * PROVADIA v53.0.0-LIVE — Celestial Citadel 94-Unit Orbital Real-Estate & Quote Service
 * Zero external dependencies · Strict Coin/Chain 777111 -20% Rail Isolation · signAllowed=false.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const CANONICAL_SOLANA_MINT = '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump';
export const GHOST_PMUSD_CONTRACT = '0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493';
export const ALLOWED_RAILS = new Set(['PROVADIA_COIN_SOLANA', 'CHAIN_777111_SMART_CONTRACT']);
export const FORBIDDEN_RAILS = new Set(['STRIPE', 'PAYPAL', 'FIAT', 'FIAT_CARD', 'CARD', 'CREDIT_CARD', 'EBAY']);

function loadCatalog(rootDir) {
  const candidates = [
    path.join(__dirname, 'celestial_orbit_real_estate_v53.json'),
    path.resolve(rootDir || '.', 'config', 'celestial_orbit_real_estate_v53.json'),
    path.resolve(rootDir || '.', 'vps_api_server', 'celestial', 'celestial_orbit_real_estate_v53.json'),
    path.resolve(rootDir || '.', 'staging_overlay', 'config', 'celestial_orbit_real_estate_v53.json'),
    '/opt/provadia/api_v12/vps_api_server/celestial/celestial_orbit_real_estate_v53.json',
    '/opt/provadia/api_v12/config/celestial_orbit_real_estate_v53.json',
  ];
  for (const fp of candidates) {
    if (fs.existsSync(fp)) {
      return JSON.parse(fs.readFileSync(fp, 'utf8').replace(/^\uFEFF/, ''));
    }
  }
  throw new Error('celestial_orbit_real_estate_v53.json not found');
}

export function createCelestialOrbitServiceV53({ rootDir } = {}) {
  const catalog = loadCatalog(rootDir);
  const byId = new Map((catalog.units || []).map((u) => [u.unitId, u]));

  function getStatus() {
    return {
      ok: true,
      releaseId: 'PROVADIA_V53_0_0_LIVE',
      version: '53.0.0-live',
      codename: 'OPERATION_CELESTIAL_CITADEL',
      spatialZonesCount: 5,
      orbitalUnitsTotal: catalog.totalUnits,
      categoryCounts: catalog.categoryCounts,
      videoCatalogCount: 1024,
      singleDecoderSpriteAtlas: true,
      freeTouringAndFlightUsd: 0,
      freePortalsAndSkyLiftsUsd: 0,
      signAllowed: false,
      rehearsalOnly: true,
      blockedGhostPmusdContract: GHOST_PMUSD_CONTRACT,
      solanaMainnetToken2022Mint: CANONICAL_SOLANA_MINT,
      spendUsd: 0,
    };
  }

  function listCatalog({ category = '' } = {}) {
    const cat = String(category || '').trim().toUpperCase();
    const filtered = cat ? catalog.units.filter((u) => u.category === cat) : catalog.units;
    return {
      ok: true,
      schemaVersion: catalog.schemaVersion,
      totalCatalogUnits: catalog.totalUnits,
      filteredCount: filtered.length,
      categoryCounts: catalog.categoryCounts,
      freeFirstCivilizationLaw: catalog.freeFirstCivilizationLaw,
      settlementAndRailLaw: catalog.settlementAndRailLaw,
      signAllowed: false,
      units: filtered,
    };
  }

  function evaluateQuote(body = {}) {
    const unitId = String(body.unitId || '').trim().toUpperCase();
    const rawRail = String(body.rail || body.selectedMethod || '').trim().toUpperCase();
    const adOption = String(body.adOption || 'campaign_30d').trim().toLowerCase();
    const tokenAddr = String(body.paymentTokenAddress || '').trim().toLowerCase();
    const crossRailBlend = Boolean(body.crossRailBlend);

    if (tokenAddr === GHOST_PMUSD_CONTRACT) {
      return {
        ok: false,
        statusCode: 403,
        error: 'GHOST_PMUSD_CONTRACT_BLOCKED',
        blockedAddress: GHOST_PMUSD_CONTRACT,
        signAllowed: false,
      };
    }
    if (crossRailBlend) {
      return {
        ok: false,
        statusCode: 403,
        error: 'CROSS_RAIL_BLENDING_FORBIDDEN',
        signAllowed: false,
      };
    }

    const railAlias = {
      PROVADIA_COIN: 'PROVADIA_COIN_SOLANA',
      PROVADIA_COIN_SOLANA: 'PROVADIA_COIN_SOLANA',
      SOLANA_PROVADIA: 'PROVADIA_COIN_SOLANA',
      CHAIN_777111: 'CHAIN_777111_SMART_CONTRACT',
      CHAIN_777111_CONTRACT: 'CHAIN_777111_SMART_CONTRACT',
      CHAIN_777111_SMART_CONTRACT: 'CHAIN_777111_SMART_CONTRACT',
      SMART_CONTRACT: 'CHAIN_777111_SMART_CONTRACT',
    }[rawRail] || rawRail;

    if (FORBIDDEN_RAILS.has(railAlias) || (!ALLOWED_RAILS.has(railAlias) && railAlias)) {
      return {
        ok: false,
        statusCode: 403,
        error: 'FIAT_AND_UNAPPROVED_RAILS_FORBIDDEN_FOR_ORBITAL_REAL_ESTATE',
        requestedRail: rawRail,
        allowedRails: Array.from(ALLOWED_RAILS),
        signAllowed: false,
      };
    }

    const unit = byId.get(unitId);
    if (!unit) {
      return { ok: false, statusCode: 404, error: `Unknown orbital unit: ${unitId}`, signAllowed: false };
    }

    const selectedRail = railAlias || 'PROVADIA_COIN_SOLANA';
    let baseUsd = unit.baseUsdEquiv;
    let selectedOptionLabel = 'Full Orbital Unit Deed Quote';
    if (unit.category === 'SCENIC_AD') {
      if (adOption === 'perpetual_deed') {
        baseUsd = unit.perpetualDeed.baseUsdEquiv;
        selectedOptionLabel = 'Perpetual Ad Frame Deed (25% protocol escrow cut on sub-rentals)';
      } else {
        baseUsd = unit.campaign30Day.baseUsdEquiv;
        selectedOptionLabel = '30-Day Showcase Campaign (Muse + Founder Gate moderated)';
      }
    }

    const discountedUsd = Number((baseUsd * 0.80).toFixed(2));
    const deterministicPayload = JSON.stringify({
      unitId: unit.unitId,
      rail: selectedRail,
      adOption: unit.category === 'SCENIC_AD' ? adOption : 'deed',
      baseUsdEquiv: baseUsd,
      discountedUsdEquiv: discountedUsd,
      signAllowed: false,
    });
    const quoteDigestSha256 = crypto.createHash('sha256').update(deterministicPayload).digest('hex');

    return {
      ok: true,
      statusCode: 200,
      rehearsalOnly: true,
      signAllowed: false,
      badge: 'REHEARSAL_FENCE_SIGNING_LOCKED',
      unitId: unit.unitId,
      category: unit.category,
      tierName: unit.tierName,
      zoneId: unit.zoneId,
      selectedOptionLabel,
      rail: selectedRail,
      railIsolation: selectedRail === 'PROVADIA_COIN_SOLANA'
        ? { network: 'SOLANA_MAINNET_TOKEN_2022', mint: CANONICAL_SOLANA_MINT, isolatedFromChain777111: true }
        : { network: 'SOVEREIGN_CHAIN_777111', chainId: 777111, contracts: 'C01-C22', isolatedFromSolana: true },
      baseUsdEquiv: baseUsd,
      discountPercent: 20,
      coinContractUsdEquiv: discountedUsd,
      walkInPreviewUsd: 0,
      quoteDigestSha256,
      revenueOrModerationLaw: unit.category === 'SCENIC_AD'
        ? unit.moderationGate
        : (unit.category === 'BUSINESS' ? unit.revenueSplitLaw : '100%_FOUNDER_DEED_REHEARSAL_GUARD'),
      quotedAtUtc: new Date().toISOString(),
    };
  }

  return { getStatus, listCatalog, evaluateQuote };
}
