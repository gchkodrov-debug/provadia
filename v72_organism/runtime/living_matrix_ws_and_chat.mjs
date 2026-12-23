// PROVADIA v77.0.0 — "THE LIVING MATRIX" SHARED-BRAIN SUBSTRATE
// Unites Sovereign Model #1 (Qwen3-30B-A3B 17.50 GiB Architect on :4681, NOT FOR SALE),
// Sovereign Model #2 (Qwen3.6-35B-A3B 20.56 GiB 4.98-BPW Coder/3D/Vision on :4682, NOT FOR SALE),
// all 238 W15 Specialist AI Agent Personas (File 218), and all 495 Always-Hot Software Blades (Lanes 1-31)
// across HTTPS SSE/JSON (/api/models/chat, /api/models/m1/chat, /api/models/m2/chat, /api/models/status)
// and RFC-6455 WebSocket streaming (wss://api.provadiacoin.com/ws/models).
// $0.00/mo cloud token burn | Zero external LLM APIs | FOUNDER_LIVE_CHECKOUT_GATE=REHEARSAL.
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

const MODEL1_URL = process.env.LLAMA_MODEL1_URL || 'http://127.0.0.1:4681';
const MODEL2_URL = process.env.LLAMA_MODEL2_URL || 'http://127.0.0.1:4682';

export const LIVING_MATRIX_TOOLS = Object.freeze([
  'walk_with_player',
  'open_building_door',
  'enter_360_room',
  'fly_skycar',
  'inspect_wa26_deed',
  'execute_software_blade',
]);

const BUILDING_DIRECTORY = Object.freeze([
  { id: 'wa26_homes', index: 0, title: 'WA26 Homes & Penthouses For Sale', doorX: -12.0, doorZ: 12.0, roomZone: 2, keywords: ['wa26', 'penthouse', 'home', 'house', 'real estate', 'residence', 'villa', 'apartment', 'level 180', 'level-180'] },
  { id: 'flagship_store', index: 1, title: 'Sovereign Flagship Store', doorX: 12.0, doorZ: 12.0, roomZone: 1, keywords: ['flagship', 'store', 'shop', 'outfitter', 'gear', 'merch'] },
  { id: 'neural_sanctum', index: 2, title: 'Model #1 & #2 AI Neural Sanctum', doorX: -12.0, doorZ: -12.0, roomZone: 0, keywords: ['sanctum', 'neural', 'brain', 'core', 'council'] },
  { id: 'skycar_showroom', index: 3, title: '#226 Flying Sky-Car Showroom', doorX: 12.0, doorZ: -12.0, roomZone: 3, keywords: ['sky-car', 'skycar', '226', 'evtol', 'showroom', 'rooftop pad'] },
  { id: 'robotics_foundry', index: 4, title: '#334 Omni-Robotics Foundry', doorX: -12.5, doorZ: 32.0, roomZone: 4, keywords: ['robotics', '334', 'foundry', '7-dof', 'ik', 'talos', 'arm'] },
  { id: 'aurelian_palace', index: 5, title: 'Grand Aurelian Palace Rotunda', doorX: 0.0, doorZ: -33.0, roomZone: 0, keywords: ['palace', 'rotunda', 'aurelian', 'terrace', 'balcony'] },
]);

const ZONE_360_DIRECTORY = Object.freeze([
  { zoneIndex: 0, key: 'boulevard_360', title: 'Fifth-Element Grand Boulevard 360°', plate: '/assets/photoreal_plates_v77/plate_26_fifth_element_horizon_clean_no_pedestrians_360.jpg', panoramaPlate: '/assets/photoreal_plates_v76/plate_22_fifth_element_grand_boulevard_360.jpg' },
  { zoneIndex: 1, key: 'palace_terrace_360', title: 'Palace Terrace 360°', plate: '/assets/photoreal_plates_v76/plate_21_aurelian_palace_balcony_fifth_element_360.jpg' },
  { zoneIndex: 2, key: 'penthouse_360', title: 'Real-Estate Level-180 Crown Sky-Penthouse 360°', plate: '/assets/photoreal_plates_v76/plate_23_level180_crown_penthouse_realestate_360.jpg' },
  { zoneIndex: 3, key: 'skycar_pad_360', title: '+840m Rooftop Flying Sky-Car Pad 360°', plate: '/assets/photoreal_plates_v76/plate_24_highrise_rooftop_skycar_pad_360.jpg' },
  { zoneIndex: 4, key: 'starport_360', title: '+3,200m Orbital Space-Shuttle & #334 Robotics 360°', plate: '/assets/photoreal_plates_v76/plate_25_aerospace_shuttle_starport_and_334_robotics_360.jpg' },
  { zoneIndex: 5, key: 'sky_islands_360', title: 'Floating Waterfall Sky-Islands 360°', plate: '/assets/photoreal_plates_v74/plate_18_aurelian_sky_islands_equirect.jpg' },
]);

const SPECIALIST_DISTRICTS = [
  'Fifth-Element East Sidewalk',
  'Fifth-Element West Sidewalk',
  'WA26 Level-180 Sky-Penthouse Gallery',
  'Sovereign Flagship Store Colonnade',
  '+840m Rooftop Flying Sky-Car Pad',
  '+3,200m Orbital Space-Shuttle Starport',
  '#334 Omni-Robotics Foundry Floor',
  'Grand Aurelian Palace Rotunda',
];

function load238AgentsCatalog(repoRoot) {
  const fp = path.join(repoRoot, 'v72_organism/embodiment/agents_238_manifest.json');
  let raw = { agents: [], heroEntities: [] };
  if (fs.existsSync(fp)) {
    try { raw = JSON.parse(fs.readFileSync(fp, 'utf8')); } catch {}
  }
  const agents = (raw.agents || []).map((a, idx) => ({
    agentId: a.agentId || `W15-AG-${String(idx + 1).padStart(3, '0')}`,
    role: a.role || 'ENGINEER',
    district: SPECIALIST_DISTRICTS[idx % SPECIALIST_DISTRICTS.length],
    preferredModel: idx % 2 === 0 ? 'm2' : 'm1',
    boundLane: (idx % 31) + 1,
  }));
  return {
    totalAgents: agents.length || 238,
    heroEntities: raw.heroEntities || ['#001 Solnik (MCR-0150)', '#501-X', 'Ivo v44', 'Sera Vane'],
    agents,
  };
}

function detectExplicitSku(prompt) {
  const low = prompt.toLowerCase();
  if (/\b(#?334|7-?dof|inverse kinematics|\bik\b|omni-?robotics|robotic arm)\b/i.test(prompt)) return 'SW-334';
  if (/\b(#?335|centaur|olap|columnar)\b/i.test(prompt)) return 'SW-335';
  if (/\b(#?333|evolution engine)\b/i.test(prompt)) return 'EVO-BUILDER-333';
  if (/\b(#?226|sky-?car solver|evtol aero)\b/i.test(prompt)) return 'SW-226';
  if (/\b(#?231|tsiolkovsky|delta-?v|shuttle solver)\b/i.test(prompt)) return 'SW-231';
  if (/\b(#?266|hyper-?3d|openusd|usda)\b/i.test(prompt)) return 'SW-266';
  const m = prompt.match(/\b(SW-\d{1,3}|(?:HY|AP|W3|SP|SE|OJK)-\d{2}|HA-E01|WA03|OPT-925|VRM-944|#\d{2,3})\b/i);
  if (!m) return null;
  const tok = m[1].toUpperCase();
  if (tok.startsWith('#')) return tok === '#97' ? '#97' : `SW-${Number(tok.slice(1))}`;
  return tok;
}

function planPhysicalAndSoftwareActions(prompt, context, hotBus) {
  const low = prompt.toLowerCase().trim();
  const actions = [];
  let softwareExecution = null;

  // 1. walk_with_player
  if (
    low === '/summon' ||
    /\b(walk with me|come walk|come here|follow me|join me|beside me|accompany me|walk alongside|summon)\b/i.test(prompt)
  ) {
    actions.push({
      tool: 'walk_with_player',
      agents: context.target === 'm1' ? ['M1'] : (context.target === 'm2' ? ['M2'] : ['M1', 'M2', context.agentId || 'W15-AG-001']),
      formation: 'sidewalk_escort',
      speedMps: 4.8,
    });
  }

  // 2. Identify target building if mentioned
  let matchedBldg = null;
  for (const b of BUILDING_DIRECTORY) {
    if (b.keywords.some((kw) => low.includes(kw))) {
      matchedBldg = b;
      break;
    }
  }

  // 3. open_building_door
  if (
    low === '/open' ||
    /\b(open (?:the |all )?.*door|swing open|unlock door|open storefront|take me inside|walk inside|go inside|enter the)\b/i.test(prompt)
  ) {
    const bTarget = matchedBldg || BUILDING_DIRECTORY[0];
    const openAll = /\ball doors\b/i.test(prompt) || low === '/open';
    actions.push({
      tool: 'open_building_door',
      buildingId: openAll ? 'all' : bTarget.id,
      buildingIndex: openAll ? -1 : bTarget.index,
      buildingTitle: openAll ? 'All 6 Boulevard Storefronts & Residences' : bTarget.title,
      doorWorld: { x: bTarget.doorX, z: bTarget.doorZ },
      walkPlayerToDoor: !openAll,
      hingeAngleDeg: 95,
    });
  }

  // 4. fly_skycar
  if (
    low === '/fly' ||
    /\b(fly (?:the |a )?sky-?car|engage flight|take off|fly to|aerial cruise|evtol flight)\b/i.test(prompt)
  ) {
    let destZone = null;
    if (/\b(starport|shuttle|orbital|aerospace)\b/i.test(prompt)) destZone = 4;
    else if (/\b(rooftop|pad|840)\b/i.test(prompt)) destZone = 3;
    else if (/\b(island|waterfall)\b/i.test(prompt)) destZone = 5;
    actions.push({
      tool: 'fly_skycar',
      enabled: true,
      altitudeM: destZone === 4 ? 3200 : 840,
      airspeedKmh: 345,
      destinationZone: destZone,
    });
    if (destZone !== null) {
      const z = ZONE_360_DIRECTORY[destZone];
      actions.push({
        tool: 'enter_360_room',
        zoneIndex: z.zoneIndex,
        zoneKey: z.key,
        title: z.title,
        plate: z.plate,
      });
    }
  }

  // 5. enter_360_room (when explicitly asking to tour/enter a 360 room/view)
  if (!actions.some((a) => a.tool === 'enter_360_room')) {
    if (/\b(take me inside|360 tour|enter .*penthouse|inside .*penthouse|level-?180|matterport|penthouse tour)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[2];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(shuttle starport|orbital starport|3200m|space-?shuttle 360)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[4];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(rooftop pad|sky-?car pad|840m)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[3];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(palace terrace|palace balcony)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[1];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(sky-?islands|waterfall islands)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[5];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    } else if (/\b(back to boulevard|return to street|grand boulevard)\b/i.test(prompt)) {
      const z = ZONE_360_DIRECTORY[0];
      actions.push({ tool: 'enter_360_room', zoneIndex: z.zoneIndex, zoneKey: z.key, title: z.title, plate: z.plate });
    }
  }

  // 6. inspect_wa26_deed (strictly REHEARSAL / $0.00 spend / File 195 constants)
  if (/\b(wa26|deed|penthouse|property|for sale|buy home|price of penthouse)\b/i.test(prompt)) {
    actions.push({
      tool: 'inspect_wa26_deed',
      deedId: 'WA26-W01-LVL180-CROWN-PENTHOUSE',
      title: 'World 01 Level-180 Crown Sky-Penthouse Sovereign Deed',
      checkoutGate: 'REHEARSAL',
      signAllowed: false,
      spendUsd: 0,
      regime: 'B_NON_SOFTWARE_COIN_ONLY',
      chainId: 777111,
      rpcUrl: 'https://rpc.provadiacoin.com',
      prvToken: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
      solanaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
      solanaPool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
    });
  }

  // 7. execute_software_blade across all 495 Always-Hot SKUs
  const skuCandidate = context.skuId || detectExplicitSku(prompt);
  if (skuCandidate && hotBus) {
    const execRes = hotBus.executeHotSku(skuCandidate, context.toolInput || { value: 512, targetReachM: 0.78 });
    if (execRes && execRes.ok) {
      softwareExecution = {
        skuId: execRes.sku.skuId,
        title: execRes.sku.title,
        priceUsd: execRes.sku.priceFormattedUsd,
        priceCoin: execRes.sku.priceFormattedCoin,
        gearSlot: execRes.sku.gearTelemetry.gearSlot,
        elapsedMs: execRes.executionElapsedMs,
        output: execRes.deterministicOutput,
        receiptSha256: execRes.receiptSha256,
      };
      actions.push({
        tool: 'execute_software_blade',
        ...softwareExecution,
      });
    }
  }

  return { actions, softwareExecution };
}

async function checkModelHealth(baseUrl) {
  try {
    const r = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch {
    return false;
  }
}

async function streamLlamaCompletion({ baseUrl, modelName, speakerId, systemPrompt, history, userPrompt, maxTokens = 140, onToken }) {
  const t0 = performance.now();
  const messages = [{ role: 'system', content: systemPrompt }];
  for (const h of history.slice(-6)) {
    messages.push({
      role: h.role === 'user' ? 'user' : 'assistant',
      content: String(h.content || '').slice(0, 600),
    });
  }
  messages.push({ role: 'user', content: userPrompt });

  const resp = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelName,
      stream: true,
      chat_template_kwargs: { enable_thinking: false },
      messages,
      max_tokens: maxTokens,
      temperature: 0.22,
      top_p: 0.9,
      repeat_penalty: 1.06,
    }),
    signal: AbortSignal.timeout(75000),
  });

  if (!resp.ok || !resp.body) {
    throw new Error(`LLAMA_STREAM_HTTP_${resp.status}`);
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';
  let tokenCount = 0;
  let insideThink = false;

  for await (const chunk of resp.body) {
    buffer += decoder.decode(chunk, { stream: true });
    let idx;
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      let parsed;
      try { parsed = JSON.parse(payload); } catch { continue; }
      const delta = parsed?.choices?.[0]?.delta?.content;
      if (!delta) continue;

      let piece = String(delta);
      if (piece.includes('<think>')) { insideThink = true; piece = piece.replace(/<think>[\s\S]*/i, ''); }
      if (insideThink) {
        if (piece.includes('</think>')) {
          insideThink = false;
          piece = piece.replace(/[\s\S]*<\/think>/i, '');
        } else {
          continue;
        }
      }
      if (!piece) continue;
      fullText += piece;
      tokenCount += 1;
      if (onToken) onToken(piece, speakerId);
    }
  }

  const elapsedSec = Math.max(0.05, (performance.now() - t0) / 1000);
  return {
    speakerId,
    reply: fullText.trim(),
    tokens: tokenCount,
    tokPerSec: Number((Math.max(1, tokenCount) / elapsedSec).toFixed(2)),
    elapsedMs: Number((elapsedSec * 1000).toFixed(1)),
  };
}

// === RFC-6455 NATIVE NODE 22 WEBSOCKET FRAMING ===
function encodeWsFrame(jsonObj, opcode = 0x01) {
  const payload = Buffer.isBuffer(jsonObj) ? jsonObj : Buffer.from(JSON.stringify(jsonObj), 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function createWsFrameParser(socket, onJsonMessage, onClose) {
  let buf = Buffer.alloc(0);
  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const first = buf[0];
      const second = buf[1];
      const opcode = first & 0x0f;
      const masked = (second & 0x80) !== 0;
      let payloadLen = second & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (buf.length < 4) return;
        payloadLen = buf.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (buf.length < 10) return;
        const bigLen = buf.readBigUInt64BE(2);
        if (bigLen > 1048576n) { socket.destroy(); return; }
        payloadLen = Number(bigLen);
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (buf.length < offset + maskLen + payloadLen) return;

      const maskKey = masked ? buf.subarray(offset, offset + 4) : null;
      offset += maskLen;
      const data = Buffer.from(buf.subarray(offset, offset + payloadLen));
      buf = buf.subarray(offset + payloadLen);

      if (masked && maskKey) {
        for (let i = 0; i < data.length; i++) data[i] ^= maskKey[i & 3];
      }

      if (opcode === 0x08) { // Close
        try { socket.end(encodeWsFrame(Buffer.alloc(0), 0x08)); } catch {}
        onClose();
        return;
      }
      if (opcode === 0x09) { // Ping -> Pong
        try { socket.write(encodeWsFrame(data, 0x0a)); } catch {}
        continue;
      }
      if (opcode === 0x01) { // UTF-8 Text
        try {
          const msg = JSON.parse(data.toString('utf8'));
          onJsonMessage(msg);
        } catch {}
      }
    }
  });
}

export function createLivingMatrixHub({ repoRoot, hotBus, applyCors, sendJson, readJsonBody }) {
  const agentsCatalog = load238AgentsCatalog(repoRoot);
  const sessions = new Map(); // sessionId -> { id, createdAt, history: [], wsClients: Set, state: {} }

  function getOrCreateSession(rawId) {
    const clean = String(rawId || 'default-citizen-matrix')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 64) || 'default-citizen-matrix';
    let s = sessions.get(clean);
    if (!s) {
      s = {
        sessionId: clean,
        createdAtUtc: new Date().toISOString(),
        history: [],
        wsClients: new Set(),
        worldState: {
          currentZone: 0,
          nearestBuilding: 'Sunlit Calacatta Marble Promenade',
          activeEscortAgents: [],
        },
      };
      sessions.set(clean, s);
      if (sessions.size > 500) {
        const oldestKey = sessions.keys().next().value;
        if (oldestKey && oldestKey !== clean) sessions.delete(oldestKey);
      }
    }
    return s;
  }

  function broadcastToSessionWs(session, msgObj) {
    if (!session.wsClients.size) return;
    const frame = encodeWsFrame(msgObj);
    for (const sock of session.wsClients) {
      try { sock.write(frame); } catch { session.wsClients.delete(sock); }
    }
  }

  async function getMatrixStatus() {
    const [m1Online, m2Online] = await Promise.all([
      checkModelHealth(MODEL1_URL),
      checkModelHealth(MODEL2_URL),
    ]);
    return {
      ok: true,
      release: 'PROVADIA_v77_0_0_LIVING_MATRIX_DUAL_MODEL_AND_238_AGENTS',
      credit: 'A PROVADIA Production.',
      publicIdentity: 'Citizen Passport',
      support: '@OneJobKitsBot',
      checkoutGate: 'REHEARSAL',
      signAllowed: false,
      recurringCloudBurnUsd: '0.00',
      models: {
        m1: {
          id: 'M1',
          name: 'Model #1 — Qwen3-30B-A3B Sovereign Architect OS',
          weights: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
          sizeGiB: 17.50,
          port: 4681,
          online: m1Online,
          isForSale: false,
          embodiment: 'Gold-Sapphire Sidewalk AI Cyborg',
        },
        m2: {
          id: 'M2',
          name: 'Model #2 — Qwen3.6-35B-A3B Sovereign Coder, 3D & World Builder OS',
          weights: 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf',
          sizeGiB: 20.56,
          bpw: 4.9771,
          port: 4682,
          online: m2Online,
          isForSale: false,
          embodiment: 'Gold-Emerald Sidewalk AI Cyborg',
        },
      },
      w15Agents: {
        totalEmbodiedAgents: agentsCatalog.totalAgents,
        heroEntities: agentsCatalog.heroEntities,
        sampleAgents: agentsCatalog.agents.slice(0, 12),
      },
      alwaysHotSoftwares: {
        totalActiveSkus: hotBus.skusOrdered.length,
        lanes: 'Lanes 1-31',
        coldCount: 0,
      },
      tools: LIVING_MATRIX_TOOLS,
      zones360: ZONE_360_DIRECTORY,
      activeSessions: sessions.size,
    };
  }

  function buildSystemPromptForSeat({ seat, agentPersona, actions, softwareExecution, context }) {
    const actionTxt = actions.length
      ? `Physical 3D world/software actions ALREADY DISPATCHED in real time on this turn: ${actions.map((a) => `${a.tool}(${a.buildingTitle || a.title || a.skuId || a.formation || 'active'})`).join('; ')}. Confirm what you are physically doing right beside the Citizen!`
      : '';
    const swTxt = softwareExecution
      ? `Live Deterministic Hot-Bus SKU Executed: ${softwareExecution.skuId} (${softwareExecution.title}, ${softwareExecution.elapsedMs}ms) -> ${JSON.stringify(softwareExecution.output).slice(0, 320)}.`
      : '';
    const locTxt = `Current 360° Fifth-Element Town location: ${context.locationName || 'Grand Calacatta Marble Boulevard'} (Zone ${context.currentZone ?? 0}). Checkout is strictly REHEARSAL ($0.00 spend, signAllowed:false). Both Models #1 & #2 are owned Sovereign Engines (NOT FOR SALE).`;

    if (seat === 'm1') {
      return [
        'You are PROVADIA Model #1 (Qwen3-30B-A3B 17.50 GiB Sovereign Architect OS on :4681), physically embodied as the Gold-Sapphire AI Cyborg walking the Fifth-Element Grand Boulevard beside the Citizen.',
        locTxt,
        actionTxt,
        swTxt,
        'Reply concisely in 2-3 vivid, helpful sentences (use clean Markdown or code blocks when engineering/math is requested). Never mention personal founder names; use Citizen Passport.',
      ].filter(Boolean).join(' ');
    }
    if (seat === 'agent' && agentPersona) {
      return [
        `You are embodied Golden AI Cyborg ${agentPersona.agentId} (${agentPersona.role} Specialist stationed at ${agentPersona.district}, powered by PROVADIA Model #2 Qwen3.6-35B-A3B 20.56 GiB & Model #1 Living Matrix).`,
        locTxt,
        actionTxt,
        swTxt,
        'Reply directly in 2-3 crisp sentences as a physical walking companion in the 3D city.',
      ].filter(Boolean).join(' ');
    }
    return [
      'You are PROVADIA Model #2 (Qwen3.6-35B-A3B 20.56 GiB 4.98-BPW Sovereign Coder, 3D & World Builder OS on :4682), physically embodied as the Gold-Emerald AI Cyborg walking the Fifth-Element Grand Boulevard beside the Citizen.',
      locTxt,
      actionTxt,
      swTxt,
      'Reply concisely in 2-3 crisp, technically sharp sentences (include clean code or deterministic telemetry when asked). Never mention personal founder names; use Citizen Passport.',
    ].filter(Boolean).join(' ');
  }

  async function executeMatrixChatTurn({ sessionId, target = 'both', agentId = null, prompt, context = {}, onAction, onToken }) {
    const turnId = 't-' + Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex');
    let tokenSeq = 0;
    const session = getOrCreateSession(sessionId);
    if (typeof context.currentZone === 'number') session.worldState.currentZone = context.currentZone;
    if (context.locationName) session.worldState.nearestBuilding = context.locationName;

    const normTarget = String(target || 'both').toLowerCase();
    const agentPersona = agentId
      ? (agentsCatalog.agents.find((a) => a.agentId.toUpperCase() === String(agentId).toUpperCase()) || agentsCatalog.agents[0])
      : agentsCatalog.agents[0];

    const { actions, softwareExecution } = planPhysicalAndSoftwareActions(prompt, {
      target: normTarget,
      agentId: agentPersona?.agentId,
      skuId: context.skuId,
      toolInput: context.toolInput,
    }, hotBus);

    if (onAction && actions.length) onAction(actions);
    broadcastToSessionWs(session, {
      type: 'world_action',
      sessionId: session.sessionId,
      actions,
      ts: new Date().toISOString(),
    });

    session.history.push({
      role: 'user',
      speaker: 'CITIZEN',
      content: prompt,
      ts: new Date().toISOString(),
    });
    if (session.history.length > 40) session.history.splice(0, session.history.length - 40);

    const [m1Up, m2Up] = await Promise.all([checkModelHealth(MODEL1_URL), checkModelHealth(MODEL2_URL)]);

    const seatsToRun = [];
    if (normTarget === 'm1') {
      seatsToRun.push({ seat: 'm1', speaker: 'MODEL #1 ARCHITECT (:4681)', url: m1Up ? MODEL1_URL : MODEL2_URL, model: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf', port: m1Up ? 4681 : 4682 });
    } else if (normTarget === 'm2') {
      seatsToRun.push({ seat: 'm2', speaker: 'MODEL #2 QWEN3.6 (:4682)', url: m2Up ? MODEL2_URL : MODEL1_URL, model: 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf', port: m2Up ? 4682 : 4681 });
    } else if (normTarget === 'nearest' || normTarget === 'agent' || normTarget.startsWith('w15-')) {
      const useM2 = m2Up;
      seatsToRun.push({
        seat: 'agent',
        speaker: `${agentPersona.agentId} (${agentPersona.role} CYBORG)`,
        url: useM2 ? MODEL2_URL : MODEL1_URL,
        model: useM2 ? 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf' : 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
        port: useM2 ? 4682 : 4681,
      });
    } else {
      // 'both' / Matrix Council: run Model #1 (:4681) AND Model #2 (:4682) sequentially so tokens stream cleanly per Cyborg!
      if (m1Up) {
        seatsToRun.push({ seat: 'm1', speaker: 'MODEL #1 ARCHITECT (:4681)', url: MODEL1_URL, model: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf', port: 4681, maxTokens: 90 });
      }
      if (m2Up) {
        seatsToRun.push({ seat: 'm2', speaker: 'MODEL #2 QWEN3.6 (:4682)', url: MODEL2_URL, model: 'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf', port: 4682, maxTokens: 100 });
      }
      if (!seatsToRun.length && m1Up) {
        seatsToRun.push({ seat: 'm1', speaker: 'MODEL #1 ARCHITECT (:4681)', url: MODEL1_URL, model: 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf', port: 4681 });
      }
    }

    const seatOutputs = [];
    for (const s of seatsToRun) {
      const sys = buildSystemPromptForSeat({
        seat: s.seat,
        agentPersona,
        actions,
        softwareExecution,
        context,
      });
      try {
        const res = await streamLlamaCompletion({
          baseUrl: s.url,
          modelName: s.model,
          speakerId: s.seat,
          systemPrompt: sys,
          history: session.history.slice(0, -1),
          userPrompt: prompt,
          maxTokens: s.maxTokens || 135,
          onToken: (tok) => {
            const seq = ++tokenSeq;
            const pkt = { turnId, seq, seat: s.seat, speaker: s.speaker, port: s.port, token: tok };
            if (onToken) {
              onToken(pkt);
            } else {
              broadcastToSessionWs(session, {
                type: 'token',
                sessionId: session.sessionId,
                ...pkt,
              });
            }
          },
        });
        seatOutputs.push({ ...res, speaker: s.speaker, port: s.port });
        session.history.push({
          role: 'assistant',
          speaker: s.speaker,
          seat: s.seat,
          port: s.port,
          content: res.reply,
          actions,
          ts: new Date().toISOString(),
        });
      } catch (err) {
        const fallbackMsg = `[${s.speaker}] Action dispatched (${actions.map((a) => a.tool).join(', ') || 'sidewalk telemetry active'}). Engine recovering: ${String(err.message || err)}`;
        seatOutputs.push({ speakerId: s.seat, speaker: s.speaker, port: s.port, reply: fallbackMsg, tokens: 0, tokPerSec: 0, elapsedMs: 0 });
      }
    }

    const combinedReply = seatOutputs.map((o) => (seatOutputs.length > 1 ? `[${o.speaker}] ${o.reply}` : o.reply)).join('\n\n');
    const receiptSha256 = crypto
      .createHash('sha256')
      .update(`V77_LIVING_MATRIX|${session.sessionId}|${prompt}|${combinedReply}|${JSON.stringify(actions)}`)
      .digest('hex');

    const resultPayload = {
      ok: true,
      turnId,
      release: '77.0.0-living-matrix',
      sessionId: session.sessionId,
      target: normTarget,
      agentId: agentPersona?.agentId,
      reply: combinedReply,
      outputs: seatOutputs,
      actions,
      softwareExecution,
      historyLength: session.history.length,
      modelsForSale: false,
      checkoutGate: 'REHEARSAL',
      signAllowed: false,
      recurringCloudBurnUsd: '0.00',
      receiptSha256,
    };

    broadcastToSessionWs(session, {
      type: 'turn_complete',
      ...resultPayload,
    });

    return resultPayload;
  }

  async function handleHttpModelsRoute(req, res, url, pathname) {
    if (req.method === 'GET' && (pathname === '/api/models/status' || pathname === '/api/models/matrix')) {
      const st = await getMatrixStatus();
      const sid = url.searchParams.get('sessionId') || req.headers['x-matrix-session'] || '';
      if (sid) {
        const s = getOrCreateSession(sid);
        st.session = { sessionId: s.sessionId, history: s.history.slice(-20), worldState: s.worldState };
      }
      return sendJson(req, res, 200, st);
    }

    if (
      req.method === 'POST' &&
      (pathname === '/api/models/chat' || pathname === '/api/models/m1/chat' || pathname === '/api/models/m2/chat')
    ) {
      const body = await readJsonBody(req);
      const prompt = String(body.prompt || body.message || '').trim().slice(0, 4000);
      if (!prompt) return sendJson(req, res, 400, { ok: false, error: 'EMPTY_PROMPT' });

      const forcedTarget = pathname === '/api/models/m1/chat'
        ? 'm1'
        : (pathname === '/api/models/m2/chat' ? 'm2' : (body.target || 'both'));
      const sessionId = body.sessionId || req.headers['x-matrix-session'] || req.headers['x-citizen-passport'] || 'default-citizen-matrix';
      const wantsSse = body.stream === true || String(req.headers.accept || '').includes('text/event-stream');

      if (wantsSse) {
        applyCors(req, res);
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          'Connection': 'keep-alive',
          'X-Accel-Buffering': 'no',
        });
        const writeEvent = (ev, obj) => {
          try { res.write(`event: ${ev}\ndata: ${JSON.stringify(obj)}\n\n`); } catch {}
        };
        const out = await executeMatrixChatTurn({
          sessionId,
          target: forcedTarget,
          agentId: body.agentId || null,
          prompt,
          context: {
            currentZone: body.currentZone,
            locationName: body.locationName || body.world,
            skuId: body.skuId,
            toolInput: body.toolInput,
          },
          onAction: (acts) => writeEvent('action', { actions: acts }),
          onToken: (tokObj) => writeEvent('token', tokObj),
        });
        writeEvent('done', out);
        res.end();
        return;
      }

      const out = await executeMatrixChatTurn({
        sessionId,
        target: forcedTarget,
        agentId: body.agentId || null,
        prompt,
        context: {
          currentZone: body.currentZone,
          locationName: body.locationName || body.world,
          skuId: body.skuId,
          toolInput: body.toolInput,
        },
      });
      return sendJson(req, res, 200, out);
    }

    return false;
  }

  function attachWebSocketUpgrade(server) {
    server.on('upgrade', async (req, socket) => {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const p = url.pathname.replace(/\/+$/, '') || '/';
      if (p !== '/ws/models' && p !== '/api/models/ws') {
        socket.destroy();
        return;
      }

      const key = req.headers['sec-websocket-key'];
      if (!key) {
        socket.destroy();
        return;
      }

      const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
      const headers = [
        'HTTP/1.1 101 Switching Protocols',
        'Upgrade: websocket',
        'Connection: Upgrade',
        `Sec-WebSocket-Accept: ${accept}`,
        '\r\n',
      ];
      socket.write(headers.join('\r\n'));
      socket.setNoDelay(true);

      let currentSession = getOrCreateSession(url.searchParams.get('sessionId') || 'default-citizen-matrix');
      currentSession.wsClients.add(socket);

      const status = await getMatrixStatus();
      try {
        socket.write(encodeWsFrame({
          type: 'matrix_hello',
          sessionId: currentSession.sessionId,
          history: currentSession.history.slice(-20),
          worldState: currentSession.worldState,
          status,
        }));
      } catch {}

      const pingTimer = setInterval(() => {
        try { socket.write(encodeWsFrame(Buffer.from('prv77'), 0x09)); } catch {}
      }, 25000);
      pingTimer.unref();

      const cleanup = () => {
        clearInterval(pingTimer);
        currentSession.wsClients.delete(socket);
      };
      socket.on('close', cleanup);
      socket.on('error', cleanup);

      createWsFrameParser(
        socket,
        async (msg) => {
          if (!msg || typeof msg !== 'object') return;
          if (msg.sessionId && msg.sessionId !== currentSession.sessionId) {
            currentSession.wsClients.delete(socket);
            currentSession = getOrCreateSession(msg.sessionId);
            currentSession.wsClients.add(socket);
          }
          if (msg.type === 'ping') {
            try { socket.write(encodeWsFrame({ type: 'pong', ts: Date.now() })); } catch {}
            return;
          }
          if (msg.type === 'sync_state') {
            Object.assign(currentSession.worldState, msg.worldState || {});
            return;
          }
          if (msg.type === 'chat' || msg.prompt) {
            const prompt = String(msg.prompt || msg.message || '').trim().slice(0, 4000);
            if (!prompt) return;
            await executeMatrixChatTurn({
              sessionId: currentSession.sessionId,
              target: msg.target || 'both',
              agentId: msg.agentId || null,
              prompt,
              context: {
                currentZone: msg.currentZone,
                locationName: msg.locationName,
                skuId: msg.skuId,
                toolInput: msg.toolInput,
              },
            });
          }
        },
        cleanup
      );
    });
  }

  return {
    handleHttpModelsRoute,
    attachWebSocketUpgrade,
    getMatrixStatus,
  };
}
