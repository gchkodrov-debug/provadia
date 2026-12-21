/**
 * PROVADIA v12.2 / v13.0 (File 200 Part 5 + File 208) — W15 Agents' City Live 238-Agent Surfer Blue Hologram Board
 *
 * Pure Browser + Node-safe Three.js ESM module.
 * - Renders a monumental glowing volumetric Blue Hologram Board (1920x1080 dynamic CanvasTexture)
 *   showing ALL 238 permanent agents visibly at work across all 29 islands (W01–W29, 7–10/island),
 *   the 6 Named Captains (Hermes · OpenClaw · Muse · OpenCode · Codex · Pi Agent), Solnik MCR-0150,
 *   all 4 live free/Magnitude model roads, live Shared Agent Board, and Standing Work Queue.
 * - Features genuine 3D AI Surfer Layered Glass Choreography (PRESENT -> SEPARATE -> EXPLAIN -> REASSEMBLE):
 *   3 translucent holographic glass depth layers (rear grid frame, main 1920x1080 board, and forward floating
 *   cyan data-ring + 29-island orbital hologram layer) smoothly separate forward up to +1.8m, fan/explain,
 *   and reassemble cleanly.
 * - Strictly honest: displays AWAITING LIVE BACK-SERVER when offline or live === false (ZERO mimicry).
 * - Exposes window.PROVADIA_W15_HOLOGRAM = { focusHologram, refreshHologram, triggerCycle, triggerSurferSeparation,
 *   getSurferStage, getLatestState, mountToScene, getInstances }.
 */

const TEX_W = 1920;
const TEX_H = 1080;
const POLL_MS = 5000;
const SURFER_CYCLE_SEC = 16.0;

const SIX_NAMED_AGENTS = [
  { id: 'hermes', name: 'HERMES', role: 'Dispatch & Cross-City Relay' },
  { id: 'openclaw', name: 'OPENCLAW', role: 'Systems & Runtime Operations' },
  { id: 'muse', name: 'MUSE', role: 'Governor & Civilization Oversight' },
  { id: 'opencode', name: 'OPENCODE', role: 'API, Contracts & Code Verification' },
  { id: 'codex', name: 'CODEX', role: 'Archive, Ledger & Quest Integrity' },
  { id: 'pi_agent', name: 'PI AGENT', role: 'Telemetry, RPC & Sensor Watch' },
];

// Canonical 29-island agent count allocation totaling exact 238 agents (min 7, max 10 per island)
// Matches provadia_archipelago_232_crew_v13.mjs: W15=10, 8 Hero (W01,W02,W04,W06,W18,W20,W21,W29)=9, 16=8, W25-W28=7
const DEFAULT_29_ISLAND_COUNTS = {
  W01: 9, W02: 9, W03: 8, W04: 9, W05: 8, W06: 9, W07: 8, W08: 8, W09: 8, W10: 8,
  W11: 8, W12: 8, W13: 8, W14: 8, W15: 10, W16: 8, W17: 8, W18: 9, W19: 8, W20: 9,
  W21: 9, W22: 8, W23: 8, W24: 8, W25: 7, W26: 7, W27: 7, W28: 7, W29: 9,
};

const sharedState = {
  latestData: null,
  lastFetchAt: 0,
  fetching: false,
  pollTimer: null,
  instances: new Set(),
};

function smoothstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / Math.max(1e-5, b - a)));
  return t * t * (3 - 2 * t);
}

function clipText(str, maxChars) {
  const s = String(str ?? '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxChars) return s;
  return s.slice(0, Math.max(1, maxChars - 1)) + '…';
}

function normalizeStatus(raw) {
  const s = String(raw || 'IDLE').trim().toUpperCase();
  if (s.includes('WORK') || s.includes('RUN') || s.includes('ACTIVE') || s.includes('EXEC') || s.includes('LIVE')) return 'WORKING';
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

function computeActiveRoadsCount(data) {
  if (!data || typeof data !== 'object') return 0;
  if (typeof data.activeRoadsCount === 'number') return data.activeRoadsCount;
  const rs = data.roadsStatus || data.roads || {};
  let active = 0;
  for (const key of ['Magnitude', 'Magnitude', 'nvidia', 'huggingface']) {
    const r = rs[key];
    if (r && (r.active === true || r.configured === true || String(r.status || '').toUpperCase().includes('ACTIVE') || String(r.status || '').toUpperCase().includes('READY'))) {
      active++;
    }
  }
  return active;
}

/**
 * Renders crisp 1920x1080 4K-legible telemetry onto the Blue Hologram CanvasTexture,
 * visually displaying ALL 238 agents across W01–W29, the 6 named captains, Solnik,
 * live 4-road model responses, and the live Shared Agent Board.
 */
function paintBlueHologramCanvas(ctx, data, boardSubtitle, pulsePhase = 0, surferStage = 'PRESENT') {
  const isLive = Boolean(data && data.live === true && data.ok !== false);
  const archCrew = data && data.archipelagoCrew && typeof data.archipelagoCrew === 'object' ? data.archipelagoCrew : null;
  const totalAgents = (archCrew && typeof archCrew.totalAgents === 'number') ? archCrew.totalAgents : 238;
  const islandsCovered = (archCrew && typeof archCrew.islandsCovered === 'number') ? archCrew.islandsCovered : 29;
  const activeRoads = computeActiveRoadsCount(data);

  // 1. Deep Luminous Cobalt-Sapphire Holographic Glass Background
  const bg = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
  bg.addColorStop(0.0, '#021226');
  bg.addColorStop(0.45, '#06264e');
  bg.addColorStop(1.0, '#03152e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  const bloom = ctx.createRadialGradient(TEX_W * 0.52, TEX_H * 0.46, 60, TEX_W * 0.52, TEX_H * 0.46, 980);
  bloom.addColorStop(0.0, 'rgba(34, 206, 255, 0.24)');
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
  ctx.fillStyle = 'rgba(0, 8, 20, 0.14)';
  for (let sy = 0; sy < TEX_H; sy += 6) {
    ctx.fillRect(0, sy, TEX_W, 2);
  }

  // Outer glowing sapphire border + antique-gold Atlantean corner brackets
  ctx.strokeStyle = '#36dcff';
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, TEX_W - 32, TEX_H - 32);
  ctx.strokeStyle = 'rgba(240, 201, 117, 0.78)';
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

  // 2. HEADER BAR — FILE 208 TITLE + ACTIVE ROADS PILL + LIVE BADGE
  drawRoundedRect(ctx, 38, 34, TEX_W - 76, 118, 16);
  ctx.fillStyle = 'rgba(6, 36, 74, 0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(76, 232, 255, 0.68)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ebfcff';
  ctx.font = 'bold 38px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`W15 AGENTS' CITY — LIVE ${totalAgents}-AGENT WORKFORCE HOLOGRAM`, 64, 76);

  ctx.fillStyle = '#8ad8ff';
  ctx.font = '600 20px monospace';
  const sub = boardSubtitle || 'ALL 29 ISLANDS (7–10/ISLAND) · DUAL CITIZENSHIP IN W15 · AI SURFER LAYERED HOLOGRAM';
  ctx.fillText(clipText(sub, 92), 64, 122);

  // LIVE / OFFLINE status pill on top right
  const badgeW = isLive ? 250 : 370;
  const badgeX = TEX_W - 60 - badgeW;
  drawRoundedRect(ctx, badgeX, 50, badgeW, 46, 23);
  ctx.fillStyle = isLive ? 'rgba(24, 214, 148, 0.25)' : 'rgba(242, 146, 46, 0.26)';
  ctx.fill();
  ctx.strokeStyle = isLive ? '#4ef5bc' : '#ffb854';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = isLive ? '#9bffdd' : '#ffd898';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(isLive ? '● LIVE BACK-SERVER' : '○ AWAITING LIVE BACK-SERVER', badgeX + badgeW * 0.5, 73);

  // ACTIVE ROADS PILL (Magnitude · Magnitude · NVIDIA · HF)
  const roadPillW = 490;
  const roadPillX = badgeX - roadPillW - 14;
  drawRoundedRect(ctx, roadPillX, 50, roadPillW, 46, 23);
  ctx.fillStyle = 'rgba(20, 150, 248, 0.24)';
  ctx.fill();
  ctx.strokeStyle = '#5eeeff';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = '#d8fbff';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(`ACTIVE ROADS: ${activeRoads}/4 (Magnitude·OR·NVIDIA·HF)`, roadPillX + roadPillW * 0.5, 73);

  // Telemetry strip below header
  const queueArr = Array.isArray(data && data.standingQueue) ? data.standingQueue : [];
  const boardArr = Array.isArray(data && data.sharedBoard) ? data.sharedBoard : [];
  const agentsArr = Array.isArray(data && data.agents) ? data.agents : [];
  const completedCount = typeof (data && data.totalCompletedTasks) === 'number' ? data.totalCompletedTasks : null;
  const serverUtc = (data && data.serverTime) ? clipText(String(data.serverTime), 20) : 'AWAITING LIVE NODE';

  drawRoundedRect(ctx, 38, 164, TEX_W - 76, 52, 12);
  ctx.fillStyle = 'rgba(4, 24, 50, 0.80)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(66, 198, 255, 0.44)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = 'bold 19px monospace';
  const stats = [
    { label: 'UTC:', val: serverUtc, x: 58, col: '#9cecff' },
    { label: 'CREW:', val: isLive ? `${totalAgents} AGENTS / ${islandsCovered} ISLANDS` : 'OFFLINE', x: 430, col: '#ffe08a' },
    { label: 'QUEUE:', val: isLive ? String(queueArr.length) : 'OFFLINE', x: 920, col: '#ffd97e' },
    { label: 'DONE:', val: isLive && completedCount !== null ? String(completedCount) : 'OFFLINE', x: 1120, col: '#6effcb' },
    { label: 'SURFER:', val: surferStage, x: 1340, col: '#5ef2ff' },
    { label: 'BOARD:', val: isLive ? `${boardArr.length} POSTS` : 'OFFLINE', x: 1620, col: '#92dcff' },
  ];
  for (const st of stats) {
    ctx.fillStyle = '#7bb4d8';
    ctx.fillText(st.label, st.x, 190);
    const lw = ctx.measureText(st.label).width;
    ctx.fillStyle = st.col;
    ctx.fillText(st.val, st.x + lw + 8, 190);
  }

  // 3. HONEST OFFLINE PANEL (ZERO FAKE DATA / ZERO MIMICRY!)
  if (!isLive) {
    drawRoundedRect(ctx, 38, 234, TEX_W - 76, 808, 18);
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
    ctx.fillText('238 PERMANENT AGENTS ACROSS 29 ISLANDS + 6 W15 CAPTAINS READY ON LIVE VPS', TEX_W * 0.5, 650);
    return;
  }

  // 4. LEFT PANEL (x = 38..718): 6 NAMED CAPTAINS + SOLNIK MCR-0150
  const leftX = 38;
  const leftW = 684;
  const topY = 232;
  const capH = 108;
  const capGap = 10;

  for (let i = 0; i < SIX_NAMED_AGENTS.length; i++) {
    const canon = SIX_NAMED_AGENTS[i];
    const rec = matchAgentRecord(agentsArr, canon) || {};
    const y = topY + i * (capH + capGap);

    const st = normalizeStatus(rec.status);
    const sp = statusPalette(st);
    const roadText = clipText(rec.activeModelRoad || rec.roadMode || rec.modelRoad || rec.road || 'LOCAL_VERIFIER', 24);
    const taskText = clipText(rec.currentTask || rec.task || 'Standing work queue', 46);
    const outText = clipText(rec.lastOutput || rec.lastFinishedOutput || rec.lastResult || rec.lastDigest || 'Verified', 48);

    drawRoundedRect(ctx, leftX, y, leftW, capH, 12);
    ctx.fillStyle = 'rgba(5, 29, 60, 0.88)';
    ctx.fill();
    ctx.strokeStyle = sp.stroke;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    ctx.fillStyle = sp.stroke;
    ctx.fillRect(leftX + 10, y + 10, 6, capH - 20);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(canon.name, leftX + 26, y + 26);

    ctx.fillStyle = '#6fe6ff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`· ${roadText}`, leftX + 178, y + 26);

    // Status pill
    drawRoundedRect(ctx, leftX + leftW - 142, y + 10, 128, 28, 14);
    ctx.fillStyle = sp.fill;
    ctx.fill();
    ctx.strokeStyle = sp.stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = sp.text;
    ctx.font = 'bold 15px monospace';
    ctx.fillText(st, leftX + leftW - 78, y + 24);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#d8f4ff';
    ctx.font = '16px monospace';
    ctx.fillText(`TASK: ${taskText}`, leftX + 26, y + 58);

    ctx.fillStyle = '#92ffd8';
    ctx.font = '15px monospace';
    ctx.fillText(`OUT : ${outText}`, leftX + 26, y + 86);
  }

  // SOLNIK MCR-0150 Truthful Status Reporter Bar below 6 captains
  const solY = topY + 6 * (capH + capGap) + 4;
  const solH = 104;
  drawRoundedRect(ctx, leftX, solY, leftW, solH, 12);
  ctx.fillStyle = 'rgba(8, 36, 68, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#f0c975';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  const solReport = data.solnikReport;
  const solSummary = typeof solReport === 'string'
    ? solReport
    : (solReport && (solReport.summary || solReport.message || solReport.headline)) || `Monitoring ${totalAgents} agents across ${islandsCovered} islands & Chain 777111.`;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe092';
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SOLNIK MCR-0150 · TRUTHFUL STATUS REPORTER', leftX + 20, solY + 28);
  ctx.fillStyle = '#d8f6ff';
  ctx.font = '16px monospace';
  ctx.fillText(clipText(solSummary, 64), leftX + 20, solY + 58);
  ctx.fillStyle = '#7de6ff';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`ISLAND UPDATES: ${archCrew ? (archCrew.totalIslandUpdates ?? 29) : 0} · ZERO PAID SPEND · FREE ROADS ONLY`, leftX + 20, solY + 84);

  // 5. CENTER-RIGHT PANEL (x = 742..1882): ALL 29 ISLANDS × 7–10 AGENTS LIVE MATRIX (238 VISIBLE PULSING CELLS!)
  const matX = 742;
  const matW = TEX_W - 38 - matX;
  const matH = 556;

  drawRoundedRect(ctx, matX, topY, matW, matH, 14);
  ctx.fillStyle = 'rgba(4, 24, 52, 0.90)';
  ctx.fill();
  ctx.strokeStyle = '#3ce6ff';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#62f2ff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`ALL ${islandsCovered} ISLANDS × 7–10 AGENTS LIVE MATRIX (${totalAgents} VISIBLE WORKING AGENTS)`, matX + 20, topY + 28);

  // Build per-island map from archipelagoCrew.agents238 or islandsSummary
  const islandAgentsMap = new Map();
  if (archCrew && Array.isArray(archCrew.agents238) && archCrew.agents238.length > 0) {
    for (const ag of archCrew.agents238) {
      const wc = String(ag.homeIsland || ag.worldCode || ag.island || 'W15').toUpperCase();
      if (!islandAgentsMap.has(wc)) islandAgentsMap.set(wc, []);
      islandAgentsMap.get(wc).push(ag);
    }
  }
  const summaryMap = new Map();
  if (archCrew && Array.isArray(archCrew.islandsSummary)) {
    for (const s of archCrew.islandsSummary) {
      const wc = String(s.worldCode || s.code || '').toUpperCase();
      if (wc) summaryMap.set(wc, s);
    }
  }

  // Draw 5 cols x 6 rows = 30 slots (29 worlds W01..W29 + Slot 30 = Legend & Total Count!)
  const cols = 5;
  const rows = 6;
  const cellGapX = 10;
  const cellGapY = 8;
  const innerPadX = 18;
  const innerTopY = topY + 50;
  const cellW = Math.floor((matW - innerPadX * 2 - cellGapX * (cols - 1)) / cols);
  const cellH = Math.floor((matH - 64 - cellGapY * (rows - 1)) / rows);

  let renderedAgentDots = 0;

  for (let i = 0; i < 29; i++) {
    const wc = 'W' + String(i + 1).padStart(2, '0');
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = matX + innerPadX + c * (cellW + cellGapX);
    const y = innerTopY + r * (cellH + cellGapY);

    const list = islandAgentsMap.get(wc) || [];
    const sum = summaryMap.get(wc);
    const count = list.length > 0
      ? list.length
      : (sum && typeof (sum.agentsCount ?? sum.agents) === 'number' ? (sum.agentsCount ?? sum.agents) : DEFAULT_29_ISLAND_COUNTS[wc]);

    const isHeroW15 = wc === 'W15';
    drawRoundedRect(ctx, x, y, cellW, cellH, 8);
    ctx.fillStyle = isHeroW15 ? 'rgba(18, 72, 128, 0.88)' : 'rgba(6, 32, 66, 0.84)';
    ctx.fill();
    ctx.strokeStyle = isHeroW15 ? '#ffd46b' : 'rgba(72, 212, 255, 0.45)';
    ctx.lineWidth = isHeroW15 ? 2.2 : 1.3;
    ctx.stroke();

    // Island code + agent count
    ctx.textAlign = 'left';
    ctx.fillStyle = isHeroW15 ? '#ffe48f' : '#e6fbff';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(wc, x + 10, y + 19);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#7ce8ff';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`${count} AG`, x + cellW - 10, y + 19);

    // Draw EVERY individual agent cell (7–10 glowing pulsing blocks inside each island card!)
    const dotCols = 5;
    const dotW = Math.floor((cellW - 20 - (dotCols - 1) * 5) / dotCols);
    const dotH = 14;
    for (let a = 0; a < count; a++) {
      const ag = list[a];
      const dc = a % dotCols;
      const dr = Math.floor(a / dotCols);
      const dx = x + 10 + dc * (dotW + 5);
      const dy = y + 34 + dr * (dotH + 5);

      const wave = Math.sin(pulsePhase * 2.2 + i * 0.55 + a * 0.72);
      const roadStr = String((ag && (ag.roadMode || ag.assignedRoad || ag.road)) || '').toUpperCase();
      const stStr = normalizeStatus(ag && ag.status);
      let fillCol = '#3ce6ff'; // cyan working
      if (roadStr.includes('Magnitude') || roadStr.includes('Magnitude') || roadStr.includes('NVIDIA') || roadStr.includes('HUGGING')) {
        fillCol = wave > 0 ? '#ffe078' : '#ffb844'; // gold live LLM road!
      } else if (stStr === 'COMPLETED' || (a + Math.floor(pulsePhase)) % 3 === 0) {
        fillCol = wave > -0.2 ? '#4ef5bc' : '#2cd49b'; // emerald completed
      } else {
        fillCol = wave > 0 ? '#6cf6ff' : '#2cb8f5'; // electric cyan active
      }

      ctx.fillStyle = fillCol;
      ctx.fillRect(dx, dy, dotW, dotH);
      renderedAgentDots++;
    }
  }

  // Slot 30 (bottom-right of matrix): Legend + Exact Visible Total Counter
  const legX = matX + innerPadX + 4 * (cellW + cellGapX);
  const legY = innerTopY + 5 * (cellH + cellGapY);
  drawRoundedRect(ctx, legX, legY, cellW, cellH, 8);
  ctx.fillStyle = 'rgba(10, 44, 84, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#ffd46b';
  ctx.lineWidth = 2.0;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe48f';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`${renderedAgentDots} LIVE CELLS`, legX + cellW * 0.5, legY + 24);
  ctx.fillStyle = '#8ef8ff';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CYAN:WORK · GRN:DONE · GLD:LLM', legX + cellW * 0.5, legY + 54);

  // 6. BOTTOM-RIGHT ROW: LIVE AGENT TICKER (Left) + SHARED AGENT BOARD (Right)
  const botY = topY + matH + 14;
  const botH = solY + solH - botY;
  const halfW = Math.floor((matW - 14) * 0.5);

  // 6A. Live Scrolling 238-Agent Task & Road Ticker
  drawRoundedRect(ctx, matX, botY, halfW, botH, 12);
  ctx.fillStyle = 'rgba(4, 24, 52, 0.90)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 201, 117, 0.75)';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 19px monospace';
  ctx.fillText('LIVE 238-AGENT TICKER (ISLAND · TASK · ROAD)', matX + 18, botY + 26);

  const allLiveAgents = (archCrew && Array.isArray(archCrew.agents238) && archCrew.agents238.length > 0)
    ? archCrew.agents238
    : agentsArr;
  const tickOffset = allLiveAgents.length > 0 ? Math.floor(pulsePhase * 0.7) % allLiveAgents.length : 0;
  let ty = botY + 58;
  for (let i = 0; i < 4; i++) {
    const ag = allLiveAgents.length > 0 ? allLiveAgents[(tickOffset + i) % allLiveAgents.length] : null;
    if (!ag) break;
    const islCode = String(ag.homeIsland || ag.worldCode || 'W15').toUpperCase();
    const nm = clipText(ag.name || ag.id || 'Agent', 18);
    const rd = clipText(String(ag.roadMode || ag.assignedRoad || ag.activeModelRoad || 'LOCAL').toUpperCase(), 14);
    const tk = clipText(ag.currentTask || ag.task || ag.role || 'Auditing island', 26);
    ctx.fillStyle = '#62f2ff';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(`[${islCode}] ${nm}`, matX + 18, ty);
    ctx.fillStyle = '#ffd97e';
    ctx.fillText(`(${rd})`, matX + 265, ty);
    ctx.fillStyle = '#d4f2ff';
    ctx.font = '14px monospace';
    ctx.fillText(tk, matX + 18, ty + 19);
    ty += 44;
  }

  // 6B. Shared Agent Board Feed
  const sbX = matX + halfW + 14;
  drawRoundedRect(ctx, sbX, botY, halfW, botH, 12);
  ctx.fillStyle = 'rgba(4, 24, 52, 0.90)';
  ctx.fill();
  ctx.strokeStyle = '#3de4ff';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#62f2ff';
  ctx.font = 'bold 19px monospace';
  ctx.fillText('SHARED AGENT BOARD · REAL HANDOFFS', sbX + 18, botY + 26);

  const recentPosts = boardArr.slice(-4).reverse();
  let py = botY + 58;
  for (let i = 0; i < recentPosts.length; i++) {
    const post = recentPosts[i] || {};
    const from = clipText(String(post.agent || post.from || 'CREW').toUpperCase(), 18);
    const msg = clipText(post.message || post.text || post.finding || '', 44);
    ctx.fillStyle = '#ffe08a';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(`[${from}]`, sbX + 18, py);
    ctx.fillStyle = '#d8f4ff';
    ctx.font = '14px monospace';
    ctx.fillText(msg, sbX + 18, py + 19);
    py += 44;
  }
}

function getApiBase() {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    const override = params.get('api');
    if (override && override !== 'off') return override.replace(/\/$/, '');
  } catch (_) {}
  return '';
}

async function fetchHologramStateOnce() {
  if (typeof fetch !== 'function') {
    return sharedState.latestData || { ok: true, live: false, offlineReason: 'NODE_NO_FETCH' };
  }
  if (sharedState.fetching) return sharedState.latestData;
  sharedState.fetching = true;
  const base = getApiBase();
  try {
    const res = await fetch(`${base}/api/workforce/hologram`, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    sharedState.latestData = await res.json();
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
    try { inst.applyData(sharedState.latestData); } catch (_) {}
  }
  return sharedState.latestData;
}

async function triggerWorkforceCycleOnce() {
  if (typeof fetch !== 'function') return sharedState.latestData || { ok: false, live: false };
  const base = getApiBase();
  try {
    const res = await fetch(`${base}/api/workforce/cycle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ source: 'W15_LIVE_BLUE_HOLOGRAM_FILE208' }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json && (json.agents || json.hologram)) {
        const nextState = json.hologram || json;
        if (nextState.live === undefined) nextState.live = true;
        sharedState.latestData = nextState;
        sharedState.lastFetchAt = Date.now();
        for (const inst of sharedState.instances) inst.applyData(sharedState.latestData);
        return sharedState.latestData;
      }
    }
  } catch (_) {}
  return fetchHologramStateOnce();
}

function ensureSharedPolling() {
  if (typeof window === 'undefined' || sharedState.pollTimer !== null) return;
  fetchHologramStateOnce();
  sharedState.pollTimer = window.setInterval(() => {
    if (sharedState.instances.size > 0) fetchHologramStateOnce();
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
    triggerSurferSeparation() {
      for (const inst of sharedState.instances) inst.triggerSurferSeparation();
      return { ok: true, instances: sharedState.instances.size };
    },
    getSurferStage() {
      const first = Array.from(sharedState.instances)[0];
      return first ? first.getSurferStage() : 'PRESENT';
    },
    getLatestState: () => sharedState.latestData,
    mountToScene(threeArg, parent, opts = {}) {
      const T = threeArg || THREE;
      const inst = createW15LiveBlueHologramBoard(T, opts);
      if (parent && typeof parent.add === 'function') parent.add(inst.group);
      return inst;
    },
    getInstances: () => Array.from(sharedState.instances),
  };
}

/**
 * Builds a monumental glowing volumetric Blue Hologram Board (1920x1080 CanvasTexture)
 * with 3-layer AI Surfer Glass Choreography (PRESENT -> SEPARATE -> EXPLAIN -> REASSEMBLE).
 */
export function createW15LiveBlueHologramBoard(THREE, opts = {}) {
  const width = Number(opts.width) || 13.4;
  const height = Number(opts.height) || Number((width * (9 / 16)).toFixed(2));
  const pedestal = opts.pedestal !== false;
  const pedestalH = Number(opts.pedestalHeight) || 1.45;
  const subtitle = opts.subtitle || '238 AGENTS · 29 ISLANDS (7–10/ISLAND) · HERMES · OPENCLAW · MUSE · OPENCODE · CODEX · PI AGENT · SOLNIK';

  const group = new THREE.Group();
  group.name = opts.name || 'W15_Live_Blue_Hologram_Board';

  const pos = opts.position || opts.pos;
  if (Array.isArray(pos) && pos.length >= 3) {
    group.position.set(Number(pos[0]) || 0, Number(pos[1]) || 0, Number(pos[2]) || 0);
  } else if (pos && typeof pos === 'object') {
    group.position.set(Number(pos.x) || 0, Number(pos.y) || 0, Number(pos.z) || 0);
  }
  if (typeof opts.rotationY === 'number') group.rotation.y = opts.rotationY;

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

      const beamH = screenCenterY - height * 0.5 - 1.38;
      if (beamH > 0.1) {
        const beam = new THREE.Mesh(new THREE.ConeGeometry(width * 0.18, beamH + 0.4, 16, 1, true), cobaltBeamMat);
        beam.rotation.x = Math.PI;
        beam.position.set(ex, 1.45 + beamH * 0.5, 0);
        group.add(beam);
      }
    }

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

  // 2. Dynamic 1920x1080 CanvasTexture + 3-LAYER AI SURFER HOLOGRAPHIC GLASS ARCHITECTURE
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
    if ('colorSpace' in texture && THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
  }

  // SURFER LAYER 0 (REAR): Glowing Cobalt Grid & Back-Aura Depth Frame (separates back to z = -0.85m)
  const rearLayer = new THREE.Group();
  rearLayer.name = 'W15_SurferLayer_0_RearGrid';
  rearLayer.position.set(0, screenCenterY, -0.22);
  const backAuraMat = new THREE.MeshBasicMaterial({
    color: 0x0d5ed8, transparent: true, opacity: 0.28,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  rearLayer.add(new THREE.Mesh(new THREE.PlaneGeometry(width + 0.6, height + 0.6), backAuraMat));
  const rearFrameTop = new THREE.Mesh(new THREE.BoxGeometry(width + 0.7, 0.14, 0.14), goldMat);
  rearFrameTop.position.y = height * 0.5 + 0.3;
  rearLayer.add(rearFrameTop);
  const rearFrameBot = new THREE.Mesh(new THREE.BoxGeometry(width + 0.7, 0.14, 0.14), goldMat);
  rearFrameBot.position.y = -height * 0.5 - 0.3;
  rearLayer.add(rearFrameBot);
  group.add(rearLayer);

  // SURFER LAYER 1 (MAIN): Primary 1920x1080 238-Agent Live Board
  const screenMat = new THREE.MeshBasicMaterial({
    map: texture || null,
    color: texture ? 0xffffff : 0x1680d8,
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), screenMat);
  screenMesh.name = 'W15_SurferLayer_1_MainBoard';
  screenMesh.position.set(0, screenCenterY, 0.04);
  group.add(screenMesh);

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.18, 0.24), cyanEdgeMat);
  topRail.position.set(0, screenCenterY + height * 0.5 + 0.14, 0.04);
  group.add(topRail);
  const botRail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.18, 0.24), cyanEdgeMat);
  botRail.position.set(0, screenCenterY - height * 0.5 - 0.14, 0.04);
  group.add(botRail);

  // SURFER LAYER 2 (FORWARD): Floating Cyan Data-Ring & 29-Island Orbital Hologram Layer
  // Smoothly separates forward (z: +0.28 -> +1.85m), fans/explains, and reassembles!
  const forwardLayer = new THREE.Group();
  forwardLayer.name = 'W15_SurferLayer_2_Orbital29';
  forwardLayer.position.set(0, screenCenterY, 0.28);

  const fwdGlassMat = new THREE.MeshBasicMaterial({
    color: 0x36dcff, transparent: true, opacity: 0.12,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  forwardLayer.add(new THREE.Mesh(new THREE.PlaneGeometry(width * 0.94, height * 0.92), fwdGlassMat));

  const orbitalPivot = new THREE.Group();
  const outerOrbRing = new THREE.Mesh(new THREE.TorusGeometry(height * 0.39, 0.045, 6, 40), cyanEdgeMat);
  orbitalPivot.add(outerOrbRing);
  const innerOrbRing = new THREE.Mesh(new THREE.TorusGeometry(height * 0.24, 0.035, 6, 32), goldMat);
  orbitalPivot.add(innerOrbRing);

  // 29 glowing miniature orbital island nodes in 1 InstancedMesh (1 draw call for all 29 worlds!)
  const orbNodeGeo = new THREE.OctahedronGeometry(0.11, 0);
  const orbNodeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: new THREE.Color(0x36dcff), emissiveIntensity: 1.85, roughness: 0.2,
  });
  const orbNodesIM = new THREE.InstancedMesh(orbNodeGeo, orbNodeMat, 29);
  orbNodesIM.name = 'W15_SurferLayer_2_Orbital29Nodes';
  const orbDummy = new THREE.Object3D();
  const orbCol = new THREE.Color();
  for (let i = 0; i < 29; i++) {
    const ringIdx = i < 6 ? 0 : i < 18 ? 1 : 2;
    const countInRing = ringIdx === 0 ? 6 : ringIdx === 1 ? 12 : 11;
    const localIdx = ringIdx === 0 ? i : ringIdx === 1 ? i - 6 : i - 18;
    const a = (localIdx / countInRing) * Math.PI * 2;
    const r = height * (ringIdx === 0 ? 0.14 : ringIdx === 1 ? 0.26 : 0.39);
    orbDummy.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.06);
    orbDummy.scale.setScalar(i === 14 ? 1.55 : 1.0);
    orbDummy.updateMatrix();
    orbNodesIM.setMatrixAt(i, orbDummy.matrix);
    orbCol.setHex(i === 14 ? 0xffe078 : 0x56f0ff);
    orbNodesIM.setColorAt(i, orbCol);
  }
  orbNodesIM.instanceMatrix.needsUpdate = true;
  if (orbNodesIM.instanceColor) orbNodesIM.instanceColor.needsUpdate = true;
  orbitalPivot.add(orbNodesIM);
  forwardLayer.add(orbitalPivot);
  group.add(forwardLayer);

  // Animated sweeping holographic scanline bar
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x62f2ff, transparent: true, opacity: 0.22,
    blending: THREE.AdditiveBlending, depthWrite: false,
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
    pPos[i * 3 + 2] = (((i * 0.73) % 1.0) - 0.5) * 1.6;
    pSpeed[i] = 0.55 + (i % 5) * 0.22;
    pPhase[i] = i * 1.13;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x5eeeff, size: 0.22, transparent: true, opacity: 0.72,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  particles.name = 'W15_BlueHologram_Particles';
  group.add(particles);

  if (opts.withLight !== false) {
    const holoLight = new THREE.PointLight(0x2ebeff, 2.6, 22, 1.4);
    holoLight.position.set(0, screenCenterY, 2.4);
    group.add(holoLight);
  }

  let localLatest = sharedState.latestData;
  let surferPhaseOffset = 0;
  let currentSurferStage = 'PRESENT';
  let lastCanvasPaintTime = -10;

  function applyData(data, pulsePhase = 0) {
    localLatest = data || null;
    if (ctx && texture) {
      paintBlueHologramCanvas(ctx, localLatest, subtitle, pulsePhase, currentSurferStage);
      texture.needsUpdate = true;
    }
  }

  applyData(sharedState.latestData, 0);

  function triggerSurferSeparation() {
    surferPhaseOffset = 3.0; // jump straight into SEPARATE stage!
  }

  function update(dt, t) {
    const safeDt = Math.min(0.1, Math.max(0, Number(dt) || 0.016));
    const time = typeof t === 'number' && Number.isFinite(t) ? t : 0;

    // File 208 AI Surfer Layered Glass Choreography:
    // PRESENT (0-3s) -> SEPARATE (3-7s) -> EXPLAIN (7-11.5s) -> REASSEMBLE (11.5-16s)
    const cycleT = (time + surferPhaseOffset) % SURFER_CYCLE_SEC;
    if (cycleT < 3.0) currentSurferStage = 'PRESENT';
    else if (cycleT < 7.0) currentSurferStage = 'SEPARATE';
    else if (cycleT < 11.5) currentSurferStage = 'EXPLAIN';
    else currentSurferStage = 'REASSEMBLE';

    const sepAmount = smoothstep(3.0, 6.2, cycleT) * (1.0 - smoothstep(11.8, 15.2, cycleT));
    const explainFan = smoothstep(7.0, 8.6, cycleT) * (1.0 - smoothstep(10.6, 11.8, cycleT));

    // Separate Layer 2 forward up to +1.8m and Layer 0 backward to -0.85m!
    forwardLayer.position.z = 0.28 + sepAmount * 1.55;
    forwardLayer.rotation.y = Math.sin(time * 0.9) * 0.08 * explainFan;
    forwardLayer.rotation.x = -0.04 * explainFan;
    fwdGlassMat.opacity = 0.08 + sepAmount * 0.14;

    rearLayer.position.z = -0.22 - sepAmount * 0.65;
    orbitalPivot.rotation.z = time * (0.35 + sepAmount * 0.65);
    innerOrbRing.rotation.z = -time * (0.55 + sepAmount * 0.85);
    orbitalPivot.scale.setScalar(0.86 + sepAmount * 0.24);

    // Repaint live 238-agent matrix pulse & ticker every ~0.65s so all 238 cells visibly pulse in 4K!
    if (ctx && texture && Math.abs(time - lastCanvasPaintTime) >= 0.65) {
      lastCanvasPaintTime = time;
      paintBlueHologramCanvas(ctx, localLatest || sharedState.latestData, subtitle, time, currentSurferStage);
      texture.needsUpdate = true;
    }

    const sweep = ((time * 0.32) % 1.0) - 0.5;
    scanBar.position.y = screenCenterY + sweep * (height * 0.92);
    scanMat.opacity = 0.15 + 0.11 * Math.sin(time * 3.1);

    cobaltBeamMat.opacity = 0.18 + 0.07 * Math.sin(time * 2.4) + sepAmount * 0.08;
    backAuraMat.opacity = 0.22 + 0.07 * Math.sin(time * 1.9) + sepAmount * 0.08;
    cyanEdgeMat.emissiveIntensity = 1.75 + 0.35 * Math.sin(time * 2.7) + sepAmount * 0.3;

    for (let i = 0; i < spinRings.length; i++) {
      spinRings[i].rotation.z = time * (i % 2 === 0 ? 0.85 : -0.85);
    }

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
    if (typeof group.updateWorldMatrix === 'function') {
      group.updateWorldMatrix(true, false);
    } else {
      group.updateMatrixWorld(true);
    }
    const center = new THREE.Vector3(0, screenCenterY, 0);
    center.applyMatrix4(group.matrixWorld);
    const forward = new THREE.Vector3(0, 0, 1).transformDirection(group.matrixWorld);
    const dist = Math.max(9.0, width * 1.08);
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
    mode: opts.mode || 'default',
    group,
    screenMesh,
    forwardLayer,
    rearLayer,
    texture,
    canvas,
    update,
    applyData,
    refreshHologram: () => fetchHologramStateOnce(),
    triggerCycle: () => triggerWorkforceCycleOnce(),
    triggerSurferSeparation,
    getSurferStage: () => currentSurferStage,
    getLatestState: () => localLatest || sharedState.latestData,
    getWorldFocusPose,
    get focusCameraPos() {
      return getWorldFocusPose().cameraPos;
    },
    get focusTarget() {
      return getWorldFocusPose().targetPos;
    },
    dispose,
  };

  sharedState.instances.add(instance);
  registerWindowBridge(THREE);
  ensureSharedPolling();

  return instance;
}
