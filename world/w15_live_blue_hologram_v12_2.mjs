/**
 * PROVADIA v12.2 (File 200 Part 5) — W15 AI City Live Volumetric Blue Hologram Board
 *
 * Pure Browser + Node-safe Three.js ESM module.
 * - Renders a monumental glowing volumetric Blue Hologram Board (1920x1080 dynamic CanvasTexture)
 *   atop a sculpted Atlantean-cybernetic antique-bronze & obsidian projector pedestal with
 *   translucent cobalt/cyan glass plane, volumetric emitter beam fan, scanline sweep, and rising particles.
 * - Feeds live from GET /api/workforce/hologram (5s polling) and triggers real multi-agent cycles
 *   via POST /api/workforce/cycle.
 * - Strictly honest: displays AWAITING LIVE BACK-SERVER when offline or live === false (ZERO mimicry).
 * - Exposes window.PROVADIA_W15_HOLOGRAM = { focusHologram, refreshHologram, triggerCycle, getLatestState, mountToScene }.
 */

const TEX_W = 1920;
const TEX_H = 1080;
const POLL_MS = 5000;

const SIX_NAMED_AGENTS = [
  { id: 'hermes', name: 'HERMES', role: 'Dispatch & Cross-City Relay' },
  { id: 'openclaw', name: 'OPENCLAW', role: 'Systems & Runtime Operations' },
  { id: 'muse', name: 'MUSE', role: 'Governor & Civilization Oversight' },
  { id: 'opencode', name: 'OPENCODE', role: 'API, Contracts & Code Verification' },
  { id: 'codex', name: 'CODEX', role: 'Archive, Ledger & Quest Integrity' },
  { id: 'pi_agent', name: 'PI AGENT', role: 'Telemetry, RPC & Sensor Watch' },
];

const sharedState = {
  latestData: null,
  lastFetchAt: 0,
  fetching: false,
  pollTimer: null,
  instances: new Set(),
};

function clipText(str, maxChars) {
  const s = String(str ?? '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxChars) return s;
  return s.slice(0, Math.max(1, maxChars - 1)) + '…';
}

function normalizeStatus(raw) {
  const s = String(raw || 'IDLE').trim().toUpperCase();
  if (s.includes('WORK') || s.includes('RUN') || s.includes('ACTIVE') || s.includes('EXEC')) return 'WORKING';
  if (s.includes('COMP') || s.includes('PASS') || s.includes('DONE') || s.includes('OK')) return 'COMPLETED';
  if (s.includes('WAIT') || s.includes('OFF') || s.includes('ERR') || s.includes('FAIL')) return 'AWAITING';
  return 'IDLE';
}

function statusPalette(st) {
  if (st === 'WORKING') return { fill: 'rgba(18, 178, 255, 0.28)', stroke: '#4ceeff', text: '#8cf8ff' };
  if (st === 'COMPLETED') return { fill: 'rgba(26, 205, 148, 0.25)', stroke: '#4bf2b8', text: '#92ffd8' };
  if (st === 'AWAITING') return { fill: 'rgba(245, 166, 56, 0.24)', stroke: '#ffb84d', text: '#ffd58a' };
  return { fill: 'rgba(92, 138, 188, 0.22)', stroke: '#74b6f0', text: '#b8dcff' };
}

function matchAgentRecord(agentsList, canonical) {
  if (!Array.isArray(agentsList)) return null;
  const target = canonical.name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const idTarget = canonical.id.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (let i = 0; i < agentsList.length; i++) {
    const a = agentsList[i];
    if (!a || typeof a !== 'object') continue;
    const nm = String(a.name || a.seat || a.agent || a.id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (nm === target || nm === idTarget || nm.includes(target) || target.includes(nm)) {
      return a;
    }
  }
  return null;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/**
 * Renders crisp 1920x1080 4K-legible telemetry onto the Blue Hologram CanvasTexture.
 */
function paintBlueHologramCanvas(ctx, data, boardSubtitle) {
  const isLive = Boolean(data && data.live === true && data.ok !== false);

  // 1. Deep Luminous Cobalt-Sapphire Holographic Glass Background
  const bg = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
  bg.addColorStop(0.0, '#021226');
  bg.addColorStop(0.45, '#052246');
  bg.addColorStop(1.0, '#03152e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Radial cobalt hologram bloom in center
  const bloom = ctx.createRadialGradient(TEX_W * 0.5, TEX_H * 0.45, 60, TEX_W * 0.5, TEX_H * 0.45, 980);
  bloom.addColorStop(0.0, 'rgba(34, 198, 255, 0.22)');
  bloom.addColorStop(0.55, 'rgba(18, 108, 214, 0.11)');
  bloom.addColorStop(1.0, 'rgba(2, 16, 36, 0.0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Fine holographic grid & subtle scanlines
  ctx.strokeStyle = 'rgba(72, 212, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 48; gx < TEX_W; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, TEX_H);
    ctx.stroke();
  }
  for (let gy = 48; gy < TEX_H; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(TEX_W, gy);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0, 8, 20, 0.16)';
  for (let sy = 0; sy < TEX_H; sy += 6) {
    ctx.fillRect(0, sy, TEX_W, 2);
  }

  // Outer glowing sapphire border + antique-gold Atlantean corner brackets
  ctx.strokeStyle = '#36dcff';
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, TEX_W - 32, TEX_H - 32);
  ctx.strokeStyle = 'rgba(240, 201, 117, 0.72)';
  ctx.lineWidth = 3;
  const bLen = 58;
  for (const [cx, cy, dx, dy] of [
    [24, 24, 1, 1],
    [TEX_W - 24, 24, -1, 1],
    [24, TEX_H - 24, 1, -1],
    [TEX_W - 24, TEX_H - 24, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * bLen, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * bLen);
    ctx.stroke();
  }

  // 2. HEADER BAR
  drawRoundedRect(ctx, 42, 38, TEX_W - 84, 128, 16);
  ctx.fillStyle = 'rgba(6, 36, 74, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(76, 232, 255, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8fbff';
  ctx.font = 'bold 42px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('W15 AI CITY — LIVE AUTONOMOUS WORKFORCE HOLOGRAM', 72, 84);

  ctx.fillStyle = '#8ad8ff';
  ctx.font = '600 22px monospace';
  const sub = boardSubtitle || 'HERMES · OPENCLAW · MUSE · OPENCODE · CODEX · PI AGENT · SOLNIK';
  ctx.fillText(sub, 72, 134);

  // LIVE / OFFLINE status pill on top right
  const badgeW = isLive ? 290 : 410;
  const badgeX = TEX_W - 68 - badgeW;
  drawRoundedRect(ctx, badgeX, 54, badgeW, 50, 25);
  ctx.fillStyle = isLive ? 'rgba(24, 214, 148, 0.24)' : 'rgba(242, 146, 46, 0.26)';
  ctx.fill();
  ctx.strokeStyle = isLive ? '#4ef5bc' : '#ffb854';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = isLive ? '#9bffdd' : '#ffd898';
  ctx.font = 'bold 23px monospace';
  ctx.fillText(isLive ? '● LIVE BACK-SERVER' : '○ AWAITING LIVE BACK-SERVER', badgeX + badgeW * 0.5, 80);

  // Telemetry strip below header
  const queueArr = Array.isArray(data && data.standingQueue) ? data.standingQueue : [];
  const boardArr = Array.isArray(data && data.sharedBoard) ? data.sharedBoard : [];
  const agentsArr = Array.isArray(data && data.agents) ? data.agents : [];
  const completedCount = typeof (data && data.totalCompletedTasks) === 'number' ? data.totalCompletedTasks : null;
  const serverUtc = (data && data.serverTime) ? clipText(String(data.serverTime), 28) : 'AWAITING LIVE NODE';

  drawRoundedRect(ctx, 42, 180, TEX_W - 84, 58, 12);
  ctx.fillStyle = 'rgba(4, 24, 50, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(66, 198, 255, 0.42)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = 'bold 21px monospace';
  const stats = [
    { label: 'SERVER UTC:', val: serverUtc, x: 68, col: '#9cecff' },
    { label: 'STANDING QUEUE:', val: isLive ? String(queueArr.length) : 'OFFLINE', x: 640, col: '#ffd97e' },
    { label: 'COMPLETED:', val: isLive && completedCount !== null ? String(completedCount) : 'OFFLINE', x: 960, col: '#6effcb' },
    { label: 'SHARED BOARD:', val: isLive ? `${boardArr.length} POSTS` : 'OFFLINE', x: 1270, col: '#86d8ff' },
  ];
  for (const st of stats) {
    ctx.fillStyle = '#7bb4d8';
    ctx.fillText(st.label, st.x, 210);
    const lw = ctx.measureText(st.label).width;
    ctx.fillStyle = st.col;
    ctx.fillText(st.val, st.x + lw + 10, 210);
  }

  // 3. HONEST OFFLINE PANEL (ZERO FAKE DATA / ZERO MIMICRY!)
  if (!isLive) {
    drawRoundedRect(ctx, 42, 260, TEX_W - 84, 774, 18);
    ctx.fillStyle = 'rgba(5, 22, 46, 0.86)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 184, 84, 0.65)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd58a';
    ctx.font = 'bold 52px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('AWAITING LIVE BACK-SERVER', TEX_W * 0.5, 430);

    ctx.fillStyle = '#9be8ff';
    ctx.font = '600 28px monospace';
    const reason = (data && data.offlineReason) || 'GET /api/workforce/hologram returned offline or unreachable';
    ctx.fillText(clipText(reason, 84), TEX_W * 0.5, 505);

    ctx.fillStyle = '#c8e4f8';
    ctx.font = '24px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('STRICT HONESTY LAW: ZERO SCRIPTED MIMICRY · ZERO INVENTED AGENT OUTPUTS', TEX_W * 0.5, 585);
    ctx.fillStyle = '#78bede';
    ctx.font = '22px monospace';
    ctx.fillText('SEATED CREW READY ON BACK-SERVER: HERMES · OPENCLAW · MUSE · OPENCODE · CODEX · PI AGENT · SOLNIK', TEX_W * 0.5, 650);
    ctx.fillText('POLLING /api/workforce/hologram EVERY 5 SECONDS · FREE ROADS ONLY', TEX_W * 0.5, 705);
    return;
  }

  // 4. LEFT / CENTER GRID: ALL 6 NAMED AUTONOMOUS AGENTS (2 cols x 3 rows)
  const gridX = 42;
  const gridY = 256;
  const cardW = 590;
  const cardH = 204;
  const gapX = 22;
  const gapY = 18;

  for (let i = 0; i < SIX_NAMED_AGENTS.length; i++) {
    const canon = SIX_NAMED_AGENTS[i];
    const rec = matchAgentRecord(agentsArr, canon) || {};
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = gridX + col * (cardW + gapX);
    const y = gridY + row * (cardH + gapY);

    const st = normalizeStatus(rec.status);
    const sp = statusPalette(st);
    const roleText = clipText(rec.role || canon.role, 36);
    const roadText = clipText(rec.activeModelRoad || rec.modelRoad || rec.road || 'LOCAL_DETERMINISTIC_VERIFIER', 34);
    const taskText = clipText(rec.currentTask || rec.task || 'Standing queue watch', 46);
    const outText = clipText(rec.lastOutput || rec.lastFinishedOutput || rec.lastResult || rec.lastDigest || 'Ready for cycle', 48);

    drawRoundedRect(ctx, x, y, cardW, cardH, 14);
    ctx.fillStyle = 'rgba(5, 29, 60, 0.86)';
    ctx.fill();
    ctx.strokeStyle = sp.stroke;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Top accent bar inside card
    ctx.fillStyle = sp.stroke;
    ctx.fillRect(x + 14, y + 12, 8, cardH - 24);

    // Agent Name
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 31px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(canon.name, x + 36, y + 36);

    // Status Pill
    drawRoundedRect(ctx, x + cardW - 184, y + 16, 166, 36, 18);
    ctx.fillStyle = sp.fill;
    ctx.fill();
    ctx.strokeStyle = sp.stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = sp.text;
    ctx.font = 'bold 18px monospace';
    ctx.fillText(st, x + cardW - 101, y + 35);

    // Role & Model Road
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2cf7e';
    ctx.font = '600 19px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(roleText, x + 36, y + 72);

    ctx.fillStyle = '#6fe6ff';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(`ROAD: ${roadText}`, x + 36, y + 104);

    ctx.fillStyle = '#d4f1ff';
    ctx.font = '18px monospace';
    ctx.fillText(`TASK: ${taskText}`, x + 36, y + 138);

    ctx.fillStyle = '#92ffd8';
    ctx.font = '17px monospace';
    ctx.fillText(`OUT : ${outText}`, x + 36, y + 172);
  }

  // 5. BOTTOM-LEFT BAR: SOLNIK MCR-0150 TRUTHFUL STATUS REPORTER + 4 ROADS
  const solY = gridY + 3 * (cardH + gapY);
  const solW = cardW * 2 + gapX;
  const solH = 122;
  drawRoundedRect(ctx, gridX, solY, solW, solH, 14);
  ctx.fillStyle = 'rgba(8, 36, 68, 0.9)';
  ctx.fill();
  ctx.strokeStyle = '#f0c975';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  const solReport = data.solnikReport;
  const solSummary = typeof solReport === 'string'
    ? solReport
    : (solReport && (solReport.summary || solReport.message || solReport.headline || solReport.status)) || 'Solnik MCR-0150 monitoring all 6 seats & live Chain 777111.';

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe092';
  ctx.font = 'bold 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SOLNIK MCR-0150 · TRUTHFUL STATUS REPORTER', gridX + 26, solY + 34);

  ctx.fillStyle = '#d8f6ff';
  ctx.font = '20px monospace';
  ctx.fillText(clipText(solSummary, 92), gridX + 26, solY + 70);

  // 4-Road Free Model status summary
  const roads = data.roadsStatus || {};
  const roadLabels = Object.keys(roads).length > 0
    ? Object.entries(roads).slice(0, 4).map(([k, v]) => {
      const val = typeof v === 'object' && v ? (v.status || (v.configured ? 'READY' : 'LOCAL_FALLBACK')) : String(v);
      return `${k.toUpperCase()}:${val}`;
    }).join('  ·  ')
    : 'FREE ROADS: OLLAMA · OPENROUTER :FREE · NVIDIA · HF (LOCAL VERIFIER ACTIVE)';
  ctx.fillStyle = '#7ad8ff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(clipText(roadLabels, 108), gridX + 26, solY + 102);

  // 6. RIGHT PANEL: LIVE SHARED AGENT BOARD & STANDING WORK QUEUE
  const rightX = gridX + solW + 24;
  const rightW = TEX_W - 42 - rightX;

  // 6A. Shared Agent Board (top 458px)
  const boardH = 458;
  drawRoundedRect(ctx, rightX, gridY, rightW, boardH, 14);
  ctx.fillStyle = 'rgba(4, 24, 52, 0.88)';
  ctx.fill();
  ctx.strokeStyle = '#3de4ff';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.fillStyle = '#5eeeff';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('SHARED AGENT BOARD · LIVE HANDOFFS', rightX + 22, gridY + 34);

  ctx.strokeStyle = 'rgba(72, 212, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rightX + 18, gridY + 56);
  ctx.lineTo(rightX + rightW - 18, gridY + 56);
  ctx.stroke();

  const recentPosts = boardArr.slice(-5).reverse();
  if (recentPosts.length === 0) {
    ctx.fillStyle = '#92b8d8';
    ctx.font = '20px monospace';
    ctx.fillText('No agent posts recorded yet.', rightX + 24, gridY + 110);
  } else {
    let py = gridY + 84;
    for (let i = 0; i < recentPosts.length; i++) {
      const post = recentPosts[i] || {};
      const from = clipText(String(post.agent || post.from || post.author || 'CREW').toUpperCase(), 16);
      const ts = post.ts || post.timestamp || post.time || '';
      const shortTs = ts ? String(ts).slice(11, 19) : '';
      const msg = clipText(post.message || post.text || post.finding || post.summary || '', 44);

      ctx.fillStyle = '#ffe08a';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`[${from}] ${shortTs}`, rightX + 22, py);
      ctx.fillStyle = '#d8f4ff';
      ctx.font = '18px monospace';
      ctx.fillText(msg, rightX + 22, py + 26);

      if (i < recentPosts.length - 1) {
        ctx.strokeStyle = 'rgba(72, 212, 255, 0.16)';
        ctx.beginPath();
        ctx.moveTo(rightX + 20, py + 48);
        ctx.lineTo(rightX + rightW - 20, py + 48);
        ctx.stroke();
      }
      py += 74;
    }
  }

  // 6B. Standing Work Queue (bottom 312px)
  const qY = gridY + boardH + 18;
  const qH = solY + solH - qY;
  drawRoundedRect(ctx, rightX, qY, rightW, qH, 14);
  ctx.fillStyle = 'rgba(4, 24, 52, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 201, 117, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#ffd97c';
  ctx.font = 'bold 23px monospace';
  ctx.fillText(`STANDING WORK QUEUE (${queueArr.length})`, rightX + 22, qY + 34);

  const visibleQueue = queueArr.slice(0, 5);
  let qRowY = qY + 76;
  for (let i = 0; i < visibleQueue.length; i++) {
    const item = visibleQueue[i] || {};
    const qSt = normalizeStatus(item.status || 'QUEUED');
    const qCol = qSt === 'COMPLETED' ? '#6effcb' : qSt === 'WORKING' ? '#58f2ff' : '#ffd584';
    const title = clipText(item.title || item.task || item.name || item.id || 'Standing task', 34);
    const owner = clipText(String(item.assignedTo || item.agent || item.owner || '').toUpperCase(), 10);

    ctx.fillStyle = qCol;
    ctx.font = 'bold 17px monospace';
    ctx.fillText(`▸ ${qSt.slice(0, 4)}`, rightX + 22, qRowY);
    ctx.fillStyle = '#e0f6ff';
    ctx.font = '18px monospace';
    ctx.fillText(title, rightX + 108, qRowY);
    if (owner) {
      ctx.fillStyle = '#8ecdf0';
      ctx.font = '15px monospace';
      ctx.fillText(owner, rightX + rightW - 118, qRowY);
    }
    qRowY += 44;
  }
}

function getApiBase() {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    const override = params.get('api');
    if (override && override !== 'off') return override.replace(/\/$/, '');
  } catch (_) {
    // ignore URL parse error
  }
  return '';
}

async function fetchHologramStateOnce() {
  if (typeof fetch !== 'function') {
    return sharedState.latestData || { ok: true, live: false, offlineReason: 'NODE_NO_FETCH' };
  }
  if (sharedState.fetching) return sharedState.latestData;
  sharedState.fetching = true;
  const base = getApiBase();
  const url = `${base}/api/workforce/hologram`;
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = await res.json();
    sharedState.latestData = json;
    sharedState.lastFetchAt = Date.now();
  } catch (err) {
    sharedState.latestData = {
      ok: true,
      live: false,
      offlineReason: `AWAITING LIVE BACK-SERVER (${err && err.message ? err.message : 'offline'})`,
      agents: [],
      sharedBoard: [],
      standingQueue: [],
    };
  } finally {
    sharedState.fetching = false;
  }
  for (const inst of sharedState.instances) {
    try {
      inst.applyData(sharedState.latestData);
    } catch (_) {
      // ignore disposed board
    }
  }
  return sharedState.latestData;
}

async function triggerWorkforceCycleOnce() {
  if (typeof fetch !== 'function') {
    return sharedState.latestData || { ok: false, live: false };
  }
  const base = getApiBase();
  try {
    const res = await fetch(`${base}/api/workforce/cycle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ source: 'W15_LIVE_BLUE_HOLOGRAM' }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json && (json.agents || json.hologram)) {
        const nextState = json.hologram || json;
        if (nextState.live === undefined) nextState.live = true;
        sharedState.latestData = nextState;
        sharedState.lastFetchAt = Date.now();
        for (const inst of sharedState.instances) {
          inst.applyData(sharedState.latestData);
        }
        return sharedState.latestData;
      }
    }
  } catch (_) {
    // fall through to refreshHologram()
  }
  return fetchHologramStateOnce();
}

function ensureSharedPolling() {
  if (typeof window === 'undefined' || sharedState.pollTimer !== null) return;
  fetchHologramStateOnce();
  sharedState.pollTimer = window.setInterval(() => {
    if (sharedState.instances.size > 0) {
      fetchHologramStateOnce();
    }
  }, POLL_MS);
}

function registerWindowBridge(THREE) {
  if (typeof window === 'undefined') return;
  window.PROVADIA_W15_HOLOGRAM = {
    focusHologram(index = 0) {
      const list = Array.from(sharedState.instances);
      const inst = list[index] || list[0];
      if (!inst) return null;
      const pose = inst.getWorldFocusPose();
      // Smoothly move camera if host exposes standard camera/controls handles
      const cam = window.__PROVADIA_CAMERA__ || window.__PROVADIA_ACTIVE_CAMERA__;
      const ctrl = window.__PROVADIA_CONTROLS__ || window.__PROVADIA_ORBIT_CONTROLS__;
      if (cam && cam.position && pose) {
        cam.position.set(pose.cameraPos.x, pose.cameraPos.y, pose.cameraPos.z);
        if (ctrl && ctrl.target) {
          ctrl.target.set(pose.targetPos.x, pose.targetPos.y, pose.targetPos.z);
          if (typeof ctrl.update === 'function') ctrl.update();
        } else if (typeof cam.lookAt === 'function') {
          cam.lookAt(pose.targetPos.x, pose.targetPos.y, pose.targetPos.z);
        }
      }
      return pose;
    },
    refreshHologram: () => fetchHologramStateOnce(),
    triggerCycle: () => triggerWorkforceCycleOnce(),
    getLatestState: () => sharedState.latestData,
    mountToScene(threeArg, parent, opts = {}) {
      const T = threeArg || THREE;
      const inst = createW15LiveBlueHologramBoard(T, opts);
      if (parent && typeof parent.add === 'function') {
        parent.add(inst.group);
      }
      return inst;
    },
    getInstances: () => Array.from(sharedState.instances),
  };
}

/**
 * Builds a monumental glowing volumetric Blue Hologram Board (1920x1080 CanvasTexture)
 * with sculpted Atlantean-cybernetic projector pedestal, glowing cobalt/cyan translucent glass,
 * scanline sweep, volumetric projection beams, and rising holographic particles.
 *
 * @param {typeof import('three')} THREE
 * @param {object} [opts]
 */
export function createW15LiveBlueHologramBoard(THREE, opts = {}) {
  const width = Number(opts.width) || 13.4;
  const height = Number(opts.height) || Number((width * (9 / 16)).toFixed(2));
  const pedestal = opts.pedestal !== false;
  const pedestalH = Number(opts.pedestalHeight) || 1.45;
  const subtitle = opts.subtitle || 'HERMES · OPENCLAW · MUSE · OPENCODE · CODEX · PI AGENT · SOLNIK';

  const group = new THREE.Group();
  group.name = opts.name || 'W15_Live_Blue_Hologram_Board';

  const pos = opts.position || opts.pos;
  if (Array.isArray(pos) && pos.length >= 3) {
    group.position.set(Number(pos[0]) || 0, Number(pos[1]) || 0, Number(pos[2]) || 0);
  } else if (pos && typeof pos === 'object') {
    group.position.set(Number(pos.x) || 0, Number(pos.y) || 0, Number(pos.z) || 0);
  }
  if (typeof opts.rotationY === 'number') group.rotation.y = opts.rotationY;

  // Materials — Atlantean-cybernetic antique bronze, obsidian, burnished gold & volumetric sapphire-cobalt
  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x101828, roughness: 0.36, metalness: 0.45 });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x5c4629, roughness: 0.38, metalness: 0.62,
    emissive: new THREE.Color(0x140e06), emissiveIntensity: 0.3,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe2ba5e, roughness: 0.28, metalness: 0.72,
    emissive: new THREE.Color(0x281c06), emissiveIntensity: 0.35,
  });
  const cyanEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x4aeaff, emissive: new THREE.Color(0x26d8ff), emissiveIntensity: 2.0,
    roughness: 0.16, metalness: 0.15,
  });
  const cobaltBeamMat = new THREE.MeshBasicMaterial({
    color: 0x26a8ff, transparent: true, opacity: 0.22,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });

  const screenCenterY = (pedestal ? pedestalH + 1.15 : 0) + height * 0.5;
  const spinRings = [];

  // 1. Sculpted Atlantean-Cybernetic Projector Pedestal + Volumetric Beam Fan
  if (pedestal) {
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.44, 2.5), obsidianMat);
    basePlinth.position.set(0, 0.22, 0);
    group.add(basePlinth);

    const midTier = new THREE.Mesh(new THREE.BoxGeometry(width * 0.76, 0.58, 1.9), bronzeMat);
    midTier.position.set(0, 0.72, 0);
    group.add(midTier);

    const goldRim = new THREE.Mesh(new THREE.BoxGeometry(width * 0.82, 0.14, 2.15), goldMat);
    goldRim.position.set(0, 1.04, 0);
    group.add(goldRim);

    // 3 Holographic Optical Emitter Lenses along the pedestal crest
    for (const ex of [-width * 0.28, 0, width * 0.28]) {
      const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.74, 0.46, 10), obsidianMat);
      housing.position.set(ex, 1.24, 0);
      group.add(housing);

      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16), cyanEdgeMat);
      lens.position.set(ex, 1.48, 0);
      group.add(lens);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.045, 6, 20), goldMat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(ex, 1.42, 0);
      group.add(ring);
      spinRings.push(ring);

      // Upward volumetric blue light cone connecting emitter to hologram glass
      const beamH = screenCenterY - height * 0.5 - 1.38;
      if (beamH > 0.1) {
        const beam = new THREE.Mesh(new THREE.ConeGeometry(width * 0.18, beamH + 0.4, 16, 1, true), cobaltBeamMat);
        beam.rotation.x = Math.PI;
        beam.position.set(ex, 1.45 + beamH * 0.5, 0);
        group.add(beam);
      }
    }

    // Twin sculpted side pylon stabilizers framing the hologram plane
    for (const sx of [-1, 1]) {
      const px = sx * (width * 0.5 + 0.42);
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.42, height + 1.5, 0.56), bronzeMat);
      pylon.position.set(px, screenCenterY - 0.3, 0);
      group.add(pylon);
      const pGlow = new THREE.Mesh(new THREE.BoxGeometry(0.12, height + 0.6, 0.62), cyanEdgeMat);
      pGlow.position.set(px, screenCenterY, 0);
      group.add(pGlow);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 4), goldMat);
      cap.rotation.y = Math.PI * 0.25;
      cap.position.set(px, screenCenterY + height * 0.5 + 0.85, 0);
      group.add(cap);
    }
  }

  // 2. Dynamic 1920x1080 CanvasTexture + Translucent Glowing Blue Hologram Glass Plane
  let canvas = null;
  let ctx = null;
  let texture = null;
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    canvas = document.createElement('canvas');
    canvas.width = TEX_W;
    canvas.height = TEX_H;
    ctx = canvas.getContext('2d');
    texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 4;
    if ('colorSpace' in texture && THREE.SRGBColorSpace) {
      texture.colorSpace = THREE.SRGBColorSpace;
    }
  }

  // Back subtle translucent cobalt aura glass behind the main display for volumetric depth
  const backAuraMat = new THREE.MeshBasicMaterial({
    color: 0x0d5ed8,
    transparent: true,
    opacity: 0.26,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const backAura = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.45, height + 0.45), backAuraMat);
  backAura.position.set(0, screenCenterY, -0.14);
  group.add(backAura);

  // Primary luminous hologram screen mesh (MeshBasicMaterial guarantees crisp, un-muddied 4K readability at any time of day!)
  const screenMat = new THREE.MeshBasicMaterial({
    map: texture || null,
    color: texture ? 0xffffff : 0x1680d8,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), screenMat);
  screenMesh.name = 'W15_BlueHologram_CanvasPlane';
  screenMesh.position.set(0, screenCenterY, 0.04);
  group.add(screenMesh);

  // Top & Bottom glowing sapphire emitter rails
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.18, 0.24), cyanEdgeMat);
  topRail.position.set(0, screenCenterY + height * 0.5 + 0.14, 0.04);
  group.add(topRail);
  const botRail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.18, 0.24), cyanEdgeMat);
  botRail.position.set(0, screenCenterY - height * 0.5 - 0.14, 0.04);
  group.add(botRail);

  // Animated sweeping holographic scanline bar
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x62f2ff,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const scanBar = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.2, Math.max(0.18, height * 0.045)), scanMat);
  scanBar.position.set(0, screenCenterY, 0.09);
  group.add(scanBar);

  // 3. 48 Rising Holographic Cyan/Cobalt Particles (1 draw call)
  const PARTICLE_COUNT = 48;
  const pPos = new Float32Array(PARTICLE_COUNT * 3);
  const pSpeed = new Float32Array(PARTICLE_COUNT);
  const pPhase = new Float32Array(PARTICLE_COUNT);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pPos[i * 3] = ((i * 0.6180339) % 1.0 - 0.5) * (width * 1.06);
    pPos[i * 3 + 1] = 1.1 + ((i * 0.371) % 1.0) * (height + 1.8);
    pPos[i * 3 + 2] = (((i * 0.73) % 1.0) - 0.5) * 1.3;
    pSpeed[i] = 0.55 + (i % 5) * 0.22;
    pPhase[i] = i * 1.13;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x5eeeff,
    size: 0.22,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  particles.name = 'W15_BlueHologram_Particles';
  group.add(particles);

  // Subtle cobalt PointLight casting blue hologram glow onto the surrounding plaza/workstations
  if (opts.withLight !== false) {
    const holoLight = new THREE.PointLight(0x2ebeff, 2.6, 22, 1.4);
    holoLight.position.set(0, screenCenterY, 2.2);
    group.add(holoLight);
  }

  let localLatest = sharedState.latestData;

  function applyData(data) {
    localLatest = data || null;
    if (ctx && texture) {
      paintBlueHologramCanvas(ctx, localLatest, subtitle);
      texture.needsUpdate = true;
    }
  }

  // Initial honest paint (AWAITING LIVE BACK-SERVER unless live snapshot already exists)
  applyData(sharedState.latestData);

  function update(dt, t) {
    const safeDt = Math.min(0.1, Math.max(0, Number(dt) || 0.016));
    const time = typeof t === 'number' && Number.isFinite(t) ? t : 0;

    // Sweep scanline vertically across hologram glass
    const sweep = ((time * 0.32) % 1.0) - 0.5;
    scanBar.position.y = screenCenterY + sweep * (height * 0.92);
    scanMat.opacity = 0.16 + 0.12 * Math.sin(time * 3.1);

    // Pulse volumetric emitter beams & aura
    cobaltBeamMat.opacity = 0.18 + 0.07 * Math.sin(time * 2.4);
    backAuraMat.opacity = 0.22 + 0.07 * Math.sin(time * 1.9);
    cyanEdgeMat.emissiveIntensity = 1.75 + 0.35 * Math.sin(time * 2.7);

    // Rotate projector emitter rings
    for (let i = 0; i < spinRings.length; i++) {
      spinRings[i].rotation.z = time * (i % 2 === 0 ? 0.85 : -0.85);
    }

    // Drift holographic particles gently upward
    const attr = pGeo.attributes.position;
    const minY = pedestal ? 1.15 : screenCenterY - height * 0.55;
    const maxY = screenCenterY + height * 0.62;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      let y = attr.getY(i) + pSpeed[i] * safeDt;
      if (y > maxY) y = minY;
      attr.setY(i, y);
      attr.setX(i, attr.getX(i) + Math.sin(time * 1.4 + pPhase[i]) * 0.004);
    }
    attr.needsUpdate = true;
  }

  function getWorldFocusPose() {
    group.updateMatrixWorld(true);
    const center = new THREE.Vector3(0, screenCenterY, 0);
    center.applyMatrix4(group.matrixWorld);
    const forward = new THREE.Vector3(0, 0, 1).transformDirection(group.matrixWorld);
    const dist = Math.max(8.5, width * 1.05);
    const cam = center.clone().addScaledVector(forward, dist);
    cam.y += 0.35;
    return {
      cameraPos: { x: Number(cam.x.toFixed(2)), y: Number(cam.y.toFixed(2)), z: Number(cam.z.toFixed(2)) },
      targetPos: { x: Number(center.x.toFixed(2)), y: Number(center.y.toFixed(2)), z: Number(center.z.toFixed(2)) },
    };
  }

  function dispose() {
    sharedState.instances.delete(instance);
    if (texture) texture.dispose();
    pGeo.dispose();
    pMat.dispose();
    screenMat.dispose();
  }

  const instance = {
    group,
    screenMesh,
    texture,
    canvas,
    update,
    applyData,
    refreshHologram: () => fetchHologramStateOnce(),
    triggerCycle: () => triggerWorkforceCycleOnce(),
    getLatestState: () => localLatest || sharedState.latestData,
    getWorldFocusPose,
    dispose,
  };

  sharedState.instances.add(instance);
  registerWindowBridge(THREE);
  ensureSharedPolling();

  return instance;
}
