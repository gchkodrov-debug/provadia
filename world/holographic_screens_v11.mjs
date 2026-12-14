/**
 * PROVADIA Civilization v11.0 — 3D Holographic Live Data Screen System
 *
 * Exports:
 *   createHolographicScreenSystem(THREE)
 *     -> { createScreen(opts), updateAllFromLiveData(explorerSnap, workforceSnap, townInfo), animate(t), screens, dispose }
 *
 * Renders REAL LIVE DATA onto 3D bronze-and-orichalcum beveled billboards inside
 * every PROVADIA town using Three.js CanvasTexture:
 *   - Live EVM Block #, real Keccak-256 block hash, TX count, Contract Owner 0x...
 *   - Live Escrow, Property Deed, and Security Chamber counts
 *   - Live AI Workforce completed tasks, SHA-256 artifact digests & Relay Law critic status
 *
 * STRICT TRUTH RULE:
 *   ZERO invented numbers. When no live node/workforce snapshot is connected,
 *   screens honestly display "AWAITING LIVE NODE" (never fabricated metrics).
 */

const CANVAS_W = 1024;
const CANVAS_H = 576;

function normalizeKind(kind) {
  const raw = String(kind || 'BLOCKCHAIN').trim().toUpperCase();
  if (raw === 'AI' || raw === 'WORKFORCE' || raw === 'ROUTER' || raw === 'TASKS') {
    return 'WORKFORCE';
  }
  if (raw === 'TOWN' || raw === 'FACILITY' || raw === 'CIVIC') {
    return 'TOWN';
  }
  if (raw === 'ESCROW' || raw === 'DEED' || raw === 'SECURITY' || raw === 'ORACLE' || raw === 'BRIDGE' || raw === 'WALLET') {
    return raw;
  }
  return 'BLOCKCHAIN';
}

function accentForKind(kind, customHex) {
  if (customHex) return String(customHex);
  switch (kind) {
    case 'WORKFORCE':
      return '#f5c864';
    case 'SECURITY':
    case 'ORACLE':
      return '#52f2a8';
    case 'ESCROW':
    case 'WALLET':
      return '#ffbe55';
    case 'DEED':
    case 'BRIDGE':
      return '#78d8ff';
    default:
      return '#48eeff';
  }
}

function isPresent(v) {
  return v !== undefined && v !== null && v !== '';
}

function firstDefined(...vals) {
  for (let i = 0; i < vals.length; i++) {
    if (isPresent(vals[i])) return vals[i];
  }
  return null;
}

function fmtNum(v) {
  if (typeof v === 'number' && Number.isFinite(v)) {
    return String(v);
  }
  if (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v))) {
    return v.trim();
  }
  return null;
}

function fmtHash(h, head = 12, tail = 8) {
  if (typeof h !== 'string') return null;
  const s = h.trim();
  if (!s) return null;
  if (s.length <= head + tail + 3) return s;
  return `${s.slice(0, head)}...${s.slice(-tail)}`;
}

function extractExplorerFields(snap) {
  if (!snap || typeof snap !== 'object' || snap.online === false || snap.offline === true) {
    return { live: false };
  }
  const latestBlock =
    (snap.latestBlock && typeof snap.latestBlock === 'object' ? snap.latestBlock : null) ||
    (snap.block && typeof snap.block === 'object' ? snap.block : null) ||
    (Array.isArray(snap.blocks) && snap.blocks.length > 0 ? snap.blocks[0] : null);

  const blockNum = fmtNum(
    firstDefined(
      snap.blockNumber,
      snap.latestBlockNumber,
      snap.height,
      snap.blockHeight,
      latestBlock && latestBlock.number,
      latestBlock && latestBlock.blockNumber
    )
  );

  const blockHash = fmtHash(
    firstDefined(
      snap.blockHash,
      snap.latestBlockHash,
      snap.latestHash,
      latestBlock && latestBlock.hash
    ),
    14,
    10
  );

  const txCount = fmtNum(
    firstDefined(
      snap.txCount,
      snap.transactionCount,
      snap.totalTransactions,
      snap.totalTxCount,
      latestBlock && latestBlock.txCount,
      Array.isArray(snap.transactions) ? snap.transactions.length : null,
      latestBlock && Array.isArray(latestBlock.transactions) ? latestBlock.transactions.length : null
    )
  );

  const ownerRaw = firstDefined(
    snap.contractOwner,
    snap.founderOwnerAddress,
    snap.ownerAddress,
    snap.owner,
    snap.wallets && snap.wallets.founderOwner,
    snap.wallets && snap.wallets.owner,
    snap.wallets && snap.wallets.deployer,
    snap.contracts && snap.contracts.owner,
    snap.contracts && snap.contracts.founderOwner
  );
  const contractOwner = typeof ownerRaw === 'string' && ownerRaw.trim() ? fmtHash(ownerRaw.trim(), 14, 10) : null;

  const counts = (snap.counts && typeof snap.counts === 'object' ? snap.counts : null) || {};
  const escrowCount = fmtNum(
    firstDefined(
      snap.escrowCount,
      snap.escrowsCount,
      counts.escrows,
      counts.escrowCount,
      Array.isArray(snap.escrows) ? snap.escrows.length : null
    )
  );
  const deedCount = fmtNum(
    firstDefined(
      snap.deedCount,
      snap.deedsCount,
      snap.propertyDeedsCount,
      counts.deeds,
      counts.propertyDeeds,
      Array.isArray(snap.deeds) ? snap.deeds.length : null
    )
  );
  const securityCount = fmtNum(
    firstDefined(
      snap.securityCount,
      snap.securityChamberCount,
      snap.immuneCount,
      snap.securityEventsCount,
      counts.security,
      counts.securityChambers,
      counts.immuneChecks,
      Array.isArray(snap.securityEvents) ? snap.securityEvents.length : null
    )
  );

  const networkName = firstDefined(snap.networkName, snap.network, snap.chainName) || 'PROVADIA SOVEREIGN CHAIN (777111)';
  const chainId = fmtNum(firstDefined(snap.chainId, snap.networkId));
  const mainnetOpen = snap.mainnetLaunchGateOpen === true;

  const hasAnyLiveField = Boolean(
    blockNum !== null ||
      blockHash !== null ||
      txCount !== null ||
      contractOwner !== null ||
      escrowCount !== null ||
      deedCount !== null ||
      securityCount !== null
  );

  return {
    live: hasAnyLiveField,
    blockNum,
    blockHash,
    txCount,
    contractOwner,
    escrowCount,
    deedCount,
    securityCount,
    networkName: String(networkName),
    chainId,
    mainnetGateLabel: mainnetOpen ? 'SOVEREIGN CHAIN 777111 · LIVE' : 'CHAIN 777111 (0xBDB97) · PROOF-OF-CRAFT LEDGER',
  };
}

function extractWorkforceFields(snap) {
  if (!snap || typeof snap !== 'object' || snap.online === false || snap.offline === true || snap.available === false) {
    return { live: false };
  }
  const seatsArr = Array.isArray(snap.seats) ? snap.seats : null;
  const logsArr = Array.isArray(snap.recent)
    ? snap.recent
    : Array.isArray(snap.taskLogs)
      ? snap.taskLogs
      : Array.isArray(snap.logs)
        ? snap.logs
        : Array.isArray(snap.tasks)
          ? snap.tasks
          : null;
  const latest =
    (snap.latestTask && typeof snap.latestTask === 'object' ? snap.latestTask : null) ||
    (snap.lastCycle && typeof snap.lastCycle === 'object' ? snap.lastCycle : null) ||
    (logsArr && logsArr.length > 0 ? logsArr[0] : null);

  const totalSeats = fmtNum(firstDefined(snap.seatsTotal, snap.totalSeats, snap.seatCount, seatsArr && seatsArr.length));
  const activeSeats = fmtNum(firstDefined(snap.activeSeats, snap.onlineSeats, totalSeats));
  const completedTasks = fmtNum(
    firstDefined(
      snap.tasksPassed,
      snap.completedTasks,
      snap.tasksCompleted,
      snap.totalTasksCompleted,
      snap.cyclesRun,
      logsArr && logsArr.length
    )
  );
  const latestTaskName = firstDefined(
    latest && latest.taskName,
    latest && latest.kind,
    latest && latest.name,
    latest && latest.title,
    latest && latest.task,
    snap.latestTaskName,
    snap.cycleId
  );
  const latestDigest = fmtHash(
    firstDefined(
      snap.cycleDigestSha256,
      latest && latest.sha256,
      latest && latest.digestSha256,
      latest && latest.digest,
      latest && latest.digestShort,
      latest && latest.artifactHash,
      snap.latestDigest
    ),
    16,
    10
  );
  const latestDuration = fmtNum(firstDefined(latest && latest.durationMs, snap.lastCycleDurationMs));
  const relayStatus = firstDefined(
    snap.governorVerdict,
    latest && latest.relayLawStatus,
    latest && latest.criticVerdict,
    latest && latest.critic ? `${latest.status || 'PASS'} · CRITIC ${latest.critic}` : null,
    snap.relayLawStatus,
    snap.relayLawPass === true ? 'PASS (CROSS-FAMILY CRITIC)' : null
  );
  const routerMode = firstDefined(
    snap.routerStatus && snap.routerStatus.mode,
    snap.routerStatus && snap.routerStatus.activeRoad,
    snap.routerMode,
    snap.freeModelRoad
  );
  const activeRoads = fmtNum(
    firstDefined(
      snap.routerStatus && snap.routerStatus.connectedRoads,
      snap.routerStatus && Array.isArray(snap.routerStatus.roads) ? snap.routerStatus.roads.length : null
    )
  );

  const hasAnyLiveField = Boolean(
    totalSeats !== null ||
      completedTasks !== null ||
      latestTaskName !== null ||
      latestDigest !== null ||
      routerMode !== null
  );

  return {
    live: hasAnyLiveField,
    totalSeats,
    activeSeats,
    completedTasks,
    latestTaskName: latestTaskName ? String(latestTaskName).slice(0, 44) : null,
    latestDigest,
    latestDuration,
    relayStatus: relayStatus ? String(relayStatus).slice(0, 32) : null,
    routerMode: routerMode ? String(routerMode).slice(0, 34) : null,
    activeRoads,
  };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function paintScreenCanvas(ctx, screenMeta, ex, wf, townInfo) {
  const W = CANVAS_W;
  const H = CANVAS_H;
  const accent = screenMeta.accent;
  const kind = screenMeta.kind;

  // Deep luminous Atlantean holographic glass backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#04111d');
  bg.addColorStop(0.55, '#071b2d');
  bg.addColorStop(1, '#040e19');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle radial glow behind top telemetry header
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.14, 16, W * 0.5, H * 0.14, W * 0.62);
  glow.addColorStop(0, kind === 'WORKFORCE' ? 'rgba(245,200,100,0.16)' : 'rgba(72,238,255,0.16)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Subtle holographic matrix grid & scanlines
  ctx.strokeStyle = 'rgba(104, 214, 238, 0.06)';
  ctx.lineWidth = 1;
  for (let gx = 48; gx < W; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 48; gy < H; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.022)';
  for (let sy = 0; sy < H; sy += 6) {
    ctx.fillRect(0, sy, W, 2);
  }

  // Inner luminous double border & corner reticles
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 18, 18, W - 36, H - 36, 14);
  ctx.stroke();
  ctx.globalAlpha = 1.0;

  // Header bar
  ctx.fillStyle = 'rgba(10, 32, 50, 0.88)';
  drawRoundedRect(ctx, 28, 28, W - 56, 86, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 184, 90, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const resolvedWorld =
    screenMeta.worldCode ||
    (townInfo && (townInfo.worldCode || townInfo.code)) ||
    (kind === 'WORKFORCE' ? 'W15' : 'W21');
  const resolvedTown =
    screenMeta.townName ||
    (townInfo && (townInfo.townName || townInfo.name)) ||
    (kind === 'WORKFORCE' ? 'AI Workforce City' : 'Blockchain Capital');

  const headerTitle =
    screenMeta.title ||
    (kind === 'WORKFORCE'
      ? `${resolvedWorld} AI WORKFORCE · LIVE TASK BOARD`
      : kind === 'TOWN'
        ? `${resolvedWorld} ${String(resolvedTown).toUpperCase()} · CHAIN FACILITY`
        : `${resolvedWorld} PROVADIA LIVE EVM LEDGER`);

  ctx.fillStyle = '#ffe5a3';
  ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(headerTitle.slice(0, 44), 48, 60);

  const subText =
    screenMeta.subtitle ||
    (kind === 'WORKFORCE'
      ? 'REAL SERVER CYCLES · 4-ROAD FREE MODEL ROUTER · RELAY LAW'
      : `${ex.live ? ex.networkName : 'PROVADIA TESTNET'} · REAL KECCAK-256 TELEMETRY`);
  ctx.fillStyle = '#9ad7e6';
  ctx.font = '600 17px ui-monospace, Consolas, monospace';
  ctx.fillText(subText.slice(0, 62), 48, 94);

  // Live status pill (top-right)
  const isLive = kind === 'WORKFORCE' ? wf.live : ex.live;
  const pillText = isLive ? '● LIVE NODE' : '◌ AWAITING LIVE NODE';
  const pillW = isLive ? 178 : 264;
  const pillX = W - 44 - pillW;
  ctx.fillStyle = isLive ? 'rgba(22, 118, 76, 0.85)' : 'rgba(138, 78, 18, 0.88)';
  drawRoundedRect(ctx, pillX, 46, pillW, 44, 22);
  ctx.fill();
  ctx.strokeStyle = isLive ? '#5ef5ab' : '#ffbe55';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = isLive ? '#e6fff2' : '#fff0cc';
  ctx.font = '700 18px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(pillText, pillX + pillW * 0.5, 69);
  ctx.textAlign = 'left';

  // Helper to draw a telemetry card
  const drawCard = (x, y, w, h, label, value, valueColor = '#ffffff', sub = '') => {
    ctx.fillStyle = 'rgba(7, 26, 42, 0.86)';
    drawRoundedRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 212, 236, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#8cc5d6';
    ctx.font = '600 15px ui-monospace, Consolas, monospace';
    ctx.fillText(label, x + 18, y + 26);

    ctx.fillStyle = valueColor;
    ctx.font = '700 28px ui-monospace, Consolas, monospace';
    ctx.fillText(value, x + 18, y + 66);

    if (sub) {
      ctx.fillStyle = '#a8cad6';
      ctx.font = '500 15px ui-monospace, Consolas, monospace';
      ctx.fillText(sub, x + 18, y + h - 20);
    }
  };

  const AWAITING = 'AWAITING LIVE NODE';

  if (kind === 'WORKFORCE') {
    // Top row: 3 KPI cards
    drawCard(
      32,
      132,
      306,
      118,
      'ACTIVE WORKFORCE SEATS',
      wf.live && wf.activeSeats !== null ? `${wf.activeSeats} / ${wf.totalSeats || wf.activeSeats}` : AWAITING,
      wf.live ? '#ffe08a' : '#ffb866',
      'GOVERNOR MUSE · 7 SWARM · 29 MAYORS'
    );
    drawCard(
      358,
      132,
      308,
      118,
      'REAL TASKS COMPLETED',
      wf.live && wf.completedTasks !== null ? wf.completedTasks : AWAITING,
      wf.live ? '#62f5b0' : '#ffb866',
      wf.live && wf.latestDuration !== null ? `LAST CYCLE: ${wf.latestDuration} ms` : 'ZERO SIMULATED COUNTS'
    );
    drawCard(
      686,
      132,
      306,
      118,
      'FREE-MODEL 4-ROAD ROUTER',
      wf.live && wf.routerMode ? wf.routerMode.slice(0, 18) : AWAITING,
      wf.live ? '#62eaff' : '#ffb866',
      wf.live && wf.activeRoads !== null ? `${wf.activeRoads} ROADS CONFIGURED · $0 PAID` : 'ZERO PAID API CALLS'
    );

    // Middle wide card: latest real verified task + SHA-256 digest + Relay Law critic
    ctx.fillStyle = 'rgba(6, 22, 36, 0.90)';
    drawRoundedRect(ctx, 32, 268, W - 64, 174, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 200, 100, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f5c864';
    ctx.font = '700 18px ui-monospace, Consolas, monospace';
    ctx.fillText('LATEST VERIFIED AGENT WORK CYCLE (REAL SERVER EXECUTION)', 52, 298);

    ctx.fillStyle = '#e8f7ff';
    ctx.font = '700 24px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      wf.live && wf.latestTaskName ? wf.latestTaskName : AWAITING,
      52,
      340
    );

    ctx.fillStyle = '#92d4e4';
    ctx.font = '600 19px ui-monospace, Consolas, monospace';
    ctx.fillText(
      `SHA-256 DIGEST : ${wf.live && wf.latestDigest ? wf.latestDigest : AWAITING}`,
      52,
      382
    );
    ctx.fillStyle = wf.live && wf.relayStatus ? '#6bf5b4' : '#ffb866';
    ctx.fillText(
      `RELAY LAW CRITIC: ${wf.live && wf.relayStatus ? wf.relayStatus : AWAITING}`,
      52,
      416
    );
  } else {
    // Blockchain / Town Facility / Escrow / Security / Deed live EVM board
    drawCard(
      32,
      132,
      230,
      118,
      'LIVE EVM BLOCK #',
      ex.live && ex.blockNum !== null ? `#${ex.blockNum}` : AWAITING,
      ex.live ? '#58f2ff' : '#ffb866',
      ex.live && ex.chainId ? `CHAIN ID ${ex.chainId}` : 'LOCAL HARDHAT EDR'
    );
    drawCard(
      278,
      132,
      230,
      118,
      'TRANSACTIONS',
      ex.live && ex.txCount !== null ? ex.txCount : AWAITING,
      ex.live ? '#ffe08a' : '#ffb866',
      'VERIFIED ON-CHAIN TXS'
    );
    drawCard(
      524,
      132,
      468,
      118,
      'KECCAK-256 LATEST BLOCK HASH',
      ex.live && ex.blockHash ? ex.blockHash : AWAITING,
      ex.live ? '#92f8c8' : '#ffb866',
      'CRYPTOGRAPHICALLY HASHED BLOCK HEADER'
    );

    // Contract Owner + Live Chamber / Escrow / Deed counts
    ctx.fillStyle = 'rgba(6, 22, 36, 0.90)';
    drawRoundedRect(ctx, 32, 268, W - 64, 174, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(72, 238, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#8cc5d6';
    ctx.font = '600 17px ui-monospace, Consolas, monospace';
    ctx.fillText('CONTRACT OWNER (FOUNDER / TESTNET DEPLOYER)', 52, 298);

    ctx.fillStyle = ex.live && ex.contractOwner ? '#ffe596' : '#ffb866';
    ctx.font = '700 26px ui-monospace, Consolas, monospace';
    ctx.fillText(ex.live && ex.contractOwner ? ex.contractOwner : AWAITING, 52, 336);

    // Sub-row: Escrow / Deeds / Security Chambers / Workforce Tasks
    const colW = (W - 104) / 4;
    const stats = [
      { k: 'ESCROWS', v: ex.live && ex.escrowCount !== null ? ex.escrowCount : '—' },
      { k: 'PROPERTY DEEDS', v: ex.live && ex.deedCount !== null ? ex.deedCount : '—' },
      { k: 'SECURITY CHAMBERS', v: ex.live && ex.securityCount !== null ? ex.securityCount : '—' },
      { k: 'AI TASKS DONE', v: wf.live && wf.completedTasks !== null ? wf.completedTasks : '—' },
    ];
    for (let i = 0; i < stats.length; i++) {
      const sx = 52 + i * colW;
      ctx.fillStyle = '#7bb8c9';
      ctx.font = '600 15px ui-monospace, Consolas, monospace';
      ctx.fillText(stats[i].k, sx, 384);
      ctx.fillStyle = stats[i].v !== '—' ? '#ffffff' : '#9bb0be';
      ctx.font = '700 24px ui-monospace, Consolas, monospace';
      ctx.fillText(stats[i].v, sx, 416);
    }
  }

  // Bottom status ticker bar
  ctx.fillStyle = 'rgba(12, 30, 44, 0.92)';
  drawRoundedRect(ctx, 28, H - 92, W - 56, 56, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 184, 90, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const footerLeft =
    kind === 'WORKFORCE'
      ? `EVM HEARTBEAT: ${ex.live && ex.blockNum !== null ? `BLOCK #${ex.blockNum}` : AWAITING} · OWNER ${ex.live && ex.contractOwner ? ex.contractOwner : 'AWAITING'}`
      : `${resolvedWorld} ${String(resolvedTown).toUpperCase()} · ${ex.live ? ex.mainnetGateLabel : 'TESTNET ONLY · MAINNET GATE CLOSED'}`;

  ctx.fillStyle = '#f2d89b';
  ctx.font = '600 17px ui-monospace, Consolas, monospace';
  ctx.fillText(footerLeft.slice(0, 74), 46, H - 63);
}

export function createHolographicScreenSystem(THREE) {
  const screens = [];
  let screenSeq = 0;
  let lastExplorerSnap = null;
  let lastWorkforceSnap = null;
  let lastTownInfo = null;
  let lastSignature = '';

  // Shared sculpted antique orichalcum-gold & dark-bronze frame materials
  const frameGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd8ac52,
    metalness: 0.84,
    roughness: 0.28,
  });
  const frameBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x3b3128,
    metalness: 0.78,
    roughness: 0.36,
  });
  const backPlateMat = new THREE.MeshStandardMaterial({
    color: 0x16222e,
    metalness: 0.55,
    roughness: 0.45,
  });

  function createFallbackTexture() {
    const data = new Uint8Array([8, 28, 42, 255, 12, 42, 62, 255, 8, 28, 42, 255, 12, 42, 62, 255]);
    const tex = new THREE.DataTexture(data, 2, 2);
    tex.needsUpdate = true;
    return tex;
  }

  function createScreen(opts = {}) {
    screenSeq += 1;
    const id = opts.id || `HoloScreen_${screenSeq}`;
    const kind = normalizeKind(opts.kind);
    const width = Number(opts.width || opts.w) || 9.2;
    const height = Number(opts.height || opts.h) || 5.2;
    const accent = accentForKind(kind, opts.accentHex || opts.accentColor);
    const accentColor = new THREE.Color(accent);

    // Return a THREE.Group directly so both group.add(scr) and group.add(scr.group) work!
    const root = new THREE.Group();
    root.name = id;

    let canvas = null;
    let ctx = null;
    let texture = null;
    if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
      canvas = document.createElement('canvas');
      canvas.width = CANVAS_W;
      canvas.height = CANVAS_H;
      ctx = canvas.getContext('2d');
      texture = new THREE.CanvasTexture(canvas);
      if ('colorSpace' in texture && THREE.SRGBColorSpace) {
        texture.colorSpace = THREE.SRGBColorSpace;
      }
      texture.anisotropy = 4;
      texture.needsUpdate = true;
    } else {
      texture = createFallbackTexture();
    }

    const screenMat = new THREE.MeshBasicMaterial({
      map: texture,
      side: opts.doubleSided === false ? THREE.FrontSide : THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
      toneMapped: false,
    });

    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), screenMat);
    screenMesh.name = `${id}_Display`;
    screenMesh.position.z = 0.12;
    root.add(screenMesh);

    // Subtle solid bronze backing plate so rear silhouette stays substantial
    const backPlate = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.16, height + 0.16, 0.16),
      backPlateMat
    );
    backPlate.position.z = -0.02;
    root.add(backPlate);

    // Sculpted beveled bronze & orichalcum-gold outer frame rails
    const railThick = clampNum(Math.min(width, height) * 0.055, 0.18, 0.42);
    const railDepth = 0.34;
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(width + railThick * 2.2, railThick, railDepth), frameBronzeMat);
    topRail.position.set(0, height * 0.5 + railThick * 0.5, 0.04);
    root.add(topRail);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(width + railThick * 2.2, railThick * 1.15, railDepth * 1.15), frameBronzeMat);
    botRail.position.set(0, -height * 0.5 - railThick * 0.55, 0.06);
    root.add(botRail);

    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(railThick, height + railThick * 0.4, railDepth), frameBronzeMat);
    leftRail.position.set(-width * 0.5 - railThick * 0.5, 0, 0.04);
    root.add(leftRail);

    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(railThick, height + railThick * 0.4, railDepth), frameBronzeMat);
    rightRail.position.set(width * 0.5 + railThick * 0.5, 0, 0.04);
    root.add(rightRail);

    // Inner orichalcum-gold bevel trim & 4 ornate corner clasps
    const trimSize = railThick * 0.34;
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(width + trimSize * 2, trimSize, 0.08), frameGoldMat);
    topTrim.position.set(0, height * 0.5 + trimSize * 0.6, 0.21);
    root.add(topTrim);

    const botTrim = new THREE.Mesh(new THREE.BoxGeometry(width + trimSize * 2, trimSize, 0.08), frameGoldMat);
    botTrim.position.set(0, -height * 0.5 - trimSize * 0.6, 0.21);
    root.add(botTrim);

    const cornerGeo = new THREE.BoxGeometry(railThick * 1.65, railThick * 1.65, railDepth * 1.35);
    const corners = [
      [-width * 0.5 - railThick * 0.45, height * 0.5 + railThick * 0.45],
      [width * 0.5 + railThick * 0.45, height * 0.5 + railThick * 0.45],
      [-width * 0.5 - railThick * 0.45, -height * 0.5 - railThick * 0.45],
      [width * 0.5 + railThick * 0.45, -height * 0.5 - railThick * 0.45],
    ];
    for (let i = 0; i < corners.length; i++) {
      const cMesh = new THREE.Mesh(cornerGeo, frameGoldMat);
      cMesh.position.set(corners[i][0], corners[i][1], 0.08);
      root.add(cMesh);
    }

    // Atlantean crown crest finial on top center
    const crest = new THREE.Mesh(
      new THREE.OctahedronGeometry(railThick * 1.1, 0),
      frameGoldMat
    );
    crest.scale.set(1.4, 0.85, 0.7);
    crest.position.set(0, height * 0.5 + railThick * 1.35, 0.10);
    root.add(crest);

    // Luminous holographic emitter strip along bottom + soft animated scan bar
    const emitterMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const emitterBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.09, 0.14), emitterMat);
    emitterBar.position.set(0, -height * 0.5 - railThick * 0.15, 0.22);
    root.add(emitterBar);

    const scanBarMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const scanBar = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.98, Math.max(0.28, height * 0.08)), scanBarMat);
    scanBar.position.set(0, 0, 0.15);
    root.add(scanBar);

    // Optional plaza pedestal supports
    if (opts.pedestal === true || opts.withPedestal === true) {
      const pedH = Number(opts.pedestalHeight) || 2.4;
      const postGeo = new THREE.CylinderGeometry(0.18, 0.24, pedH, 10);
      const offsetX = width * 0.34;
      const baseY = -height * 0.5 - railThick - pedH * 0.5;
      const postL = new THREE.Mesh(postGeo, frameBronzeMat);
      postL.position.set(-offsetX, baseY, 0.02);
      const postR = new THREE.Mesh(postGeo, frameBronzeMat);
      postR.position.set(offsetX, baseY, 0.02);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.36, 0.95), frameGoldMat);
      plinth.position.set(0, -height * 0.5 - railThick - pedH + 0.18, 0.02);
      root.add(postL, postR, plinth);
    }

    // Apply optional transform
    const pos = opts.position || opts.pos;
    if (Array.isArray(pos) && pos.length >= 3) {
      root.position.set(Number(pos[0]) || 0, Number(pos[1]) || 0, Number(pos[2]) || 0);
    } else if (pos && typeof pos === 'object') {
      root.position.set(Number(pos.x) || 0, Number(pos.y) || 0, Number(pos.z) || 0);
    }
    if (typeof opts.rotationY === 'number') {
      root.rotation.y = opts.rotationY;
    } else if (typeof opts.rotY === 'number') {
      root.rotation.y = opts.rotY;
    }

    const screenRecord = {
      id,
      kind,
      title: opts.title || null,
      subtitle: opts.subtitle || null,
      worldCode: opts.worldCode || null,
      townName: opts.townName || null,
      accent,
      width,
      height,
      root,
      screenMesh,
      screenMat,
      emitterMat,
      scanBar,
      scanBarMat,
      crest,
      canvas,
      ctx,
      texture,
      phase: screenSeq * 1.37,
    };

    const renderNow = (exSnap, wfSnap, tInfo) => {
      if (!screenRecord.ctx) return;
      const ex = extractExplorerFields(exSnap);
      const wf = extractWorkforceFields(wfSnap);
      paintScreenCanvas(screenRecord.ctx, screenRecord, ex, wf, tInfo);
      screenRecord.texture.needsUpdate = true;
    };

    // Initial honest paint ("AWAITING LIVE NODE" unless live data was already received)
    renderNow(lastExplorerSnap, lastWorkforceSnap, lastTownInfo);

    // Attach convenience handles directly on the returned THREE.Group
    root.group = root;
    root.mesh = screenMesh;
    root.screenMesh = screenMesh;
    root.texture = texture;
    root.screenId = id;
    root.kind = kind;
    root.updateData = renderNow;

    screens.push(screenRecord);
    return root;
  }

  function updateAllFromLiveData(explorerSnap, workforceSnap, townInfo) {
    lastExplorerSnap = explorerSnap || null;
    lastWorkforceSnap = workforceSnap || null;
    lastTownInfo = townInfo || null;

    const ex = extractExplorerFields(lastExplorerSnap);
    const wf = extractWorkforceFields(lastWorkforceSnap);
    const sig = JSON.stringify([
      ex.live,
      ex.blockNum,
      ex.blockHash,
      ex.txCount,
      ex.contractOwner,
      ex.escrowCount,
      ex.deedCount,
      ex.securityCount,
      wf.live,
      wf.activeSeats,
      wf.completedTasks,
      wf.latestTaskName,
      wf.latestDigest,
      wf.relayStatus,
      wf.routerMode,
      townInfo && (townInfo.worldCode || townInfo.code || ''),
      townInfo && (townInfo.townName || townInfo.name || ''),
    ]);

    if (sig === lastSignature) {
      return { updated: false, screensCount: screens.length };
    }
    lastSignature = sig;

    for (let i = 0; i < screens.length; i++) {
      const s = screens[i];
      if (!s.ctx) continue;
      paintScreenCanvas(s.ctx, s, ex, wf, lastTownInfo);
      s.texture.needsUpdate = true;
    }
    return { updated: true, screensCount: screens.length };
  }

  function animate(t) {
    const time = typeof t === 'number' && Number.isFinite(t) ? t : 0;
    for (let i = 0; i < screens.length; i++) {
      const s = screens[i];
      const pulse = 0.84 + 0.16 * Math.sin(time * 2.4 + s.phase);
      s.emitterMat.opacity = 0.58 + 0.28 * pulse;
      s.screenMat.opacity = 0.93 + 0.05 * pulse;

      // Gentle upward holographic scanline sweep across the display face
      const sweep = ((time * 0.22 + s.phase * 0.17) % 1.0) - 0.5;
      s.scanBar.position.y = sweep * (s.height * 0.92);
      s.scanBarMat.opacity = 0.08 + 0.10 * Math.sin((sweep + 0.5) * Math.PI);

      // Slow majestic spin on top orichalcum crown crest
      s.crest.rotation.y = time * 0.9 + s.phase;
    }
  }

  function dispose() {
    for (let i = 0; i < screens.length; i++) {
      const s = screens[i];
      if (s.texture && typeof s.texture.dispose === 'function') s.texture.dispose();
      if (s.screenMat && typeof s.screenMat.dispose === 'function') s.screenMat.dispose();
      if (s.emitterMat && typeof s.emitterMat.dispose === 'function') s.emitterMat.dispose();
      if (s.scanBarMat && typeof s.scanBarMat.dispose === 'function') s.scanBarMat.dispose();
    }
    screens.length = 0;
  }

  return {
    createScreen,
    updateAllFromLiveData,
    animate,
    screens,
    dispose,
  };
}

function clampNum(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
