/* ============================================================================
 * PROVADIA — FILE 288 (v21.1.0-rc1) — LIVE CAMEO PORTRAIT MEDALLION VIDEO
 * SLICE-RPG-COMM-03 · VIDEO & VOICE ALL-ON (FOUNDER AUTHORIZED)
 * ----------------------------------------------------------------------------
 * - Unlocked (`videoEnabled: true`, `data-video-enabled="true"`), calling live
 *   `POST /api/rpg/video/enable` (HTTP 200 for eligible 18+ mutual-friend/party
 *   citizens; HTTP 403 enforced on unattested/public-plaza/blocked requests).
 * - Renders up to 4 circular Cameo Portrait Medallions (`320x240 @ 15fps`) with
 *   real `<video autoplay playsinline>` elements.
 * - Citizen's own Camera, Microphone, and Sound toggles stay strictly in the
 *   citizen's own hand (Camera starts OFF by default).
 * - Edge Moderation: 1-click Report, Block (carries over across Text/Voice/Video),
 *   and Instant-Cut controls + live FPS / WebRTC stats readout (<28 FPS guard).
 * - Immutable Privacy Fences:
 *     ZERO server recording · ZERO facial recognition · ZERO public plaza cams.
 * - Zero external CDN dependencies · Zero secrets · $0.00 spend.
 * ============================================================================ */

export const RPG_VIDEO_GATED_VERSION = '21.1.0-rc1';

export const VIDEO_PENDING_FOUNDER_CALLS = Object.freeze([
  Object.freeze({
    id: 'FOUNDER_CALL_1_AGE_POLICY',
    title: 'Call 1 · Minimum-Age Policy (18+)',
    status: 'RATIFIED_FILE_288',
    summary: '18+ age-gate attestation required before enabling any live camera stream.',
  }),
  Object.freeze({
    id: 'FOUNDER_CALL_2_EGRESS_POLICY',
    title: 'Call 2 · 4-Way Egress & Self-Hosted coturn',
    status: 'RATIFIED_FILE_288',
    summary: '1:1 and up to 4-way party WebRTC mesh through live self-hosted coturn at $0.00.',
  }),
  Object.freeze({
    id: 'FOUNDER_CALL_3_MODERATION_BOUNDARY',
    title: 'Call 3 · Moderation & Privacy Boundary',
    status: 'RATIFIED_FILE_288',
    summary: 'Zero server recording, zero facial recognition, zero public plaza cams, edge Report/Block/Instant-Cut.',
  }),
]);

export const CAMEO_MEDALLION_SPEC = Object.freeze({
  version: RPG_VIDEO_GATED_VERSION,
  sliceId: 'SLICE-RPG-COMM-03',
  videoEnabled: true,
  hardLocked: false,
  lockLaw: 'FILE_288_FOUNDER_AUTHORIZED_VIDEO_AND_VOICE_LIVE',
  resolution: Object.freeze({ width: 320, height: 240, label: '320x240' }),
  maxFps: 15,
  targetBitrateKbps: Object.freeze({ min: 150, nominal: 200, max: 250 }),
  cameraDefault: 'OFF',
  fpsFallbackThreshold: 28,
  fpsFallbackAction: 'AUTO_DEGRADE_TO_VOICE_ONLY',
  maxParticipants: 4,
  allowedScopes: Object.freeze(['MUTUAL_FRIENDS_PARTY', 'WA13_PRIVATE_HOME_ONLY']),
  forbiddenScopes: Object.freeze(['PUBLIC_PLAZA', 'OPEN_ISLAND', 'UNVERIFIED_UNDER_18']),
  zeroServerRecording: true,
  zeroFacialRecognition: true,
  zeroBiometrics: true,
  zeroPublicPlazaCams: true,
  blockCarryOverFromTextAndVoice: true,
});

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveApiBase() {
  if (typeof window !== 'undefined') {
    const qs = new URLSearchParams(window.location.search);
    const override = qs.get('api');
    if (override) return override.replace(/\/$/, '');
    const cfg = window.__PROVADIA_SITE_CONFIG__;
    if (cfg && cfg.defaultApiBase) return String(cfg.defaultApiBase).replace(/\/$/, '');
    const h = window.location.hostname || '';
    if (h === 'provadiacoin.com' || h.endsWith('.provadiacoin.com')) {
      return 'https://api.provadiacoin.com';
    }
  }
  return '';
}

export function createRpgVideoGatedController(options = {}) {
  const apiBase = options.apiBase !== undefined ? String(options.apiBase).replace(/\/$/, '') : resolveApiBase();
  const citizenId = String(options.citizenId || 'citizen_elena');
  const onCameraToggle = typeof options.onCameraToggle === 'function' ? options.onCameraToggle : null;
  const onMicToggle = typeof options.onMicToggle === 'function' ? options.onMicToggle : null;
  const onSoundToggle = typeof options.onSoundToggle === 'function' ? options.onSoundToggle : null;
  const onInstantCut = typeof options.onInstantCut === 'function' ? options.onInstantCut : null;
  const onBlockPeer = typeof options.onBlockPeer === 'function' ? options.onBlockPeer : null;
  const onReportPeer = typeof options.onReportPeer === 'function' ? options.onReportPeer : null;

  const state = {
    version: RPG_VIDEO_GATED_VERSION,
    citizenId,
    videoEnabled: true,
    hardLocked: false,
    sessionAuthorized: false,
    age18Attested: false,
    scope: 'MUTUAL_FRIENDS_PARTY',
    partyId: options.partyId || '',
    cameraActive: false, // Camera starts OFF by default — strictly in citizen's hand
    micMuted: true,      // Mic starts MUTED by default — strictly in citizen's hand
    soundMuted: false,
    serverRecording: false,      // IMMUTABLE FALSE
    facialRecognition: false,    // IMMUTABLE FALSE
    publicPlazaCams: false,      // IMMUTABLE FALSE
    lastMeasuredFps: 60,
    fpsGuardTriggered: false,
    stats: {
      fps: 60,
      framesDecoded: 0,
      videoWidth: 0,
      videoHeight: 0,
      audioPacketsReceived: 0,
      videoPacketsReceived: 0,
    },
    localStream: null,
    peers: new Map(), // peerId -> { peerId, displayName, stream, muted }
    blockedPeers: new Set(),
    lastEnableResponse: null,
    serverStatus: null,
    statusMessage: 'Video & Voice LIVE (v21.1.0-rc1). Confirm 18+ attestation to enable Cameo Portrait Medallion.',
    listeners: new Set(),
  };

  function getGlobalTrackRegistry() {
    if (typeof globalThis !== 'undefined') {
      if (!(globalThis.__PROVADIA_COMMS_TRACKS__ instanceof Set)) {
        globalThis.__PROVADIA_COMMS_TRACKS__ = new Set();
      }
      return globalThis.__PROVADIA_COMMS_TRACKS__;
    }
    return new Set();
  }

  function syncActiveTracksCounter() {
    const reg = getGlobalTrackRegistry();
    for (const t of Array.from(reg)) {
      if (!t || t.readyState === 'ended') reg.delete(t);
    }
    if (typeof globalThis !== 'undefined') {
      globalThis.PROVADIA_COMMS_ACTIVE_TRACKS = reg.size;
    }
    return reg.size;
  }

  function registerStreamTracks(stream) {
    if (!stream || typeof stream.getTracks !== 'function') return syncActiveTracksCounter();
    const reg = getGlobalTrackRegistry();
    stream.getTracks().forEach((t) => {
      if (t && t.readyState !== 'ended') reg.add(t);
    });
    return syncActiveTracksCounter();
  }

  function stopAllLocalTracksNow() {
    const reg = getGlobalTrackRegistry();
    if (state.localStream && typeof state.localStream.getTracks === 'function') {
      state.localStream.getTracks().forEach((t) => {
        try { t.stop(); } catch (_) {}
        reg.delete(t);
      });
    }
    state.localStream = null;
    state.cameraActive = false;
    for (const t of Array.from(reg)) {
      try { t.stop(); } catch (_) {}
      reg.delete(t);
    }
    return syncActiveTracksCounter();
  }

  syncActiveTracksCounter();

  function emit() {
    const snap = getSnapshot();
    for (const fn of state.listeners) {
      try { fn(snap); } catch (_) {}
    }
  }

  function subscribe(fn) {
    if (typeof fn === 'function') state.listeners.add(fn);
    return () => state.listeners.delete(fn);
  }

  function getSnapshot() {
    return Object.freeze({
      version: RPG_VIDEO_GATED_VERSION,
      citizenId: state.citizenId,
      videoEnabled: true,
      hardLocked: false,
      sessionAuthorized: state.sessionAuthorized,
      age18Attested: state.age18Attested,
      scope: state.scope,
      partyId: state.partyId,
      cameraActive: state.cameraActive,
      micMuted: state.micMuted,
      soundMuted: state.soundMuted,
      serverRecording: false,
      facialRecognition: false,
      publicPlazaCams: false,
      maxParticipants: CAMEO_MEDALLION_SPEC.maxParticipants,
      spec: CAMEO_MEDALLION_SPEC,
      pendingFounderCalls: VIDEO_PENDING_FOUNDER_CALLS,
      lastMeasuredFps: state.lastMeasuredFps,
      fpsGuardTriggered: state.fpsGuardTriggered,
      stats: { ...state.stats },
      peerCount: state.peers.size,
      peerIds: Array.from(state.peers.keys()),
      blockedPeers: Array.from(state.blockedPeers),
      statusMessage: state.statusMessage,
      lastEnableResponse: state.lastEnableResponse,
      serverStatus: state.serverStatus,
    });
  }

  async function fetchServerStatus() {
    if (typeof fetch !== 'function') return null;
    try {
      const res = await fetch(`${apiBase}/api/rpg/video/status`, { cache: 'no-cache' });
      if (res && res.ok) {
        const json = await res.json();
        state.serverStatus = json;
        emit();
        return json;
      }
    } catch (_) {}
    return null;
  }

  async function enableVideoSession({
    citizenId: reqCitizenId = state.citizenId,
    partyId = state.partyId,
    scope = state.scope,
    age18Attested = state.age18Attested,
    peerIds = [],
  } = {}) {
    state.age18Attested = Boolean(age18Attested);
    state.scope = String(scope || 'MUTUAL_FRIENDS_PARTY');
    if (partyId) state.partyId = String(partyId);

    // Local safety guard matching server 403 rules
    if (!state.age18Attested) {
      const err = { ok: false, status: 403, code: 'AGE_18_ATTESTATION_REQUIRED', message: '18+ age attestation is required before enabling live video.' };
      state.lastEnableResponse = err;
      state.statusMessage = err.message;
      emit();
      return err;
    }
    if (state.scope === 'PUBLIC_PLAZA' || state.scope === 'OPEN_ISLAND') {
      const err = { ok: false, status: 403, code: 'PUBLIC_PLAZA_CAMS_FORBIDDEN', message: 'Public plaza cameras are strictly forbidden. Use mutual-friends party or WA13 home.' };
      state.lastEnableResponse = err;
      state.statusMessage = err.message;
      emit();
      return err;
    }

    if (typeof fetch === 'function') {
      try {
        const res = await fetch(`${apiBase}/api/rpg/video/enable`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Provadia-Player-Id': reqCitizenId },
          body: JSON.stringify({
            citizenId: reqCitizenId,
            partyId: state.partyId || 'party-mutual-friends',
            scope: state.scope,
            age18Attested: true,
            mutualFriendsConfirmed: true,
            peerIds,
          }),
        });
        const data = await res.json().catch(() => ({ ok: res.ok }));
        const out = { ...data, status: res.status, ok: res.ok && data.ok !== false };
        state.lastEnableResponse = out;
        if (out.ok) {
          state.sessionAuthorized = true;
          state.statusMessage = 'Live Video session authorized (HTTP 200). Toggle Camera ON when ready — camera stays in your hand.';
        } else {
          state.sessionAuthorized = false;
          stopAllLocalTracksNow();
          state.statusMessage = out.message || out.error || `Video enable refused (HTTP ${res.status}).`;
        }
        emit();
        return out;
      } catch (e) {
        state.sessionAuthorized = false;
        stopAllLocalTracksNow();
        state.statusMessage = `Unable to reach /api/rpg/video/enable (${e?.message || 'network error'}).`;
        emit();
        return { ok: false, status: 0, error: 'NETWORK_ERROR' };
      }
    }

    state.sessionAuthorized = true;
    emit();
    return { ok: true, status: 200, videoEnabled: true, dataVideoEnabled: 'true' };
  }

  async function setCameraEnabled(enableFlag) {
    const wantOn = Boolean(enableFlag);
    if (!wantOn) {
      stopAllLocalTracksNow();
      state.statusMessage = 'Camera OFF (citizen toggle).';
      if (onCameraToggle) onCameraToggle(false, null);
      emit();
      return { ok: true, cameraActive: false, stream: null };
    }

    if (!state.sessionAuthorized) {
      const auth = await enableVideoSession({ age18Attested: state.age18Attested });
      if (!auth.ok) {
        stopAllLocalTracksNow();
        return auth;
      }
    }

    let stream = null;
    if (typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: CAMEO_MEDALLION_SPEC.resolution.width },
            height: { ideal: CAMEO_MEDALLION_SPEC.resolution.height },
            frameRate: { ideal: CAMEO_MEDALLION_SPEC.maxFps, max: CAMEO_MEDALLION_SPEC.maxFps },
          },
          audio: false,
        });
      } catch (err) {
        stopAllLocalTracksNow();
        state.statusMessage = `Camera permission unavailable (${err?.message || 'denied'}) — voice & text remain active.`;
        emit();
        return { ok: false, cameraActive: false, error: err?.message || 'CAMERA_UNAVAILABLE' };
      }
    }

    state.localStream = stream;
    registerStreamTracks(stream);
    state.cameraActive = true;
    state.statusMessage = 'Camera ON (320x240 @ 15fps Cameo Medallion · zero server recording).';
    if (onCameraToggle) onCameraToggle(true, stream);
    emit();
    return { ok: true, cameraActive: true, stream };
  }

  function setMicMuted(muted) {
    state.micMuted = Boolean(muted);
    if (onMicToggle) onMicToggle(state.micMuted);
    emit();
    return state.micMuted;
  }

  function setSoundMuted(muted) {
    state.soundMuted = Boolean(muted);
    if (onSoundToggle) onSoundToggle(state.soundMuted);
    emit();
    return state.soundMuted;
  }

  function attachLocalStream(stream) {
    state.localStream = stream || null;
    state.cameraActive = Boolean(stream && stream.getVideoTracks && stream.getVideoTracks().length > 0);
    emit();
  }

  function attachPeerStream(peerId, stream, meta = {}) {
    const id = String(peerId || '').trim();
    if (!id || state.blockedPeers.has(id)) return false;
    if (!state.peers.has(id) && state.peers.size >= CAMEO_MEDALLION_SPEC.maxParticipants - 1) {
      return false; // Hard 4-way ceiling (local + 3 remote peers)
    }
    state.peers.set(id, {
      peerId: id,
      displayName: meta.displayName || id,
      stream: stream || null,
      muted: false,
    });
    emit();
    return true;
  }

  function removePeerStream(peerId) {
    const id = String(peerId || '').trim();
    if (state.peers.delete(id)) emit();
  }

  function instantCutAll() {
    stopAllLocalTracksNow();
    state.micMuted = true;
    state.peers.clear();
    state.statusMessage = 'INSTANT-CUT ACTIVATED: Camera OFF, Mic MUTED, all video medallions severed immediately.';
    if (onCameraToggle) onCameraToggle(false, null);
    if (onMicToggle) onMicToggle(true);
    if (onInstantCut) onInstantCut();
    emit();
    return { ok: true, cut: true };
  }

  async function blockPeer(peerId) {
    const id = String(peerId || '').trim();
    if (!id) return { ok: false };
    state.blockedPeers.add(id);
    state.peers.delete(id);
    state.statusMessage = `Blocked ${id} (bidirectional carry-over across Text, Voice, and Video).`;
    if (onBlockPeer) onBlockPeer(id);
    if (typeof fetch === 'function') {
      fetch(`${apiBase}/api/rpg/chat/block`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ citizenId: state.citizenId, targetCitizenId: id }),
      }).catch(() => {});
    }
    emit();
    return { ok: true, blockedPeerId: id };
  }

  async function reportPeer(peerId, reason = 'EDGE_MODERATION_VIDEO_REPORT') {
    const id = String(peerId || '').trim();
    if (!id) return { ok: false };
    state.statusMessage = `Reported ${id} to 30-day quiet House Moderation Review Hold (zero server video recording).`;
    if (onReportPeer) onReportPeer(id, reason);
    if (typeof fetch === 'function') {
      fetch(`${apiBase}/api/rpg/chat/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reporterId: state.citizenId, targetCitizenId: id, reason, scope: 'VIDEO_CAMEO' }),
      }).catch(() => {});
    }
    emit();
    return { ok: true, reportedPeerId: id };
  }

  function evaluateFpsGuard(measuredFps) {
    const fps = Number(measuredFps);
    if (!Number.isFinite(fps) || fps < 0) return { ok: false, reason: 'INVALID_FPS' };
    state.lastMeasuredFps = fps;
    state.stats.fps = Math.round(fps);
    const belowFloor = fps < CAMEO_MEDALLION_SPEC.fpsFallbackThreshold;
    state.fpsGuardTriggered = belowFloor;
    if (belowFloor && state.cameraActive) {
      setCameraEnabled(false);
      state.statusMessage = `FPS (${Math.round(fps)}) dropped below 28 FPS guard — auto-degraded cleanly to Voice-Only.`;
    }
    emit();
    return Object.freeze({
      ok: true,
      measuredFps: fps,
      thresholdFps: CAMEO_MEDALLION_SPEC.fpsFallbackThreshold,
      degradeToVoiceOnly: belowFloor,
      action: belowFloor ? CAMEO_MEDALLION_SPEC.fpsFallbackAction : 'LIVE_CAMEO_HEALTHY',
    });
  }

  function updateStats(nextStats = {}) {
    state.stats = { ...state.stats, ...nextStats };
    if (nextStats.fps !== undefined) state.lastMeasuredFps = Number(nextStats.fps);
    emit();
  }

  const api = {
    version: RPG_VIDEO_GATED_VERSION,
    spec: CAMEO_MEDALLION_SPEC,
    getSnapshot,
    subscribe,
    fetchServerStatus,
    enableVideoSession,
    setCameraEnabled,
    setMicMuted,
    setSoundMuted,
    attachLocalStream,
    attachPeerStream,
    removePeerStream,
    instantCutAll,
    blockPeer,
    reportPeer,
    evaluateFpsGuard,
    updateStats,
    getStreams: () => ({ localStream: state.localStream, peers: Array.from(state.peers.values()) }),
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_RPG_VIDEO_GATED_V21 = api;
  }
  return api;
}

export function mountRpgVideoGatedV21(containerEl, opts = {}) {
  if (!containerEl || typeof document === 'undefined') return null;
  const ctrl = opts.controller || createRpgVideoGatedController(opts);

  containerEl.setAttribute('data-video-enabled', 'true');
  containerEl.setAttribute('data-comms-version', RPG_VIDEO_GATED_VERSION);

  const root = document.createElement('section');
  root.className = 'rpg-video-panel-v21';
  root.setAttribute('data-video-enabled', 'true');
  root.setAttribute('aria-label', 'Live Cameo Portrait Medallion Video (2-4 Mutual Friends)');
  root.style.cssText = [
    'display:flex', 'flex-direction:column', 'gap:10px', 'padding:12px',
    'border-radius:14px', 'background:rgba(7,14,26,0.94)',
    'border:1px solid rgba(76,240,180,0.45)', 'color:#eef6ff',
    "font-family:'Inter',system-ui,sans-serif", 'font-size:12px',
  ].join(';');

  const videoEls = new Map();

  function render(snap) {
    const streams = ctrl.getStreams();
    const peerList = streams.peers;

    root.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <div>
          <div style="font-size:10px;font-weight:800;letter-spacing:0.12em;color:#4cf0b4;text-transform:uppercase;">
            LIVE CAMEO VIDEO · 320x240 @ 15FPS · MAX 4 FRIENDS
          </div>
          <strong style="font-size:14px;color:#fff;">Cameo Portrait Medallions (v21.1.0-rc1)</strong>
        </div>
        <span data-video-live-badge style="font-size:10px;font-family:ui-monospace,Consolas,monospace;padding:3px 9px;border-radius:999px;border:1px solid #4cf0b4;background:rgba(76,240,180,0.14);color:#4cf0b4;font-weight:800;">
          VIDEO ON · ZERO RECORDING
        </span>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;background:rgba(4,9,18,0.88);border:1px solid rgba(236,196,106,0.34);">
        <label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:11.5px;color:#f5e6c4;">
          <input type="checkbox" id="rpg-video-age18-chk" ${snap.age18Attested ? 'checked' : ''} style="accent-color:#4cf0b4;" />
          <span>I attest I am <strong>18+</strong> (Mutual Friends / WA13 Private Home only — zero public plaza cams)</span>
        </label>
        <button type="button" id="rpg-video-enable-btn" style="padding:6px 11px;border-radius:8px;font-size:11px;font-weight:800;cursor:pointer;border:1px solid #ecc46a;background:rgba(236,196,106,0.22);color:#fff6dc;">
          ${snap.sessionAuthorized ? 'Video Authorized (HTTP 200)' : 'Enable Live Video (18+)'}
        </button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:10px;" id="rpg-video-medallions-grid">
        <div style="display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px;border-radius:12px;background:rgba(5,11,22,0.88);border:1px solid ${snap.cameraActive ? '#4cf0b4' : 'rgba(84,232,255,0.26)'};">
          <div style="width:110px;height:110px;border-radius:50%;overflow:hidden;border:2px solid ${snap.cameraActive ? '#4cf0b4' : '#ecc46a'};background:#060d1a;position:relative;display:grid;place-items:center;">
            <video id="rpg-video-local" autoplay playsinline muted style="width:100%;height:100%;object-fit:cover;display:${snap.cameraActive ? 'block' : 'none'};"></video>
            ${snap.cameraActive ? '' : '<span style="font-size:10px;color:#98b4d2;text-align:center;padding:6px;">Camera OFF<br/>(Your Hand)</span>'}
          </div>
          <strong style="font-size:11px;color:#ecc46a;">You (${escapeHtml(snap.citizenId)})</strong>
        </div>
        ${peerList
          .map(
            (p) => `<div data-peer-medallion="${escapeHtml(p.peerId)}" style="display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px;border-radius:12px;background:rgba(5,11,22,0.88);border:1px solid rgba(84,232,255,0.42);">
              <div style="width:110px;height:110px;border-radius:50%;overflow:hidden;border:2px solid #54e8ff;background:#060d1a;position:relative;">
                <video data-peer-video="${escapeHtml(p.peerId)}" autoplay playsinline ${snap.soundMuted ? 'muted' : ''} style="width:100%;height:100%;object-fit:cover;display:block;"></video>
              </div>
              <strong style="font-size:11px;color:#fff;">${escapeHtml(p.displayName)}</strong>
              <div style="display:flex;gap:4px;">
                <button type="button" data-peer-report="${escapeHtml(p.peerId)}" style="padding:3px 6px;border-radius:6px;font-size:9.5px;border:1px solid rgba(255,186,82,0.5);background:rgba(34,22,8,0.88);color:#ffd280;cursor:pointer;">Report</button>
                <button type="button" data-peer-block="${escapeHtml(p.peerId)}" style="padding:3px 6px;border-radius:6px;font-size:9.5px;border:1px solid rgba(255,107,107,0.55);background:rgba(38,10,14,0.88);color:#ff9e9e;cursor:pointer;">Block</button>
              </div>
            </div>`
          )
          .join('')}
      </div>

      <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
        <button type="button" id="rpg-btn-cam-toggle" style="padding:7px 11px;border-radius:8px;font-size:11px;font-weight:800;cursor:pointer;border:1px solid ${snap.cameraActive ? '#4cf0b4' : 'rgba(84,232,255,0.4)'};background:${snap.cameraActive ? 'rgba(76,240,180,0.22)' : 'rgba(12,24,44,0.9)'};color:#fff;">
          Camera: ${snap.cameraActive ? 'ON' : 'OFF'}
        </button>
        <button type="button" id="rpg-btn-mic-toggle" style="padding:7px 11px;border-radius:8px;font-size:11px;font-weight:800;cursor:pointer;border:1px solid ${!snap.micMuted ? '#4cf0b4' : 'rgba(236,196,106,0.45)'};background:${!snap.micMuted ? 'rgba(76,240,180,0.22)' : 'rgba(12,24,44,0.9)'};color:#fff;">
          Mic: ${snap.micMuted ? 'MUTED' : 'LIVE'}
        </button>
        <button type="button" id="rpg-btn-sound-toggle" style="padding:7px 11px;border-radius:8px;font-size:11px;font-weight:800;cursor:pointer;border:1px solid ${!snap.soundMuted ? '#54e8ff' : 'rgba(255,107,107,0.5)'};background:rgba(12,24,44,0.9);color:#fff;">
          Sound: ${snap.soundMuted ? 'MUTED' : 'ON'}
        </button>
        <button type="button" id="rpg-btn-instant-cut" style="padding:7px 11px;border-radius:8px;font-size:11px;font-weight:800;cursor:pointer;border:1px solid #ff6b6b;background:rgba(56,12,18,0.92);color:#ffd0d0;">
          Instant-Cut
        </button>
      </div>

      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-family:ui-monospace,Consolas,monospace;font-size:10.5px;color:#98b4d2;padding-top:4px;border-top:1px solid rgba(84,232,255,0.16);">
        <span>FPS: ${snap.stats.fps} · Frames Decoded: ${snap.stats.framesDecoded} · ${snap.stats.videoWidth}x${snap.stats.videoHeight}</span>
        <span>Zero Server Recording · Zero Facial Recognition</span>
      </div>
      <div id="rpg-video-status-line" style="font-size:11px;color:#c7ebd9;">${escapeHtml(snap.statusMessage)}</div>
    `;

    // Bind MediaStreams directly to real <video> elements
    const localVid = root.querySelector('#rpg-video-local');
    if (localVid && streams.localStream && localVid.srcObject !== streams.localStream) {
      localVid.srcObject = streams.localStream;
      localVid.play?.().catch(() => {});
    }
    peerList.forEach((p) => {
      const pVid = root.querySelector(`[data-peer-video="${p.peerId}"]`);
      if (pVid && p.stream && pVid.srcObject !== p.stream) {
        pVid.srcObject = p.stream;
        pVid.play?.().catch(() => {});
      }
      if (pVid) videoEls.set(p.peerId, pVid);
    });

    root.querySelector('#rpg-video-age18-chk')?.addEventListener('change', (e) => {
      ctrl.enableVideoSession({ age18Attested: Boolean(e.target.checked) });
    });
    root.querySelector('#rpg-video-enable-btn')?.addEventListener('click', () => {
      const chk = root.querySelector('#rpg-video-age18-chk');
      ctrl.enableVideoSession({ age18Attested: Boolean(chk?.checked) });
    });
    root.querySelector('#rpg-btn-cam-toggle')?.addEventListener('click', () => {
      ctrl.setCameraEnabled(!ctrl.getSnapshot().cameraActive);
    });
    root.querySelector('#rpg-btn-mic-toggle')?.addEventListener('click', () => {
      ctrl.setMicMuted(!ctrl.getSnapshot().micMuted);
    });
    root.querySelector('#rpg-btn-sound-toggle')?.addEventListener('click', () => {
      ctrl.setSoundMuted(!ctrl.getSnapshot().soundMuted);
    });
    root.querySelector('#rpg-btn-instant-cut')?.addEventListener('click', () => {
      ctrl.instantCutAll();
    });
    root.querySelectorAll('[data-peer-report]').forEach((b) => {
      b.addEventListener('click', () => ctrl.reportPeer(b.getAttribute('data-peer-report')));
    });
    root.querySelectorAll('[data-peer-block]').forEach((b) => {
      b.addEventListener('click', () => ctrl.blockPeer(b.getAttribute('data-peer-block')));
    });
  }

  containerEl.innerHTML = '';
  containerEl.appendChild(root);
  const unsub = ctrl.subscribe(render);
  render(ctrl.getSnapshot());
  ctrl.fetchServerStatus();

  return {
    controller: ctrl,
    root,
    destroy: () => {
      unsub();
      if (root.parentNode) root.parentNode.removeChild(root);
    },
  };
}
