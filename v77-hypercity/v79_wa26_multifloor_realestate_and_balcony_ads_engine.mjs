// /v77-hypercity/v79_wa26_multifloor_realestate_and_balcony_ads_engine.mjs
// PROVADIA v79.0.0-LIVE — Section 14, 22 & 27 Shield 7:
// WA26 Multi-Floor Cadastral Zoning (USEE-001 Public/Occupied Blocker), 2 Free WA13 Starter Homes ($0.00),
// Physical 3D Emerald/Amber/Sapphire Signs, No-Loss 80%/15%/5% Resale, & Owner Static Banner / 30fps Balcony Video Ads.
// Regime B Settlement Law: 2 Sovereign Crypto Rails ONLY (Solana PROVADIA Coin & Chain 777111 — fiatPermitted: false).
// A PROVADIA Production.

import { V79_MACRO_DISTRICTS_13 } from './v79_world_multifloor_registry_173.mjs';

// v80: 80/20 is the default; the 5% W19 share applies ONLY with a verified single-level (depth 1) referrer — the
// authoritative split is computeResaleSplit() in src/commerce/provadia_unified_treasury_ads_leases_and_resale_v80.mjs.
export function verifyWa26NoLossResaleMath(originalFloorPrv, resaleAskPrv, hasW19Affiliate = false) {
  const floor = Number(originalFloorPrv);
  const ask = Number(resaleAskPrv);
  if (!Number.isFinite(floor) || !Number.isFinite(ask) || ask < floor) {
    return {
      valid: false,
      error: `NO-LOSS FLOOR VIOLATION: Resale ask (${ask.toFixed(2)}) cannot be below primary WA26 deed floor (${floor.toFixed(2)}).`
    };
  }
  const seller80 = Number((ask * 0.80).toFixed(2));
  const affiliate5 = hasW19Affiliate ? Number((ask * 0.05).toFixed(2)) : 0;
  const houseNet = Number((ask - seller80 - affiliate5).toFixed(2));
  return {
    valid: true,
    settlementRails: ['SOLANA_PROVADIA_COIN', 'CHAIN_777111_DEED_TRANSFER_GATE'],
    fiatPermitted: false,
    checkoutMode: 'LIVE',
    signAllowed: true,
    originalFloorPrv: floor,
    resaleAskPrv: ask,
    sellerPayout80: seller80,
    houseTreasuryNet15or20: houseNet,
    w19SingleLevelAffiliate5: affiliate5
  };
}

export function mountV79Wa26MultiFloorRealEstateAndAds(THREE, scene, playerState) {
  const parcels = [
    {
      parcelId: 'WA13-FREE-HOME-01',
      districtId: 'D01_METROPOLIS',
      floorId: 'F4',
      title: 'Free WA13 Lifetime Citizen Home #1 (Metropolis Floor F4 Suite)',
      tier: 'FREE_BIRTHRIGHT',
      status: 'OWNED_BY_CITIZEN',
      floorPricePrv: 0,
      resaleAskPrv: null,
      adFrameMode: 'PERSONAL_CREST_FREE',
      spawn: { x: 24, y: 32.0, z: -240 },
      boundsRadius: 16
    },
    {
      parcelId: 'WA13-FREE-HOME-02',
      districtId: 'D08_CASTLES_BULGARIA_HERITAGE',
      floorId: 'F3',
      title: 'Free WA13 Lifetime Citizen Home #2 (Waterfall Cliff Sanctuary)',
      tier: 'FREE_BIRTHRIGHT',
      status: 'OWNED_BY_CITIZEN',
      floorPricePrv: 0,
      resaleAskPrv: null,
      adFrameMode: 'PERSONAL_CREST_FREE',
      spawn: { x: -818, y: 22.0, z: 0 },
      boundsRadius: 16
    }
  ];

  V79_MACRO_DISTRICTS_13.forEach((d) => {
    if (d.sacredAdFreeInterior) return; // Shaolin Temple interior strictly sacred & ad-free
    const f1 = d.floors.find((f) => f.id === 'F1') || d.floors[0];
    const f3 = d.floors.find((f) => f.id === 'F3') || d.floors[d.floors.length - 1];
    const f4 = d.floors.find((f) => f.id === 'F4') || f3;

    parcels.push({
      parcelId: `WA26-${d.districtId}-SHOP-F1`,
      districtId: d.districtId,
      floorId: f1.id,
      title: `${d.stationName.split('. ')[1]} — Floor ${f1.id} Walk-In Commercial Storefront`,
      tier: 'COMMERCIAL_STOREFRONT',
      status: 'PRIMARY_FOR_SALE',
      floorPricePrv: 319.20,
      resaleAskPrv: null,
      adFrameMode: 'OPEN_OWNER_BANNER_OR_30FPS_VIDEO_$5_PRV',
      spawn: { x: d.worldCenter.x + 20, y: f1.y, z: d.worldCenter.z + 8 },
      boundsRadius: 14
    });

    parcels.push({
      parcelId: `WA26-${d.districtId}-APT-${f3.id}`,
      districtId: d.districtId,
      floorId: f3.id,
      title: `${d.stationName.split('. ')[1]} — Floor ${f3.id} Panoramic Sky-Apartment`,
      tier: 'SKY_APARTMENT',
      status: 'CITIZEN_RESALE',
      floorPricePrv: 152.00,
      resaleAskPrv: 200.00,
      adFrameMode: 'OWNER_30FPS_SILENT_VIDEO_ACTIVE',
      spawn: { x: d.worldCenter.x - 20, y: f3.y, z: d.worldCenter.z + 8 },
      boundsRadius: 14
    });

    parcels.push({
      parcelId: `WA26-${d.districtId}-PENTHOUSE-${f4.id}`,
      districtId: d.districtId,
      floorId: f4.id,
      title: `${d.stationName.split('. ')[1]} — Floor ${f4.id} Crown Balcony Penthouse`,
      tier: 'CROWN_PENTHOUSE',
      status: 'PRIMARY_FOR_SALE',
      floorPricePrv: 1992.00,
      resaleAskPrv: null,
      adFrameMode: 'OPEN_OWNER_BANNER_OR_30FPS_VIDEO_$5_PRV',
      spawn: { x: d.worldCenter.x, y: f4.y, z: d.worldCenter.z - 22 },
      boundsRadius: 15
    });
  });

  const signsGroup = new THREE.Group();
  signsGroup.name = 'V79_WA26_3D_CADASTRAL_SIGNS_AND_BALCONY_ADS';
  scene.add(signsGroup);

  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x10da8e, emissive: 0x064e35, metalness: 0.7, roughness: 0.2 });
  const amberMat   = new THREE.MeshStandardMaterial({ color: 0xf5c85b, emissive: 0x694c0e, metalness: 0.85, roughness: 0.18 });
  const sapphireMat= new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x064b63, metalness: 0.75, roughness: 0.2 });
  const frameMat   = new THREE.MeshStandardMaterial({ color: 0x070b14, metalness: 0.85, roughness: 0.2 });

  parcels.forEach((p) => {
    // Enforce Section 12 Spawn Promenade Exclusion Zone (x: [-180,180], z: [-165,160])
    if (Math.abs(p.spawn.x) < 180 && p.spawn.z > -165 && p.spawn.z < 160) return;

    const crestMat = p.status === 'PRIMARY_FOR_SALE' ? emeraldMat : p.status === 'CITIZEN_RESALE' ? amberMat : sapphireMat;
    const signPost = new THREE.Group();
    signPost.position.set(p.spawn.x, p.spawn.y, p.spawn.z);
    signPost.userData = { parcelId: p.parcelId };

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.1, 10), amberMat);
    pole.position.y = 1.05;
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.78, 0.08), crestMat);
    plaque.position.y = 2.15;

    const adFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 0.1), frameMat);
    adFrame.position.set(0, 3.4, -1.2);
    const adScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 1.58), crestMat);
    adScreen.position.set(0, 3.4, -1.14);

    signPost.add(pole, plaque, adFrame, adScreen);
    signsGroup.add(signPost);
  });

  function canCitizenPlaceObjectAt(x, y, z) {
    if (Math.abs(x) < 175 && z > -160 && z < 155 && y < 6.0) {
      return {
        allowed: false,
        reason: 'USEE-001 ZONING: Public Fifth-Element Grand Boulevard is protected sovereign commons (not for private construction)'
      };
    }
    const owned = parcels.filter((p) => p.status === 'OWNED_BY_CITIZEN');
    for (const op of owned) {
      const dist = Math.hypot(x - op.spawn.x, z - op.spawn.z);
      if (dist <= op.boundsRadius && Math.abs(y - op.spawn.y) <= 5.5) {
        return { allowed: true, parcel: op };
      }
    }
    for (const up of parcels) {
      if (up.status !== 'OWNED_BY_CITIZEN') {
        const dist = Math.hypot(x - up.spawn.x, z - up.spawn.z);
        if (dist <= up.boundsRadius && Math.abs(y - up.spawn.y) <= 5.5) {
          return {
            allowed: false,
            reason: `USEE-001 ZONING: Unit '${up.title}' is not yet owned by your Citizen Passport (${up.status} · ${up.floorPricePrv} PRV)`
          };
        }
      }
    }
    return { allowed: true, sandboxZone: true };
  }

  function requestPutApartmentAtCurrentSpot() {
    const check = canCitizenPlaceObjectAt(playerState.position.x, playerState.position.y, playerState.position.z);
    const available = parcels.filter((p) => p.status === 'PRIMARY_FOR_SALE' || p.status === 'CITIZEN_RESALE');
    return {
      canBuildNewApartmentOnPublicSpot: false,
      sereVaneExplanation: 'Sera Vane (WA26 Property Authority): Public plazas and existing occupied buildings cannot be overwritten. Instead, choose any available Emerald (Primary For Sale) or Amber (Citizen No-Loss Resale) Multi-Floor Apartment, Storefront, Penthouse, or Sky-Island below — every deed includes full 3D furniture/mirror placement AND your own Balcony Static/30fps Video Ad-Frame!',
      currentSpotCheck: check,
      citizenFreeHomesOwned: parcels.filter((p) => p.tier === 'FREE_BIRTHRIGHT'),
      availableDeedsNearby: available.slice(0, 12)
    };
  }

  // v80: paid ad terms (24h $5 · 1 mo $15/$49 · 6 mo −15% · 1 yr −25%) + moderation run server-side via
  // POST /api/v80/commerce/checkout (Track 2: PROVADIA Coin / Chain 777111 only); this helper only sets the local frame.
  function configureOwnerBalconyAd(parcelId, { mediaType = 'VIDEO_30FPS_SILENT', passTier = 'AD_24H_$5_PRV', mediaVaultId = 'MED-F-0387' } = {}) {
    const parcel = parcels.find((p) => p.parcelId === parcelId);
    if (!parcel) return { ok: false, error: 'PARCEL_NOT_FOUND' };
    if (parcel.status !== 'OWNED_BY_CITIZEN') {
      return { ok: false, error: 'OWNERSHIP_REQUIRED: Acquire this WA26 Deed first (or use your 2 Free WA13 Homes for personal crests / public Plaza Ad Frames).' };
    }
    // Shield 7 UGC Pre-Publish Safety Check
    if (/\b(phishing|drainer|nsfw|scam)\b/i.test(String(mediaVaultId))) {
      return { ok: false, error: 'UGC_SAFETY_QUARANTINED' };
    }
    parcel.adFrameMode = `${mediaType}_${passTier}_${mediaVaultId}_MODERATED_LIVE`;
    return {
      ok: true,
      parcelId,
      mediaType,
      passTier,
      silentLoopDefault: true,
      citizenReportHideButtonEnabled: true,
      cookiesUsed: 0,
      settlementRails: ['SOLANA_PROVADIA_COIN', 'CHAIN_777111_MERCHANT_COMMERCE'],
      fiatPermitted: false,
      checkoutMode: 'LIVE',
      signAllowed: true
    };
  }

  function reportOrHideBalconyAd(parcelId) {
    const mesh = signsGroup.children.find((c) => c.userData?.parcelId === parcelId);
    if (mesh) mesh.visible = false;
    return { ok: true, hiddenParcelId: parcelId, reportedToModerationQueue: true };
  }

  return {
    parcels,
    verifyWa26NoLossResaleMath,
    canCitizenPlaceObjectAt,
    requestPutApartmentAtCurrentSpot,
    configureOwnerBalconyAd,
    reportOrHideBalconyAd,
    getCitizenOwnedProperties: () => parcels.filter((p) => p.status === 'OWNED_BY_CITIZEN')
  };
}
