/**
 * PROVADIA v17.0 (FILE 230) — THE MAIN PAGE: POLISHED 3D MECHANICAL DOOR CYLINDER
 *
 * Governs the File 194 / File 230 Mechanical Interface on provadiacoin.com:
 * - Polishes the existing cylinder & golden PROVADIA coin heart to the primary Atlas film standard.
 * - Transparent WebGL canvas (alpha: true, clearAlpha: 0) over the real looping golden astrolabe
 *   rings video background (<video id="main-bg-rings-video">).
 * - Sealed cylinder rises straight out of the black circular center hole of the turning golden rings.
 * - AT REST (SEALED): ZERO HTML screen buttons. ONLY ONE glowing cyan ACTIVATE ring inscribed
 *   on the cylinder body itself + hand drag/orbit rotation.
 * - EXACT PLATE COUNT = 11 PLATES (ZERO 29 worlds in this count!):
 *     PLATE_01_GOOGLE .. PLATE_08_EMAIL (8 Sign-In Door Plates inside the coin door)
 *     PLATE_09_ENTER  (locked until signed in; opens city/home once signed in)
 *     PLATE_10_REPLAY (re-runs rise-out-of-hole + mechanical opening)
 *     PLATE_11_WALLET (opens /wallet.html)
 *   Each plate carries 3 diegetic bullets riding on the part; clicking a bullet opens its explanation.
 * - ACTIVATE CHOREOGRAPHY:
 *     0.00-0.35: 3 weighted, deliberate machined turns + internal cyan glow rising
 *     0.30-0.68: 16 volumetric additive cyan light beams piercing gaps + 11 plates emerge sequentially
 *                with thin glowing cyan leader-line holographic labels & 3 bullets
 *     0.55-0.84: 2 mechanical projector cartridges extend & project TWO live 3D holographic cyan screens:
 *                SCREEN ONE: Chain 777111 Blockchain (22 contracts, live block height & reserves)
 *                SCREEN TWO: Solana PROVADIA Coin (mint 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump)
 *     0.72-1.00: 8 sculpted bronze iris petals fold open revealing the gleaming golden PROVADIA Coin
 *                at the blazing cyan heart!
 * - CLOSE / SEAL runs the entire mechanical choreography in weighted reverse until sealed again.
 */

export const FILE_195_SOLANA_MINT = '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump';
export const FILE_195_SOLANA_POOL = '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY';

export const PLATES_11 = Object.freeze([
  {
    id: 'PLATE_01_GOOGLE',
    index: 1,
    nodeName: 'PLATE_01_GOOGLE',
    label: 'GOOGLE DOOR',
    shortLabel: 'Google',
    category: 'SIGN_IN_DOOR',
    provider: 'google',
    authStatus: 'LIVE_GOOGLE_OAUTH',
    accentHex: 0x54ecff,
    bullets: [
      { title: 'LIVE Google OAuth 2.0', explanation: 'Links your Google account cleanly to a deterministic PROVADIA Citizen ID via live production OAuth without ever touching private wallet keys.' },
      { title: 'Private WA13 Home', explanation: 'Unlocks your private MY PROVADIA Sky-Sanctuary, shelves, and Solnik memory-consent controls.' },
      { title: 'Production Door Open', explanation: 'Live on api.provadiacoin.com with credentials sealed in VPS systemd credstore; other 6 social OAuth doors remain honestly pending registration.' },
    ],
  },
  {
    id: 'PLATE_02_APPLE',
    index: 2,
    nodeName: 'PLATE_02_APPLE',
    label: 'APPLE DOOR',
    shortLabel: 'Apple',
    category: 'SIGN_IN_DOOR',
    provider: 'apple',
    accentHex: 0x72f0ff,
    bullets: [
      { title: 'Sign In With Apple', explanation: 'Privacy-first Apple identity relay supporting Hide My Email while preserving your permanent Citizen ledger.' },
      { title: 'Zero Custody Risk', explanation: 'Authentication is strictly separate from optional read-only Solana or Chain 777111 wallet viewing.' },
      { title: 'Honest Door Status', explanation: 'Displays honest live registration state from /api/auth/providers until activated by the Founder.' },
    ],
  },
  {
    id: 'PLATE_03_MICROSOFT',
    index: 3,
    nodeName: 'PLATE_03_MICROSOFT',
    label: 'MICROSOFT DOOR',
    shortLabel: 'Microsoft',
    category: 'SIGN_IN_DOOR',
    provider: 'microsoft',
    accentHex: 0x58e4ff,
    bullets: [
      { title: 'Entra / Live Identity', explanation: 'Connects Microsoft personal or workspace accounts directly into PROVADIA’s 8-Door Gate.' },
      { title: 'Cross-Device Sync', explanation: 'Syncs your 290-Quest progress, Sworn Partner handover, and Craft Seals across desktop and mobile.' },
      { title: 'Honest Door Status', explanation: 'Verifies live provider configuration from /api/auth/providers before opening OAuth flow.' },
    ],
  },
  {
    id: 'PLATE_04_X',
    index: 4,
    nodeName: 'PLATE_04_X',
    label: 'X DOOR',
    shortLabel: 'X',
    category: 'SIGN_IN_DOOR',
    provider: 'x',
    accentHex: 0x6cecff,
    bullets: [
      { title: 'X Citizen Handle', explanation: 'Verifies your X identity as a read-only social sign-in door into the PROVADIA civilization.' },
      { title: 'Zero Auto-Posting', explanation: 'PROVADIA never posts on your behalf; your home and profile remain private single-owner by default.' },
      { title: 'Honest Door Status', explanation: 'Shows real provider status from the back-server; awaits Founder OAuth registration if not yet open.' },
    ],
  },
  {
    id: 'PLATE_05_YOUTUBE',
    index: 5,
    nodeName: 'PLATE_05_YOUTUBE',
    label: 'YOUTUBE DOOR',
    shortLabel: 'YouTube',
    category: 'SIGN_IN_DOOR',
    provider: 'youtube',
    accentHex: 0x64e8ff,
    bullets: [
      { title: 'Creator & Viewer Door', explanation: 'Authenticates YouTube community citizens into the Atlantis Waterfront and Eternal Archive.' },
      { title: 'Film-Mined Heritage', explanation: 'Connects directly to the civilization whose 29 Living Worlds were mined from PROVADIA’s own films.' },
      { title: 'Honest Door Status', explanation: 'Checked live against /api/auth/providers with transparent status reporting.' },
    ],
  },
  {
    id: 'PLATE_06_TIKTOK',
    index: 6,
    nodeName: 'PLATE_06_TIKTOK',
    label: 'TIKTOK DOOR',
    shortLabel: 'TikTok',
    category: 'SIGN_IN_DOOR',
    provider: 'tiktok',
    accentHex: 0x62f2ff,
    bullets: [
      { title: 'Community Door', explanation: 'Welcomes TikTok creators and explorers through the File 194 mandatory sign-in gate.' },
      { title: 'Zero Streaks or Traps', explanation: 'No daily login punishments, no streaks, and no neighbor comparisons inside your home.' },
      { title: 'Honest Door Status', explanation: 'Reports real server readiness from /api/auth/providers without simulated logins.' },
    ],
  },
  {
    id: 'PLATE_07_INSTAGRAM',
    index: 7,
    nodeName: 'PLATE_07_INSTAGRAM',
    label: 'INSTAGRAM DOOR',
    shortLabel: 'Instagram',
    category: 'SIGN_IN_DOOR',
    provider: 'instagram',
    accentHex: 0x70ecff,
    bullets: [
      { title: 'Visual Community Door', explanation: 'Bridges Instagram citizens directly into the 3D Atlantis Waterfront and WA13 Sky-Sanctuary.' },
      { title: 'Private Showcase Control', explanation: 'Anything private—email, wallet balances, support—never leaks through public showcase links.' },
      { title: 'Honest Door Status', explanation: 'Queries /api/auth/providers live and opens cleanly once registered.' },
    ],
  },
  {
    id: 'PLATE_08_EMAIL',
    index: 8,
    nodeName: 'PLATE_08_EMAIL',
    label: 'PERSONAL ACCOUNT',
    shortLabel: 'Email',
    category: 'SIGN_IN_DOOR',
    provider: 'email',
    accentHex: 0xffe082,
    bullets: [
      { title: 'Live Email + Password', explanation: 'Real PBKDF2-SHA512 authenticated account backed by PROVADIA’s server—open and working right now.' },
      { title: 'Unlocks ENTER Plate', explanation: 'Signing in here immediately unlocks PLATE_09_ENTER so you can fly through the coin heart into PROVADIA.' },
      { title: 'Full Ownership', explanation: 'Your registration, citizenship, and optional read-only wallet stay cleanly separated and private.' },
    ],
  },
  {
    id: 'PLATE_09_ENTER',
    index: 9,
    nodeName: 'PLATE_09_ENTER',
    label: 'ENTER PROVADIA',
    shortLabel: 'ENTER',
    category: 'MAIN_CONTROL',
    action: 'ENTER',
    accentHex: 0xf6cf68,
    bullets: [
      { title: 'File 194 Gate Law', explanation: 'Locked until signed in through one of the 8 coin doors—zero guest bypasses allowed.' },
      { title: 'Fly Through Coin Heart', explanation: 'Once signed in, folds the iris wide and flies straight through the blazing cyan heart into your Home & City.' },
      { title: '29 Worlds Behind Door', explanation: 'All 29 Living Worlds, 175 walk-in rooms, 238 AI agents, and MY PROVADIA v16.0 await inside.' },
    ],
  },
  {
    id: 'PLATE_10_REPLAY',
    index: 10,
    nodeName: 'PLATE_10_REPLAY',
    label: 'REPLAY OPENING',
    shortLabel: 'REPLAY',
    category: 'MAIN_CONTROL',
    action: 'REPLAY',
    accentHex: 0x54ecff,
    bullets: [
      { title: 'Rise From Black Hole', explanation: 'Seals the cylinder back into the center of the golden astrolabe rings and rises out fresh.' },
      { title: '3 Weighted Turns', explanation: 'Replays the full machined spaceship-door rotation, cyan beam explosion, and 11-plate cascade.' },
      { title: 'Zero Page Reload', explanation: 'Runs purely in 3D WebGL while keeping your live blockchain and Solana feeds connected.' },
    ],
  },
  {
    id: 'PLATE_11_WALLET',
    index: 11,
    nodeName: 'PLATE_11_WALLET',
    label: 'PROVADIA WALLET',
    shortLabel: 'WALLET',
    category: 'MAIN_CONTROL',
    action: 'WALLET',
    accentHex: 0xf4c452,
    bullets: [
      { title: 'Opens /wallet.html', explanation: 'Launches the dedicated PROVADIA Wallet surface for Chain 777111 & Solana read-only inspection.' },
      { title: 'Non-Custodial Boundary', explanation: 'PROVADIA never holds or requests your private keys; Solana stays strictly read-only.' },
      { title: 'True File 195 Mint', explanation: 'Tracks only canonical mint 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump.' },
    ],
  },
]);

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Computes 3 weighted, deliberate, slow-motion machined turns across u in [0, 1].
 * Each turn accelerates with heavy inertia, turns 120 deg (2*PI/3), and settles with a mechanical detent!
 */
function weightedThreeTurnsRad(u) {
  const p = clamp(u, 0, 1);
  const seg = p * 3.0;
  const idx = Math.min(2, Math.floor(seg));
  const local = seg - idx;
  // Heavy quintic mechanical detent ease per 120-deg turn
  const eased = local < 0.5
    ? 16 * local * local * local * local * local
    : 1 - Math.pow(-2 * local + 2, 5) / 2;
  return (idx + eased) * ((Math.PI * 2) / 3);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function createHeartCoinTexture(THREE) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const cx = 512;
  const cy = 512;

  // Gleaming hammered antique gold radial base (matching atlas_ref_09.jpg coin!)
  const g = ctx.createRadialGradient(cx - 80, cy - 80, 40, cx, cy, 500);
  g.addColorStop(0, '#fff2bc');
  g.addColorStop(0.32, '#e2bc62');
  g.addColorStop(0.68, '#a67d30');
  g.addColorStop(0.92, '#6c4f1c');
  g.addColorStop(1, '#3d2a0d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);

  // Outer beaded rim & concentric engraved rings
  for (const [r, lw, col] of [[476, 14, '#f8e09a'], [442, 6, '#5c4116'], [422, 4, '#f3d078'], [280, 3, '#6e501c']]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 458, cy + Math.sin(a) * 458, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#fae4a4';
    ctx.fill();
  }

  // Curved PROVADIA inscription along upper rim
  ctx.save();
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillStyle = '#fff0c0';
  ctx.shadowColor = 'rgba(40, 24, 4, 0.85)';
  ctx.shadowBlur = 10;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const word = 'PROVADIA';
  const spread = 1.44;
  for (let i = 0; i < word.length; i += 1) {
    const frac = i / (word.length - 1) - 0.5;
    const ang = -Math.PI * 0.5 + frac * spread;
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * 356, cy + Math.sin(ang) * 356);
    ctx.rotate(ang + Math.PI * 0.5);
    ctx.fillText(word[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();

  // Central Winged P Sovereign Emblem
  ctx.save();
  ctx.strokeStyle = '#fff0be';
  ctx.fillStyle = '#f8df96';
  ctx.lineWidth = 18;
  ctx.shadowColor = 'rgba(30, 18, 2, 0.85)';
  ctx.shadowBlur = 12;
  ctx.font = 'bold 310px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', cx, cy + 16);
  // Stylized twin wings flanking P
  for (const sgn of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + sgn * 84, cy - 10);
    ctx.quadraticCurveTo(cx + sgn * 220, cy - 88, cx + sgn * 250, cy - 22);
    ctx.quadraticCurveTo(cx + sgn * 190, cy + 28, cx + sgn * 88, cy + 54);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 238, 178, 0.78)';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#5c4116';
    ctx.stroke();
  }
  ctx.restore();

  // Lower laurel arc
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillStyle = '#f5d98a';
  ctx.textAlign = 'center';
  ctx.fillText('✦  CHAIN 777111 · SOVEREIGN COIN  ✦', cx, 824);

  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createActivateMedallionTexture(THREE) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const cx = 256;
  const cy = 256;

  ctx.clearRect(0, 0, 512, 512);
  // Dark metallic core medallion
  const bg = ctx.createRadialGradient(cx, cy, 24, cx, cy, 232);
  bg.addColorStop(0, 'rgba(8, 28, 42, 0.96)');
  bg.addColorStop(0.68, 'rgba(18, 24, 30, 0.96)');
  bg.addColorStop(1, 'rgba(10, 14, 18, 0.0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 232, 0, Math.PI * 2);
  ctx.fill();

  // Luminous glowing cyan outer ring (matching atlas_ref_03.jpg ACTIVATE ring!)
  ctx.save();
  ctx.shadowColor = '#4ef4ff';
  ctx.shadowBlur = 32;
  ctx.strokeStyle = '#6cf8ff';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 188, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(120, 248, 255, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 212, -0.8, 2.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 212, 2.7, 5.1);
  ctx.stroke();

  // Crisp ACTIVATE inscription right inside the glowing cyan ring
  ctx.fillStyle = '#e8ffff';
  ctx.font = 'bold 58px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ACTIVATE', cx, cy);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Paints a chamfered cyan holographic 3D screen (matching atlas_ref_07.jpg) onto a 1024x640 canvas!
 */
function paintHolographicScreenCanvas(canvas, kind, liveData, animT = 0) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Chamfered translucent cyan holographic plate
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(42, 18);
  ctx.lineTo(w - 42, 18);
  ctx.lineTo(w - 16, 44);
  ctx.lineTo(w - 16, h - 44);
  ctx.lineTo(w - 42, h - 18);
  ctx.lineTo(42, h - 18);
  ctx.lineTo(16, h - 44);
  ctx.lineTo(16, 44);
  ctx.closePath();

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, 'rgba(6, 36, 52, 0.84)');
  bg.addColorStop(0.5, 'rgba(4, 24, 38, 0.78)');
  bg.addColorStop(1, 'rgba(8, 42, 58, 0.86)');
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.shadowColor = '#4ef4ff';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#6cf8ff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Subtle holographic scanlines
  ctx.fillStyle = 'rgba(108, 248, 255, 0.045)';
  for (let y = 32; y < h - 32; y += 8) {
    ctx.fillRect(24, y, w - 48, 2);
  }

  // Decorative animated waveform in center-right (atlas_ref_07.jpg signature!)
  ctx.save();
  ctx.strokeStyle = 'rgba(104, 248, 255, 0.78)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 56; x <= w - 56; x += 12) {
    const nx = (x - 56) / (w - 112);
    const waveY = h - 102 + Math.sin(nx * Math.PI * 6 + animT * 2.4) * 26 * Math.sin(nx * Math.PI)
      + Math.cos(nx * Math.PI * 13 - animT * 3.1) * 10;
    if (x === 56) ctx.moveTo(x, waveY);
    else ctx.lineTo(x, waveY);
  }
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  if (kind === 'BLOCKCHAIN') {
    const bc = liveData && liveData.blockchain ? liveData.blockchain : null;
    const blockNum = bc ? (bc.latestBlockNumber ?? bc.blockHeight ?? null) : null;
    const contractsNum = bc ? (bc.deployedContractsCount ?? bc.contractsCount ?? 22) : 22;
    const isLive = Boolean(bc && (bc.liveRead === true || bc.live === true || (blockNum != null && bc.stale !== true)));
    const statusText = isLive ? '● LIVE READ · CHAIN 777111' : '● STATUS: STALE / UNAVAILABLE';

    ctx.fillStyle = '#7cf8ff';
    ctx.font = '800 26px monospace';
    ctx.fillText('SCREEN ONE · PROVADIA BLOCKCHAIN', 48, 66);
    ctx.textAlign = 'right';
    ctx.fillStyle = isLive ? '#6effc8' : '#ffd278';
    ctx.font = '700 22px monospace';
    ctx.fillText(statusText, w - 48, 66);

    ctx.strokeStyle = 'rgba(108, 248, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(44, 98);
    ctx.lineTo(w - 44, 98);
    ctx.stroke();

    const reservesStr = isLive
      ? String(bc.poolReserves || (bc.metrics && bc.metrics.poolReserves) || '100,000 PRV ↔ 100,000 PMUSD')
      : 'UNAVAILABLE';
    const supplyRaw = bc && bc.metrics && bc.metrics.nativeSupplyPrv != null ? Number(bc.metrics.nativeSupplyPrv) : null;
    const opsCount = bc && bc.metrics && bc.metrics.operationalEventsCount != null ? bc.metrics.operationalEventsCount : null;
    const activityStr = isLive
      ? String(
        bc.activity
        || (supplyRaw != null ? `Supply ${supplyRaw.toLocaleString()} PRV · ${opsCount ?? 0} ops` : (bc.status || 'LIVE_CHAIN_777111_RPC')),
      )
      : 'Awaiting live /api/chain/explorer read';

    ctx.textAlign = 'left';
    const rows = [
      ['CHAIN ID', '777111 (Sovereign EVM)'],
      ['DEPLOYED CONTRACTS', isLive ? `${contractsNum} Verified Contracts` : `${contractsNum} Canonical Contracts (Feed Pending)`],
      ['BLOCK HEIGHT', isLive && blockNum != null ? `#${Number(blockNum).toLocaleString()}` : 'UNAVAILABLE'],
      ['POOL RESERVES', reservesStr],
      ['NETWORK ACTIVITY', activityStr],
    ];
    let y = 152;
    for (const [k, v] of rows) {
      ctx.fillStyle = 'rgba(134, 224, 242, 0.85)';
      ctx.font = '700 20px monospace';
      ctx.fillText(k, 52, y);
      ctx.fillStyle = '#f2ffff';
      ctx.font = '700 28px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(String(v).slice(0, 44), 340, y);
      y += 66;
    }
  } else {
    const cn = liveData && liveData.coin ? liveData.coin : null;
    const mintStr = String((cn && ((cn.coin && cn.coin.mint) || cn.mint)) || FILE_195_SOLANA_MINT);
    const poolStr = String((cn && ((cn.coin && cn.coin.pool) || cn.pool)) || FILE_195_SOLANA_POOL);
    const hasMetrics = Boolean(cn && (cn.priceUsd != null || cn.fdvUsd != null || cn.reserveUsd != null || cn.liquidityUsd != null || cn.supplyUi != null));
    const isLive = Boolean(cn && (cn.liveRead === true || cn.live === true || (hasMetrics && cn.stale !== true)));
    const statusText = isLive ? '● LIVE READ · SOLANA MAINNET' : '● STATUS: STALE / UNAVAILABLE';

    ctx.fillStyle = '#ffe08a';
    ctx.font = '800 26px monospace';
    ctx.fillText('SCREEN TWO · PROVADIA COIN HOLOGRAM', 48, 66);
    ctx.textAlign = 'right';
    ctx.fillStyle = isLive ? '#6effc8' : '#ffd278';
    ctx.font = '700 22px monospace';
    ctx.fillText(statusText, w - 48, 66);

    ctx.strokeStyle = 'rgba(108, 248, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(44, 98);
    ctx.lineTo(w - 44, 98);
    ctx.stroke();

    ctx.textAlign = 'left';
    const priceStr = isLive && cn.priceUsd != null
      ? `$${Number(cn.priceUsd).toPrecision(5)}`
      : (isLive && cn.fdvUsd != null ? `FDV $${Number(cn.fdvUsd).toLocaleString()}` : 'LIVE ON-CHAIN (RPC)');
    const reserveVal = cn ? (cn.reserveUsd ?? cn.liquidityUsd ?? null) : null;
    const liqStr = isLive && reserveVal != null
      ? `$${Number(reserveVal).toLocaleString()}`
      : (isLive && cn.supplyUi != null ? `Supply ${Number(cn.supplyUi).toLocaleString()} PRV` : 'UNAVAILABLE');
    const volStr = isLive && cn.volume24hUsd != null
      ? `$${Number(cn.volume24hUsd).toLocaleString()} (24h)`
      : (isLive
        ? `${cn.founderBalanceUi != null ? `Vault ${Number(cn.founderBalanceUi).toLocaleString()} · ` : ''}${cn.source || 'Solana Mainnet RPC'}`
        : 'Awaiting live /api/coin/solana read');

    const rows = [
      ['SOLANA MINT (F195)', `${mintStr.slice(0, 22)}…${mintStr.slice(-6)}`],
      ['LIQUIDITY POOL', `${poolStr.slice(0, 22)}…${poolStr.slice(-6)}`],
      ['LIVE PRICE (USD)', priceStr],
      ['POOL RESERVE / LIQ', liqStr],
      ['24H / CHAIN FEED', volStr],
    ];
    let y = 152;
    for (const [k, v] of rows) {
      ctx.fillStyle = 'rgba(246, 212, 128, 0.88)';
      ctx.font = '700 20px monospace';
      ctx.fillText(k, 52, y);
      ctx.fillStyle = '#f2ffff';
      ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(String(v).slice(0, 44), 340, y);
      y += 66;
    }
  }
}

/**
 * Paints a glowing cyan diegetic holographic plate label + 3 bullets card onto a 640x240 canvas.
 */
function paintPlateLabelCanvas(canvas, plate, opts = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const isSelected = Boolean(opts.selected);
  const isEnterLocked = plate.id === 'PLATE_09_ENTER' && !opts.signedIn;
  const borderCol = isSelected ? '#ffe28a' : (isEnterLocked ? '#ffb868' : '#66f6ff');

  drawRoundedRect(ctx, 10, 10, w - 20, h - 20, 18);
  ctx.fillStyle = isSelected ? 'rgba(8, 30, 44, 0.92)' : 'rgba(5, 18, 28, 0.84)';
  ctx.fill();
  ctx.lineWidth = isSelected ? 4 : 2.5;
  ctx.strokeStyle = borderCol;
  ctx.stroke();

  // Plate header
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = borderCol;
  ctx.font = '800 26px "Segoe UI", system-ui, sans-serif';
  const statusSuffix = isEnterLocked ? '  [LOCKED]' : (plate.id === 'PLATE_09_ENTER' && opts.signedIn ? '  [OPEN]' : '');
  ctx.fillText(`${String(plate.index).padStart(2, '0')} · ${plate.label}${statusSuffix}`, 28, 44, w - 56);

  // 3 diegetic bullets riding directly on the plate!
  const bullets = Array.isArray(plate.bullets) ? plate.bullets.slice(0, 3) : [];
  for (let b = 0; b < bullets.length; b += 1) {
    const activeBullet = isSelected && opts.selectedBulletIdx === b;
    const by = 92 + b * 46;
    ctx.fillStyle = activeBullet ? '#ffe89c' : '#d6f8ff';
    ctx.font = activeBullet ? '800 22px "Segoe UI", system-ui, sans-serif' : '600 21px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`${activeBullet ? '▸' : '•'} ${bullets[b].title}`, 34, by, w - 64);
  }
}

/**
 * Paints the selected bullet's crisp holographic explanation card floating beside the active plate.
 */
function paintBulletExplainCanvas(canvas, plate, bulletIdx) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const b = plate && Array.isArray(plate.bullets) ? plate.bullets[bulletIdx] : null;
  if (!b) return;

  drawRoundedRect(ctx, 12, 12, w - 24, h - 24, 20);
  ctx.fillStyle = 'rgba(4, 16, 26, 0.94)';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#6cf8ff';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe088';
  ctx.font = '800 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${plate.label}  ·  ${b.title}`, 34, 54, w - 68);

  // Word-wrap explanation cleanly
  ctx.fillStyle = '#e8fbff';
  ctx.font = '500 24px "Segoe UI", system-ui, sans-serif';
  const words = String(b.explanation || '').split(/\s+/);
  let line = '';
  let y = 108;
  for (let i = 0; i < words.length; i += 1) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > w - 68) {
      ctx.fillText(line, 34, y);
      line = words[i];
      y += 34;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 34, y);
}

/**
 * Mounts the File 230 Polished 3D Mechanical Door Cylinder inside `containerEl`.
 */
export function mountDoorCoinEntrance(THREE, containerEl, callbacks = {}) {
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  const platesData = PLATES_11.map((p) => Object.assign({}, p, { bullets: p.bullets.map((b) => Object.assign({}, b)) }));

  const width = (containerEl && containerEl.clientWidth) || (isBrowser ? window.innerWidth : 1920) || 1920;
  const height = (containerEl && containerEl.clientHeight) || (isBrowser ? window.innerHeight : 1080) || 1080;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / Math.max(1, height), 0.1, 200);
  const defaultCamPos = new THREE.Vector3(0, 0.25, 9.6);
  const defaultCamTarget = new THREE.Vector3(0, 0.05, 0);
  camera.position.copy(defaultCamPos);
  camera.lookAt(defaultCamTarget);

  let renderer = null;
  let canvas = null;
  if (isBrowser && containerEl) {
    const isCinema = Boolean(typeof location !== 'undefined' && new URLSearchParams(location.search).get('cinema') === '1');
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setClearColor(0x000000, 0);
    const llTierMgr = window.PROVADIA_LIGHT_LAYER_V22 || null;
    const llMaxDpr = llTierMgr ? (llTierMgr.getRenderConfig?.().maxDpr || 2) : 2;
    renderer.setPixelRatio(isCinema ? 1 : Math.min(window.devicePixelRatio || 1, llMaxDpr));
    if (llTierMgr && typeof llTierMgr.subscribe === 'function') {
      llTierMgr.subscribe(() => {
        if (!disposed && renderer && !isCinema) {
          llTierMgr.applyToRenderer(renderer);
        }
      });
    }
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.cursor = 'grab';
    containerEl.innerHTML = '';
    containerEl.appendChild(canvas);

    // PMREM Bronze / Gold / Cyan Studio Environment so patinated armor gleams like atlas_ref_01.jpg!
    if (typeof THREE.PMREMGenerator === 'function') {
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x0a131c);
        const addPanel = (pw, ph, col, x, y, z, rx, ry) => {
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(pw, ph),
            new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }),
          );
          m.position.set(x, y, z);
          m.rotation.set(rx, ry, 0);
          envScene.add(m);
        };
        addPanel(16, 16, 0xffe4b2, 0, 10, 2, Math.PI * 0.5, 0);
        addPanel(18, 9, 0x5ef0ff, 11, 2, 4, 0, -Math.PI * 0.5);
        addPanel(18, 9, 0xffcc70, -11, 3, 4, 0, Math.PI * 0.5);
        addPanel(16, 8, 0xffe2a8, 0, 4, 11, 0, Math.PI);
        addPanel(16, 8, 0x38b8e0, 0, -9, 0, -Math.PI * 0.5, 0);
        const envRT = pmrem.fromScene(envScene, 0.04);
        scene.environment = envRT.texture;
        pmrem.dispose();
      } catch (_) { /* keep direct lights */ }
    }
  }

  // --- Studio Lights + Blazing Internal Cyan Chamber Light ---
  const keyLight = new THREE.DirectionalLight(0xffe2b4, 2.35);
  keyLight.position.set(6, 8, 10);
  const rimLightCyan = new THREE.DirectionalLight(0x5ef2ff, 1.45);
  rimLightCyan.position.set(-8, 4, -6);
  const fillLightGold = new THREE.DirectionalLight(0xffcb72, 1.15);
  fillLightGold.position.set(7, -4, 5);
  const ambientLight = new THREE.AmbientLight(0x3a4a5a, 0.65);
  const internalHeartLight = new THREE.PointLight(0x4ef6ff, 0.6, 16, 1.4);
  internalHeartLight.position.set(0, 0, 0.4);
  scene.add(keyLight, rimLightCyan, fillLightGold, ambientLight, internalHeartLight);

  // --- Cylinder Master Assembly Rig (rises out of the black circular hole!) ---
  const assemblyRoot = new THREE.Group();
  assemblyRoot.name = 'PROVADIA_Door_Cylinder_v17_Master';
  scene.add(assemblyRoot);

  // Shared high-craft patinated antique bronze, aged gold & cyan materials
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x5c4c3a,
    roughness: 0.34,
    metalness: 0.86,
    envMapIntensity: 1.55,
  });
  const darkGunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x2c3036,
    roughness: 0.38,
    metalness: 0.84,
    envMapIntensity: 1.45,
  });
  const agedGoldMat = new THREE.MeshStandardMaterial({
    color: 0xdcb45c,
    roughness: 0.26,
    metalness: 0.90,
    emissive: new THREE.Color(0x281b04),
    emissiveIntensity: 0.25,
    envMapIntensity: 1.65,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x6cf8ff,
    emissive: new THREE.Color(0x3eeeff),
    emissiveIntensity: 1.8,
    roughness: 0.16,
    metalness: 0.2,
  });

  // 1. SCULPTED PROCEDURAL CYLINDER BODY (replaced/enhanced seamlessly when polished GLB loads!)
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'Cylinder_Body_Group';
  assemblyRoot.add(bodyGroup);

  // Main cylindrical segmented armor carapace (polished existing cylinder form!)
  const carapaceGroup = new THREE.Group();
  carapaceGroup.name = 'CYLINDER_CARAPACE_SHELL';
  const mainBarrel = new THREE.Mesh(new THREE.CylinderGeometry(2.12, 2.02, 1.65, 36, 1, false), bronzeMat);
  mainBarrel.rotation.x = Math.PI * 0.5;
  const frontBezel = new THREE.Mesh(new THREE.TorusGeometry(2.14, 0.16, 14, 48), agedGoldMat);
  frontBezel.position.z = 0.78;
  const backBezel = new THREE.Mesh(new THREE.TorusGeometry(2.06, 0.14, 14, 48), bronzeMat);
  backBezel.position.z = -0.78;
  const upperCap = new THREE.Mesh(new THREE.SphereGeometry(2.08, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.34), bronzeMat);
  upperCap.position.y = 0.32;
  const lowerCap = new THREE.Mesh(new THREE.SphereGeometry(2.04, 32, 14, 0, Math.PI * 2, Math.PI * 0.66, Math.PI * 0.34), darkGunmetalMat);
  lowerCap.position.y = -0.32;
  carapaceGroup.add(mainBarrel, frontBezel, backBezel, upperCap, lowerCap);

  // Engraved vertical armor ribs around the cylinder perimeter
  for (let r = 0; r < 12; r += 1) {
    const a = (r / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 1.72), r % 3 === 0 ? agedGoldMat : darkGunmetalMat);
    rib.position.set(Math.cos(a) * 2.16, Math.sin(a) * 2.16, 0);
    rib.rotation.z = a;
    carapaceGroup.add(rib);
  }
  bodyGroup.add(carapaceGroup);

  // Internal clockwork gears & blazing cyan core chamber (revealed when cylinder separates!)
  const internalChamber = new THREE.Group();
  internalChamber.name = 'Internal_Clockwork_Chamber';
  const gear1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.11, 8, 28), agedGoldMat);
  const gear2 = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.08, 8, 24), bronzeMat);
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.065, 10, 48), cyanGlowMat);
  coreRing.position.z = 0.62;
  const coreDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.42, 40),
    new THREE.MeshBasicMaterial({ color: 0x3ef4ff, transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
  );
  coreDisc.position.z = 0.42;
  internalChamber.add(gear1, gear2, coreRing, coreDisc);
  bodyGroup.add(internalChamber);

  // 2. GOLDEN HEART PROVADIA COIN (`HEART_PROVADIA_COIN` — atlas_ref_09.jpg centerpiece!)
  const heartCoinTex = createHeartCoinTexture(THREE);
  const heartCoinMat = new THREE.MeshStandardMaterial({
    map: heartCoinTex || null,
    color: heartCoinTex ? 0xffffff : 0xf0c966,
    roughness: 0.24,
    metalness: 0.86,
    emissive: new THREE.Color(0x3a2806),
    emissiveIntensity: 0.35,
    envMapIntensity: 1.75,
  });
  const heartCoinEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xf4cc64,
    roughness: 0.22,
    metalness: 0.92,
    envMapIntensity: 1.75,
  });
  const heartCoin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 0.14, 48),
    [heartCoinEdgeMat, heartCoinMat, heartCoinMat],
  );
  heartCoin.name = 'HEART_PROVADIA_COIN';
  // Use 'YXZ' Euler order so gentle yaw presentation rotates upright around world Y (never sideways!)
  heartCoin.rotation.order = 'YXZ';
  heartCoin.rotation.set(Math.PI * 0.5, 0, 0);
  heartCoin.position.set(0, 0, 0.55);
  bodyGroup.add(heartCoin);

  // 3. 8 SCULPTED BRONZE IRIS PETALS (`IRIS_PETAL_01..08` — fold outward around the golden coin!)
  const irisPetals = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const petalPivot = new THREE.Group();
    petalPivot.name = `IRIS_PETAL_0${i + 1}`;
    const petalMesh = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.72, 0.12), i % 2 === 0 ? bronzeMat : darkGunmetalMat);
    const petalTrim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.14), agedGoldMat);
    petalTrim.position.y = -0.34;
    petalPivot.add(petalMesh, petalTrim);
    const restX = Math.cos(a) * 0.74;
    const restY = Math.sin(a) * 0.74;
    petalPivot.position.set(restX, restY, 0.86);
    petalPivot.rotation.z = a + Math.PI * 0.5;
    bodyGroup.add(petalPivot);
    irisPetals.push({ obj: petalPivot, angle: a, restX, restY, restZ: 0.86 });
  }

  // 4. ONE GLOWING CYAN ACTIVATE RING ON THE BODY ITSELF (`ACTIVATE_RING_MEDALLION`)
  const activateGroup = new THREE.Group();
  activateGroup.name = 'ACTIVATE_RING_MEDALLION';
  activateGroup.position.set(0, -0.02, 1.02);
  const activateRingTorus = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.048, 12, 48), cyanGlowMat);
  const activateFaceTex = createActivateMedallionTexture(THREE);
  const activateFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.74, 36),
    new THREE.MeshBasicMaterial({ map: activateFaceTex || null, color: 0xffffff, transparent: true, opacity: 0.98 }),
  );
  activateFace.position.z = 0.02;
  activateFace.userData = { isActivateControl: true };
  activateRingTorus.userData = { isActivateControl: true };
  activateGroup.add(activateRingTorus, activateFace);
  bodyGroup.add(activateGroup);

  // 5. 16 SOFT ATMOSPHERIC FEATHERED VOLUMETRIC CYAN LIGHT-BEAM SHAFTS (cf. atlas_ref_07.jpg!)
  function createSoftBeamShaderMaterial(colorHex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(colorHex) },
        uOpacity: { value: 0.0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormalView;
        void main() {
          vUv = uv;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalView;
        void main() {
          // Smooth feathering at both ends (base + tip) AND soft Fresnel edge fade so zero harsh triangles!
          float axial = smoothstep(0.0, 0.22, vUv.y) * pow(max(0.0, 1.0 - vUv.y), 1.45);
          float edge = pow(abs(vNormalView.z), 1.65);
          float alpha = axial * edge * uOpacity;
          if (alpha < 0.002) discard;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
  }

  const beamsGroup = new THREE.Group();
  beamsGroup.name = 'Volumetric_Cyan_Light_Beams_16';
  const beamMat = createSoftBeamShaderMaterial(0x48f2ff);
  const beamCones = [];
  for (let b = 0; b < 16; b += 1) {
    const a = (b / 16) * Math.PI * 2;
    const len = 3.2 + (b % 3) * 0.95;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42 + (b % 2) * 0.14, len, 16, 1, true), beamMat);
    cone.position.set(Math.cos(a) * (1.2 + len * 0.42), Math.sin(a) * (1.2 + len * 0.42), 0.15 + (b % 3 - 1) * 0.35);
    cone.rotation.z = a - Math.PI * 0.5;
    beamsGroup.add(cone);
    beamCones.push(cone);
  }
  assemblyRoot.add(beamsGroup);

  // 6. TWO PROJECTOR CARTRIDGES + TWO 3D HOLOGRAPHIC CYAN SCREENS (CHAIN 777111 + SOLANA COIN!)
  const projBlockchain = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.48), darkGunmetalMat);
  projBlockchain.name = 'PROJ_CARTRIDGE_BLOCKCHAIN';
  projBlockchain.position.set(-1.35, 1.55, 0.25);
  const projCoin = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.48), darkGunmetalMat);
  projCoin.name = 'PROJ_CARTRIDGE_COIN';
  projCoin.position.set(1.35, 1.55, 0.25);
  bodyGroup.add(projBlockchain, projCoin);

  const screensGroup = new THREE.Group();
  screensGroup.name = 'Two_Holographic_Cyan_Screens';
  assemblyRoot.add(screensGroup);

  const projConeMat = createSoftBeamShaderMaterial(0x52f4ff);
  const projConeL = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.9, 16, 1, true), projConeMat);
  projConeL.position.set(-2.35, 2.25, 0.45);
  projConeL.rotation.z = Math.PI + 0.36;
  const projConeR = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.9, 16, 1, true), projConeMat);
  projConeR.position.set(2.35, 2.25, 0.45);
  projConeR.rotation.z = Math.PI - 0.36;
  screensGroup.add(projConeL, projConeR);

  let liveScreenData = {
    blockchain: { live: false, contractsCount: 22, blockHeight: null, poolReserves: null, activity: null },
    coin: { live: false, mint: FILE_195_SOLANA_MINT, pool: FILE_195_SOLANA_POOL, priceUsd: null, liquidityUsd: null, volume24hUsd: null },
  };

  let screenBlockchainCanvas = null;
  let screenBlockchainTex = null;
  let screenCoinCanvas = null;
  let screenCoinTex = null;
  if (isBrowser) {
    screenBlockchainCanvas = document.createElement('canvas');
    screenBlockchainCanvas.width = 1024;
    screenBlockchainCanvas.height = 640;
    paintHolographicScreenCanvas(screenBlockchainCanvas, 'BLOCKCHAIN', liveScreenData, 0);
    screenBlockchainTex = new THREE.CanvasTexture(screenBlockchainCanvas);
    if ('colorSpace' in screenBlockchainTex && THREE.SRGBColorSpace) screenBlockchainTex.colorSpace = THREE.SRGBColorSpace;

    screenCoinCanvas = document.createElement('canvas');
    screenCoinCanvas.width = 1024;
    screenCoinCanvas.height = 640;
    paintHolographicScreenCanvas(screenCoinCanvas, 'COIN', liveScreenData, 0);
    screenCoinTex = new THREE.CanvasTexture(screenCoinCanvas);
    if ('colorSpace' in screenCoinTex && THREE.SRGBColorSpace) screenCoinTex.colorSpace = THREE.SRGBColorSpace;
  }

  const screenGeo = new THREE.PlaneGeometry(3.55, 2.22);
  const screenBlockchainMat = new THREE.MeshBasicMaterial({
    map: screenBlockchainTex || null,
    color: screenBlockchainTex ? 0xffffff : 0x54ecff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const screenCoinMat = new THREE.MeshBasicMaterial({
    map: screenCoinTex || null,
    color: screenCoinTex ? 0xffffff : 0xffe082,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const screenBlockchainMesh = new THREE.Mesh(screenGeo, screenBlockchainMat);
  screenBlockchainMesh.name = 'HOLO_SCREEN_BLOCKCHAIN_777111';
  screenBlockchainMesh.position.set(-2.65, 2.55, 0.72);
  screenBlockchainMesh.rotation.y = 0.20;

  const screenCoinMesh = new THREE.Mesh(screenGeo, screenCoinMat);
  screenCoinMesh.name = 'HOLO_SCREEN_SOLANA_COIN';
  screenCoinMesh.position.set(2.65, 2.55, 0.72);
  screenCoinMesh.rotation.y = -0.20;
  screensGroup.add(screenBlockchainMesh, screenCoinMesh);

  // 7. EXACT 11 MAIN-PAGE PLATES + GLOWING CYAN LEADER-LINE LABELS & 3-BULLET EXPLANATION CARD!
  const platesGroup = new THREE.Group();
  platesGroup.name = 'Exact_11_MainPage_Plates';
  assemblyRoot.add(platesGroup);

  const plateRecords = [];
  const plateHitMeshes = [];
  const leaderLineMat = new THREE.LineBasicMaterial({ color: 0x66f6ff, transparent: true, opacity: 0.0 });

  // Layout all 11 plates cleanly around the open cylinder & coin heart (0 collisions, 100% readable in 4K!)
  // Plates 1-8 (8 Sign-In Doors): fanned in left & right arcs framing the open coin chamber
  // Plates 9-11 (ENTER, REPLAY, WALLET): bottom heroic control arc directly beneath the open coin heart!
  const PLATE_TARGET_LAYOUT = [
    { x: -3.65, y: 1.05, z: 0.95, lx: -4.85, ly: 1.25 }, // 01 Google
    { x: -3.95, y: 0.35, z: 1.05, lx: -5.15, ly: 0.42 }, // 02 Apple
    { x: -3.85, y: -0.35, z: 1.05, lx: -5.05, ly: -0.42 }, // 03 Microsoft
    { x: -3.45, y: -1.05, z: 0.95, lx: -4.65, ly: -1.25 }, // 04 X
    { x: 3.65, y: 1.05, z: 0.95, lx: 4.85, ly: 1.25 }, // 05 YouTube
    { x: 3.95, y: 0.35, z: 1.05, lx: 5.15, ly: 0.42 }, // 06 TikTok
    { x: 3.85, y: -0.35, z: 1.05, lx: 5.05, ly: -0.42 }, // 07 Instagram
    { x: 3.45, y: -1.05, z: 0.95, lx: 4.65, ly: -1.25 }, // 08 Email (Personal Account)
    { x: 0.00, y: -2.45, z: 1.25, lx: 0.00, ly: -3.05 }, // 09 ENTER
    { x: -2.25, y: -2.25, z: 1.12, lx: -2.55, ly: -2.85 }, // 10 REPLAY
    { x: 2.25, y: -2.25, z: 1.12, lx: 2.55, ly: -2.85 }, // 11 WALLET
  ];

  // Dark hammered-bronze machined PBR material for all 11 emerging PLATE_* bodies
  const plateMachinedBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x3a2e22,
    metalness: 0.86,
    roughness: 0.28,
    envMapIntensity: 1.55,
  });
  const plateControlBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x4d3c24,
    metalness: 0.88,
    roughness: 0.26,
    emissive: new THREE.Color(0x1f1404),
    emissiveIntensity: 0.24,
    envMapIntensity: 1.6,
  });

  for (let i = 0; i < platesData.length; i += 1) {
    const plate = platesData[i];
    const layout = PLATE_TARGET_LAYOUT[i];
    const plateObj = new THREE.Group();
    plateObj.name = plate.nodeName;

    // Sculpted dark-bronze machined mechanical plate body + thin subtle cyan rim trim
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.34, 0.12),
      plate.category === 'MAIN_CONTROL' ? plateControlBronzeMat : plateMachinedBronzeMat,
    );
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(0.90, 0.38, 0.03),
      new THREE.MeshBasicMaterial({ color: plate.accentHex, transparent: true, opacity: 0.48 }),
    );
    rim.position.z = -0.02;
    slab.userData = { plateId: plate.id };
    rim.userData = { plateId: plate.id };
    plateObj.add(slab, rim);
    platesGroup.add(plateObj);
    plateHitMeshes.push(slab);

    // Holographic 3D label + 3 bullets Sprite riding off the plate with a thin cyan leader line!
    let labelCanvas = null;
    let labelTex = null;
    if (isBrowser) {
      labelCanvas = document.createElement('canvas');
      labelCanvas.width = 640;
      labelCanvas.height = 240;
      paintPlateLabelCanvas(labelCanvas, plate, { selected: false, signedIn: false });
      labelTex = new THREE.CanvasTexture(labelCanvas);
      if ('colorSpace' in labelTex && THREE.SRGBColorSpace) labelTex.colorSpace = THREE.SRGBColorSpace;
    }
    const labelMat = new THREE.SpriteMaterial({
      map: labelTex || null,
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const labelSprite = new THREE.Sprite(labelMat);
    labelSprite.scale.set(2.08, 0.78, 1);
    labelSprite.userData = { plateId: plate.id };
    platesGroup.add(labelSprite);
    plateHitMeshes.push(labelSprite);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 0),
    ]);
    const leaderLine = new THREE.Line(lineGeo, leaderLineMat);
    platesGroup.add(leaderLine);

    plateRecords.push({
      plate,
      layout,
      obj: plateObj,
      glbNode: null,
      labelCanvas,
      labelTex,
      labelMat,
      labelSprite,
      leaderLine,
      restPos: new THREE.Vector3(layout.x * 0.22, layout.y * 0.22, 0.12),
    });
  }

  // Holographic Bullet Explanation Card Sprite (appears when user selects a bullet on any plate!)
  let explainCanvas = null;
  let explainTex = null;
  if (isBrowser) {
    explainCanvas = document.createElement('canvas');
    explainCanvas.width = 768;
    explainCanvas.height = 240;
    explainTex = new THREE.CanvasTexture(explainCanvas);
    if ('colorSpace' in explainTex && THREE.SRGBColorSpace) explainTex.colorSpace = THREE.SRGBColorSpace;
  }
  const explainSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: explainTex || null,
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  }));
  explainSprite.scale.set(3.8, 1.18, 1);
  explainSprite.position.set(0, -1.55, 2.15);
  explainSprite.visible = false;
  assemblyRoot.add(explainSprite);

  // --- Runtime State ---
  let mode = 'RISING_FROM_HOLE'; // RISING_FROM_HOLE | SEALED | OPENING | OPEN | CLOSING | ENTERING
  let riseProgress = 0.0; // 0 -> 1 rises out of black center hole of golden astrolabe rings!
  let progress = 0.0; // 0 = SEALED, 1 = FULLY OPEN
  let targetProgress = 0.0;
  let screensVisible = true;
  let signedIn = false;
  let signedInLabel = '';
  let selectedPlateId = null;
  let selectedBulletIdx = 0;
  let enterProgress = 0.0;
  let onEnterDoneCb = null;
  let simTime = 0;
  let screenRepaintAccum = 0;
  let glbLoaded = false;
  let disposed = false;
  let rafId = null;

  // Hand drag / orbit rotation at rest & while open
  let userYaw = 0;
  let userPitch = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = false;

  // --- Async GLTFLoader for ./models/door_cylinder/provadia_door_cylinder_polished_v17.glb ---
  if (isBrowser) {
    (async () => {
      try {
        let GLTFLoaderCtor = null;
        try {
          const m1 = await import('three/addons/loaders/GLTFLoader.js');
          GLTFLoaderCtor = m1 && m1.GLTFLoader;
        } catch (_) {
          try {
            const m2 = await import('../vendor/three/examples/jsm/loaders/GLTFLoader.js');
            GLTFLoaderCtor = m2 && m2.GLTFLoader;
          } catch (_) {
            GLTFLoaderCtor = null;
          }
        }
        if (!GLTFLoaderCtor) return;
        const loader = new GLTFLoaderCtor();
        if (typeof loader.setCrossOrigin === 'function') loader.setCrossOrigin('anonymous');
        if (window.PROVADIA_LIGHT_LAYER_V22 && typeof window.PROVADIA_LIGHT_LAYER_V22.configureTieredGltfLoader === 'function') {
          await window.PROVADIA_LIGHT_LAYER_V22.configureTieredGltfLoader(loader, renderer);
        }
        loader.load(
          './models/door_cylinder/provadia_door_cylinder_polished_v17.glb',
          (gltf) => {
            if (!gltf || !gltf.scene || disposed) return;
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const sz = new THREE.Vector3();
            const ctr = new THREE.Vector3();
            box.getSize(sz);
            box.getCenter(ctr);
            const maxDim = Math.max(sz.x, sz.y, sz.z, 0.001);
            const sc = 4.35 / maxDim;
            model.scale.setScalar(sc);
            model.position.set(-ctr.x * sc, -ctr.y * sc, -ctr.z * sc);

            model.traverse((child) => {
              if (child.isMesh && child.material) {
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                for (const mat of mats) {
                  if (mat && 'envMapIntensity' in mat) mat.envMapIntensity = 1.65;
                  if (mat && mat.metalness > 0.5 && 'roughness' in mat) mat.roughness = Math.min(mat.roughness, 0.36);
                }
              }
            });

            // Replace procedural carapace shell cleanly while keeping glowing ACTIVATE ring,
            // volumetric cyan beams, 2 holographic screens, and 11 interactive plates synchronized!
            carapaceGroup.visible = false;
            bodyGroup.add(model);
            glbLoaded = true;
          },
          undefined,
          () => { /* sculpted procedural bronze/gold cylinder stays active */ },
        );
      } catch (_) { /* keep sculpted procedural fallback */ }
    })();

    // Sync canonical 11-plate bullets from ./lib/door_cylinder_plates_v17.json if present
    if (typeof fetch === 'function') {
      fetch('./lib/door_cylinder_plates_v17.json', { cache: 'no-cache' })
        .then((r) => (r && r.ok ? r.json() : null))
        .then((cfg) => {
          const list = cfg && (cfg.plates || cfg.plates11);
          if (!Array.isArray(list) || list.length !== 11) return;
          for (let i = 0; i < list.length; i += 1) {
            const src = list[i];
            const rec = plateRecords.find((r) => r.plate.id === src.id);
            if (!rec) continue;
            if (src.label) rec.plate.label = String(src.label);
            if (Array.isArray(src.bullets) && src.bullets.length === 3) {
              rec.plate.bullets = src.bullets.map((b) => ({
                title: String(b.title || b),
                explanation: String(b.explanation || b.detail || b.title || ''),
              }));
            }
            refreshPlateCanvas(rec);
          }
        })
        .catch(() => { /* canonical built-in PLATES_11 active */ });
    }
  }

  function refreshPlateCanvas(rec) {
    if (!isBrowser || !rec.labelCanvas || !rec.labelTex) return;
    paintPlateLabelCanvas(rec.labelCanvas, rec.plate, {
      selected: selectedPlateId === rec.plate.id,
      selectedBulletIdx,
      signedIn,
    });
    rec.labelTex.needsUpdate = true;
  }

  function refreshAllPlateCanvases() {
    for (let i = 0; i < plateRecords.length; i += 1) {
      refreshPlateCanvas(plateRecords[i]);
    }
  }

  function updateLiveScreenData(payload = {}) {
    if (payload.blockchain) {
      liveScreenData.blockchain = Object.assign({}, liveScreenData.blockchain, payload.blockchain);
    }
    if (payload.coin) {
      liveScreenData.coin = Object.assign({}, liveScreenData.coin, payload.coin);
    }
    if (isBrowser && screenBlockchainCanvas && screenBlockchainTex) {
      paintHolographicScreenCanvas(screenBlockchainCanvas, 'BLOCKCHAIN', liveScreenData, simTime);
      screenBlockchainTex.needsUpdate = true;
    }
    if (isBrowser && screenCoinCanvas && screenCoinTex) {
      paintHolographicScreenCanvas(screenCoinCanvas, 'COIN', liveScreenData, simTime);
      screenCoinTex.needsUpdate = true;
    }
    return liveScreenData;
  }

  function setAuthStatus(isSignedIn, label = '') {
    signedIn = Boolean(isSignedIn);
    signedInLabel = String(label || '');
    refreshAllPlateCanvases();
  }

  function applyPoseAtProgress(p, time) {
    const u = clamp(p, 0, 1);

    // 0. Rise out of black center hole of golden astrolabe rings
    const riseEase = smoothstep(0, 1, riseProgress);
    assemblyRoot.position.z = -9.5 * (1 - riseEase);
    assemblyRoot.scale.setScalar(0.28 + 0.72 * riseEase);

    // 1. 3 Weighted Mechanical Turns (0.00 -> 0.42) + gentle hand drag/orbit
    const spinEnv = smoothstep(0.0, 0.42, u);
    const spinRad = weightedThreeTurnsRad(spinEnv);
    bodyGroup.rotation.y = userYaw + spinRad + (u < 0.02 ? Math.sin(time * 0.45) * 0.08 : 0);
    bodyGroup.rotation.x = userPitch + (u < 0.02 ? Math.cos(time * 0.35) * 0.05 : 0);

    // 2. Internal Cyan Light & 16 Soft Feathered Volumetric Light Shafts piercing the gaps!
    const lightEnv = smoothstep(0.14, 0.48, u);
    internalHeartLight.intensity = 0.55 + lightEnv * 5.2 + Math.sin(time * 3.6) * 0.45 * lightEnv;
    beamMat.uniforms.uOpacity.value = lightEnv * (0.18 + 0.04 * Math.sin(time * 3.0));
    beamsGroup.visible = lightEnv > 0.01;
    beamsGroup.rotation.z = time * 0.12;
    gear1.rotation.z = time * (0.25 + lightEnv * 1.15);
    gear2.rotation.z = -time * (0.35 + lightEnv * 1.45);
    coreDisc.material.opacity = lightEnv * 0.62;

    // 3. ACTIVATE Ring Medallion glows at rest & pulses cyan; retracts gracefully as iris opens
    const irisEnv = smoothstep(0.66, 0.96, u);
    activateGroup.visible = irisEnv < 0.85;
    activateGroup.scale.setScalar(Math.max(0.01, 1.0 - irisEnv * 0.85));
    activateGroup.position.z = 1.02 + Math.sin(time * 2.4) * 0.02;
    activateRingTorus.material.emissiveIntensity = 1.55 + 0.55 * Math.sin(time * 3.0);

    // 4. Carapace shell caps part slightly to reveal internal clockwork & cyan glow
    const sepEnv = smoothstep(0.26, 0.64, u);
    upperCap.position.y = 0.32 + sepEnv * 0.58;
    lowerCap.position.y = -0.32 - sepEnv * 0.48;

    // 5. 8 Sculpted Iris Petals fold outward around the golden PROVADIA Coin heart!
    for (let i = 0; i < irisPetals.length; i += 1) {
      const pt = irisPetals[i];
      const slide = irisEnv * 1.18;
      pt.obj.position.set(
        pt.restX + Math.cos(pt.angle) * slide,
        pt.restY + Math.sin(pt.angle) * slide,
        pt.restZ + irisEnv * 0.24,
      );
      pt.obj.rotation.x = irisEnv * 0.55;
    }

    // 6. Golden PROVADIA Coin at the blazing cyan heart stands 100% UPRIGHT facing viewer!
    heartCoin.position.z = 0.48 + irisEnv * 0.44;
    heartCoin.rotation.set(Math.PI * 0.5, Math.sin(time * 0.7) * 0.20, 0);
    heartCoin.scale.setScalar(0.82 + irisEnv * 0.24);

    // 7. Sequential Emergence of ALL 11 Plates + Glowing Cyan Leader Lines & 3-Bullet Labels!
    leaderLineMat.opacity = smoothstep(0.32, 0.65, u) * 0.78;
    for (let i = 0; i < plateRecords.length; i += 1) {
      const rec = plateRecords[i];
      const staggerStart = 0.26 + (i / 11) * 0.24;
      const staggerEnd = staggerStart + 0.18;
      const pe = smoothstep(staggerStart, staggerEnd, u);
      rec.obj.visible = pe > 0.01;
      rec.labelSprite.visible = pe > 0.18;
      rec.leaderLine.visible = pe > 0.22;

      const px = rec.restPos.x + (rec.layout.x - rec.restPos.x) * pe;
      const py = rec.restPos.y + (rec.layout.y - rec.restPos.y) * pe + Math.sin(time * 1.8 + i) * 0.03 * pe;
      const pz = rec.restPos.z + (rec.layout.z - rec.restPos.z) * pe;
      rec.obj.position.set(px, py, pz);
      rec.obj.scale.setScalar(0.25 + 0.75 * pe);

      const lx = rec.layout.lx;
      const ly = rec.layout.ly + Math.sin(time * 1.8 + i) * 0.03 * pe;
      rec.labelSprite.position.set(lx, ly, pz + 0.18);
      rec.labelMat.opacity = smoothstep(0.2, 0.85, pe) * 0.96;

      const posAttr = rec.leaderLine.geometry.attributes.position;
      if (posAttr) {
        posAttr.setXYZ(0, px, py, pz);
        posAttr.setXYZ(1, lx, ly, pz + 0.12);
        posAttr.needsUpdate = true;
      }
    }

    // 8. Two Projector Cartridges & Two Holographic Cyan Screens (Blockchain 777111 + Solana Coin!)
    const scrEnv = screensVisible ? smoothstep(0.54, 0.84, u) : 0;
    projBlockchain.position.y = 1.55 + scrEnv * 0.36;
    projCoin.position.y = 1.55 + scrEnv * 0.36;
    screensGroup.visible = scrEnv > 0.01;
    projConeMat.uniforms.uOpacity.value = scrEnv * 0.18;
    screenBlockchainMat.opacity = scrEnv * 0.95;
    screenCoinMat.opacity = scrEnv * 0.95;
    screenBlockchainMesh.scale.setScalar(0.35 + 0.65 * scrEnv);
    screenCoinMesh.scale.setScalar(0.35 + 0.65 * scrEnv);
    screenBlockchainMesh.position.y = 2.48 + Math.sin(time * 1.6) * 0.04;
    screenCoinMesh.position.y = 2.48 + Math.cos(time * 1.6) * 0.04;

    // 9. Enter-Through-Coin Flythrough (when signed-in visitor clicks PLATE_09_ENTER!)
    if (mode === 'ENTERING') {
      const e = smoothstep(0, 1, enterProgress);
      camera.position.z = defaultCamPos.z - e * 11.2;
      camera.lookAt(0, 0, 0);
    }
  }

  // --- Public Deterministic Control API ---
  function activate() {
    if (progress >= 0.85 && mode !== 'CLOSING') {
      return close();
    }
    riseProgress = 1.0;
    mode = 'OPENING';
    targetProgress = 1.0;
    if (typeof callbacks.onActivate === 'function') {
      try { callbacks.onActivate(getState()); } catch (_) {}
    }
    return getState();
  }

  function close() {
    mode = 'CLOSING';
    targetProgress = 0.0;
    selectedPlateId = null;
    explainSprite.visible = false;
    refreshAllPlateCanvases();
    if (typeof callbacks.onClose === 'function') {
      try { callbacks.onClose(getState()); } catch (_) {}
    }
    return getState();
  }

  function replayOpening() {
    riseProgress = 0.0;
    progress = 0.0;
    targetProgress = 1.0;
    mode = 'RISING_FROM_HOLE';
    selectedPlateId = null;
    explainSprite.visible = false;
    userYaw = 0;
    userPitch = 0;
    camera.position.copy(defaultCamPos);
    camera.lookAt(defaultCamTarget);
    refreshAllPlateCanvases();
    return getState();
  }

  function setProgress(p) {
    riseProgress = 1.0;
    progress = clamp(Number(p) || 0, 0, 1);
    targetProgress = progress;
    mode = progress <= 0.001 ? 'SEALED' : (progress >= 0.999 ? 'OPEN' : 'OPENING');
    applyPoseAtProgress(progress, simTime);
    if (renderer) renderer.render(scene, camera);
    return getState();
  }

  function setCameraPose(pos, target, fov = null) {
    if (Array.isArray(pos) && pos.length >= 3) {
      camera.position.set(Number(pos[0]), Number(pos[1]), Number(pos[2]));
    } else if (pos && typeof pos === 'object') {
      camera.position.set(Number(pos.x) || 0, Number(pos.y) || 0, Number(pos.z) || 9.6);
    }
    if (Array.isArray(target) && target.length >= 3) {
      camera.lookAt(Number(target[0]), Number(target[1]), Number(target[2]));
    } else if (target && typeof target === 'object') {
      camera.lookAt(Number(target.x) || 0, Number(target.y) || 0, Number(target.z) || 0);
    }
    if (Number.isFinite(fov) && fov >= 20 && fov <= 90 && camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if (renderer) renderer.render(scene, camera);
    return {
      pos: [camera.position.x, camera.position.y, camera.position.z],
      fov: camera.fov,
    };
  }

  function focusPlate(plateId) {
    const rec = plateRecords.find((r) => r.plate.id === String(plateId || '').toUpperCase());
    if (!rec) return null;
    selectedPlateId = rec.plate.id;
    selectedBulletIdx = 0;
    refreshAllPlateCanvases();
    selectBullet(rec.plate.id, 0);
    return rec.plate;
  }

  function selectBullet(plateId, idx = 0) {
    const rec = plateRecords.find((r) => r.plate.id === String(plateId || '').toUpperCase());
    if (!rec) return null;
    selectedPlateId = rec.plate.id;
    selectedBulletIdx = clamp(Number(idx) || 0, 0, Math.max(0, rec.plate.bullets.length - 1));
    refreshAllPlateCanvases();
    if (isBrowser && explainCanvas && explainTex) {
      paintBulletExplainCanvas(explainCanvas, rec.plate, selectedBulletIdx);
      explainTex.needsUpdate = true;
      explainSprite.material.opacity = 0.96;
      explainSprite.visible = true;
    }
    return { plateId: rec.plate.id, bulletIdx: selectedBulletIdx, bullet: rec.plate.bullets[selectedBulletIdx] };
  }

  function toggleScreens(show) {
    screensVisible = show === undefined ? !screensVisible : Boolean(show);
    applyPoseAtProgress(progress, simTime);
    if (renderer) renderer.render(scene, camera);
    return screensVisible;
  }

  function triggerEnterThroughCoin(onDone) {
    mode = 'ENTERING';
    enterProgress = 0.0;
    onEnterDoneCb = typeof onDone === 'function' ? onDone : null;
    return true;
  }

  function stepFrame(dt = 1 / 24) {
    if (disposed) return getState();
    const safeDt = clamp(Number.isFinite(dt) ? dt : 1 / 24, 0, 0.1);
    simTime += safeDt;

    if (mode === 'RISING_FROM_HOLE') {
      riseProgress = Math.min(1.0, riseProgress + safeDt * 0.68);
      if (riseProgress >= 1.0) {
        mode = targetProgress > 0.5 ? 'OPENING' : 'SEALED';
      }
    } else if (mode === 'OPENING') {
      // Deliberate, weighted 7.5-second mechanical opening
      progress = Math.min(targetProgress, progress + safeDt / 7.5);
      if (progress >= targetProgress - 1e-4) {
        progress = targetProgress;
        if (progress >= 0.999) mode = 'OPEN';
      }
    } else if (mode === 'CLOSING') {
      // Weighted mechanical reverse reassembly
      progress = Math.max(0.0, progress - safeDt / 5.5);
      if (progress <= 0.001) {
        progress = 0.0;
        mode = 'SEALED';
      }
    } else if (mode === 'ENTERING') {
      enterProgress = Math.min(1.0, enterProgress + safeDt * 0.95);
      if (enterProgress >= 1.0 && onEnterDoneCb) {
        const cb = onEnterDoneCb;
        onEnterDoneCb = null;
        cb();
      }
    }

    // Gently animate waveforms on the 2 live holographic screens at ~6 Hz while visible
    screenRepaintAccum += safeDt;
    if (isBrowser && progress > 0.52 && screensVisible && screenRepaintAccum >= 0.16) {
      screenRepaintAccum = 0;
      if (screenBlockchainCanvas && screenBlockchainTex) {
        paintHolographicScreenCanvas(screenBlockchainCanvas, 'BLOCKCHAIN', liveScreenData, simTime);
        screenBlockchainTex.needsUpdate = true;
      }
      if (screenCoinCanvas && screenCoinTex) {
        paintHolographicScreenCanvas(screenCoinCanvas, 'COIN', liveScreenData, simTime);
        screenCoinTex.needsUpdate = true;
      }
    }

    applyPoseAtProgress(progress, simTime);
    if (renderer) renderer.render(scene, camera);
    return getState();
  }

  function getState() {
    return {
      mode,
      riseProgress: Number(riseProgress.toFixed(4)),
      progress: Number(progress.toFixed(4)),
      sealed: progress <= 0.02 && mode === 'SEALED',
      open: progress >= 0.95,
      platesCount: PLATES_11.length,
      plateIds: PLATES_11.map((p) => p.id),
      screensVisible: screensVisible && progress >= 0.55,
      signedIn,
      signedInLabel,
      selectedPlateId,
      selectedBulletIdx,
      glbLoaded,
      liveScreenData,
      simTime: Number(simTime.toFixed(3)),
      drawCalls: renderer && renderer.info ? renderer.info.render.calls : 0,
      triangles: renderer && renderer.info ? renderer.info.render.triangles : 0,
    };
  }

  // --- Pointer Interactions: Drag-to-Orbit + Click ACTIVATE Ring + Click Any of 11 Plates ---
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  function onPointerDown(ev) {
    dragging = true;
    dragMoved = false;
    dragStartX = ev.clientX;
    dragStartY = ev.clientY;
    if (canvas) canvas.style.cursor = 'grabbing';
  }

  function onPointerMove(ev) {
    if (!dragging) return;
    const dx = ev.clientX - dragStartX;
    const dy = ev.clientY - dragStartY;
    if (Math.hypot(dx, dy) > 5) dragMoved = true;
    dragStartX = ev.clientX;
    dragStartY = ev.clientY;
    userYaw += dx * 0.008;
    userPitch = clamp(userPitch + dy * 0.006, -0.55, 0.55);
  }

  function onPointerUp(ev) {
    if (canvas) canvas.style.cursor = 'grab';
    const wasClick = dragging && !dragMoved;
    dragging = false;
    if (!wasClick || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    pointerNdc.set(
      ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -((ev.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
    );
    raycaster.setFromCamera(pointerNdc, camera);

    // 1. Check click on the ONE glowing cyan ACTIVATE ring on the cylinder body!
    if (activateGroup.visible) {
      const actHits = raycaster.intersectObjects([activateFace, activateRingTorus], false);
      if (actHits.length > 0) {
        activate();
        return;
      }
    }

    // 2. Check click on any of the 11 emerged main-page plates!
    if (progress > 0.35) {
      const pHits = raycaster.intersectObjects(plateHitMeshes, false);
      if (pHits.length > 0) {
        const pid = pHits[0].object && pHits[0].object.userData && pHits[0].object.userData.plateId;
        if (pid) {
          const plate = focusPlate(pid);
          if (plate) {
            if (plate.id === 'PLATE_10_REPLAY') {
              replayOpening();
            } else if (plate.id === 'PLATE_11_WALLET') {
              if (typeof callbacks.onWalletClick === 'function') callbacks.onWalletClick(plate);
              else if (isBrowser) window.location.href = '/wallet.html';
            } else if (typeof callbacks.onPlateClick === 'function') {
              callbacks.onPlateClick(plate);
            }
          }
          return;
        }
      }
    }

    // 3. Clicking the sealed cylinder body itself also wakes ACTIVATE gracefully
    if (progress < 0.05) {
      const bodyHits = raycaster.intersectObject(bodyGroup, true);
      if (bodyHits.length > 0) activate();
    }
  }

  function onResize() {
    if (!isBrowser || !renderer || !containerEl) return;
    const nw = containerEl.clientWidth || window.innerWidth || 1920;
    const nh = containerEl.clientHeight || window.innerHeight || 1080;
    camera.aspect = nw / Math.max(1, nh);
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  }

  if (isBrowser && canvas) {
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    let lastTs = performance.now();
    const loop = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(loop);
      const filmClock = window.__PROVADIA_FILM_CLOCK__;
      if (filmClock && filmClock.manual === true) return;
      const dt = clamp((now - lastTs) / 1000, 0, 0.05);
      lastTs = now;
      stepFrame(dt);
    };
    rafId = requestAnimationFrame(loop);
  } else {
    riseProgress = 1.0;
    applyPoseAtProgress(0, 0);
  }

  function dispose() {
    disposed = true;
    if (isBrowser) {
      if (rafId) cancelAnimationFrame(rafId);
      if (canvas) canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
    }
    if (renderer) {
      try { renderer.dispose(); } catch (_) {}
    }
  }

  const handle = {
    PLATES_11,
    activate,
    close,
    replayOpening,
    setProgress,
    setCameraPose,
    stepFrame,
    focusPlate,
    selectBullet,
    toggleScreens,
    updateLiveScreenData,
    setAuthStatus,
    triggerEnterThroughCoin,
    getState,
    dispose,
  };

  if (isBrowser) {
    window.__PROVADIA_DOOR_COIN__ = handle;
  }

  return handle;
}

export default {
  PLATES_11,
  FILE_195_SOLANA_MINT,
  FILE_195_SOLANA_POOL,
  mountDoorCoinEntrance,
};
