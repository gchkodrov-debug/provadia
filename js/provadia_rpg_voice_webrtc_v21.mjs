/**
 * PROVADIA FILE 288 (v21.1.0-rc1) — FULL LIVE 1:1 & 4-WAY WEBRTC AUDIO + VIDEO MESH
 * =================================================================================
 * Pure ES Module · Zero external deps · 100% PROVADIA own build ($0.00 spend).
 *
 * File 288 Upgrades over v21.0:
 *  1. Full live 1:1 & up to 4-way WebRTC Audio + Video (320x240 @ 15fps Cameo Medallion)
 *     using Perfect Negotiation (polite/impolite glare-free SDP + pending ICE queue before
 *     setRemoteDescription).
 *  2. Fixes v21.0 backend/frontend contract mismatches:
 *     - Accepts BOTH `participants` AND `peers` from `/api/rpg/voice/join` & room state.
 *     - Sends & reads BOTH signal alias sets (`fromId`/`fromCitizenId`, `toId`/`targetCitizenId`,
 *       `type`/`kind`) with monotonic `seq` + `since=seq` polling.
 *  3. Citizen-owned toggles strictly in citizen's own hand:
 *     - `setMicMuted(muted)` (Mic MUTED on join, Push-to-Talk `V` + Open-Mic)
 *     - `setCameraEnabled(enabled)` / `enableVideoTrack()` (Camera OFF on join by default)
 *     - `setSoundMuted(muted)` (Speaker/sound output toggle)
 *  4. Real remote `<video>` + `<audio>` attachment callbacks (`onPeerStream`, `onLocalStream`).
 *  5. Real `getPeerStats()` aggregating live `RTCPeerConnection.getStats()` audio + video
 *     packets, bytes, `framesDecoded`, `frameWidth`, `frameHeight`, and ICE pair state.
 *  6. Self-hosted `coturn` 12h HMAC ICE + Force-Relay IP-Shield (`iceTransportPolicy: 'relay'`),
 *     Opus 32-48 kbps SDP clamp, ZERO server recording (`VOICE_RECORDING_ENABLED = false`),
 *     and immediate bidirectional block carry-over.
 */

export const RPG_VOICE_WEBRTC_VERSION = '21.1.0-rc1';
export const MAX_PARTY_VOICE_SEATS = 4;
export const PUBLIC_OPEN_MIC_PLAZA_ALLOWED = false;
export const VOICE_RECORDING_ENABLED = false; // Immutable Guardian §9 fence
export const SERVER_RECORDING_ENABLED = false;
export const OPUS_MIN_KBPS = 32;
export const OPUS_MAX_KBPS = 48;
export const OPUS_DEFAULT_KBPS = 40;

export const VOICE_AUDIO_CONSTRAINTS = Object.freeze({
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
  channelCount: 1,
  sampleRate: 48000,
});

export const CAMEO_VIDEO_CONSTRAINTS = Object.freeze({
  width: { ideal: 320, max: 320 },
  height: { ideal: 240, max: 240 },
  frameRate: { ideal: 15, max: 15 },
});

/**
 * Clamps Opus bitrate inside WebRTC SDP to 32-48 kbps with in-band FEC & DTX.
 */
export function applyOpusBitrateSdp(sdp, kbps = OPUS_DEFAULT_KBPS) {
  if (!sdp || typeof sdp !== 'string') return sdp || '';
  const clampedKbps = Math.max(OPUS_MIN_KBPS, Math.min(OPUS_MAX_KBPS, Number(kbps) || OPUS_DEFAULT_KBPS));
  const bps = Math.round(clampedKbps * 1000);
  const lines = sdp.split(/\r?\n/);
  let opusPt = null;
  for (const line of lines) {
    const m = line.match(/^a=rtpmap:(\d+)\s+opus\/48000/i);
    if (m) { opusPt = m[1]; break; }
  }
  if (!opusPt) return sdp;

  let patched = false;
  const out = lines.map((line) => {
    if (line.startsWith(`a=fmtp:${opusPt} `)) {
      patched = true;
      const clean = line
        .replace(/;?\s*maxaveragebitrate=\d+/gi, '')
        .replace(/;?\s*useinbandfec=\d+/gi, '')
        .replace(/;?\s*usedtx=\d+/gi, '');
      return `${clean};maxaveragebitrate=${bps};useinbandfec=1;usedtx=1`;
    }
    return line;
  });
  if (!patched) {
    const idx = out.findIndex((l) => l.startsWith(`a=rtpmap:${opusPt} `));
    if (idx >= 0) {
      out.splice(idx + 1, 0, `a=fmtp:${opusPt} minptime=10;useinbandfec=1;usedtx=1;maxaveragebitrate=${bps}`);
    }
  }
  return out.join('\r\n');
}

function resolveApiBase(explicit) {
  if (explicit) return String(explicit).replace(/\/+$/, '');
  if (typeof window === 'undefined') return 'https://api.provadiacoin.com';
  try {
    const q = new URLSearchParams(window.location.search).get('api');
    if (q && q.trim()) return q.trim().replace(/\/+$/, '');
  } catch (_) {}
  const cfg = window.__PROVADIA_SITE_CONFIG__ || window.PROVADIA_SITE_CONFIG;
  if (cfg?.defaultApiBase) return String(cfg.defaultApiBase).replace(/\/+$/, '');
  if (cfg?.apiBase) return String(cfg.apiBase).replace(/\/+$/, '');
  const host = String(window.location.hostname || '').toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1') return window.location.origin.replace(/\/+$/, '');
  return 'https://api.provadiacoin.com';
}

async function apiJson(base, urlPath, opts = {}) {
  const res = await fetch(`${base}${urlPath}`, {
    cache: 'no-cache',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  let body = null;
  try { body = await res.json(); } catch (_) { body = { ok: false, status: res.status }; }
  return { ok: res.ok, status: res.status, body };
}

function normalizePeerList(body) {
  const raw = body?.participants || body?.peers || body?.room?.participants || body?.room?.peers || [];
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    if (typeof item === 'string') return { peerId: item, name: item };
    const peerId = String(item?.citizenId || item?.peerId || item?.id || '');
    const name = String(item?.displayName || item?.citizenName || item?.name || peerId);
    return peerId ? { peerId, name } : null;
  }).filter(Boolean);
}

/**
 * Creates the v21.1 live 1:1 & 4-way WebRTC Audio + Video Mesh engine.
 */
export function createRpgPartyVoiceV21({
  apiBase = null,
  citizenId = 'citizen_local',
  citizenName = 'Citizen',
  onStateChange = null,
  onSpeakingState = null,
  onPeerStream = null,
  onLocalStream = null,
  onDegradeToText = null,
  onSignalEvent = null,
} = {}) {
  const resolvedApi = resolveApiBase(apiBase);

  const state = {
    version: RPG_VOICE_WEBRTC_VERSION,
    apiBase: resolvedApi,
    citizenId: String(citizenId || 'citizen_local'),
    citizenName: String(citizenName || 'Citizen'),
    partyCode: null,
    inviteOnly: true,
    isHost: false,
    connected: false,
    joinedAtMs: null,
    // Citizen-owned toggles (strictly in citizen's own hand)
    micMuted: true,        // MUTED on join
    cameraEnabled: false,  // OFF on join
    soundMuted: false,     // Speaker audible by default, 1-click mutable
    inputMode: 'PTT',      // 'PTT' | 'OPEN_MIC'
    pttPressed: false,
    forceRelayIpShield: false,
    spatialMode: 'SPATIAL_3D',
    opusKbps: OPUS_DEFAULT_KBPS,
    connectionQuality: 'IDLE',
    recordingEnabled: VOICE_RECORDING_ENABLED,
    serverRecording: SERVER_RECORDING_ENABLED,
    iceServers: [],
    turnCredentialExpiresAtUtc: null,
    peers: new Map(), // peerId -> peerObj
    blockedCitizens: new Set(),
    localStream: null,
    localAudioTrack: null,
    localVideoTrack: null,
    localSpeaking: false,
    localLevel: 0,
    audioCtx: null,
    localAnalyser: null,
    signalPollTimer: null,
    speakingRafId: null,
    lastSignalSeq: 0,
    callMetadataLog: [],
    disposed: false,
  };

  function emitState() {
    if (typeof onStateChange === 'function') {
      try { onStateChange(getState()); } catch (_) {}
    }
  }

  function emitLocalStream() {
    if (typeof onLocalStream === 'function') {
      try { onLocalStream(state.localStream); } catch (_) {}
    }
  }

  function ensureAudioContext() {
    if (state.audioCtx || typeof window === 'undefined') return state.audioCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { state.audioCtx = new AC(); } catch (_) { state.audioCtx = null; }
    return state.audioCtx;
  }

  function applyLocalMicTrackState() {
    const shouldTransmit = state.connected && !state.micMuted && (state.inputMode === 'OPEN_MIC' || state.pttPressed);
    if (state.localStream) {
      state.localStream.getAudioTracks().forEach((tr) => { tr.enabled = shouldTransmit; });
    }
    if (!shouldTransmit) {
      state.localSpeaking = false;
      state.localLevel = 0;
    }
    emitState();
    return shouldTransmit;
  }

  function applySoundOutputState() {
    for (const p of state.peers.values()) {
      const effectiveMuted = state.soundMuted || p.mutedLocal;
      if (p.gainNode) p.gainNode.gain.value = effectiveMuted ? 0 : 1;
      if (p.audioEl) p.audioEl.muted = effectiveMuted;
    }
    emitState();
  }

  async function fetchIceCredentials() {
    const qs = `?citizenId=${encodeURIComponent(state.citizenId)}&partyCode=${encodeURIComponent(state.partyCode || '')}`;
    let res = await apiJson(resolvedApi, `/api/rpg/voice/ice-config${qs}`).catch(() => ({ ok: false }));
    if (!res.ok || !Array.isArray(res.body?.iceServers)) {
      res = await apiJson(resolvedApi, `/api/rpg/rtc/ice-config${qs}`).catch(() => ({ ok: false }));
    }
    if (res.ok && Array.isArray(res.body?.iceServers) && res.body.iceServers.length > 0) {
      state.iceServers = res.body.iceServers;
      state.turnCredentialExpiresAtUtc = res.body.expiresAtUtc || null;
      return state.iceServers;
    }
    state.iceServers = [{ urls: ['stun:api.provadiacoin.com:3478'] }];
    return state.iceServers;
  }

  function getVoiceTrackRegistry() {
    if (typeof globalThis !== 'undefined') {
      if (!(globalThis.__PROVADIA_COMMS_TRACKS__ instanceof Set)) {
        globalThis.__PROVADIA_COMMS_TRACKS__ = new Set();
      }
      return globalThis.__PROVADIA_COMMS_TRACKS__;
    }
    return new Set();
  }

  function syncVoiceActiveTracks() {
    const reg = getVoiceTrackRegistry();
    for (const t of Array.from(reg)) {
      if (!t || t.readyState === 'ended') reg.delete(t);
    }
    if (typeof globalThis !== 'undefined') {
      globalThis.PROVADIA_COMMS_ACTIVE_TRACKS = reg.size;
    }
    return reg.size;
  }

  function registerVoiceTrack(track) {
    if (track && track.readyState !== 'ended') {
      getVoiceTrackRegistry().add(track);
    }
    return syncVoiceActiveTracks();
  }

  function stopAllVoiceTracksNow() {
    const reg = getVoiceTrackRegistry();
    if (state.localVideoTrack) { try { state.localVideoTrack.stop(); } catch (_) {} reg.delete(state.localVideoTrack); state.localVideoTrack = null; }
    if (state.localAudioTrack) { try { state.localAudioTrack.stop(); } catch (_) {} reg.delete(state.localAudioTrack); state.localAudioTrack = null; }
    if (state.localStream && typeof state.localStream.getTracks === 'function') {
      state.localStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} reg.delete(t); });
      state.localStream = null;
    }
    for (const t of Array.from(reg)) {
      try { t.stop(); } catch (_) {}
      reg.delete(t);
    }
    return syncVoiceActiveTracks();
  }

  syncVoiceActiveTracks();

  async function acquireLocalAudio() {
    if (state.localAudioTrack && state.localAudioTrack.readyState === 'live') return state.localStream;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return null;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: VOICE_AUDIO_CONSTRAINTS, video: false });
      const audioTrack = stream.getAudioTracks()[0] || null;
      if (audioTrack) {
        audioTrack.enabled = false; // HARD LAW: muted on join
        state.localAudioTrack = audioTrack;
        registerVoiceTrack(audioTrack);
      }
      if (!state.localStream) {
        state.localStream = stream;
      } else if (audioTrack) {
        state.localStream.addTrack(audioTrack);
      }

      const ctx = ensureAudioContext();
      if (ctx && state.localStream.getAudioTracks().length) {
        try {
          const src = ctx.createMediaStreamSource(new MediaStream([state.localStream.getAudioTracks()[0]]));
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          src.connect(analyser);
          state.localAnalyser = analyser;
        } catch (_) {}
      }
      emitLocalStream();
      return state.localStream;
    } catch (_) {
      return state.localStream;
    }
  }

  function buildRtcConfig() {
    return {
      iceServers: state.iceServers.length ? state.iceServers : [{ urls: ['stun:api.provadiacoin.com:3478'] }],
      iceTransportPolicy: state.forceRelayIpShield ? 'relay' : 'all',
      bundlePolicy: 'max-bundle',
      rtcpMuxPolicy: 'require',
    };
  }

  // Posts signal with BOTH v21.0 and v21.1 field aliases for 100% compatibility
  async function postSignal(kind, targetPeerId, payload = {}) {
    if (!state.partyCode) return null;
    const msg = {
      partyCode: state.partyCode,
      fromId: state.citizenId,
      fromCitizenId: state.citizenId,
      fromName: state.citizenName,
      toId: targetPeerId || null,
      targetCitizenId: targetPeerId || null,
      type: kind,
      kind,
      payload,
      sentAtUtc: new Date().toISOString(),
    };
    if (typeof onSignalEvent === 'function') {
      try { onSignalEvent(msg); } catch (_) {}
    }
    return apiJson(resolvedApi, '/api/rpg/voice/signal', {
      method: 'POST',
      body: JSON.stringify(msg),
    }).catch(() => null);
  }

  function attachRemoteAudioPipeline(peerObj, remoteStream) {
    if (!remoteStream || !remoteStream.getAudioTracks().length) return;
    if (peerObj.audioAttached) return;
    peerObj.audioAttached = true;

    const effectiveMuted = state.soundMuted || peerObj.mutedLocal;
    const ctx = ensureAudioContext();
    if (ctx && typeof ctx.createPanner === 'function') {
      try {
        const audioOnly = new MediaStream(remoteStream.getAudioTracks());
        const src = ctx.createMediaStreamSource(audioOnly);
        const gain = ctx.createGain();
        gain.gain.value = effectiveMuted ? 0 : 1;

        const panner = ctx.createPanner();
        panner.panningModel = 'HRTF';
        panner.distanceModel = 'inverse';
        panner.refDistance = 3;
        panner.maxDistance = 28;
        panner.rolloffFactor = 1.2;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;

        src.connect(analyser);
        if (state.spatialMode === 'SPATIAL_3D') {
          analyser.connect(panner);
          panner.connect(gain);
        } else {
          analyser.connect(gain);
        }
        gain.connect(ctx.destination);

        peerObj.sourceNode = src;
        peerObj.analyser = analyser;
        peerObj.panner = panner;
        peerObj.gainNode = gain;
        updatePeerPosition(peerObj.peerId, peerObj.pos.x, peerObj.pos.y, peerObj.pos.z);
        return;
      } catch (_) {}
    }

    if (typeof document !== 'undefined') {
      const audioEl = document.createElement('audio');
      audioEl.autoplay = true;
      audioEl.playsInline = true;
      audioEl.muted = effectiveMuted;
      audioEl.srcObject = remoteStream;
      peerObj.audioEl = audioEl;
      audioEl.play().catch(() => {});
    }
  }

  async function flushPendingIce(peerObj) {
    if (!peerObj.pc || !peerObj.pc.remoteDescription) return;
    while (peerObj.pendingIce.length > 0) {
      const cand = peerObj.pendingIce.shift();
      try { await peerObj.pc.addIceCandidate(cand); } catch (_) {}
    }
  }

  function ensurePeerConnection(peerId, name = peerId) {
    const pid = String(peerId || '');
    if (!pid || pid === state.citizenId || state.blockedCitizens.has(pid)) return null;
    if (state.peers.has(pid)) {
      const existing = state.peers.get(pid);
      if (name && name !== pid) existing.name = name;
      return existing;
    }
    if (state.peers.size >= MAX_PARTY_VOICE_SEATS - 1) return null;

    const polite = state.citizenId < pid;
    const peerObj = {
      peerId: pid,
      name: String(name || pid),
      polite,
      pc: null,
      videoSender: null,
      audioSender: null,
      makingOffer: false,
      ignoreOffer: false,
      isSettingRemoteAnswerPending: false,
      pendingIce: [],
      remoteStream: typeof MediaStream !== 'undefined' ? new MediaStream() : null,
      audioAttached: false,
      mutedLocal: false,
      speaking: false,
      level: 0,
      pos: { x: 0, y: 0, z: 0 },
      connectionState: 'new',
      iceConnectionState: 'new',
      sourceNode: null,
      analyser: null,
      panner: null,
      gainNode: null,
      audioEl: null,
    };

    if (typeof RTCPeerConnection !== 'undefined') {
      const pc = new RTCPeerConnection(buildRtcConfig());
      peerObj.pc = pc;

      // Attach local audio & video tracks if already acquired
      if (state.localAudioTrack && state.localStream) {
        try { peerObj.audioSender = pc.addTrack(state.localAudioTrack, state.localStream); } catch (_) {}
      }
      if (state.cameraEnabled && state.localVideoTrack && state.localStream) {
        try { peerObj.videoSender = pc.addTrack(state.localVideoTrack, state.localStream); } catch (_) {}
      }

      // Glare-free Perfect Negotiation
      pc.onnegotiationneeded = async () => {
        try {
          peerObj.makingOffer = true;
          const offer = await pc.createOffer();
          const patched = { type: offer.type, sdp: applyOpusBitrateSdp(offer.sdp, state.opusKbps) };
          await pc.setLocalDescription(patched);
          await postSignal('offer', pid, { sdp: pc.localDescription });
        } catch (_) {
          // Glare handled cleanly by polite peer
        } finally {
          peerObj.makingOffer = false;
        }
      };

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          postSignal('ice', pid, { candidate: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate });
        }
      };

      pc.ontrack = (ev) => {
        const stream = peerObj.remoteStream || (ev.streams && ev.streams[0]) || new MediaStream();
        peerObj.remoteStream = stream;
        if (ev.track && !stream.getTracks().some((t) => t.id === ev.track.id)) {
          stream.addTrack(ev.track);
        }
        if (ev.track && ev.track.kind === 'audio') {
          attachRemoteAudioPipeline(peerObj, stream);
        }
        if (typeof onPeerStream === 'function') {
          try {
            onPeerStream(pid, stream, {
              name: peerObj.name,
              hasAudio: stream.getAudioTracks().length > 0,
              hasVideo: stream.getVideoTracks().length > 0,
            });
          } catch (_) {}
        }
        emitState();
      };

      pc.onconnectionstatechange = () => {
        peerObj.connectionState = pc.connectionState;
        if (pc.connectionState === 'connected') state.connectionQuality = 'GOOD';
        else if (pc.connectionState === 'failed') handleWeakOrDroppedConnection('ICE_FAILED');
        emitState();
      };

      pc.oniceconnectionstatechange = () => {
        peerObj.iceConnectionState = pc.iceConnectionState;
        emitState();
      };
    }

    state.peers.set(pid, peerObj);
    emitState();
    return peerObj;
  }

  function removePeer(peerId) {
    const p = state.peers.get(peerId);
    if (!p) return;
    try { p.pc?.close(); } catch (_) {}
    try { p.sourceNode?.disconnect(); } catch (_) {}
    try { p.panner?.disconnect(); } catch (_) {}
    try { p.gainNode?.disconnect(); } catch (_) {}
    if (p.audioEl) {
      try { p.audioEl.pause(); p.audioEl.srcObject = null; } catch (_) {}
    }
    state.peers.delete(peerId);
    emitState();
  }

  async function handleIncomingSignal(sig) {
    const fromId = String(sig.fromCitizenId || sig.fromId || '');
    const targetId = sig.targetCitizenId || sig.toId || null;
    const kind = String(sig.kind || sig.type || '').toLowerCase();
    const payload = sig.payload || {};

    if (!fromId || fromId === state.citizenId) return;
    if (targetId && String(targetId) !== state.citizenId) return;
    if (state.blockedCitizens.has(fromId)) return;

    if (kind === 'leave' || kind === 'kick') {
      if (kind === 'kick' && String(targetId) === state.citizenId) {
        await leaveParty('KICKED_BY_HOST');
      } else {
        removePeer(fromId);
      }
      return;
    }

    if (kind === 'join' || kind === 'announce') {
      const peerObj = ensurePeerConnection(fromId, sig.fromName || fromId);
      // Impolite peer initiates offer when a new peer announces
      if (peerObj && peerObj.pc && !peerObj.polite && peerObj.pc.signalingState === 'stable') {
        try {
          peerObj.makingOffer = true;
          const offer = await peerObj.pc.createOffer();
          const patched = { type: offer.type, sdp: applyOpusBitrateSdp(offer.sdp, state.opusKbps) };
          await peerObj.pc.setLocalDescription(patched);
          await postSignal('offer', fromId, { sdp: peerObj.pc.localDescription });
        } catch (_) {} finally {
          peerObj.makingOffer = false;
        }
      }
      return;
    }

    const peerObj = ensurePeerConnection(fromId, sig.fromName || fromId);
    if (!peerObj || !peerObj.pc) return;
    const pc = peerObj.pc;

    if (kind === 'offer' || kind === 'answer') {
      const desc = payload.sdp || payload.description || payload;
      if (!desc || !desc.type) return;
      const readyForOffer = !peerObj.makingOffer && (pc.signalingState === 'stable' || peerObj.isSettingRemoteAnswerPending);
      const offerCollision = desc.type === 'offer' && !readyForOffer;
      peerObj.ignoreOffer = !peerObj.polite && offerCollision;
      if (peerObj.ignoreOffer) return;

      try {
        peerObj.isSettingRemoteAnswerPending = desc.type === 'answer';
        await pc.setRemoteDescription(desc);
        peerObj.isSettingRemoteAnswerPending = false;
        await flushPendingIce(peerObj);
        if (desc.type === 'offer') {
          const answer = await pc.createAnswer();
          const patched = { type: answer.type, sdp: applyOpusBitrateSdp(answer.sdp, state.opusKbps) };
          await pc.setLocalDescription(patched);
          await postSignal('answer', fromId, { sdp: pc.localDescription });
        }
      } catch (_) {
        peerObj.isSettingRemoteAnswerPending = false;
      }
      return;
    }

    if (kind === 'ice' || kind === 'candidate') {
      const cand = payload.candidate || payload;
      if (!cand) return;
      if (pc.remoteDescription && pc.remoteDescription.type) {
        try { await pc.addIceCandidate(cand); } catch (_) {}
      } else {
        peerObj.pendingIce.push(cand);
      }
    }
  }

  async function pollSignals() {
    if (!state.connected || !state.partyCode || state.disposed) return;
    try {
      const res = await apiJson(
        resolvedApi,
        `/api/rpg/voice/signals?partyCode=${encodeURIComponent(state.partyCode)}&citizenId=${encodeURIComponent(state.citizenId)}&since=${state.lastSignalSeq}`
      );
      if (!res.ok || !res.body) return;
      const signals = Array.isArray(res.body.signals) ? res.body.signals : [];
      for (const sig of signals) {
        const seq = Number(sig.seq || 0);
        if (seq > state.lastSignalSeq) state.lastSignalSeq = seq;
        await handleIncomingSignal(sig);
      }
      // Also sync any newly joined peers returned alongside signals
      const peers = normalizePeerList(res.body);
      for (const p of peers) {
        if (p.peerId !== state.citizenId && !state.blockedCitizens.has(p.peerId)) {
          ensurePeerConnection(p.peerId, p.name);
        }
      }
    } catch (_) {}
  }

  function startSpeakingMonitor() {
    if (typeof requestAnimationFrame === 'undefined' || state.speakingRafId) return;
    const buf = new Uint8Array(128);
    function tick() {
      if (!state.connected || state.disposed) { state.speakingRafId = null; return; }
      if (state.localAnalyser && !state.micMuted && (state.inputMode === 'OPEN_MIC' || state.pttPressed)) {
        state.localAnalyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i += 1) { const v = (buf[i] - 128) / 128; sum += v * v; }
        const rms = Math.sqrt(sum / buf.length);
        state.localLevel = rms;
        state.localSpeaking = rms > 0.025;
      } else {
        state.localLevel = 0;
        state.localSpeaking = false;
      }
      for (const p of state.peers.values()) {
        if (p.analyser && !p.mutedLocal && !state.soundMuted) {
          p.analyser.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i += 1) { const v = (buf[i] - 128) / 128; sum += v * v; }
          const rms = Math.sqrt(sum / buf.length);
          p.level = rms;
          p.speaking = rms > 0.025;
        } else {
          p.level = 0;
          p.speaking = false;
        }
      }
      if (typeof onSpeakingState === 'function') {
        try {
          onSpeakingState({
            localSpeaking: state.localSpeaking,
            localLevel: state.localLevel,
            peers: Array.from(state.peers.values()).map((p) => ({ peerId: p.peerId, speaking: p.speaking, level: p.level })),
          });
        } catch (_) {}
      }
      state.speakingRafId = requestAnimationFrame(tick);
    }
    state.speakingRafId = requestAnimationFrame(tick);
  }

  // ── Public Controls ────────────────────────────────────────────────────────
  async function joinParty({ partyCode, isHost = false, inviteAccepted = true } = {}) {
    if (!partyCode) return { ok: false, error: 'PARTY_CODE_REQUIRED' };
    if (!inviteAccepted) return { ok: false, error: 'INVITE_ACCEPTANCE_REQUIRED' };
    if (state.connected) await leaveParty('SWITCHING_PARTY');

    state.partyCode = String(partyCode).trim().toUpperCase();
    state.isHost = Boolean(isHost);
    state.micMuted = true;        // HARD LAW: muted on join
    state.cameraEnabled = false;  // HARD LAW: camera OFF on join
    state.lastSignalSeq = 0;

    await fetchIceCredentials();
    await acquireLocalAudio();

    const joinRes = await apiJson(resolvedApi, '/api/rpg/voice/join', {
      method: 'POST',
      body: JSON.stringify({
        partyCode: state.partyCode,
        citizenId: state.citizenId,
        displayName: state.citizenName,
        citizenName: state.citizenName,
        isHost: state.isHost,
        inviteAccepted: true,
      }),
    });

    if (!joinRes.ok) {
      state.partyCode = null;
      return { ok: false, status: joinRes.status, error: joinRes.body?.error || 'VOICE_JOIN_FAILED', body: joinRes.body };
    }

    state.connected = true;
    state.joinedAtMs = Date.now();
    state.connectionQuality = 'GOOD';
    applyLocalMicTrackState();

    // Sync BOTH participants & peers from join response
    const existingPeers = normalizePeerList(joinRes.body);
    for (const p of existingPeers) {
      if (p.peerId !== state.citizenId && !state.blockedCitizens.has(p.peerId)) {
        const peerObj = ensurePeerConnection(p.peerId, p.name);
        if (peerObj && peerObj.pc && !peerObj.polite) {
          // Impolite peer initiates offer to existing room members
          try {
            peerObj.makingOffer = true;
            const offer = await peerObj.pc.createOffer();
            const patched = { type: offer.type, sdp: applyOpusBitrateSdp(offer.sdp, state.opusKbps) };
            await peerObj.pc.setLocalDescription(patched);
            await postSignal('offer', p.peerId, { sdp: peerObj.pc.localDescription });
          } catch (_) {} finally {
            peerObj.makingOffer = false;
          }
        }
      }
    }

    await postSignal('join', null, { name: state.citizenName });
    state.signalPollTimer = setInterval(pollSignals, 700);
    startSpeakingMonitor();
    emitState();
    return { ok: true, partyCode: state.partyCode, peers: existingPeers, state: getState() };
  }

  async function leaveParty(reason = 'USER_LEFT') {
    if (state.signalPollTimer) { clearInterval(state.signalPollTimer); state.signalPollTimer = null; }
    if (state.speakingRafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(state.speakingRafId);
      state.speakingRafId = null;
    }

    const durSec = state.joinedAtMs ? Math.max(0, Math.round((Date.now() - state.joinedAtMs) / 1000)) : 0;
    if (state.partyCode) {
      state.callMetadataLog.push({
        partyCode: state.partyCode,
        citizenId: state.citizenId,
        durationSec: durSec,
        reason,
        endedAtUtc: new Date().toISOString(),
        recordingEnabled: false,
      });
      await postSignal('leave', null, { reason }).catch(() => {});
      await apiJson(resolvedApi, '/api/rpg/voice/leave', {
        method: 'POST',
        body: JSON.stringify({ partyCode: state.partyCode, citizenId: state.citizenId, durationSec: durSec, reason }),
      }).catch(() => {});
    }

    for (const pid of Array.from(state.peers.keys())) removePeer(pid);

    stopAllVoiceTracksNow();

    state.connected = false;
    state.partyCode = null;
    state.joinedAtMs = null;
    state.micMuted = true;
    state.cameraEnabled = false;
    state.pttPressed = false;
    state.connectionQuality = 'IDLE';
    emitLocalStream();
    emitState();
    return { ok: true, durationSec: durSec };
  }

  function setMicMuted(muted) {
    state.micMuted = Boolean(muted);
    if (!state.micMuted && state.inputMode === 'PTT') state.inputMode = 'OPEN_MIC';
    return applyLocalMicTrackState();
  }

  function setInputMode(mode) {
    state.inputMode = mode === 'OPEN_MIC' ? 'OPEN_MIC' : 'PTT';
    return applyLocalMicTrackState();
  }

  function setPushToTalkPressed(pressed) {
    state.pttPressed = Boolean(pressed);
    if (state.pttPressed && state.micMuted) state.micMuted = false;
    return applyLocalMicTrackState();
  }

  function setSoundMuted(muted) {
    state.soundMuted = Boolean(muted);
    applySoundOutputState();
    return state.soundMuted;
  }

  // Citizen-owned Camera toggle (320x240 @ 15fps Cameo Medallion, adds/removes video track live)
  async function setCameraEnabled(enabled, customConstraints = null) {
    const wantOn = Boolean(enabled);
    if (!wantOn) {
      state.cameraEnabled = false;
      if (state.localVideoTrack) {
        try { state.localVideoTrack.stop(); } catch (_) {}
        if (state.localStream) {
          try { state.localStream.removeTrack(state.localVideoTrack); } catch (_) {}
        }
        state.localVideoTrack = null;
      }
      for (const p of state.peers.values()) {
        if (p.videoSender && p.pc) {
          try { await p.videoSender.replaceTrack(null); } catch (_) {}
        }
      }
      emitLocalStream();
      emitState();
      return { ok: true, cameraEnabled: false };
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return { ok: false, error: 'MEDIA_DEVICES_UNAVAILABLE', cameraEnabled: false };
    }
    try {
      const vStream = await navigator.mediaDevices.getUserMedia({
        video: customConstraints || CAMEO_VIDEO_CONSTRAINTS,
        audio: false,
      });
      const vTrack = vStream.getVideoTracks()[0];
      if (!vTrack) return { ok: false, error: 'NO_VIDEO_TRACK', cameraEnabled: false };
      state.localVideoTrack = vTrack;
      registerVoiceTrack(vTrack);
      state.cameraEnabled = true;

      if (!state.localStream) state.localStream = new MediaStream();
      state.localStream.getVideoTracks().forEach((old) => {
        try { old.stop(); state.localStream.removeTrack(old); } catch (_) {}
      });
      state.localStream.addTrack(vTrack);

      for (const p of state.peers.values()) {
        if (!p.pc) continue;
        if (p.videoSender) {
          try { await p.videoSender.replaceTrack(vTrack); } catch (_) {}
        } else {
          try { p.videoSender = p.pc.addTrack(vTrack, state.localStream); } catch (_) {}
        }
      }
      emitLocalStream();
      emitState();
      return { ok: true, cameraEnabled: true, trackId: vTrack.id, settings: vTrack.getSettings ? vTrack.getSettings() : {} };
    } catch (err) {
      state.cameraEnabled = false;
      emitState();
      return { ok: false, error: String(err?.message || err), cameraEnabled: false };
    }
  }

  const enableVideoTrack = (opts) => setCameraEnabled(true, opts);

  async function setForceRelay(enabled) {
    state.forceRelayIpShield = Boolean(enabled);
    emitState();
    return state.forceRelayIpShield;
  }

  function setAudioSpatialMode(mode) {
    state.spatialMode = mode === 'PARTY_RADIO' ? 'PARTY_RADIO' : 'SPATIAL_3D';
    for (const p of state.peers.values()) {
      if (p.analyser && p.panner && p.gainNode) {
        try {
          p.analyser.disconnect();
          p.panner.disconnect();
          if (state.spatialMode === 'SPATIAL_3D') {
            p.analyser.connect(p.panner);
            p.panner.connect(p.gainNode);
          } else {
            p.analyser.connect(p.gainNode);
          }
        } catch (_) {}
      }
    }
    emitState();
    return state.spatialMode;
  }

  function updateListenerPose(x, y, z, fwdX = 0, fwdZ = -1) {
    const ctx = state.audioCtx;
    if (!ctx || !ctx.listener) return;
    try {
      if (ctx.listener.positionX) {
        ctx.listener.positionX.value = Number(x) || 0;
        ctx.listener.positionY.value = Number(y) || 0;
        ctx.listener.positionZ.value = Number(z) || 0;
        ctx.listener.forwardX.value = Number(fwdX) || 0;
        ctx.listener.forwardY.value = 0;
        ctx.listener.forwardZ.value = Number(fwdZ) || -1;
      }
    } catch (_) {}
  }

  function updatePeerPosition(peerId, x, y, z) {
    const p = state.peers.get(peerId);
    if (!p) return;
    p.pos = { x: Number(x) || 0, y: Number(y) || 0, z: Number(z) || 0 };
    if (p.panner && p.panner.positionX) {
      p.panner.positionX.value = p.pos.x;
      p.panner.positionY.value = p.pos.y;
      p.panner.positionZ.value = p.pos.z;
    }
  }

  function mutePeer(peerId, muted = true) {
    const p = state.peers.get(peerId);
    if (!p) return false;
    p.mutedLocal = Boolean(muted);
    applySoundOutputState();
    return p.mutedLocal;
  }

  async function kickPeer(peerId) {
    if (!state.isHost) return { ok: false, reason: 'HOST_ONLY' };
    await postSignal('kick', peerId, { reason: 'KICKED_BY_HOST' });
    removePeer(peerId);
    return { ok: true, kicked: peerId };
  }

  function syncBlockedCitizens(blockedIds = []) {
    state.blockedCitizens = new Set((blockedIds || []).map((x) => String(x)));
    for (const bid of state.blockedCitizens) {
      if (state.peers.has(bid)) removePeer(bid);
    }
    emitState();
    return Array.from(state.blockedCitizens);
  }

  function handleWeakOrDroppedConnection(reason = 'WEAK_LINK') {
    if (!state.forceRelayIpShield) {
      state.forceRelayIpShield = true;
      state.opusKbps = OPUS_MIN_KBPS;
      state.connectionQuality = 'DEGRADED_RELAY_32K';
    } else {
      state.connectionQuality = 'DEGRADED_TO_TEXT';
      if (typeof onDegradeToText === 'function') {
        try { onDegradeToText({ reason, partyCode: state.partyCode }); } catch (_) {}
      }
    }
    emitState();
    return state.connectionQuality;
  }

  // Real RTCPeerConnection.getStats() telemetry across all active peers
  async function getPeerStats() {
    const perPeer = {};
    const totals = {
      peerCount: state.peers.size,
      connectedPeers: 0,
      outboundAudioPackets: 0,
      outboundAudioBytes: 0,
      inboundAudioPackets: 0,
      inboundAudioBytes: 0,
      outboundVideoPackets: 0,
      outboundVideoBytes: 0,
      inboundVideoPackets: 0,
      inboundVideoBytes: 0,
      framesDecoded: 0,
      maxFrameWidth: 0,
      maxFrameHeight: 0,
    };

    for (const [pid, p] of state.peers.entries()) {
      const s = {
        peerId: pid,
        name: p.name,
        connectionState: p.pc?.connectionState || p.connectionState,
        iceConnectionState: p.pc?.iceConnectionState || p.iceConnectionState,
        outboundAudioPackets: 0,
        outboundAudioBytes: 0,
        inboundAudioPackets: 0,
        inboundAudioBytes: 0,
        outboundVideoPackets: 0,
        outboundVideoBytes: 0,
        inboundVideoPackets: 0,
        inboundVideoBytes: 0,
        framesDecoded: 0,
        frameWidth: 0,
        frameHeight: 0,
        selectedCandidatePairType: null,
      };
      if (s.connectionState === 'connected' || s.iceConnectionState === 'connected' || s.iceConnectionState === 'completed') {
        totals.connectedPeers += 1;
      }
      if (p.pc && typeof p.pc.getStats === 'function') {
        try {
          const report = await p.pc.getStats();
          report.forEach((stat) => {
            if (stat.type === 'outbound-rtp') {
              if (stat.kind === 'audio') {
                s.outboundAudioPackets += Number(stat.packetsSent || 0);
                s.outboundAudioBytes += Number(stat.bytesSent || 0);
              } else if (stat.kind === 'video') {
                s.outboundVideoPackets += Number(stat.packetsSent || 0);
                s.outboundVideoBytes += Number(stat.bytesSent || 0);
              }
            } else if (stat.type === 'inbound-rtp') {
              if (stat.kind === 'audio') {
                s.inboundAudioPackets += Number(stat.packetsReceived || 0);
                s.inboundAudioBytes += Number(stat.bytesReceived || 0);
              } else if (stat.kind === 'video') {
                s.inboundVideoPackets += Number(stat.packetsReceived || 0);
                s.inboundVideoBytes += Number(stat.bytesReceived || 0);
                s.framesDecoded += Number(stat.framesDecoded || 0);
                if (Number(stat.frameWidth || 0) > s.frameWidth) s.frameWidth = Number(stat.frameWidth);
                if (Number(stat.frameHeight || 0) > s.frameHeight) s.frameHeight = Number(stat.frameHeight);
              }
            } else if (stat.type === 'candidate-pair' && stat.state === 'succeeded') {
              s.selectedCandidatePairType = stat.nominated ? 'nominated_succeeded' : 'succeeded';
            }
          });
        } catch (_) {}
      }
      totals.outboundAudioPackets += s.outboundAudioPackets;
      totals.outboundAudioBytes += s.outboundAudioBytes;
      totals.inboundAudioPackets += s.inboundAudioPackets;
      totals.inboundAudioBytes += s.inboundAudioBytes;
      totals.outboundVideoPackets += s.outboundVideoPackets;
      totals.outboundVideoBytes += s.outboundVideoBytes;
      totals.inboundVideoPackets += s.inboundVideoPackets;
      totals.inboundVideoBytes += s.inboundVideoBytes;
      totals.framesDecoded += s.framesDecoded;
      if (s.frameWidth > totals.maxFrameWidth) totals.maxFrameWidth = s.frameWidth;
      if (s.frameHeight > totals.maxFrameHeight) totals.maxFrameHeight = s.frameHeight;
      perPeer[pid] = s;
    }

    return { ok: true, measuredAtUtc: new Date().toISOString(), totals, perPeer };
  }

  function onKeyDown(ev) {
    if (ev.repeat || ev.key?.toLowerCase() !== 'v') return;
    const tag = (ev.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || ev.target?.isContentEditable) return;
    if (state.connected && state.inputMode === 'PTT') setPushToTalkPressed(true);
  }
  function onKeyUp(ev) {
    if (ev.key?.toLowerCase() !== 'v') return;
    if (state.connected && state.inputMode === 'PTT') setPushToTalkPressed(false);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
  }

  function getState() {
    return {
      version: RPG_VOICE_WEBRTC_VERSION,
      citizenId: state.citizenId,
      partyCode: state.partyCode,
      inviteOnly: state.inviteOnly,
      publicOpenMicAllowed: PUBLIC_OPEN_MIC_PLAZA_ALLOWED,
      maxSeats: MAX_PARTY_VOICE_SEATS,
      seatCount: state.connected ? state.peers.size + 1 : 0,
      connected: state.connected,
      micMuted: state.micMuted,
      cameraEnabled: state.cameraEnabled,
      soundMuted: state.soundMuted,
      inputMode: state.inputMode,
      pttPressed: state.pttPressed,
      forceRelayIpShield: state.forceRelayIpShield,
      iceTransportPolicy: state.forceRelayIpShield ? 'relay' : 'all',
      spatialMode: state.spatialMode,
      opusKbps: state.opusKbps,
      connectionQuality: state.connectionQuality,
      recordingEnabled: VOICE_RECORDING_ENABLED,
      serverRecording: SERVER_RECORDING_ENABLED,
      localSpeaking: state.localSpeaking,
      localLevel: state.localLevel,
      blockedCitizens: Array.from(state.blockedCitizens),
      peers: Array.from(state.peers.values()).map((p) => ({
        peerId: p.peerId,
        name: p.name,
        mutedLocal: p.mutedLocal,
        speaking: p.speaking,
        level: p.level,
        connectionState: p.connectionState,
        iceConnectionState: p.iceConnectionState,
        hasRemoteAudio: Boolean(p.remoteStream?.getAudioTracks().length),
        hasRemoteVideo: Boolean(p.remoteStream?.getVideoTracks().length),
      })),
      callMetadataLog: state.callMetadataLog.slice(-10),
    };
  }

  return {
    joinParty,
    leaveParty,
    setMicMuted,
    setCameraEnabled,
    enableVideoTrack,
    setSoundMuted,
    setInputMode,
    setPushToTalkPressed,
    setForceRelay,
    setAudioSpatialMode,
    updateListenerPose,
    updatePeerPosition,
    mutePeer,
    kickPeer,
    syncBlockedCitizens,
    handleWeakOrDroppedConnection,
    getPeerStats,
    getLocalStream: () => state.localStream,
    getState,
    dispose: () => {
      state.disposed = true;
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      }
      leaveParty('DISPOSED').catch(() => {});
    },
  };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_RPG_VOICE_V21 = Object.freeze({
    version: RPG_VOICE_WEBRTC_VERSION,
    MAX_PARTY_VOICE_SEATS,
    VOICE_RECORDING_ENABLED,
    CAMEO_VIDEO_CONSTRAINTS,
    applyOpusBitrateSdp,
    createRpgPartyVoiceV21,
  });
}
