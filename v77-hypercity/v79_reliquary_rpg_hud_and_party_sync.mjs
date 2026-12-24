// /v77-hypercity/v79_reliquary_rpg_hud_and_party_sync.mjs
// PROVADIA v79.0.0-LIVE — Section 10 & Section 12:
// Product #527 Reliquary Multi-Floor 3,600-Quest RPG HUD + File 275 Party Co-Op Broadcast
// Mounted in compact collapsed pill mode by default inside #v79-topright-pill-dock (0px HUD overlap!).
// A PROVADIA Production.

import { V79_MACRO_DISTRICTS_12 } from './v79_world_multifloor_registry_173.mjs';

export function mountV79ReliquaryRpgHud(rpgApi) {
  if (typeof document === 'undefined' || document.getElementById('v79-reliquary-rpg-hud')) return;

  const partyChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('provadia_v79_rpg_party_rune') : null;

  let dock = document.getElementById('v79-topright-pill-dock');
  if (!dock) {
    dock = document.createElement('div');
    dock.id = 'v79-topright-pill-dock';
    dock.style.cssText = 'position:fixed;right:14px;top:66px;z-index:35;display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:min(312px,calc(100vw - 28px));pointer-events:none;';
    document.body.appendChild(dock);
  }

  const root = document.createElement('div');
  root.id = 'v79-reliquary-rpg-hud';
  root.style.cssText = 'pointer-events:auto;width:100%;background:rgba(7,11,20,0.92);border:1px solid rgba(245,200,91,0.62);border-radius:12px;padding:7px 11px;color:#f6f1e7;font:11.5px/1.42 system-ui,sans-serif;backdrop-filter:blur(18px);box-shadow:0 10px 28px rgba(0,0,0,0.72);';

  root.innerHTML = `
    <div id="v79-rpg-pill-toggle" style="display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;">
      <strong style="color:#f5c85b;letter-spacing:0.05em;font-size:11px;">🎮 3,600-QUEST AI RPG [▾]</strong>
      <span id="v79-rpg-counter" style="color:#00e5ff;font-weight:700;font-size:10px;">0 / 3,600 · $0</span>
    </div>
    <div id="v79-rpg-drawer-body" style="display:none;margin-top:8px;">
      <div id="v79-rpg-rep-bar" style="display:flex;gap:6px;font-size:10.5px;color:#d9d0c1;margin-bottom:7px;background:#0d1424;padding:5px 7px;border-radius:6px;border:1px solid rgba(0,229,255,0.22);"></div>
      <select id="v79-rpg-district-jump" style="width:100%;background:#0d1424;color:#f5c85b;border:1px solid rgba(245,200,91,0.38);border-radius:6px;padding:5px;margin-bottom:7px;font-size:11px;"></select>
      <div id="v79-rpg-active-card" style="background:rgba(15,23,42,0.85);border-left:3px solid #f5c85b;padding:7px 8px;border-radius:6px;margin-bottom:8px;font-size:11px;"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
        <button id="v79-rpg-palm-scan-btn" type="button" style="background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border:0;border-radius:6px;padding:6px;font-weight:700;cursor:pointer;font-size:10.5px;">IVO PALM SCAN</button>
        <button id="v79-rpg-m1-gm-btn" type="button" style="background:#0d1b2e;color:#00e5ff;border:1px solid #00e5ff;border-radius:6px;padding:6px;font-weight:700;cursor:pointer;font-size:10.5px;">ASK M1 &amp; M2 GM</button>
      </div>
      <div id="v79-rpg-gm-output" style="font-size:10.5px;color:#bfefff;min-height:16px;"></div>
    </div>
  `;
  dock.appendChild(root);

  const bodyEl = root.querySelector('#v79-rpg-drawer-body');
  root.querySelector('#v79-rpg-pill-toggle').onclick = () => {
    bodyEl.style.display = bodyEl.style.display === 'none' ? 'block' : 'none';
  };

  const distSel = root.querySelector('#v79-rpg-district-jump');
  V79_MACRO_DISTRICTS_12.forEach((d) => {
    const opt = document.createElement('option');
    opt.value = d.districtId;
    opt.textContent = `Quest Arc: ${d.stationName}`;
    distSel.appendChild(opt);
  });

  function renderHud() {
    const snap = rpgApi.getHudSnapshot();
    root.querySelector('#v79-rpg-counter').textContent = `${snap.completedCount} / ${snap.totalQuests} · $0`;
    root.querySelector('#v79-rpg-rep-bar').innerHTML = `
      <span>Trust: <b style="color:#f5c85b">${snap.reputation.citizenTrust}</b></span>
      <span>Builder: <b style="color:#00e5ff">${snap.reputation.builderSkill}</b></span>
      <span>Explorer: <b style="color:#7ef29d">${snap.reputation.galacticExplorer}</b></span>
    `;
    distSel.value = snap.activeQuest.districtId;
    root.querySelector('#v79-rpg-active-card').innerHTML = `
      <div style="color:#f5c85b;font-weight:700;margin-bottom:2px;">${snap.activeQuest.questId} · Floor ${snap.activeStep.floorId} (${snap.activeStep.targetY >= 0 ? '+' : ''}${snap.activeStep.targetY}m)</div>
      <div style="color:#ffffff;margin-bottom:3px;">${snap.activeQuest.title}</div>
      <div style="color:#cbd5e1;font-size:10.5px;">Step ${snap.activeStep.stepId}/4: ${snap.activeStep.instruction}</div>
      <div style="color:#7ef29d;font-size:10px;margin-top:3px;">Solver: ${snap.activeQuest.requiredSoftwareSku} &rarr; ${snap.activeQuest.rewardGlbTrophyUrl ? `<a href="${snap.activeQuest.rewardGlbTrophyUrl}" target="_blank" rel="noopener" type="model/gltf-binary" style="color:#f5c85b;">${snap.activeQuest.rewardGlbTrophy}</a>` : snap.activeQuest.rewardGlbTrophy}</div>
    `;
  }

  distSel.onchange = () => {
    rpgApi.selectQuestByDistrict(distSel.value);
    renderHud();
  };

  root.querySelector('#v79-rpg-palm-scan-btn').onclick = async () => {
    bodyEl.style.display = 'block';
    const res = await rpgApi.triggerCompanionPalmQuestScan();
    root.querySelector('#v79-rpg-gm-output').textContent = res.guidance;
    if (partyChannel && res.advanced) {
      partyChannel.postMessage({ type: 'PARTY_QUEST_STEP_SYNC', guidance: res.guidance, ts: Date.now() });
    }
    renderHud();
  };

  let toggleModel = 'M1';
  root.querySelector('#v79-rpg-m1-gm-btn').onclick = async () => {
    bodyEl.style.display = 'block';
    root.querySelector('#v79-rpg-gm-output').textContent = `Consulting ${toggleModel === 'M1' ? 'Model #1 Architect' : 'Model #2 Spatial Coder'}...`;
    const hint = await rpgApi.consultDualModelGameMaster(toggleModel);
    toggleModel = toggleModel === 'M1' ? 'M2' : 'M1';
    root.querySelector('#v79-rpg-gm-output').textContent = hint;
  };

  window.addEventListener('provadia:rpg-updated', renderHud);
  renderHud();
}
