// PROVADIA Presence Bus v65.7 — real, PII-free, same-browser presence.
// Honest scope: BroadcastChannel only (tabs/windows of this browser on this
// origin). There is no presence server, so no cross-device count is claimed.
// Solo = 1. No bots, no invented activity, no random numbers anywhere.
// A PROVADIA Production.

const CHANNEL = 'provadia_nervous_system_bus';
const HEARTBEAT_MS = 3000;
const TTL_MS = 15000;
const peers = new Map(); // sessionId -> { world, seen }
const pulseCallbacks = new Set();
let channel = null;
let currentWorld = readWorld();

function readWorld() {
  try {
    return document.documentElement.dataset.pvWorld || location.pathname || '/';
  } catch { return '/'; }
}

function makeSessionId() {
  try {
    const saved = sessionStorage.getItem('pv_session_id');
    if (saved) return saved;
  } catch { /* storage may be unavailable */ }
  let id;
  try { id = crypto.randomUUID(); }
  catch { id = 'pv-' + Date.now().toString(36) + '-' + performance.now().toString(36).replace('.', ''); }
  try { sessionStorage.setItem('pv_session_id', id); } catch { /* keep in memory */ }
  return id;
}

export const sessionId = makeSessionId();

function prune() {
  const now = Date.now();
  for (const [id, peer] of peers) {
    if (id !== sessionId && now - peer.seen > TTL_MS) peers.delete(id);
  }
  peers.set(sessionId, { world: currentWorld, seen: now });
}

function post(message) {
  try { channel?.postMessage(message); } catch { /* channel closed/unavailable */ }
}

function heartbeat() {
  prune();
  // Only an opaque session id, a world path and a timestamp ever leave here.
  post({ type: 'CITIZEN_PRESENCE_LEASE', sessionId, world: currentWorld, t: Date.now() });
}

export function total() {
  try { prune(); return Math.max(1, peers.size); } catch { return 1; }
}

export function inWorld(w) {
  try {
    prune();
    const target = w || currentWorld;
    let n = 0;
    for (const peer of peers.values()) if (peer.world === target) n += 1;
    return target === currentWorld ? Math.max(1, n) : n;
  } catch { return w === currentWorld ? 1 : 0; }
}

export function world() { return currentWorld; }

export function setWorld(w) {
  try {
    if (typeof w === 'string' && w) {
      currentWorld = w;
      try { document.documentElement.dataset.pvWorld = w; } catch { /* ignore */ }
      heartbeat();
      renderCounts();
    }
  } catch { /* guarded */ }
  return currentWorld;
}

export function onPulse(cb) {
  if (typeof cb === 'function') pulseCallbacks.add(cb);
  return () => { try { pulseCallbacks.delete(cb); } catch { /* ignore */ } };
}

function deliverPulse(detail) {
  for (const cb of [...pulseCallbacks]) {
    try { cb(detail); } catch { /* one listener never breaks the bus */ }
  }
  try { window.dispatchEvent(new CustomEvent('provadia:sign-in-pulse', { detail })); } catch { /* ignore */ }
}

export function pulse(kind, dest, label) {
  const detail = {
    type: 'CITIZEN_SIGN_IN_PULSE',
    kind: typeof kind === 'string' ? kind : 'guest',
    dest: typeof dest === 'string' ? dest : currentWorld,
    label: typeof label === 'string' ? label : '',
    t: Date.now(),
  };
  post(detail);
  deliverPulse(detail);
  return detail;
}

function renderCounts() {
  try {
    const t = String(total());
    document.querySelectorAll('[data-pv-presence-total]').forEach((el) => {
      if (el.textContent !== t) el.textContent = t;
    });
    document.querySelectorAll('[data-pv-presence-world]').forEach((el) => {
      const n = String(inWorld(el.getAttribute('data-pv-presence-world') || undefined));
      if (el.textContent !== n) el.textContent = n;
    });
  } catch { /* DOM not ready / guarded */ }
}

try {
  if (typeof BroadcastChannel === 'function') {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event) => {
      try {
        const m = event?.data;
        if (!m || typeof m !== 'object') return;
        if (m.type === 'CITIZEN_PRESENCE_LEASE' && typeof m.sessionId === 'string') {
          const isNew = !peers.has(m.sessionId);
          peers.set(m.sessionId, { world: typeof m.world === 'string' ? m.world : '/', seen: Date.now() });
          renderCounts();
          if (isNew && m.sessionId !== sessionId) heartbeat(); // let the newcomer see us at once
        } else if (m.type === 'CITIZEN_PRESENCE_LEAVE' && typeof m.sessionId === 'string') {
          peers.delete(m.sessionId);
          renderCounts();
        } else if (m.type === 'CITIZEN_SIGN_IN_PULSE') {
          deliverPulse({
            type: 'CITIZEN_SIGN_IN_PULSE',
            kind: typeof m.kind === 'string' ? m.kind : 'guest',
            dest: typeof m.dest === 'string' ? m.dest : '/',
            label: typeof m.label === 'string' ? m.label : '',
            t: typeof m.t === 'number' ? m.t : Date.now(),
          });
        }
      } catch { /* malformed message ignored */ }
    };
  }
} catch { channel = null; }

try {
  prune();
  heartbeat();
  renderCounts();
  setInterval(heartbeat, HEARTBEAT_MS);
  setInterval(renderCounts, 1000);
  document.addEventListener('visibilitychange', () => { try { if (!document.hidden) heartbeat(); } catch { /* ignore */ } });
  window.addEventListener('pagehide', () => post({ type: 'CITIZEN_PRESENCE_LEAVE', sessionId, t: Date.now() }));
} catch { /* guarded */ }

export const PROVADIA_PRESENCE = { total, inWorld, setWorld, pulse, onPulse, sessionId, world };

try { window.PROVADIA_PRESENCE = PROVADIA_PRESENCE; } catch { /* ignore */ }

export default PROVADIA_PRESENCE;
