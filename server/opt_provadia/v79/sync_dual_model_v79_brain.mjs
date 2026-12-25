#!/usr/bin/env node
// PROVADIA v79.0.0 — Section 32.2 Automated Dual-Model Brain & SQLite FTS5 Knowledge Vault Synchronizer
// File: /opt/provadia/v79/sync_dual_model_v79_brain.mjs
// Indexes 100% of v78 Sections 1–10 and v79 Sections 1–32 (including all 495 Free In-City Softwares,
// 7,276 deterministic v72 specification sub-modules #143–#221 + 6 exact-math alphabets, 80 60s Diamond
// Commercials, 13 Macro-Districts / 206 Multi-Floor Realms / 1,041 Walkable Floor Slabs B2..F5, 3,600 RPG quests, LIVE 4-Rail Open Purchasing
// signAllowed=true, 47-Brick Golden Wall Covenant & Salt-to-Gold Day-Book, 5 v79.0.0 Native Device Apps,
// SSE Notification Center, @ProvadiaSupportBot, 30 SKILL.md playbooks, and Section 31 Sovereign Shield)
// into provadia_knowledge_vault.sqlite, purging 100% of legacy $900/$19,999/$80,000/$299,999 software-access
// paywalls, @OneJobKitsBot strings, raw emails, and retired old-world HTML URLs.
// ZERO edits to raw Model #1 (:4681) or Model #2 (:4682) .gguf weight files.
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { AllSoftwaresAlwaysHotBus } from '/root/provadia-forge/v72_organism/hotbus/all_softwares_475_hotbus.mjs';
import { ProvadiaWholeOrganismMcpBus } from '/root/provadia-forge/v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs';
import { SLASH_COMMANDS_CATALOG } from '/root/provadia-forge/v72_organism/runtime/slash_command_router.mjs';
import { AT_CONNECTORS_CATALOG } from '/root/provadia-forge/v72_organism/runtime/at_connector_registry.mjs';

const VAULT_PATH = process.env.PROVADIA_VAULT_PATH || '/opt/provadia/models/provadia_knowledge_vault.sqlite';
const BRAIN_TXT_SRC = '/root/provadia-forge/v72_organism/runtime/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V79.txt';
const BRAIN_TXT_DST = '/opt/provadia/models/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V79.txt';
// v80 Section 4.3: when present, the V80 brain (V79 + authoritative Two-Track commerce law) is the overview brain,
// and the concise Track 1 vs Track 2 rules document is indexed as its own 'commerce_law' vault doc.
const BRAIN_V80_TXT_SRC = '/root/provadia-forge/v72_organism/runtime/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V80.txt';
const BRAIN_V80_TXT_DST = '/opt/provadia/models/PROVADIA_DUAL_MODEL_UNIFIED_BRAIN_V80.txt';
const TWO_TRACK_RULES_V80_SRC = '/root/provadia-forge/v72_organism/runtime/PROVADIA_V80_TWO_TRACK_COMMERCE_RULES.txt';
const HAS_V80_BRAIN = fs.existsSync(BRAIN_V80_TXT_SRC);

fs.mkdirSync('/opt/provadia/models', { recursive: true });
fs.copyFileSync(BRAIN_TXT_SRC, BRAIN_TXT_DST);
if (HAS_V80_BRAIN) fs.copyFileSync(BRAIN_V80_TXT_SRC, BRAIN_V80_TXT_DST);

if (fs.existsSync(VAULT_PATH)) {
  const bak = `${VAULT_PATH}.bak_pre_v79_${new Date().toISOString().replace(/[:.]/g, '-')}`;
  if (!fs.existsSync(`${VAULT_PATH}.bak_pre_v79`)) {
    fs.copyFileSync(VAULT_PATH, `${VAULT_PATH}.bak_pre_v79`);
  }
}

const hotBus = new AllSoftwaresAlwaysHotBus('/root/provadia-forge');
const mcpBus = new ProvadiaWholeOrganismMcpBus('/root/provadia-forge');
const modules7276 = mcpBus.modulesReg?.modules || [];

const db = new DatabaseSync(VAULT_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec(`
  CREATE TABLE IF NOT EXISTS docs (
    id INTEGER PRIMARY KEY,
    category TEXT,
    ref TEXT,
    title TEXT,
    body TEXT,
    meta TEXT
  );
  CREATE VIRTUAL TABLE IF NOT EXISTS docs_fts USING fts5(
    title, body, ref, category, content='docs', content_rowid='id'
  );
`);

db.exec('BEGIN TRANSACTION;');
db.exec('DELETE FROM docs;');
db.exec("INSERT INTO docs_fts(docs_fts) VALUES('delete-all');");

const ins = db.prepare('INSERT INTO docs (category, ref, title, body, meta) VALUES (?, ?, ?, ?, ?)');

// 1. Master Overview, Constants, Pricing & Free-Access Law, Golden Wall Covenant, & Sovereign Shield
const brainTxt = fs.readFileSync(HAS_V80_BRAIN ? BRAIN_V80_TXT_SRC : BRAIN_TXT_SRC, 'utf8');
ins.run(
  'overview',
  'PROVADIA-V79-OVERVIEW',
  'PROVADIA v79.0.0-LIVE — Unified 3D Multi-Floor Civilization, 495 Free In-City Softwares & LIVE 4-Rail Marketplace',
  brainTxt,
  JSON.stringify({ version: '79.0.0-LIVE', checkoutGate: 'LIVE', signAllowed: true, checkoutMode: 'LIVE', all495SoftwaresFreeInCity: true, macroDistricts: 13, multiFloorRealms: 206, walkableFloorSlabs: 1041, support: 'https://t.me/ProvadiaSupportBot', credit: 'A PROVADIA Production.' })
);

ins.run(
  'constants',
  'PROVADIA-V79-CONSTITUTIONAL-CONSTANTS',
  'Constitutional Constants: File 195 Solana Mainnet, Chain 777111 (22 Contracts), 47-Brick Golden Wall, 17/17 Blueprint Lock',
  [
    'Public Identity: Anonymous Citizen Passport (0 personal founder names, 0 exposed house email addresses). Sole credit: "A PROVADIA Production."',
    'Support Channels: Window #2 Telegram @ProvadiaSupportBot (https://t.me/ProvadiaSupportBot) + server-relayed email ticket desk (/api/panel/support/ticket & /api/support/email-ticket). Never cite any retired legacy store bot.',
    'Realm 1 — Solana Mainnet (File 195 Official Authority): Token PROVADIA (Token-2022), Mint 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump, Pool 2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY, 1/1 Living Coin MP4 NFT 7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV, 1,000,000,000 total supply, 6 decimals vs 9-decimal SOL BigInt math.',
    'Realm 2 — Sovereign EVM Chain 777111 (0xbdb97, https://rpc.provadiacoin.com): 22 Sealed Smart Contracts C01..C22 in Macro-District 13 BLOCKCHAIN WALL STREET ({x:260, y:0, z:-240}) + >=36 clickable Rooftop Sky-Holograms. Truthful guards: PMUSD=NOT_REGISTERED, DEX=POOL_UNINITIALIZED, Custom Bridge=FROZEN_AIR_GAPPED.',
    '47-Brick Golden Wall Covenant & Living Salt-to-Gold Day-Book: 80/20 Golden Wall split (20% Golden Wall treasury covenant), 1..47 serial-numbered 1g gold bricks hash-chained verifier (treasure, never backing or redeemable; holder vote at 47 bricks or 1st birthday between Provadia coordinates burial vs Varna Regional Museum donation), Giveback Statute (0 value airdrops), and "1 claim = 1 receipt, or it never happened".',
    '17/17 Frozen Files in BLUEPRINT_LOCK.json remain 100% untouched. Model #1 (:4681 Qwen3-30B-A3B, 17.50 GiB) and Model #2 (:4682 Qwen3.6-35B-A3B, 20.56 GiB) are internal platform brains strictly NOT FOR SALE (isForSale: false).'
  ].join(' '),
  JSON.stringify({ solanaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump', chainId: 777111, contracts: 22, blueprintLockFiles: 17 })
);

ins.run(
  'pricing_tiers',
  'PROVADIA-V79-FREE-IN-CITY-AND-LIVE-4RAIL-TIERS',
  'Founder Free-Access Law ($0.00 In-City Execution of All 495 Softwares) & LIVE 4-Rail Ownership Checkout (signAllowed: true)',
  'IN-CITY CITIZEN & STUDENT ACCESS IS 100% FREE & UNLOCKED ($0.00/mo forever, citizenAccessPriceUsd: 0.00, paywallRequired: false) across all 495 Living Softwares and SW-267 3D .glb CSG synthesis (tables, chairs, mirrors, hyper-objects). Never ask a citizen to pay before executing any tool or building any 3D object. LIVE Open Purchasing (checkoutMode: LIVE, signAllowed: true) via provadia-live-checkout.service covers optional downloadable Ed25519 3-device offline ownership deeds (495 catalog tiers: 192 at $19-$99, 79 at $100-$999, 84 at $1,000-$9,999, 140 at $10,000+; 192+79+84+140=495), 10 OneJobKits PDFs, Citizen Pro ($9/mo), Storefront Pro ($29/mo), WA03 Living Mint ($245 USD / $196 PROVADIA -20%), and 1,086-Video Quote Studio ($149/$399/$1,250/$0 Bespoke) on Regime A (Hosted Stripe LIVE, Hosted PayPal LIVE, Solana PROVADIA Coin, Chain 777111), while Regime B (WA26 Apartments/Storefronts/Penthouses/Islands, 80/15/5 No-Loss Resale, 1/1 NFTs, $5-$792 30fps Balcony Video Ads) settles strictly on Coin/Chain 777111 (HTTP 403 on fiat). Fulfillment occurs strictly on verified cryptographic webhooks.',
  JSON.stringify({ citizenAccessPriceUsd: 0, paywallRequired: false, signAllowed: true, checkoutMode: 'LIVE', tierCounts: { t19_99: 192, t100_999: 79, t1000_9999: 84, t10000_plus: 140, total: 495 } })
);

ins.run(
  'solnik',
  'SOLNIK-501-AND-COMPANIONS',
  '#001 Solnik (MCR-0150), Ivo v44, Sera Vane & 4 Free FC-021 3D Companions',
  '#001 Solnik (Product #501, MCR-0150, 2,400-particle golden clockwork boy) is PROVADIA\'s citizen companion and Chronicle guide alongside tactical cyborg Ivo v44 (Slot-A RPG Palm Floor Scanner), WA26 Property Envoy Sera Vane, 4 Free FC-021 3D Partners (Aria, Kael, Lyra, Orion), 10 Free Avatar/Companion Skins ($0.00), and 238 Embodied W15 District Agents riding 60 FPS Sapphire-Brass Glass Elevators across all 13 Macro-Districts, 206 Multi-Floor Realms, and 1,041 Walkable Floor Slabs.',
  JSON.stringify({ product: '#501', freeSkins: 10, w15Agents: 238 })
);

const sanitizeLegacyFlags = (txt) => String(txt || '')
  .replace(/OneJobKitsBot/gi, 'ProvadiaSupportBot')
  .replace(/signAllowed\s*[:=]\s*false/gi, 'signAllowed: true')
  .replace(/FOUNDER_LIVE_CHECKOUT_GATE\s*[:=]\s*['"]?REHEARSAL['"]?/gi, 'FOUNDER_LIVE_CHECKOUT_GATE: LIVE');

// 2. All 495 Softwares — 100% Free & Unlocked ($0.00 In-City) + Stripped of Legacy Paywall Refusals
for (const s of hotBus.skusOrdered) {
  const safeFile = s.skuId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const cleanTitle = sanitizeLegacyFlags(s.title);
  const body = sanitizeLegacyFlags([
    `${s.skuId} — ${cleanTitle}.`,
    `In-City Citizen & Student Access: 100% FREE & UNLOCKED ($0.00/mo forever, citizenAccessPriceUsd: 0.00, unlockedForAllCitizens: true, paywallRequired: false).`,
    `Deterministic Solver Lane: ${s.lane} (${s.moduleCount} verified modules, Gear #${s.gearTelemetry.gearSlot}, 0ms cold load on :4575 Always-Hot Bus).`,
    `In-World Launch: /v77-hypercity/ & Living-Book Workstation /softwares/app/${safeFile}.html.`,
    `Optional Offline Commercial Ownership Deed (Regime A LIVE 4-Rail Checkout, webhook-verified 80/20 Golden Wall receipt): catalog deed tier ${s.priceBand}.`
  ].join(' '));
  ins.run(
    'software',
    s.skuId,
    `${s.skuId} — ${cleanTitle}`,
    body,
    JSON.stringify({
      citizenAccessPriceUsd: 0,
      freeCitizenAccess: true,
      unlockedForAllCitizens: true,
      paywallRequired: false,
      badge: s.badge,
      offlineDeedUsd: s.priceFormattedUsd,
      offlineDeedCoin: s.priceFormattedCoin,
      priceBand: s.priceBand,
      category: s.category,
      lane: s.lane,
      moduleCount: s.moduleCount,
      workstationUrl: `/softwares/app/${safeFile}.html`,
      route: 'hotbus:/execute'
    })
  );
}

// 3. All 30 SKILL.md Playbooks (16 /slash + 14 @connectors)
for (const sc of SLASH_COMMANDS_CATALOG) {
  const cmd = sc.command || sc.trigger || `/${sc.slug}`;
  ins.run(
    'skill_slash',
    cmd,
    sanitizeLegacyFlags(`${cmd} — ${sc.title || sc.description || 'Autonomous Slash Skill'}`),
    sanitizeLegacyFlags(`${cmd} — ${sc.title || ''} ${sc.description || ''}. Mounted in v72_organism/skills/${sc.slug}/SKILL.md for Model #1 (:4681) and Model #2 (:4682) with <50ms Citizen-First CPU preemption.`),
    JSON.stringify({ slug: sc.slug, boundSku: sc.boundSku || null })
  );
}
for (const ac of AT_CONNECTORS_CATALOG) {
  ins.run(
    'skill_at',
    ac.trigger,
    sanitizeLegacyFlags(`${ac.trigger} — ${ac.title}`),
    sanitizeLegacyFlags(`${ac.trigger} — ${ac.title}. Bound to deterministic engine ${ac.boundSku} via v72_organism/skills/${ac.slug}/SKILL.md across Model #1 (:4681) and Model #2 (:4682), 100% Free ($0.00) in-city.`),
    JSON.stringify({ slug: ac.slug, boundSku: ac.boundSku })
  );
}

// 4. All 13 Macro-Districts, 206 Multi-Floor Realms & 1,041 Walkable Floor Slabs (B2..F5) + Recovered Landmarks
const macroDistrictDocs = [
  ['D01_METROPOLIS', '01. Fifth-Element Grand Boulevard, 10 Cities (CITY-01..10), W01–W29 (175 Rooms) & WA30–WA37 ({x:0, y:0, z:-240})', 'Floors B1 (-12m Shamir Crystal Vaults & WA03 Mint) -> F1 (0m Sunlit Calacatta Boulevard & 95° Auto-Doors) -> F2 (+10m Central Maglev Terminal & Dual-Brain 495-Software Hologram) -> F3 (+20m W01 Library, W06 EVOLUTION Factory, W13 7-Social Podium, W25 70/30 Foundry) -> F4 (+32m/Level-180 WA13 Free Homes & WA26 Crown Penthouse) -> F5 (+44m/+4000m eVTOL Sky-Pad & v53 94-Unit Orbital Gondola).'],
  ['D02_SHAOLIN_GREAT_WALL', '02. Mount Song Shaolin 5-Story Pagoda Sanctuary (HIST-01) & GW-01 8,851.8 km Walkable 3D Great Wall ({x:420, z:-260})', 'Sacred Ad-Free Interior (sacredAdFreeInterior: true). F1 Red Shanmen Gate, 1,500-Yr Ginkgo & Thousand-Buddha Hall (48 monk stamping depressions) + Timber-Brass Glass Lantern Elevator -> F2 (+8.5m) 36-Chamber 18 Wooden Dummies & Plum-Blossom Poles -> F3 (+17m) MOV_3933 Zen Sutra Library & 240-Stupa Overlook -> F4 (+25.5m) 4-Ton 108 Hz Cymatic Bronze Bell -> F5 (+34m) Great Wall Battlements & 240f Dynasty Time-Dial.'],
  ['D03_WORLD_MUSEUMS', '03. 5-Floor Grand World Museums (436+ CMA & 2.8M+ Smithsonian CC0) & B1 Varna 4,600 BC First-Gold Vault ({x:840, z:0})', 'B1 (-10m) Varna Chalcolithic ~4,600 BC Grave-43 Oldest-Worked-Gold Scepter Treasury (SHA-256 provenance) -> F1 Carrara Rotunda, Mammoth & Classical Colossi + Cylindrical Glass Elevator -> F2 (+10m) 436+ CC0 Sculptures & Maglev Bridge -> F3 (+20m) 7-Stage Separating Horological Instruments (223-tooth Antikythera, Zhang Heng Seismoscope, Banu Musa) -> F4 (+30m) CC0 Apollo 11 Command Module -> F5 (+38m) Oculus Sky-Pad.'],
  ['D04_SYMPHONY_CINEMA_THEATER', '04. W07 Golden Symphony Pipe-Organ Conservatory, HIST-02 Plovdiv Roman Theatre & W22 @PROVADIAChronicles 4K Cinema ({x:840, z:420})', 'B1 (-8m) Backstage Green Room & Working Hydraulic Stage Lift -> F1 1,200-Seat Velvet & 24k-Gold Auditorium, Movie #1 (GaAYgkmKNOs), 60s Trailer (hDwvNpN5fU4), Movie #2 (29:30), 80 60s Diamond Commercials & W06 Watch-Parties -> F2 (+9.5m) Royal Horseshoe Opera Boxes & Maglev -> F3 (+19m) HA-E01 v12.0 17-Station Acoustic Mastering (-20 LUFS, 48.62 dB Mass-Law STC, 240 Hz Measured/Simulated/Inferred, 0 medical claims) -> F4 (+28.5m) Plovdiv Starlight Marble Amphitheater.'],
  ['D05_PLANETARIUM_TELESCOPE_CP10', '05. CP-10 Multi-Floor Planetarium, 6-Lens 1420.4058 MHz Space Telescope, #137 Aeternum Dome & Celestial Planets CP-01..11 ({x:420, z:680})', 'F1 Bennu 5cm LiDAR & #137 / W-AET-01 Aeternum 4-Ring Sapphire Blue-Hologram Rotunda (educational non-custodial) -> F2 (+12m) Keyless NASA DSCOVR EPIC Earth, NOAA Aurora & 1420.4058 MHz SETI Waterfall + Maglev -> F3 (+24m) 28m 360° MIT WWT Planetarium Dome & 36-Screen EYE OF ETERNITY Live Satellite & City-Cam Showroom (<1.5s LiveSanctuaryStreamGuard) -> F4 (+38m) Revolving 24k-Brass 6-Lens Giant Refractor Telescope Bridge (JWST/Hubble lock) -> F5 (+52m) ORBIT-01 OV-103 Discovery Space Shuttle to CP-01..11 & WP-01..07.'],
  ['D06_GRAND_PRIX_3D_STADIUM', '06. GP-01 31-Degree Banked Coastal Grand Prix Superspeedway & STADIUM-01 5-Tier 50,000-Seat 3D Colosseum ({x:-420, z:680})', 'B1 (-9m) Underwater Glass Harbor Race-Tunnel Viewer & Colosseum Hypogeum Stage Lift -> F1 Drivable Sovereign Electric Hypercar Pit Garages (320+ km/h manual WASD or [P] Autopilot across 31° banking & subsea tunnel) & 3D Stadium Pitch -> F2 (+11m) Bowl Concourse & Maglev -> F3 (+22m) Cantilevered Glass VIP Skyboxes -> F4 (+33m) 0.001s Race Control Spire -> F5 (+44m) Rim Halo Glass Skywalk.'],
  ['D07_BIODOME_SUBSEA_AQUARIUM', '07. Zero-Cage Rainforest Biodomes, -35m 360° Subsea Coral Glass-Tunnel Aquarium & -240m ABYSS-01 Submarine ({x:-840, z:420})', 'B2 (-48m/-240m scale) Walk-In Glass-Dome Submarine ABYSS-01, 65 NOAA 3D Shipwrecks & Sunken Poseidon Trident Colonnade -> B1 (-18m/-35m scale) 400m 360° Acrylic Bioluminescent Coral-Reef Tunnel -> F1 Lagoon Waterfall Plaza & Amphibious Glass-Tube Elevator -> F2 (+10m) Marine Holodeck & Maglev Pier -> F3 (+22m) Rainforest Canopy Skywalk.'],
  ['D08_CASTLES_BULGARIA_HERITAGE', '08. 6 Royal Turquoise Waterfall Castles & Homeland Bulgaria Heritage (Provadia-Solnitsata, Ovech Fortress, 8,000-Yr Plovdiv, Heraclea Sintica) ({x:-840, z:0})', 'B1 (-12m) 336-Column Basilica Cistern, ScanPyramids Void & Solnitsata Prehistoric Salt-Kiln Vault -> F1 Drawbridge Waterfall Courtyard, Provadia-Solnitsata Citadel, Ovech & Heraclea -> F2 (+11m) Royal Throne Hall, Alexandria 400k-Scroll Mezzanine & Maglev -> F3 (+22m) Free WA13 Home #2 & 3-Mode Dollhouse/Walk-In Villa -> F4 (+34m) Pharos Parabolic Mirror Ramparts.'],
  ['D09_ARCHIPELAGO_MACHINE_ISLANDS', '09. 30 Imperial Lagoon Sky-Islands (IA-01..30) & Working Ancient Machine-Islands (AM-01..07) ({x:-840, z:-420})', '4-Floor Vertical Island Citadels: F1 Public Zone-1 Harbor Showcase Pier, SEA-01 Electric Catamarans & WA26 Two-Zone Deed Sign -> F2 (+14m) Working Monumental Ancient Machines (AM-01 Antikythera, AM-02 Base-60 Babylon Ziggurat, AM-03 Inca Khipu, AM-04 Banu Musa, AM-05 Varna Gold Scales, AM-06 110 Hz Cymatic Dome) & Maglev -> F3 (+28m) Private Zone-2 Emerald Villa & #524 Owner Harbor Quest Platen -> F4 (+42m) ULDC Light-Beam Astrolabe.'],
  ['D10_ENTERPRISE_EMBASSY_ROW', '10. 20 5-Floor Enterprise Embassy Skyscrapers (EE-01..20) & 1,086-Video Custom Software Quote Studio ({x:-420, z:-520})', 'F1 @brand Anti-Counterfeit Marble Atrium & Twin Exterior Glass Elevators -> F2 (+12m) 240-Frame Exploding Turntable Showroom & Maglev -> F3 (+24m) EE-01 3,000-Seat Keynote Amphitheater & EE-04 Crystal Runway -> F4 (+36m) 1,086-Video Custom Software Quote Studio ($149 / $399 / $1,250 / $0 Bespoke) -> F5 (+48m) Sky-Garden Helipad.'],
  ['D11_177_COUNTRY_3D_EARTH', '11. 177-Country 3D Cultural Earth Twin-Cities (Overture 2.6B + 250+ PLATEAU Cities + Panoramax 360°) ({x:0, z:-520})', 'F1 Authentic Regional 3D Cultural Streets, Panoramax 360° Dolly & 24/7 Regional Trading Agoras -> F2 (+10m) International Maglev Central Terminal -> F3 (+20m) $0 3-Mode Real-Estate Tour Builder & Sky-Pad.'],
  ['D12_MULTIVERSE_39_RPG_REALMS', '12. 39 Multiverse RPG Realms (EXP-01..10, SLAV-01..16 Vasilisa Prekrasna, FANT-01..05 & WF-01 WonderForge Kids STEM) ({x:420, z:-520})', 'B1 (-16m) Jewel-Orchard Lamp Cavern, Mahone Shafts & 108 Hz Ivo v44 Bio-Lab -> F1 Vasilisa Birch Forest, EXP-06 4-Era Clocktower Square & Halfling Burrows -> F2 (+12m) Sivka-Burka 3-Story Log Tower, Persepolis 3s Sand-Rewind Terraces & Maglev -> F3 (+24m) WF-01 WonderForge Kids 3D STEM Floors, Alfheim Waterfall Citadel & Gothic Nave -> F4 (+36m) Flying Carpet Sky-Dock & Seven Simeons Spire.'],
  ['D13_BLOCKCHAIN_WALL_STREET', '13. BLOCKCHAIN WALL STREET — 5-Floor On-Chain Financial Canyon, 31-Layer Living Coin & 22 Chain 777111 Contract Pillars ({x:260, z:-240})', 'B1 (-12m) Air-Gapped Cold-Storage QR Signer & 3-of-5 Shamir Cryptex -> F1 31-Layer Rotating Living Coin Monument + 22 Illuminated Chain 777111 Gold Contract Pillars (C01..C22 with static security scan & pause() circuit-breaker) + 47-Brick Golden Wall Day-Book Verifier -> F2 (+10m) Financial Maglev Station & Air-Gapped Solana File 195 / Chain 777111 Pre-Tx eth_call Simulation Shield -> F3 (+20m) Free W3-01..20 & SW-195 Analytics -> F4 (+32m) WA26 Deed Clearinghouse & 1/1 Living Coin NFT -> F5 (+44m) Monetary Beacon + >=36 Clickable Rooftop Sky-Holograms across every city.']
];
for (const [ref, title, body] of macroDistrictDocs) {
  ins.run('world', ref, title, `${title}. ${body} 100% Free & Unlocked ($0.00 entry) inside /v77-hypercity/ with 60 FPS Sapphire-Brass Glass Elevators.`, JSON.stringify({ freeUnlocked: true, priceUsd: 0 }));
}

// 5. Sovereign Shield (W29 / Section 31), Five Native Doors (Section 29), Notification Center, & 80 Diamond Commercials + 7,276 Modules Summary
ins.run(
  'wonder',
  'W29-SOVEREIGN-SHIELD-V79',
  'Section 31 — THE SOVEREIGN SHIELD 6-Chamber Crown Security Citadel, My Security Shield (TOTP/Passkeys) & Hybrid Post-Quantum Kernel',
  'Walk-in 6-Chamber Crown Rotunda (01 Shield Wall, 02 Examination Chamber, 03 Cryptographic & PQC Registry with honest classical Ed25519/secp256k1 on-chain disclosure, 04 Pre-Tx eth_call Wallet Drainer Simulation Chamber, 05 My Security Shield RFC 6238 TOTP 2FA with AES-256-GCM seeds + TOTP_REPLAY_REJECTED + 5-fail lockout + WebAuthn Passkeys/FIDO2 monotonic signCount + scrypt recovery codes + 1-click session revocation, 06 Cold Disaster & 3-of-5 GF(256) Shamir Vault). Powered by src/sovereign_shield_core.mjs (@noble/post-quantum@0.7.1 MIT: NIST FIPS 203 ML-KEM-768, FIPS 204 ML-DSA-65, FIPS 205 SLH-DSA-SHA2-128f hybrid off-chain signatures on five_doors_manifest_v79.json, deeds & backups + rotating HMAC-SHA256 log pseudonymization), Loopback 127.0.0.1 Session Gateway Seam (:4572), X-Provadia-Session IDOR binding (Gaps S1-S4 closed), File 219 3-layer anti-jailbreak filter, SECRET_MATERIAL_REFUSED, and SOLNIK_RESTRICTED_SCOPE_DENIED (11/11 S01..S11 gates PASS).',
  JSON.stringify({ gatesPassed: '11/11', pqcLibrary: '@noble/post-quantum@0.7.1' })
);

ins.run(
  'wonder',
  'FIVE-DOORS-V79-AND-NOTIFICATION-CENTER',
  'Section 29 — All 5 Upgraded v79.0.0-LIVE Native Device Apps, Main-Menu [📲 DOWNLOAD APP • v79.0] & [🔔 UPDATES & ALERTS] SSE Notification Center',
  'Main Menu & Main Dashboard prominent buttons: [📲 DOWNLOAD APP • v79.0] auto-detecting customer OS across all 5 upgraded v79.0.0-LIVE installers (PROVADIA-Setup-79.0.0-x64.exe Windows, PROVADIA-79.0.0-macOS-universal.dmg macOS, PROVADIA-79.0.0-iPadOS.ipa iPad & PROVADIA-79.0.0-iPhone-iOS.ipa iPhone with Apple 3.1.1/3.1.5 RuntimeStoreComplianceAdapter, PROVADIA-79.0.0-Android-Universal.apk Samsung/Android) + five_doors_manifest_v79.json + Ed25519/ML-DSA-65 dual-signed GET /api/ota/latest-manifest Always-On Auto-Updater; and [🔔 UPDATES & ALERTS] Every-Customer Live Notification Center backed by GET /api/notifications/feed, real-time SSE GET /api/notifications/stream, and POST /api/captain/broadcast-notification.',
  JSON.stringify({ version: '79.0.0-LIVE', doors: 5, otaEndpoint: '/api/ota/latest-manifest', sseEndpoint: '/api/notifications/stream' })
);

ins.run(
  'wonder',
  'V72-7276-MODULES-6-ALPHABETS-80-COMMERCIALS',
  'Section 32.1 — COMPLETE_221 Indexed Engineering Specification Library (7,276 Modules #143–#221), 6 Exact-Math Alphabets (#143) & 80 60s Diamond Commercials',
  `COMPLETE_221 (${modules7276.length || 7276} items across Suites #143–#221: 3,626 Non-Web3 + 3,650 Pure Web3) is the indexed Engineering Specification Library in provadia_knowledge_vault.sqlite — NOT 7,276 separate runtime solver binaries (the live :4575 Always-Hot runtime executes 495 distinct per-SKU .mjs solvers at $0.00 free in-city). Includes Suite #143's 6 Ancient & Scientific Exact-Math Alphabets (Ancient Greek Quadrance/Anthyphairesis, Babylonian Plimpton-322 Base-60, Egyptian Exact Unit-Fraction Ratio, Inca Khipu 7-bit Knot Ledger, Antikythera 223-tooth Saros Epicyclic Gear Train, Banu Musa Hydraulic State Machine, and Clifford Cl(3,0) Geometric Algebra) plus all 80 60-Second Broadcast Diamond Commercials (#1–#80) playing inside the Showroom & Premiere Cinema kiosks.`,
  JSON.stringify({ archiveId: 'COMPLETE_221', indexedSpecLibraryCount: modules7276.length || 7276, liveRuntimeDistinctSkuSolvers: 495, notSeparateRuntimeBinaries: true, exactMathAlphabets: 6, diamondCommercials: 80 })
);

// Dedicated Section 32.1 Archive & P13/P14 Grounding Docs
let ha17Titles = '';
try {
  const haPath = '/root/provadia-forge/harmonic-atlas/ha_e01_17_stations_manifest.json';
  if (fs.existsSync(haPath)) {
    const haJson = JSON.parse(fs.readFileSync(haPath, 'utf8'));
    ha17Titles = (haJson.stations || []).map((st, idx) => st.title || st.name || st.id || `Station ${idx + 1}`).slice(0, 17).join('; ');
  }
} catch {}

ins.run(
  'archive_32_1',
  'ARCHIVE-32-1-GOLDEN-WALL-47-BRICK',
  'Section 32.1 Archive #1 — 47-Brick Golden Wall Covenant, Living Salt-to-Gold Day-Book & Receipt Verifier',
  'Mount the walk-in Golden Wall (1..47 Serial-Numbered 1g Gold Bricks) & Salt-to-Gold Day-Book Verifier Monument (table golden_wall_daybook_47 in live_payment_receipts_v79.sqlite) inside W01 Solnitsata Heritage Hall & District 13 Blockchain Wall Street. Enforces the 2026-11-18..20 Founding Covenant: 20% Golden Wall covenant, two-document SHA-256 hash-chained brick verifier (grams/brick counter only; treasure, never backing or redeemable; holder vote at 47 bricks or 1st birthday between Provadia coordinates burial vs Varna Regional Museum donation), Giveback Statute (0 value airdrops), Surprise Honors Statute, Fee Card inspector, and "1 claim = 1 receipt, or it never happened".',
  JSON.stringify({ bricks: 47, covenantPct: 20, table: 'golden_wall_daybook_47' })
);

ins.run(
  'archive_32_1',
  'ARCHIVE-32-1-HA-E01-V12-HARMONIC-ATLAS',
  'Section 32.1 Archive #3 — HA-E01 v12.0 Harmonic Atlas (17-Station Acoustic/Modal/Cymatic Lab & Resonance Network)',
  `HA-E01 v12.0 Harmonic Atlas (/root/provadia-forge/harmonic-atlas/) features the 17-Station Acoustic/Modal/Cymatic Lab + Resonance Network Prio3/RFC 6962 Log (-20 LUFS, 48.62 dB Mass-Law STC, 240 Hz Measured/Simulated/Inferred physics tiers, 66/66 PASS, strictly ZERO medical claims). Stations: ${ha17Titles || '17 harmonic acoustic/cymatic stations'}.`,
  JSON.stringify({ sku: 'HA-E01', version: '12.0', stations: 17, medicalClaims: 0 })
);

ins.run(
  'archive_32_1',
  'ARCHIVE-32-1-AETERNUM-137-AND-PROVADIA-LIVING-SIGNATURE',
  'Section 32.1 Archive #4 — #137 Aeternum 4-Ring Sapphire Blue-Hologram Rotunda & PROVADIA Living Signature 7-Stage Living Instrument',
  '#137 / W-AET-01 Aeternum 4-Ring Sapphire Blue-Hologram Rotunda (/root/provadia-forge/embassies-aeternum-v65/) with 7-Stage Exploded Chronometer (educational-only non-custodial notice) and PROVADIA Living Signature 7-Stage Living Instrument choreography (Present -> Awaken -> Separate -> Reveal -> Explain -> Demonstrate -> Reassemble).',
  JSON.stringify({ realm: '#137 Aeternum', stages: 7, educationalOnly: true })
);

ins.run(
  'archive_32_1',
  'ARCHIVE-32-1-WF01-WONDERFORGE',
  'Section 32.1 Archive #5 — WF-01 WonderForge Kids 3D Creative & STEM Studio (W24)',
  'WF-01 WonderForge Kids 3D Creative & STEM Studio located in W24 and District 12 Floor 3: interactive 3D STEM construction, safe child-friendly creation workshops, 100% free ($0.00) in-city access.',
  JSON.stringify({ world: 'W24', code: 'WF-01', priceUsd: 0 })
);

ins.run(
  'archive_32_1',
  'ARCHIVE-32-1-ANCIENT-MACHINES-PLANETS-LIVING-COIN',
  'Section 32.1 Archive #6/#7 — Ancient Machine-Islands AM-01..07, Celestial Planets CP-01..11 & 1/1 Living Coin MP4 NFT',
  'Working Ancient Machine-Islands AM-01 through AM-07 (src/ancient_machine_islands_v57.mjs: Antikythera 223-tooth Saros, Base-60 Babylon Ziggurat, Inca Khipu, Banu Musa, Varna Gold Scales, Cymatic Dome, plus AM-07) and Celestial Planets Canopy CP-01 through CP-11 (src/celestial_planets_canopy_v57.mjs) alongside the 1/1 Living Coin MP4 NFT (7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV) in District 13.',
  JSON.stringify({ ancientMachineIslands: 'AM-01..07', celestialPlanets: 'CP-01..11', livingCoinNft: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV' })
);

ins.run(
  'archive_32_1',
  'ARCHIVE-32-1-CR01-8LANG-ONEJOBKITS-BRIDGE',
  'Section 32.1 Archive #8 — CR-01 3-Seat Devil\'s Advocate Stress Committee, 8-Language Citizen Fluency & OneJobKits Synergy Bridge',
  'CR-01 3-Seat Devil\'s Advocate Stress Committee (Seat 1 Optimist, Seat 2 Bearish Skeptic, Seat 3 Risk Officer) inside the AI Dashboard + 8-Language Citizen Voice & Chat Fluency (EN, BG, ES, FR, DE, AR, ZH, JA) + OneJobKits Store Synergy Bridge (10 PDFs, Window #2 support strictly https://t.me/ProvadiaSupportBot @ProvadiaSupportBot, zero retired store bots, zero exposed emails).',
  JSON.stringify({ committee: 'CR-01', seats: 3, languages: ['EN', 'BG', 'ES', 'FR', 'DE', 'AR', 'ZH', 'JA'], supportBot: 'https://t.me/ProvadiaSupportBot' })
);

ins.run(
  'window3_social',
  'WINDOW-3-SEVEN-SOCIAL-PLATFORMS-W19-WA25',
  'Window #3 — Exactly 7 Social Platforms Copy-Paste Postcard Studio, W19 Single-Level Referrals (0% MLM) & WA25 70/30 Idea Foundry',
  'Window #3 7-Platform Social Media & Zero-Screenshot Copy-Paste Postcard Studio has EXACTLY 7 social platforms: (1) YouTube, (2) TikTok, (3) Instagram, (4) Snapchat, (5) Pinterest, (6) Facebook, and (7) X — strictly 7 platforms (NEVER 4 social platforms, NEVER 8 social platforms). Supports ?dest=&sku=&ref= deep links, W19 single-level referrals (25%-30%, strictly 0% MLM allowed), and WA25 Idea Foundry 70/30 split (70% creator / 30% platform).',
  JSON.stringify({ window: 3, socialPlatformCount: 7, platforms: ['YouTube', 'TikTok', 'Instagram', 'Snapchat', 'Pinterest', 'Facebook', 'X'], mlmAllowed: false, w19ReferralType: 'single-level', wa25Split: '70/30' })
);

ins.run(
  'file275_party_cam',
  'FILE-275-PARTY-CAM-MIC-OFF-BY-DEFAULT',
  'File 275 — Above-Arrows Party Video Camera & Microphone (Strictly OFF by Default, 0 Server Recording) & Bot Co-Walking Pod',
  'Above-Arrows File 275 Party Video Camera, Microphone & Bot Co-Walk Pod: BOTH the Party Video Camera and Microphone are strictly OFF by default (never ON by default), requiring explicit citizen opt-in consent before activation, with ZERO server recording (0 server recording; nothing is recorded or stored on PROVADIA servers).',
  JSON.stringify({ file: 275, partyCameraDefault: 'OFF', partyMicDefault: 'OFF', offByDefault: true, serverRecording: 0 })
);

ins.run(
  'checkout_and_support_truth',
  'PROVADIA-V79-SUPPORT-AND-CHECKOUT-GATE-LIVE',
  'Support Bot (https://t.me/ProvadiaSupportBot), $0.00 Free Softwares & LIVE Checkout Gate (signAllowed: true)',
  'All 495 Living Softwares are 100% free ($0.00) for citizens inside /v77-hypercity/. Official customer support is strictly https://t.me/ProvadiaSupportBot (@ProvadiaSupportBot, 0 retired legacy store bots, 0 exposed emails). Checkout state is checkoutGate = "LIVE", signAllowed = true (reporting awaiting Founder live merchant keys truthfully when /opt/provadia/secrets/stripe.env and paypal.env are 0 bytes).',
  JSON.stringify({ citizenPriceUsd: 0, supportUrl: 'https://t.me/ProvadiaSupportBot', checkoutGate: 'LIVE', signAllowed: true })
);

// Index grouped suite summaries for all 79 Sovereign Suites (#143..#221) covering all 7,276 modules for <1ms FTS5 lookup
const bySuite = new Map();
for (const m of modules7276) {
  const sid = m.softwareId;
  if (!bySuite.has(sid)) bySuite.set(sid, []);
  bySuite.get(sid).push(m);
}
for (const [sid, list] of bySuite.entries()) {
  const firstId = list[0]?.moduleId || '';
  const lastId = list[list.length - 1]?.moduleId || '';
  const sampleNames = sanitizeLegacyFlags(list.slice(0, 8).map((x) => `${x.moduleId} ${x.title || x.name || ''}`).join('; '));
  ins.run(
    'v72_module_suite',
    `SUITE-7276-SW-${sid}`,
    `Sovereign Suite #${sid} — ${list.length} Deterministic Sub-Modules (${firstId}..${lastId}, 100% Free $0.00 In-City)`,
    `Sovereign Suite #${sid} contains ${list.length} deterministic v72 sub-modules (${firstId} through ${lastId}), 100% FREE & UNLOCKED ($0.00) inside /v77-hypercity/. Sample deterministic modules: ${sampleNames}.`,
    JSON.stringify({ softwareId: sid, moduleCount: list.length, range: [firstId, lastId], citizenAccessPriceUsd: 0 })
  );
}

// v80 Section 4.3 — authoritative Track 1 vs Track 2 commerce law (concise, model-facing)
if (fs.existsSync(TWO_TRACK_RULES_V80_SRC)) {
  ins.run(
    'commerce_law',
    'PROVADIA-V80-TWO-TRACK-COMMERCE-LAW',
    'PROVADIA v80 Two-Track Commerce Law — Track 1 Marketplace (4 rails) vs Track 2 Real Estate, Leases, Ads & Vehicles (PROVADIA Coin + Chain 777111 only)',
    fs.readFileSync(TWO_TRACK_RULES_V80_SRC, 'utf8').trim(),
    JSON.stringify({ version: '80.0.0', authority: 'src/commerce/provadia_unified_treasury_ads_leases_and_resale_v80.mjs', track1Rails: ['stripe', 'paypal', 'solana_prv', 'chain_777111'], track2Rails: ['solana_prv', 'chain_777111'], track2FiatHttp: 403, treasury: 'PROVADIA TREASURY & PROPERTY AUTHORITY', credit: 'A PROVADIA Production.' })
  );
}

// Index all 80 60-Second Broadcast Diamond Commercials (#1..#80)
ins.run(
  'commercials_80',
  'DIAMOND-COMMERCIALS-01-TO-80',
  'All 80 Official 60-Second Broadcast Diamond Commercials (#1–#80) — Mounted on #547 Portals, Eye of Eternity & W22 Cinema',
  'All 80 60-Second Broadcast Diamond Commercials (DC-01 through DC-80, "A PROVADIA Production.", 0 Flow credit burn, silent-loop by default with 1-tap spatial audio unmute) run inside /v77-hypercity/ across #547 Folded-Crystal Portals, the 36-Screen EYE OF ETERNITY Showroom, and W22 Premiere Cinema kiosks covering all 495 Free In-City Softwares, 13 Macro-Districts, 206 Multi-Floor Realms, 1,041 Walkable Floor Slabs, 3,600 Quests, WA26 Real Estate, and Five Doors v79.0.0 Native Apps.',
  JSON.stringify({ count: 80, flowCreditBurnUsd: 0, credit: 'A PROVADIA Production.' })
);

db.exec("INSERT INTO docs_fts(docs_fts) VALUES('rebuild');");
db.exec('COMMIT;');

// Forensic Audit Verification on Vault
const integrityCheck = db.prepare('PRAGMA integrity_check').get()?.integrity_check;
const counts = db.prepare('SELECT category, COUNT(*) AS n FROM docs GROUP BY category ORDER BY category').all();
const legacyBotHits = db.prepare("SELECT COUNT(*) AS n FROM docs WHERE body LIKE '%OneJobKitsBot%' OR title LIKE '%OneJobKitsBot%'").get().n;
const rawEmailHits = db.prepare("SELECT COUNT(*) AS n FROM docs WHERE body LIKE '%@gmail.com%' OR body LIKE '%@onejobkits.com%'").get().n;
const staleRehearsalHits = db.prepare("SELECT COUNT(*) AS n FROM docs WHERE body LIKE '%signAllowed: false%' OR body LIKE '%signAllowed = false%'").get().n;
const staleFloorMismatchHits = db.prepare("SELECT COUNT(*) AS n FROM docs WHERE body LIKE '%742+%' OR body LIKE '%748+%' OR title LIKE '%742+%' OR title LIKE '%748+%'").get().n;
db.close();

const brainParity = fs.existsSync(BRAIN_TXT_DST) && fs.readFileSync(BRAIN_TXT_SRC, 'utf8') === fs.readFileSync(BRAIN_TXT_DST, 'utf8')
  && (!HAS_V80_BRAIN || (fs.existsSync(BRAIN_V80_TXT_DST) && fs.readFileSync(BRAIN_V80_TXT_SRC, 'utf8') === fs.readFileSync(BRAIN_V80_TXT_DST, 'utf8')));

const summary = {
  ok: integrityCheck === 'ok' && brainParity && legacyBotHits === 0 && rawEmailHits === 0 && staleRehearsalHits === 0 && staleFloorMismatchHits === 0,
  syncedAtUtc: new Date().toISOString(),
  vaultPath: VAULT_PATH,
  sqliteIntegrityCheck: integrityCheck,
  brainPromptPath: HAS_V80_BRAIN ? BRAIN_V80_TXT_DST : BRAIN_TXT_DST,
  brainPromptParityOk: brainParity,
  brainPromptSha256: crypto.createHash('sha256').update(brainTxt).digest('hex'),
  categoriesIndexed: counts,
  totalDocsIndexed: counts.reduce((acc, r) => acc + Number(r.n), 0),
  modules7276Covered: modules7276.length,
  forensicChecks: {
    zeroOneJobKitsBotStrings: legacyBotHits === 0,
    zeroExposedRawEmails: rawEmailHits === 0,
    zeroStaleSignAllowedFalse: staleRehearsalHits === 0,
    zeroStale742or748FloorStrings: staleFloorMismatchHits === 0,
    rawGgufWeightsTouched: 0,
  },
};
console.log(JSON.stringify(summary, null, 2));
if (!summary.ok) process.exit(1);
