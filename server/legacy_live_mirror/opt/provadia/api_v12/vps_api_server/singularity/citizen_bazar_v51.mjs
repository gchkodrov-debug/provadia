/**
 * PROVADIA v51.0.0-LIVE — PILLAR 1: CITIZEN WORLD FORGE & 70/30 CREATOR BAZAR
 * ==============================================================================
 * - Deterministic natural-language / voice prompt -> <= 25 KB 3D scene-graph JSON
 * - Strict CSP Sandbox Isolation check (rejects external network calls / eval)
 * - Photo-to-3D Custom Prop queue hook (routed to Pillar 3 Private-PC TRELLIS worker)
 * - Strict Coin / Chain 777111 Payment Law (70% Creator / 30% PROVADIA House Treasury)
 *   gated behind FVR-19 REHEARSAL until Founder George flips live production mainnet.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const BAZAR_CREATOR_PCT = 70;
export const BAZAR_HOUSE_PCT = 30;
export const MAX_FORGE_SCENE_BYTES = 25_600; // 25 KB ceiling

export const ARCHITECTURAL_KITS_V51 = Object.freeze({
  alien_gold_cyan: {
    id: 'alien_gold_cyan',
    label: 'Alien-Ship Gold & Electric Cyan',
    primaryHex: '#f5c85b',
    accentHex: '#00e5ff',
    baseHex: '#070b14',
    ambientHz: 432,
  },
  fairytale_crystal: {
    id: 'fairytale_crystal',
    label: 'Fairy-Tale Crystal Spire',
    primaryHex: '#7dd3fc',
    accentHex: '#f0abfc',
    baseHex: '#091229',
    ambientHz: 528,
  },
  sovereign_marble: {
    id: 'sovereign_marble',
    label: 'Sovereign Classical Marble',
    primaryHex: '#e2e8f0',
    accentHex: '#f5c85b',
    baseHex: '#111827',
    ambientHz: 336,
  },
  cyber_obsidian: {
    id: 'cyber_obsidian',
    label: 'Cyber Obsidian Command',
    primaryHex: '#38bdf8',
    accentHex: '#5ceab8',
    baseHex: '#030712',
    ambientHz: 432,
  },
});

const CSP_EXFIL_PATTERN = /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|eval|Function)\b|<script[^>]+src\s*=\s*["']?https?:|window\.open\s*\(\s*["']https?:\/\/(?!provadiacoin\.com)/i;

function writeAtomicUtf8(fp, obj) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  const tmp = `${fp}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmp, Buffer.from(`${JSON.stringify(obj, null, 2)}\n`, 'utf8'));
  fs.renameSync(tmp, fp);
}

function readJsonSafe(fp, fallback) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return fallback;
  }
}

export function compileWorldForgePrompt({
  prompt = 'Build a two-story molten-gold hologram gallery facing the ocean with 6 software pedestals and a cyan skybridge',
  styleKit = 'alien_gold_cyan',
  parcelId = 'WA13_HOME_PARCEL',
  worldCode = 'WA13',
  ownerHandle = 'Citizen',
} = {}) {
  const txt = String(prompt || '').trim();
  const lower = txt.toLowerCase();
  const kit = ARCHITECTURAL_KITS_V51[styleKit]
    || (lower.includes('crystal') ? ARCHITECTURAL_KITS_V51.fairytale_crystal
      : lower.includes('marble') ? ARCHITECTURAL_KITS_V51.sovereign_marble
        : lower.includes('obsidian') || lower.includes('cyber') ? ARCHITECTURAL_KITS_V51.cyber_obsidian
          : ARCHITECTURAL_KITS_V51.alien_gold_cyan);

  const storiesMatch = lower.match(/\b(1|2|3|4|one|two|three|four)[\s-]*(story|stories|floor|floors)\b/);
  const wordToNum = { one: 1, two: 2, three: 3, four: 4 };
  const stories = storiesMatch ? (Number(storiesMatch[1]) || wordToNum[storiesMatch[1]] || 2) : 2;

  const pedMatch = lower.match(/\b(\d{1,2})\s*(?:software\s*)?(pedestal|pedestals|kiosk|kiosks|display|displays)\b/);
  const pedestals = Math.min(20, Math.max(1, pedMatch ? Number(pedMatch[1]) : 6));

  const features = [];
  if (/bridge|skybridge/i.test(txt)) features.push({ type: 'cyan_skybridge', spanM: 12, yM: 3.8 * Math.max(1, stories - 1) });
  if (/ocean|water|harbor|waterfall/i.test(txt)) features.push({ type: 'atlantis_waterfront_vista', facingDeg: 180 });
  if (/gallery|dome|arch|rotunda/i.test(txt)) features.push({ type: 'hologram_rotunda_dome', radiusM: 7.5 });
  if (/portal|door|archway/i.test(txt)) features.push({ type: 'dimensional_arch_gate', widthM: 2.6 });
  if (!features.length) features.push({ type: 'citizen_hologram_plaza', radiusM: 6.0 });

  const nodes = [];
  nodes.push({ id: 'base_pad', kind: 'deck', w: 18, d: 18, h: 0.4, color: kit.baseHex });
  for (let fl = 0; fl < stories; fl += 1) {
    nodes.push({ id: `hall_floor_${fl + 1}`, kind: 'pavilion_level', floor: fl + 1, y: fl * 3.8, w: 14 - fl * 1.2, d: 14 - fl * 1.2, h: 3.5, trim: kit.primaryHex });
  }
  for (let i = 0; i < pedestals; i += 1) {
    const a = (i / pedestals) * Math.PI * 2;
    nodes.push({
      id: `ped_${i + 1}`,
      kind: 'software_pedestal',
      x: Number((Math.cos(a) * 4.8).toFixed(2)),
      y: 0.4,
      z: Number((Math.sin(a) * 4.8).toFixed(2)),
      color: kit.accentHex,
    });
  }
  features.forEach((f, idx) => nodes.push({ id: `feat_${idx + 1}`, ...f }));

  const coreGraph = {
    schemaVersion: '51.0.0-forge',
    parcelId: String(parcelId).slice(0, 64),
    worldCode: String(worldCode).toUpperCase().slice(0, 16),
    ownerHandle: String(ownerHandle).slice(0, 64),
    promptSummary: txt.slice(0, 220),
    kitId: kit.id,
    palette: { primary: kit.primaryHex, accent: kit.accentHex, base: kit.baseHex },
    ambientHz: kit.ambientHz,
    stories,
    pedestalsCount: pedestals,
    nodes,
  };
  const compactJson = JSON.stringify(coreGraph);
  const bytes = Buffer.byteLength(compactJson, 'utf8');
  const layoutSha256 = crypto.createHash('sha256').update(compactJson).digest('hex');

  return {
    ok: bytes <= MAX_FORGE_SCENE_BYTES,
    bytes,
    maxBytes: MAX_FORGE_SCENE_BYTES,
    layoutSha256,
    chain777111DeedContract: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d',
    targetFps: 60,
    sceneGraph: coreGraph,
  };
}

export function createCitizenBazarV51({ stateDir, rootDir, enqueuePcWorkerJob } = {}) {
  const singDir = path.join(stateDir || path.resolve(rootDir || '.', 'state'), 'singularity_v51');
  const bazarPath = path.join(singDir, 'citizen_bazar_v51.json');

  const SEED_LISTINGS = [
    {
      listingId: 'BAZAR-K01-GOLD-GALLERY',
      title: 'Atlantis Two-Story Molten-Gold Hologram Gallery (6 Pedestals)',
      creatorHandle: 'LyraThalassos_Builder',
      creatorWallet: '0x2B9e7F3A114cC9a2E8B5F019C2A748F44E1900A1',
      worldTag: 'W01',
      category: 'room_template',
      coinUsdEquiv: 25,
      sceneSpec: compileWorldForgePrompt({ prompt: 'Two-story molten-gold hologram gallery facing ocean with 6 pedestals and cyan skybridge', styleKit: 'alien_gold_cyan', worldCode: 'W01' }),
    },
    {
      listingId: 'BAZAR-K02-CRYSTAL-ATRIUM',
      title: 'Emerald & Crystal Sky-Sanctuary Atelier Kit',
      creatorHandle: 'AureliaArchitect',
      creatorWallet: '0x8C104b12E03D7A5B928E7A2001D2aD499270B212',
      worldTag: 'W19',
      category: 'architectural_kit',
      coinUsdEquiv: 40,
      sceneSpec: compileWorldForgePrompt({ prompt: 'Three-story crystal dome sanctuary with 8 software pedestals and waterfall', styleKit: 'fairytale_crystal', worldCode: 'W19' }),
    },
    {
      listingId: 'BAZAR-K03-LIBRARY-PEDESTALS',
      title: 'Grand Library OneJobKits Marble Exhibition Wing',
      creatorHandle: 'SovereignMason_W20',
      creatorWallet: '0x4D7F809B0a0411E17e2E72C602D4C9001A120C33',
      worldTag: 'W20',
      category: 'avatar_cosmetic_and_wing',
      coinUsdEquiv: 18,
      sceneSpec: compileWorldForgePrompt({ prompt: 'One-story sovereign marble exhibition hall with 10 kiosks', styleKit: 'sovereign_marble', worldCode: 'W20' }),
    },
  ];

  let store = readJsonSafe(bazarPath, {
    schemaVersion: '51.0.0-live',
    listings: SEED_LISTINGS.map((s) => ({
      listingId: s.listingId,
      title: s.title,
      creatorHandle: s.creatorHandle,
      creatorWallet: s.creatorWallet,
      worldTag: s.worldTag,
      category: s.category,
      coinUsdEquiv: s.coinUsdEquiv,
      layoutSha256: s.sceneSpec.layoutSha256,
      sceneBytes: s.sceneSpec.bytes,
      sceneGraph: s.sceneSpec.sceneGraph,
      cspSandboxIsolated: true,
      acceptedRails: ['provadia_coin', 'chain_777111_contracts'],
      creatorCutPct: BAZAR_CREATOR_PCT,
      houseCutPct: BAZAR_HOUSE_PCT,
      createdAtUtc: '2026-12-17T09:00:00.000Z',
    })),
    rehearsalOrders: [],
    trellisQueueCount: 0,
  });

  function persist() {
    writeAtomicUtf8(bazarPath, store);
  }

  function listListings({ worldTag = '' } = {}) {
    const wt = String(worldTag || '').toUpperCase().trim();
    const items = wt ? store.listings.filter((l) => l.worldTag === wt) : store.listings;
    return {
      ok: true,
      version: '51.0.0-live',
      creatorCutPct: BAZAR_CREATOR_PCT,
      houseCutPct: BAZAR_HOUSE_PCT,
      acceptedRails: ['provadia_coin', 'chain_777111_contracts'],
      listings: items.slice(-60),
    };
  }

  function publishListing(payload = {}) {
    const scriptBody = String(payload.bladeScript || payload.miniBladeCode || '');
    if (scriptBody && CSP_EXFIL_PATTERN.test(scriptBody)) {
      return {
        ok: false,
        statusCode: 400,
        code: 'ERR_BAZAR_CSP_EXFILTRATION_FORBIDDEN',
        message: 'Creator Bazar custom mini-blades run strictly CSP-isolated with zero external network exfiltration.',
      };
    }

    let sceneGraph = payload.sceneGraph;
    if (!sceneGraph || typeof sceneGraph !== 'object') {
      sceneGraph = compileWorldForgePrompt({
        prompt: payload.prompt || payload.title || 'Citizen hologram gallery',
        styleKit: payload.styleKit || 'alien_gold_cyan',
        parcelId: payload.parcelId || 'PARCEL_CITIZEN',
        worldCode: payload.worldTag || 'WA13',
        ownerHandle: payload.creatorHandle || 'Citizen',
      }).sceneGraph;
    }

    const compact = JSON.stringify(sceneGraph);
    const bytes = Buffer.byteLength(compact, 'utf8');
    if (bytes > MAX_FORGE_SCENE_BYTES) {
      return {
        ok: false,
        statusCode: 400,
        code: 'ERR_FORGE_SCENE_EXCEEDS_25KB',
        message: `Scene-graph JSON is ${bytes} bytes (max ${MAX_FORGE_SCENE_BYTES} bytes).`,
      };
    }

    const layoutSha256 = crypto.createHash('sha256').update(compact).digest('hex');
    const listingId = `BAZAR-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const item = {
      listingId,
      title: String(payload.title || 'Custom Citizen 3D World Pack').slice(0, 120),
      creatorHandle: String(payload.creatorHandle || 'CitizenCreator').slice(0, 64),
      creatorWallet: String(payload.creatorWallet || '0x0000000000000000000000000000000000000000').slice(0, 64),
      worldTag: String(payload.worldTag || 'W01').toUpperCase().slice(0, 12),
      category: String(payload.category || 'room_template').slice(0, 48),
      coinUsdEquiv: Math.max(1, Number(payload.coinUsdEquiv ?? payload.usd ?? 20)),
      layoutSha256,
      sceneBytes: bytes,
      sceneGraph,
      cspSandboxIsolated: true,
      acceptedRails: ['provadia_coin', 'chain_777111_contracts'],
      creatorCutPct: BAZAR_CREATOR_PCT,
      houseCutPct: BAZAR_HOUSE_PCT,
      createdAtUtc: new Date().toISOString(),
    };
    store.listings.push(item);
    if (store.listings.length > 250) store.listings = store.listings.slice(-250);
    persist();
    return { ok: true, statusCode: 200, listing: item };
  }

  function evaluateBazarCheckout(payload = {}) {
    const rail = String(payload.rail || payload.selectedRail || 'provadia_coin').toLowerCase().trim();
    if (rail !== 'provadia_coin' && rail !== 'chain_777111_contracts') {
      return {
        ok: false,
        statusCode: 400,
        code: 'ERR_BAZAR_COIN_OR_777111_ONLY',
        message: 'In-City Creator Bazar strictly settles in PROVADIA Coin or Chain 777111 Smart Contracts ONLY.',
        acceptedRails: ['provadia_coin', 'chain_777111_contracts'],
        renderStripeButton: false,
        renderPayPalButton: false,
      };
    }

    const found = store.listings.find((l) => l.listingId === payload.listingId) || store.listings[0];
    const totalUsdEquiv = Number((payload.coinUsdEquiv ?? found?.coinUsdEquiv ?? 25).toFixed(2));
    if (!Number.isFinite(totalUsdEquiv) || totalUsdEquiv <= 0) {
      return { ok: false, statusCode: 400, code: 'INVALID_BAZAR_AMOUNT' };
    }

    const creatorShareUsdEquiv = Number((totalUsdEquiv * (BAZAR_CREATOR_PCT / 100)).toFixed(6));
    const houseShareUsdEquiv = Number((totalUsdEquiv - creatorShareUsdEquiv).toFixed(6));

    const orderTicket = {
      ticketId: `BAZ51-${Date.now().toString(36).toUpperCase()}`,
      listingId: found?.listingId || payload.listingId || 'CUSTOM_KIT',
      rail,
      settlementContract: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0', // ProvadiaMerchantCommerce
      totalUsdEquiv,
      creatorCutPct: BAZAR_CREATOR_PCT,
      houseCutPct: BAZAR_HOUSE_PCT,
      creatorShareUsdEquiv,
      houseShareUsdEquiv,
      creatorWallet: found?.creatorWallet || null,
      founderGate: 'REHEARSAL_FVR19',
      liveChargeExecuted: false,
      createdAtUtc: new Date().toISOString(),
    };
    store.rehearsalOrders.push(orderTicket);
    if (store.rehearsalOrders.length > 200) store.rehearsalOrders = store.rehearsalOrders.slice(-200);
    persist();
    return { ok: true, statusCode: 200, orderTicket };
  }

  function queuePhotoTo3dProp(payload = {}) {
    const job = typeof enqueuePcWorkerJob === 'function'
      ? enqueuePcWorkerJob({
        jobType: 'TRELLIS_PHOTO_TO_GLB',
        payload: {
          propName: String(payload.propName || 'Citizen Custom 3D Prop').slice(0, 80),
          worldCode: String(payload.worldCode || 'WA13').toUpperCase(),
          imageDigestSha256: crypto.createHash('sha256').update(String(payload.imagePreviewHash || payload.propName || 'seed')).digest('hex'),
          proceduralProxyReady: true,
        },
      })
      : { jobId: `TRELLIS-${Date.now().toString(36).toUpperCase()}`, status: 'QUEUED_FOR_PRIVATE_PC_WAKE' };

    store.trellisQueueCount += 1;
    persist();
    return {
      ok: true,
      mode: 'PROCEDURAL_PROXY_IMMEDIATE_AND_TRELLIS_QUEUED',
      job,
      offlinePreviewShape: 'parametric_pedestal_crystal',
    };
  }

  return {
    compileWorldForgePrompt,
    listListings,
    publishListing,
    evaluateBazarCheckout,
    queuePhotoTo3dProp,
  };
}
