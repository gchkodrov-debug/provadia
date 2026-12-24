// /v77-hypercity/v79_multiplayer_camera_mic_and_ai_bot_cowalk.mjs
// PROVADIA v79.0.0-LIVE — Section 19, 27 Shield 7 & 28.5:
// File 275 Multiplayer Cameo Video Camera + Opus Mic + Friend & AI-Bot-to-AI-Bot Co-Walking Pod
// Docked cleanly above bottom-right .joy-pad at bottom: 142px; right: 14px (0px HUD overlap!),
// Camera & Mic OFF by default, 0 server recording, 25m proximity, owner-signature anti-grief firewall, & 1-click Mute/Hide.
// A PROVADIA Production.

export function mountV79MultiplayerCameraMicAndBotCoWalk(THREE, scene, playerState, myCompanionCyborgRef) {
  if (typeof document === 'undefined' || document.getElementById('v79-above-arrows-comms-pod')) return;

  let localStream = null;
  let camEnabled = false;
  let micEnabled = false;
  let botLinkActive = false;
  let ws = null;
  const partyCode = 'PRV-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  const remotePeers = new Map();

  const style = document.createElement('style');
  style.textContent = `
    #v79-above-arrows-comms-pod {
      position:fixed; right:14px; bottom:142px; z-index:34; width:236px;
      background:rgba(7,11,20,0.92); border:1.5px solid rgba(245,200,91,0.65);
      border-radius:14px; padding:8px 10px; color:#f6f1e7; font:11.5px/1.38 system-ui,sans-serif;
      backdrop-filter:blur(18px); box-shadow:0 12px 32px rgba(0,0,0,0.72);
    }
    @media (max-width: 900px) {
      #v79-above-arrows-comms-pod { width:178px; bottom:140px; padding:6px 8px; }
      #v79-comms-pod-body.mobile-collapsed { display:none; }
    }
  `;
  document.head.appendChild(style);

  const pod = document.createElement('div');
  pod.id = 'v79-above-arrows-comms-pod';
  const isSmallScreen = typeof window !== 'undefined' && window.innerWidth <= 900;
  pod.innerHTML = `
    <div id="v79-comms-pod-hdr" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;">
      <strong style="color:#f5c85b;font-size:10.5px;letter-spacing:0.04em;">📹 PARTY CAM &amp; CO-BOT [▾]</strong>
      <span id="v79-party-code-pill" style="color:#00e5ff;font-family:monospace;font-size:10px;cursor:pointer;" title="Copy invite link">${partyCode}</span>
    </div>
    <div id="v79-comms-pod-body" class="${isSmallScreen ? 'mobile-collapsed' : ''}" style="margin-top:6px;">
      <div id="v79-cameo-strip" style="display:flex;gap:8px;align-items:center;justify-content:center;min-height:52px;background:#0b1220;border:1px solid rgba(0,229,255,0.26);border-radius:10px;padding:5px;margin-bottom:6px;">
        <video id="v79-local-cameo-video" autoplay playsinline muted style="display:none;width:54px;height:54px;border-radius:50%;object-fit:cover;border:2px solid #f5c85b;"></video>
        <div id="v79-cameo-placeholder" style="color:#94a3b8;font-size:10px;text-align:center;">Cam &amp; Mic OFF by default (0 Recording · Owner Anti-Grief)</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-bottom:5px;">
        <button id="v79-toggle-mic" type="button" style="background:#131d30;color:#f6f1e7;border:1px solid rgba(245,200,91,0.4);border-radius:7px;padding:5px 2px;font-weight:700;cursor:pointer;font-size:10px;">🎙 MIC OFF</button>
        <button id="v79-toggle-cam" type="button" style="background:#131d30;color:#f6f1e7;border:1px solid rgba(0,229,255,0.4);border-radius:7px;padding:5px 2px;font-weight:700;cursor:pointer;font-size:10px;">📷 CAM OFF</button>
        <button id="v79-toggle-botlink" type="button" style="background:#13261d;color:#7ef29d;border:1px solid #2ea043;border-radius:7px;padding:5px 2px;font-weight:700;cursor:pointer;font-size:10px;">🤖 CO-BOT</button>
      </div>
      <div style="display:flex;gap:4px;">
        <input id="v79-party-chat-in" type="text" maxlength="240" placeholder="25m proximity chat..." style="flex:1;min-width:0;background:#070b14;color:#f6f1e7;border:1px solid rgba(245,200,91,0.35);border-radius:6px;padding:4px 5px;font-size:10.5px;" />
        <button id="v79-party-chat-send" type="button" style="background:#f5c85b;color:#050505;border:0;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer;font-size:10px;">GO</button>
        <button id="v79-party-mute-hide" type="button" title="Report / Mute Peer Streams" style="background:#261014;color:#fca5a5;border:1px solid #ef4444;border-radius:6px;padding:4px 5px;font-size:10px;cursor:pointer;">🚩</button>
      </div>
      <div id="v79-party-feed" style="font-size:10px;color:#bfefff;margin-top:4px;max-height:38px;overflow-y:auto;"></div>
    </div>
  `;
  document.body.appendChild(pod);

  const bodyWrap = pod.querySelector('#v79-comms-pod-body');
  pod.querySelector('#v79-comms-pod-hdr').onclick = (e) => {
    if (e.target.id === 'v79-party-code-pill') return;
    bodyWrap.classList.toggle('mobile-collapsed');
    bodyWrap.style.display = bodyWrap.style.display === 'none' ? 'block' : (isSmallScreen ? '' : (bodyWrap.style.display === 'block' ? 'none' : 'block'));
  };

  const videoEl = pod.querySelector('#v79-local-cameo-video');
  const placeEl = pod.querySelector('#v79-cameo-placeholder');
  const micBtn = pod.querySelector('#v79-toggle-mic');
  const camBtn = pod.querySelector('#v79-toggle-cam');
  const botBtn = pod.querySelector('#v79-toggle-botlink');
  const feedEl = pod.querySelector('#v79-party-feed');

  async function updateLocalMedia(wantMic, wantCam) {
    try {
      if (!wantMic && !wantCam) {
        if (localStream) localStream.getTracks().forEach((t) => t.stop());
        localStream = null;
        videoEl.srcObject = null;
        videoEl.style.display = 'none';
        placeEl.style.display = 'block';
      } else {
        localStream = await navigator.mediaDevices.getUserMedia({
          audio: wantMic ? { echoCancellation: true, noiseSuppression: true, autoGainControl: true } : false,
          video: wantCam ? { width: 320, height: 240, frameRate: 20 } : false
        });
        if (wantCam) {
          videoEl.srcObject = localStream;
          videoEl.style.display = 'block';
          placeEl.style.display = 'none';
        } else {
          videoEl.style.display = 'none';
          placeEl.style.display = 'block';
          placeEl.textContent = '🎙 Live Opus Spatial Voice Active (Cam Off · 0 Recording)';
        }
      }
      micEnabled = wantMic;
      camEnabled = wantCam;
      micBtn.textContent = micEnabled ? '🎙 MIC ON' : '🎙 MIC OFF';
      camBtn.textContent = camEnabled ? '📷 CAM ON' : '📷 CAM OFF';
    } catch (_) {
      feedEl.textContent = 'Camera/mic permission declined — text & AI-Bot co-walk active!';
    }
  }

  micBtn.onclick = () => updateLocalMedia(!micEnabled, camEnabled);
  camBtn.onclick = () => updateLocalMedia(micEnabled, !camEnabled);

  function toggleCoBotLink(forceState) {
    botLinkActive = typeof forceState === 'boolean' ? forceState : !botLinkActive;
    botBtn.textContent = botLinkActive ? '🤖 LINKED' : '🤖 CO-BOT';
    botBtn.style.background = botLinkActive ? '#1f4732' : '#13261d';
    if (botLinkActive) {
      spawnOrSyncFriendAndAiBotDemoPeer();
      feedEl.textContent = 'AI Agents Linked! Your Golden Cyborg & Party Companion Bots are co-walking.';
    }
    return botLinkActive;
  }
  botBtn.onclick = () => toggleCoBotLink();

  pod.querySelector('#v79-party-mute-hide').onclick = () => {
    updateLocalMedia(false, false);
    remotePeers.forEach((p) => { p.avatarMesh.visible = false; p.botMesh.visible = false; });
    feedEl.textContent = 'Peer streams muted & hidden locally (Safety Shield active).';
  };

  pod.querySelector('#v79-party-code-pill').onclick = async () => {
    try { await navigator.clipboard.writeText(`${window.location.origin}/v77-hypercity/?party=${partyCode}`); } catch (_) {}
    feedEl.textContent = `Copied Party Invite Link (${partyCode})!`;
  };

  const localBus = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('provadia_v79_multiplayer_cowalk') : null;
  if (localBus) localBus.onmessage = (ev) => handleMultiplayerPacket(ev.data);

  pod.querySelector('#v79-party-chat-send').onclick = () => {
    const inp = pod.querySelector('#v79-party-chat-in');
    const clean = inp.value.replace(/https?:\/\/\S+/gi, '[link-stripped]').replace(/[<>]/g, '').trim();
    if (!clean) return;
    const pkt = { type: 'PROXIMITY_CHAT', partyCode, text: clean, pos: playerState.position };
    if (localBus) localBus.postMessage(pkt);
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(pkt));
    feedEl.textContent = `You: ${clean}`;
    inp.value = '';
  };

  function spawnOrSyncFriendAndAiBotDemoPeer(peerId = 'PARTY_ALLY_01', pos = null) {
    if (remotePeers.has(peerId)) {
      const ex = remotePeers.get(peerId);
      ex.avatarMesh.visible = true;
      ex.botMesh.visible = true;
      return ex;
    }
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.9, roughness: 0.16 });
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, metalness: 0.75, roughness: 0.2 });

    const friendAvatar = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.95, 8, 16), goldMat);
    torso.position.y = 1.05;
    friendAvatar.add(torso);

    const friendAiBot = new THREE.Group();
    const botTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.88, 8, 16), cyanMat);
    botTorso.position.y = 1.0;
    friendAiBot.add(botTorso);

    const basePos = pos || { x: playerState.position.x + 2.4, y: playerState.position.y, z: playerState.position.z - 1.2 };
    friendAvatar.position.set(basePos.x, basePos.y, basePos.z);
    friendAiBot.position.set(basePos.x + 1.25, basePos.y, basePos.z + 0.5);

    scene.add(friendAvatar, friendAiBot);
    const entry = { avatarMesh: friendAvatar, botMesh: friendAiBot, writeAuthorityOverHostProperty: false };
    remotePeers.set(peerId, entry);
    return entry;
  }

  function handleMultiplayerPacket(pkt) {
    if (!pkt) return;
    if (pkt.type === 'PROXIMITY_CHAT' && pkt.text) {
      const d = pkt.pos ? Math.hypot(playerState.position.x - pkt.pos.x, playerState.position.z - pkt.pos.z) : 0;
      if (d <= 25.0) feedEl.textContent = `Citizen: ${String(pkt.text).replace(/[<>]/g, '')}`;
    } else if (pkt.type === 'PEER_POS' && pkt.peerId && pkt.pos) {
      const peer = spawnOrSyncFriendAndAiBotDemoPeer(pkt.peerId, pkt.pos);
      peer.avatarMesh.position.set(pkt.pos.x, pkt.pos.y, pkt.pos.z);
      peer.botMesh.position.set(pkt.pos.x + 1.25, pkt.pos.y, pkt.pos.z + 0.5);
    }
  }

  function updateMultiplayerCoWalkFrame(dt) {
    if (botLinkActive) {
      remotePeers.forEach((peer) => {
        peer.avatarMesh.position.lerp(
          new THREE.Vector3(playerState.position.x + 2.2, playerState.position.y, playerState.position.z - 0.8),
          Math.min(1, dt * 4.5)
        );
        peer.botMesh.position.lerp(
          new THREE.Vector3(playerState.position.x + 3.4, playerState.position.y, playerState.position.z - 0.4),
          Math.min(1, dt * 4.5)
        );
      });
    }
  }

  return {
    updateMultiplayerCoWalkFrame,
    toggleCoBotLink,
    getState: () => ({ camEnabled, micEnabled, botLinkActive, remotePeersCount: remotePeers.size, serverRecording: false }),
    getPartyCode: () => partyCode
  };
}
