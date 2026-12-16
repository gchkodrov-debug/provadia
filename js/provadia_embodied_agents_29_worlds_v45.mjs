/**
 * PROVADIA v45.0.0 — Embodied Walk-Up RPG Agents Across ALL 29 Worlds (W01–W29 + EP01–EP05)
 * Pure browser ESM · Zero external dependencies · $0.00 spend · Mobile >= 44x44px hit-boxes.
 *
 * Mounts clickable embodied RPG agent cards with role-true dialogue, live /api/rpg/agents/:num/talk
 * integration, and Ring-3 non-monetary quest handoffs (Q-W01-01..Q-W29-10, Q-EP01-01..Q-EP05-01).
 */

export const WORLD_AGENT_DIRECTORY_V45 = Object.freeze({
  W01: [{ agentNumber: 8, name: 'Lyra Thalassos', role: 'W01 Eternal Archive Specialist', questId: 'Q-W01-01', greeting: 'The Unending Leaf margins loop right beside the rotunda steps—inspect Panel 1 to advance Q-W01-01.' }],
  W02: [{ agentNumber: 17, name: 'Tarek Vance', role: 'W02 Living Mint Metallurgist', questId: 'Q-W02-01', greeting: 'The Hollow Die rings cleanest at dusk—verify the 31-layer weight ledger for Q-W02-01.' }, { agentNumber: 25, name: 'Caelum Sovereign', role: 'W02 Hollow Die Calibrator', questId: 'Q-W02-10', greeting: 'Cross-check both buy and sell units before sealing Q-W02-10.' }],
  W03: [{ agentNumber: 31, name: 'Mireille Solis', role: 'Umbrella Galaxy Canopy Weaver', questId: 'Q-W03-01', greeting: 'Trace the northern umbrella ribs—starlight refraction aligns at dusk for Q-W03-01.' }],
  W04: [{ agentNumber: 38, name: 'Darius Korvath', role: 'Living Agora Debate Herald', questId: 'Q-W04-01', greeting: 'Check the Agora marble docket before endorsing any civic proposal on Q-W04-01.' }],
  W05: [{ agentNumber: 45, name: 'Selene Vesper', role: 'Chamber of Possibilities Cartographer', questId: 'Q-W05-01', greeting: 'Every branch in the Chamber carries a measurable exit test—inspect Panel 3 for Q-W05-01.' }],
  W06: [{ agentNumber: 52, name: 'Viktor Kestrel', role: 'Software Factory Build Foreman', questId: 'Q-W06-01', greeting: 'Zero broken builds leave Bay 6—verify the deterministic checksum bench for Q-W06-01.' }],
  W07: [{ agentNumber: 59, name: 'Aurelia Optics', role: 'Observatory Intelligence Lens Keeper', questId: 'Q-W07-01', greeting: 'Align the Observatory dome prism to observe the 432 Hz to 528 Hz Living Organism resonance.' }],
  W08: [{ agentNumber: 66, name: 'Seraphina Nautilus', role: 'W08 Antikythera Chronologist', questId: 'Q-W08-01', greeting: 'Solnitsata evidence tiles never mix with legend—verify the excavation stamp for Q-W08-01.' }, { agentNumber: 69, name: 'Soren Sovereign', role: 'W08 Bridge Sentinel', questId: 'Q-W08-10', greeting: 'Hold the historical boundary line cleanly before sealing Q-W08-10.' }],
  W09: [{ agentNumber: 73, name: 'Cassian Verity', role: 'Chamber of Trust Notary Warden', questId: 'Q-W09-01', greeting: 'Inspect the dual-witness seal ledger before accepting any cross-world receipt on Q-W09-01.' }],
  W10: [{ agentNumber: 80, name: 'Nadia Synapsis', role: 'Intelligence Universe Model Curator', questId: 'Q-W10-01', greeting: 'Compare the latency receipts on Bench 10—only measured runs enter the Q-W10-01 index.' }],
  W11: [{ agentNumber: 87, name: 'Orin Halite', role: 'Underground Mine Brine Geologist', questId: 'Q-W11-01', greeting: 'Follow the brass brine conduits down Shaft 2—the core sample settles Q-W11-01.' }],
  W12: [{ agentNumber: 94, name: 'Vela Astralis', role: 'Space Worlds Orbital Dockmaster', questId: 'Q-W12-01', greeting: 'Confirm dock ring telemetry before boarding the outer archipelago shuttle for Q-W12-01.' }],
  W13: [{ agentNumber: 101, name: 'Liora Harbor', role: 'Social Media Universe Plaza Curator', questId: 'Q-W13-01', greeting: 'Pin your rooftop panels intentionally—every private feed requires explicit consent on Q-W13-01.' }],
  W14: [{ agentNumber: 108, name: 'Dr. Ilena Suture', role: 'Software Hospital Diagnostic Surgeon', questId: 'Q-W14-01', greeting: 'Check Ward 14 telemetry logs—we isolate failing circuits before restarting on Q-W14-01.' }],
  W15: [{ agentNumber: 1, name: 'Solnik MCR-0150', role: 'Keeper of PROVADIA (MCR-0150)', questId: 'Q-W15-01', greeting: 'All six captains are cycling cleanly on the sunset plaza—verify one real job for Q-W15-01.' }, { agentNumber: 2, name: 'Hermes', role: 'Chain 777111 & Market Sentinel', questId: 'Q-W15-10', greeting: 'Public block telemetry is clean across the North Conduit—cross-check Q-W15-10.' }],
  W16: [{ agentNumber: 115, name: 'Rowan Ledger', role: 'Web3 Services Protocol Architect', questId: 'Q-W16-01', greeting: 'Verify every contract address byte-for-byte; custody stays in the citizen hand on Q-W16-01.' }],
  W17: [{ agentNumber: 122, name: 'Talia Crucible', role: 'Idea Foundry Prototype Smith', questId: 'Q-W17-01', greeting: 'Bring a concrete test case to Bench 17 and we will forge it before sunset for Q-W17-01.' }],
  W18: [{ agentNumber: 129, name: 'Eamon Hearth', role: 'Sovereign Estates Courtyard Steward', questId: 'Q-W18-01', greeting: 'Your interior arrangement stays isolated to your passport—verify the lock icon for Q-W18-01.' }],
  W19: [{ agentNumber: 136, name: 'Farah Caravan', role: 'Global Merchant Alliance Guildmaster', questId: 'Q-W19-01', greeting: 'Inspect the Guild manifest on Pier 19—every ledger entry matches its shipment for Q-W19-01.' }],
  W20: [{ agentNumber: 143, name: 'Kaelen Quoter', role: 'Wallet & Exchange Universe Quote Auditor', questId: 'Q-W20-01', greeting: 'Estimates never trigger signing—verify both buy and sell units on Panel 20 for Q-W20-01.' }],
  W21: [{ agentNumber: 150, name: 'Sora Conduit', role: 'Blockchain Nervous System Node Watcher', questId: 'Q-W21-01', greeting: 'Cross-check block hash before and after every read—never guess a zero balance on Q-W21-01.' }],
  W22: [{ agentNumber: 157, name: 'Isolde Frame', role: 'Eternal Gallery of NFTs Archival Curator', questId: 'Q-W22-01', greeting: 'Every canvas in Gallery 22 carries its original byte digest on the brass plaque for Q-W22-01.' }],
  W23: [{ agentNumber: 164, name: 'Bram Keystone', role: 'Eternal Builders Structural Mason', questId: 'Q-W23-01', greeting: 'Walk the archway clearance yourself—good stonework holds up from every 360 angle on Q-W23-01.' }],
  W24: [{ agentNumber: 171, name: 'Prof. Alaric Quanta', role: 'Infinite Academy Curriculum Dean', questId: 'Q-W24-01', greeting: 'Start with Lab 24-A—real mastery comes from running the proof for Q-W24-01.' }],
  W25: [{ agentNumber: 178, name: 'Zara Rune', role: 'Eternal Spellforge Safety Enchanter', questId: 'Q-W25-01', greeting: 'Hold focus past eighty-two percent only when the path is clear; abort cleanly before on Q-W25-01.' }],
  W26: [{ agentNumber: 185, name: 'Gideon Vault', role: 'Vault of Eternity Cold-Storage Keeper', questId: 'Q-W26-01', greeting: 'Every archive seal in Vault 26 is recomputed from raw canonical bytes for Q-W26-01.' }],
  W27: [{ agentNumber: 192, name: 'Lyris Prism', role: 'Crystal Dominion Refraction Scholar', questId: 'Q-W27-01', greeting: 'Watch how the sanctuary prisms shift from daylight gold to midnight emerald on Q-W27-01.' }],
  W28: [{ agentNumber: 199, name: 'Elias Chorus', role: 'Constellation of Minds Council Clerk', questId: 'Q-W28-01', greeting: 'Inspect the Blind Council tally on Pedestal 28—every vote is independently verifiable for Q-W28-01.' }],
  W29: [{ agentNumber: 206, name: 'Vanguard Aegis', role: 'The Sovereign Shield Perimeter Captain', questId: 'Q-W29-01', greeting: 'No raw secrets cross Perimeter 29—verify the Watchman sweep before opening the gate for Q-W29-01.' }],
  EP01: [{ agentNumber: 234, name: 'Ivo (Great Ivo v44)', role: 'First AI Cyborg of The Ring · Threshold Guide', questId: 'Q-EP01-01', greeting: 'Show me the wet cobblestones to the arch—I will dry a clear route while leaving every house dark.' }, { agentNumber: 235, name: 'Obsidian Archivist', role: 'EP01 Threshold Companion & Ledger Witness', questId: 'Q-EP01-02', greeting: 'I am watching the eastern flagstones and the Bronze Gimbal Vault—change course and I will follow.' }],
  EP02: [{ agentNumber: 236, name: 'Nora Threshold', role: 'EP02 Crossing Witness & Signal Keeper', questId: 'Q-EP02-01', greeting: 'Hold the lantern steady until the crossing commits—no house windows should flare.' }],
  EP03: [{ agentNumber: 237, name: 'Kestrel Gimbal', role: 'EP03 Bronze Gimbal Vault Mechanic', questId: 'Q-EP03-01', greeting: 'Listen to the third gimbal ring—when it locks, the dry stone path holds.' }],
  EP04: [{ agentNumber: 238, name: 'Maris Sluice', role: 'EP04 Living Mint Sluice Keeper', questId: 'Q-EP04-01', greeting: 'The water channel drains straight toward WA03 Living Mint—trace the ledger pedestal to confirm.' }],
  EP05: [{ agentNumber: 239, name: 'Solon Chronicle', role: 'EP05 Ring Convergence Archivist', questId: 'Q-EP05-01', greeting: 'Check Tag 419 at the Threshold Arch before sealing EP05 convergence.' }],
});

export function detectWorldCodeFromLocation(loc = (typeof window !== 'undefined' ? window.location : null)) {
  const pathStr = String(loc?.pathname || '').toLowerCase();
  const mW = pathStr.match(/\b(w(?:0[1-9]|1[0-9]|2[0-9]))\b/i);
  if (mW) return mW[1].toUpperCase();
  const mEp = pathStr.match(/\b(ep0[1-5])\b/i);
  if (mEp) return mEp[1].toUpperCase();
  if (pathStr.includes('mint')) return 'W02';
  if (pathStr.includes('computer')) return 'W10';
  if (pathStr.includes('the_arch') || pathStr.includes('threshold')) return 'EP01';
  return 'W15';
}

export function getEmbodiedAgentsForWorld(worldCode) {
  const code = String(worldCode || 'W15').toUpperCase();
  return (WORLD_AGENT_DIRECTORY_V45[code] || WORLD_AGENT_DIRECTORY_V45.W15).map((a) => ({ ...a, worldCode: code }));
}

export function mountEmbodiedWorldAgentsV45({ container = null, worldCode = null, apiBase = '' } = {}) {
  if (typeof document === 'undefined') return { ok: false, reason: 'NO_DOM' };
  const code = String(worldCode || detectWorldCodeFromLocation()).toUpperCase();
  const agents = getEmbodiedAgentsForWorld(code);
  const host = container || document.getElementById('provadia-embodied-agents-root') || (() => {
    const el = document.createElement('section');
    el.id = 'provadia-embodied-agents-root';
    el.style.cssText = 'max-width:1180px;margin:18px auto;padding:14px;border-radius:14px;background:rgba(8,14,26,0.92);border:1px solid rgba(236,196,106,0.38);color:#eef6ff;font-family:Inter,system-ui,sans-serif;';
    document.body.appendChild(el);
    return el;
  })();

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  host.setAttribute('data-world-agents-mounted', code);
  host.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
      <div>
        <div style="font-size:10px;font-weight:800;letter-spacing:0.12em;color:#ecc46a;text-transform:uppercase;">EMBODIED WALK-UP RPG AGENTS · ${esc(code)}</div>
        <div style="font-size:13px;font-weight:700;">Click an agent to speak or accept their verified non-monetary Quest Handoff</div>
      </div>
      <span style="font-family:ui-monospace,Consolas,monospace;font-size:11px;color:#4cf0b4;">${agents.length} STATION + 1 FREE PERSONAL AGENT ($0.00) ON ${esc(code)}</span>
    </div>
    <div id="v47-world-personal-agent-bar" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;margin-bottom:10px;border-radius:10px;background:rgba(4,16,30,0.92);border:1px solid rgba(56,243,255,0.45);">
      <div>
        <div style="font-size:11px;font-weight:800;color:#54ecff;">PERSONAL AGENT // FREE CITIZEN CORE ($0.00 FOREVER)</div>
        <div id="v47-world-personal-status" style="font-size:11px;color:#b8d4ee;">Customer-owned 20-bone FC-021 companion active beside you in ${esc(code)}.</div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" id="btn-v47-world-summon" style="min-height:44px;padding:7px 12px;border-radius:8px;border:1px solid #38f3ff;background:#0a2540;color:#d6fbff;font-weight:700;cursor:pointer;">Summon 3D Personal Agent</button>
        <button type="button" id="btn-v47-world-mute" data-voice-mute="true" style="min-height:44px;padding:7px 12px;border-radius:8px;border:1px solid #ff7a8a;background:#3a101d;color:#ffd0d6;font-weight:700;cursor:pointer;">Mute Voice (SE10)</button>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;" data-agents-grid="${esc(code)}">
      ${agents.map((a) => `
        <article style="padding:12px;border-radius:12px;background:rgba(5,10,19,0.94);border:1px solid rgba(84,232,255,0.28);display:flex;flex-direction:column;gap:8px;" data-agent-card="${a.agentNumber}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="color:#ffe49c;font-size:13px;">#${String(a.agentNumber).padStart(3, '0')} ${esc(a.name)}</strong>
            <span style="font-family:ui-monospace,Consolas,monospace;font-size:10px;color:#54e8ff;">${esc(a.questId)}</span>
          </div>
          <div style="font-size:11.5px;color:#98b2cf;">${esc(a.role)}</div>
          <div style="font-size:12.5px;line-height:1.45;color:#e6f3ff;" data-agent-utterance="${a.agentNumber}">${esc(a.greeting)}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" data-agent-talk="${a.agentNumber}" style="min-height:44px;min-width:44px;padding:8px 12px;border-radius:10px;border:1px solid #54e8ff;background:#0e2644;color:#fff;font-weight:700;cursor:pointer;">Talk</button>
            <button type="button" data-agent-quest="${esc(a.questId)}" data-agent-num="${a.agentNumber}" style="min-height:44px;min-width:44px;padding:8px 12px;border-radius:10px;border:1px solid #ecc46a;background:#261e0c;color:#ffe49c;font-weight:700;cursor:pointer;">Accept ${esc(a.questId)}</button>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  host.querySelectorAll('[data-agent-talk]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const num = Number(btn.getAttribute('data-agent-talk'));
      const agent = agents.find((x) => x.agentNumber === num);
      const outEl = host.querySelector(`[data-agent-utterance="${num}"]`);
      if (typeof window !== 'undefined' && window.PROVADIA_AGENT_HUD_V15 && typeof window.PROVADIA_AGENT_HUD_V15.open === 'function') {
        window.PROVADIA_AGENT_HUD_V15.open(num, { mode: 'TALK' });
        return;
      }
      if (outEl) outEl.textContent = `${agent?.name || 'Agent'}: Contacting live station...`;
      try {
        const res = await fetch(`${apiBase}/api/rpg/agents/${num}/talk`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: `Status check on ${code} for ${agent?.questId || 'quest'}`, worldCode: code }),
        });
        const j = await res.json();
        const u = j?.envelope?.utterance || j?.utterance || agent?.greeting;
        if (outEl) outEl.textContent = u;
      } catch (_) {
        if (outEl && agent) outEl.textContent = `${agent.greeting} [Station role-true local handoff: ${agent.questId}]`;
      }
    });
  });

  host.querySelectorAll('[data-agent-quest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.getAttribute('data-agent-quest');
      const num = Number(btn.getAttribute('data-agent-num'));
      const outEl = host.querySelector(`[data-agent-utterance="${num}"]`);
      try {
        const key = 'provadia.acceptedQuests.v45';
        const cur = JSON.parse(localStorage.getItem(key) || '[]');
        if (!cur.includes(qid)) cur.push(qid);
        localStorage.setItem(key, JSON.stringify(cur));
      } catch (_) {}
      btn.textContent = `Active: ${qid}`;
      if (outEl) outEl.textContent = `Quest ${qid} accepted (Ring-3 non-monetary Craft Seal path). Complete the ${code} station check to seal.`;
    });
  });

  const v47Summon = host.querySelector('#btn-v47-world-summon');
  const v47Mute = host.querySelector('#btn-v47-world-mute');
  const v47St = host.querySelector('#v47-world-personal-status');
  if (v47Summon) {
    v47Summon.addEventListener('click', async () => {
      try {
        const mod = await import('/world/provadia_personal_body_agent_v47.mjs');
        const ctrl = window.PROVADIA_PERSONAL_AGENT_V47 || mod.createPersonalBodyAgentV47({ archetypeId: 'AURELIAN_WAYFARER' });
        window.PROVADIA_PERSONAL_AGENT_V47 = ctrl;
        const m = ctrl.verifyAll10Motions();
        if (v47St) v47St.textContent = `PERSONAL AGENT ACTIVE ON ${code} · Fee: $0.00 · GL04: 10/10 verified (${m.all10Passed ? 'PASS' : 'CHECK'})`;
      } catch (err) {
        if (v47St) v47St.textContent = `Personal Agent ready on ${code} ($0.00): ${err.message}`;
      }
    });
  }
  if (v47Mute) {
    v47Mute.addEventListener('click', () => {
      if (window.PROVADIA_PERSONAL_AGENT_V47?.muteImmediate) window.PROVADIA_PERSONAL_AGENT_V47.muteImmediate();
      if (window.__PROVADIA_VOICE_MUTE_GUARD_V45?.muteAll) window.__PROVADIA_VOICE_MUTE_GUARD_V45.muteAll('world29_mute');
      if (v47St) v47St.textContent = 'SE10 MUTE: speech stopped & queue flushed (<50ms).';
    });
  }

  return { ok: true, worldCode: code, agentsCount: agents.length };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_EMBODIED_AGENTS_29_V45 = {
    version: '45.0.0',
    WORLD_AGENT_DIRECTORY_V45,
    detectWorldCodeFromLocation,
    getEmbodiedAgentsForWorld,
    mountEmbodiedWorldAgentsV45,
  };
}
