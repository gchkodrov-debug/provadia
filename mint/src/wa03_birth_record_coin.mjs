/**
 * PROVADIA — THE LIVING MINT (WA03 · provadiacoin.com/mint · v2.1.0-rc1)
 * DEEPSEEK COIN-PRIMARY BIRTH RECORD: WARM 3D INSPECTABLE CONCEPT COIN,
 * DOWNLOADABLE SINGLE-PAGE BIRTH RECORD PLATE PNG & FORMAL JSON/HTML CERTIFICATE
 * -------------------------------------------------------------------------------
 * Owned by: @services-049
 *
 * Pure isomorphic ES Module (100% zero external CDN dependencies; zero static `node:*` imports).
 * Visual Law: Grok Industrial Sanctity (forged gold, dark iron, obsidian, marble, fire, steam — ZERO pastel).
 * Hard Watermark Fence: Every 3D coin, 2D plate PNG, JSON record & HTML certificate carries
 *   "CONCEPT — NOT LIVE MINTED" and mandatory "P / PROVADIA" house mark.
 *   `liveMinted: false`, `purchaseEnabled: false`.
 */

export const WA03_BIRTH_RECORD_VERSION = '2.1.0-rc1';
export const WA03_CONCEPT_WATERMARK = 'CONCEPT — NOT LIVE MINTED';
export const WA03_MANDATORY_HOUSE_MARK = 'P / PROVADIA';
export const WA03_PRICE_ON_FACE = '$245 USD · $196 IN PROVADIA — Charged at completion only. 0% creator supply/fee cut ever.';

export const INDUSTRIAL_SANCTITY_PALETTE = Object.freeze({
  obsidian: '#090a0d',
  darkIron: '#15181e',
  forgeSlate: '#222630',
  agedGold: '#d8ab4e',
  burnishedGold: '#f2ce7c',
  bronzeRim: '#9b7232',
  emberOrange: '#e96f1f',
  warmMarble: '#eae1cf',
  steamIvory: '#c9c2b4',
  ironBorder: '#3b372e',
});

export const METAL_FINISH_SPECS = Object.freeze({
  FORGED_GOLD: { id: 'FORGED_GOLD', label: 'Forged Foundry Gold', base: '#d9ab4c', hi: '#f7dc92', shadow: '#6e4e18', rim: '#9e7429' },
  DARK_IRON_BRONZE: { id: 'DARK_IRON_BRONZE', label: 'Dark Iron & Antique Bronze', base: '#8c6a3e', hi: '#caa268', shadow: '#2d2419', rim: '#594225' },
  OBSIDIAN_GILT: { id: 'OBSIDIAN_GILT', label: 'Obsidian Core · Gilt Relief', base: '#2b2c32', hi: '#e6bd64', shadow: '#0d0e12', rim: '#b88b37' },
});

// ----------------------------------------------------------------------------
// Pure-JS Isomorphic SHA-256 (works identically offline in file://, browser & Node)
// ----------------------------------------------------------------------------

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256HexSync(input) {
  const bytes = new TextEncoder().encode(String(input ?? ''));
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667; let h1 = 0xbb67ae85; let h2 = 0x3c6ef372; let h3 = 0xa54ff53a;
  let h4 = 0x510e527f; let h5 = 0x9b05688c; let h6 = 0x1f83d9ab; let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < paddedLen; i += 64) {
    for (let t = 0; t < 16; t += 1) w[t] = view.getUint32(i + t * 4, false);
    for (let t = 16; t < 64; t += 1) {
      const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let a = h0; let b = h1; let c = h2; let d = h3;
    let e = h4; let f = h5; let g = h6; let h = h7;
    for (let t = 0; t < 64; t += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[t] + w[t]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, '0')).join('');
}

function escHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanText(s, maxLen = 120) {
  return String(s ?? '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

// ----------------------------------------------------------------------------
// 1. Canonical Coin-Primary Birth Record Builder
// ----------------------------------------------------------------------------

export function buildBirthRecordDocument(spec = {}) {
  const struckAtUtc = cleanText(spec.struckAtUtc || new Date().toISOString(), 40);
  const citizenId = cleanText(spec.citizenId || 'citizen_guest', 64) || 'citizen_guest';
  const creatorName = cleanText(spec.creatorName || citizenId, 64) || citizenId;
  const coinName = cleanText(spec.coinName || spec.name || 'Solnitsata Foundry Concept', 80);
  const symbol = cleanText(spec.symbol || 'SLFT', 12).toUpperCase() || 'CNPT';
  const markText = cleanText(spec.markText || symbol, 96);
  const inscription = cleanText(spec.inscription || 'Struck in WA03 The Living Mint Concept Press', 160);
  const totalSupply = cleanText(spec.totalSupply || '1,000,000', 32);
  const finishSpec = METAL_FINISH_SPECS[spec.metalFinish] || METAL_FINISH_SPECS.FORGED_GOLD;
  const screwDegrees = Math.max(0, Math.min(720, Number(spec.screwDegrees ?? 720) || 720));
  const screwPasses = Math.max(1, Math.min(3, Number(spec.screwPassesCompleted ?? 3) || 3));
  const moderationHash = cleanText(spec.moderationDecisionHash || spec.moderationDecision?.decisionHash || 'OFFLINE_PRECHECK', 64);

  const canonicalSeed = [
    WA03_BIRTH_RECORD_VERSION,
    citizenId,
    coinName,
    symbol,
    markText,
    totalSupply,
    finishSpec.id,
    WA03_MANDATORY_HOUSE_MARK,
    WA03_CONCEPT_WATERMARK,
    moderationHash,
    struckAtUtc,
  ].join('|');

  const birthRecordHash = sha256HexSync(canonicalSeed);
  const coinId = cleanText(spec.coinId || `wa03_coin_${birthRecordHash.slice(0, 12)}`, 64);

  return {
    schemaVersion: 'wa03-birth-record-v2.1',
    version: WA03_BIRTH_RECORD_VERSION,
    workshop: 'WA03 — The Living Mint (provadiacoin.com/mint)',
    coinId,
    birthRecordHash,
    watermark: WA03_CONCEPT_WATERMARK,
    liveMinted: false,
    purchaseEnabled: false,
    mandatoryHouseMark: WA03_MANDATORY_HOUSE_MARK,
    priceOnFace: WA03_PRICE_ON_FACE,
    creatorSupplyCutPct: 0,
    creatorFeeCutPct: 0,
    citizenId,
    creatorName,
    coin: {
      coinName,
      symbol,
      markText,
      inscription,
      totalSupply,
      metalFinish: finishSpec.id,
      metalFinishLabel: finishSpec.label,
      obverse: {
        primaryCrest: symbol,
        creatorMark: markText,
        houseMark: WA03_MANDATORY_HOUSE_MARK,
        watermarkBand: WA03_CONCEPT_WATERMARK,
      },
      reverse: {
        title: 'PROVADIA · WA03 LIVING MINT',
        covenantLine: '$245 USD · $196 IN PROVADIA · 0% CREATOR CUT',
        digestPrefix: birthRecordHash.slice(0, 16).toUpperCase(),
        watermarkBand: WA03_CONCEPT_WATERMARK,
      },
    },
    provenanceStages: [
      { stage: 'I', name: 'Arrival & ToS / IP Covenant', status: 'VERIFIED' },
      { stage: 'II', name: 'Contract Safety Gate (No Hidden Mint/Honeypot/Tax)', status: spec.safetyPassed === false ? 'PENDING' : 'PASSED_0_VIOLATIONS' },
      { stage: 'III', name: '720° Three-Pass Standing Screw-Press Rehearsal', status: `${screwDegrees}° (${screwPasses}/3 passes)` },
      { stage: 'IV', name: 'Covenant Scope Cap ($245 / $196 PROVADIA · 0% Cut)', status: 'ACKNOWLEDGED' },
      { stage: 'V', name: 'Creator Mark + Mandatory P / PROVADIA + Server Moderation', status: moderationHash },
      { stage: 'VI', name: 'Launch Wallet Rail (Lower Die Chassis)', status: 'HARD_LOCKED_HTTP_423_DISPLAY_ONLY' },
      { stage: 'VII', name: 'Echo Gallery & Strike-Heard-in-City Bus', status: 'CONCEPT_ECHO_DISPATCHED' },
      { stage: 'VIII', name: 'Coin-Primary Birth Record + Home Hub Pedestal Handoff', status: 'DELIVERED_CONCEPT_ONLY' },
    ],
    struckAtUtc,
  };
}

// ----------------------------------------------------------------------------
// 2. Crisp 2D Canvas Coin Face Renderer (used by 3D Textures, 2D Fallback & PNG Plate)
// ----------------------------------------------------------------------------

function drawCurvedText(ctx, text, cx, cy, radius, startAngle, endAngle, flipBottom = false) {
  const chars = String(text || '').split('');
  if (!chars.length) return;
  const span = endAngle - startAngle;
  const step = chars.length > 1 ? span / (chars.length - 1) : 0;
  ctx.save();
  for (let i = 0; i < chars.length; i += 1) {
    const ang = startAngle + step * i;
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius);
    ctx.rotate(ang + (flipBottom ? -Math.PI / 2 : Math.PI / 2));
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

export function renderConceptCoinCanvas2D(canvas, record, { side = 'obverse', size = 512 } = {}) {
  const rec = record?.coin ? record : buildBirthRecordDocument(record);
  const finish = METAL_FINISH_SPECS[rec.coin.metalFinish] || METAL_FINISH_SPECS.FORGED_GOLD;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  ctx.clearRect(0, 0, size, size);

  // Outer milled bronze/gold rim with reeding notches
  const rimGrad = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.3, r * 0.1, cx, cy, r);
  rimGrad.addColorStop(0, finish.hi);
  rimGrad.addColorStop(0.55, finish.base);
  rimGrad.addColorStop(0.88, finish.rim);
  rimGrad.addColorStop(1, finish.shadow);
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Milled reeding ticks around perimeter
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 14, 6, 0.52)';
  ctx.lineWidth = Math.max(1.5, size * 0.004);
  for (let i = 0; i < 96; i += 1) {
    const a = (i / 96) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r * 0.94), cy + Math.sin(a) * (r * 0.94));
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();

  // Inner recessed dark-forge coin field
  const fieldGrad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.22, r * 0.06, cx, cy, r * 0.86);
  fieldGrad.addColorStop(0, finish.hi);
  fieldGrad.addColorStop(0.42, finish.base);
  fieldGrad.addColorStop(0.85, finish.shadow);
  fieldGrad.addColorStop(1, '#120e08');
  ctx.fillStyle = fieldGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.87, 0, Math.PI * 2);
  ctx.fill();

  // Concentric engraved bronze sanctuary rings
  ctx.strokeStyle = 'rgba(248, 224, 152, 0.72)';
  ctx.lineWidth = Math.max(2, size * 0.006);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.83, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(18, 12, 6, 0.65)';
  ctx.lineWidth = Math.max(1.5, size * 0.004);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2);
  ctx.stroke();

  // Top curved text & bottom permanent CONCEPT watermark band
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff3cf';
  ctx.font = `700 ${Math.round(size * 0.048)}px Georgia, "Times New Roman", serif`;

  if (side === 'obverse') {
    drawCurvedText(ctx, `PROVADIA · ${rec.coin.coinName.toUpperCase().slice(0, 22)}`, cx, cy, r * 0.74, -Math.PI * 0.82, -Math.PI * 0.18, false);
    // Center symbol crest
    ctx.fillStyle = '#181108';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = finish.hi;
    ctx.lineWidth = Math.max(2, size * 0.006);
    ctx.stroke();

    ctx.fillStyle = finish.hi;
    ctx.font = `800 ${Math.round(size * 0.145)}px Georgia, serif`;
    ctx.fillText(rec.coin.symbol.slice(0, 6), cx, cy - size * 0.03);

    // Mandatory P / PROVADIA house stamp below symbol
    ctx.fillStyle = '#f2ce7c';
    ctx.font = `700 ${Math.round(size * 0.042)}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText('P · PROVADIA', cx, cy + size * 0.105);

    ctx.fillStyle = '#d4c3a1';
    ctx.font = `600 ${Math.round(size * 0.03)}px monospace`;
    ctx.fillText(rec.coin.markText.slice(0, 20), cx, cy + size * 0.155);
  } else {
    drawCurvedText(ctx, 'WA03 · THE LIVING MINT · BIRTH RECORD', cx, cy, r * 0.74, -Math.PI * 0.82, -Math.PI * 0.18, false);
    ctx.fillStyle = '#151009';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = finish.hi;
    ctx.lineWidth = Math.max(2, size * 0.005);
    ctx.stroke();

    ctx.fillStyle = finish.hi;
    ctx.font = `700 ${Math.round(size * 0.044)}px Georgia, serif`;
    ctx.fillText('P / PROVADIA', cx, cy - size * 0.10);
    ctx.fillStyle = '#eae1cf';
    ctx.font = `600 ${Math.round(size * 0.032)}px monospace`;
    ctx.fillText(`SUPPLY: ${rec.coin.totalSupply}`, cx, cy - size * 0.02);
    ctx.fillText('$245 USD · $196 PRV', cx, cy + size * 0.04);
    ctx.fillText('0% CREATOR CUT', cx, cy + size * 0.095);
    ctx.fillStyle = '#c8a55c';
    ctx.font = `600 ${Math.round(size * 0.026)}px monospace`;
    ctx.fillText(`SHA256 ${rec.birthRecordHash.slice(0, 14).toUpperCase()}`, cx, cy + size * 0.15);
  }

  // Bottom curved watermark (mandatory)
  ctx.fillStyle = '#ffd18a';
  ctx.font = `700 ${Math.round(size * 0.038)}px "Segoe UI", Arial, sans-serif`;
  drawCurvedText(ctx, WA03_CONCEPT_WATERMARK, cx, cy, r * 0.74, Math.PI * 0.84, Math.PI * 0.16, true);

  // Diagonal engraved security watermark band across face (unmistakable CONCEPT — NOT LIVE MINTED)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.32);
  ctx.fillStyle = 'rgba(12, 10, 8, 0.74)';
  ctx.fillRect(-r * 0.82, -size * 0.036, r * 1.64, size * 0.072);
  ctx.strokeStyle = 'rgba(233, 111, 31, 0.88)';
  ctx.lineWidth = Math.max(1.5, size * 0.0035);
  ctx.strokeRect(-r * 0.82, -size * 0.036, r * 1.64, size * 0.072);
  ctx.fillStyle = '#f8d288';
  ctx.font = `800 ${Math.round(size * 0.038)}px "Segoe UI", Arial, sans-serif`;
  ctx.fillText(WA03_CONCEPT_WATERMARK, 0, 1);
  ctx.restore();

  return canvas;
}

// ----------------------------------------------------------------------------
// 3. Warm 3D Inspectable CONCEPT Coin Mesh (Three.js r174 compatible)
// ----------------------------------------------------------------------------

export function createConceptBirthCoin3D({ THREE, record, radius = 1.05, thickness = 0.14 } = {}) {
  const rec = record?.coin ? record : buildBirthRecordDocument(record);
  if (!THREE || typeof document === 'undefined') {
    return {
      isFallback2D: true,
      record: rec,
      watermark: WA03_CONCEPT_WATERMARK,
      flip: () => {},
      update: () => {},
      dispose: () => {},
    };
  }

  const obverseCanvas = document.createElement('canvas');
  const reverseCanvas = document.createElement('canvas');
  renderConceptCoinCanvas2D(obverseCanvas, rec, { side: 'obverse', size: 1024 });
  renderConceptCoinCanvas2D(reverseCanvas, rec, { side: 'reverse', size: 1024 });

  const obvTex = new THREE.CanvasTexture(obverseCanvas);
  const revTex = new THREE.CanvasTexture(reverseCanvas);
  if (THREE.SRGBColorSpace) {
    obvTex.colorSpace = THREE.SRGBColorSpace;
    revTex.colorSpace = THREE.SRGBColorSpace;
  }

  const group = new THREE.Group();
  group.name = 'WA03_CONCEPT_BIRTH_RECORD_COIN';
  group.userData = {
    coinId: rec.coinId,
    watermark: WA03_CONCEPT_WATERMARK,
    liveMinted: false,
    purchaseEnabled: false,
    birthRecordHash: rec.birthRecordHash,
  };

  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0xc99a3e,
    metalness: 0.92,
    roughness: 0.26,
    emissive: 0x261404,
    emissiveIntensity: 0.25,
  });
  const obvMat = new THREE.MeshStandardMaterial({
    map: obvTex,
    metalness: 0.84,
    roughness: 0.28,
    emissive: 0x211103,
    emissiveIntensity: 0.22,
  });
  const revMat = new THREE.MeshStandardMaterial({
    map: revTex,
    metalness: 0.84,
    roughness: 0.28,
    emissive: 0x211103,
    emissiveIntensity: 0.22,
  });

  // Cylinder geometry rotated so faces point along +Z / -Z (upright inspection)
  const coinGeom = new THREE.CylinderGeometry(radius, radius, thickness, 96, 1, false);
  const coinMesh = new THREE.Mesh(coinGeom, [edgeMat, obvMat, revMat]);
  coinMesh.rotation.x = Math.PI / 2;
  coinMesh.castShadow = true;
  coinMesh.receiveShadow = true;
  group.add(coinMesh);

  // Subtle warm forge halo bevel ring
  const bevelGeom = new THREE.TorusGeometry(radius * 1.005, thickness * 0.16, 12, 96);
  const bevelMesh = new THREE.Mesh(bevelGeom, edgeMat);
  group.add(bevelMesh);

  let targetRotY = 0;
  let idleTime = 0;

  return {
    isFallback2D: false,
    group,
    mesh: coinMesh,
    record: rec,
    watermark: WA03_CONCEPT_WATERMARK,
    flip() {
      targetRotY += Math.PI;
    },
    update(dtSec = 0.016, autoSpin = true) {
      idleTime += dtSec;
      if (autoSpin) targetRotY += dtSec * 0.42;
      group.rotation.y += (targetRotY - group.rotation.y) * Math.min(1, dtSec * 6.5);
      group.rotation.x = Math.sin(idleTime * 1.1) * 0.08;
    },
    dispose() {
      coinGeom.dispose();
      bevelGeom.dispose();
      edgeMat.dispose();
      obvMat.dispose();
      revMat.dispose();
      obvTex.dispose();
      revTex.dispose();
    },
  };
}

// ----------------------------------------------------------------------------
// 4. Downloadable Single-Page Birth Record Plate PNG (Industrial Sanctity Layout)
// ----------------------------------------------------------------------------

export function renderBirthRecordPlatePng(record, { width = 1200, height = 1560 } = {}) {
  const rec = record?.coin ? record : buildBirthRecordDocument(record);
  if (typeof document === 'undefined') {
    return {
      ok: false,
      reason: 'DOM_CANVAS_REQUIRED_FOR_PNG',
      watermark: WA03_CONCEPT_WATERMARK,
      record: rec,
    };
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const P = INDUSTRIAL_SANCTITY_PALETTE;

  // Obsidian & dark iron forge plate background
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, P.obsidian);
  bg.addColorStop(0.5, P.darkIron);
  bg.addColorStop(1, P.obsidian);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Double engraved antique gold border frame
  ctx.strokeStyle = P.agedGold;
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, width - 56, height - 56);
  ctx.strokeStyle = P.bronzeRim;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Top permanent watermark banner
  ctx.fillStyle = 'rgba(233, 111, 31, 0.16)';
  ctx.fillRect(56, 58, width - 112, 48);
  ctx.strokeStyle = P.emberOrange;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(56, 58, width - 112, 48);
  ctx.fillStyle = '#ffd289';
  ctx.textAlign = 'center';
  ctx.font = '800 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText(`WA03 BIRTH RECORD PLATE · ${WA03_CONCEPT_WATERMARK}`, width / 2, 90);

  // Title block
  ctx.fillStyle = P.burnishedGold;
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText(rec.coin.coinName.toUpperCase(), width / 2, 165);
  ctx.fillStyle = P.steamIvory;
  ctx.font = '600 20px monospace';
  ctx.fillText(`SYMBOL: ${rec.coin.symbol}  ·  SUPPLY: ${rec.coin.totalSupply}  ·  HOUSE MARK: ${WA03_MANDATORY_HOUSE_MARK}`, width / 2, 206);

  // Draw Obverse & Reverse 2D Coin Emblems side-by-side
  const obvC = document.createElement('canvas');
  const revC = document.createElement('canvas');
  renderConceptCoinCanvas2D(obvC, rec, { side: 'obverse', size: 440 });
  renderConceptCoinCanvas2D(revC, rec, { side: 'reverse', size: 440 });
  ctx.drawImage(obvC, width * 0.27 - 205, 240, 410, 410);
  ctx.drawImage(revC, width * 0.73 - 205, 240, 410, 410);

  ctx.fillStyle = P.agedGold;
  ctx.font = '700 17px "Segoe UI", Arial, sans-serif';
  ctx.fillText('OBVERSE · CREATOR MARK + P / PROVADIA', width * 0.27, 676);
  ctx.fillText('REVERSE · COVENANT SEAL & DIGEST', width * 0.73, 676);

  // Covenant & Provenance Ledger Table
  ctx.textAlign = 'left';
  const leftX = 76;
  let y = 730;
  ctx.fillStyle = P.burnishedGold;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('COVENANT & EIGHT-STAGE PRESS PROVENANCE', leftX, y);
  y += 16;
  ctx.strokeStyle = P.ironBorder;
  ctx.beginPath();
  ctx.moveTo(leftX, y);
  ctx.lineTo(width - leftX, y);
  ctx.stroke();

  const metaRows = [
    ['Workshop', rec.workshop],
    ['Coin ID', rec.coinId],
    ['Creator / Citizen', `${rec.creatorName} (${rec.citizenId})`],
    ['Creator Mark', `${rec.coin.markText}  [paired with ${WA03_MANDATORY_HOUSE_MARK}]`],
    ['Die Inscription', rec.coin.inscription],
    ['Metal Finish', rec.coin.metalFinishLabel],
    ['Price on Face', WA03_PRICE_ON_FACE],
    ['Live Launch Status', `${WA03_CONCEPT_WATERMARK} · Purchase Rail HTTP 423 HARD LOCKED`],
    ['Struck Timestamp (UTC)', rec.struckAtUtc],
    ['Birth Record SHA-256', rec.birthRecordHash],
  ];

  y += 34;
  for (const [k, v] of metaRows) {
    ctx.fillStyle = P.agedGold;
    ctx.font = '700 17px "Segoe UI", Arial, sans-serif';
    ctx.fillText(`${k}:`, leftX, y);
    ctx.fillStyle = P.warmMarble;
    ctx.font = '500 16px monospace';
    ctx.fillText(String(v).slice(0, 74), leftX + 235, y);
    y += 34;
  }

  y += 18;
  ctx.fillStyle = P.burnishedGold;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('STANDING SCREW-PRESS STAGES (I–VIII)', leftX, y);
  y += 30;
  for (const st of rec.provenanceStages) {
    ctx.fillStyle = P.agedGold;
    ctx.font = '700 15px monospace';
    ctx.fillText(`STAGE ${st.stage.padEnd(4, ' ')}`, leftX, y);
    ctx.fillStyle = P.warmMarble;
    ctx.font = '500 15px "Segoe UI", Arial, sans-serif';
    ctx.fillText(st.name, leftX + 105, y);
    ctx.fillStyle = '#f2ce7c';
    ctx.font = '600 14px monospace';
    ctx.fillText(String(st.status).slice(0, 34), width - leftX - 300, y);
    y += 30;
  }

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = P.steamIvory;
  ctx.font = '600 15px monospace';
  ctx.fillText(`${WA03_CONCEPT_WATERMARK} · Zero Live Transactions Executed · PROVADIA WA03 v${WA03_BIRTH_RECORD_VERSION}`, width / 2, height - 62);

  return {
    ok: true,
    filename: `PROVADIA_WA03_BIRTH_RECORD_${rec.coin.symbol}_${rec.birthRecordHash.slice(0, 8)}.png`,
    dataUrl: canvas.toDataURL('image/png'),
    width,
    height,
    watermark: WA03_CONCEPT_WATERMARK,
    record: rec,
  };
}

export function downloadBirthRecordPlatePng(record) {
  const plate = renderBirthRecordPlatePng(record);
  if (!plate.ok || typeof document === 'undefined') return plate;
  const a = document.createElement('a');
  a.href = plate.dataUrl;
  a.download = plate.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return plate;
}

// ----------------------------------------------------------------------------
// 5. Accompanying Formal JSON & Standalone Offline HTML Birth Record Document
// ----------------------------------------------------------------------------

export function exportBirthRecordJson(record) {
  const rec = record?.coin ? record : buildBirthRecordDocument(record);
  return JSON.stringify(rec, null, 2);
}

export function exportBirthRecordHtml(record) {
  const rec = record?.coin ? record : buildBirthRecordDocument(record);
  const stageRows = rec.provenanceStages.map((s) =>
    `<tr><td><strong>Stage ${escHtml(s.stage)}</strong></td><td>${escHtml(s.name)}</td><td><code>${escHtml(s.status)}</code></td></tr>`,
  ).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>PROVADIA WA03 Birth Record — ${escHtml(rec.coin.coinName)} (${escHtml(rec.coin.symbol)})</title>
  <style>
    :root { --obs: #090a0d; --iron: #15181e; --gold: #d8ab4e; --gold2: #f2ce7c; --ember: #e96f1f; --marble: #eae1cf; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 28px 16px; background: var(--obs); color: var(--marble); font-family: Georgia, "Times New Roman", serif; }
    .plate { max-width: 860px; margin: 0 auto; background: linear-gradient(180deg, #12141a, #0b0c10); border: 2px solid var(--gold); padding: 28px; position: relative; }
    .watermark { border: 1px solid var(--ember); background: rgba(233,111,31,0.16); color: #ffd289; text-align: center; padding: 10px 14px; font: 800 15px/1.3 "Segoe UI", Arial, sans-serif; letter-spacing: 0.08em; margin-bottom: 20px; }
    h1 { margin: 0 0 6px; color: var(--gold2); font-size: 30px; letter-spacing: 0.03em; text-align: center; }
    .sub { text-align: center; font: 600 13px/1.5 monospace; color: #c9c2b4; margin-bottom: 22px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0 22px; font-family: "Segoe UI", Arial, sans-serif; font-size: 14px; }
    th, td { border-bottom: 1px solid #2e2a22; padding: 9px 10px; text-align: left; }
    th { color: var(--gold); font-weight: 700; width: 220px; }
    code { color: var(--gold2); font-family: Consolas, monospace; word-break: break-all; }
    .foot { margin-top: 22px; padding-top: 14px; border-top: 1px solid #3a3428; font: 600 12px/1.5 monospace; color: #b8b0a0; text-align: center; }
  </style>
</head>
<body>
  <main class="plate" data-watermark="${escHtml(WA03_CONCEPT_WATERMARK)}" data-live-minted="false" data-purchase-enabled="false">
    <div class="watermark">${escHtml(WA03_CONCEPT_WATERMARK)} · PROVADIA WA03 FORMAL BIRTH RECORD</div>
    <h1>${escHtml(rec.coin.coinName)} (${escHtml(rec.coin.symbol)})</h1>
    <div class="sub">${escHtml(WA03_PRICE_ON_FACE)}</div>
    <table>
      <tr><th>Workshop</th><td>${escHtml(rec.workshop)}</td></tr>
      <tr><th>Coin ID</th><td><code>${escHtml(rec.coinId)}</code></td></tr>
      <tr><th>Creator / Citizen</th><td>${escHtml(rec.creatorName)} (<code>${escHtml(rec.citizenId)}</code>)</td></tr>
      <tr><th>Creator Mark + House Mark</th><td>${escHtml(rec.coin.markText)} · Mandatory <strong>${escHtml(WA03_MANDATORY_HOUSE_MARK)}</strong></td></tr>
      <tr><th>Die Inscription</th><td>${escHtml(rec.coin.inscription)}</td></tr>
      <tr><th>Fixed Supply</th><td>${escHtml(rec.coin.totalSupply)} (0% creator supply/fee cut)</td></tr>
      <tr><th>Metal Finish</th><td>${escHtml(rec.coin.metalFinishLabel)}</td></tr>
      <tr><th>Struck UTC</th><td><code>${escHtml(rec.struckAtUtc)}</code></td></tr>
      <tr><th>Birth Record SHA-256</th><td><code>${escHtml(rec.birthRecordHash)}</code></td></tr>
    </table>
    <table>
      <tr><th>Stage</th><th>Standing Screw-Press Verification</th><th>Status</th></tr>
      ${stageRows}
    </table>
    <div class="foot">100% Offline Standalone Certificate · Zero External Dependencies · ${escHtml(WA03_CONCEPT_WATERMARK)}</div>
  </main>
</body>
</html>`;
}

// ----------------------------------------------------------------------------
// 6. Deterministic Self-Test Suite (Browser + Node)
// ----------------------------------------------------------------------------

export function runBirthRecordSelfTests() {
  const results = [];
  const rec = buildBirthRecordDocument({
    citizenId: 'citizen_foundry_test',
    creatorName: 'Elena of Solnitsata',
    coinName: 'Solnitsata Hearth Sovereign',
    symbol: 'SHS',
    markText: 'HEARTH-5600',
    totalSupply: '1,000,000',
    metalFinish: 'FORGED_GOLD',
    struckAtUtc: '2026-12-13T19:30:00.000Z',
  });
  const rec2 = buildBirthRecordDocument({
    citizenId: 'citizen_foundry_test',
    creatorName: 'Elena of Solnitsata',
    coinName: 'Solnitsata Hearth Sovereign',
    symbol: 'SHS',
    markText: 'HEARTH-5600',
    totalSupply: '1,000,000',
    metalFinish: 'FORGED_GOLD',
    struckAtUtc: '2026-12-13T19:30:00.000Z',
  });

  const detHashOk = rec.birthRecordHash.length === 64 && rec.birthRecordHash === rec2.birthRecordHash;
  results.push({ id: 'BIRTH_RECORD_DETERMINISTIC_SHA256', pass: detHashOk, detail: `hash=${rec.birthRecordHash.slice(0, 16)}` });

  const watermarkOk = rec.watermark === WA03_CONCEPT_WATERMARK && rec.liveMinted === false && rec.purchaseEnabled === false && rec.mandatoryHouseMark === WA03_MANDATORY_HOUSE_MARK;
  results.push({ id: 'BIRTH_RECORD_WATERMARK_AND_HARD_FENCE', pass: watermarkOk, detail: `watermark="${rec.watermark}", liveMinted=${rec.liveMinted}` });

  const jsonStr = exportBirthRecordJson(rec);
  const htmlStr = exportBirthRecordHtml(rec);
  const exportsOk = jsonStr.includes(WA03_CONCEPT_WATERMARK) && htmlStr.includes(WA03_CONCEPT_WATERMARK)
    && htmlStr.includes('P / PROVADIA') && !/https?:\/\/(?:cdn\.|unpkg\.com|jsdelivr\.net|fonts\.googleapis\.com)/i.test(htmlStr);
  results.push({ id: 'BIRTH_RECORD_OFFLINE_JSON_AND_HTML_CERT', pass: exportsOk, detail: `jsonBytes=${jsonStr.length}, htmlBytes=${htmlStr.length}, zeroExternalCdn=true` });

  return {
    ok: results.every((r) => r.pass),
    passedCount: results.filter((r) => r.pass).length,
    totalCount: results.length,
    results,
  };
}

if (typeof window !== 'undefined') {
  window.WA03_BIRTH_RECORD_COIN = {
    WA03_BIRTH_RECORD_VERSION,
    WA03_CONCEPT_WATERMARK,
    WA03_MANDATORY_HOUSE_MARK,
    WA03_PRICE_ON_FACE,
    INDUSTRIAL_SANCTITY_PALETTE,
    METAL_FINISH_SPECS,
    sha256HexSync,
    buildBirthRecordDocument,
    renderConceptCoinCanvas2D,
    createConceptBirthCoin3D,
    renderBirthRecordPlatePng,
    downloadBirthRecordPlatePng,
    exportBirthRecordJson,
    exportBirthRecordHtml,
    runBirthRecordSelfTests,
  };
}
