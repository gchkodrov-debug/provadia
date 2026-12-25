// /v77-hypercity/v81_earth_input_gate.mjs
// PROVADIA v81 — Earth-Dimension input gate (v80 loader slot 'earthGate', mounted FIRST so its window capture listeners
// run before every city module). While the Earth Dimension owns the screen (window.__v81EarthActive) keyboard events are
// forwarded to the dimension and stopped, so city controls ([K]/[M]/WASD/E…) never act on the paused city underneath.
// Text inputs and any yielded overlay (remodel studio / commerce, window.__v81EarthYield) pass through untouched.
// A PROVADIA Production.
export const V81_GATE_VERSION = '81.0.0-earth-input-gate';
export function mount() {
  const stats = { forwarded: 0, passed: 0 };
  const isText = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
  const gate = (down) => (e) => {
    if (!window.__v81EarthActive || window.__v81EarthYield || isText(e.target)) { stats.passed++; return; }
    stats.forwarded++;
    try { if (typeof window.__v81EarthKeyHandler === 'function') window.__v81EarthKeyHandler(e, down); } catch (_) { }
    e.stopImmediatePropagation();
    if (/^(Space|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|PageUp|PageDown)$/.test(e.code)) e.preventDefault();
  };
  const kd = gate(true), ku = gate(false);
  window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true);
  return { update() { }, dispose() { window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); }, stats: () => ({ version: V81_GATE_VERSION, ...stats }) };
}
export default mount;
