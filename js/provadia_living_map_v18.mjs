/**
 * PROVADIA v18.1 (FILE 237 ADDENDUM — PART C2 LAYER 2: THE LIVING MAP)
 * =====================================================================
 * Read-only SVG truth instrument fed ONLY from real Part C logged traffic
 * (`/api/mesh/map/*` + `/api/mesh/recipes*`).
 *
 * House Fences:
 *  - ZERO n8n, ZERO drag-and-drop wire editor.
 *  - ZERO fake or hand-made animations: dark & still (.is-map-idle) when idle.
 *  - Every noodle <path data-event-id="..."> represents a real logged Part C event.
 *  - FAILED_SNAP -> RED snapped noodle | REROUTE_AMBER -> AMBER reroute noodle |
 *    DEAD_LETTER -> Dead-Letter Hold | Pinned Recipes -> dotted rail -> solid rail when running.
 *
 * Global API:
 *  window.PROVADIA_LIVING_MAP_V18 = {
 *    refresh, fireKnownCall, runRecipe, runForcedFallback,
 *    selectReceipt, setReplayTrace, setReplayStep, getState
 *  }
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEW_W = 1000;
const VIEW_H = 760;
const CX = 500;
const CY = 380;

const RING_RADII = {
  Platforms: 105,
  Runners: 195,
  Specialists: 280,
  Worlds: 348,
};

const ROAD_COLORS = {
  Magnitude: '#54ecff',
  Magnitude: '#5ceab8',
  huggingface: '#b494ff',
  nvidia: '#7dff6b',
  runner: '#f0c975',
  panel: '#59d2ff',
  room_layer: '#f4c430',
  crew_room: '#f4c430',
  rpg_text: '#38bdf8',
  rpg_voice: '#34d399',
  rpg_comms: '#34d399',
  system: '#8eb8d8',
};

const RECIPE_RAIL_PATHS = {
  'recipe-film-bank-to-social-7': [
    'AGENT_FILM',
    'runner-hermes',
    'MCR-0150',
    'WORLD_W13_SOCIAL',
  ],
  'recipe-chain-777111-entitlement-home': [
    'WORLD_W21_BLOCKCHAIN',
    'AGENT_PLATFORM_GITHUB',
    'runner-openclaw',
    'WORLD_W18_ESTATES',
  ],
};

function resolveApiBase() {
  if (typeof window === 'undefined') return 'https://api.provadiacoin.com';
  try {
    const q = new URLSearchParams(window.location.search).get('api');
    if (q && q.trim()) return q.trim().replace(/\/+$/, '');
  } catch (_) {}
  if (window.PROVADIA_SITE_CONFIG && window.PROVADIA_SITE_CONFIG.apiBase) {
    return String(window.PROVADIA_SITE_CONFIG.apiBase).replace(/\/+$/, '');
  }
  const host = String(window.location.hostname || '').toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1') {
    return window.location.origin.replace(/\/+$/, '');
  }
  return 'https://api.provadiacoin.com';
}

function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) node.setAttribute(k, String(v));
  }
  if (text !== null) node.textContent = String(text);
  return node;
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtUsd(n) {
  const v = Number(n || 0);
  return `$${v.toFixed(4)}`;
}

async function apiFetch(base, path, options = {}) {
  const url = `${base}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  let body = null;
  try {
    body = await res.json();
  } catch (_) {
    body = { ok: false, status: res.status };
  }
  return { ok: res.ok, status: res.status, body };
}

export function initLivingMapV18(dom = {}) {
  const apiBase = resolveApiBase();
  const state = {
    apiBase,
    topology: null,
    events: [],
    costs: { freeRoadCostUsd: 0, MagnitudeCreditDeltaTotalUsd: 0, byRoad: {} },
    guards: { loopAlerts: [], deepseekCautionTraces: [] },
    recipes: [],
    deadLetters: [],
    traces: [],
    activeRecipeId: null,
    selectedEventId: null,
    selectedReceipt: null,
    replayTraceId: null,
    replayEvents: [],
    replayStep: 0,
    nodeCoords: new Map(),
    lastRefreshedUtc: null,
    pollTimer: null,
  };

  const stageEl = dom.stageEl || document.getElementById('living-map-stage');
  const svgEl = dom.svgEl || document.getElementById('living-map-svg');
  const statusPillEl = dom.statusPillEl || document.getElementById('living-map-status-pill');
  const statsGridEl = dom.statsGridEl || document.getElementById('living-map-stats');
  const guardsEl = dom.guardsEl || document.getElementById('living-map-guards');
  const receiptEl = dom.receiptEl || document.getElementById('living-map-receipt');
  const recipesEl = dom.recipesEl || document.getElementById('living-map-recipes');
  const deadLetterEl = dom.deadLetterEl || document.getElementById('living-map-dead-letter');
  const eventLogEl = dom.eventLogEl || document.getElementById('living-map-event-log');
  const replaySelectEl = dom.replaySelectEl || document.getElementById('living-map-replay-select');
  const replaySliderEl = dom.replaySliderEl || document.getElementById('living-map-replay-slider');
  const replayReadoutEl = dom.replayReadoutEl || document.getElementById('living-map-replay-readout');

  function computeNodePositions(nodes) {
    const byRing = { Platforms: [], Runners: [], Specialists: [], Worlds: [] };
    (nodes || []).forEach((n) => {
      const ring = byRing[n.ring] ? n.ring : 'Specialists';
      byRing[ring].push(n);
    });

    const coords = new Map();
    for (const [ringName, list] of Object.entries(byRing)) {
      const r = RING_RADII[ringName] || 260;
      const count = Math.max(1, list.length);
      const offset = ringName === 'Runners' ? 0.35 : ringName === 'Specialists' ? 0.18 : ringName === 'Worlds' ? 0.5 : 0;
      list.forEach((n, idx) => {
        const ang = (idx / count) * Math.PI * 2 - Math.PI / 2 + offset;
        coords.set(n.id, {
          ...n,
          ring: ringName,
          x: CX + Math.cos(ang) * r,
          y: CY + Math.sin(ang) * r,
          angle: ang,
        });
      });
    }
    state.nodeCoords = coords;
    return coords;
  }

  function resolvePoint(agentId, ringHint) {
    if (state.nodeCoords.has(agentId)) return state.nodeCoords.get(agentId);
    // Deterministic hash placement on the proper concentric ring for any dynamically observed agent
    let h = 2166136261;
    const str = String(agentId || 'unknown');
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const ring = RING_RADII[ringHint] ? ringHint : 'Specialists';
    const r = RING_RADII[ring];
    const ang = ((h >>> 0) % 360) * (Math.PI / 180);
    const pt = { id: str, label: str, ring, x: CX + Math.cos(ang) * r, y: CY + Math.sin(ang) * r };
    state.nodeCoords.set(str, pt);
    return pt;
  }

  function buildBezierPath(p1, p2, bend = 0.22) {
    const mx = (p1.x + p2.x) * 0.5;
    const my = (p1.y + p2.y) * 0.5;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const cx1 = p1.x + dx * 0.25 + (CX - mx) * bend - dy * 0.08;
    const cy1 = p1.y + dy * 0.25 + (CY - my) * bend + dx * 0.08;
    const cx2 = p1.x + dx * 0.75 + (CX - mx) * bend - dy * 0.08;
    const cy2 = p1.y + dy * 0.75 + (CY - my) * bend + dx * 0.08;
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  function getDisplayedEvents() {
    if (state.replayTraceId && state.replayEvents.length > 0) {
      const end = Math.max(1, Math.min(state.replayStep + 1, state.replayEvents.length));
      return state.replayEvents.slice(0, end);
    }
    return state.events.slice(-40);
  }

  function renderSvg() {
    if (!svgEl) return;
    svgEl.innerHTML = '';
    svgEl.setAttribute('viewBox', `0 0 ${VIEW_W} ${VIEW_H}`);

    const displayedEvents = getDisplayedEvents();
    const isIdle = displayedEvents.length === 0;
    if (stageEl) {
      stageEl.classList.toggle('is-map-idle', isIdle);
    }

    // 1. Concentric 4-Ring Astrolabe Grid (Platforms · Runners · Specialists · Worlds)
    const ringsG = el('g', { class: 'prv-map-rings-layer' });
    const ringOrder = ['Worlds', 'Specialists', 'Runners', 'Platforms'];
    ringOrder.forEach((name) => {
      const r = RING_RADII[name];
      ringsG.appendChild(el('circle', { cx: CX, cy: CY, r, class: 'prv-map-ring' }));
      ringsG.appendChild(
        el('text', { x: CX + 6, y: CY - r + 14, class: 'prv-map-ring-label' }, name.toUpperCase())
      );
    });
    // Center Sovereign Core emblem dot
    ringsG.appendChild(
      el('circle', {
        cx: CX,
        cy: CY,
        r: 22,
        fill: isIdle ? '#091524' : 'rgba(12, 48, 68, 0.85)',
        stroke: isIdle ? 'rgba(226,188,107,0.35)' : '#54ecff',
        'stroke-width': 1.6,
      })
    );
    ringsG.appendChild(
      el(
        'text',
        {
          x: CX,
          y: CY + 4,
          'text-anchor': 'middle',
          fill: isIdle ? '#7a94ad' : '#f8dea0',
          'font-family': 'Consolas, monospace',
          'font-size': '9.5',
          'font-weight': '700',
        },
        isIdle ? 'IDLE' : 'LIVE'
      )
    );
    svgEl.appendChild(ringsG);

    // 2. Pinned Route Recipe Guide Rails (dotted at rest -> solid gold when active)
    const railsG = el('g', { class: 'prv-map-rails-layer' });
    const runningRecipeIds = new Set(
      displayedEvents.filter((e) => e.recipeId).map((e) => e.recipeId)
    );
    if (state.activeRecipeId) runningRecipeIds.add(state.activeRecipeId);

    for (const [recipeId, hopIds] of Object.entries(RECIPE_RAIL_PATHS)) {
      const isSolid = runningRecipeIds.has(recipeId);
      for (let i = 0; i < hopIds.length - 1; i++) {
        const p1 = resolvePoint(hopIds[i]);
        const p2 = resolvePoint(hopIds[i + 1]);
        const d = buildBezierPath(p1, p2, 0.14);
        railsG.appendChild(
          el('path', {
            d,
            class: `prv-recipe-rail ${isSolid ? 'prv-recipe-rail--solid' : 'prv-recipe-rail--dotted'}`,
            'data-recipe-rail': recipeId,
          })
        );
      }
    }
    svgEl.appendChild(railsG);

    // 3. Real Event Noodles (ONLY real logged Part C exchanges!)
    const noodlesG = el('g', { class: 'prv-map-noodles-layer' });
    const activeAgents = new Set();

    displayedEvents.forEach((evt, idx) => {
      const p1 = resolvePoint(evt.caller, evt.callerRing);
      const p2 = resolvePoint(evt.target, evt.targetRing);
      activeAgents.add(evt.caller);
      activeAgents.add(evt.target);

      const bend = 0.16 + ((idx % 5) - 2) * 0.04;
      const d = buildBezierPath(p1, p2, bend);
      const status = String(evt.status || 'OK').toUpperCase();
      const road = String(evt.road || 'system').toLowerCase();

      let cls = 'prv-noodle prv-noodle--ok';
      const rawSig = `${evt.caller || ''} ${evt.target || ''} ${evt.need || ''} ${road}`.toLowerCase();
      const isRoomLayer = rawSig.includes('#provadia-') || rawSig.includes('crew_room') || rawSig.includes('room_layer') || rawSig.includes('switch');
      const isRpgComms = rawSig.includes('rpg_text') || rawSig.includes('rpg_voice') || rawSig.includes('rpg_comms') || rawSig.includes('rpg-comms');
      const channelKind = isRoomLayer ? 'room_layer' : (isRpgComms ? 'rpg_comms' : 'mesh');

      let strokeColor = ROAD_COLORS[road] || (isRoomLayer ? '#f4c430' : (isRpgComms ? '#34d399' : '#54ecff'));
      if (status === 'FAILED_SNAP') {
        cls = 'prv-noodle prv-noodle--red-snap';
        strokeColor = '#ff4757';
      } else if (status === 'REROUTE_AMBER') {
        cls = 'prv-noodle prv-noodle--amber-reroute';
        strokeColor = '#ffbe5c';
      } else if (status === 'DEAD_LETTER') {
        cls = 'prv-noodle prv-noodle--dead-letter';
        strokeColor = '#ff6b7a';
      } else if (isRoomLayer) {
        cls = 'prv-noodle prv-noodle--ok prv-noodle--room-layer';
        strokeColor = '#f4c430';
      } else if (isRpgComms) {
        cls = 'prv-noodle prv-noodle--ok prv-noodle--rpg-comms';
        strokeColor = '#34d399';
      }

      const ageFade = Math.max(0.32, (idx + 1) / Math.max(1, displayedEvents.length));
      const isSelected = state.selectedEventId && state.selectedEventId === evt.eventId;
      const latMs = Math.max(40, Math.min(3500, Number(evt.latencyMs || 280)));
      const animSec = (0.55 + (latMs / 1000) * 0.9).toFixed(2);

      const pathEl = el('path', {
        d,
        class: cls,
        stroke: strokeColor,
        opacity: isSelected ? '1' : ageFade.toFixed(2),
        'stroke-width': isSelected ? '4.4' : undefined,
        style: `animation-duration:${animSec}s;`,
        'data-event-id': evt.eventId,
        'data-status': status,
        'data-road': road,
        'data-channel-kind': channelKind,
        'data-trace-id': evt.traceId || '',
      });

      const titleNode = el(
        'title',
        {},
        `${evt.caller} -> ${evt.target} | ${status} | road=${road} | ${evt.latencyMs || 0}ms | ${fmtUsd(evt.costUsd)} (Click for receipt)`
      );
      pathEl.appendChild(titleNode);
      pathEl.addEventListener('click', () => {
        selectReceipt(evt.eventId, evt);
      });
      noodlesG.appendChild(pathEl);

      // Visual snap spark marker at midpoint for RED FAILED_SNAP
      if (status === 'FAILED_SNAP') {
        const mx = (p1.x + p2.x) * 0.5;
        const my = (p1.y + p2.y) * 0.5;
        noodlesG.appendChild(
          el('circle', {
            cx: mx.toFixed(1),
            cy: my.toFixed(1),
            r: 5.5,
            fill: '#ff4757',
            stroke: '#ffd6da',
            'stroke-width': 1.4,
            'data-snap-marker': evt.eventId,
          })
        );
      }
    });
    svgEl.appendChild(noodlesG);

    // 4. Agent Nodes & Backpressure Queue Rings
    const nodesG = el('g', { class: 'prv-map-nodes-layer' });
    const backpressure = (state.topology && state.topology.backpressure) || {};

    for (const node of state.nodeCoords.values()) {
      const isActive = activeAgents.has(node.id);
      const qDepth = Number(backpressure[node.id] || 0);
      const g = el('g', {
        class: `prv-map-node ${isActive ? 'is-active' : 'is-idle'}`,
        'data-agent-id': node.id,
        'data-ring': node.ring,
      });

      // Backpressure outer ring when queue > 0
      if (qDepth > 0) {
        g.appendChild(
          el('circle', {
            cx: node.x.toFixed(1),
            cy: node.y.toFixed(1),
            r: (11 + Math.min(8, qDepth * 2)).toFixed(1),
            class: 'prv-map-node-queue',
            'fill-opacity': '0.28',
          })
        );
      }

      const fillCol =
        node.ring === 'Platforms'
          ? '#54ecff'
          : node.ring === 'Runners'
          ? '#f0c975'
          : node.ring === 'Worlds'
          ? '#5ceab8'
          : '#b6d8f5';

      g.appendChild(
        el('circle', {
          cx: node.x.toFixed(1),
          cy: node.y.toFixed(1),
          r: isActive ? 7.2 : 5.2,
          fill: fillCol,
          stroke: '#04080f',
          'stroke-width': 1.6,
        })
      );

      const shortLabel = String(node.label || node.id)
        .replace(/^AGENT_PLATFORM_/, '')
        .replace(/^AGENT_PANEL_/, '')
        .replace(/^runner-/, '')
        .replace(/^WORLD_/, '')
        .slice(0, 16);

      g.appendChild(
        el(
          'text',
          {
            x: (node.x + 10).toFixed(1),
            y: (node.y + 3.5).toFixed(1),
            fill: isActive ? '#edf6ff' : '#7b97b0',
            'font-family': 'Consolas, monospace',
            'font-size': '9.5',
          },
          qDepth > 0 ? `${shortLabel} [Q:${qDepth}]` : shortLabel
        )
      );

      g.addEventListener('click', () => {
        const match = [...displayedEvents].reverse().find((e) => e.caller === node.id || e.target === node.id);
        if (match) selectReceipt(match.eventId, match);
      });
      nodesG.appendChild(g);
    }
    svgEl.appendChild(nodesG);
  }

  function renderTelemetry() {
    const displayed = getDisplayedEvents();
    const isIdle = displayed.length === 0;
    const freeUsd = Number(state.costs?.freeRoadCostUsd || 0);
    const MagnitudeDelta = Number(state.costs?.MagnitudeCreditDeltaTotalUsd || 0);
    const loopCount = (state.guards?.loopAlerts || []).length;
    const dsCount = (state.guards?.deepseekCautionTraces || []).length;
    const snapCount = displayed.filter((e) => e.status === 'FAILED_SNAP').length;
    const rerouteCount = displayed.filter((e) => e.status === 'REROUTE_AMBER').length;

    if (statusPillEl) {
      statusPillEl.className = `prv-pill ${isIdle ? 'is-gold' : 'is-live'}`;
      statusPillEl.textContent = isIdle
        ? 'IDLE · DARK & STILL (REAL TRAFFIC ONLY)'
        : `LIVE · ${displayed.length} REAL NOODLES · ${snapCount} SNAP · ${rerouteCount} REROUTE`;
    }

    if (statsGridEl) {
      statsGridEl.innerHTML = `
        <div class="prv-stat-card">
          <div class="prv-stat-label">Free Roads Spend</div>
          <div class="prv-stat-value">${fmtUsd(freeUsd)}</div>
        </div>
        <div class="prv-stat-card">
          <div class="prv-stat-label">Prepaid Magnitude Touched</div>
          <div class="prv-stat-value prv-stat-value--gold">${fmtUsd(MagnitudeDelta)}</div>
        </div>
        <div class="prv-stat-card">
          <div class="prv-stat-label">Real Logged Events</div>
          <div class="prv-stat-value">${state.events.length}</div>
        </div>
        <div class="prv-stat-card">
          <div class="prv-stat-label">Dead-Letter Hold</div>
          <div class="prv-stat-value" style="color:${state.deadLetters.length ? '#ff6b7a' : '#5ceab8'}">${state.deadLetters.length}</div>
        </div>
      `;
    }

    if (guardsEl) {
      const parts = [];
      if (loopCount > 0) {
        parts.push(
          `<div class="prv-map-caution-banner" data-guard="loop-warning">⚠ LOOP WARNING: ${loopCount} trace(s) exceeded 3 back-and-forth exchanges between two agents.</div>`
        );
      }
      if (dsCount > 0) {
        parts.push(
          `<div class="prv-map-caution-banner" data-guard="deepseek-caution">⚠ DEEPSEEK ROUTING CAUTION: ${dsCount} trace(s) spanned more than 6 distinct agents.</div>`
        );
      }
      if (!parts.length) {
        parts.push(
          `<div class="prv-pill is-live" data-guard="all-clear">✓ GUARDS CLEAR · 0 LOOPS (&gt;3) · 0 DEEPSEEK CAUTIONS (&gt;6 AGENTS)</div>`
        );
      }
      guardsEl.innerHTML = parts.join('');
    }
  }

  function renderReceipt() {
    if (!receiptEl) return;
    const ev = state.selectedReceipt;
    if (!ev) {
      receiptEl.innerHTML = `
        <div class="prv-panel-title"><span>Receipt Inspector</span><span class="prv-pill is-cyan">CLICK ANY NOODLE</span></div>
        <p style="margin:0;color:var(--prv-text-secondary);font-size:13px;">
          Click any glowing noodle on the Living Map (or any row in the Real Event Log) to inspect its exact logged Part C receipt:
          <code>eventId</code>, <code>caller</code>, <code>target</code>, <code>road</code>, <code>status</code>, <code>reroutedFrom</code>, <code>latencyMs</code>, <code>costUsd</code>, <code>need</code>, <code>answer</code>, and <code>evidence</code>.
        </p>
      `;
      return;
    }

    const statusBadgeClass =
      ev.status === 'FAILED_SNAP'
        ? 'prv-badge-house-gate'
        : ev.status === 'REROUTE_AMBER'
        ? 'prv-pill is-warn'
        : ev.status === 'DEAD_LETTER'
        ? 'prv-badge-house-gate'
        : 'prv-pill is-live';

    receiptEl.innerHTML = `
      <div class="prv-panel-title">
        <span>Receipt Inspector</span>
        <span class="${statusBadgeClass}" data-receipt-status="${escapeHtml(ev.status)}">${escapeHtml(ev.status)}</span>
      </div>
      <div class="prv-terminal" data-receipt-json style="max-height:300px;">${escapeHtml(
        JSON.stringify(
          {
            eventId: ev.eventId,
            traceId: ev.traceId,
            recipeId: ev.recipeId || null,
            caller: ev.caller,
            target: ev.target,
            road: ev.road,
            status: ev.status,
            reroutedFrom: ev.reroutedFrom || null,
            latencyMs: ev.latencyMs,
            costUsd: ev.costUsd,
            MagnitudeCreditDeltaUsd: ev.MagnitudeCreditDeltaUsd || 0,
            need: ev.need,
            answer: ev.answer,
            evidence: ev.evidence,
            loggedAtUtc: ev.loggedAtUtc,
          },
          null,
          2
        )
      )}</div>
    `;
  }

  function renderRecipesAndDeadLetters() {
    if (recipesEl) {
      const rows = (state.recipes || [])
        .map(
          (r) => `
          <div class="prv-stat-card" style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="color:var(--prv-gold-bright);font-family:var(--prv-font-mono);font-size:12.5px;">${escapeHtml(r.id || r.recipeId)}</strong>
              <span class="prv-pill is-gold">${escapeHtml((r.steps || []).length)} STEPS · MAX 10 CAP</span>
            </div>
            <div style="font-size:12px;color:var(--prv-text-secondary);margin-top:4px;">${escapeHtml(r.title || r.description || '')}</div>
          </div>`
        )
        .join('');
      recipesEl.innerHTML = rows || `<div class="prv-stat-card">Loading pinned route recipes from ${escapeHtml(apiBase)}/api/mesh/recipes...</div>`;
    }

    if (deadLetterEl) {
      if (!state.deadLetters.length) {
        deadLetterEl.innerHTML = `<div class="prv-pill is-live">✓ DEAD-LETTER HOLD EMPTY (0 FAILED/UNAPPROVED ITEMS)</div>`;
      } else {
        deadLetterEl.innerHTML = `
          <div class="prv-table-wrap">
            <table class="prv-table">
              <thead><tr><th>ID</th><th>Recipe</th><th>Reason</th><th>Held At</th></tr></thead>
              <tbody>
                ${state.deadLetters
                  .slice(-12)
                  .reverse()
                  .map(
                    (d) => `
                  <tr>
                    <td class="prv-mono">${escapeHtml(d.deadLetterId || d.id || d.eventId || '-')}</td>
                    <td class="prv-mono">${escapeHtml(d.recipeId || '-')}</td>
                    <td style="color:#ff99a4;">${escapeHtml(d.reason || d.status || 'DEAD_LETTER')}</td>
                    <td class="prv-mono">${escapeHtml(d.heldAtUtc || d.loggedAtUtc || '-')}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `;
      }
    }

    if (eventLogEl) {
      const list = state.events.slice(-14).reverse();
      if (!list.length) {
        eventLogEl.innerHTML = `<div style="color:var(--prv-text-muted);font-size:12.5px;">No real Part C events logged yet. Map remains dark &amp; still until real traffic fires.</div>`;
      } else {
        eventLogEl.innerHTML = `
          <div class="prv-table-wrap">
            <table class="prv-table">
              <thead><tr><th>Event</th><th>Route</th><th>Road</th><th>Status</th><th>Latency</th></tr></thead>
              <tbody>
                ${list
                  .map(
                    (e) => `
                  <tr data-log-event-id="${escapeHtml(e.eventId)}" style="cursor:pointer;">
                    <td class="prv-mono">${escapeHtml(String(e.eventId).slice(0, 14))}</td>
                    <td class="prv-mono">${escapeHtml(e.caller)} → ${escapeHtml(e.target)}</td>
                    <td class="prv-mono">${escapeHtml(e.road)}</td>
                    <td class="prv-mono" style="color:${
                      e.status === 'FAILED_SNAP'
                        ? '#ff4757'
                        : e.status === 'REROUTE_AMBER'
                        ? '#ffbe5c'
                        : e.status === 'DEAD_LETTER'
                        ? '#ff6b7a'
                        : '#5ceab8'
                    };">${escapeHtml(e.status)}</td>
                    <td class="prv-mono">${escapeHtml(e.latencyMs || 0)}ms</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `;
        eventLogEl.querySelectorAll('[data-log-event-id]').forEach((tr) => {
          tr.addEventListener('click', () => {
            const eid = tr.getAttribute('data-log-event-id');
            const found = state.events.find((x) => x.eventId === eid);
            selectReceipt(eid, found);
          });
        });
      }
    }
  }

  function renderReplayControls() {
    if (!replaySelectEl) return;
    const prev = state.replayTraceId || '';
    const opts = [
      `<option value="">Live Stream (Latest Real Traffic)</option>`,
      ...(state.traces || []).slice(0, 25).map((t) => {
        const tid = t.traceId || t;
        const cnt = t.eventCount != null ? ` (${t.eventCount} events)` : '';
        return `<option value="${escapeHtml(tid)}"${tid === prev ? ' selected' : ''}>${escapeHtml(tid)}${cnt}</option>`;
      }),
    ];
    replaySelectEl.innerHTML = opts.join('');

    if (replaySliderEl) {
      const maxIdx = Math.max(0, state.replayEvents.length - 1);
      replaySliderEl.max = String(maxIdx);
      replaySliderEl.value = String(Math.min(state.replayStep, maxIdx));
      replaySliderEl.disabled = !state.replayTraceId || state.replayEvents.length === 0;
    }
    if (replayReadoutEl) {
      replayReadoutEl.textContent =
        state.replayTraceId && state.replayEvents.length
          ? `REPLAY ${state.replayTraceId} · STEP ${state.replayStep + 1} / ${state.replayEvents.length}`
          : 'LIVE REAL-TIME MODE';
    }
  }

  async function refresh() {
    const [topoRes, evtRes, recRes, dlRes, trRes] = await Promise.all([
      apiFetch(apiBase, '/api/mesh/map/topology'),
      apiFetch(apiBase, '/api/mesh/map/events?limit=80'),
      apiFetch(apiBase, '/api/mesh/recipes'),
      apiFetch(apiBase, '/api/mesh/recipes/dead-letter'),
      apiFetch(apiBase, '/api/mesh/map/traces?limit=25'),
    ]);

    if (topoRes.ok && topoRes.body) {
      state.topology = topoRes.body;
      computeNodePositions(topoRes.body.nodes || []);
    }
    if (evtRes.ok && evtRes.body) {
      state.events = Array.isArray(evtRes.body.events) ? evtRes.body.events : [];
      state.costs = evtRes.body.costs || state.costs;
      state.guards = evtRes.body.guards || state.guards;
    }
    if (recRes.ok && recRes.body) {
      state.recipes = Array.isArray(recRes.body.recipes) ? recRes.body.recipes : [];
    }
    if (dlRes.ok && dlRes.body) {
      state.deadLetters = Array.isArray(dlRes.body.deadLetters)
        ? dlRes.body.deadLetters
        : Array.isArray(dlRes.body.items)
        ? dlRes.body.items
        : [];
    }
    if (trRes.ok && trRes.body) {
      state.traces = Array.isArray(trRes.body.traces) ? trRes.body.traces : [];
    }

    state.lastRefreshedUtc = new Date().toISOString();
    renderSvg();
    renderTelemetry();
    renderRecipesAndDeadLetters();
    renderReplayControls();
    renderReceipt();
    return getState();
  }

  async function selectReceipt(eventId, fallbackEvent = null) {
    state.selectedEventId = eventId;
    const res = await apiFetch(apiBase, `/api/mesh/map/receipt/${encodeURIComponent(eventId)}`);
    if (res.ok && res.body && res.body.event) {
      state.selectedReceipt = res.body.event;
    } else if (fallbackEvent) {
      state.selectedReceipt = fallbackEvent;
    } else {
      state.selectedReceipt = state.events.find((e) => e.eventId === eventId) || null;
    }
    renderSvg();
    renderReceipt();
    return state.selectedReceipt;
  }

  async function fireKnownCall(payload = {}) {
    const body = {
      caller: payload.caller || 'runner-hermes',
      target: payload.target || 'AGENT_PLATFORM_GITHUB',
      need: payload.need || 'Living Map live verification check: confirm repository status at $0.00.',
    };
    const res = await apiFetch(apiBase, '/api/mesh/call', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    await refresh();
    if (state.events.length) {
      const latest = state.events[state.events.length - 1];
      await selectReceipt(latest.eventId, latest);
    }
    return res.body;
  }

  async function runRecipe(recipeId, payload = {}) {
    state.activeRecipeId = recipeId;
    renderSvg();
    const res = await apiFetch(apiBase, `/api/mesh/recipes/${encodeURIComponent(recipeId)}/run`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await refresh();
    if (state.events.length) {
      const latest = state.events[state.events.length - 1];
      await selectReceipt(latest.eventId, latest);
    }
    return res.body;
  }

  async function runForcedFallback(recipeId = 'recipe-chain-777111-entitlement-home') {
    const out = await runRecipe(recipeId, { forceFailRoad: 'Magnitude' });
    const rerouteEvt = [...state.events]
      .reverse()
      .find((e) => e.status === 'REROUTE_AMBER' || e.status === 'FAILED_SNAP');
    if (rerouteEvt) {
      await selectReceipt(rerouteEvt.eventId, rerouteEvt);
    }
    return out;
  }

  async function setReplayTrace(traceId) {
    state.replayTraceId = traceId || null;
    state.replayEvents = [];
    state.replayStep = 0;
    if (state.replayTraceId) {
      const res = await apiFetch(apiBase, `/api/mesh/map/replay/${encodeURIComponent(state.replayTraceId)}`);
      if (res.ok && res.body) {
        state.replayEvents = Array.isArray(res.body.events) ? res.body.events : [];
        state.replayStep = Math.max(0, state.replayEvents.length - 1);
      }
    }
    renderReplayControls();
    renderSvg();
    renderTelemetry();
    return state.replayEvents;
  }

  function setReplayStep(stepIndex) {
    const maxIdx = Math.max(0, state.replayEvents.length - 1);
    state.replayStep = Math.max(0, Math.min(Number(stepIndex || 0), maxIdx));
    renderReplayControls();
    renderSvg();
    if (state.replayEvents[state.replayStep]) {
      selectReceipt(state.replayEvents[state.replayStep].eventId, state.replayEvents[state.replayStep]);
    }
    return state.replayStep;
  }

  function getState() {
    const displayed = getDisplayedEvents();
    return {
      apiBase: state.apiBase,
      idle: displayed.length === 0,
      eventCount: state.events.length,
      displayedNoodleCount: displayed.length,
      hasRedSnap: displayed.some((e) => e.status === 'FAILED_SNAP'),
      hasAmberReroute: displayed.some((e) => e.status === 'REROUTE_AMBER'),
      recipeCount: state.recipes.length,
      deadLetterCount: state.deadLetters.length,
      selectedEventId: state.selectedEventId,
      selectedReceipt: state.selectedReceipt,
      costs: state.costs,
      guards: state.guards,
      replayTraceId: state.replayTraceId,
      replayStep: state.replayStep,
      lastRefreshedUtc: state.lastRefreshedUtc,
    };
  }

  if (replaySelectEl) {
    replaySelectEl.addEventListener('change', () => setReplayTrace(replaySelectEl.value));
  }
  if (replaySliderEl) {
    replaySliderEl.addEventListener('input', () => setReplayStep(Number(replaySliderEl.value)));
  }

  const api = {
    refresh,
    fireKnownCall,
    runRecipe,
    runForcedFallback,
    selectReceipt,
    setReplayTrace,
    setReplayStep,
    getState,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_LIVING_MAP_V18 = api;
  }

  // Initial load + gentle 10s live poll
  refresh().catch(() => {});
  state.pollTimer = setInterval(() => {
    if (!state.replayTraceId) refresh().catch(() => {});
  }, 10000);

  return api;
}
