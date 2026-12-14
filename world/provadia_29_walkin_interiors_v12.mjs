/**
 * PROVADIA v12.0 — 29-World Real 3D Walk-In Multi-Room House Engine & PROVADIA Harbor Gate Arch
 * Files 188, 189, 190 & Style Law Doc 139:
 *   Deep patinated antique bronze · Burnished antique gold · Obsidian chiaroscuro · Sapphire-cyan energy channels.
 *   Nothing Regular!
 *
 * Exports:
 *   1. buildWorldWalkInHouseV12(THREE, mats, holoScreens, worldCode, worldDef)
 *      -> { group, rooms, spawnPos, bounds, solnikRig, instrumentRig, update(dt, t, playerPos), getCurrentRoom(pos), triggerSurferDemo() }
 *   2. buildProvadiaGateArchV12(THREE, mats)
 *      -> THREE.Group (Monumental engraved bronze/gold arch with "PROVADIA" carved across the lintel)
 */

import { createW15LiveBlueHologramBoard } from './w15_live_blue_hologram_v12_2.mjs';

const WORLD_CANONICAL_FALLBACKS = {
  W01: { num: 1, name: 'The Eternal Archive', instrument: 'The Unending Leaf', accent: '#54ecff', glow: '#f0c975', glowName: 'Burnished Gold', accessory: 'Archive Scroll' },
  W02: { num: 2, name: 'The Living Mint', instrument: 'The Hollow Die', accent: '#f0c975', glow: '#f0c975', glowName: 'Burnished Gold', accessory: 'Minting Die' },
  W03: { num: 3, name: 'The Umbrella Galaxy', instrument: 'The Common Vault', accent: '#5ceab8', glow: '#f0c975', glowName: 'Burnished Gold', accessory: 'Hearth Lantern' },
  W04: { num: 4, name: 'The Living Agora', instrument: 'The Many-Mouthed Stone', accent: '#ffd27e', glow: '#f0c975', glowName: 'Burnished Gold', accessory: 'Agora Bell' },
  W05: { num: 5, name: 'Chamber of Possibilities', instrument: 'The Third Threshold', accent: '#dce8f5', glow: '#e2ecfa', glowName: 'Luminous Silver', accessory: 'Threshold Compass' },
  W06: { num: 6, name: 'The Software Factory', instrument: 'The Mother Seam', accent: '#24f0ff', glow: '#24f0ff', glowName: 'Electric Cyan', accessory: "Maker's Hammer of Light" },
  W07: { num: 7, name: 'Observatory Intelligence', instrument: 'The Eclipse Well', accent: '#8ab4ff', glow: '#f0c975', glowName: 'Burnished Gold', accessory: 'Eclipse Lens' },
  W08: { num: 8, name: 'The Time Machine', instrument: 'The Returning Fault', accent: '#f5b96b', glow: '#f5b96b', glowName: 'Amber Chronology', accessory: 'Chronicle Hourglass' },
  W09: { num: 9, name: 'The Chamber of Trust', instrument: 'The Witness Fracture', accent: '#85f2c8', glow: '#85f2c8', glowName: 'Emerald Witness', accessory: 'Scales of Trust' },
  W10: { num: 10, name: 'Intelligence Universe', instrument: 'The Hollow Knot', accent: '#7be0ff', glow: '#7be0ff', glowName: 'Polar Quartz Cyan', accessory: 'Prism Staff' },
  W11: { num: 11, name: 'The Underground Mine', instrument: 'The Vein Eater', accent: '#d49b4b', glow: '#e8a858', glowName: 'Halite Amber', accessory: 'Halite Lantern' },
  W12: { num: 12, name: 'The Space Worlds', instrument: 'The Far Shore', accent: '#9ab8ff', glow: '#9ab8ff', glowName: 'Starlight Sapphire', accessory: 'Orbital Astrolabe' },
  W13: { num: 13, name: 'Social Media Universe', instrument: 'The Bronze Murmuration', accent: '#ffae66', glow: '#ffae66', glowName: 'Saffron Echo', accessory: 'Bronze Herald Quill' },
  W14: { num: 14, name: 'The Software Hospital', instrument: 'The Suture Engine', accent: '#5ceab8', glow: '#5ceab8', glowName: 'Jade Vitality', accessory: 'Suture Staff' },
  W15: { num: 15, name: 'The AI Workforce', instrument: 'The Walking Mandate', accent: '#54ecff', glow: '#54ecff', glowName: 'Mandate Cyan', accessory: 'Command Baton' },
  W16: { num: 16, name: 'Web3 Services', instrument: 'The Passage Stone', accent: '#4de1e8', glow: '#4de1e8', glowName: 'Abyssal Teal', accessory: 'Passage Key' },
  W17: { num: 17, name: 'The Idea Foundry', instrument: 'The Seed of Arguments', accent: '#ffd466', glow: '#ffd466', glowName: 'Foundry Gold', accessory: 'Spark Dividers' },
  W18: { num: 18, name: 'Sovereign Estates & Digital City', instrument: 'The Folded Acre', accent: '#f0c975', glow: '#e8c474', glowName: 'Sanctuary Gold', accessory: 'Homestead Key' },
  W19: { num: 19, name: 'Global Merchant Alliance', instrument: 'The Covenant Hem', accent: '#e8b35a', glow: '#e8b35a', glowName: 'Caravan Ochre', accessory: 'Covenant Signet' },
  W20: { num: 20, name: 'Wallet, Exchange & DeFi Universe', instrument: 'The Divided Tide', accent: '#ffd06b', glow: '#ffd06b', glowName: 'Sovereign Bullion', accessory: 'Twin-Coin Balance' },
  W21: { num: 21, name: 'Blockchain Nervous System', instrument: 'The Root of Echoes', accent: '#54ecff', glow: '#54ecff', glowName: 'Neural Sapphire', accessory: 'Spine Scepter' },
  W22: { num: 22, name: 'Eternal Gallery of NFTs', instrument: 'The Portrait in Air', accent: '#e8788a', glow: '#f08ea0', glowName: 'Gallery Rose-Gold', accessory: 'Curator Frame Torch' },
  W23: { num: 23, name: 'The Eternal Builders', instrument: 'The Bridge That Walks', accent: '#d8aa64', glow: '#d8aa64', glowName: 'Master Bronze', accessory: 'Golden Try-Square' },
  W24: { num: 24, name: 'The Infinite Academy', instrument: 'The Twin Rain', accent: '#98d6ff', glow: '#98d6ff', glowName: 'Academy Azure', accessory: 'Twin-Rain Scroll' },
  W25: { num: 25, name: 'The Eternal Spellforge', instrument: 'The Verb Comb', accent: '#b594ff', glow: '#b594ff', glowName: 'Harmonic Violet', accessory: 'Kinetic Tuning Fork' },
  W26: { num: 26, name: 'The Vault of Eternity', instrument: 'The Strata Seal', accent: '#c89b52', glow: '#d4a65a', glowName: 'Vault Amber', accessory: 'Strata Signet' },
  W27: { num: 27, name: 'The Crystal Dominion', instrument: 'The Crystal Grammar', accent: '#8ff4ff', glow: '#8ff4ff', glowName: 'Diamond Ice', accessory: 'Crystal Facet Wand' },
  W28: { num: 28, name: 'Constellation of Minds', instrument: 'The Listening Harp', accent: '#a8c8ff', glow: '#a8c8ff', glowName: 'Celestial Indigo', accessory: 'Starlight Harp' },
  W29: { num: 29, name: 'The Sovereign Shield', instrument: 'The Unbroken Brow', accent: '#f0c975', glow: '#f5ce74', glowName: 'Sovereign Aegis Gold', accessory: 'Sovereign Shield Aegis' },
};

const REAL_NFT_CONSTANTS = {
  mint: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  coverUrl: 'https://gateway.irys.xyz/FazE3gdT7SvqV9QRyBfhJfK83C7q5ajRXL2hK8Qaeq2X',
  solanaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  chainId: 777111,
  rpcUrl: 'https://rpc.provadiacoin.com',
};

const SURFER_STAGES = [
  { name: 'PRESENT', start: 0.0, end: 1.5 },
  { name: 'AWAKEN', start: 1.5, end: 3.0 },
  { name: 'SEPARATE', start: 3.0, end: 5.0 },
  { name: 'REVEAL', start: 5.0, end: 7.0 },
  { name: 'EXPLAIN', start: 7.0, end: 9.0 },
  { name: 'DEMONSTRATE', start: 9.0, end: 11.5 },
  { name: 'REASSEMBLE', start: 11.5, end: 14.0 },
];

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function parseHexColor(val, fallback = 0xf0c975) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const m = val.match(/#?([0-9a-fA-F]{6})/);
    if (m) return parseInt(m[1], 16);
  }
  return fallback;
}

/**
 * Resolves exact File 188 Solnik MCR-0150 glow & accessory law for any world W01..W29.
 */
function resolveSolnikLaw(code, worldDef, fallback) {
  const num = fallback.num || parseInt(code.slice(1), 10) || 1;
  // Exact File 188 rules take absolute precedence:
  // W05 -> Silver, W06 -> Electric Cyan + Maker's Hammer of Light, W01-W04 & W07 -> Gold base,
  // W08+ -> World-colored glow, W09+ -> World-fitted glow + accessory
  if (code === 'W05') {
    return { hex: 0xe2ecfa, css: '#e2ecfa', label: 'SILVER (W05 Chamber of Possibilities)', accessory: 'Threshold Compass', isHammer: false };
  }
  if (code === 'W06') {
    return { hex: 0x24f0ff, css: '#24f0ff', label: "ELECTRIC CYAN + Maker's Hammer of Light (W06)", accessory: "Maker's Hammer of Light", isHammer: true };
  }
  if (num <= 7) {
    return { hex: 0xf0c975, css: '#f0c975', label: `GOLD BASE (${code})`, accessory: fallback.accessory, isHammer: false };
  }
  const defGlow = worldDef && worldDef.solnikGlow;
  const rawHex = (typeof defGlow === 'object' && defGlow ? (defGlow.hex || defGlow.color) : defGlow) || fallback.glow;
  const hex = parseHexColor(rawHex, parseHexColor(fallback.glow, 0x54ecff));
  const css = '#' + hex.toString(16).padStart(6, '0');
  const accessory = (typeof defGlow === 'object' && defGlow && defGlow.accessory) || fallback.accessory;
  return {
    hex,
    css,
    label: num >= 9 ? `${fallback.glowName} + ${accessory}` : `${fallback.glowName} (${code})`,
    accessory,
    isHammer: false,
  };
}

/**
 * Generates an engraved antique bronze/obsidian plaque CanvasTexture (safe in Node & browser).
 */
function createEngravedPlaqueMaterial(THREE, title, subtitle, accentCss = '#54ecff', bgHex = '#141925', w = 512, h = 160) {
  if (typeof document === 'undefined') {
    return new THREE.MeshStandardMaterial({
      color: 0x242018,
      emissive: new THREE.Color(parseHexColor(accentCss, 0x54ecff)),
      emissiveIntensity: 0.25,
      roughness: 0.45,
      metalness: 0.35,
    });
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep obsidian-bronze chiaroscuro plate
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, bgHex);
  g.addColorStop(0.5, '#1e1912');
  g.addColorStop(1, '#101622');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Outer burnished gold border & inner sapphire hairline
  ctx.strokeStyle = '#d9b058';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.strokeStyle = accentCss;
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  // Corner bronze rivets
  ctx.fillStyle = '#f0c975';
  for (const [rx, ry] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6dca0';
  ctx.font = `bold ${h > 130 ? 30 : 24}px Georgia, serif`;
  ctx.fillText(String(title || '').slice(0, 36), w * 0.5, subtitle ? h * 0.4 : h * 0.5);

  if (subtitle) {
    ctx.fillStyle = accentCss;
    ctx.font = `bold ${h > 130 ? 18 : 15}px monospace`;
    ctx.fillText(String(subtitle).slice(0, 52), w * 0.5, h * 0.72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.38,
    metalness: 0.25,
    emissive: new THREE.Color(0x282014),
    emissiveIntensity: 0.42,
  });
}

/**
 * Generates the W22 One-of-One Living Coin NFT procedural cover canvas (upgraded if live Irys cover loads).
 */
function createLivingCoinNftGalleryMaterial(THREE) {
  if (typeof document === 'undefined') {
    return new THREE.MeshStandardMaterial({ color: 0xd9b058, emissive: new THREE.Color(0x4a3412), emissiveIntensity: 0.5 });
  }
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 768;
  const ctx = c.getContext('2d');
  const cx = 384;
  const cy = 360;

  const bg = ctx.createRadialGradient(cx, cy, 24, cx, cy, 420);
  bg.addColorStop(0, '#10344c');
  bg.addColorStop(0.45, '#19140e');
  bg.addColorStop(1, '#080b12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 768);

  // Outer engraved gallery border
  ctx.strokeStyle = '#f0c975';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 732, 732);
  ctx.strokeStyle = '#54ecff';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 704, 704);

  // Sculpted 31-ring Living Coin emblem
  const coinG = ctx.createRadialGradient(cx, cy, 18, cx, cy, 230);
  coinG.addColorStop(0, '#c8ffff');
  coinG.addColorStop(0.24, '#54ecff');
  coinG.addColorStop(0.5, '#c9973e');
  coinG.addColorStop(0.84, '#6e4e1e');
  coinG.addColorStop(1, '#2a1d0d');
  ctx.fillStyle = coinG;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.fill();

  for (let r = 64; r <= 216; r += 30) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 60 === 0 ? '#ffe099' : 'rgba(84,236,255,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff0c8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('PROVADIA · LIVING COIN', cx, 94);
  ctx.fillStyle = '#54ecff';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('ONE OF ONE · SOLANA MAINNET (2026-12-08)', cx, 636);
  ctx.fillStyle = '#f0c975';
  ctx.font = '18px monospace';
  ctx.fillText(REAL_NFT_CONSTANTS.mint, cx, 678);
  ctx.fillStyle = '#9adcf0';
  ctx.font = '16px monospace';
  ctx.fillText('READ-ONLY VERIFIED ON-CHAIN MUSEUM RECORD', cx, 714);

  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.28,
    metalness: 0.18,
    emissive: new THREE.Color(0x202630),
    emissiveIntensity: 0.4,
  });

  // Non-blocking optional live Irys cover hydration in browser
  if (typeof Image !== 'undefined' && typeof window !== 'undefined') {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.drawImage(img, 42, 42, 684, 560);
        ctx.fillStyle = 'rgba(8,12,20,0.82)';
        ctx.fillRect(36, 610, 696, 122);
        ctx.fillStyle = '#f8dea0';
        ctx.font = 'bold 24px Georgia, serif';
        ctx.fillText('PROVADIA — THE LIVING COIN (1 OF 1)', cx, 646);
        ctx.fillStyle = '#54ecff';
        ctx.font = '18px monospace';
        ctx.fillText(REAL_NFT_CONSTANTS.mint, cx, 688);
        tex.needsUpdate = true;
      };
      img.src = REAL_NFT_CONSTANTS.coverUrl;
    } catch (_) {
      // Keep procedural gallery artwork cleanly
    }
  }
  return mat;
}

/**
 * Builds the Style Law Doc 139 material palette (antique bronze, burnished gold,
 * obsidian chiaroscuro, luminous sapphire-cyan energy channels — warm-lit for interiors).
 */
function createStyleLawMaterials(THREE, mats, accentHex) {
  const m = mats || {};
  const mk = (hex, rough, metal, opts = {}) =>
    new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal, ...opts });

  return {
    obsidianFloor: mk(0x1b212e, 0.34, 0.28),
    obsidianWall: mk(0x232938, 0.56, 0.22),
    antiqueBronze: mk(0x5c4629, 0.42, 0.54, { emissive: new THREE.Color(0x171006), emissiveIntensity: 0.35 }),
    burnishedGold: mk(0xdcb45c, 0.32, 0.48, { emissive: new THREE.Color(0x2c1f08), emissiveIntensity: 0.42 }),
    warmLimestone: m.marbleTrim ? m.marbleTrim.clone() : mk(0xe6decb, 0.64, 0.08),
    vaultPlaster: mk(0x3a3228, 0.78, 0.08, { emissive: new THREE.Color(0x1a150e), emissiveIntensity: 0.35 }),
    sapphireEnergy: mk(0x54ecff, 0.16, 0.12, { emissive: new THREE.Color(0x38d8ff), emissiveIntensity: 1.75 }),
    worldAccent: mk(accentHex, 0.24, 0.22, { emissive: new THREE.Color(accentHex), emissiveIntensity: 1.15 }),
    crimsonVelvet: mk(0x7c1e28, 0.9, 0.04),
    shelfGlass: mk(0xcceeff, 0.12, 0.1, { transparent: true, opacity: 0.32, side: THREE.DoubleSide }),
    warmOak: m.plankedPier ? m.plankedPier.clone() : mk(0x7c5a3b, 0.78, 0.05),
    ashlar: m.ashlarStone ? m.ashlarStone.clone() : mk(0xbfb49e, 0.8, 0.05),
  };
}

/**
 * Builds the 3D Sculptural AI Surfer Living Instrument executing the 7-stage animation:
 * PRESENT -> AWAKEN -> SEPARATE -> REVEAL -> EXPLAIN -> DEMONSTRATE -> REASSEMBLE
 */
function buildLivingInstrumentRig(THREE, styleMats, instrumentName, worldCode, accentCss) {
  const group = new THREE.Group();
  group.name = `LivingInstrument_${worldCode}`;

  // Stepped obsidian & burnished gold ceremonial dais
  const daisBot = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 3.05, 0.36, 12), styleMats.obsidianFloor);
  daisBot.position.y = 0.18;
  group.add(daisBot);
  const daisRing = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.07, 8, 32), styleMats.burnishedGold);
  daisRing.rotation.x = Math.PI * 0.5;
  daisRing.position.y = 0.36;
  group.add(daisRing);
  const daisTop = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.25, 0.52, 12), styleMats.antiqueBronze);
  daisTop.position.y = 0.62;
  group.add(daisTop);
  const energyRing = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.055, 8, 28), styleMats.sapphireEnergy);
  energyRing.rotation.x = Math.PI * 0.5;
  energyRing.position.y = 0.88;
  group.add(energyRing);

  // Articulated kinetic assembly centered at y = 2.65
  const corePivot = new THREE.Group();
  corePivot.position.y = 2.65;
  group.add(corePivot);

  // Central Living Heart Crystalline Core
  const heartCoreMat = styleMats.sapphireEnergy.clone();
  const heartCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 1), heartCoreMat);
  corePivot.add(heartCore);

  // 4 Sculpted Concentric Interlocking Antique-Bronze / Burnished-Gold Rings
  const rings = [];
  const ringSpecs = [
    { r: 0.96, tube: 0.085, mat: styleMats.burnishedGold, baseRot: [0.35, 0.0, 0.2], restY: 0.0, sepY: -0.65, sepR: 0.18 },
    { r: 1.24, tube: 0.08, mat: styleMats.antiqueBronze, baseRot: [-0.45, 0.5, 0.3], restY: 0.0, sepY: -0.22, sepR: 0.32 },
    { r: 1.52, tube: 0.075, mat: styleMats.burnishedGold, baseRot: [0.6, -0.4, -0.25], restY: 0.0, sepY: 0.25, sepR: 0.45 },
    { r: 1.78, tube: 0.065, mat: styleMats.worldAccent, baseRot: [Math.PI * 0.5, 0.0, 0.0], restY: 0.0, sepY: 0.72, sepR: 0.55 },
  ];
  for (const rs of ringSpecs) {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(rs.r, rs.tube, 8, 32), rs.mat);
    mesh.rotation.set(rs.baseRot[0], rs.baseRot[1], rs.baseRot[2]);
    corePivot.add(mesh);
    rings.push({ mesh, ...rs });
  }

  // 4 Radial Articulated Sculptural Wing-Blades (expand radially on SEPARATE!)
  const blades = [];
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const holder = new THREE.Group();
    const bladeBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.38, 0.56), styleMats.antiqueBronze);
    holder.add(bladeBody);
    const bladeVein = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.18, 0.1), styleMats.sapphireEnergy);
    holder.add(bladeVein);
    const bladeCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 4), styleMats.burnishedGold);
    bladeCap.position.y = 0.92;
    holder.add(bladeCap);
    const restR = 1.08;
    holder.position.set(Math.cos(ang) * restR, 0, Math.sin(ang) * restR);
    holder.rotation.y = -ang;
    corePivot.add(holder);
    blades.push({ mesh: holder, ang, restR });
  }

  // Floating engraved plaque naming the world's Living Instrument
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.85),
    createEngravedPlaqueMaterial(THREE, instrumentName, `${worldCode} · AI SURFER LIVING INSTRUMENT`, accentCss, '#121824', 512, 128)
  );
  plaque.position.set(0, 0.62, 2.38);
  plaque.rotation.x = -0.32;
  group.add(plaque);

  let demoActive = false;
  let demoElapsed = 0;
  let currentStage = 'IDLE';

  function triggerDemo() {
    demoActive = true;
    demoElapsed = 0;
    currentStage = 'PRESENT';
  }

  function update(dt, t) {
    const safeDt = Math.min(0.1, Math.max(0, Number(dt) || 0.016));
    if (demoActive) {
      demoElapsed += safeDt;
      if (demoElapsed >= 14.0) {
        demoActive = false;
        demoElapsed = 0;
        currentStage = 'IDLE';
      } else {
        for (const st of SURFER_STAGES) {
          if (demoElapsed >= st.start && demoElapsed <= st.end) {
            currentStage = st.name;
            break;
          }
        }
      }
    }

    // Compute exact normalized separation & excitation factors across the 7 stages
    let lift = 0;
    let sep = 0;
    let spinBoost = 1.0;
    let fanTilt = 0;
    let glowPower = 1.45;

    if (demoActive) {
      const e = demoElapsed;
      // PRESENT (0-1.5) -> AWAKEN (1.5-3.0) -> SEPARATE (3.0-5.0) -> REVEAL (5.0-7.0)
      // -> EXPLAIN (7.0-9.0) -> DEMONSTRATE (9.0-11.5) -> REASSEMBLE (11.5-14.0)
      const awaken = smoothstep(1.5, 3.0, e) * (1.0 - smoothstep(12.2, 13.8, e));
      const expand = smoothstep(3.0, 5.0, e) * (1.0 - smoothstep(11.5, 13.6, e));
      const explain = smoothstep(7.0, 8.2, e) * (1.0 - smoothstep(8.8, 9.6, e));
      const demoSpin = smoothstep(9.0, 9.6, e) * (1.0 - smoothstep(11.0, 11.8, e));

      lift = awaken * 1.15;
      sep = expand;
      fanTilt = explain * 0.65;
      spinBoost = 1.0 + awaken * 1.2 + expand * 1.8 + demoSpin * 3.4;
      glowPower = 1.5 + awaken * 1.1 + demoSpin * 0.8;
    }

    corePivot.position.y = 2.65 + lift + Math.sin(t * 1.4) * 0.08;
    corePivot.rotation.y = t * 0.35 * (demoActive ? 1.6 : 1.0);
    heartCore.rotation.y = -t * 1.1 * spinBoost;
    heartCore.rotation.x = t * 0.6;
    const pulseScale = 1.0 + Math.sin(t * 3.2) * 0.08 + sep * 0.25;
    heartCore.scale.setScalar(pulseScale);
    heartCoreMat.emissiveIntensity = glowPower;

    rings.forEach((r, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      r.mesh.position.y = r.restY + r.sepY * sep;
      r.mesh.scale.setScalar(1.0 + r.sepR * sep);
      r.mesh.rotation.x = r.baseRot[0] + Math.sin(t * 0.8 + idx) * 0.14 + fanTilt * dir;
      r.mesh.rotation.y = r.baseRot[1] + t * (0.45 + idx * 0.18) * dir * spinBoost;
      r.mesh.rotation.z = r.baseRot[2] + t * 0.25 * dir * sep;
    });

    blades.forEach((b, idx) => {
      const rad = b.restR + sep * 1.45;
      const orbitAng = b.ang + (demoActive ? demoElapsed * 0.55 * sep : 0);
      b.mesh.position.set(
        Math.cos(orbitAng) * rad,
        Math.sin(t * 2.2 + idx * 1.57) * (0.06 + sep * 0.32),
        Math.sin(orbitAng) * rad
      );
      b.mesh.rotation.y = -orbitAng;
      b.mesh.rotation.z = fanTilt + sep * 0.38;
    });
  }

  return {
    group,
    name: instrumentName,
    get state() {
      return demoActive ? 'ANIMATING' : 'IDLE';
    },
    get stageName() {
      return currentStage;
    },
    get progress() {
      return demoActive ? Number((demoElapsed / 14.0).toFixed(3)) : 0;
    },
    triggerDemo,
    update,
  };
}

/**
 * Builds the 3D Solnik MCR-0150 Inhabitant Rig honoring the exact File 188 Glow Law:
 * - W01-W04, W07: Gold base
 * - W05: Silver
 * - W06: Electric Cyan + Maker's Hammer of Light
 * - W08+: World-colored glow
 * - W09+: World-fitted glow + accessory
 */
function buildSolnikRig(THREE, styleMats, solnikLaw, worldCode) {
  const group = new THREE.Group();
  group.name = `Solnik_MCR0150_${worldCode}`;

  const glowMat = new THREE.MeshStandardMaterial({
    color: solnikLaw.hex,
    emissive: new THREE.Color(solnikLaw.hex),
    emissiveIntensity: 1.9,
    roughness: 0.2,
    metalness: 0.15,
  });
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x1e2536, roughness: 0.62, metalness: 0.28 });
  const armorMat = styleMats.antiqueBronze;
  const goldMat = styleMats.burnishedGold;

  // Standing sculpted figure (1.88m tall)
  for (const lx of [-0.13, 0.13]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.072, 0.78, 8), armorMat);
    leg.position.set(lx, 0.39, 0);
    group.add(leg);
  }
  const lowerRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.64, 10), robeMat);
  lowerRobe.position.y = 0.78;
  group.add(lowerRobe);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.22, 0.58, 10), armorMat);
  torso.position.y = 1.24;
  group.add(torso);

  // Luminous File 188 Chest Core & Mantle Aura Trim
  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
  chestCore.position.set(0, 1.3, 0.24);
  group.add(chestCore);
  const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.2, 10), goldMat);
  mantle.position.y = 1.46;
  group.add(mantle);

  // Head + Luminous Visor + Floating Sovereign Halo
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 10), armorMat);
  head.position.y = 1.72;
  group.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.065, 0.08), glowMat);
  visor.position.set(0, 1.73, 0.15);
  group.add(visor);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 24), glowMat);
  halo.position.set(0, 1.98, -0.02);
  halo.rotation.x = Math.PI * 0.42;
  group.add(halo);

  // Articulated Left & Right Arms
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.56, 8), robeMat);
  leftArm.position.set(-0.32, 1.25, 0.08);
  leftArm.rotation.set(-0.35, 0, 0.18);
  group.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.32, 1.44, 0.0);
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.56, 8), robeMat);
  rightArm.position.set(0, -0.22, 0.14);
  rightArm.rotation.set(-0.72, 0, -0.14);
  rightArmPivot.add(rightArm);

  // Exact File 188 Accessory: Electric Cyan Maker's Hammer of Light in W06, or world-fitted relic!
  if (solnikLaw.isHammer) {
    const hammerGroup = new THREE.Group();
    hammerGroup.name = 'Solnik_MakersHammerOfLight';
    hammerGroup.position.set(0.06, -0.38, 0.36);
    hammerGroup.rotation.set(0.22, 0, -0.25);
    const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.92, 8), goldMat);
    hammerGroup.add(haft);
    const headBlock = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.22), glowMat);
    headBlock.position.y = 0.42;
    hammerGroup.add(headBlock);
    const headCap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.26), goldMat);
    headCap.position.y = 0.42;
    hammerGroup.add(headCap);
    rightArmPivot.add(hammerGroup);
  } else {
    // World-fitted luminous scepter / emblem accessory
    const relic = new THREE.Group();
    relic.position.set(0.04, -0.36, 0.34);
    relic.rotation.set(0.28, 0, -0.15);
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.88, 8), goldMat);
    relic.add(staff);
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
    tip.position.y = 0.46;
    relic.add(tip);
    rightArmPivot.add(relic);
  }
  group.add(rightArmPivot);

  // Dedicated warm aura light on Solnik so his world-fitted glow illuminates nearby marble
  const auraLight = new THREE.PointLight(solnikLaw.hex, 2.2, 9.5, 1.5);
  auraLight.position.set(0, 1.55, 0.35);
  group.add(auraLight);

  // Small engraved floor baseplate for Solnik
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.08, 12), styleMats.obsidianFloor);
  basePlate.position.y = 0.04;
  group.add(basePlate);
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.028, 6, 20), glowMat);
  baseTrim.rotation.x = Math.PI * 0.5;
  baseTrim.position.y = 0.08;
  group.add(baseTrim);

  function update(t, playerPos) {
    halo.rotation.z = t * 0.9;
    halo.position.y = 1.98 + Math.sin(t * 2.2) * 0.035;
    chestCore.rotation.y = t * 1.4;
    rightArmPivot.rotation.x = Math.sin(t * 1.6) * 0.09;
    glowMat.emissiveIntensity = 1.7 + Math.sin(t * 2.8) * 0.25;
    if (playerPos && typeof playerPos.x === 'number' && typeof playerPos.z === 'number') {
      const dx = playerPos.x - group.position.x;
      const dz = playerPos.z - group.position.z;
      if (dx * dx + dz * dz > 0.25) {
        const targetYaw = Math.atan2(dx, dz);
        group.rotation.y += (targetYaw - group.rotation.y) * 0.08;
      }
    }
  }

  return {
    group,
    glowColorHex: solnikLaw.css,
    glowLabel: solnikLaw.label,
    accessoryName: solnikLaw.accessory,
    update,
  };
}

/**
 * Mounts a live Chain 777111 Holographic Screen inside the Entry Rotunda.
 */
function mountInteriorHoloScreen(THREE, parent, styleMats, holoScreens, worldCode, worldName, accentCss) {
  const width = 7.4;
  const height = 4.0;
  const x = 0;
  const y = 5.1;
  const z = -10.8;

  if (holoScreens && typeof holoScreens.createScreen === 'function') {
    const created = holoScreens.createScreen({
      kind: 'TOWN',
      worldCode,
      townName: worldName,
      title: `${worldCode} · ${worldName.toUpperCase()} · CHAIN 777111`,
      subtitle: `${REAL_NFT_CONSTANTS.rpcUrl} · LIVE SOVEREIGN LEDGER`,
      width,
      height,
      position: { x, y, z },
      rotationY: 0,
    });
    if (created) {
      const obj = created.isObject3D ? created : (created.group || created.mesh || created.root);
      if (obj && obj.isObject3D) {
        if (obj.position.lengthSq() < 0.001) obj.position.set(x, y, z);
        parent.add(obj);
      }
      return created;
    }
  }

  const holder = new THREE.Group();
  holder.name = `InteriorHoloScreen_${worldCode}`;
  holder.position.set(x, y, z);
  holder.add(new THREE.Mesh(new THREE.BoxGeometry(width + 0.45, height + 0.45, 0.22), styleMats.antiqueBronze));
  holder.add(new THREE.Mesh(new THREE.BoxGeometry(width + 0.22, height + 0.22, 0.26), styleMats.burnishedGold));
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    createEngravedPlaqueMaterial(THREE, `${worldCode} · ${worldName}`, `CHAIN 777111 (0xbdb97) · ${REAL_NFT_CONSTANTS.rpcUrl}`, accentCss, '#091524', 768, 420)
  );
  panel.position.z = 0.16;
  holder.add(panel);
  parent.add(holder);
  return holder;
}

/**
 * Normalizes room specs from worldDef.rooms (or provides rich default rooms if worldDef is absent).
 */
function resolveRoomSpecs(worldCode, worldName, worldDef) {
  if (worldDef && Array.isArray(worldDef.rooms) && worldDef.rooms.length > 0) {
    return worldDef.rooms.map((r, idx) => ({
      id: r.id || `${worldCode.toLowerCase()}-room-${idx + 1}`,
      name: r.name || `Chamber ${idx + 1}`,
      role: r.role || 'Civic Chamber',
      status: r.status || 'INTEGRATED',
      shelves: Array.isArray(r.shelves) ? r.shelves : [],
      counterLabel: r.counterLabel || `${r.name || 'Service'} Counter`,
      apiEndpoint: r.apiEndpoint || `/api/world/${worldCode}/rooms`,
      apiMethod: r.apiMethod || 'GET',
      apiSamplePayload: r.apiSamplePayload || null,
      honestNote: r.honestNote || '',
    }));
  }
  const hasEmptyShelves = worldCode === 'W01' || worldCode === 'W06' || worldCode === 'W19' || worldCode === 'W22';
  const baseRooms = [
    { id: `${worldCode.toLowerCase()}-rotunda`, name: 'Entry Rotunda', role: `Central Atrium of ${worldName}`, status: 'PROVEN', shelves: [], counterLabel: 'Welcome Desk' },
    { id: `${worldCode.toLowerCase()}-service`, name: 'Direct Service Hall', role: 'Accessible Non-Game Service Counter', status: 'PROVEN', shelves: [], counterLabel: 'Service Desk' },
    { id: `${worldCode.toLowerCase()}-archive`, name: 'Public Record Chamber', role: 'Verified Receipts & On-Chain Proofs', status: 'PROVEN', shelves: [], counterLabel: 'Record Terminal' },
    {
      id: `${worldCode.toLowerCase()}-showcase`,
      name: worldCode === 'W22' ? 'One-of-One Room' : (hasEmptyShelves ? 'House Product Shelves' : 'Instrument Gallery'),
      role: worldCode === 'W22' ? 'Living Coin NFT (1 of 1) Museum Pedestal' : 'Showcase & Artifacts',
      status: hasEmptyShelves && worldCode !== 'W22' ? 'SHELF_READY_PENDING_HOUSE' : 'PROVEN',
      shelves: hasEmptyShelves ? ['SHELF READY — PRODUCTS PENDING FROM HOUSE LINE'] : [],
      counterLabel: worldCode === 'W22' ? 'Living Coin NFT Record' : 'Curator Counter',
    },
    { id: `${worldCode.toLowerCase()}-council`, name: 'Mayor & Crew Office', role: 'Town Administration & Quest Board', status: 'INTEGRATED', shelves: [], counterLabel: "Mayor's Desk" },
  ];
  return baseRooms;
}

/**
 * Builds a complete, walkable multi-room 3D house for ANY of the 29 PROVADIA worlds (W01..W29).
 * @param {typeof import('three')} THREE
 * @param {Record<string, any>} mats
 * @param {any} holoScreens
 * @param {string} worldCode
 * @param {any} worldDef
 */
export function buildWorldWalkInHouseV12(THREE, mats, holoScreens, worldCode = 'W01', worldDef = null) {
  const code = String(worldCode || (worldDef && worldDef.code) || 'W01').trim().toUpperCase();
  const fallback = WORLD_CANONICAL_FALLBACKS[code] || WORLD_CANONICAL_FALLBACKS.W01;
  const worldName = (worldDef && (worldDef.name || worldDef.canonicalName)) || fallback.name;
  const instrumentName = (worldDef && worldDef.instrument) || fallback.instrument;
  const accentCss = fallback.accent;
  const accentHex = parseHexColor(accentCss, 0x54ecff);
  const solnikLaw = resolveSolnikLaw(code, worldDef, fallback);

  const group = new THREE.Group();
  group.name = `PROVADIA_WalkInHouse_v12_${code}`;

  const styleMats = createStyleLawMaterials(THREE, mats, accentHex);

  // =========================================================================
  // 1. CENTRAL ENTRY ROTUNDA / ATRIUM (x = -12..+12, z = -12..+12, vaulted ceiling!)
  // =========================================================================

  const ATRIUM_HALF = 12.0;
  const WALL_H = 7.8;

  // Obsidian inlaid atrium floor + radiating sapphire-cyan energy channels + gold outer bezel
  const atriumFloor = new THREE.Mesh(new THREE.BoxGeometry(ATRIUM_HALF * 2, 0.3, ATRIUM_HALF * 2), styleMats.obsidianFloor);
  atriumFloor.position.set(0, -0.15, 0);
  atriumFloor.receiveShadow = true;
  group.add(atriumFloor);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const vein = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, ATRIUM_HALF * 1.85), styleMats.sapphireEnergy);
    vein.position.set(0, 0.015, 0);
    vein.rotation.y = a;
    group.add(vein);
  }
  const atriumGoldRing = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.14, 8, 40), styleMats.burnishedGold);
  atriumGoldRing.rotation.x = Math.PI * 0.5;
  atriumGoldRing.position.y = 0.04;
  group.add(atriumGoldRing);

  // 8 Fluted Antique-Bronze & Burnished-Gold Atrium Columns supporting the vaulted dome
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(a) * 10.6;
    const cz = Math.sin(a) * 10.6;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, WALL_H, 10), styleMats.antiqueBronze);
    col.position.set(cx, WALL_H * 0.5, cz);
    group.add(col);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 1.1), styleMats.warmLimestone);
    plinth.position.set(cx, 0.21, cz);
    group.add(plinth);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.32, 1.06), styleMats.burnishedGold);
    cap.position.set(cx, WALL_H - 0.16, cz);
    group.add(cap);
    const colVein = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.18, 10), styleMats.sapphireEnergy);
    colVein.position.set(cx, WALL_H * 0.55, cz);
    group.add(colVein);
  }

  // Lit Vaulted Cathedral Dome Ceiling above the Atrium (ZERO black ceiling void!)
  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(14.2, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.46),
    new THREE.MeshStandardMaterial({
      color: 0x3b3124,
      emissive: new THREE.Color(0x221a10),
      emissiveIntensity: 0.55,
      roughness: 0.72,
      metalness: 0.18,
      side: THREE.BackSide,
    })
  );
  domeShell.position.set(0, WALL_H - 1.2, 0);
  group.add(domeShell);

  // Golden dome ribs & luminous sapphire-gold crown oculus
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(13.6, 0.14, 6, 20, Math.PI * 0.46), styleMats.burnishedGold);
    rib.position.set(0, WALL_H - 1.2, 0);
    rib.rotation.y = a;
    rib.rotation.z = Math.PI * 0.04;
    group.add(rib);
  }
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.2, 8, 28), styleMats.burnishedGold);
  oculusRing.rotation.x = Math.PI * 0.5;
  oculusRing.position.set(0, WALL_H + 11.4, 0);
  group.add(oculusRing);
  const oculusGlow = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.16, 20), styleMats.sapphireEnergy);
  oculusGlow.position.set(0, WALL_H + 11.6, 0);
  group.add(oculusGlow);

  // Warm Interior Lighting Rig (Oculus + Central Warm Chandelier Light + Accent Hemisphere)
  const hemi = new THREE.HemisphereLight(0xfff0d4, 0x4a3d2e, 1.15);
  group.add(hemi);
  const centralLight = new THREE.PointLight(0xffd28a, 4.2, 42, 1.1);
  centralLight.position.set(0, 8.2, 0);
  group.add(centralLight);
  const northLight = new THREE.PointLight(accentHex, 2.4, 28, 1.3);
  northLight.position.set(0, 5.2, -13.5);
  group.add(northLight);

  // South Entry Portal Frame (behind visitor spawn at z = +11.6)
  const southWallL = new THREE.Mesh(new THREE.BoxGeometry(9.0, WALL_H, 0.6), styleMats.obsidianWall);
  southWallL.position.set(-7.5, WALL_H * 0.5, ATRIUM_HALF);
  group.add(southWallL);
  const southWallR = new THREE.Mesh(new THREE.BoxGeometry(9.0, WALL_H, 0.6), styleMats.obsidianWall);
  southWallR.position.set(7.5, WALL_H * 0.5, ATRIUM_HALF);
  group.add(southWallR);
  const southLintel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 0.8), styleMats.antiqueBronze);
  southLintel.position.set(0, WALL_H - 1.1, ATRIUM_HALF);
  group.add(southLintel);

  // =========================================================================
  // 2. MULTI-ROOM SIDE CHAMBERS MATCHING worldDef.rooms (REAL DOORWAYS & COUNTERS!)
  // =========================================================================

  const rawRooms = resolveRoomSpecs(code, worldName, worldDef);
  const rooms = [];

  // Register Central Entry Rotunda as Room 0 (or match first rotunda room)
  const rotundaSpec = rawRooms[0];
  rooms.push({
    ...rotundaSpec,
    isAtrium: true,
    center: { x: 0, y: 0, z: 0 },
    bounds: { minX: -11.4, maxX: 11.4, minZ: -11.4, maxZ: 11.4 },
    counterPos: { x: 0, y: 0, z: 3.4 },
  });

  // Arrange all remaining rooms into walkable West, East, and North side chambers with real open doorways!
  const sideSpecs = rawRooms.slice(1);
  const maxVisualChambers = Math.min(sideSpecs.length, 10);
  const hasOuterWest = maxVisualChambers >= 8;
  const hasOuterEast = maxVisualChambers >= 9;
  const hasOuterNorth = maxVisualChambers >= 10;

  // Deterministic chamber slot layout around the Central Atrium:
  // West wing (x = -19..-12), East wing (x = +12..+19), North wing (z = -20..-12)
  const chamberSlots = [
    { wing: 'NORTH', cx: 0, cz: -17.5, w: 10.5, d: 10.5, doorYaw: 0, skipBackWall: hasOuterNorth },
    { wing: 'WEST', cx: -17.5, cz: -6.2, w: 10.5, d: 9.2, doorYaw: Math.PI * 0.5, skipBackWall: hasOuterWest },
    { wing: 'EAST', cx: 17.5, cz: -6.2, w: 10.5, d: 9.2, doorYaw: -Math.PI * 0.5, skipBackWall: hasOuterEast },
    { wing: 'WEST', cx: -17.5, cz: 5.2, w: 10.5, d: 9.2, doorYaw: Math.PI * 0.5 },
    { wing: 'EAST', cx: 17.5, cz: 5.2, w: 10.5, d: 9.2, doorYaw: -Math.PI * 0.5 },
    { wing: 'NORTH', cx: -11.8, cz: -17.5, w: 9.5, d: 10.5, doorYaw: 0 },
    { wing: 'NORTH', cx: 11.8, cz: -17.5, w: 9.5, d: 10.5, doorYaw: 0 },
    { wing: 'WEST', cx: -28.0, cz: -6.2, w: 9.5, d: 9.2, doorYaw: Math.PI * 0.5 },
    { wing: 'EAST', cx: 28.0, cz: -6.2, w: 9.5, d: 9.2, doorYaw: -Math.PI * 0.5 },
    { wing: 'NORTH', cx: 0, cz: -28.2, w: 9.5, d: 9.5, doorYaw: 0 },
  ];

  // Prioritize W22 "One-of-One Room" or W02 "Birth Record Room" into Slot 0 (North Grand Sightline!)
  const orderedSides = [...sideSpecs];
  const heroRoomIdx = orderedSides.findIndex((r) =>
    /one-of-one|birth record|constitution|public square|shield wall|software|product/i.test(r.name)
  );
  if (heroRoomIdx > 0) {
    const [picked] = orderedSides.splice(heroRoomIdx, 1);
    orderedSides.unshift(picked);
  }

  let globalMinX = -11.4;
  let globalMaxX = 11.4;
  let globalMinZ = -11.4;
  let globalMaxZ = 11.4;

  const interactiveCounters = [];

  for (let i = 0; i < orderedSides.length; i++) {
    const spec = orderedSides[i];
    const slot = chamberSlots[i % chamberSlots.length];
    const isExtraOverflow = i >= maxVisualChambers;

    const rMinX = slot.cx - slot.w * 0.46;
    const rMaxX = slot.cx + slot.w * 0.46;
    const rMinZ = slot.cz - slot.d * 0.46;
    const rMaxZ = slot.cz + slot.d * 0.46;

    const counterPos = { x: slot.cx, y: 0, z: slot.cz };
    rooms.push({
      ...spec,
      wing: slot.wing,
      center: { x: slot.cx, y: 0, z: slot.cz },
      bounds: { minX: rMinX, maxX: rMaxX, minZ: rMinZ, maxZ: rMaxZ },
      counterPos,
    });

    if (isExtraOverflow) continue;

    globalMinX = Math.min(globalMinX, rMinX);
    globalMaxX = Math.max(globalMaxX, rMaxX);
    globalMinZ = Math.min(globalMinZ, rMinZ);
    globalMaxZ = Math.max(globalMaxZ, rMaxZ);

    // Chamber floor, lit vaulted ceiling & bronze trim walls with wide open archway portal!
    const cFloor = new THREE.Mesh(new THREE.BoxGeometry(slot.w, 0.28, slot.d), styleMats.obsidianFloor);
    cFloor.position.set(slot.cx, -0.14, slot.cz);
    group.add(cFloor);

    const cCeil = new THREE.Mesh(new THREE.BoxGeometry(slot.w, 0.24, slot.d), styleMats.vaultPlaster);
    cCeil.position.set(slot.cx, WALL_H - 0.6, slot.cz);
    group.add(cCeil);

    const ceilRib = new THREE.Mesh(new THREE.BoxGeometry(slot.w * 0.82, 0.14, 0.24), styleMats.burnishedGold);
    ceilRib.position.set(slot.cx, WALL_H - 0.78, slot.cz);
    group.add(ceilRib);

    // Outer back wall of chamber
    if (slot.wing === 'NORTH') {
      const backW = new THREE.Mesh(new THREE.BoxGeometry(slot.w, WALL_H - 0.6, 0.45), styleMats.obsidianWall);
      backW.position.set(slot.cx, (WALL_H - 0.6) * 0.5, slot.cz - slot.d * 0.5);
      group.add(backW);
    } else if (slot.wing === 'WEST') {
      const backW = new THREE.Mesh(new THREE.BoxGeometry(0.45, WALL_H - 0.6, slot.d), styleMats.obsidianWall);
      backW.position.set(slot.cx - slot.w * 0.5, (WALL_H - 0.6) * 0.5, slot.cz);
      group.add(backW);
    } else {
      const backW = new THREE.Mesh(new THREE.BoxGeometry(0.45, WALL_H - 0.6, slot.d), styleMats.obsidianWall);
      backW.position.set(slot.cx + slot.w * 0.5, (WALL_H - 0.6) * 0.5, slot.cz);
      group.add(backW);
    }

    // Monumental Bronze Doorway Archway + Illuminated Floor Threshold Plaque!
    const doorX = slot.wing === 'WEST' ? slot.cx + slot.w * 0.48 : slot.wing === 'EAST' ? slot.cx - slot.w * 0.48 : slot.cx;
    const doorZ = slot.wing === 'NORTH' ? slot.cz + slot.d * 0.48 : slot.cz;

    const archGroup = new THREE.Group();
    archGroup.position.set(doorX, 0, doorZ);
    archGroup.rotation.y = slot.doorYaw;
    for (const px of [-2.4, 2.4]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.2, 0.65), styleMats.antiqueBronze);
      jamb.position.set(px, 2.6, 0);
      archGroup.add(jamb);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.6, 0.7), styleMats.sapphireEnergy);
      strip.position.set(px, 2.6, 0);
      archGroup.add(strip);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.72, 0.72), styleMats.burnishedGold);
    header.position.set(0, 5.4, 0);
    archGroup.add(header);

    // Room Name Plaque above the doorway & glowing threshold plaque on the floor!
    const doorPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 0.92),
      createEngravedPlaqueMaterial(THREE, spec.name, spec.status || 'OPEN CHAMBER', accentCss, '#121826', 512, 120)
    );
    doorPlaque.position.set(0, 5.4, 0.39);
    archGroup.add(doorPlaque);

    const floorPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.72),
      createEngravedPlaqueMaterial(THREE, spec.name, '', accentCss, '#161c28', 384, 96)
    );
    floorPlaque.rotation.x = -Math.PI * 0.5;
    floorPlaque.position.set(0, 0.03, 0.75);
    archGroup.add(floorPlaque);
    group.add(archGroup);

    // Special W22 One-of-One Room: Grand Living Coin NFT Museum Pedestal & Frame!
    const isW22OneOfOne = code === 'W22' && (i === 0 || /one-of-one/i.test(spec.name));
    const isW02BirthRoom = code === 'W02' && (i === 0 || /birth record/i.test(spec.name));
    const isEmptyShelfRoom =
      spec.status === 'SHELF_READY_PENDING_HOUSE' ||
      (Array.isArray(spec.shelves) && spec.shelves.some((s) => /SHELF READY|PENDING|EMPTY/i.test(String(s)))) ||
      (code === 'W06' && i <= 1);

    if (isW22OneOfOne) {
      const pedGroup = new THREE.Group();
      pedGroup.name = 'W22_OneOfOne_LivingCoinNFT_Pedestal';
      pedGroup.position.set(slot.cx, 0, slot.cz - 1.2);

      // Stepped Obsidian & Burnished Gold Museum Pedestal
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 0.36, 8), styleMats.obsidianFloor);
      p1.position.y = 0.18;
      pedGroup.add(p1);
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.7, 1.1, 8), styleMats.antiqueBronze);
      p2.position.y = 0.9;
      pedGroup.add(p2);
      const pRing = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.07, 8, 24), styleMats.burnishedGold);
      pRing.rotation.x = Math.PI * 0.5;
      pRing.position.y = 1.44;
      pedGroup.add(pRing);

      // Monumental Illuminated Gallery Frame ready for the Real Living Coin NFT!
      const frameBack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.4, 0.28), styleMats.antiqueBronze);
      frameBack.position.set(0, 3.85, -1.6);
      pedGroup.add(frameBack);
      const frameGold = new THREE.Mesh(new THREE.BoxGeometry(4.15, 4.15, 0.32), styleMats.burnishedGold);
      frameGold.position.set(0, 3.85, -1.58);
      pedGroup.add(frameGold);
      const artCanvas = new THREE.Mesh(new THREE.PlaneGeometry(3.75, 3.75), createLivingCoinNftGalleryMaterial(THREE));
      artCanvas.position.set(0, 3.85, -1.4);
      pedGroup.add(artCanvas);

      // Floating miniature gold Living Coin sculpture turning over the pedestal
      const miniCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 24), styleMats.burnishedGold);
      miniCoin.rotation.x = Math.PI * 0.5;
      miniCoin.position.set(0, 2.35, 0);
      pedGroup.add(miniCoin);
      interactiveCounters.push({ mesh: miniCoin, spin: true });

      const spot = new THREE.PointLight(0xffe29c, 3.0, 14, 1.3);
      spot.position.set(0, 5.2, 0.8);
      pedGroup.add(spot);
      group.add(pedGroup);
    } else if (isEmptyShelfRoom) {
      // File 183 Pristine Empty Glass & Burnished Gold Display Shelves
      const shelfGroup = new THREE.Group();
      shelfGroup.name = `${code}_EmptyHouseShelves_${i}`;
      shelfGroup.position.set(slot.cx, 0, slot.cz);
      shelfGroup.rotation.y = slot.doorYaw;

      for (const sx of [-2.4, 2.4]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8), styleMats.burnishedGold);
        post.position.set(sx, 1.8, -1.4);
        shelfGroup.add(post);
      }
      for (const sy of [0.95, 1.85, 2.75]) {
        const pane = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 1.15), styleMats.shelfGlass);
        pane.position.set(0, sy, -1.4);
        shelfGroup.add(pane);
        const lip = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.06, 0.08), styleMats.sapphireEnergy);
        lip.position.set(0, sy, -0.82);
        shelfGroup.add(lip);
      }
      const emptySign = new THREE.Mesh(
        new THREE.PlaneGeometry(4.8, 1.0),
        createEngravedPlaqueMaterial(THREE, 'SHELF READY — EMPTY', 'PRODUCTS PENDING FROM HOUSE LINE (FILE 183)', '#24f0ff', '#101b29', 512, 112)
      );
      emptySign.position.set(0, 3.95, -1.35);
      shelfGroup.add(emptySign);
      group.add(shelfGroup);
    } else {
      // Interactive Glowing Bronze-and-Sapphire Service Counter
      const deskGroup = new THREE.Group();
      deskGroup.position.set(slot.cx, 0, slot.cz);
      deskGroup.rotation.y = slot.doorYaw;

      const deskBody = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.08, 1.25), styleMats.antiqueBronze);
      deskBody.position.set(0, 0.54, -0.8);
      deskGroup.add(deskBody);
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.12, 1.45), styleMats.burnishedGold);
      deskTop.position.set(0, 1.12, -0.8);
      deskGroup.add(deskTop);
      const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.08), styleMats.sapphireEnergy);
      glowStrip.position.set(0, 0.72, -0.14);
      deskGroup.add(glowStrip);

      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), styleMats.worldAccent);
      beacon.position.set(0, 1.62, -0.8);
      deskGroup.add(beacon);
      interactiveCounters.push({ mesh: beacon, spin: true });

      const subLine = isW02BirthRoom
        ? `SOLANA MINT: ${REAL_NFT_CONSTANTS.solanaMint.slice(0, 20)}...`
        : (spec.counterLabel || spec.role || 'INTERACTIVE DESK');
      const wallTablet = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 1.3),
        createEngravedPlaqueMaterial(THREE, spec.name, subLine, accentCss, '#121926', 512, 160)
      );
      wallTablet.position.set(0, 2.85, -3.4);
      deskGroup.add(wallTablet);
      group.add(deskGroup);
    }
  }

  // =========================================================================
  // 3. MOUNT AI SURFER LIVING INSTRUMENT, SOLNIK MCR-0150 & LIVE HOLO SCREEN
  // =========================================================================

  const instrumentRig = buildLivingInstrumentRig(THREE, styleMats, instrumentName, code, accentCss);
  group.add(instrumentRig.group);

  const solnikRig = buildSolnikRig(THREE, styleMats, solnikLaw, code);
  solnikRig.group.position.set(3.8, 0, 5.2);
  solnikRig.group.rotation.y = -0.65;
  group.add(solnikRig.group);

  let w15BlueHologram = null;
  if (code === 'W15') {
    // File 200 Part 5: W15 Walk-In Hologram Command Room — Live Blue Hologram Board,
    // 6 Named Agent Workstations (Hermes · OpenClaw · Muse · OpenCode · Codex · Pi Agent) & Solnik Podium!
    w15BlueHologram = createW15LiveBlueHologramBoard(THREE, {
      name: 'W15_Interior_Live_Blue_Hologram_Board',
      width: 8.4,
      height: 4.72,
      pedestal: true,
      pedestalHeight: 1.25,
      position: [0, 0.08, -10.2],
      rotationY: 0,
      subtitle: 'W15 COMMAND ROOM · LIVE CREW · STANDING QUEUE · SHARED BOARD',
      withLight: true,
    });
    group.add(w15BlueHologram.group);

    // 6 Named Agent Workstations in a Semicircular Command Amphitheater around the Atrium
    const w15Workstations = [
      { name: 'HERMES', role: 'DISPATCH & RELAY', x: -7.4, z: -5.4, yaw: 0.72 },
      { name: 'OPENCLAW', role: 'SYSTEMS RUNTIME', x: -8.2, z: 0.0, yaw: 1.48 },
      { name: 'MUSE', role: 'GOVERNOR COMMAND', x: -7.2, z: 5.2, yaw: 2.18 },
      { name: 'OPENCODE', role: 'API & CONTRACTS', x: 7.4, z: -5.4, yaw: -0.72 },
      { name: 'CODEX', role: 'ARCHIVE & QUESTS', x: 8.2, z: 0.0, yaw: -1.48 },
      { name: 'PI AGENT', role: 'TELEMETRY & RPC', x: 7.2, z: 5.2, yaw: -2.18 },
    ];
    const wsGroup = new THREE.Group();
    wsGroup.name = 'W15_Six_Named_Agent_Workstations';
    for (let wi = 0; wi < w15Workstations.length; wi++) {
      const ws = w15Workstations[wi];
      const station = new THREE.Group();
      station.name = `W15_Workstation_${ws.name.replace(/\s+/g, '_')}`;
      station.position.set(ws.x, 0, ws.z);
      station.rotation.y = ws.yaw;

      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.98, 1.05), styleMats.antiqueBronze);
      desk.position.set(0, 0.49, 0);
      station.add(desk);
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.1, 1.2), styleMats.burnishedGold);
      top.position.set(0, 1.01, 0);
      station.add(top);

      // Angled glowing blue holographic workstation monitor
      const monFrame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.98, 0.08), styleMats.obsidianFloor);
      monFrame.position.set(0, 1.58, -0.22);
      monFrame.rotation.x = 0.22;
      station.add(monFrame);
      const monScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.66, 0.86),
        createEngravedPlaqueMaterial(THREE, ws.name, `${ws.role} · ACTIVE SEAT`, '#4ceeff', '#041a36', 384, 196)
      );
      monScreen.position.set(0, 1.58, -0.17);
      monScreen.rotation.x = 0.22;
      station.add(monScreen);

      // Front console nameplate + spinning cyan status crystal
      const frontPlate = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 0.44),
        createEngravedPlaqueMaterial(THREE, ws.name, ws.role, '#4ceeff', '#081b32', 320, 80)
      );
      frontPlate.position.set(0, 0.56, 0.54);
      station.add(frontPlate);

      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), styleMats.sapphireEnergy);
      crystal.position.set(1.05, 1.38, 0.1);
      station.add(crystal);
      interactiveCounters.push({ mesh: crystal, spin: true });

      wsGroup.add(station);
    }
    group.add(wsGroup);

    // Dedicated Elevated Solnik MCR-0150 Truthful Status Podium
    const podium = new THREE.Group();
    podium.name = 'W15_Solnik_Truthful_Podium';
    podium.position.set(3.8, 0, 5.2);
    const podStep = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.62, 0.28, 10), styleMats.obsidianFloor);
    podStep.position.y = 0.14;
    podium.add(podStep);
    const podRim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 8, 24), styleMats.sapphireEnergy);
    podRim.rotation.x = Math.PI * 0.5;
    podRim.position.y = 0.29;
    podium.add(podRim);
    const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.12, 0.52), styleMats.antiqueBronze);
    lectern.position.set(-0.62, 0.84, 0.72);
    lectern.rotation.y = -0.65;
    podium.add(lectern);
    const lecternPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.84, 0.34),
      createEngravedPlaqueMaterial(THREE, 'SOLNIK MCR-0150', 'TRUTHFUL STATUS REPORTER', '#54ecff', '#071b30', 320, 128)
    );
    lecternPlate.position.set(-0.84, 1.15, 0.96);
    lecternPlate.rotation.y = -0.65;
    lecternPlate.rotation.x = -0.25;
    podium.add(lecternPlate);
    group.add(podium);
    solnikRig.group.position.set(3.8, 0.28, 5.2);
  } else {
    mountInteriorHoloScreen(THREE, group, styleMats, holoScreens, code, worldName, accentCss);
  }

  // =========================================================================
  // 4. ROOM DETECTION, BOUNDS, SPAWN & UPDATE LOOP
  // =========================================================================

  const spawnPos = { x: 0, y: 1.72, z: 9.2 };
  const bounds = {
    minX: Number(globalMinX.toFixed(2)),
    maxX: Number(globalMaxX.toFixed(2)),
    minZ: Number(globalMinZ.toFixed(2)),
    maxZ: Number(globalMaxZ.toFixed(2)),
  };

  function getCurrentRoom(pos) {
    if (!pos) return rooms[0];
    const px = Number(pos.x) || 0;
    const pz = Number(pos.z) || 0;
    // Check specific side chambers first so entering any chamber updates the HUD immediately
    for (let i = 1; i < rooms.length; i++) {
      const r = rooms[i];
      if (px >= r.bounds.minX && px <= r.bounds.maxX && pz >= r.bounds.minZ && pz <= r.bounds.maxZ) {
        return r;
      }
    }
    return rooms[0];
  }

  function update(dt, t, playerPos) {
    const time = Number(t) || 0;
    instrumentRig.update(dt, time);
    solnikRig.update(time, playerPos);
    if (w15BlueHologram && typeof w15BlueHologram.update === 'function') {
      w15BlueHologram.update(dt, time);
    }

    for (let i = 0; i < interactiveCounters.length; i++) {
      const c = interactiveCounters[i];
      if (c.spin) {
        c.mesh.rotation.y = time * 1.15 + i * 0.7;
      }
    }
    centralLight.intensity = 4.0 + Math.sin(time * 2.1) * 0.22;
  }

  return {
    group,
    rooms,
    spawnPos,
    bounds,
    solnikRig,
    instrumentRig,
    w15BlueHologram,
    update,
    getCurrentRoom,
    triggerSurferDemo: instrumentRig.triggerDemo,
  };
}

/**
 * Builds the Monumental Engraved PROVADIA Harbor Gate Arch (File 189)
 * Deep patinated antique bronze, burnished antique gold, obsidian inlays & luminous sapphire-cyan veins,
 * with "PROVADIA" boldly carved and gilded across both sides of the grand arch lintel.
 *
 * @param {typeof import('three')} THREE
 * @param {Record<string, any>} [mats]
 * @returns {any} THREE.Group
 */
export function buildProvadiaGateArchV12(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'PROVADIA_Harbor_Gate_Arch_v12';

  const styleMats = createStyleLawMaterials(THREE, mats, 0x54ecff);

  // Twin monumental stepped obsidian-and-bronze pylons spanning 14m wide harbor portal
  const spanHalf = 6.8;
  for (const side of [-1, 1]) {
    const px = side * spanHalf;
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.6, 3.8), styleMats.obsidianFloor);
    base.position.set(px, 0.8, 0);
    group.add(base);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.85, 11.4, 2.85), styleMats.antiqueBronze);
    shaft.position.set(px, 7.2, 0);
    group.add(shaft);

    // Fluted gold pilasters & vertical sapphire-cyan energy channel along each pylon
    const vein = new THREE.Mesh(new THREE.BoxGeometry(0.28, 9.8, 2.98), styleMats.sapphireEnergy);
    vein.position.set(px, 7.2, 0);
    group.add(vein);

    const bandMid = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.42, 3.25), styleMats.burnishedGold);
    bandMid.position.set(px, 7.2, 0);
    group.add(bandMid);

    const capital = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.65, 3.55), styleMats.burnishedGold);
    capital.position.set(px, 13.15, 0);
    group.add(capital);

    // Crowning bronze-gold obelisk spire finial + glowing brazier orb
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.8, 4), styleMats.burnishedGold);
    finial.rotation.y = Math.PI * 0.25;
    finial.position.set(px, 14.85, 0);
    group.add(finial);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), styleMats.sapphireEnergy);
    orb.position.set(px, 16.55, 0);
    group.add(orb);
  }

  // Grand Arched Lintel Entablature connecting the twin pylons
  const lintelCore = new THREE.Mesh(new THREE.BoxGeometry(16.8, 2.85, 2.6), styleMats.obsidianWall);
  lintelCore.position.set(0, 12.1, 0);
  group.add(lintelCore);

  const lintelTop = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.55, 3.2), styleMats.burnishedGold);
  lintelTop.position.set(0, 13.75, 0);
  group.add(lintelTop);

  const lintelBot = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.38, 2.95), styleMats.burnishedGold);
  lintelBot.position.set(0, 10.55, 0);
  group.add(lintelBot);

  // Curved sapphire-gold arch soffit ribs beneath the lintel
  const archRib = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.22, 8, 28, Math.PI), styleMats.burnishedGold);
  archRib.position.set(0, 5.25, 0);
  group.add(archRib);
  const archGlow = new THREE.Mesh(new THREE.TorusGeometry(5.05, 0.09, 8, 28, Math.PI), styleMats.sapphireEnergy);
  archGlow.position.set(0, 5.25, 0);
  group.add(archGlow);

  // Bold Carved & Gilded "PROVADIA" Lintel Nameplate on BOTH Front (+Z) & Back (-Z) Faces!
  const lintelMat = createEngravedPlaqueMaterial(
    THREE,
    'P R O V A D I A',
    'SOVEREIGN HARBOR GATE · CHAIN 777111',
    '#54ecff',
    '#14100a',
    1024,
    220
  );
  const frontPlaque = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 2.25), lintelMat);
  frontPlaque.position.set(0, 12.1, 1.36);
  group.add(frontPlaque);

  const backPlaque = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 2.25), lintelMat);
  backPlaque.rotation.y = Math.PI;
  backPlaque.position.set(0, 12.1, -1.36);
  group.add(backPlaque);

  // Crowning Medallion Crest Ring atop the center of the Gate Arch
  const crestRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.16, 8, 28), styleMats.burnishedGold);
  crestRing.position.set(0, 15.65, 0);
  group.add(crestRing);
  const crestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 1), styleMats.sapphireEnergy);
  crestCore.position.set(0, 15.65, 0);
  group.add(crestCore);

  group.update = function updateGateArch(t) {
    const time = Number(t) || 0;
    crestRing.rotation.y = time * 0.45;
    crestCore.rotation.y = -time * 1.1;
    styleMats.sapphireEnergy.emissiveIntensity = 1.55 + Math.sin(time * 2.2) * 0.25;
  };

  return group;
}
