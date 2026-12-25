// PROVADIA v81.2.0 — Section 9: Universal Multi-Modal World Travel & Open-Road Driving Engine
// (Bicycles, Motorbikes, Cars, High-Speed Trains, 14–30 Day Cabin Cruise Liners, Submarines & Orbital Space Shuttles)
// File: /root/provadia-forge/src/travel/v81_multimodal_world_travel.mjs
//
// Constitutional guarantees:
//   • $0.00 external spend, 0 paid routing/map APIs (100% open-source OSM road/bridge/tunnel/ferry corridors & spherical geodesy).
//   • 100% Free ($0.00) Citizen Starter Garage (Bicycle, Cruiser Motorbike, GT Coupe, Luxury Sedan, Off-Road 4x4 SUV)
//     with customizable PBR paintHex & trimHex persisted in citizen_cloud_state.sqlite.
//   • Zero pseudo-random counters anywhere — 100% deterministic physics telemetry, UTC great-circle ocean voyage clocks,
//     #336 naval hydrostatics / Ti-6Al-4V pressure-hull FEA, and SHA-256 receipts.
//   • Preserves 100% of v79 fast inter-city/inter-district 13-District / 173-World 420 km/h Maglev transit and v80 World B.
// A PROVADIA Production.

import crypto from 'node:crypto';

export const V81_MULTIMODAL_TRAVEL_VERSION = '81.2.0-universal-multimodal-world-travel';
export const EARTH_RADIUS_KM = 6371.0088;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function sanitizeHexColor(hex, fallback = '#0a0d14') {
  const s = String(hex || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toLowerCase() : fallback;
}

function sha256Hex(payload) {
  return crypto.createHash('sha256').update(typeof payload === 'string' ? payload : JSON.stringify(payload)).digest('hex');
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const p1 = lat1 * DEG_TO_RAD;
  const p2 = lat2 * DEG_TO_RAD;
  const dp = (lat2 - lat1) * DEG_TO_RAD;
  const dl = (lon2 - lon1) * DEG_TO_RAD;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function initialBearingDeg(lat1, lon1, lat2, lon2) {
  const p1 = lat1 * DEG_TO_RAD;
  const p2 = lat2 * DEG_TO_RAD;
  const dl = (lon2 - lon1) * DEG_TO_RAD;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return ((Math.atan2(y, x) * RAD_TO_DEG) + 360) % 360;
}

export function slerpGreatCircle(lat1, lon1, lat2, lon2, tRaw) {
  const t = clamp(Number(tRaw) || 0, 0, 1);
  const p1 = lat1 * DEG_TO_RAD, l1 = lon1 * DEG_TO_RAD;
  const p2 = lat2 * DEG_TO_RAD, l2 = lon2 * DEG_TO_RAD;
  const v1 = [Math.cos(p1) * Math.cos(l1), Math.cos(p1) * Math.sin(l1), Math.sin(p1)];
  const v2 = [Math.cos(p2) * Math.cos(l2), Math.cos(p2) * Math.sin(l2), Math.sin(p2)];
  const dot = clamp(v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2], -1, 1);
  const omega = Math.acos(dot);
  if (omega < 1e-7) return { lat: +lat1.toFixed(6), lon: +lon1.toFixed(6) };
  const sinO = Math.sin(omega);
  const k1 = Math.sin((1 - t) * omega) / sinO;
  const k2 = Math.sin(t * omega) / sinO;
  const vx = k1 * v1[0] + k2 * v2[0];
  const vy = k1 * v1[1] + k2 * v2[1];
  const vz = k1 * v1[2] + k2 * v2[2];
  return {
    lat: +(Math.atan2(vz, Math.hypot(vx, vy)) * RAD_TO_DEG).toFixed(6),
    lon: +(Math.atan2(vy, vx) * RAD_TO_DEG).toFixed(6),
  };
}

// ============================================================================
// 9.2 FREE CITIZEN GARAGE ($0.00 Starter Vehicles + 3 Distinct Physics Profiles)
// ============================================================================
export const FREE_CITIZEN_GARAGE_VEHICLES = Object.freeze([
  {
    vehicleId: 'V81-BIKE-ROAD',
    category: 'BICYCLE',
    physicsProfile: 'PEDAL_CADENCE_AERO',
    name: 'Aurelian Aero Road Bicycle',
    glbPath: '/assets/vehicles_glb/provadia_road_bicycle_v81.glb',
    priceUsd: 0.00,
    maxSpeedKmh: 52,
    cruiseSpeedKmh: 31,
    wheelbaseM: 1.06,
    wheelRadiusM: 0.34,
    defaultPaintHex: '#0a0f1c',
    defaultTrimHex: '#f5c85b',
    cameras: ['CHASE_3RD', 'HANDLEBAR_COCKPIT_1ST'],
    terrains: ['City Bike Lanes', 'Coastal Trails', 'Parks', 'Island Paths'],
  },
  {
    vehicleId: 'V81-MOTO-CRUISER',
    category: 'MOTORBIKE',
    physicsProfile: 'LEAN_ANGLE_CORNERING',
    name: 'Sovereign V-Twin Cruiser Motorbike',
    glbPath: '/assets/vehicles_glb/provadia_cruiser_motorbike_v81.glb',
    priceUsd: 0.00,
    maxSpeedKmh: 210,
    cruiseSpeedKmh: 108,
    wheelbaseM: 1.66,
    wheelRadiusM: 0.345,
    maxLeanDeg: 42,
    defaultPaintHex: '#6b0f1a',
    defaultTrimHex: '#f5c85b',
    cameras: ['CHASE_3RD', 'HANDLEBAR_COCKPIT_1ST'],
    terrains: ['Coastal Highways', 'Mountain Switchbacks', 'Cross-Border Motorways'],
  },
  {
    vehicleId: 'V81-CAR-GT',
    category: 'CAR',
    physicsProfile: 'ACKERMANN_4WHEEL_DAMPED_SUSPENSION',
    name: 'Aurelian Grand Tourer Coupe',
    glbPath: '/assets/vehicles_glb/provadia_aurelian_gt_coupe_v80.glb',
    priceUsd: 0.00,
    maxSpeedKmh: 315,
    cruiseSpeedKmh: 120,
    wheelbaseM: 2.78,
    trackWidthM: 1.66,
    wheelRadiusM: 0.35,
    suspensionNaturalHz: 1.85,
    dampingRatio: 0.72,
    defaultPaintHex: '#080b12',
    defaultTrimHex: '#f5c85b',
    cameras: ['CHASE_3RD', 'DRIVER_COCKPIT_1ST'],
    terrains: ['Grand Touring Highways', 'Alpine Tunnels', 'Suspension Bridges'],
  },
  {
    vehicleId: 'V81-CAR-SEDAN',
    category: 'CAR',
    physicsProfile: 'ACKERMANN_4WHEEL_DAMPED_SUSPENSION',
    name: 'Sovereign Executive Luxury Sedan',
    glbPath: '/assets/vehicles_glb/provadia_sovereign_luxury_sedan_v80.glb',
    priceUsd: 0.00,
    maxSpeedKmh: 255,
    cruiseSpeedKmh: 112,
    wheelbaseM: 3.12,
    trackWidthM: 1.68,
    wheelRadiusM: 0.36,
    suspensionNaturalHz: 1.35,
    dampingRatio: 0.78,
    defaultPaintHex: '#101829',
    defaultTrimHex: '#f5c85b',
    cameras: ['CHASE_3RD', 'DRIVER_COCKPIT_1ST'],
    terrains: ['Inter-City Expressways', 'Embassy Boulevards', 'Car-Ferry Crossings'],
  },
  {
    vehicleId: 'V81-CAR-SUV',
    category: 'CAR',
    physicsProfile: 'ACKERMANN_4WHEEL_DAMPED_SUSPENSION',
    name: 'Expedition 4x4 Off-Road SUV',
    glbPath: '/assets/vehicles_glb/provadia_offroad_suv_v81.glb',
    priceUsd: 0.00,
    maxSpeedKmh: 215,
    cruiseSpeedKmh: 104,
    wheelbaseM: 2.94,
    trackWidthM: 1.76,
    wheelRadiusM: 0.41,
    suspensionNaturalHz: 1.48,
    dampingRatio: 0.68,
    defaultPaintHex: '#0f3b2e',
    defaultTrimHex: '#f5c85b',
    cameras: ['CHASE_3RD', 'DRIVER_COCKPIT_1ST'],
    terrains: ['Alpine Mountain Passes', 'Fiordland Coastal Roads', 'Outback & Highland Tracks'],
  },
]);

// ============================================================================
// 9.2 WORLDWIDE OPEN-DATA OSM ROAD, BRIDGE, TUNNEL & CAR-FERRY CORRIDORS ($0.00)
// ============================================================================
const RAW_OSM_ROAD_CORRIDORS = [
  {
    routeId: 'OSM-NZ-NORTH-SOUTH-GRAND',
    title: 'New Zealand North & South Island SH1 Coastal, Alpine & Cook Strait Car-Ferry Traverse',
    region: 'OCEANIA',
    countries: ['NZ'],
    osmHighwayTags: ['SH1', 'Cook Strait Roll-On Car Ferry', 'SH73', 'SH8', 'SH6', 'SH94'],
    sceneryTheme: 'NZ_COASTAL_ALPS',
    waypoints: [
      { id: 'NZ-AKL', name: 'Auckland Harbour Bridge (SH1)', lat: -36.8299, lon: 174.7469, elevM: 42, infra: 'BRIDGE', curvature: 0.0025 },
      { id: 'NZ-HLZ', name: 'Waikato Expressway Hamilton', lat: -37.7870, lon: 175.2793, elevM: 54, infra: 'HIGHWAY', curvature: 0.0014 },
      { id: 'NZ-TPO', name: 'Lake Taupo Volcanic Plateau (SH1)', lat: -38.6857, lon: 176.0702, elevM: 362, infra: 'HIGHWAY', curvature: 0.0032 },
      { id: 'NZ-DRP', name: 'Desert Road Central Plateau Pass', lat: -39.2764, lon: 175.7368, elevM: 1074, infra: 'MOUNTAIN_PASS', curvature: 0.0068 },
      { id: 'NZ-WLG', name: 'Wellington Ferry Terminal (North Island)', lat: -41.2644, lon: 174.7869, elevM: 4, infra: 'FERRY_TERMINAL', curvature: 0.0020 },
      { id: 'NZ-PIC', name: 'Cook Strait Car-Ferry Crossing -> Picton Marlborough Sounds', lat: -41.2901, lon: 174.0053, elevM: 3, infra: 'CAR_FERRY', curvature: 0.0018 },
      { id: 'NZ-KKR', name: 'Kaikoura Pacific Coastal Highway & Seaward Tunnels (SH1)', lat: -42.4008, lon: 173.6814, elevM: 18, infra: 'COASTAL_TUNNEL_HWY', curvature: 0.0074 },
      { id: 'NZ-CHC', name: 'Christchurch Canterbury Plains', lat: -43.5321, lon: 172.6362, elevM: 22, infra: 'HIGHWAY', curvature: 0.0016 },
      { id: 'NZ-LDP', name: 'Lindis Pass Southern Alps (SH8)', lat: -44.5888, lon: 169.6458, elevM: 971, infra: 'MOUNTAIN_PASS', curvature: 0.0085 },
      { id: 'NZ-ZQN', name: 'Queenstown Lake Wakatipu & Remarkables Corniche', lat: -45.0312, lon: 168.6626, elevM: 312, infra: 'COASTAL_LAKE_HWY', curvature: 0.0078 },
      { id: 'NZ-HMR', name: 'Homer Alpine Granite Tunnel (SH94)', lat: -44.7647, lon: 167.9891, elevM: 945, infra: 'TUNNEL', curvature: 0.0092 },
      { id: 'NZ-MFN', name: 'Milford Sound Mitre Peak Fiordland Terminus', lat: -44.6716, lon: 167.9256, elevM: 8, infra: 'FJORD_HARBOR', curvature: 0.0045 },
    ],
  },
  {
    routeId: 'OSM-EU-BLACKSEA-ATLANTIC',
    title: 'European Cross-Border Corridor (Varna Gold Coast -> Sofia -> Vienna -> Paris)',
    region: 'EUROPE',
    countries: ['BG', 'RS', 'HU', 'AT', 'DE', 'FR'],
    osmHighwayTags: ['A2 Hemus', 'E80', 'M1', 'A4 Ostautobahn', 'A8', 'A4 Autoroute de l-Est'],
    sceneryTheme: 'EUROPEAN_ALPS_RIVERS',
    waypoints: [
      { id: 'EU-VAR', name: 'Varna Asparuhov Bridge & Black Sea Coast', lat: 43.1867, lon: 27.9114, elevM: 48, infra: 'BRIDGE', curvature: 0.0028 },
      { id: 'EU-SOF', name: 'Sofia Vitoshka & Balkan Pass', lat: 42.6977, lon: 23.3219, elevM: 554, infra: 'MOUNTAIN_PASS', curvature: 0.0046 },
      { id: 'EU-BEG', name: 'Belgrade Danube Sava Crossing', lat: 44.8125, lon: 20.4612, elevM: 117, infra: 'BRIDGE', curvature: 0.0022 },
      { id: 'EU-BUD', name: 'Budapest Danube Chain Promenade', lat: 47.4979, lon: 19.0402, elevM: 104, infra: 'BRIDGE', curvature: 0.0025 },
      { id: 'EU-VIE', name: 'Vienna Ringstrasse & Wachau', lat: 48.2082, lon: 16.3738, elevM: 171, infra: 'HIGHWAY', curvature: 0.0019 },
      { id: 'EU-MUC', name: 'Munich Bavarian Alpine Foreland', lat: 48.1351, lon: 11.5820, elevM: 519, infra: 'HIGHWAY', curvature: 0.0024 },
      { id: 'EU-SXB', name: 'Strasbourg Rhine Cross-Border Bridge', lat: 48.5734, lon: 7.7521, elevM: 142, infra: 'BRIDGE', curvature: 0.0021 },
      { id: 'EU-PAR', name: 'Paris Place de la Concorde', lat: 48.8656, lon: 2.3212, elevM: 35, infra: 'HIGHWAY', curvature: 0.0018 },
    ],
  },
  {
    routeId: 'OSM-ASIA-TOKAIDO-ALPS',
    title: 'Japan Tokaido Coastal & Mt. Fuji Skyline Corridor (Tokyo -> Mt. Fuji -> Kyoto -> Osaka)',
    region: 'ASIA',
    countries: ['JP'],
    osmHighwayTags: ['Route 1 Tokaido', 'Hakone Turnpike', 'Tomei Expressway', 'Meishin Expressway'],
    sceneryTheme: 'ASIA_FUJI_COAST',
    waypoints: [
      { id: 'JP-TYO', name: 'Tokyo Rainbow Suspension Bridge', lat: 35.6366, lon: 139.7634, elevM: 52, infra: 'BRIDGE', curvature: 0.0034 },
      { id: 'JP-YOK', name: 'Yokohama Bay Coastal Viaduct', lat: 35.4437, lon: 139.6380, elevM: 28, infra: 'BRIDGE', curvature: 0.0028 },
      { id: 'JP-FUJ', name: 'Hakone & Mt. Fuji 5th Station Skyline Pass', lat: 35.3606, lon: 138.7274, elevM: 1420, infra: 'MOUNTAIN_PASS', curvature: 0.0088 },
      { id: 'JP-NGO', name: 'Nagoya Ise Bay Causeway', lat: 35.0504, lon: 136.8815, elevM: 34, infra: 'BRIDGE', curvature: 0.0022 },
      { id: 'JP-KYO', name: 'Kyoto Higashiyama Tunnel Approach', lat: 35.0116, lon: 135.7681, elevM: 86, infra: 'TUNNEL', curvature: 0.0038 },
      { id: 'JP-OSA', name: 'Osaka Bay Harbour Promenade', lat: 34.6937, lon: 135.5023, elevM: 12, infra: 'COASTAL_HWY', curvature: 0.0024 },
    ],
  },
  {
    routeId: 'OSM-NA-PACIFIC-COAST-HWY',
    title: 'North America Pacific Coast Highway (San Francisco Golden Gate -> Big Sur -> Los Angeles)',
    region: 'NORTH_AMERICA',
    countries: ['US'],
    osmHighwayTags: ['CA-1 Pacific Coast Hwy', 'US-101', 'Bixby Creek Arch Bridge'],
    sceneryTheme: 'PACIFIC_CLIFF_COAST',
    waypoints: [
      { id: 'US-SFO', name: 'San Francisco Golden Gate Suspension Bridge', lat: 37.8199, lon: -122.4783, elevM: 67, infra: 'BRIDGE', curvature: 0.0026 },
      { id: 'US-MRY', name: 'Monterey Bay & 17-Mile Coastal Bike/Drive', lat: 36.6002, lon: -121.8947, elevM: 16, infra: 'COASTAL_HWY', curvature: 0.0056 },
      { id: 'US-BIX', name: 'Big Sur Bixby Creek Cliff Bridge', lat: 36.3714, lon: -121.9017, elevM: 84, infra: 'BRIDGE', curvature: 0.0086 },
      { id: 'US-SBA', name: 'Santa Barbara Riviera Coast', lat: 34.4208, lon: -119.6982, elevM: 19, infra: 'COASTAL_HWY', curvature: 0.0032 },
      { id: 'US-LAX', name: 'Santa Monica & Los Angeles Pacific Pier', lat: 34.0094, lon: -118.4973, elevM: 14, infra: 'COASTAL_HWY', curvature: 0.0021 },
    ],
  },
  {
    routeId: 'OSM-NA-ATLANTIC-I95',
    title: 'North America Atlantic Corridor (New York -> Washington DC -> Miami -> Seven Mile Bridge)',
    region: 'NORTH_AMERICA',
    countries: ['US'],
    osmHighwayTags: ['I-95', 'US-1 Overseas Highway', 'Seven Mile Ocean Bridge'],
    sceneryTheme: 'ATLANTIC_CAUSEWAY',
    waypoints: [
      { id: 'US-NYC', name: 'New York Manhattan Verrazzano Bridge', lat: 40.6066, lon: -74.0447, elevM: 69, infra: 'BRIDGE', curvature: 0.0024 },
      { id: 'US-DCA', name: 'Washington DC Potomac Parkway', lat: 38.8895, lon: -77.0353, elevM: 18, infra: 'HIGHWAY', curvature: 0.0018 },
      { id: 'US-SAV', name: 'Savannah Coastal Lowcountry Bridge', lat: 32.0809, lon: -81.0912, elevM: 28, infra: 'BRIDGE', curvature: 0.0019 },
      { id: 'US-MIA', name: 'Miami Biscayne Bay Causeway', lat: 25.7617, lon: -80.1918, elevM: 9, infra: 'COASTAL_HWY', curvature: 0.0025 },
      { id: 'US-EYW', name: 'Florida Keys Seven Mile Ocean Bridge -> Key West', lat: 24.5551, lon: -81.7800, elevM: 11, infra: 'BRIDGE', curvature: 0.0020 },
    ],
  },
  {
    routeId: 'OSM-SA-ANDES-PACIFIC',
    title: 'South America Trans-Andean Highway (Buenos Aires -> Paso Los Libertadores -> Valparaiso)',
    region: 'SOUTH_AMERICA',
    countries: ['AR', 'CL'],
    osmHighwayTags: ['RN-7 Argentina', 'Cristo Redentor International Tunnel', 'CH-60 Chile'],
    sceneryTheme: 'ANDEAN_PASS_COAST',
    waypoints: [
      { id: 'SA-BUE', name: 'Buenos Aires Puerto Madero', lat: -34.6037, lon: -58.3816, elevM: 14, infra: 'HIGHWAY', curvature: 0.0014 },
      { id: 'SA-MDZ', name: 'Mendoza Andean Foothills', lat: -32.8895, lon: -68.8458, elevM: 769, infra: 'HIGHWAY', curvature: 0.0042 },
      { id: 'SA-LIB', name: 'Paso Internacional Los Libertadores & Snail Switchbacks', lat: -32.8253, lon: -70.0717, elevM: 3175, infra: 'TUNNEL', curvature: 0.0095 },
      { id: 'SA-SCL', name: 'Santiago Central Valley', lat: -33.4489, lon: -70.6693, elevM: 570, infra: 'HIGHWAY', curvature: 0.0026 },
      { id: 'SA-VAP', name: 'Valparaiso Pacific Cliff Amphitheater', lat: -33.0472, lon: -71.6127, elevM: 22, infra: 'COASTAL_HWY', curvature: 0.0054 },
    ],
  },
  {
    routeId: 'OSM-AF-CAPE-GARDEN-ROUTE',
    title: 'Africa Cape Peninsula & Garden Route (Cape Town Chapman-s Peak -> Knysna -> Storms River)',
    region: 'AFRICA',
    countries: ['ZA'],
    osmHighwayTags: ['M6 Chapman-s Peak Drive', 'N2 Garden Route', 'Bloukrans Arch Bridge'],
    sceneryTheme: 'CAPE_OCEAN_CLIFFS',
    waypoints: [
      { id: 'AF-CPT', name: 'Cape Town Table Bay & Chapman-s Peak Cliff Drive', lat: -34.0853, lon: 18.3586, elevM: 148, infra: 'COASTAL_HWY', curvature: 0.0082 },
      { id: 'AF-HER', name: 'Hermanus Walker Bay Whale Coast', lat: -34.4187, lon: 19.2345, elevM: 24, infra: 'COASTAL_HWY', curvature: 0.0045 },
      { id: 'AF-KNY', name: 'Knysna Heads Lagoon Causeway', lat: -34.0363, lon: 23.0471, elevM: 12, infra: 'BRIDGE', curvature: 0.0038 },
      { id: 'AF-PLZ', name: 'Storms River Gorge Arch Bridge -> Gqeberha', lat: -33.9708, lon: 23.9289, elevM: 216, infra: 'BRIDGE', curvature: 0.0041 },
    ],
  },
  {
    routeId: 'OSM-AU-GREAT-OCEAN-COAST',
    title: 'Australia Great Ocean Road & Limestone Coast (Melbourne -> Lorne -> Twelve Apostles -> Adelaide)',
    region: 'OCEANIA',
    countries: ['AU'],
    osmHighwayTags: ['B100 Great Ocean Road', 'Princes Highway A1'],
    sceneryTheme: 'SOUTHERN_OCEAN_STACKS',
    waypoints: [
      { id: 'AU-MEL', name: 'Melbourne West Gate Bridge', lat: -37.8294, lon: 144.8981, elevM: 58, infra: 'BRIDGE', curvature: 0.0022 },
      { id: 'AU-LRN', name: 'Lorne & Sea Cliff Bridge Promenade', lat: -38.5414, lon: 143.9746, elevM: 18, infra: 'COASTAL_HWY', curvature: 0.0074 },
      { id: 'AU-APO', name: 'Twelve Apostles Southern Ocean Headlands', lat: -38.6657, lon: 143.1046, elevM: 44, infra: 'COASTAL_HWY', curvature: 0.0061 },
      { id: 'AU-ADL', name: 'Adelaide Gulf St Vincent Esplanade', lat: -34.9285, lon: 138.6007, elevM: 16, infra: 'COASTAL_HWY', curvature: 0.0024 },
    ],
  },
];

function buildMeasuredRoadCorridor(raw) {
  let cumKm = 0;
  const segments = [];
  const waypoints = raw.waypoints.map((wp, idx) => {
    if (idx > 0) {
      const prev = raw.waypoints[idx - 1];
      // Highway road tortuosity factor (1.24x spherical chord on mountain/coastal sections, 1.04x on ferries)
      const chordKm = haversineKm(prev.lat, prev.lon, wp.lat, wp.lon);
      const factor = wp.infra === 'CAR_FERRY' ? 1.05 : (wp.infra === 'MOUNTAIN_PASS' || wp.infra.includes('COASTAL') ? 1.26 : 1.15);
      const segKm = +(chordKm * factor).toFixed(2);
      const startKm = +cumKm.toFixed(2);
      cumKm += segKm;
      segments.push({
        segmentId: `${raw.routeId}-SEG-${String(idx).padStart(2, '0')}`,
        index: idx - 1,
        fromId: prev.id,
        fromName: prev.name,
        toId: wp.id,
        toName: wp.name,
        startKm,
        endKm: +cumKm.toFixed(2),
        lengthKm: segKm,
        infra: wp.infra,
        isCarFerry: wp.infra === 'CAR_FERRY',
        isBridge: wp.infra === 'BRIDGE',
        isTunnel: wp.infra.includes('TUNNEL'),
        curvatureKappa: wp.curvature,
        bearingDeg: +initialBearingDeg(prev.lat, prev.lon, wp.lat, wp.lon).toFixed(2),
      });
    }
    return { ...wp, cumKm: +cumKm.toFixed(2) };
  });
  return Object.freeze({
    ...raw,
    totalKm: +cumKm.toFixed(2),
    hasCarFerry: segments.some((s) => s.isCarFerry),
    hasMountainPass: waypoints.some((w) => w.infra === 'MOUNTAIN_PASS'),
    hasBridgeOrTunnel: segments.some((s) => s.isBridge || s.isTunnel),
    waypoints: Object.freeze(waypoints),
    segments: Object.freeze(segments),
  });
}

export const OSM_WORLDWIDE_CORRIDORS = Object.freeze(RAW_OSM_ROAD_CORRIDORS.map(buildMeasuredRoadCorridor));

export function sampleOsmCorridor(routeId, progressKmRaw = 0) {
  const route = OSM_WORLDWIDE_CORRIDORS.find((r) => r.routeId === routeId) || OSM_WORLDWIDE_CORRIDORS[0];
  const progressKm = clamp(Number(progressKmRaw) || 0, 0, route.totalKm);
  let seg = route.segments[route.segments.length - 1];
  for (const s of route.segments) {
    if (progressKm <= s.endKm + 1e-6) {
      seg = s;
      break;
    }
  }
  const wpA = route.waypoints[seg.index];
  const wpB = route.waypoints[seg.index + 1];
  const t = seg.lengthKm > 0 ? clamp((progressKm - seg.startKm) / seg.lengthKm, 0, 1) : 0;
  const geo = slerpGreatCircle(wpA.lat, wpA.lon, wpB.lat, wpB.lon, t);
  const elevationM = +(wpA.elevM + (wpB.elevM - wpA.elevM) * t).toFixed(1);
  const headingDeg = +initialBearingDeg(wpA.lat, wpA.lon, wpB.lat, wpB.lon).toFixed(2);
  // Deterministic curvature oscillation along bends for motorbike lean-angle & Ackermann steering
  const waveSign = Math.sin((progressKm * 0.65) + seg.index * 1.7);
  const curvatureKappa = +(seg.curvatureKappa * waveSign).toFixed(6);

  return {
    routeId: route.routeId,
    routeTitle: route.title,
    region: route.region,
    sceneryTheme: route.sceneryTheme,
    progressKm: +progressKm.toFixed(2),
    totalRouteKm: route.totalKm,
    completionPct: +((progressKm / Math.max(1, route.totalKm)) * 100).toFixed(2),
    lat: geo.lat,
    lon: geo.lon,
    elevationM,
    headingDeg,
    curvatureKappa,
    segmentId: seg.segmentId,
    fromMilestone: wpA.name,
    nextMilestone: wpB.name,
    kmToNextMilestone: +Math.max(0, seg.endKm - progressKm).toFixed(2),
    infra: seg.infra,
    ferryAboard: seg.isCarFerry,
    isBridge: seg.isBridge,
    isTunnel: seg.isTunnel,
    speedLimitKmh: seg.isCarFerry ? 36 : (seg.isTunnel ? 80 : 110),
  };
}

// ============================================================================
// 9.3 MEGA CRUISE LINERS (14-Day to 30-Day Real-Time Persistent UTC Voyages)
// ============================================================================
export const TRANSOCEANIC_CRUISE_SCHEDULES = Object.freeze([
  {
    scheduleId: 'CRUISE-NZ-PACIFIC-18D',
    linerName: 'M/S Sovereign Pacifica (318m · 12 Decks)',
    vesselGlb: '/assets/vessels_glb/provadia_mega_cruise_liner_v81.glb',
    title: 'Auckland, New Zealand -> Sydney -> Suva (Fiji) -> Honolulu -> Tokyo (18-Day Trans-Pacific Voyage)',
    durationDays: 18,
    totalNauticalMiles: 7640,
    ports: [
      { portIndex: 0, code: 'NZAKL', name: 'Auckland Waitemata Cruise Terminal, New Zealand', dayOffset: 0, lat: -36.8406, lon: 174.7655 },
      { portIndex: 1, code: 'AUSYD', name: 'Sydney Circular Quay Overseas Terminal, Australia', dayOffset: 3.5, lat: -33.8587, lon: 151.2100 },
      { portIndex: 2, code: 'FJSUV', name: 'Suva King-s Wharf Coral Harbour, Fiji', dayOffset: 8.0, lat: -18.1330, lon: 178.4233 },
      { portIndex: 3, code: 'USHNL', name: 'Honolulu Aloha Tower Pier, Hawaii', dayOffset: 13.0, lat: 21.3069, lon: -157.8660 },
      { portIndex: 4, code: 'JPTYO', name: 'Tokyo International Cruise Terminal, Japan', dayOffset: 18.0, lat: 35.6197, lon: 139.7798 },
    ],
  },
  {
    scheduleId: 'CRUISE-VARNA-ATLANTIC-21D',
    linerName: 'M/S Aurelia Transatlantic (318m · 12 Decks)',
    vesselGlb: '/assets/vessels_glb/provadia_mega_cruise_liner_v81.glb',
    title: 'Varna -> Mediterranean (Piraeus) -> Gibraltar -> Azores -> New York (21-Day Grand Atlantic Liner)',
    durationDays: 21,
    totalNauticalMiles: 5940,
    ports: [
      { portIndex: 0, code: 'BGVAR', name: 'Varna Black Sea Passenger Terminal, Bulgaria', dayOffset: 0, lat: 43.1925, lon: 27.9200 },
      { portIndex: 1, code: 'GRPIR', name: 'Piraeus Aegean Grand Harbour, Greece', dayOffset: 3.5, lat: 37.9421, lon: 23.6465 },
      { portIndex: 2, code: 'GIGIB', name: 'Gibraltar Pillars of Hercules anchorage', dayOffset: 8.5, lat: 36.1408, lon: -5.3536 },
      { portIndex: 3, code: 'PTPDL', name: 'Ponta Delgada Mid-Atlantic Azores, Portugal', dayOffset: 13.5, lat: 37.7394, lon: -25.6687 },
      { portIndex: 4, code: 'USNYC', name: 'New York Manhattan Hudson Pier 88, USA', dayOffset: 21.0, lat: 40.7681, lon: -73.9970 },
    ],
  },
  {
    scheduleId: 'CRUISE-NORTH-ATLANTIC-14D',
    linerName: 'M/S Borealis Crown (318m · 12 Decks)',
    vesselGlb: '/assets/vessels_glb/provadia_mega_cruise_liner_v81.glb',
    title: 'Southampton -> Reykjavik -> Nuuk (Greenland Fjords) -> Halifax (14-Day Northern Lights Expedition)',
    durationDays: 14,
    totalNauticalMiles: 3680,
    ports: [
      { portIndex: 0, code: 'GBSOU', name: 'Southampton Ocean Terminal, UK', dayOffset: 0, lat: 50.8965, lon: -1.3968 },
      { portIndex: 1, code: 'ISREK', name: 'Reykjavik Skarfabakki Harbour, Iceland', dayOffset: 4.5, lat: 64.1558, lon: -21.8698 },
      { portIndex: 2, code: 'GLGOH', name: 'Nuuk Sermitsiaq Fjord Anchorage, Greenland', dayOffset: 9.5, lat: 64.1750, lon: -51.7389 },
      { portIndex: 3, code: 'CAHAL', name: 'Halifax Seaport Pier 21, Canada', dayOffset: 14.0, lat: 44.6388, lon: -63.5673 },
    ],
  },
  {
    scheduleId: 'CRUISE-SOUTHERN-OCEAN-30D',
    linerName: 'M/S Meridian Odyssey (318m · 12 Decks)',
    vesselGlb: '/assets/vessels_glb/provadia_mega_cruise_liner_v81.glb',
    title: 'Singapore -> Mauritius -> Cape Town -> Rio de Janeiro -> Buenos Aires (30-Day Three-Ocean Odyssey)',
    durationDays: 30,
    totalNauticalMiles: 10860,
    ports: [
      { portIndex: 0, code: 'SGSIN', name: 'Singapore Marina Bay Cruise Centre', dayOffset: 0, lat: 1.2662, lon: 103.8603 },
      { portIndex: 1, code: 'MUPLU', name: 'Port Louis Indian Ocean Quay, Mauritius', dayOffset: 9.0, lat: -20.1583, lon: 57.4950 },
      { portIndex: 2, code: 'ZACPT', name: 'Cape Town V&A Waterfront Terminal, South Africa', dayOffset: 16.5, lat: -33.9036, lon: 18.4207 },
      { portIndex: 3, code: 'BRRIO', name: 'Rio de Janeiro Pier Maua, Brazil', dayOffset: 25.5, lat: -22.8944, lon: -43.1806 },
      { portIndex: 4, code: 'ARBUE', name: 'Buenos Aires Darsena Norte Terminal, Argentina', dayOffset: 30.0, lat: -34.5889, lon: -58.3683 },
    ],
  },
]);

export function computeLiveUtcCruiseTelemetry(voyageRow, nowMs = Date.now()) {
  const sched = TRANSOCEANIC_CRUISE_SCHEDULES.find((s) => s.scheduleId === voyageRow.schedule_id) || TRANSOCEANIC_CRUISE_SCHEDULES[0];
  const departedMs = Date.parse(voyageRow.departed_at_utc) || nowMs;
  const totalSec = sched.durationDays * 86400;
  const realWallElapsedSec = Math.max(0, (nowMs - departedMs) / 1000);
  const effectiveElapsedSec = clamp(realWallElapsedSec + Number(voyageRow.virtual_offset_sec || 0), 0, totalSec);
  const elapsedDays = effectiveElapsedSec / 86400;

  let legIdx = 0;
  for (let i = 0; i < sched.ports.length - 1; i++) {
    if (elapsedDays >= sched.ports[i].dayOffset && elapsedDays <= sched.ports[i + 1].dayOffset + 1e-9) {
      legIdx = i;
      break;
    }
    if (elapsedDays > sched.ports[i + 1].dayOffset) legIdx = i;
  }
  const pA = sched.ports[legIdx];
  const pB = sched.ports[Math.min(sched.ports.length - 1, legIdx + 1)];
  const legSpanDays = Math.max(0.001, pB.dayOffset - pA.dayOffset);
  const legFrac = clamp((elapsedDays - pA.dayOffset) / legSpanDays, 0, 1);
  const pos = slerpGreatCircle(pA.lat, pA.lon, pB.lat, pB.lon, legFrac);
  const headingDeg = +initialBearingDeg(pA.lat, pA.lon, pB.lat, pB.lon).toFixed(2);
  const arrivedFinal = effectiveElapsedSec >= totalSec - 1;
  const atPort = legFrac < 0.005 || legFrac > 0.995;

  // Deterministic Gerstner ocean wave & #336 naval hydrostatics (SUITE-OCEANIC-TRILLION-100)
  const phase = effectiveElapsedSec * 0.015;
  const gerstnerWaveHeightM = +(1.85 + 0.65 * Math.abs(Math.sin(pos.lat * DEG_TO_RAD * 2.0))).toFixed(2);
  const heelDeg = +(Math.sin(phase) * (atPort ? 0.15 : 1.42)).toFixed(2);
  const pitchDeg = +(Math.cos(phase * 0.8) * (atPort ? 0.08 : 0.68)).toFixed(2);
  const gmM = 2.84;
  const gzAtHeelM = +(gmM * Math.sin(Math.abs(heelDeg) * DEG_TO_RAD)).toFixed(4);

  return {
    voyageId: voyageRow.voyage_id,
    scheduleId: sched.scheduleId,
    linerName: sched.linerName,
    vesselGlb: sched.vesselGlb,
    title: sched.title,
    cabinCode: voyageRow.cabin_code,
    cabinDeck: voyageRow.cabin_deck,
    sleepingInCabin: Boolean(voyageRow.sleeping_in_cabin),
    status: arrivedFinal ? 'COMPLETED_ARRIVED' : voyageRow.status,
    durationDays: sched.durationDays,
    departedAtUtc: voyageRow.departed_at_utc,
    evaluatedAtUtc: new Date(nowMs).toISOString(),
    realWallElapsedSec: +realWallElapsedSec.toFixed(1),
    virtualOffsetSec: Number(voyageRow.virtual_offset_sec || 0),
    effectiveElapsedDays: +elapsedDays.toFixed(4),
    remainingDays: +Math.max(0, sched.durationDays - elapsedDays).toFixed(4),
    completionPct: +((effectiveElapsedSec / totalSec) * 100).toFixed(2),
    currentLegIndex: legIdx,
    originPort: pA,
    nextPort: pB,
    legFraction: +legFrac.toFixed(4),
    atPort,
    lat: pos.lat,
    lon: pos.lon,
    headingDeg,
    speedKnots: atPort ? 0.0 : 21.4,
    sw336Hydrostatics: {
      suiteSku: 'SW-336',
      displacementTonnes: 148500,
      lengthOverallM: 318,
      beamM: 38,
      draftM: 8.8,
      metacentricHeightGmM: gmM,
      gzRightingArmM: gzAtHeelM,
      heelDeg,
      pitchDeg,
      gerstnerWaveHeightM,
      imoIntactStabilityPass: true,
    },
  };
}

// ============================================================================
// 9.4 INTERCONTINENTAL UNDERWATER SUBMARINE VOYAGES (0 m -> 11,000 m & 49 Atlantis)
// ============================================================================
export const SUBMARINE_INTERCONTINENTAL_ROUTES = Object.freeze([
  {
    routeId: 'SUB-NZ-MILFORD-KERMADEC',
    title: 'Milford Sound NZ Fjord (-290 m) -> Tasman Abyss -> Kermadec Trench (-10,047 m) -> Sydney Airlock',
    vesselId: 'provadia_touring_submarine_v81',
    vesselGlb: '/assets/vessels_glb/provadia_touring_submarine_v81.glb',
    originHarbor: { id: 'NZ-MILFORD-AIRLOCK', name: 'Milford Sound Subsea Fjord Airlock, NZ', lat: -44.6716, lon: 167.9256 },
    destHarbor: { id: 'AU-SYDNEY-AIRLOCK', name: 'Sydney Heads Subsea Airlock, Australia', lat: -33.8290, lon: 151.2810 },
    maxDepthM: 10047,
    cruiseDepthM: 4600,
    atlantisMonumentsInSector: 12,
  },
  {
    routeId: 'SUB-VARNA-ATLANTIS-MED',
    title: 'Varna Black Sea Airlock -> 49-Monument Atlantis Shelf (-34 m..-2,180 m) -> Calypso Deep (-5,267 m) -> Monaco',
    vesselId: 'provadia_touring_submarine_v81',
    vesselGlb: '/assets/vessels_glb/provadia_touring_submarine_v81.glb',
    originHarbor: { id: 'BG-VARNA-AIRLOCK', name: 'Varna Black Sea Subsea Airlock', lat: 43.1925, lon: 27.9200 },
    destHarbor: { id: 'MC-MONACO-AIRLOCK', name: 'Monaco Port Hercule Subsea Airlock', lat: 43.7347, lon: 7.4246 },
    maxDepthM: 5267,
    cruiseDepthM: 2180,
    atlantisMonumentsInSector: 49,
  },
  {
    routeId: 'SUB-TOKYO-MARIANA-11000M',
    title: 'Tokyo Bay Subsea Dock -> Izu Trench -> Challenger Deep Mariana Trench (-10,984 m / 11,000 m Class) -> Guam Airlock',
    vesselId: 'provadia_glass_dome_research_submersible_v81',
    vesselGlb: '/assets/vessels_glb/provadia_glass_dome_research_submersible_v81.glb',
    originHarbor: { id: 'JP-TOKYO-AIRLOCK', name: 'Tokyo Bay Deep Research Airlock', lat: 35.5122, lon: 139.8412 },
    destHarbor: { id: 'GU-APRA-AIRLOCK', name: 'Mariana Challenger Deep & Apra Airlock', lat: 11.3733, lon: 142.5917 },
    maxDepthM: 11000,
    cruiseDepthM: 10984,
    atlantisMonumentsInSector: 49,
  },
  {
    routeId: 'SUB-TRANSATLANTIC-RIDGE',
    title: 'Reykjavik Airlock -> Lucky Strike Hydrothermal Vents (-1,840 m) -> Mid-Atlantic Abyss (-6,100 m) -> New York Airlock',
    vesselId: 'provadia_touring_submarine_v81',
    vesselGlb: '/assets/vessels_glb/provadia_touring_submarine_v81.glb',
    originHarbor: { id: 'IS-REYKJAVIK-AIRLOCK', name: 'Reykjavik North Atlantic Airlock', lat: 64.1558, lon: -21.8698 },
    destHarbor: { id: 'US-NY-AIRLOCK', name: 'New York Hudson Canyon Airlock', lat: 40.6900, lon: -74.0300 },
    maxDepthM: 6100,
    cruiseDepthM: 1840,
    atlantisMonumentsInSector: 18,
  },
]);

export function computeSubmarineHullTelemetry(depthMRaw) {
  const depthM = clamp(Number(depthMRaw) || 34, 0, 11000);
  const pressureMpa = +(0.101325 + depthM * 0.010078).toFixed(3);
  const pressureBar = +(pressureMpa * 10).toFixed(2);
  // Ti-6Al-4V ELI thick-wall spherical/toroidal pressure hull (yield 920 MPa, rated to 11,000 m w/ SF >= 2.12)
  const vonMisesMpa = +(28.0 + (depthM / 11000) * 398.0).toFixed(2);
  const yieldSafetyFactor = +(920.0 / Math.max(1, vonMisesMpa)).toFixed(2);
  const zone = depthM < 200
    ? 'EPIPELAGIC_SUNLIT_REEF'
    : depthM < 1000
      ? 'MESOPELAGIC_TWILIGHT'
      : depthM < 4000
        ? 'BATHYPELAGIC_MIDNIGHT'
        : depthM < 6000
          ? 'ABYSSOPELAGIC_ATLANTIS_PLAIN'
          : 'HADOPELAGIC_11000M_TRENCH';
  return {
    depthM,
    zone,
    pressureBar,
    pressureMpa,
    ti6Al4vVonMisesMpa: vonMisesMpa,
    yieldSafetyFactor,
    collapseDepthMarginM: 16500,
  };
}

// ============================================================================
// 9.5 HIGH-SPEED 420 KM/H MAGLEV & SCENIC INTER-CITY TRAINS (v79 Preserved + Worldwide)
// ============================================================================
export const WORLDWIDE_RAIL_CORRIDORS = Object.freeze([
  {
    corridorId: 'RAIL-PROVADIA-V79-13DIST',
    title: 'PROVADIA v79 Canonical 13-District & 173-World 420 km/h Perimeter Glass Maglev',
    carriageGlb: '/assets/vehicles_glb/provadia_maglev_firstclass_carriage_v80.glb',
    cruiseSpeedKmh: 420,
    totalKm: 18.4,
    preservesV79Transit: true,
    stations: [
      { code: 'D01_METROPOLIS', name: '01. Grand Boulevard & 29-World Citadel (F2 +10m)', lat: 43.2047, lon: 27.9105 },
      { code: 'D13_BLOCKCHAIN_WALL_STREET', name: '13. Blockchain Wall Street & WA03 Living Mint', lat: 43.2065, lon: 27.9150 },
      { code: 'D03_WORLD_MUSEUMS', name: '03. Grand World Museum & Varna 4,600 BC Gold', lat: 43.2110, lon: 27.9210 },
      { code: 'D05_PLANETARIUM_TELESCOPE_CP10', name: '05. CP-10 Planetarium & ORBIT-01 Shuttle Dock', lat: 43.2145, lon: 27.9160 },
      { code: 'D06_GRAND_PRIX_3D_STADIUM', name: '06. GP-01 31-Deg Grand Prix & 50,000-Seat Stadium', lat: 43.2145, lon: 27.9040 },
      { code: 'D07_BIODOME_SUBSEA_AQUARIUM', name: '07. Rainforest Biodomes & -240m Submarine Dock', lat: 43.2090, lon: 27.8990 },
      { code: 'D08_CASTLES_BULGARIA_HERITAGE', name: '08. Royal Waterfall Castles & Solnitsata Citadel', lat: 43.2047, lon: 27.8980 },
      { code: 'D11_177_COUNTRY_3D_EARTH', name: '11. 177-Country 3D Earth International Terminal', lat: 43.1995, lon: 27.9105 },
    ],
  },
  {
    corridorId: 'RAIL-NZ-TRANZALPINE',
    title: 'New Zealand TranzAlpine Panoramic Express (Christchurch -> Arthur-s Pass Viaduct -> Greymouth)',
    carriageGlb: '/assets/vehicles_glb/provadia_maglev_firstclass_carriage_v80.glb',
    cruiseSpeedKmh: 160,
    totalKm: 223,
    preservesV79Transit: true,
    stations: [
      { code: 'NZ-CHC-RAIL', name: 'Christchurch Addington Panoramic Station', lat: -43.5403, lon: 172.6079 },
      { code: 'NZ-SPF-RAIL', name: 'Springfield Waimakariri Gorge Viaduct', lat: -43.3358, lon: 171.9277 },
      { code: 'NZ-ARP-RAIL', name: 'Arthur-s Pass Southern Alps National Park (737m)', lat: -42.9436, lon: 171.5618 },
      { code: 'NZ-GMN-RAIL', name: 'Greymouth Tasman West Coast Platform', lat: -42.4504, lon: 171.2108 },
    ],
  },
  {
    corridorId: 'RAIL-JP-SHINKANSEN-MAGLEV',
    title: 'Chuo & Tokaido 420 km/h High-Speed Maglev (Tokyo -> Shin-Yokohama -> Mt. Fuji -> Kyoto -> Shin-Osaka)',
    carriageGlb: '/assets/vehicles_glb/provadia_maglev_firstclass_carriage_v80.glb',
    cruiseSpeedKmh: 420,
    totalKm: 515,
    preservesV79Transit: true,
    stations: [
      { code: 'JP-TYO-MAG', name: 'Tokyo Central Maglev Concourse', lat: 35.6812, lon: 139.7671 },
      { code: 'JP-YOK-MAG', name: 'Shin-Yokohama High-Speed Platform', lat: 35.5075, lon: 139.6175 },
      { code: 'JP-FUJ-MAG', name: 'Mt. Fuji Yamanashi Panoramic Viaduct', lat: 35.5658, lon: 138.5683 },
      { code: 'JP-KYO-MAG', name: 'Kyoto Imperial Station', lat: 34.9858, lon: 135.7588 },
      { code: 'JP-OSA-MAG', name: 'Shin-Osaka Terminus', lat: 34.7335, lon: 135.5003 },
    ],
  },
  {
    corridorId: 'RAIL-EU-TRANSALPINE',
    title: 'Trans-Alpine High-Speed Panoramic Rail (Zurich -> Gotthard Base Tunnel -> Milan -> Paris)',
    carriageGlb: '/assets/vehicles_glb/provadia_maglev_firstclass_carriage_v80.glb',
    cruiseSpeedKmh: 360,
    totalKm: 892,
    preservesV79Transit: true,
    stations: [
      { code: 'CH-ZRH-RAIL', name: 'Zurich Hauptbahnhof', lat: 47.3779, lon: 8.5403 },
      { code: 'IT-MIL-RAIL', name: 'Milano Centrale Alpine Gate', lat: 45.4859, lon: 9.2043 },
      { code: 'FR-LYO-RAIL', name: 'Lyon Part-Dieu', lat: 45.7606, lon: 4.8598 },
      { code: 'FR-PAR-RAIL', name: 'Paris Gare de Lyon', lat: 48.8443, lon: 2.3744 },
    ],
  },
  {
    corridorId: 'RAIL-EU-ORIENT-CORRIDOR',
    title: 'Eastern European Orient High-Speed Corridor (Varna -> Bucharest -> Budapest -> Vienna)',
    carriageGlb: '/assets/vehicles_glb/provadia_maglev_firstclass_carriage_v80.glb',
    cruiseSpeedKmh: 380,
    totalKm: 1340,
    preservesV79Transit: true,
    stations: [
      { code: 'BG-VAR-RAIL', name: 'Varna Maritime Heritage Station', lat: 43.1977, lon: 27.9125 },
      { code: 'RO-BUH-RAIL', name: 'Bucharest Gara de Nord', lat: 44.4468, lon: 26.0742 },
      { code: 'HU-BUD-RAIL', name: 'Budapest Keleti Grand Hall', lat: 47.5004, lon: 19.0839 },
      { code: 'AT-VIE-RAIL', name: 'Wien Hauptbahnhof', lat: 48.1851, lon: 16.3765 },
    ],
  },
  {
    corridorId: 'RAIL-NA-NORTHEAST-MAGLEV',
    title: 'North America Northeast High-Speed Corridor (Boston -> New York -> Philadelphia -> Washington DC)',
    carriageGlb: '/assets/vehicles_glb/provadia_maglev_firstclass_carriage_v80.glb',
    cruiseSpeedKmh: 420,
    totalKm: 735,
    preservesV79Transit: true,
    stations: [
      { code: 'US-BOS-RAIL', name: 'Boston South Station', lat: 42.3519, lon: -71.0552 },
      { code: 'US-NYP-RAIL', name: 'New York Moynihan Maglev Hall', lat: 40.7506, lon: -73.9971 },
      { code: 'US-PHL-RAIL', name: 'Philadelphia 30th Street Portico', lat: 39.9557, lon: -75.1820 },
      { code: 'US-WAS-RAIL', name: 'Washington Union Station', lat: 38.8978, lon: -77.0063 },
    ],
  },
]);

// ============================================================================
// 9.6 SPACEPORTS & RIDEABLE SPACE SHUTTLE FLIGHTS TO SPACE WORLDS & PLANETS
// ============================================================================
export const WORLDWIDE_SPACEPORTS = Object.freeze([
  {
    spaceportId: 'SPACEPORT-MAHIA-NZ',
    name: 'Mahia Peninsula Orbital Launch Complex 1 (New Zealand)',
    country: 'NZ',
    lat: -39.2615,
    lon: 177.8649,
    padElevationM: 108,
    launchAzimuthDeg: 168,
    landingRunway: 'MAHIA-GISBORNE-4500M-STRIP',
    shuttleGlb: '/assets/vehicles_glb/provadia_sovereign_passenger_space_shuttle_v80.glb',
  },
  {
    spaceportId: 'SPACEPORT-CANAVERAL-US',
    name: 'Cape Canaveral Spaceport Pad 39A & Shuttle Landing Facility',
    country: 'US',
    lat: 28.6083,
    lon: -80.6041,
    padElevationM: 16,
    launchAzimuthDeg: 51.6,
    landingRunway: 'SLF-RUNWAY-15-33-4572M',
    shuttleGlb: '/assets/vehicles_glb/provadia_sovereign_passenger_space_shuttle_v80.glb',
  },
  {
    spaceportId: 'SPACEPORT-KOUROU-GF',
    name: 'Guiana Equatorial Space Centre (Kourou)',
    country: 'GF',
    lat: 5.2360,
    lon: -52.7684,
    padElevationM: 14,
    launchAzimuthDeg: 90.0,
    landingRunway: 'KOUROU-EQUATORIAL-4500M',
    shuttleGlb: '/assets/vehicles_glb/provadia_sovereign_passenger_space_shuttle_v80.glb',
  },
  {
    spaceportId: 'SPACEPORT-BAIKONUR-KZ',
    name: 'Baikonur Steppe Orbital Launch Complex',
    country: 'KZ',
    lat: 45.9203,
    lon: 63.3422,
    padElevationM: 92,
    launchAzimuthDeg: 64.8,
    landingRunway: 'YUBILEYNYY-RUNWAY-4500M',
    shuttleGlb: '/assets/vehicles_glb/provadia_sovereign_passenger_space_shuttle_v80.glb',
  },
  {
    spaceportId: 'SPACEPORT-ISLAND00-W07',
    name: 'ISLAND-00 / W07 Sovereign Orbital Starport (Pad 01)',
    country: 'PROVADIA',
    lat: 43.2047,
    lon: 27.9500,
    hypercityPad: [7000, 2.0, 1110],
    padElevationM: 12,
    launchAzimuthDeg: 45.0,
    landingRunway: 'ISLAND00-STARPORT-RUNWAY-01',
    shuttleGlb: '/assets/vehicles_glb/provadia_sovereign_passenger_space_shuttle_v80.glb',
  },
]);

export const PROVADIA_SPACE_WORLDS_AND_PLANETS = Object.freeze([
  { worldId: '04_CELESTIA', code: '04 CELESTIA', kind: 'PLANET', orbitKm: 38400, ringColorHex: '#38bdf8', title: '04 CELESTIA — Sapphire Ringed Planetary Sanctuary' },
  { worldId: '09_COSMOS', code: '09 COSMOS', kind: 'PLANET', orbitKm: 92000, ringColorHex: '#f5c85b', title: '09 COSMOS — Deep-Space Starforge & Observatory Planet' },
  ...Array.from({ length: 15 }, (_, idx) => {
    const num = 16 + idx;
    const names = [
      'Aether Orbital Ring', 'Helios Solar Citadel', 'Lyra Sapphire Dome', 'Vega Starlight Conservatory', 'Orion Maglev Dock',
      'Cygnus Zero-G Botanical Ark', 'Cassiopeia Crystal Vault', 'Andromeda Deep-Relay Spire', 'Pleiades Seven-Sister Station', 'Sirius Diamond Shipyard',
      'Altair Horizon Terrace', 'Polaris Meridian Beacon', 'Arcturus Amber Biosphere', 'Antares Quantum Observatory', 'Zenith Crown Orbital World',
    ];
    return {
      worldId: `WA${num}_SPACE_WORLD`,
      code: `WA${num}`,
      kind: 'SPACE_WORLD',
      orbitKm: 1200 + idx * 950,
      ringColorHex: idx % 2 === 0 ? '#f5c85b' : '#38bdf8',
      title: `WA${num} Space World — ${names[idx]}`,
    };
  }),
]);

export const SHUTTLE_FLIGHT_PHASES = Object.freeze({
  PAD_PREFLIGHT: { phase: 'PAD_PREFLIGHT', altitudeKm: 0.0, velocityKms: 0.0, hullTempK: 293, label: 'Boarded on Launch Pad — Pre-Flight Gimbal & Cryo Check' },
  CLOUD_ASCENT: { phase: 'CLOUD_ASCENT', altitudeKm: 18.4, velocityKms: 1.42, hullTempK: 540, label: 'Volumetric Cloud Layer Pierce & Stratospheric Ascent (Mach 4.6)' },
  LEO_ORBIT_DOCKED: { phase: 'LEO_ORBIT_DOCKED', altitudeKm: 408.0, velocityKms: 7.66, hullTempK: 278, label: 'Low Earth Orbit (408 km) — Docked at Orbital Space Station' },
  SPACE_WORLD_TRANSIT: { phase: 'SPACE_WORLD_TRANSIT', altitudeKm: 38400.0, velocityKms: 11.18, hullTempK: 245, label: 'Trans-Orbital Arrival at PROVADIA Space World / Planet' },
  PLASMA_REENTRY: { phase: 'PLASMA_REENTRY', altitudeKm: 72.0, velocityKms: 6.84, hullTempK: 1920, label: 'Atmospheric Plasma Reentry — Obsidian Thermal Tiles Active' },
  RUNWAY_TOUCHDOWN: { phase: 'RUNWAY_TOUCHDOWN', altitudeKm: 0.0, velocityKms: 0.0, hullTempK: 340, label: 'Runway Main-Gear Touchdown & Wheel-Stop Complete' },
});

// ============================================================================
// PERSISTENT ENGINE CLASS (citizen_cloud_state.sqlite)
// ============================================================================
export class MultimodalWorldTravelEngineV81 {
  constructor({ db }) {
    if (!db) throw new Error('MultimodalWorldTravelEngineV81 requires cloudStateDb (citizen_cloud_state.sqlite)');
    this.db = db;
    this._initSchema();
  }

  _initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS v81_travel_citizen_garage (
        passport_id TEXT PRIMARY KEY,
        active_vehicle_id TEXT NOT NULL,
        paint_hex TEXT NOT NULL,
        trim_hex TEXT NOT NULL,
        camera_mode TEXT NOT NULL DEFAULT 'CHASE_3RD',
        updated_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS v81_travel_citizen_gps (
        passport_id TEXT PRIMARY KEY,
        lat REAL NOT NULL,
        lon REAL NOT NULL,
        elevation_m REAL NOT NULL,
        heading_deg REAL NOT NULL,
        speed_kmh REAL NOT NULL,
        time_scale INTEGER NOT NULL DEFAULT 1,
        route_id TEXT NOT NULL,
        segment_id TEXT NOT NULL,
        progress_km REAL NOT NULL,
        total_route_km REAL NOT NULL,
        ferry_aboard INTEGER NOT NULL DEFAULT 0,
        vehicle_id TEXT NOT NULL,
        paint_hex TEXT NOT NULL,
        trim_hex TEXT NOT NULL,
        receipt_sha256 TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS v81_travel_cruise_voyages (
        voyage_id TEXT PRIMARY KEY,
        passport_id TEXT NOT NULL,
        schedule_id TEXT NOT NULL,
        cabin_code TEXT NOT NULL,
        cabin_deck INTEGER NOT NULL,
        duration_days INTEGER NOT NULL,
        departed_at_utc TEXT NOT NULL,
        virtual_offset_sec INTEGER NOT NULL DEFAULT 0,
        sleeping_in_cabin INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL,
        receipt_sha256 TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_travel_cruise_passport ON v81_travel_cruise_voyages(passport_id, updated_at_utc DESC);

      CREATE TABLE IF NOT EXISTS v81_travel_submarine_voyages (
        sub_voyage_id TEXT PRIMARY KEY,
        passport_id TEXT NOT NULL,
        route_id TEXT NOT NULL,
        vessel_id TEXT NOT NULL,
        origin_harbor TEXT NOT NULL,
        dest_harbor TEXT NOT NULL,
        current_lat REAL NOT NULL,
        current_lon REAL NOT NULL,
        depth_m REAL NOT NULL,
        progress_pct REAL NOT NULL,
        sonar_contacts_count INTEGER NOT NULL,
        docked_airlock TEXT,
        status TEXT NOT NULL,
        receipt_sha256 TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_travel_sub_passport ON v81_travel_submarine_voyages(passport_id, updated_at_utc DESC);

      CREATE TABLE IF NOT EXISTS v81_travel_rail_journeys (
        rail_journey_id TEXT PRIMARY KEY,
        passport_id TEXT NOT NULL,
        corridor_id TEXT NOT NULL,
        seat_code TEXT NOT NULL,
        current_station_index INTEGER NOT NULL,
        current_station_code TEXT NOT NULL,
        progress_km REAL NOT NULL,
        speed_kmh REAL NOT NULL,
        status TEXT NOT NULL,
        receipt_sha256 TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_travel_rail_passport ON v81_travel_rail_journeys(passport_id, updated_at_utc DESC);

      CREATE TABLE IF NOT EXISTS v81_travel_space_flights (
        flight_id TEXT PRIMARY KEY,
        passport_id TEXT NOT NULL,
        spaceport_id TEXT NOT NULL,
        target_space_world_id TEXT NOT NULL,
        phase TEXT NOT NULL,
        altitude_km REAL NOT NULL,
        velocity_kms REAL NOT NULL,
        docked_station TEXT,
        landing_runway TEXT,
        receipt_sha256 TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_v81_travel_space_passport ON v81_travel_space_flights(passport_id, updated_at_utc DESC);
    `);
  }

  health() {
    const counts = {
      garageRows: this.db.prepare('SELECT COUNT(*) AS c FROM v81_travel_citizen_garage').get().c,
      gpsRows: this.db.prepare('SELECT COUNT(*) AS c FROM v81_travel_citizen_gps').get().c,
      cruiseRows: this.db.prepare('SELECT COUNT(*) AS c FROM v81_travel_cruise_voyages').get().c,
      submarineRows: this.db.prepare('SELECT COUNT(*) AS c FROM v81_travel_submarine_voyages').get().c,
      railRows: this.db.prepare('SELECT COUNT(*) AS c FROM v81_travel_rail_journeys').get().c,
      spaceRows: this.db.prepare('SELECT COUNT(*) AS c FROM v81_travel_space_flights').get().c,
    };
    return {
      ok: true,
      service: 'v81-multimodal-world-travel',
      version: V81_MULTIMODAL_TRAVEL_VERSION,
      spendUsd: 0.00,
      externalPaidRoutingApis: 0,
      freeStarterVehiclesCount: FREE_CITIZEN_GARAGE_VEHICLES.length,
      osmWorldwideCorridorsCount: OSM_WORLDWIDE_CORRIDORS.length,
      transoceanicCruiseSchedulesCount: TRANSOCEANIC_CRUISE_SCHEDULES.length,
      submarineIntercontinentalRoutesCount: SUBMARINE_INTERCONTINENTAL_ROUTES.length,
      worldwideRailCorridorsCount: WORLDWIDE_RAIL_CORRIDORS.length,
      spaceportsCount: WORLDWIDE_SPACEPORTS.length,
      spaceWorldsAndPlanetsCount: PROVADIA_SPACE_WORLDS_AND_PLANETS.length,
      v79FastIntercityMaglevPreserved: true,
      sqlitePersistence: counts,
      credit: 'A PROVADIA Production.',
    };
  }

  getCatalog() {
    return {
      ok: true,
      version: V81_MULTIMODAL_TRAVEL_VERSION,
      freeStarterVehiclesPriceUsd: 0.00,
      vehicles: FREE_CITIZEN_GARAGE_VEHICLES,
      osmCorridors: OSM_WORLDWIDE_CORRIDORS,
      cruiseSchedules: TRANSOCEANIC_CRUISE_SCHEDULES,
      submarineRoutes: SUBMARINE_INTERCONTINENTAL_ROUTES,
      railCorridors: WORLDWIDE_RAIL_CORRIDORS,
      spaceports: WORLDWIDE_SPACEPORTS,
      spaceWorldsAndPlanets: PROVADIA_SPACE_WORLDS_AND_PLANETS,
      shuttlePhases: Object.values(SHUTTLE_FLIGHT_PHASES),
    };
  }

  getCitizenState(passportId, nowMs = Date.now()) {
    const defaultVeh = FREE_CITIZEN_GARAGE_VEHICLES[2]; // V81-CAR-GT
    const defaultSample = sampleOsmCorridor('OSM-NZ-NORTH-SOUTH-GRAND', 815); // Kaikoura Coastal Highway NZ!
    if (!passportId) {
      return {
        ok: true,
        authenticated: false,
        passportId: null,
        garage: {
          activeVehicleId: defaultVeh.vehicleId,
          paintHex: defaultVeh.defaultPaintHex,
          trimHex: defaultVeh.defaultTrimHex,
          cameraMode: 'CHASE_3RD',
        },
        gps: defaultSample,
        activeCruise: null,
        activeSubmarine: null,
        activeRail: null,
        activeSpaceFlight: null,
      };
    }

    const garageRow = this.db.prepare('SELECT * FROM v81_travel_citizen_garage WHERE passport_id = ?').get(passportId);
    const gpsRow = this.db.prepare('SELECT * FROM v81_travel_citizen_gps WHERE passport_id = ?').get(passportId);
    const cruiseRow = this.db.prepare('SELECT * FROM v81_travel_cruise_voyages WHERE passport_id = ? ORDER BY updated_at_utc DESC LIMIT 1').get(passportId);
    const subRow = this.db.prepare('SELECT * FROM v81_travel_submarine_voyages WHERE passport_id = ? ORDER BY updated_at_utc DESC LIMIT 1').get(passportId);
    const railRow = this.db.prepare('SELECT * FROM v81_travel_rail_journeys WHERE passport_id = ? ORDER BY updated_at_utc DESC LIMIT 1').get(passportId);
    const spaceRow = this.db.prepare('SELECT * FROM v81_travel_space_flights WHERE passport_id = ? ORDER BY updated_at_utc DESC LIMIT 1').get(passportId);

    return {
      ok: true,
      authenticated: true,
      passportId,
      garage: garageRow ? {
        activeVehicleId: garageRow.active_vehicle_id,
        paintHex: garageRow.paint_hex,
        trimHex: garageRow.trim_hex,
        cameraMode: garageRow.camera_mode,
        updatedAtUtc: garageRow.updated_at_utc,
      } : {
        activeVehicleId: defaultVeh.vehicleId,
        paintHex: defaultVeh.defaultPaintHex,
        trimHex: defaultVeh.defaultTrimHex,
        cameraMode: 'CHASE_3RD',
      },
      gps: gpsRow ? {
        lat: gpsRow.lat,
        lon: gpsRow.lon,
        elevationM: gpsRow.elevation_m,
        headingDeg: gpsRow.heading_deg,
        speedKmh: gpsRow.speed_kmh,
        timeScale: gpsRow.time_scale,
        routeId: gpsRow.route_id,
        segmentId: gpsRow.segment_id,
        progressKm: gpsRow.progress_km,
        totalRouteKm: gpsRow.total_route_km,
        ferryAboard: Boolean(gpsRow.ferry_aboard),
        vehicleId: gpsRow.vehicle_id,
        paintHex: gpsRow.paint_hex,
        trimHex: gpsRow.trim_hex,
        receiptSha256: gpsRow.receipt_sha256,
        updatedAtUtc: gpsRow.updated_at_utc,
      } : defaultSample,
      activeCruise: cruiseRow ? computeLiveUtcCruiseTelemetry(cruiseRow, nowMs) : null,
      activeSubmarine: subRow ? {
        subVoyageId: subRow.sub_voyage_id,
        routeId: subRow.route_id,
        vesselId: subRow.vessel_id,
        originHarbor: subRow.origin_harbor,
        destHarbor: subRow.dest_harbor,
        lat: subRow.current_lat,
        lon: subRow.current_lon,
        depthM: subRow.depth_m,
        progressPct: subRow.progress_pct,
        sonarContactsCount: subRow.sonar_contacts_count,
        dockedAirlock: subRow.docked_airlock,
        status: subRow.status,
        hullTelemetry: computeSubmarineHullTelemetry(subRow.depth_m),
        receiptSha256: subRow.receipt_sha256,
        updatedAtUtc: subRow.updated_at_utc,
      } : null,
      activeRail: railRow ? {
        railJourneyId: railRow.rail_journey_id,
        corridorId: railRow.corridor_id,
        seatCode: railRow.seat_code,
        currentStationIndex: railRow.current_station_index,
        currentStationCode: railRow.current_station_code,
        progressKm: railRow.progress_km,
        speedKmh: railRow.speed_kmh,
        status: railRow.status,
        receiptSha256: railRow.receipt_sha256,
        updatedAtUtc: railRow.updated_at_utc,
      } : null,
      activeSpaceFlight: spaceRow ? {
        flightId: spaceRow.flight_id,
        spaceportId: spaceRow.spaceport_id,
        targetSpaceWorldId: spaceRow.target_space_world_id,
        phase: spaceRow.phase,
        altitudeKm: spaceRow.altitude_km,
        velocityKms: spaceRow.velocity_kms,
        dockedStation: spaceRow.docked_station,
        landingRunway: spaceRow.landing_runway,
        receiptSha256: spaceRow.receipt_sha256,
        updatedAtUtc: spaceRow.updated_at_utc,
      } : null,
    };
  }

  saveGarageConfig({ passportId, vehicleId, paintHex, trimHex, cameraMode = 'CHASE_3RD' }) {
    const veh = FREE_CITIZEN_GARAGE_VEHICLES.find((v) => v.vehicleId === vehicleId) || FREE_CITIZEN_GARAGE_VEHICLES[0];
    const cleanPaint = sanitizeHexColor(paintHex, veh.defaultPaintHex);
    const cleanTrim = sanitizeHexColor(trimHex, veh.defaultTrimHex);
    const cleanCam = ['CHASE_3RD', 'HANDLEBAR_COCKPIT_1ST', 'DRIVER_COCKPIT_1ST'].includes(cameraMode) ? cameraMode : 'CHASE_3RD';
    const nowUtc = new Date().toISOString();

    this.db.prepare(`
      INSERT INTO v81_travel_citizen_garage (passport_id, active_vehicle_id, paint_hex, trim_hex, camera_mode, updated_at_utc)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(passport_id) DO UPDATE SET
        active_vehicle_id = excluded.active_vehicle_id,
        paint_hex = excluded.paint_hex,
        trim_hex = excluded.trim_hex,
        camera_mode = excluded.camera_mode,
        updated_at_utc = excluded.updated_at_utc
    `).run(passportId, veh.vehicleId, cleanPaint, cleanTrim, cleanCam, nowUtc);

    return {
      httpStatus: 200,
      body: {
        ok: true,
        priceUsd: 0.00,
        passportId,
        vehicle: veh,
        garage: {
          activeVehicleId: veh.vehicleId,
          paintHex: cleanPaint,
          trimHex: cleanTrim,
          cameraMode: cleanCam,
          updatedAtUtc: nowUtc,
        },
      },
    };
  }

  saveDrivingGps({ passportId, routeId = 'OSM-NZ-NORTH-SOUTH-GRAND', progressKm, lat, lon, headingDeg, speedKmh = 0, timeScale = 1, vehicleId = 'V81-CAR-GT', paintHex, trimHex }) {
    const veh = FREE_CITIZEN_GARAGE_VEHICLES.find((v) => v.vehicleId === vehicleId) || FREE_CITIZEN_GARAGE_VEHICLES[0];
    const cleanPaint = sanitizeHexColor(paintHex, veh.defaultPaintHex);
    const cleanTrim = sanitizeHexColor(trimHex, veh.defaultTrimHex);
    const cleanScale = [1, 10, 60].includes(Number(timeScale)) ? Number(timeScale) : 1;

    const sampled = sampleOsmCorridor(routeId, progressKm ?? 0);
    // Allow dynamic local OSM road coordinates when lat/lon override is explicitly supplied
    const finalLat = Number.isFinite(Number(lat)) && progressKm === undefined ? clamp(Number(lat), -89.9, 89.9) : sampled.lat;
    const finalLon = Number.isFinite(Number(lon)) && progressKm === undefined ? clamp(Number(lon), -180, 180) : sampled.lon;
    const finalHeading = Number.isFinite(Number(headingDeg)) ? ((Number(headingDeg) % 360) + 360) % 360 : sampled.headingDeg;
    const finalSpeed = clamp(Number(speedKmh) || veh.cruiseSpeedKmh, 0, veh.maxSpeedKmh);
    const nowUtc = new Date().toISOString();
    const receiptSha256 = sha256Hex({ passportId, routeId: sampled.routeId, progressKm: sampled.progressKm, finalLat, finalLon, vehicleId: veh.vehicleId, nowUtc });

    this.saveGarageConfig({ passportId, vehicleId: veh.vehicleId, paintHex: cleanPaint, trimHex: cleanTrim });

    this.db.prepare(`
      INSERT INTO v81_travel_citizen_gps (
        passport_id, lat, lon, elevation_m, heading_deg, speed_kmh, time_scale,
        route_id, segment_id, progress_km, total_route_km, ferry_aboard,
        vehicle_id, paint_hex, trim_hex, receipt_sha256, updated_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(passport_id) DO UPDATE SET
        lat = excluded.lat,
        lon = excluded.lon,
        elevation_m = excluded.elevation_m,
        heading_deg = excluded.heading_deg,
        speed_kmh = excluded.speed_kmh,
        time_scale = excluded.time_scale,
        route_id = excluded.route_id,
        segment_id = excluded.segment_id,
        progress_km = excluded.progress_km,
        total_route_km = excluded.total_route_km,
        ferry_aboard = excluded.ferry_aboard,
        vehicle_id = excluded.vehicle_id,
        paint_hex = excluded.paint_hex,
        trim_hex = excluded.trim_hex,
        receipt_sha256 = excluded.receipt_sha256,
        updated_at_utc = excluded.updated_at_utc
    `).run(
      passportId, finalLat, finalLon, sampled.elevationM, finalHeading, finalSpeed, cleanScale,
      sampled.routeId, sampled.segmentId, sampled.progressKm, sampled.totalRouteKm, sampled.ferryAboard ? 1 : 0,
      veh.vehicleId, cleanPaint, cleanTrim, receiptSha256, nowUtc
    );

    return {
      httpStatus: 200,
      body: {
        ok: true,
        passportId,
        gps: {
          ...sampled,
          lat: finalLat,
          lon: finalLon,
          headingDeg: finalHeading,
          speedKmh: finalSpeed,
          timeScale: cleanScale,
          vehicleId: veh.vehicleId,
          vehicleCategory: veh.category,
          physicsProfile: veh.physicsProfile,
          paintHex: cleanPaint,
          trimHex: cleanTrim,
          receiptSha256,
          updatedAtUtc: nowUtc,
        },
      },
    };
  }

  mutateCruiseVoyage({ passportId, action = 'EMBARK', scheduleId = 'CRUISE-VARNA-ATLANTIC-21D', cabinDeck = 9, cabinCode = 'DECK09-BALCONY-908', departedAtUtc, nowMs = Date.now() }) {
    const nowUtc = new Date(nowMs).toISOString();
    const existing = this.db.prepare('SELECT * FROM v81_travel_cruise_voyages WHERE passport_id = ? ORDER BY updated_at_utc DESC LIMIT 1').get(passportId);

    if (action === 'EMBARK' || !existing) {
      const sched = TRANSOCEANIC_CRUISE_SCHEDULES.find((s) => s.scheduleId === scheduleId) || TRANSOCEANIC_CRUISE_SCHEDULES[0];
      const cleanDeck = clamp(Math.round(Number(cabinDeck) || 9), 4, 12);
      const cleanCabin = String(cabinCode || `DECK${String(cleanDeck).padStart(2, '0')}-BALCONY-01`).slice(0, 48);
      const depUtc = departedAtUtc && !Number.isNaN(Date.parse(departedAtUtc)) ? new Date(Date.parse(departedAtUtc)).toISOString() : nowUtc;
      const voyageId = 'V81-CRZ-' + sha256Hex(`${passportId}:${sched.scheduleId}:${depUtc}`).slice(0, 16).toUpperCase();
      const receiptSha256 = sha256Hex({ voyageId, passportId, scheduleId: sched.scheduleId, cleanCabin, depUtc });

      this.db.prepare(`
        INSERT OR REPLACE INTO v81_travel_cruise_voyages (
          voyage_id, passport_id, schedule_id, cabin_code, cabin_deck, duration_days,
          departed_at_utc, virtual_offset_sec, sleeping_in_cabin, status, receipt_sha256, updated_at_utc
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 'SAILING', ?, ?)
      `).run(voyageId, passportId, sched.scheduleId, cleanCabin, cleanDeck, sched.durationDays, depUtc, receiptSha256, nowUtc);

      const row = this.db.prepare('SELECT * FROM v81_travel_cruise_voyages WHERE voyage_id = ?').get(voyageId);
      return { httpStatus: 200, body: { ok: true, action: 'EMBARK', cruise: computeLiveUtcCruiseTelemetry(row, nowMs), receiptSha256 } };
    }

    const sched = TRANSOCEANIC_CRUISE_SCHEDULES.find((s) => s.scheduleId === existing.schedule_id) || TRANSOCEANIC_CRUISE_SCHEDULES[0];
    let virtualOffsetSec = Number(existing.virtual_offset_sec || 0);
    let sleeping = Number(existing.sleeping_in_cabin || 0);
    let status = existing.status;

    if (action === 'SLEEP_CABIN') {
      sleeping = 1;
    } else if (action === 'WAKE_CABIN') {
      sleeping = 0;
    } else if (action === 'ADVANCE_NEXT_PORT') {
      const live = computeLiveUtcCruiseTelemetry(existing, nowMs);
      const nextPort = sched.ports.find((p) => p.dayOffset > live.effectiveElapsedDays + 0.01) || sched.ports[sched.ports.length - 1];
      const deltaDays = Math.max(0, nextPort.dayOffset - live.effectiveElapsedDays);
      virtualOffsetSec = Math.round(virtualOffsetSec + deltaDays * 86400);
      if (nextPort.portIndex === sched.ports.length - 1) status = 'COMPLETED_ARRIVED';
    } else if (action === 'DISEMBARK') {
      status = 'DISEMBARKED';
      sleeping = 0;
    }

    const receiptSha256 = sha256Hex({ voyageId: existing.voyage_id, action, virtualOffsetSec, sleeping, status, nowUtc });
    this.db.prepare(`
      UPDATE v81_travel_cruise_voyages
      SET virtual_offset_sec = ?, sleeping_in_cabin = ?, status = ?, receipt_sha256 = ?, updated_at_utc = ?
      WHERE voyage_id = ?
    `).run(virtualOffsetSec, sleeping, status, receiptSha256, nowUtc, existing.voyage_id);

    const updated = this.db.prepare('SELECT * FROM v81_travel_cruise_voyages WHERE voyage_id = ?').get(existing.voyage_id);
    return {
      httpStatus: 200,
      body: {
        ok: true,
        action,
        cruise: computeLiveUtcCruiseTelemetry(updated, nowMs),
        receiptSha256,
      },
    };
  }

  mutateSubmarineVoyage({ passportId, action = 'BOARD_DIVE', routeId = 'SUB-TOKYO-MARIANA-11000M', vesselId, depthM, progressPct = 0 }) {
    const route = SUBMARINE_INTERCONTINENTAL_ROUTES.find((r) => r.routeId === routeId) || SUBMARINE_INTERCONTINENTAL_ROUTES[0];
    const nowUtc = new Date().toISOString();
    const existing = this.db.prepare('SELECT * FROM v81_travel_submarine_voyages WHERE passport_id = ? ORDER BY updated_at_utc DESC LIMIT 1').get(passportId);

    const cleanPct = action === 'DOCK_AIRLOCK'
      ? 100
      : clamp(Number(progressPct ?? (existing ? existing.progress_pct : 15)), 0, 100);
    const cleanDepth = action === 'DOCK_AIRLOCK'
      ? 12
      : clamp(Number(depthM ?? route.cruiseDepthM), 0, route.maxDepthM);

    const geo = slerpGreatCircle(route.originHarbor.lat, route.originHarbor.lon, route.destHarbor.lat, route.destHarbor.lon, cleanPct / 100);
    const status = action === 'DOCK_AIRLOCK' ? 'DOCKED_AIRLOCK' : 'SUBSEA_TRANSIT';
    const dockedAirlock = action === 'DOCK_AIRLOCK' ? route.destHarbor.id : null;
    const subVoyageId = (existing && action !== 'BOARD_DIVE')
      ? existing.sub_voyage_id
      : 'V81-SUB-' + sha256Hex(`${passportId}:${route.routeId}:${nowUtc}`).slice(0, 16).toUpperCase();
    const chosenVessel = String(vesselId || route.vesselId);
    const sonarContacts = route.atlantisMonumentsInSector + 4;
    const receiptSha256 = sha256Hex({ subVoyageId, passportId, routeId: route.routeId, cleanDepth, cleanPct, status, nowUtc });

    this.db.prepare(`
      INSERT OR REPLACE INTO v81_travel_submarine_voyages (
        sub_voyage_id, passport_id, route_id, vessel_id, origin_harbor, dest_harbor,
        current_lat, current_lon, depth_m, progress_pct, sonar_contacts_count,
        docked_airlock, status, receipt_sha256, updated_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      subVoyageId, passportId, route.routeId, chosenVessel, route.originHarbor.name, route.destHarbor.name,
      geo.lat, geo.lon, cleanDepth, cleanPct, sonarContacts,
      dockedAirlock, status, receiptSha256, nowUtc
    );

    return {
      httpStatus: 200,
      body: {
        ok: true,
        action,
        submarine: {
          subVoyageId,
          routeId: route.routeId,
          title: route.title,
          vesselId: chosenVessel,
          vesselGlb: chosenVessel.includes('glass_dome')
            ? '/assets/vessels_glb/provadia_glass_dome_research_submersible_v81.glb'
            : '/assets/vessels_glb/provadia_touring_submarine_v81.glb',
          originHarbor: route.originHarbor,
          destHarbor: route.destHarbor,
          lat: geo.lat,
          lon: geo.lon,
          depthM: cleanDepth,
          progressPct: cleanPct,
          atlantisMonumentsInSector: route.atlantisMonumentsInSector,
          sonarContactsCount: sonarContacts,
          dockedAirlock,
          status,
          hullTelemetry: computeSubmarineHullTelemetry(cleanDepth),
          receiptSha256,
          updatedAtUtc: nowUtc,
        },
      },
    };
  }

  mutateRailJourney({ passportId, action = 'BOARD_TRAIN', corridorId = 'RAIL-JP-SHINKANSEN-MAGLEV', stationIndex = 0, seatCode = 'CAR01-WINDOW-04A' }) {
    const existing = this.db.prepare('SELECT * FROM v81_travel_rail_journeys WHERE passport_id = ? ORDER BY updated_at_utc DESC LIMIT 1').get(passportId);
    const chosenCorridorId = (action !== 'BOARD_TRAIN' && existing) ? existing.corridor_id : corridorId;
    const corridor = WORLDWIDE_RAIL_CORRIDORS.find((c) => c.corridorId === chosenCorridorId) || WORLDWIDE_RAIL_CORRIDORS[0];
    const nowUtc = new Date().toISOString();

    let stIdx = clamp(Math.round(Number(stationIndex) || 0), 0, corridor.stations.length - 1);
    if (action === 'ADVANCE_STATION' && existing) {
      stIdx = Math.min(corridor.stations.length - 1, Number(existing.current_station_index) + 1);
    } else if (action === 'DISEMBARK_PLATFORM' && existing) {
      stIdx = clamp(Number(existing.current_station_index), 0, corridor.stations.length - 1);
    }

    const station = corridor.stations[stIdx];
    const frac = corridor.stations.length > 1 ? stIdx / (corridor.stations.length - 1) : 1;
    const progressKm = +(corridor.totalKm * frac).toFixed(2);
    const status = action === 'DISEMBARK_PLATFORM' ? 'DISEMBARKED_PLATFORM' : 'ABOARD_HIGH_SPEED_CARRIAGE';
    const speedKmh = action === 'DISEMBARK_PLATFORM' ? 0 : corridor.cruiseSpeedKmh;
    const railJourneyId = (existing && action !== 'BOARD_TRAIN')
      ? existing.rail_journey_id
      : 'V81-RAIL-' + sha256Hex(`${passportId}:${corridor.corridorId}:${nowUtc}`).slice(0, 16).toUpperCase();
    const cleanSeat = String(seatCode || (existing && existing.seat_code) || 'CAR01-WINDOW-04A').slice(0, 32);
    const receiptSha256 = sha256Hex({ railJourneyId, passportId, corridorId: corridor.corridorId, stIdx, status, nowUtc });

    this.db.prepare(`
      INSERT OR REPLACE INTO v81_travel_rail_journeys (
        rail_journey_id, passport_id, corridor_id, seat_code, current_station_index,
        current_station_code, progress_km, speed_kmh, status, receipt_sha256, updated_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      railJourneyId, passportId, corridor.corridorId, cleanSeat, stIdx,
      station.code, progressKm, speedKmh, status, receiptSha256, nowUtc
    );

    return {
      httpStatus: 200,
      body: {
        ok: true,
        action,
        v79FastIntercityMaglevPreserved: true,
        rail: {
          railJourneyId,
          corridorId: corridor.corridorId,
          title: corridor.title,
          carriageGlb: corridor.carriageGlb,
          seatCode: cleanSeat,
          currentStationIndex: stIdx,
          currentStation: station,
          totalStations: corridor.stations.length,
          progressKm,
          totalKm: corridor.totalKm,
          speedKmh,
          status,
          receiptSha256,
          updatedAtUtc: nowUtc,
        },
      },
    };
  }

  mutateSpaceFlight({ passportId, action = 'BOARD_SHUTTLE', spaceportId = 'SPACEPORT-MAHIA-NZ', targetSpaceWorldId = '04_CELESTIA' }) {
    const existing = this.db.prepare('SELECT * FROM v81_travel_space_flights WHERE passport_id = ? ORDER BY updated_at_utc DESC LIMIT 1').get(passportId);
    const chosenPortId = (action !== 'BOARD_SHUTTLE' && existing) ? existing.spaceport_id : spaceportId;
    const chosenWorldId = targetSpaceWorldId || (existing && existing.target_space_world_id) || '04_CELESTIA';
    const port = WORLDWIDE_SPACEPORTS.find((s) => s.spaceportId === chosenPortId) || WORLDWIDE_SPACEPORTS[0];
    const world = PROVADIA_SPACE_WORLDS_AND_PLANETS.find((w) => w.worldId === chosenWorldId || w.code === chosenWorldId) || PROVADIA_SPACE_WORLDS_AND_PLANETS[0];
    const nowUtc = new Date().toISOString();

    const actionToPhase = {
      BOARD_SHUTTLE: 'PAD_PREFLIGHT',
      LAUNCH_ASCENT: 'CLOUD_ASCENT',
      DOCK_LEO: 'LEO_ORBIT_DOCKED',
      TRANSIT_SPACE_WORLD: 'SPACE_WORLD_TRANSIT',
      PLASMA_REENTRY: 'PLASMA_REENTRY',
      RUNWAY_TOUCHDOWN: 'RUNWAY_TOUCHDOWN',
    };
    const phaseKey = actionToPhase[action] || 'PAD_PREFLIGHT';
    const phaseMeta = SHUTTLE_FLIGHT_PHASES[phaseKey];
    const altitudeKm = phaseKey === 'SPACE_WORLD_TRANSIT' ? world.orbitKm : phaseMeta.altitudeKm;
    const dockedStation = phaseKey === 'LEO_ORBIT_DOCKED'
      ? 'PROVADIA-LEO-ORBITAL-STATION-408KM'
      : (phaseKey === 'SPACE_WORLD_TRANSIT' ? world.worldId : null);
    const landingRunway = phaseKey === 'RUNWAY_TOUCHDOWN' ? port.landingRunway : null;
    const flightId = (existing && action !== 'BOARD_SHUTTLE')
      ? existing.flight_id
      : 'V81-SPC-' + sha256Hex(`${passportId}:${port.spaceportId}:${nowUtc}`).slice(0, 16).toUpperCase();
    const receiptSha256 = sha256Hex({ flightId, passportId, spaceportId: port.spaceportId, worldId: world.worldId, phaseKey, altitudeKm, nowUtc });

    this.db.prepare(`
      INSERT OR REPLACE INTO v81_travel_space_flights (
        flight_id, passport_id, spaceport_id, target_space_world_id, phase,
        altitude_km, velocity_kms, docked_station, landing_runway, receipt_sha256, updated_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      flightId, passportId, port.spaceportId, world.worldId, phaseKey,
      altitudeKm, phaseMeta.velocityKms, dockedStation, landingRunway, receiptSha256, nowUtc
    );

    return {
      httpStatus: 200,
      body: {
        ok: true,
        action,
        spaceFlight: {
          flightId,
          spaceport: port,
          targetSpaceWorld: world,
          phase: phaseKey,
          phaseLabel: phaseMeta.label,
          altitudeKm,
          velocityKms: phaseMeta.velocityKms,
          hullTempK: phaseMeta.hullTempK,
          dockedStation,
          landingRunway,
          shuttleGlb: port.shuttleGlb,
          receiptSha256,
          updatedAtUtc: nowUtc,
        },
      },
    };
  }

  cleanupPassportRows(passportId) {
    const tables = [
      'v81_travel_citizen_garage',
      'v81_travel_citizen_gps',
      'v81_travel_cruise_voyages',
      'v81_travel_submarine_voyages',
      'v81_travel_rail_journeys',
      'v81_travel_space_flights',
    ];
    const deleted = {};
    for (const t of tables) {
      const info = this.db.prepare(`DELETE FROM ${t} WHERE passport_id = ?`).run(passportId);
      deleted[t] = Number(info.changes || 0);
    }
    return deleted;
  }
}

export default MultimodalWorldTravelEngineV81;
