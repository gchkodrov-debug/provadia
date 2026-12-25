import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { writeRiggedGlb } from './glb_rigged_writer.mjs';
import { makeBox, makeColumn, makeDome, mergeGeoms } from './architecture_factory.mjs';
import { SovereignShieldKernel, SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';
import { NodeIO } from '@gltf-transform/core';
import { dedup, weld, prune } from '@gltf-transform/functions';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — PROCEDURAL DIGITAL CIVILIZATION GENERATOR (Department 21)
 *
 * Extends the existing Living Architecture Factory (`src/architecture_factory.mjs`) —
 * zero competing architecture engine — into a repeatable, text-driven procedural city
 * & digital-world generator featuring:
 *  1. Text-driven seeded city planning & saved repeatable parameters
 *  2. Procedural terrain (mountains, carved river, coastline) via multi-octave fBM
 *  3. Connected street & pedestrian road graph (BFS-verified connectedComponents === 1)
 *  4. District planning & OBB/recursive parcel subdivision (per-district/building edits)
 *  5. Automated residential & commercial buildings + BOTH WA13 free personal homes
 *  6. Public squares (Solnik Agora), marketplaces, gardens, and PROVADIA Spire monument
 *  7. Original PROVADIA architectural styles (zero copied proprietary assets)
 *  8. Functional walkable building interiors (WA13 Residence + Grand Market Hall)
 *  9. Character navigation, terrain height-following, & AABB wall/door collision
 * 10. Interactive hinged doors, Sovereign World Portals, & Autonomous Sky-Tram transit
 * 11. Persistent world, city seed, district override, & residence state (localStorage + JSON)
 * 12. GPU Instancing (THREE.InstancedMesh), distance-based District Streaming, & LOD0/LOD1 GLBs
 * 13. 24-hour Day-Night cycle & environmental animation (sun/moon, night glow, water, clouds)
 * 14. Live integration with Solnik (MCR-0150) & World 29 Sovereign Shield
 * 15. Full compatibility with WA26 Estates ownership-only rules, WA13 two free homes,
 *     and One Design Four Lives (R1/R2/R3/R4).
 */

// ---------- Deterministic Seeded PRNG & 2D fBM Terrain ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(ix, iz, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise2D(x, z, seed) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz, seed);
  const b = hash2D(ix + 1, iz, seed);
  const c = hash2D(ix, iz + 1, seed);
  const d = hash2D(ix + 1, iz + 1, seed);
  return (a * (1 - ux) + b * ux) * (1 - uz) + (c * (1 - ux) + d * ux) * uz;
}

function fbm2D(x, z, seed, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * smoothNoise2D(x * freq, z * freq, seed + i * 97);
    norm += amp;
    amp *= 0.5;
    freq *= 2.05;
  }
  return sum / norm;
}

export function riverCenterX(z, seed = 2026) {
  const phase = (seed % 100) * 0.01;
  return 14.0 + Math.sin(z * 0.055 + phase) * 3.2;
}

export function sampleTerrainElevation(x, z, seed = 2026) {
  // Coastal bay south of Z = 30
  if (z > 30) {
    const drop = Math.min(1, (z - 30) / 14);
    return -0.25 - drop * 2.6;
  }
  // Carved river channel meandering north-to-south around X ≈ 14
  const rx = riverCenterX(z, seed);
  const distRiver = Math.abs(x - rx);
  if (distRiver < 4.6) {
    const t = Math.cos((distRiver / 4.6) * (Math.PI * 0.5));
    return -0.25 - t * 2.1;
  }
  // Observatory Terrace elevated plateau in North-Center (Z in [-28, -14], X in [-12, 8])
  let baseY = 0.0;
  if (z < -13 && z > -30 && x > -14 && x < 9) {
    const ramp = Math.min(1, Math.max(0, (-13 - z) / 5.0));
    baseY = ramp * 1.4;
  }
  // North Mountain Ridge (Z < -30)
  if (z < -30) {
    const mFactor = Math.min(1, (-30 - z) / 26);
    const n = fbm2D(x * 0.045, z * 0.045, seed, 4);
    const ridge = Math.pow(mFactor, 1.35) * (9.0 + n * 18.0);
    return 1.4 + ridge;
  }
  // Gentle outer hills far West/East
  const edge = Math.max(0, Math.abs(x) - 42) / 22;
  if (edge > 0) {
    return baseY + Math.pow(edge, 1.4) * (2.5 + fbm2D(x * 0.06, z * 0.06, seed, 3) * 8.5);
  }
  return baseY;
}

function makeTerrainMesh({ size = 128, segs = 64, seed = 2026 }) {
  const half = size / 2;
  const step = size / segs;
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const stride = segs + 1;

  for (let iz = 0; iz <= segs; iz++) {
    const z = -half + iz * step;
    for (let ix = 0; ix <= segs; ix++) {
      const x = -half + ix * step;
      const y = sampleTerrainElevation(x, z, seed);
      positions.push(x, y, z);
      uvs.push(ix / segs, iz / segs);
      // Central-difference normal
      const hL = sampleTerrainElevation(x - 0.5, z, seed);
      const hR = sampleTerrainElevation(x + 0.5, z, seed);
      const hD = sampleTerrainElevation(x, z - 0.5, seed);
      const hU = sampleTerrainElevation(x, z + 0.5, seed);
      const nx = hL - hR;
      const ny = 1.0;
      const nz = hD - hU;
      const len = Math.hypot(nx, ny, nz) || 1;
      normals.push(nx / len, ny / len, nz / len);
    }
  }
  for (let iz = 0; iz < segs; iz++) {
    for (let ix = 0; ix < segs; ix++) {
      const a = iz * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  return { positions, normals, uvs, indices };
}

function sha256Json(obj) {
  return crypto.createHash('sha256').update(JSON.stringify(obj)).digest('hex');
}

function verifyGraphConnectivity(nodes, edges) {
  if (!nodes.length) return { connectedComponents: 0, connected: false };
  const adj = new Map(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    if (adj.has(e.from) && adj.has(e.to)) {
      adj.get(e.from).push(e.to);
      adj.get(e.to).push(e.from);
    }
  }
  const visited = new Set();
  let components = 0;
  for (const n of nodes) {
    if (visited.has(n.id)) continue;
    components++;
    const q = [n.id];
    visited.add(n.id);
    while (q.length) {
      const cur = q.shift();
      for (const nxt of adj.get(cur) || []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          q.push(nxt);
        }
      }
    }
  }
  return { connectedComponents: components, connected: components === 1, nodeCount: nodes.length, edgeCount: edges.length };
}

// ---------- 1. Text-Driven Repeatable City Planner & OBB Parcel Subdivision ----------
export function buildCityPlanFromPrompt({
  prompt = 'Aegean Coastal PROVADIA District — Sovereign Waterfront Estates, Solnik Agora Public Square & Marketplace, Arched River Bridge, Observatory Terrace, and Autonomous Sky-Tram',
  seed = 2026,
  wa13HomeChoice = 'The Celestial Residence',
  stylePreset = 'aegean_ivory_gold',
  overrides = {},
}) {
  const lower = String(prompt).toLowerCase();
  const rng = mulberry32(seed);

  const detectedStyle = overrides.stylePreset
    || (/twilight|obsidian|cyan/.test(lower) ? 'twilight_obsidian_cyan'
      : /limestone|terrace/.test(lower) ? 'sovereign_limestone'
        : stylePreset);

  const activeHomeChoice = overrides.wa13HomeChoice
    || (/eternal sanctuary/.test(lower) ? 'The Eternal Sanctuary' : wa13HomeChoice);

  // Connected street & pedestrian network graph (tensor-field / arterial-boulevard inspired, house-authored)
  const roadNodes = [
    { id: 'rn_estates_west', x: -32, y: 0.05, z: 10, label: 'Estates West Gate' },
    { id: 'rn_estates_hub', x: -22, y: 0.05, z: 10, label: 'Sovereign Estates Station' },
    { id: 'rn_estates_north', x: -22, y: 0.05, z: -12, label: 'Estates North Crescent' },
    { id: 'rn_agora_south', x: -2, y: 0.05, z: 24, label: 'Waterfront Harbor Quay' },
    { id: 'rn_agora_blvd', x: -2, y: 0.05, z: 10, label: 'Solnik Agora Station' },
    { id: 'rn_agora_center', x: -2, y: 0.05, z: 0, label: 'Solnik Agora Square' },
    { id: 'rn_observatory_plaza', x: -2, y: 1.42, z: -17, label: 'Observatory Terrace Overlook' },
    { id: 'rn_bridge_west', x: 8, y: 0.10, z: 10, label: 'River Bridge West Approach' },
    { id: 'rn_bridge_east', x: 20, y: 0.10, z: 10, label: 'River Bridge East Approach' },
    { id: 'rn_market_hub', x: 28, y: 0.05, z: 10, label: 'Grand Market Station' },
    { id: 'rn_market_north', x: 28, y: 0.05, z: -10, label: 'Guild Exchange North' },
    { id: 'rn_market_quay', x: 28, y: 0.05, z: 24, label: 'East Waterfront Promenade' },
  ];

  const roadEdges = [
    { id: 're_blvd_w1', from: 'rn_estates_west', to: 'rn_estates_hub', type: 'arterial_boulevard', width: 5.2 },
    { id: 're_blvd_w2', from: 'rn_estates_hub', to: 'rn_agora_blvd', type: 'arterial_boulevard', width: 5.2 },
    { id: 're_blvd_c', from: 'rn_agora_blvd', to: 'rn_bridge_west', type: 'arterial_boulevard', width: 5.2 },
    { id: 're_bridge', from: 'rn_bridge_west', to: 'rn_bridge_east', type: 'arched_river_bridge', width: 5.2 },
    { id: 're_blvd_e', from: 'rn_bridge_east', to: 'rn_market_hub', type: 'arterial_boulevard', width: 5.2 },
    { id: 're_estates_n', from: 'rn_estates_hub', to: 'rn_estates_north', type: 'residential_lane', width: 3.6 },
    { id: 're_agora_quay', from: 'rn_agora_south', to: 'rn_agora_blvd', type: 'pedestrian_promenade', width: 4.4 },
    { id: 're_agora_sq', from: 'rn_agora_blvd', to: 'rn_agora_center', type: 'ceremonial_axis', width: 5.0 },
    { id: 're_agora_obs', from: 'rn_agora_center', to: 'rn_observatory_plaza', type: 'stepped_terrace_walk', width: 4.2 },
    { id: 're_market_n', from: 'rn_market_hub', to: 'rn_market_north', type: 'commercial_lane', width: 3.8 },
    { id: 're_market_s', from: 'rn_market_hub', to: 'rn_market_quay', type: 'waterfront_walk', width: 3.8 },
    { id: 're_quay_link', from: 'rn_agora_south', to: 'rn_market_quay', type: 'waterfront_footbridge', width: 3.0 },
  ];

  const connectivity = verifyGraphConnectivity(roadNodes, roadEdges);

  // 3 Distinct Districts with recursive parcel subdivision & independent SHA-256 hashes
  // (Allows editing a single district or parcel without regenerating untouched districts!)
  const d1Parcels = [
    {
      parcelId: 'D1-P01',
      districtId: 'D1_SOVEREIGN_ESTATES',
      zone: 'WA13_FREE_PERSONAL_HOME',
      x: -22, z: -2, w: 13.0, d: 11.0,
      buildingType: 'wa13_walkable_residence',
      residenceChoice: overrides.buildings?.['D1-P01']?.residenceChoice || activeHomeChoice,
      styleOverride: overrides.buildings?.['D1-P01']?.style || null,
      ownershipRule: 'WA26_OWNERSHIP_ONLY_NO_RENT_NO_SPECULATION',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
    {
      parcelId: 'D1-P02',
      districtId: 'D1_SOVEREIGN_ESTATES',
      zone: 'RESIDENTIAL_VILLA',
      x: -36, z: -2, w: 8.6, d: 8.2,
      floors: 2, height: 6.2 + Math.round(rng() * 14) / 10,
      buildingType: 'provadia_villa',
      ownershipRule: 'WA26_OWNERSHIP_ONLY',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
    {
      parcelId: 'D1-P03',
      districtId: 'D1_SOVEREIGN_ESTATES',
      zone: 'RESIDENTIAL_VILLA',
      x: -34, z: -15, w: 9.0, d: 8.0,
      floors: 2, height: 6.8 + Math.round(rng() * 12) / 10,
      buildingType: 'provadia_villa',
      ownershipRule: 'WA26_OWNERSHIP_ONLY',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
    {
      parcelId: 'D1-P04',
      districtId: 'D1_SOVEREIGN_ESTATES',
      zone: 'WATERFRONT_RESIDENCE',
      x: -22, z: 21, w: 9.6, d: 7.4,
      floors: 2, height: 6.0 + Math.round(rng() * 10) / 10,
      buildingType: 'provadia_villa',
      ownershipRule: 'WA26_OWNERSHIP_ONLY',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
  ];

  const d2Parcels = [
    {
      parcelId: 'D2-P01',
      districtId: 'D2_SOLNIK_AGORA_MARKET',
      zone: 'PUBLIC_SQUARE_MONUMENT',
      x: -2, z: 0, w: 14.0, d: 14.0,
      buildingType: 'solnik_agora_monument',
      ownershipRule: 'COMMONS_PUBLIC_SQUARE',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
    {
      parcelId: 'D2-P02',
      districtId: 'D2_SOLNIK_AGORA_MARKET',
      zone: 'CIVIC_MARKETPLACE',
      x: 28, z: -2, w: 11.4, d: 9.6,
      buildingType: 'grand_marketplace_hall',
      ownershipRule: 'COMMONS_EXCHANGE_ZERO_LIVE_TX',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
    {
      parcelId: 'D2-P03',
      districtId: 'D2_SOLNIK_AGORA_MARKET',
      zone: 'COMMERCIAL_GUILD_HALL',
      x: 40, z: -12, w: 8.8, d: 8.4,
      floors: 3, height: 8.8 + Math.round(rng() * 14) / 10,
      buildingType: 'commercial_pavilion',
      ownershipRule: 'WA26_OWNERSHIP_ONLY',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
    {
      parcelId: 'D2-P04',
      districtId: 'D2_SOLNIK_AGORA_MARKET',
      zone: 'COMMERCIAL_GUILD_HALL',
      x: 38, z: 21, w: 9.2, d: 7.4,
      floors: 2, height: 6.4 + Math.round(rng() * 12) / 10,
      buildingType: 'commercial_pavilion',
      ownershipRule: 'WA26_OWNERSHIP_ONLY',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
    {
      parcelId: 'D2-P05',
      districtId: 'D2_SOLNIK_AGORA_MARKET',
      zone: 'BOTANICAL_GARDEN',
      x: -2, z: 19, w: 10.0, d: 7.5,
      buildingType: 'waterfront_botanical_garden',
      ownershipRule: 'COMMONS_PUBLIC_GARDEN',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
  ];

  const d3Parcels = [
    {
      parcelId: 'D3-P01',
      districtId: 'D3_OBSERVATORY_TERRACE',
      zone: 'CIVIC_OBSERVATORY',
      x: -2, z: -22, w: 10.4, d: 9.6,
      buildingType: 'observatory_civic_hall',
      ownershipRule: 'COMMONS_WORLD10_OBSERVATORY',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
    {
      parcelId: 'D3-P02',
      districtId: 'D3_OBSERVATORY_TERRACE',
      zone: 'ARCHIVE_PAVILION',
      x: -14, z: -22, w: 7.4, d: 7.2,
      floors: 2, height: 6.6,
      buildingType: 'provadia_villa',
      ownershipRule: 'COMMONS_WORLD01_ARCHIVE',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
    {
      parcelId: 'D3-P03',
      districtId: 'D3_OBSERVATORY_TERRACE',
      zone: 'SCHOLARS_PAVILION',
      x: 10, z: -22, w: 7.4, d: 7.2,
      floors: 2, height: 6.6,
      buildingType: 'commercial_pavilion',
      ownershipRule: 'COMMONS_SCHOLARS',
      fourLivesCompatible: ['R1_EARTH', 'R2_DIGITAL_CITY', 'R3_SPATIAL_VR', 'R4_AUTONOMOUS_AI'],
    },
  ];

  const districts = [
    {
      id: 'D1_SOVEREIGN_ESTATES',
      name: 'Sovereign Waterfront Estates',
      center: [-26, 0, -2],
      streamRadiusMeters: 62,
      parcels: d1Parcels,
      districtConfigHash: sha256Json(d1Parcels),
    },
    {
      id: 'D2_SOLNIK_AGORA_MARKET',
      name: 'Solnik Agora & Grand Exchange',
      center: [12, 0, 4],
      streamRadiusMeters: 68,
      parcels: d2Parcels,
      districtConfigHash: sha256Json(d2Parcels),
    },
    {
      id: 'D3_OBSERVATORY_TERRACE',
      name: 'Observatory Mountain Terrace',
      center: [-2, 1.4, -22],
      streamRadiusMeters: 64,
      parcels: d3Parcels,
      districtConfigHash: sha256Json(d3Parcels),
    },
  ];

  return {
    schemaVersion: '1.0.0',
    generator: 'PROVADIA EVOLUTION Procedural Digital Civilization Generator v1.0.0',
    prompt,
    seed,
    stylePreset: detectedStyle,
    wa13HomeChoice: activeHomeChoice,
    wa13FreeHomeAlternatives: ['The Celestial Residence', 'The Eternal Sanctuary'],
    terrain: {
      sizeMeters: 128,
      gridSegments: 64,
      features: ['north_mountain_range', 'carved_winding_river', 'south_coastal_bay', 'observatory_terrace_plateau'],
      waterElevationMeters: -0.35,
    },
    roadGraph: {
      nodes: roadNodes,
      edges: roadEdges,
      connectivity,
    },
    transport: {
      systemName: 'PROVADIA Autonomous Sky-Tram (Grand Boulevard Loop)',
      stations: [
        { id: 'st_estates', name: 'Estates Station', x: -22, z: 10 },
        { id: 'st_agora', name: 'Solnik Agora Station', x: -2, z: 10 },
        { id: 'st_market', name: 'Grand Market Station', x: 28, z: 10 },
      ],
      trackZ: 10.0,
      minX: -28.0,
      maxX: 34.0,
      bridgeCenterX: 14.0,
    },
    portals: [
      { id: 'portal_agora', label: 'Solnik Agora Portal', x: -2, y: 0.1, z: -5.2, targetX: -2, targetY: 1.5, targetZ: -15.5, targetLabel: 'Observatory Terrace' },
      { id: 'portal_observatory', label: 'Observatory Sovereign Portal', x: -2, y: 1.45, z: -18.0, targetX: -22, targetY: 0.35, targetZ: 0.8, targetLabel: 'WA13 Personal Residence Interior' },
      { id: 'portal_residence', label: 'Residence Portal (World 29 Shield Link)', x: -18.6, y: 0.32, z: -4.4, targetX: -2, targetY: 0.1, targetZ: 4.5, targetLabel: 'Solnik Agora Square' },
    ],
    districts,
    governanceCompliance: {
      sovereignEstatesWorld: 'WA26',
      ownershipOnlyRule: true,
      zeroSpeculativeRentOrTax: true,
      personalHomeWorld: 'WA13',
      twoFreePersonalHomes: ['The Celestial Residence', 'The Eternal Sanctuary'],
      oneDesignFourLives: 'R1_R2_R3_R4_COMPATIBLE',
      sovereignShieldGovernor: SHIELD_GOVERNOR_WORLD,
      canonicalSolnikIdentity: 'MCR-0150',
      zeroLiveTransactions: true,
      zeroPublicDeployment: true,
    },
  };
}

// ---------- 2. Run Live Sovereign Shield Governance Check ----------
function runCivilizationShieldCheck(absOut) {
  const tempDb = path.join(absOut, '_civ_shield_check.sqlite');
  if (fs.existsSync(tempDb)) fs.unlinkSync(tempDb);
  const kernel = new SovereignShieldKernel(tempDb);
  const memberCustomize = kernel.authorizeAction({
    actorId: 'member_estate_owner',
    role: 'member',
    action: 'residence.customize_own',
    sourceWorld: 'WA13_PERSONAL_HOME',
    targetWorld: 'WA13_PERSONAL_HOME',
  });
  const solnikPayDenied = kernel.authorizeAction({
    actorId: 'solnik_mcr0150',
    role: 'solnik_mcr0150',
    action: 'payment.execute',
    sourceWorld: 'W20_AI_AGENT',
    targetWorld: 'W29_THE_SOVEREIGN_SHIELD',
  });
  const mainnetBlocked = kernel.evaluateWalletRequest({
    cluster: 'solana:mainnet-beta',
    payload: { instructions: [{ op: 'parcel_mint' }] },
    hasSignedConsent: false,
  });
  kernel.close();
  // Remove ephemeral check sqlite + wal/shm so output stays spotless
  for (const suffix of ['', '-wal', '-shm']) {
    const p = `${tempDb}${suffix}`;
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  return {
    governedBy: SHIELD_GOVERNOR_WORLD,
    memberCustomizeAllowed: memberCustomize.allowed === true,
    solnikPaymentBlocked: solnikPayDenied.allowed === false && solnikPayDenied.code === 'SOLNIK_RESTRICTED_SCOPE_DENIED',
    mainnetBlocked: mainnetBlocked.allowExecution === false && mainnetBlocked.code === 'MAINNET_DISABLED_STAGING_ONLY',
    allGovernanceChecksPassed:
      memberCustomize.allowed === true &&
      solnikPayDenied.code === 'SOLNIK_RESTRICTED_SCOPE_DENIED' &&
      mainnetBlocked.code === 'MAINNET_DISABLED_STAGING_ONLY',
  };
}

// ---------- 3. Manufacture Complete Walkable PROVADIA Civilization District ----------
export async function manufactureProceduralCivilization({
  prompt = 'Aegean Coastal PROVADIA District — Sovereign Waterfront Estates, Solnik Agora Public Square & Marketplace, Arched River Bridge, Observatory Terrace, and Autonomous Sky-Tram',
  seed = 2026,
  wa13HomeChoice = 'The Celestial Residence',
  stylePreset = 'aegean_ivory_gold',
  overridesPath = null,
  outDir = 'out/provadia_civilization_district',
}) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const t0 = Date.now();

  const overrides = overridesPath && fs.existsSync(path.resolve(overridesPath))
    ? JSON.parse(fs.readFileSync(path.resolve(overridesPath), 'utf8'))
    : {};

  const cityPlan = buildCityPlanFromPrompt({ prompt, seed, wa13HomeChoice, stylePreset, overrides });
  const shieldVerification = runCivilizationShieldCheck(absOut);

  // Original PROVADIA Architectural PBR Material Library (extends Living Architecture Factory palette)
  const materials = [
    { name: 'Aegean_Ivory_Marble', baseColorFactor: [0.91, 0.88, 0.81, 1.0], metallicFactor: 0.08, roughnessFactor: 0.36 },      // 0
    { name: 'Sovereign_Brushed_Gold', baseColorFactor: [0.89, 0.70, 0.30, 1.0], metallicFactor: 0.92, roughnessFactor: 0.24 },   // 1
    { name: 'Patinated_Bronze', baseColorFactor: [0.33, 0.23, 0.14, 1.0], metallicFactor: 0.85, roughnessFactor: 0.38 },         // 2
    { name: 'Obsidian_Basalt_Boulevard', baseColorFactor: [0.17, 0.19, 0.23, 1.0], metallicFactor: 0.20, roughnessFactor: 0.68 },// 3
    { name: 'Mediterranean_Hillside_Terrain', baseColorFactor: [0.24, 0.42, 0.24, 1.0], metallicFactor: 0.02, roughnessFactor: 0.88 }, // 4
    { name: 'Warm_Cedar_Timber', baseColorFactor: [0.46, 0.29, 0.16, 1.0], metallicFactor: 0.08, roughnessFactor: 0.54 },        // 5
    { name: 'Electric_Cyan_Conduit', baseColorFactor: [0.16, 0.92, 1.0, 1.0], metallicFactor: 0.18, roughnessFactor: 0.15, emissiveFactor: [0.16, 0.88, 1.0] }, // 6
    { name: 'Terracotta_Limestone_Trim', baseColorFactor: [0.76, 0.56, 0.40, 1.0], metallicFactor: 0.06, roughnessFactor: 0.52 },// 7
    { name: 'Warm_Interior_Window_Glow', baseColorFactor: [0.96, 0.84, 0.56, 1.0], metallicFactor: 0.12, roughnessFactor: 0.22, emissiveFactor: [0.22, 0.16, 0.06] }, // 8
  ];

  // Collect individually editable district & building GLB components!
  const glbNodes = [{ name: 'PROVADIA_Civilization_Root', children: [] }];
  const glbMeshes = [];
  const componentIndex = [];

  function addNode({ id, label, districtId, parcelId = null, category, materialIndex, geom, restPos = [0, 0, 0], variant = 'shared' }) {
    const meshIdx = glbMeshes.length;
    glbMeshes.push({ name: `${id}_mesh`, primitives: [{ ...geom, materialIndex }] });
    const nodeIdx = glbNodes.length;
    glbNodes.push({
      name: id,
      mesh: meshIdx,
      translation: restPos,
      rotation: [0, 0, 0, 1],
      extras: { id, label, districtId, parcelId, category, variant },
    });
    glbNodes[0].children.push(nodeIdx);
    componentIndex.push({ id, label, districtId, parcelId, category, variant, materialIndex });
  }

  // ---- A. Procedural Terrain (Mountains + Carved River + Coastal Bay) ----
  addNode({
    id: 'civ_procedural_terrain',
    label: 'Seeded 2D fBM Terrain (Mountains, Carved River, Coastal Bay)',
    districtId: 'WORLD_TERRAIN',
    category: 'terrain',
    materialIndex: 4,
    geom: makeTerrainMesh({ size: 128, segs: 64, seed }),
  });

  // Stone Harbor Seawall Quay along Z = 28.5
  addNode({
    id: 'civ_harbor_seawall_quay',
    label: 'Coastal Waterfront Harbor Quay & Seawall',
    districtId: 'WORLD_INFRASTRUCTURE',
    category: 'infrastructure',
    materialIndex: 0,
    geom: mergeGeoms([
      makeBox({ cx: -14, cy: 0.02, cz: 27.8, sx: 48, sy: 0.65, sz: 4.8 }),
      makeBox({ cx: 32, cy: 0.02, cz: 27.8, sx: 26, sy: 0.65, sz: 4.8 }),
      // Waterfront pedestrian footbridge spanning river mouth at Z = 24
      makeBox({ cx: 14, cy: 0.55, cz: 24.0, sx: 14.0, sy: 0.30, sz: 3.0 }),
      makeBox({ cx: 14, cy: 1.05, cz: 22.6, sx: 14.0, sy: 0.16, sz: 0.16 }),
      makeBox({ cx: 14, cy: 1.05, cz: 25.4, sx: 14.0, sy: 0.16, sz: 0.16 }),
    ]),
  });

  // ---- B. Connected Street Network & Arched River Bridge ----
  addNode({
    id: 'civ_road_network_pavement',
    label: 'Connected Arterial Boulevard & District Street Network',
    districtId: 'WORLD_INFRASTRUCTURE',
    category: 'roads',
    materialIndex: 3,
    geom: mergeGeoms([
      // Grand Boulevard West (X in [-36, +8], Z = 10)
      makeBox({ cx: -14, cy: 0.04, cz: 10, sx: 46, sy: 0.14, sz: 5.2 }),
      // Grand Boulevard East (X in [+20, +42], Z = 10)
      makeBox({ cx: 31, cy: 0.04, cz: 10, sx: 24, sy: 0.14, sz: 5.2 }),
      // Estates Residential Lane (X = -22, Z in [-15, 26])
      makeBox({ cx: -22, cy: 0.03, cz: 5.5, sx: 3.6, sy: 0.12, sz: 41 }),
      // Agora Ceremonial Promenade (X = -2, Z in [-16, 26])
      makeBox({ cx: -2, cy: 0.04, cz: 5.0, sx: 4.8, sy: 0.14, sz: 42 }),
      // Exchange Commercial Lane (X = 28, Z in [-12, 26])
      makeBox({ cx: 28, cy: 0.03, cz: 7.0, sx: 3.8, sy: 0.12, sz: 38 }),
    ]),
  });

  // Arched Stone & Gold River Bridge at X = 14, Z = 10
  addNode({
    id: 'civ_arched_river_bridge',
    label: 'Sovereign Arched River & Sky-Tram Bridge',
    districtId: 'WORLD_INFRASTRUCTURE',
    category: 'bridge',
    materialIndex: 0,
    geom: mergeGeoms([
      makeBox({ cx: 14, cy: 0.35, cz: 10, sx: 14.4, sy: 0.45, sz: 5.6 }),
      makeBox({ cx: 8.2, cy: -0.6, cz: 10, sx: 1.6, sy: 2.2, sz: 5.4 }),
      makeBox({ cx: 19.8, cy: -0.6, cz: 10, sx: 1.6, sy: 2.2, sz: 5.4 }),
      makeBox({ cx: 14, cy: 1.05, cz: 7.35, sx: 14.0, sy: 0.28, sz: 0.24 }),
      makeBox({ cx: 14, cy: 1.05, cz: 12.65, sx: 14.0, sy: 0.28, sz: 0.24 }),
    ]),
  });
  addNode({
    id: 'civ_bridge_gold_arch',
    label: 'River Bridge Brushed Gold Arch Ribs',
    districtId: 'WORLD_INFRASTRUCTURE',
    category: 'bridge',
    materialIndex: 1,
    geom: mergeGeoms([
      makeColumn({ cx: 8.5, y0: 0.55, cz: 7.35, height: 2.8, rBot: 0.22, rTop: 0.16, segs: 12 }),
      makeColumn({ cx: 19.5, y0: 0.55, cz: 7.35, height: 2.8, rBot: 0.22, rTop: 0.16, segs: 12 }),
      makeColumn({ cx: 8.5, y0: 0.55, cz: 12.65, height: 2.8, rBot: 0.22, rTop: 0.16, segs: 12 }),
      makeColumn({ cx: 19.5, y0: 0.55, cz: 12.65, height: 2.8, rBot: 0.22, rTop: 0.16, segs: 12 }),
      makeBox({ cx: 14, cy: 3.35, cz: 7.35, sx: 11.4, sy: 0.24, sz: 0.22 }),
      makeBox({ cx: 14, cy: 3.35, cz: 12.65, sx: 11.4, sy: 0.24, sz: 0.22 }),
    ]),
  });

  // ---- C. DISTRICT 1: SOVEREIGN WATERFRONT ESTATES (Parcel D1-P01 = Walkable WA13 Personal Home!) ----
  // Reuse the Living Architecture Factory geometry language at (-22, 0, -2) with real 2.6m walk-in doorway!
  const rx = -22, rz = -2;
  addNode({
    id: 'd1_p01_residence_shell',
    label: 'WA13 Personal Residence — Walkable Marble Hall & Interior Floor',
    districtId: 'D1_SOVEREIGN_ESTATES',
    parcelId: 'D1-P01',
    category: 'wa13_residence',
    materialIndex: 0,
    geom: mergeGeoms([
      // Floor plinth & entry steps
      makeBox({ cx: rx, cy: 0.15, cz: rz, sx: 12.6, sy: 0.30, sz: 10.6 }),
      makeBox({ cx: rx, cy: 0.08, cz: rz + 6.4, sx: 3.4, sy: 0.16, sz: 2.6 }),
      // North, West, East exterior walls (5.4m high)
      makeBox({ cx: rx, cy: 2.95, cz: rz - 4.9, sx: 11.4, sy: 5.4, sz: 0.42 }),
      makeBox({ cx: rx - 5.5, cy: 2.95, cz: rz, sx: 0.42, sy: 5.4, sz: 10.2 }),
      makeBox({ cx: rx + 5.5, cy: 2.95, cz: rz, sx: 0.42, sy: 5.4, sz: 10.2 }),
      // South Entrance Wall with REAL 2.6m doorway gap (X in [rx-1.3, rx+1.3])
      makeBox({ cx: rx - 3.45, cy: 2.95, cz: rz + 4.9, sx: 4.5, sy: 5.4, sz: 0.42 }),
      makeBox({ cx: rx + 3.45, cy: 2.95, cz: rz + 4.9, sx: 4.5, sy: 5.4, sz: 0.42 }),
      makeBox({ cx: rx, cy: 4.45, cz: rz + 4.9, sx: 3.0, sy: 2.4, sz: 0.46 }),
      // Flat roof fascia slab
      makeBox({ cx: rx, cy: 5.75, cz: rz, sx: 12.2, sy: 0.32, sz: 10.8 }),
    ]),
  });

  // WA13 Variant 1 Crown: "The Celestial Residence" (Grand Gold Colonnade + Golden Dome)
  addNode({
    id: 'd1_p01_variant_celestial',
    label: 'WA13 Free Home Choice #1: The Celestial Residence (Golden Dome & Portico)',
    districtId: 'D1_SOVEREIGN_ESTATES',
    parcelId: 'D1-P01',
    category: 'wa13_variant',
    variant: 'The Celestial Residence',
    materialIndex: 1,
    geom: mergeGeoms([
      makeColumn({ cx: rx - 4.8, y0: 0.30, cz: rz + 5.8, height: 5.3 }),
      makeColumn({ cx: rx - 2.2, y0: 0.30, cz: rz + 5.8, height: 5.3 }),
      makeColumn({ cx: rx + 2.2, y0: 0.30, cz: rz + 5.8, height: 5.3 }),
      makeColumn({ cx: rx + 4.8, y0: 0.30, cz: rz + 5.8, height: 5.3 }),
      makeBox({ cx: rx, cy: 5.75, cz: rz + 5.8, sx: 10.8, sy: 0.34, sz: 0.68 }),
      makeDome({ cx: rx, y0: 5.85, cz: rz, radius: 3.6, height: 2.6, segs: 24, rings: 10 }),
    ]),
  });

  // WA13 Variant 2 Crown: "The Eternal Sanctuary" (Stepped Terracotta & Cyan Starlight Pavilion)
  addNode({
    id: 'd1_p01_variant_sanctuary',
    label: 'WA13 Free Home Choice #2: The Eternal Sanctuary (Stepped Crown Pavilion)',
    districtId: 'D1_SOVEREIGN_ESTATES',
    parcelId: 'D1-P01',
    category: 'wa13_variant',
    variant: 'The Eternal Sanctuary',
    materialIndex: 7,
    geom: mergeGeoms([
      makeBox({ cx: rx, cy: 6.35, cz: rz, sx: 9.2, sy: 0.9, sz: 8.0 }),
      makeBox({ cx: rx, cy: 7.20, cz: rz, sx: 6.2, sy: 0.85, sz: 5.4 }),
      makeColumn({ cx: rx - 3.6, y0: 0.30, cz: rz + 5.8, height: 5.3, rBot: 0.28, rTop: 0.26, segs: 12 }),
      makeColumn({ cx: rx + 3.6, y0: 0.30, cz: rz + 5.8, height: 5.3, rBot: 0.28, rTop: 0.26, segs: 12 }),
      makeBox({ cx: rx, cy: 5.80, cz: rz + 5.8, sx: 8.6, sy: 0.42, sz: 0.78 }),
    ]),
  });

  // WA13 Residence Interior Furnishings (Walkable Table, Bookshelves, Relic Pedestal)
  addNode({
    id: 'd1_p01_interior_furnishings',
    label: 'WA13 Residence Interior Furnishings & Relic Pedestal',
    districtId: 'D1_SOVEREIGN_ESTATES',
    parcelId: 'D1-P01',
    category: 'interior',
    materialIndex: 5,
    geom: mergeGeoms([
      makeBox({ cx: rx - 3.6, cy: 0.72, cz: rz - 2.4, sx: 2.2, sy: 0.84, sz: 1.2 }), // study table
      makeBox({ cx: rx - 4.8, cy: 1.65, cz: rz - 0.5, sx: 0.5, sy: 2.7, sz: 2.8 }), // cedar bookcase
      makeBox({ cx: rx + 3.6, cy: 0.65, cz: rz - 2.0, sx: 1.5, sy: 0.7, sz: 1.5 }), // lounge ottoman
      makeColumn({ cx: rx, y0: 0.30, cz: rz - 1.5, height: 1.05, rBot: 0.45, rTop: 0.36, segs: 16 }), // central relic pedestal
    ]),
  });

  // Hinged Bronze Double Doors for WA13 Personal Residence (at Z = rz + 4.9 = 2.9)
  addNode({
    id: 'd1_p01_door_left',
    label: 'WA13 Residence Left Bronze Door',
    districtId: 'D1_SOVEREIGN_ESTATES',
    parcelId: 'D1-P01',
    category: 'interactive_door',
    materialIndex: 2,
    restPos: [rx - 1.28, 1.82, rz + 4.9],
    geom: makeBox({ cx: 0.64, cy: 0, cz: 0, sx: 1.26, sy: 3.02, sz: 0.14 }),
  });
  addNode({
    id: 'd1_p01_door_right',
    label: 'WA13 Residence Right Bronze Door',
    districtId: 'D1_SOVEREIGN_ESTATES',
    parcelId: 'D1-P01',
    category: 'interactive_door',
    materialIndex: 2,
    restPos: [rx + 1.28, 1.82, rz + 4.9],
    geom: makeBox({ cx: -0.64, cy: 0, cz: 0, sx: 1.26, sy: 3.02, sz: 0.14 }),
  });

  // Procedural Neighboring PROVADIA Villas & Commercial Guild Buildings across subdivided parcels
  function buildProceduralBuilding(parcel) {
    const { parcelId, districtId, x, z, w, d, height = 6.5, buildingType } = parcel;
    const baseY = Math.max(0, sampleTerrainElevation(x, z, seed));
    const isCommercial = buildingType === 'commercial_pavilion';
    const bodyGeoms = [
      makeBox({ cx: x, cy: baseY + height / 2, cz: z, sx: w, sy: height, sz: d }),
      makeBox({ cx: x, cy: baseY + height + 0.22, cz: z, sx: w + 0.55, sy: 0.44, sz: d + 0.55 }),
    ];
    addNode({
      id: `bldg_${parcelId.toLowerCase()}_body`,
      label: `${parcelId} ${isCommercial ? 'PROVADIA Guild Exchange' : 'PROVADIA Sovereign Villa'}`,
      districtId,
      parcelId,
      category: isCommercial ? 'commercial' : 'residential',
      materialIndex: isCommercial ? 7 : 0,
      geom: mergeGeoms(bodyGeoms),
    });
    // Crown dome or golden cornice + glowing window strips
    const roofGeom = isCommercial
      ? makeBox({ cx: x, cy: baseY + height + 0.85, cz: z, sx: w * 0.65, sy: 0.9, sz: d * 0.65 })
      : makeDome({ cx: x, y0: baseY + height + 0.35, cz: z, radius: Math.min(w, d) * 0.32, height: 1.65, segs: 16, rings: 7 });
    addNode({
      id: `bldg_${parcelId.toLowerCase()}_crown`,
      label: `${parcelId} Architectural Crown`,
      districtId,
      parcelId,
      category: 'roof_crown',
      materialIndex: 1,
      geom: roofGeom,
    });
    // Warm illuminated facade windows (glow brightly during night cycle!)
    const wins = [];
    for (const wy of [baseY + 2.0, baseY + height - 1.8]) {
      wins.push(makeBox({ cx: x - w * 0.24, cy: wy, cz: z + d / 2 + 0.04, sx: 1.25, sy: 1.35, sz: 0.08 }));
      wins.push(makeBox({ cx: x + w * 0.24, cy: wy, cz: z + d / 2 + 0.04, sx: 1.25, sy: 1.35, sz: 0.08 }));
      wins.push(makeBox({ cx: x - w * 0.24, cy: wy, cz: z - d / 2 - 0.04, sx: 1.25, sy: 1.35, sz: 0.08 }));
      wins.push(makeBox({ cx: x + w * 0.24, cy: wy, cz: z - d / 2 - 0.04, sx: 1.25, sy: 1.35, sz: 0.08 }));
    }
    addNode({
      id: `bldg_${parcelId.toLowerCase()}_windows`,
      label: `${parcelId} Illuminated Facade Windows`,
      districtId,
      parcelId,
      category: 'windows',
      materialIndex: 8,
      geom: mergeGeoms(wins),
    });
  }

  for (const dist of cityPlan.districts) {
    for (const p of dist.parcels) {
      if (p.buildingType === 'provadia_villa' || p.buildingType === 'commercial_pavilion') {
        buildProceduralBuilding(p);
      }
    }
  }

  // ---- D. DISTRICT 2: SOLNIK AGORA SQUARE, CELESTIAL MONUMENT & WALKABLE GRAND MARKETPLACE HALL ----
  // Circular marble square & fountain basin at (-2, 0, 0)
  addNode({
    id: 'd2_agora_square_plaza',
    label: 'Solnik Agora Public Square & Ceremonial Steps',
    districtId: 'D2_SOLNIK_AGORA_MARKET',
    parcelId: 'D2-P01',
    category: 'public_square',
    materialIndex: 0,
    geom: mergeGeoms([
      makeBox({ cx: -2, cy: 0.12, cz: 0, sx: 14.5, sy: 0.24, sz: 14.5 }),
      makeBox({ cx: -2, cy: 0.34, cz: 0, sx: 7.2, sy: 0.24, sz: 7.2 }),
    ]),
  });
  addNode({
    id: 'd2_provadia_celestial_monument',
    label: 'PROVADIA Celestial Spire Monument & Golden Crest',
    districtId: 'D2_SOLNIK_AGORA_MARKET',
    parcelId: 'D2-P01',
    category: 'monument',
    materialIndex: 1,
    geom: mergeGeoms([
      makeColumn({ cx: -2, y0: 0.45, cz: 0, height: 6.4, rBot: 0.72, rTop: 0.34, segs: 16 }),
      makeBox({ cx: -2, cy: 7.35, cz: 0, sx: 1.6, sy: 0.26, sz: 1.6 }),
    ]),
  });
  addNode({
    id: 'd2_monument_cyan_beacon',
    label: 'World 29 Sovereign Shield & Solnik Conduit Spire',
    districtId: 'D2_SOLNIK_AGORA_MARKET',
    parcelId: 'D2-P01',
    category: 'sovereign_shield_beacon',
    materialIndex: 6,
    geom: mergeGeoms([
      makeBox({ cx: -2, cy: 8.35, cz: 0, sx: 0.9, sy: 1.35, sz: 0.9 }),
      // Solnik (MCR-0150) holographic guide pedestal at edge of Agora
      makeColumn({ cx: 2.2, y0: 0.24, cz: 3.4, height: 1.85, rBot: 0.42, rTop: 0.30, segs: 14 }),
    ]),
  });

  // Walkable Grand Marketplace Hall at (28, 0, -2) across the river bridge!
  const mx = 28, mz = -2;
  addNode({
    id: 'd2_grand_marketplace_hall',
    label: 'Grand Marketplace Hall (Walkable Civic Exchange Interior)',
    districtId: 'D2_SOLNIK_AGORA_MARKET',
    parcelId: 'D2-P02',
    category: 'marketplace',
    materialIndex: 0,
    geom: mergeGeoms([
      makeBox({ cx: mx, cy: 0.14, cz: mz, sx: 11.4, sy: 0.28, sz: 9.6 }),
      makeColumn({ cx: mx - 4.8, y0: 0.28, cz: mz - 3.8, height: 4.8 }),
      makeColumn({ cx: mx, y0: 0.28, cz: mz - 3.8, height: 4.8 }),
      makeColumn({ cx: mx + 4.8, y0: 0.28, cz: mz - 3.8, height: 4.8 }),
      makeColumn({ cx: mx - 4.8, y0: 0.28, cz: mz + 3.8, height: 4.8 }),
      makeColumn({ cx: mx + 4.8, y0: 0.28, cz: mz + 3.8, height: 4.8 }),
      makeBox({ cx: mx, cy: 5.25, cz: mz, sx: 11.8, sy: 0.40, sz: 10.0 }),
    ]),
  });
  addNode({
    id: 'd2_marketplace_roof_and_stalls',
    label: 'Grand Marketplace Gold Dome & Timber Merchant Stalls',
    districtId: 'D2_SOLNIK_AGORA_MARKET',
    parcelId: 'D2-P02',
    category: 'marketplace_interior',
    materialIndex: 5,
    geom: mergeGeoms([
      makeBox({ cx: mx - 3.0, cy: 0.85, cz: mz - 1.2, sx: 2.2, sy: 1.1, sz: 1.1 }),
      makeBox({ cx: mx + 3.0, cy: 0.85, cz: mz - 1.2, sx: 2.2, sy: 1.1, sz: 1.1 }),
      makeBox({ cx: mx - 3.0, cy: 0.85, cz: mz + 1.5, sx: 2.2, sy: 1.1, sz: 1.1 }),
      makeBox({ cx: mx + 3.0, cy: 0.85, cz: mz + 1.5, sx: 2.2, sy: 1.1, sz: 1.1 }),
    ]),
  });
  addNode({
    id: 'd2_marketplace_dome',
    label: 'Grand Marketplace Vaulted Gold Cupola',
    districtId: 'D2_SOLNIK_AGORA_MARKET',
    parcelId: 'D2-P02',
    category: 'roof_crown',
    materialIndex: 1,
    geom: makeDome({ cx: mx, y0: 5.42, cz: mz, radius: 4.2, height: 2.5, segs: 20, rings: 8 }),
  });

  // ---- E. DISTRICT 3: OBSERVATORY MOUNTAIN TERRACE (Civic Hall + Sovereign Portal) ----
  const ox = -2, oy = 1.4, oz = -22;
  addNode({
    id: 'd3_observatory_civic_hall',
    label: '10 Observatory Intelligence — Civic Rotunda & Colonnade',
    districtId: 'D3_OBSERVATORY_TERRACE',
    parcelId: 'D3-P01',
    category: 'civic_observatory',
    materialIndex: 0,
    geom: mergeGeoms([
      makeBox({ cx: ox, cy: oy + 0.20, cz: oz, sx: 11.0, sy: 0.40, sz: 10.2 }),
      makeBox({ cx: ox, cy: oy + 3.0, cz: oz - 4.4, sx: 10.0, sy: 5.2, sz: 0.45 }),
      makeColumn({ cx: ox - 4.4, y0: oy + 0.4, cz: oz + 4.2, height: 5.2 }),
      makeColumn({ cx: ox - 1.8, y0: oy + 0.4, cz: oz + 4.2, height: 5.2 }),
      makeColumn({ cx: ox + 1.8, y0: oy + 0.4, cz: oz + 4.2, height: 5.2 }),
      makeColumn({ cx: ox + 4.4, y0: oy + 0.4, cz: oz + 4.2, height: 5.2 }),
      makeBox({ cx: ox, cy: oy + 5.75, cz: oz, sx: 10.8, sy: 0.42, sz: 9.8 }),
    ]),
  });
  addNode({
    id: 'd3_observatory_dome',
    label: 'Observatory Celestial Astrolabe Dome',
    districtId: 'D3_OBSERVATORY_TERRACE',
    parcelId: 'D3-P01',
    category: 'roof_crown',
    materialIndex: 1,
    geom: makeDome({ cx: ox, y0: oy + 5.95, cz: oz, radius: 4.1, height: 3.1, segs: 24, rings: 10 }),
  });

  // ---- F. Sovereign Portal Arches (3 Connected Teleport Portals across the Civilization!) ----
  for (const pt of cityPlan.portals) {
    addNode({
      id: `arch_${pt.id}`,
      label: pt.label,
      districtId: 'WORLD_PORTALS',
      category: 'sovereign_portal',
      materialIndex: 6,
      geom: mergeGeoms([
        makeColumn({ cx: pt.x - 1.0, y0: pt.y, cz: pt.z, height: 3.0, rBot: 0.16, rTop: 0.14, segs: 12 }),
        makeColumn({ cx: pt.x + 1.0, y0: pt.y, cz: pt.z, height: 3.0, rBot: 0.16, rTop: 0.14, segs: 12 }),
        makeBox({ cx: pt.x, cy: pt.y + 3.05, cz: pt.z, sx: 2.35, sy: 0.24, sz: 0.28 }),
      ]),
    });
  }

  // ---- Write Editable glTF 2.0 Master District (`district_lod0.glb`) + MIT `@gltf-transform` `district_lod1.glb` ----
  const lod0Path = path.join(absOut, 'district_lod0.glb');
  const glbInfo = writeRiggedGlb({
    outPath: lod0Path,
    materials,
    nodes: glbNodes,
    meshes: glbMeshes,
    rootNodes: [0],
    sceneName: 'PROVADIA Procedural Digital Civilization District',
  });

  const lod1Path = path.join(absOut, 'district_lod1.glb');
  const io = new NodeIO();
  const doc = await io.read(lod0Path);
  await doc.transform(dedup(), weld({ tolerance: 0.012 }), prune());
  await io.write(lod1Path, doc);

  const lod0Bytes = fs.statSync(lod0Path).size;
  const lod1Bytes = fs.statSync(lod1Path).size;
  const lodSavingsPct = Number((((lod0Bytes - lod1Bytes) / Math.max(1, lod0Bytes)) * 100).toFixed(2));

  // Bundle offline Three.js
  const vendorOut = path.join(absOut, 'vendor');
  const threeRoot = path.join(PKG_ROOT, 'node_modules', 'three');
  for (const [srcRel, dstRel] of [
    ['build/three.module.js', 'three/build/three.module.js'],
    ['build/three.core.js', 'three/build/three.core.js'],
    ['examples/jsm/loaders/GLTFLoader.js', 'three/examples/jsm/loaders/GLTFLoader.js'],
    ['examples/jsm/controls/OrbitControls.js', 'three/examples/jsm/controls/OrbitControls.js'],
    ['examples/jsm/utils/BufferGeometryUtils.js', 'three/examples/jsm/utils/BufferGeometryUtils.js'],
    ['examples/jsm/environments/RoomEnvironment.js', 'three/examples/jsm/environments/RoomEnvironment.js'],
    ['LICENSE', 'three/LICENSE'],
  ]) {
    const dst = path.join(vendorOut, dstRel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(path.join(threeRoot, srcRel), dst);
  }

  // AABB Collision Map for WA13 Personal Residence (with dynamic front door blocker!) + Plaza Monument
  const collisionBoxes = [
    { id: 'd1_wall_north', minX: rx - 5.8, maxX: rx + 5.8, minZ: rz - 5.2, maxZ: rz - 4.6 },
    { id: 'd1_wall_west', minX: rx - 5.8, maxX: rx - 5.2, minZ: rz - 5.1, maxZ: rz + 5.1 },
    { id: 'd1_wall_east', minX: rx + 5.2, maxX: rx + 5.8, minZ: rz - 5.1, maxZ: rz + 5.1 },
    { id: 'd1_wall_south_left', minX: rx - 5.8, maxX: rx - 1.32, minZ: rz + 4.6, maxZ: rz + 5.2 },
    { id: 'd1_wall_south_right', minX: rx + 1.32, maxX: rx + 5.8, minZ: rz + 4.6, maxZ: rz + 5.2 },
    // Dynamic bronze door collision active ONLY when doorOpen < 0.6!
    { id: 'd1_residence_door_blocker', minX: rx - 1.32, maxX: rx + 1.32, minZ: rz + 4.65, maxZ: rz + 5.15, dynamicDoor: true },
  ];

  // Saved repeatable city parameters file (`city_plan.json`) + manifest
  const planPath = path.join(absOut, 'city_plan.json');
  fs.writeFileSync(planPath, JSON.stringify(cityPlan, null, 2));

  const civManifest = {
    schemaVersion: '1.0.0',
    engine: 'PROVADIA EVOLUTION Procedural Digital Civilization Generator v1.0.0',
    extendsModule: 'src/architecture_factory.mjs (zero competing architecture engine)',
    createdAtIso: new Date().toISOString(),
    buildDurationMs: Date.now() - t0,
    cityPlan,
    sovereignShieldVerification: shieldVerification,
    glb: {
      lod0: {
        file: 'district_lod0.glb',
        bytes: lod0Bytes,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(lod0Path)).digest('hex'),
        nodeCount: glbInfo.nodeCount,
        meshCount: glbInfo.meshCount,
      },
      lod1: {
        file: 'district_lod1.glb',
        bytes: lod1Bytes,
        savingsPercent: lodSavingsPct,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(lod1Path)).digest('hex'),
      },
    },
    collisionBoxes,
    componentCount: componentIndex.length,
    components: componentIndex,
  };

  const manifestPath = path.join(absOut, 'civilization_manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(civManifest, null, 2));

  // Write offline Interactive 3D Civilization Studio (`civilization.html`)
  const htmlPath = path.join(absOut, 'civilization.html');
  fs.writeFileSync(htmlPath, buildCivilizationViewerHtml(civManifest), 'utf8');

  return {
    outDir: absOut,
    planPath,
    manifestPath,
    viewerPath: htmlPath,
    civManifest,
  };
}

// ---------- 4. Interactive Offline 3D Procedural Civilization Viewer (`civilization.html`) ----------
function buildCivilizationViewerHtml(manifest) {
  const safeJson = JSON.stringify(manifest).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="icon" href="data:," />
<title>PROVADIA EVOLUTION — Procedural Digital Civilization District</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: #0c1828; font-family: 'Segoe UI', system-ui, sans-serif; color: #eef7ff; }
  #stage { position: fixed; inset: 0; width: 100vw; height: 100vh; display: block; }
  #hud-left {
    position: fixed; top: 12px; left: 12px; z-index: 20; width: 345px;
    background: rgba(6, 14, 26, 0.86); border: 1px solid rgba(240, 194, 89, 0.45);
    border-radius: 10px; padding: 12px; backdrop-filter: blur(8px); font-size: 11.5px;
  }
  #hud-left h1 { font-size: 13px; color: #f0c259; letter-spacing: 0.7px; margin-bottom: 3px; }
  .sub { font-size: 10px; color: #9ec8dc; line-height: 1.35; margin-bottom: 8px; }
  .row { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 6px; }
  .btn {
    background: rgba(16, 36, 56, 0.92); color: #d8f8ff; border: 1px solid rgba(36, 240, 255, 0.42);
    border-radius: 5px; padding: 5px 8px; font-size: 10.5px; cursor: pointer; font-family: Consolas, monospace;
  }
  .btn:hover { background: rgba(36, 240, 255, 0.22); }
  .btn-gold { border-color: rgba(240, 194, 89, 0.7); color: #ffe5a3; }
  .sl-row { margin-top: 4px; }
  .sl-row label { display: flex; justify-content: space-between; font-size: 10px; color: #bfe3f2; }
  input[type=range] { width: 100%; accent-color: #24f0ff; }
  #hud-bottom {
    position: fixed; left: 12px; right: 12px; bottom: 10px; z-index: 20;
    background: rgba(6, 14, 26, 0.86); border: 1px solid rgba(240, 194, 89, 0.4);
    border-radius: 8px; padding: 7px 12px; display: flex; justify-content: space-between; font-size: 11px;
  }
  #telemetry { color: #24f0ff; font-family: Consolas, monospace; font-size: 10.5px; }
</style>
<script type="importmap">
{
  "imports": {
    "three": "./vendor/three/build/three.module.js",
    "three/addons/": "./vendor/three/examples/jsm/"
  }
}
</script>
</head>
<body>
<canvas id="stage"></canvas>

<div id="hud-left">
  <h1>PROVADIA DIGITAL CIVILIZATION</h1>
  <div class="sub">
    Seed: <span id="lbl-seed"></span> · 3 Districts · 12 Parcels · WA26 Ownership-Only · One Design Four Lives (R1–R4) · World 29 Shield Active
  </div>

  <div class="row">
    <button class="btn btn-gold" id="btn-cam-aerial">Aerial Overview</button>
    <button class="btn btn-gold" id="btn-cam-walk">Walk Mode</button>
    <button class="btn" id="btn-door">Open/Close Door</button>
    <button class="btn" id="btn-tram">Board Sky-Tram</button>
  </div>

  <div class="row">
    <button class="btn" id="btn-home-1">WA13: Celestial Res.</button>
    <button class="btn" id="btn-home-2">WA13: Eternal Sanct.</button>
    <button class="btn" id="btn-style">Cycle Style</button>
    <button class="btn" id="btn-relic">Place Coin Relic</button>
  </div>

  <div class="row">
    <button class="btn" id="btn-portal-obs">Portal -> Observatory</button>
    <button class="btn" id="btn-portal-res">Portal -> Residence</button>
    <button class="btn" id="btn-save">Save World State</button>
  </div>

  <div class="sl-row">
    <label><span>24-Hour Day-Night Cycle</span><span id="lbl-hour">12.5h (Midday)</span></label>
    <input type="range" id="sl-hour" min="0" max="24" step="0.25" value="12.5" />
  </div>
</div>

<div id="hud-bottom">
  <span id="status-msg">Solnik (MCR-0150): Walkable PROVADIA district ready. WASD to walk, drag to orbit, click doors/portals or board the Sky-Tram.</span>
  <span id="telemetry">LOADING...</span>
</div>

<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MANIFEST = ${safeJson};
const STORAGE_KEY = 'provadia_evolution_civilization_state_v1_' + MANIFEST.cityPlan.seed;
document.getElementById('lbl-seed').textContent = String(MANIFEST.cityPlan.seed);

const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x6fb7e6);
scene.fog = new THREE.FogExp2(0x6fb7e6, 0.0045);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 320);
camera.position.set(16, 26, 46);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(-4, 2, 2);

// Lighting Rig (driven dynamically by 24-hour Day-Night cycle!)
const hemiLight = new THREE.HemisphereLight(0xd9f0ff, 0x3b4d38, 0.85);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xfff1d2, 2.4);
sunLight.position.set(40, 52, 28);
scene.add(sunLight);
const nightAccent = new THREE.PointLight(0x24f0ff, 1.4, 42);
nightAccent.position.set(-2, 9.5, 0);
scene.add(nightAccent);

// Animated Coastal Bay & River Water Plane
const waterGeo = new THREE.PlaneGeometry(128, 128, 28, 28);
waterGeo.rotateX(-Math.PI / 2);
const waterMat = new THREE.MeshStandardMaterial({
  color: 0x167aa3, roughness: 0.16, metalness: 0.35, transparent: true, opacity: 0.84,
});
const waterMesh = new THREE.Mesh(waterGeo, waterMat);
waterMesh.position.y = MANIFEST.cityPlan.terrain.waterElevationMeters;
scene.add(waterMesh);

// Drifting Environmental Clouds & Night Starfield
const cloudGroup = new THREE.Group();
const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 });
for (let i = 0; i < 8; i++) {
  const c = new THREE.Mesh(new THREE.BoxGeometry(11 + (i % 3) * 4, 1.4, 5.5), cloudMat);
  c.position.set(-55 + i * 16, 29 + (i % 3) * 2.5, -24 + (i % 4) * 14);
  cloudGroup.add(c);
}
scene.add(cloudGroup);

const starPts = [];
for (let i = 0; i < 320; i++) {
  const th = (i * 2.39996) % (Math.PI * 2);
  const r = 90 + (i % 7) * 10;
  starPts.push(Math.cos(th) * r, 38 + (i % 19) * 3.2, Math.sin(th) * r);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPts, 3));
const starMat = new THREE.PointsMaterial({ color: 0xe6f8ff, size: 1.1, transparent: true, opacity: 0.0 });
const starField = new THREE.Points(starGeo, starMat);
scene.add(starField);

// ---------- GPU Instancing Pools (THREE.InstancedMesh — Low Draw Calls!) ----------
const instancedSummary = { trees: 0, lamps: 0, bollards: 0, totalInstancedObjects: 0 };
const lampGlowMat = new THREE.MeshStandardMaterial({
  color: 0xffdf99, emissive: new THREE.Color(0xffb84d), emissiveIntensity: 0.15, roughness: 0.2,
});
const treeCanopyPositions = [];
let treeFoliageInst = null;

function buildInstancedProps() {
  const dummy = new THREE.Object3D();
  // 1. 44 Mediterranean Cypress & Olive Trees (trunks + foliage = 2 InstancedMeshes!)
  const treeCoords = [];
  for (let i = 0; i < 12; i++) treeCoords.push([-30 + i * 5.2, 25.4]); // waterfront boulevard
  for (let i = 0; i < 8; i++) treeCoords.push([-14, -14 + i * 4.6]);   // estates avenue
  for (let i = 0; i < 8; i++) treeCoords.push([5.8, -14 + i * 4.4]);   // river west bank
  for (let i = 0; i < 8; i++) treeCoords.push([21.8, -14 + i * 4.4]);  // river east bank
  for (let i = 0; i < 8; i++) treeCoords.push([-16 + i * 4.4, -27.5]); // observatory hills
  const nTrees = treeCoords.length;
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.22, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 }), nTrees);
  treeFoliageInst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.05, 3.6, 10), new THREE.MeshStandardMaterial({ color: 0x265934, roughness: 0.78 }), nTrees);
  treeCoords.forEach(([x, z], i) => {
    const y = z < -15 ? 1.4 : 0.0;
    dummy.position.set(x, y + 1.1, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    treeCanopyPositions.push({ x, y: y + 3.1, z, phase: i * 0.7 });
    dummy.position.set(x, y + 3.1, z);
    dummy.updateMatrix();
    treeFoliageInst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(trunkInst, treeFoliageInst);
  instancedSummary.trees = nTrees;

  // 2. 28 Illuminated Boulevard & Square Street Lamps (posts + night-glowing lanterns)
  const lampCoords = [];
  for (let x = -32; x <= 36; x += 6.5) {
    if (Math.abs(x - 14) < 5) continue;
    lampCoords.push([x, 7.1], [x, 12.9]);
  }
  lampCoords.push([-7.5, -5.5], [3.5, -5.5], [-7.5, 5.5], [3.5, 5.5], [-26, 4.2], [-18, 4.2], [24, 4.2], [32, 4.2]);
  const nLamps = lampCoords.length;
  const postInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.12, 3.8, 8), new THREE.MeshStandardMaterial({ color: 0x35291c, metalness: 0.8, roughness: 0.35 }), nLamps);
  const bulbInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 10, 8), lampGlowMat, nLamps);
  lampCoords.forEach(([x, z], i) => {
    dummy.position.set(x, 1.9, z);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 3.95, z);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(postInst, bulbInst);
  instancedSummary.lamps = nLamps;

  // 3. 32 Coastal Harbor Quay Stone Bollards
  const bollardCoords = [];
  for (let x = -34; x <= 42; x += 2.6) {
    if (Math.abs(x - 14) < 6) continue;
    bollardCoords.push([x, 29.8]);
  }
  const nBol = bollardCoords.length;
  const bolInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.22, 0.95, 10), new THREE.MeshStandardMaterial({ color: 0xd8c698, metalness: 0.3, roughness: 0.45 }), nBol);
  bollardCoords.forEach(([x, z], i) => {
    dummy.position.set(x, 0.55, z);
    dummy.updateMatrix();
    bolInst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(bolInst);
  instancedSummary.bollards = nBol;
  instancedSummary.totalInstancedObjects = nTrees + nLamps + nBol;
}
buildInstancedProps();

// ---------- Rotating PROVADIA Coin Crest on Agora Monument + Placeable Residence Relic ----------
const coinGeo = new THREE.CylinderGeometry(1.15, 1.15, 0.22, 28);
coinGeo.rotateX(Math.PI / 2);
const coinMat = new THREE.MeshStandardMaterial({ color: 0xf2c65a, metalness: 0.94, roughness: 0.18, emissive: 0x3d2804, emissiveIntensity: 0.25 });
const monumentCoin = new THREE.Mesh(coinGeo, coinMat);
monumentCoin.position.set(-2, 9.8, 0);
scene.add(monumentCoin);

const placedRelicMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(0.42, 0.42, 0.10, 24).rotateX(Math.PI / 2),
  coinMat.clone()
);
placedRelicMesh.position.set(-22, 1.85, -3.5);
placedRelicMesh.visible = false;
scene.add(placedRelicMesh);

// ---------- Autonomous Sky-Tram / Mag-Shuttle gliding along Grand Boulevard & River Bridge ----------
const skyTram = new THREE.Group();
const tramBody = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 1.55, 1.85),
  new THREE.MeshStandardMaterial({ color: 0xe8c468, metalness: 0.82, roughness: 0.22 })
);
const tramGlass = new THREE.Mesh(
  new THREE.BoxGeometry(3.6, 0.65, 1.92),
  new THREE.MeshStandardMaterial({ color: 0x24f0ff, emissive: 0x16b8cc, emissiveIntensity: 0.65, roughness: 0.1 })
);
tramGlass.position.y = 0.22;
skyTram.add(tramBody, tramGlass);
skyTram.position.set(-22, 1.25, 10.0);
scene.add(skyTram);

// ---------- Load Editable glTF 2.0 Civilization District (LOD0 + Distance-Based District Streaming) ----------
const districtGroups = {
  D1_SOVEREIGN_ESTATES: [],
  D2_SOLNIK_AGORA_MARKET: [],
  D3_OBSERVATORY_TERRACE: [],
};
let doorLeftNode = null, doorRightNode = null;
let variantCelestialNode = null, variantSanctuaryNode = null;
let windowMeshes = [];
let residenceShellMat = null;

// Interactive World State (Persisted to localStorage!)
const state = {
  seed: MANIFEST.cityPlan.seed,
  wa13HomeChoice: MANIFEST.cityPlan.wa13HomeChoice,
  stylePreset: MANIFEST.cityPlan.stylePreset,
  placedRelic: false,
  doorOpen: 0,
  doorTarget: 0,
  hourOfDay: 12.5,
  cameraMode: 'aerial', // 'aerial' | 'walk' | 'tram'
  playerX: -22,
  playerY: 0.0,
  playerZ: 6.2,
  playerYaw: Math.PI, // facing North (-Z) toward WA13 Residence door
  tramT: 0.15,
  ridingTram: false,
  restoredOnBoot: false,
  activeDistricts: ['D1_SOVEREIGN_ESTATES', 'D2_SOLNIK_AGORA_MARKET', 'D3_OBSERVATORY_TERRACE'],
  activeLod: 'LOD0',
  districtHashes: Object.fromEntries(MANIFEST.cityPlan.districts.map((d) => [d.id, d.districtConfigHash])),
  singleBuildingEditsCount: 0,
};

const STYLE_PALETTES = {
  aegean_ivory_gold: { marble: 0xe8e0cf, label: 'Aegean Ivory Marble & Brushed Gold' },
  twilight_obsidian_cyan: { marble: 0x2a3548, label: 'Twilight Obsidian & Cyan Lattice' },
  sovereign_limestone: { marble: 0xdcc7a8, label: 'Sovereign Limestone Terraces' },
};
const STYLE_KEYS = Object.keys(STYLE_PALETTES);

function applyWa13HomeVariant(choice, isUserPatch = false) {
  state.wa13HomeChoice = choice === 'The Eternal Sanctuary' ? 'The Eternal Sanctuary' : 'The Celestial Residence';
  if (variantCelestialNode) variantCelestialNode.visible = state.wa13HomeChoice === 'The Celestial Residence';
  if (variantSanctuaryNode) variantSanctuaryNode.visible = state.wa13HomeChoice === 'The Eternal Sanctuary';
  if (isUserPatch) {
    // Only Parcel D1-P01 (District 1) mutates; Districts D2 & D3 stay untouched!
    state.singleBuildingEditsCount++;
    state.districtHashes.D1_SOVEREIGN_ESTATES = 'patched_d1_' + state.wa13HomeChoice.replace(/\s+/g, '_').toLowerCase() + '_' + state.stylePreset;
  }
  setStatus('WA13 Free Home active on Parcel D1-P01: ' + state.wa13HomeChoice + ' (Districts D2 & D3 preserved untouched).');
}

function applyStylePreset(styleKey) {
  const pal = STYLE_PALETTES[styleKey] || STYLE_PALETTES.aegean_ivory_gold;
  state.stylePreset = STYLE_PALETTES[styleKey] ? styleKey : 'aegean_ivory_gold';
  if (residenceShellMat) {
    residenceShellMat.color.setHex(pal.marble);
    residenceShellMat.needsUpdate = true;
  }
  setStatus('Applied original PROVADIA style: ' + pal.label);
}

function applyDayNightCycle(hour) {
  state.hourOfDay = ((Number(hour) % 24) + 24) % 24;
  document.getElementById('sl-hour').value = state.hourOfDay;
  // Sun elevation angle: peaks at 12:00, horizon at 6:00 & 18:00, below horizon at night
  const angle = ((state.hourOfDay - 6) / 24) * Math.PI * 2;
  const sunY = Math.sin(angle);
  const sunX = Math.cos(angle);
  sunLight.position.set(sunX * 65, Math.max(-18, sunY * 68), 26);

  let skyHex = 0x6fb7e6;
  let phaseLabel = 'Midday';
  let nightFactor = 0;

  if (state.hourOfDay >= 5.5 && state.hourOfDay < 8.5) {
    skyHex = 0xe8a57a; phaseLabel = 'Dawn'; nightFactor = 0.25;
  } else if (state.hourOfDay >= 8.5 && state.hourOfDay < 17.0) {
    skyHex = 0x6fb7e6; phaseLabel = 'Daylight'; nightFactor = 0.0;
  } else if (state.hourOfDay >= 17.0 && state.hourOfDay < 20.0) {
    skyHex = 0x9b5460; phaseLabel = 'Sunset Twilight'; nightFactor = 0.65;
  } else {
    skyHex = 0x071022; phaseLabel = 'Starlit Night'; nightFactor = 1.0;
  }
  scene.background.setHex(skyHex);
  scene.fog.color.setHex(skyHex);
  scene.environmentIntensity = 0.14 + (1 - nightFactor) * 0.86;
  renderer.toneMappingExposure = 0.78 + (1 - nightFactor) * 0.34;
  sunLight.intensity = Math.max(0.14, sunY * 2.5);
  sunLight.color.setHex(nightFactor > 0.4 && nightFactor < 0.9 ? 0xff9e5e : nightFactor >= 0.9 ? 0x4b6fb8 : 0xfff1d2);
  hemiLight.intensity = 0.14 + (1 - nightFactor) * 0.78;
  starMat.opacity = nightFactor > 0.55 ? (nightFactor - 0.5) * 1.9 : 0;
  lampGlowMat.emissiveIntensity = 0.15 + nightFactor * 3.8;
  nightAccent.intensity = 0.8 + nightFactor * 3.6;
  for (const m of windowMeshes) {
    if (m.material && m.material.emissive) {
      m.material.emissiveIntensity = 0.2 + nightFactor * 3.2;
    }
  }
  document.getElementById('lbl-hour').textContent = state.hourOfDay.toFixed(1) + 'h (' + phaseLabel + ')';
}

function saveWorldState() {
  const payload = {
    seed: state.seed,
    wa13HomeChoice: state.wa13HomeChoice,
    stylePreset: state.stylePreset,
    placedRelic: state.placedRelic,
    doorTarget: state.doorTarget,
    hourOfDay: state.hourOfDay,
    savedAtIso: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  setStatus('Saved persistent world & residential state (seed=' + state.seed + ', home=' + state.wa13HomeChoice + ', relic=' + state.placedRelic + ').');
  return payload;
}

function restoreWorldStateIfSaved() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return false;
  try {
    const saved = JSON.parse(raw);
    if (saved.wa13HomeChoice) applyWa13HomeVariant(saved.wa13HomeChoice, false);
    if (saved.stylePreset) applyStylePreset(saved.stylePreset);
    if (typeof saved.placedRelic === 'boolean') {
      state.placedRelic = saved.placedRelic;
      placedRelicMesh.visible = state.placedRelic;
    }
    if (typeof saved.doorTarget === 'number') {
      state.doorTarget = saved.doorTarget;
      state.doorOpen = saved.doorTarget;
    }
    if (typeof saved.hourOfDay === 'number') applyDayNightCycle(saved.hourOfDay);
    state.restoredOnBoot = true;
    return true;
  } catch {
    return false;
  }
}

// ---------- AABB Collision & Walkable Navigation ----------
function checkCollision(nx, nz) {
  const pad = 0.38;
  for (const b of MANIFEST.collisionBoxes) {
    if (b.dynamicDoor && state.doorOpen >= 0.6) continue;
    if (nx + pad > b.minX && nx - pad < b.maxX && nz + pad > b.minZ && nz - pad < b.maxZ) {
      return { blocked: true, blockedBy: b.id };
    }
  }
  return { blocked: false, blockedBy: null };
}

function movePlayer(dx, dz) {
  const nx = Math.max(-52, Math.min(52, state.playerX + dx));
  const nz = Math.max(-34, Math.min(28.5, state.playerZ + dz));
  const hit = checkCollision(nx, nz);
  if (hit.blocked) return hit;
  state.playerX = nx;
  state.playerZ = nz;
  state.playerY = Math.max(0, nz < -13 && nx > -14 && nx < 9 ? 1.4 : (nx > -28 && nx < -16 && nz > -7 && nz < 3 ? 0.30 : 0.0));
  return { blocked: false, blockedBy: null };
}

function setStatus(msg) {
  document.getElementById('status-msg').textContent = 'Solnik (MCR-0150): ' + msg;
}

const loader = new GLTFLoader();
loader.load('./district_lod0.glb', (gltf) => {
  scene.add(gltf.scene);
  gltf.scene.traverse((obj) => {
    if (obj.name === 'd1_p01_door_left') doorLeftNode = obj;
    if (obj.name === 'd1_p01_door_right') doorRightNode = obj;
    if (obj.name === 'd1_p01_variant_celestial') variantCelestialNode = obj;
    if (obj.name === 'd1_p01_variant_sanctuary') variantSanctuaryNode = obj;
    if (obj.name === 'd1_p01_residence_shell' && obj.isMesh) {
      obj.material = obj.material.clone();
      residenceShellMat = obj.material;
    }
    if (obj.name.endsWith('_windows') && obj.isMesh) {
      obj.material = obj.material.clone();
      windowMeshes.push(obj);
    }
    const comp = MANIFEST.components.find((c) => c.id === obj.name);
    if (comp && districtGroups[comp.districtId]) {
      districtGroups[comp.districtId].push(obj);
    }
  });
  applyWa13HomeVariant(state.wa13HomeChoice, false);
  applyStylePreset(state.stylePreset);
  applyDayNightCycle(state.hourOfDay);
  restoreWorldStateIfSaved();
  window.__EVOLUTION_CIV_READY__ = true;
});

// UI Bindings
document.getElementById('btn-cam-aerial').onclick = () => {
  state.ridingTram = false; state.cameraMode = 'aerial';
  camera.position.set(16, 26, 46); controls.target.set(-4, 2, 2); controls.update();
};
document.getElementById('btn-cam-walk').onclick = () => {
  state.ridingTram = false; state.cameraMode = 'walk';
  setStatus('Walk mode active. Use WASD / arrows to explore streets, river bridge, and building interiors.');
};
document.getElementById('btn-door').onclick = () => {
  state.doorTarget = state.doorTarget > 0.5 ? 0 : 1;
  setStatus(state.doorTarget > 0.5 ? 'WA13 Residence bronze doors OPEN — doorway clear for entry.' : 'WA13 Residence bronze doors CLOSED — AABB collision active.');
};
document.getElementById('btn-tram').onclick = () => {
  state.ridingTram = !state.ridingTram;
  state.cameraMode = state.ridingTram ? 'tram' : 'walk';
  setStatus(state.ridingTram ? 'Boarded PROVADIA Autonomous Sky-Tram crossing Grand Boulevard & River Bridge.' : 'Exited Sky-Tram onto boulevard.');
};
document.getElementById('btn-home-1').onclick = () => applyWa13HomeVariant('The Celestial Residence', true);
document.getElementById('btn-home-2').onclick = () => applyWa13HomeVariant('The Eternal Sanctuary', true);
document.getElementById('btn-style').onclick = () => {
  const nxt = STYLE_KEYS[(STYLE_KEYS.indexOf(state.stylePreset) + 1) % STYLE_KEYS.length];
  applyStylePreset(nxt);
};
document.getElementById('btn-relic').onclick = () => {
  state.placedRelic = !state.placedRelic;
  placedRelicMesh.visible = state.placedRelic;
  setStatus(state.placedRelic ? 'Placed personal PROVADIA 31-Layer Coin Relic inside WA13 Residence.' : 'Stored PROVADIA Coin Relic.');
};
document.getElementById('btn-portal-obs').onclick = () => {
  state.ridingTram = false; state.cameraMode = 'walk';
  state.playerX = -2; state.playerY = 1.45; state.playerZ = -15.5;
  setStatus('Sovereign Portal transit complete -> Observatory Terrace.');
};
document.getElementById('btn-portal-res').onclick = () => {
  state.ridingTram = false; state.cameraMode = 'walk';
  state.playerX = -22; state.playerY = 0.30; state.playerZ = 0.4;
  setStatus('Sovereign Portal transit complete -> WA13 Personal Residence Interior.');
};
document.getElementById('btn-save').onclick = () => saveWorldState();
document.getElementById('sl-hour').oninput = (e) => applyDayNightCycle(e.target.value);

const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyE') document.getElementById('btn-door').click();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

const clock = new THREE.Clock();
let fpsSum = 0, fpsCount = 0;
const tmpDummy = new THREE.Object3D();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (dt > 0.001) { fpsSum += 1 / dt; fpsCount++; }

  // Smooth hinged bronze doors
  state.doorOpen += (state.doorTarget - state.doorOpen) * Math.min(1, dt * 8);
  if (doorLeftNode) doorLeftNode.rotation.y = -state.doorOpen * 1.48;
  if (doorRightNode) doorRightNode.rotation.y = state.doorOpen * 1.48;

  // Environmental animations: rotating PROVADIA coin crest, clouds, water shimmer, foliage sway
  monumentCoin.rotation.y = t * 0.9;
  placedRelicMesh.rotation.y = t * 1.2;
  waterMesh.position.y = MANIFEST.cityPlan.terrain.waterElevationMeters + Math.sin(t * 1.6) * 0.05;
  cloudGroup.children.forEach((c, i) => {
    c.position.x += dt * (0.45 + (i % 3) * 0.15);
    if (c.position.x > 65) c.position.x = -65;
  });
  if (treeFoliageInst) {
    for (let i = 0; i < treeCanopyPositions.length; i++) {
      const p = treeCanopyPositions[i];
      tmpDummy.position.set(p.x + Math.sin(t * 1.4 + p.phase) * 0.04, p.y, p.z);
      tmpDummy.rotation.set(0, 0, Math.sin(t * 1.2 + p.phase) * 0.025);
      tmpDummy.updateMatrix();
      treeFoliageInst.setMatrixAt(i, tmpDummy.matrix);
    }
    treeFoliageInst.instanceMatrix.needsUpdate = true;
  }

  // Autonomous Sky-Tram gliding smoothly along Grand Boulevard & Arched River Bridge
  state.tramT = (state.tramT + dt * 0.065) % 1.0;
  const pingPong = state.tramT < 0.5 ? state.tramT * 2 : (1 - state.tramT) * 2;
  const tx = MANIFEST.cityPlan.transport.minX + pingPong * (MANIFEST.cityPlan.transport.maxX - MANIFEST.cityPlan.transport.minX);
  const bridgeLift = Math.max(0, 1 - Math.abs(tx - 14) / 7.5) * 0.35;
  skyTram.position.set(tx, 1.15 + bridgeLift, MANIFEST.cityPlan.transport.trackZ);

  if (state.ridingTram) {
    state.playerX = tx;
    state.playerY = 1.65 + bridgeLift;
    state.playerZ = MANIFEST.cityPlan.transport.trackZ;
    camera.position.set(tx - 6.5, 4.4 + bridgeLift, 16.5);
    controls.target.set(tx + 3.0, 1.8 + bridgeLift, 10.0);
  } else if (state.cameraMode === 'walk') {
    const spd = dt * 6.5;
    if (keys.KeyW || keys.ArrowUp) movePlayer(0, -spd);
    if (keys.KeyS || keys.ArrowDown) movePlayer(0, spd);
    if (keys.KeyA || keys.ArrowLeft) movePlayer(-spd, 0);
    if (keys.KeyD || keys.ArrowRight) movePlayer(spd, 0);
    camera.position.set(state.playerX, state.playerY + 1.75, state.playerZ + 0.01);
    controls.target.set(state.playerX, state.playerY + 1.65, state.playerZ - 5.0);
  }

  // Distance-based District Streaming & LOD monitoring
  const activeDist = [];
  for (const d of MANIFEST.cityPlan.districts) {
    const distM = Math.hypot(camera.position.x - d.center[0], camera.position.z - d.center[2]);
    const visible = distM <= d.streamRadiusMeters * 1.85;
    if (visible) activeDist.push(d.id);
    for (const obj of districtGroups[d.id] || []) {
      if (obj !== variantCelestialNode && obj !== variantSanctuaryNode) obj.visible = visible;
    }
  }
  state.activeDistricts = activeDist;
  state.activeLod = camera.position.y > 38 ? 'LOD1_DISTANT' : 'LOD0_HIGH';

  controls.update();
  renderer.render(scene, camera);

  const avgFps = fpsCount > 0 ? (fpsSum / fpsCount).toFixed(1) : '60.0';
  document.getElementById('telemetry').textContent =
    'FPS: ' + avgFps + ' | DRAW CALLS: ' + renderer.info.render.calls + ' | INSTANCED: ' + instancedSummary.totalInstancedObjects + ' | DISTRICTS: ' + activeDist.length + '/3 | ' + state.activeLod;
}
animate();

// Deterministic Automation & Examination Bridge
window.__EVOLUTION_CIV_API__ = {
  isReady: () => Boolean(window.__EVOLUTION_CIV_READY__),
  getStats: () => ({
    seed: state.seed,
    wa13HomeChoice: state.wa13HomeChoice,
    stylePreset: state.stylePreset,
    placedRelic: state.placedRelic,
    doorOpen: Number(state.doorOpen.toFixed(3)),
    hourOfDay: state.hourOfDay,
    nightGlowActive: lampGlowMat.emissiveIntensity > 1.2,
    skyHex: '#' + scene.background.getHexString(),
    playerPos: { x: Number(state.playerX.toFixed(2)), y: Number(state.playerY.toFixed(2)), z: Number(state.playerZ.toFixed(2)) },
    tramX: Number(skyTram.position.x.toFixed(2)),
    ridingTram: state.ridingTram,
    instancedSummary,
    drawCalls: renderer.info.render.calls,
    activeDistricts: state.activeDistricts,
    activeLod: state.activeLod,
    districtHashes: state.districtHashes,
    singleBuildingEditsCount: state.singleBuildingEditsCount,
    restoredOnBoot: state.restoredOnBoot,
    averageFps: fpsCount > 0 ? Number((fpsSum / fpsCount).toFixed(1)) : 60,
    governance: MANIFEST.cityPlan.governanceCompliance,
    shieldVerification: MANIFEST.sovereignShieldVerification,
  }),
  setCamera: (px, py, pz, tx, ty, tz) => {
    state.ridingTram = false;
    state.cameraMode = 'aerial';
    const prev = controls.enableDamping;
    controls.enableDamping = false;
    camera.position.set(px, py, pz);
    controls.target.set(tx, ty, tz);
    controls.update();
    renderer.render(scene, camera);
    controls.enableDamping = prev;
  },
  setPlayerPosition: (x, y, z) => {
    state.ridingTram = false;
    state.cameraMode = 'walk';
    state.playerX = x; state.playerY = y; state.playerZ = z;
  },
  attemptWalkStep: (dx, dz) => movePlayer(dx, dz),
  setDoorOpenImmediate: (open) => {
    state.doorTarget = open ? 1 : 0;
    state.doorOpen = open ? 1 : 0;
    if (doorLeftNode) doorLeftNode.rotation.y = -state.doorOpen * 1.48;
    if (doorRightNode) doorRightNode.rotation.y = state.doorOpen * 1.48;
    renderer.render(scene, camera);
  },
  switchWa13Home: (choice) => { applyWa13HomeVariant(choice, true); renderer.render(scene, camera); },
  setStyle: (styleKey) => { applyStylePreset(styleKey); renderer.render(scene, camera); },
  setPlacedRelic: (on) => { state.placedRelic = Boolean(on); placedRelicMesh.visible = state.placedRelic; renderer.render(scene, camera); },
  setHourOfDay: (h) => { applyDayNightCycle(h); renderer.render(scene, camera); },
  activatePortal: (portalId) => {
    const pt = MANIFEST.cityPlan.portals.find((p) => p.id === portalId);
    if (!pt) return { ok: false };
    state.ridingTram = false; state.cameraMode = 'walk';
    state.playerX = pt.targetX; state.playerY = pt.targetY; state.playerZ = pt.targetZ;
    return { ok: true, targetLabel: pt.targetLabel, x: pt.targetX, y: pt.targetY, z: pt.targetZ };
  },
  setRidingTram: (on) => { state.ridingTram = Boolean(on); state.cameraMode = on ? 'tram' : 'walk'; },
  saveWorldState,
  clearSavedState: () => localStorage.removeItem(STORAGE_KEY),
  recordTourWebm: (durationMs = 3600) => new Promise((resolve, reject) => {
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    recorder.onerror = (e) => reject(e.error || new Error('MediaRecorder error'));
    recorder.onstop = async () => {
      const blob = new Blob(chunks, { type: mimeType });
      const ab = await blob.arrayBuffer();
      const bytes = new Uint8Array(ab);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      resolve({ base64: btoa(bin), mimeType, bytes: bytes.length });
    };
    state.ridingTram = false;
    state.cameraMode = 'aerial';
    const tStart = performance.now();
    recorder.start(120);
    const stepTimer = setInterval(() => {
      const p = Math.min(1, (performance.now() - tStart) / durationMs);
      const ang = -0.35 + p * 1.15;
      camera.position.set(Math.sin(ang) * 46, 20 + Math.sin(p * Math.PI) * 8, Math.cos(ang) * 46);
      controls.target.set(-2, 2.5, 0);
      controls.update();
      applyDayNightCycle(9.0 + p * 14.0); // Smooth sweep: Morning -> Midday -> Sunset -> Starlit Night!
      if (p >= 1) {
        clearInterval(stepTimer);
        recorder.stop();
      }
    }, 33);
  }),
};
</script>
</body>
</html>`;
}
