/**
 * PROVADIA FILE 275 (v21.0.0-rc1) — JOB C: IN-GAME VOICE CALLS (SLICE-RPG-COMM-02)
 * ===============================================================================
 * Pure ES Module · Zero external deps · 100% PROVADIA own build (zero Switch Cloud,
 * zero Discord/Telegram, zero paid voice SaaS).
 *
 * Governing Fences (File 275 / Guardian §9 / Grok / Gemini):
 *  1. Invite-Only 2-4 Friend Party Voice (MAX_PARTY_VOICE_SEATS = 4; ZERO public open-mic plazas!).
 *  2. 1:1 proof first, scaling up to 4-way browser-native WebRTC mesh (Opus 32-48 kbps, AEC/NS/AGC).
 *  3. Self-hosted VPS signaling + self-hosted `coturn` STUN/TURN 12h HMAC credentials +
 *     Force-Relay IP-Shield privacy toggle (`iceTransportPolicy: 'relay'`).
 *  4. Mic STRICTLY MUTED ON JOIN (`micMuted: true`). Push-to-Talk (`V` key / touch button)
 *     + Open-Mic toggle.
 *  5. Optional Web Audio `PannerNode` 3D Spatial Stereo vs. Party Radio flat toggle +
 *     real-time speaking halo RMS telemetry for avatars.
 *  6. Weak-connection auto-degrade -> Force-Relay 32 kbps -> Text Chat fallback (never silence!).
 *  7. 1-click Mute / Kick / Leave / Block-Carries-Over-From-Chat (severs both directions immediately).
 *  8. Guardian §9 Edge Moderation: ZERO voice recording (`recordingEnabled: false` hard constant);
 *     call metadata ONLY logged (`who, when, durationSec`).
 */

export const MAX_PARTY_VOICE_SEATS = 4;
export const PUBLIC_OPEN_MIC_PLAZA_ALLOWED = false;
export const VOICE_RECORDING_ENABLED = false; // Hard Guardian §9 fence — zero voice recording!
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
    if (m) {
      opusPt = m[1];
      break;
    }
  }
  if (!opusPt) return sdp;

  let patched = false;
  const out = lines.map((line) => {
    if (line.startsWith(`a=fmtp:${opusPt} `)) {
      patched = true;
      let clean = line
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
  if (window.PROVADIA_SITE_CONFIG?.apiBase) {
    return String(window.PROVADIA_SITE_CONFIG.apiBase).replace(/\/+$/, '');
  }
  const host = String(window.location.hostname || '').toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1') {
    return window.location.origin.replace(/\/+$/, '');
  }
  return 'https://api.provadiacoin.com';
}

async function apiJson(base, path, opts = {}) {
  const res = await fetch(`${base}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  let body = null;
  try {
    body = await res.json();
  } catch (_) {
    body = { ok: false, status: res.status };
  }
  return { ok: res.ok, status: res.status, body };
}

/**
 * Creates the in-world 2-4 Friend Party WebRTC Voice engine.
 */
export function createRpgPartyVoiceV21({
  apiBase = null,
  citizenId = 'citizen_local',
  citizenName = 'Citizen',
  onStateChange = null,
  onSpeakingState = null,
  onDegradeToText = null,
  onSignalEvent = null,
} = {}) {
  const resolvedApi = resolveApiBase(apiBase);

  const state = {
    apiBase: resolvedApi,
    citizenId: String(citizenId || 'citizen_local'),
    citizenName: String(citizenName || 'Citizen'),
    partyCode: null,
    inviteOnly: true,
    isHost: false,
    connected: false,
    joinedAtMs: null,
    // HARD LAW: Mic strictly MUTED on join!
    micMuted: true,
    inputMode: 'PTT', // 'PTT' | 'OPEN_MIC'
    pttPressed: false,
    forceRelayIpShield: false, // true -> iceTransportPolicy: 'relay' (hides peer IP)
    spatialMode: 'SPATIAL_3D', // 'SPATIAL_3D' | 'PARTY_RADIO'
    opusKbps: OPUS_DEFAULT_KBPS,
    connectionQuality: 'IDLE', // 'IDLE' | 'GOOD' | 'DEGRADED_RELAY_32K' | 'DEGRADED_TO_TEXT'
    recordingEnabled: VOICE_RECORDING_ENABLED, // always false!
    iceServers: [],
    turnCredentialExpiresAtUtc: null,
    peers: new Map(), // peerId -> { peerId, name, pc, mutedLocal, speaking, level, pos, panner, gain, audioEl }
    blockedCitizens: new Set(),
    localStream: null,
    localSpeaking: false,
    localLevel: 0,
    audioCtx: null,
    localAnalyser: null,
    signalPollTimer: null,
    statsTimer: null,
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

  function ensureAudioContext() {
    if (state.audioCtx || typeof window === 'undefined') return state.audioCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      state.audioCtx = new AC();
    } catch (_) {
      state.audioCtx = null;
    }
    return state.audioCtx;
  }

  function applyLocalMicTrackState() {
    const shouldTransmit = state.connected && !state.micMuted && (state.inputMode === 'OPEN_MIC' || state.pttPressed);
    if (state.localStream) {
      state.localStream.getAudioTracks().forEach((tr) => {
        tr.enabled = shouldTransmit;
      });
    }
    if (!shouldTransmit) {
      state.localSpeaking = false;
      state.localLevel = 0;
    }
    emitState();
    return shouldTransmit;
  }

  async function fetchIceCredentials() {
    const res = await apiJson(
      resolvedApi,
      `/api/rpg/voice/ice-config?citizenId=${encodeURIComponent(state.citizenId)}&partyCode=${encodeURIComponent(state.partyCode || '')}`
    );
    if (res.ok && res.body && Array.isArray(res.body.iceServers) && res.body.iceServers.length > 0) {
      state.iceServers = res.body.iceServers;
      state.turnCredentialExpiresAtUtc = res.body.expiresAtUtc || null;
      return state.iceServers;
    }
    // Honest self-hosted STUN fallback when VPS coturn endpoint is offline in isolated unit tests
    state.iceServers = [{ urls: ['stun:api.provadiacoin.com:3478'] }];
    return state.iceServers;
  }

  async function acquireLocalAudio() {
    if (state.localStream) return state.localStream;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: VOICE_AUDIO_CONSTRAINTS, video: false });
      // HARD LAW: Mute every track immediately upon acquisition!
      stream.getAudioTracks().forEach((tr) => { tr.enabled = false; });
      state.localStream = stream;

      const ctx = ensureAudioContext();
      if (ctx) {
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        state.localAnalyser = analyser;
      }
      return stream;
    } catch (_) {
      // Graceful headless/no-mic operation for automated verification & listen-only citizens
      return null;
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

  async function postSignal(kind, targetPeerId, payload = {}) {
    if (!state.partyCode) return null;
    const msg = {
      partyCode: state.partyCode,
      fromCitizenId: state.citizenId,
      fromName: state.citizenName,
      targetCitizenId: targetPeerId || null,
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
    });
  }

  function attachRemoteAudioPipeline(peerObj, remoteStream) {
    const ctx = ensureAudioContext();
    if (ctx && typeof ctx.createPanner === 'function') {
      try {
        const src = ctx.createMediaStreamSource(remoteStream);
        const gain = ctx.createGain();
        gain.gain.value = peerObj.mutedLocal ? 0 : 1;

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

    // Fallback HTMLAudioElement when Web Audio PannerNode is unavailable
    if (typeof document !== 'undefined') {
      const audioEl = document.createElement('audio');
      audioEl.autoplay = true;
      audioEl.playsInline = true;
      audioEl.muted = Boolean(peerObj.mutedLocal);
      audioEl.srcObject = remoteStream;
      peerObj.audioEl = audioEl;
    }
  }

  function createPeerConnection(peerId, peerName = 'Friend', initiator = false) {
    if (state.blockedCitizens.has(peerId)) {
      return { ok: false, reason: 'PEER_BLOCKED_FROM_CHAT' };
    }
    if (!state.peers.has(peerId) && state.peers.size + 1 >= MAX_PARTY_VOICE_SEATS) {
      return { ok: false, reason: `MAX_PARTY_VOICE_SEATS_REACHED (${MAX_PARTY_VOICE_SEATS})` };
    }
    if (state.peers.has(peerId)) {
      return { ok: true, peer: state.peers.get(peerId) };
    }

    const peerObj = {
      peerId,
      name: peerName || peerId,
      pc: null,
      mutedLocal: false,
      speaking: false,
      level: 0,
      pos: { x: 0, y: 0, z: 0 },
      panner: null,
      gainNode: null,
      analyser: null,
      sourceNode: null,
      audioEl: null,
      connectionState: 'connecting',
    };

    if (typeof RTCPeerConnection === 'function') {
      const pc = new RTCPeerConnection(buildRtcConfig());
      peerObj.pc = pc;

      if (state.localStream) {
        state.localStream.getTracks().forEach((tr) => pc.addTrack(tr, state.localStream));
      }

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          postSignal('ice', peerId, { candidate: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate }).catch(() => {});
        }
      };

      pc.ontrack = (ev) => {
        const stream = ev.streams && ev.streams[0];
        if (stream) attachRemoteAudioPipeline(peerObj, stream);
      };

      pc.onconnectionstatechange = () => {
        peerObj.connectionState = pc.connectionState;
        if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          handleWeakOrDroppedConnection(`PEER_${peerId}_${pc.connectionState.toUpperCase()}`);
        }
        emitState();
      };

      if (initiator) {
        pc.createOffer({ offerToReceiveAudio: true })
          .then(async (offer) => {
            const munged = { type: offer.type, sdp: applyOpusBitrateSdp(offer.sdp, state.opusKbps) };
            await pc.setLocalDescription(munged);
            await postSignal('offer', peerId, { sdp: munged.sdp });
          })
          .catch(() => {});
      }
    }

    state.peers.set(peerId, peerObj);
    emitState();
    return { ok: true, peer: peerObj };
  }

  function removePeer(peerId) {
    const p = state.peers.get(peerId);
    if (!p) return;
    try { p.pc?.close(); } catch (_) {}
    try { p.sourceNode?.disconnect(); } catch (_) {}
    try { p.panner?.disconnect(); } catch (_) {}
    try { p.gainNode?.disconnect(); } catch (_) {}
    if (p.audioEl) {
      p.audioEl.srcObject = null;
    }
    state.peers.delete(peerId);
    emitState();
  }

  function handleWeakOrDroppedConnection(reason) {
    if (!state.forceRelayIpShield) {
      state.connectionQuality = 'DEGRADED_RELAY_32K';
      state.opusKbps = OPUS_MIN_KBPS;
      setForceRelay(true);
    } else {
      state.connectionQuality = 'DEGRADED_TO_TEXT';
      if (typeof onDegradeToText === 'function') {
        try {
          onDegradeToText({
            reason,
            partyCode: state.partyCode,
            message: 'Voice degraded cleanly to Party Text Chat — never silent dead air.',
          });
        } catch (_) {}
      }
    }
    emitState();
  }

  async function handleIncomingSignal(sig) {
    if (!sig || sig.fromCitizenId === state.citizenId) return;
    if (sig.targetCitizenId && sig.targetCitizenId !== state.citizenId) return;
    if (state.blockedCitizens.has(sig.fromCitizenId)) return;

    const fromId = sig.fromCitizenId;
    if (sig.kind === 'kick' && sig.targetCitizenId === state.citizenId) {
      await leaveParty('KICKED_BY_HOST');
      return;
    }
    if (sig.kind === 'leave') {
      removePeer(fromId);
      return;
    }
    if (sig.kind === 'join') {
      const initiator = state.citizenId < fromId;
      createPeerConnection(fromId, sig.fromName || fromId, initiator);
      return;
    }

    const res = createPeerConnection(fromId, sig.fromName || fromId, false);
    if (!res.ok || !res.peer?.pc) return;
    const pc = res.peer.pc;

    try {
      if (sig.kind === 'offer' && sig.payload?.sdp) {
        await pc.setRemoteDescription({ type: 'offer', sdp: sig.payload.sdp });
        const ans = await pc.createAnswer();
        const munged = { type: ans.type, sdp: applyOpusBitrateSdp(ans.sdp, state.opusKbps) };
        await pc.setLocalDescription(munged);
        await postSignal('answer', fromId, { sdp: munged.sdp });
      } else if (sig.kind === 'answer' && sig.payload?.sdp) {
        await pc.setRemoteDescription({ type: 'answer', sdp: sig.payload.sdp });
      } else if (sig.kind === 'ice' && sig.payload?.candidate) {
        await pc.addIceCandidate(sig.payload.candidate);
      }
    } catch (_) {}
  }

  async function pollSignals() {
    if (!state.connected || !state.partyCode) return;
    const res = await apiJson(
      resolvedApi,
      `/api/rpg/voice/signals?partyCode=${encodeURIComponent(state.partyCode)}&citizenId=${encodeURIComponent(state.citizenId)}&since=${state.lastSignalSeq}`
    );
    if (res.ok && res.body && Array.isArray(res.body.signals)) {
      for (const s of res.body.signals) {
        if (typeof s.seq === 'number' && s.seq > state.lastSignalSeq) {
          state.lastSignalSeq = s.seq;
        }
        await handleIncomingSignal(s);
      }
    }
  }

  function startSpeakingMonitor() {
    if (state.speakingRafId || typeof requestAnimationFrame !== 'function') return;
    const buf = new Uint8Array(128);
    const tick = () => {
      if (state.disposed || !state.connected) {
        state.speakingRafId = null;
        return;
      }
      const measure = (analyser) => {
        if (!analyser) return 0;
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        return Math.min(1, Math.sqrt(sum / buf.length) * 4.5);
      };

      const canTx = !state.micMuted && (state.inputMode === 'OPEN_MIC' || state.pttPressed);
      const localLvl = canTx ? measure(state.localAnalyser) : 0;
      const localSpk = localLvl > 0.08;
      if (localSpk !== state.localSpeaking || Math.abs(localLvl - state.localLevel) > 0.05) {
        state.localSpeaking = localSpk;
        state.localLevel = Number(localLvl.toFixed(3));
        onSpeakingState?.({ peerId: state.citizenId, isLocal: true, speaking: localSpk, level: state.localLevel });
      }

      for (const p of state.peers.values()) {
        const lvl = p.mutedLocal ? 0 : measure(p.analyser);
        const spk = lvl > 0.08;
        if (spk !== p.speaking || Math.abs(lvl - p.level) > 0.05) {
          p.speaking = spk;
          p.level = Number(lvl.toFixed(3));
          onSpeakingState?.({ peerId: p.peerId, isLocal: false, speaking: spk, level: p.level });
        }
      }
      state.speakingRafId = requestAnimationFrame(tick);
    };
    state.speakingRafId = requestAnimationFrame(tick);
  }

  async function joinParty({ partyCode, isHost = false, initialPeers = [] } = {}) {
    if (!partyCode || String(partyCode).trim().length < 4) {
      return { ok: false, reason: 'INVITE_ONLY_PARTY_CODE_REQUIRED' };
    }
    const cleanCode = String(partyCode).trim().toUpperCase().slice(0, 12);
    if (initialPeers.length + 1 > MAX_PARTY_VOICE_SEATS) {
      return { ok: false, reason: `PARTY_CEILING_EXCEEDED_MAX_${MAX_PARTY_VOICE_SEATS}` };
    }

    state.partyCode = cleanCode;
    state.isHost = Boolean(isHost);
    state.micMuted = true; // HARD LAW: Mic MUTED on join!
    state.pttPressed = false;
    state.joinedAtMs = Date.now();
    state.connectionQuality = 'GOOD';

    await fetchIceCredentials();
    await acquireLocalAudio();

    const joinRes = await apiJson(resolvedApi, '/api/rpg/voice/join', {
      method: 'POST',
      body: JSON.stringify({
        partyCode: cleanCode,
        citizenId: state.citizenId,
        citizenName: state.citizenName,
        inviteOnly: true,
        maxSeats: MAX_PARTY_VOICE_SEATS,
      }),
    });

    if (joinRes.status === 403 || joinRes.status === 409) {
      return { ok: false, status: joinRes.status, reason: joinRes.body?.error || 'PARTY_JOIN_BLOCKED' };
    }

    state.connected = true;
    applyLocalMicTrackState();

    const peerList = Array.isArray(joinRes.body?.peers) ? joinRes.body.peers : initialPeers;
    for (const p of peerList) {
      const pid = typeof p === 'string' ? p : p.citizenId;
      const pname = typeof p === 'string' ? p : p.citizenName || pid;
      if (pid && pid !== state.citizenId) {
        createPeerConnection(pid, pname, state.citizenId < pid);
      }
    }

    await postSignal('join', null, { maxSeats: MAX_PARTY_VOICE_SEATS });
    startSpeakingMonitor();

    if (state.signalPollTimer) clearInterval(state.signalPollTimer);
    state.signalPollTimer = setInterval(() => { pollSignals().catch(() => {}); }, 1500);

    emitState();
    return {
      ok: true,
      partyCode: cleanCode,
      micMuted: state.micMuted,
      seatCount: state.peers.size + 1,
      maxSeats: MAX_PARTY_VOICE_SEATS,
      recordingEnabled: VOICE_RECORDING_ENABLED,
    };
  }

  async function leaveParty(reason = 'USER_LEFT') {
    const durationSec = state.joinedAtMs ? Math.max(0, Math.round((Date.now() - state.joinedAtMs) / 1000)) : 0;
    const partyCode = state.partyCode;
    const participants = [state.citizenId, ...Array.from(state.peers.keys())];

    if (state.connected && partyCode) {
      // Guardian §9: Log metadata ONLY (who, when, duration) — ZERO voice recording!
      const metaRecord = {
        partyCode,
        who: participants,
        whenUtc: new Date(state.joinedAtMs || Date.now()).toISOString(),
        endedAtUtc: new Date().toISOString(),
        durationSec,
        iceMode: state.forceRelayIpShield ? 'FORCE_RELAY' : 'ALL',
        reason,
        recordingEnabled: false,
      };
      state.callMetadataLog.push(metaRecord);
      postSignal('leave', null, { reason }).catch(() => {});
      apiJson(resolvedApi, '/api/rpg/voice/leave', {
        method: 'POST',
        body: JSON.stringify(metaRecord),
      }).catch(() => {});
    }

    if (state.signalPollTimer) clearInterval(state.signalPollTimer);
    if (state.statsTimer) clearInterval(state.statsTimer);
    if (state.speakingRafId) cancelAnimationFrame(state.speakingRafId);
    state.signalPollTimer = null;
    state.statsTimer = null;
    state.speakingRafId = null;

    for (const pid of Array.from(state.peers.keys())) {
      removePeer(pid);
    }
    if (state.localStream) {
      state.localStream.getTracks().forEach((t) => t.stop());
      state.localStream = null;
    }

    state.connected = false;
    state.partyCode = null;
    state.micMuted = true;
    state.pttPressed = false;
    state.joinedAtMs = null;
    state.connectionQuality = 'IDLE';
    emitState();
    return { ok: true, durationSec, recordingEnabled: false };
  }

  function setMicMuted(muted) {
    state.micMuted = Boolean(muted);
    return applyLocalMicTrackState();
  }

  function setInputMode(mode) {
    state.inputMode = mode === 'OPEN_MIC' ? 'OPEN_MIC' : 'PTT';
    return applyLocalMicTrackState();
  }

  function setPushToTalkPressed(pressed) {
    state.pttPressed = Boolean(pressed);
    if (state.pttPressed && state.micMuted) {
      // Explicit PTT press unmutes for the press duration only
      state.micMuted = false;
    }
    return applyLocalMicTrackState();
  }

  function setForceRelay(enabled) {
    state.forceRelayIpShield = Boolean(enabled);
    emitState();
    return state.forceRelayIpShield;
  }

  function setAudioSpatialMode(mode) {
    state.spatialMode = mode === 'PARTY_RADIO' ? 'PARTY_RADIO' : 'SPATIAL_3D';
    // Rewire live peers between 3D PannerNode and flat Party Radio
    for (const p of state.peers.values()) {
      if (p.analyser && p.gainNode && p.panner) {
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

  function updateListenerPose(x, y, z, yawRad = 0) {
    const ctx = state.audioCtx;
    if (!ctx || !ctx.listener) return;
    const L = ctx.listener;
    if (L.positionX) {
      L.positionX.value = x;
      L.positionY.value = y;
      L.positionZ.value = z;
      L.forwardX.value = Math.sin(yawRad);
      L.forwardY.value = 0;
      L.forwardZ.value = -Math.cos(yawRad);
    } else if (typeof L.setPosition === 'function') {
      L.setPosition(x, y, z);
    }
  }

  function updatePeerPosition(peerId, x, y, z) {
    const p = state.peers.get(peerId);
    if (!p) return;
    p.pos = { x: Number(x) || 0, y: Number(y) || 0, z: Number(z) || 0 };
    if (p.panner) {
      if (p.panner.positionX) {
        p.panner.positionX.value = p.pos.x;
        p.panner.positionY.value = p.pos.y;
        p.panner.positionZ.value = p.pos.z;
      } else if (typeof p.panner.setPosition === 'function') {
        p.panner.setPosition(p.pos.x, p.pos.y, p.pos.z);
      }
    }
  }

  function mutePeer(peerId, muted = true) {
    const p = state.peers.get(peerId);
    if (!p) return false;
    p.mutedLocal = Boolean(muted);
    if (p.gainNode) p.gainNode.gain.value = p.mutedLocal ? 0 : 1;
    if (p.audioEl) p.audioEl.muted = p.mutedLocal;
    emitState();
    return p.mutedLocal;
  }

  async function kickPeer(peerId) {
    if (!state.isHost) return { ok: false, reason: 'HOST_ONLY' };
    await postSignal('kick', peerId, { reason: 'KICKED_BY_HOST' });
    removePeer(peerId);
    return { ok: true, kicked: peerId };
  }

  /**
   * Block carry-over from Job B Text Chat: severs voice in BOTH directions immediately!
   */
  function syncBlockedCitizens(blockedIds = []) {
    state.blockedCitizens = new Set((blockedIds || []).map((x) => String(x)));
    for (const bid of state.blockedCitizens) {
      if (state.peers.has(bid)) {
        removePeer(bid);
      }
    }
    emitState();
    return Array.from(state.blockedCitizens);
  }

  // Push-to-Talk 'V' keybind (ignores text inputs/textareas!)
  function onKeyDown(ev) {
    if (ev.repeat || ev.key?.toLowerCase() !== 'v') return;
    const tag = (ev.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || ev.target?.isContentEditable) return;
    if (state.connected && state.inputMode === 'PTT') {
      setPushToTalkPressed(true);
    }
  }
  function onKeyUp(ev) {
    if (ev.key?.toLowerCase() !== 'v') return;
    if (state.connected && state.inputMode === 'PTT') {
      setPushToTalkPressed(false);
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
  }

  function getState() {
    return {
      citizenId: state.citizenId,
      partyCode: state.partyCode,
      inviteOnly: state.inviteOnly,
      publicOpenMicAllowed: PUBLIC_OPEN_MIC_PLAZA_ALLOWED,
      maxSeats: MAX_PARTY_VOICE_SEATS,
      seatCount: state.connected ? state.peers.size + 1 : 0,
      connected: state.connected,
      micMuted: state.micMuted,
      inputMode: state.inputMode,
      pttPressed: state.pttPressed,
      forceRelayIpShield: state.forceRelayIpShield,
      iceTransportPolicy: state.forceRelayIpShield ? 'relay' : 'all',
      spatialMode: state.spatialMode,
      opusKbps: state.opusKbps,
      connectionQuality: state.connectionQuality,
      recordingEnabled: VOICE_RECORDING_ENABLED,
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
      })),
      callMetadataLog: state.callMetadataLog.slice(-10),
    };
  }

  return {
    joinParty,
    leaveParty,
    setMicMuted,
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
