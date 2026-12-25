// /v77-hypercity/v81_earth/hud.mjs
// PROVADIA v81 — Earth Dimension HUD: obsidian + 24k-gold glass panels, mode switches (ORBIT / STREET / HARBOR / DIVE),
// live 177-nation index + presets, fleet boarding list, vessel / SW-336 telemetry, gold depth · pressure · sonar HUD,
// kinetic stage readout, touch controls for mobile, and the mandatory open-data attribution footer. A PROVADIA Production.

const CSS = `
#v81e-root{position:fixed;inset:0;z-index:2147482500;background:#050505;font-family:Inter,system-ui,Segoe UI,Roboto,sans-serif;color:#f6f1e7;user-select:none;-webkit-user-select:none;touch-action:none}
#v81e-root canvas.v81e-gl{position:absolute;inset:0;width:100%;height:100%;display:block}
.v81e-panel{position:absolute;background:rgba(5,5,7,.82);border:1px solid rgba(212,175,55,.55);border-radius:12px;box-shadow:0 6px 28px rgba(0,0,0,.5),inset 0 0 0 1px rgba(247,220,121,.06);backdrop-filter:blur(6px);box-sizing:border-box}
#v81e-title{left:12px;top:12px;padding:9px 12px;max-width:min(430px,44vw)}
#v81e-title b{color:#f7dc79;letter-spacing:.08em;font-size:12.5px}
#v81e-title .v81e-sub{font-size:11px;color:#d9cfb8;margin-top:3px;line-height:1.45;font-variant-numeric:tabular-nums}
#v81e-bar{right:12px;top:12px;padding:6px;display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;max-width:min(640px,52vw)}
.v81e-btn{background:linear-gradient(180deg,#14120c,#050505);color:#f7dc79;border:1px solid rgba(212,175,55,.6);border-radius:8px;padding:6px 9px;font-size:11px;font-weight:700;letter-spacing:.05em;cursor:pointer;white-space:nowrap}
.v81e-btn:hover,.v81e-btn.on{background:linear-gradient(180deg,#3a2f10,#141006);color:#fff3c4}
#v81e-menu{right:12px;top:58px;width:min(340px,86vw);max-height:62vh;overflow:auto;padding:10px;display:none}
#v81e-menu h4{margin:8px 0 5px;color:#f7dc79;font-size:11px;letter-spacing:.1em}
#v81e-menu input{width:100%;box-sizing:border-box;background:#0b0b0d;border:1px solid rgba(212,175,55,.5);border-radius:7px;color:#f6f1e7;padding:6px 8px;font-size:12px}
#v81e-menu .v81e-item{display:block;width:100%;text-align:left;margin:2px 0;background:transparent;border:0;border-bottom:1px solid rgba(212,175,55,.12);color:#efe6cf;font-size:11.5px;padding:5px 3px;cursor:pointer}
#v81e-menu .v81e-item:hover{color:#fff3c4;background:rgba(212,175,55,.08)}
#v81e-tel{left:12px;bottom:46px;padding:9px 12px;min-width:220px;max-width:min(380px,30vw);font-size:11.5px;line-height:1.5;display:none;font-variant-numeric:tabular-nums}
#v81e-tel b{color:#f7dc79}
#v81e-depth{right:12px;top:50%;transform:translateY(-50%);padding:10px 12px;width:200px;display:none;font-variant-numeric:tabular-nums}
#v81e-depth .v81e-big{font-size:26px;font-weight:800;color:#f7dc79;letter-spacing:.02em}
#v81e-depth .v81e-row{font-size:11px;color:#e8dfc6;margin-top:2px}
#v81e-depth canvas{width:176px;height:176px;margin-top:6px;border-radius:50%;border:1px solid rgba(212,175,55,.6);background:radial-gradient(circle,#07130f,#020504)}
#v81e-help{left:50%;transform:translateX(-50%);bottom:46px;padding:6px 12px;font-size:11px;color:#e6dcc2;white-space:nowrap;max-width:36vw;overflow:hidden;text-overflow:ellipsis}
#v81e-attr{right:8px;bottom:8px;padding:5px 9px;font-size:10px;color:#d9cfb8;max-width:94vw;text-align:right;line-height:1.35}
#v81e-attr a{color:#f7dc79;text-decoration:none}
#v81e-toast{left:50%;top:70px;transform:translateX(-50%);padding:8px 14px;font-size:12px;color:#fff3c4;display:none;max-width:86vw;text-align:center}
#v81e-pad{left:14px;bottom:110px;display:none;width:132px;height:132px;background:transparent;border:0;box-shadow:none}
#v81e-pad button{position:absolute;width:42px;height:42px;border-radius:50%;font-size:16px;padding:0}
#v81e-load{left:50%;top:50%;transform:translate(-50%,-50%);padding:12px 18px;font-size:12px;color:#f7dc79;display:none}
@media (max-width:640px){
  #v81e-title{left:8px;right:8px;top:8px;max-width:none;padding:6px 9px}
  #v81e-title b{font-size:11px}
  #v81e-title .v81e-sub{font-size:9.5px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #v81e-bar{left:8px;right:8px;top:68px;max-width:none;justify-content:center;gap:4px;padding:4px 6px}
  .v81e-btn{padding:4px 6px;font-size:9.5px}
  #v81e-toast{top:46%;transform:translate(-50%,-50%);font-size:10.5px;padding:6px 10px;max-width:calc(100vw - 24px)}
  #v81e-menu{left:8px;right:8px;top:132px;width:auto;max-height:46vh;z-index:4}
  #v81e-help{display:none}
  #v81e-tel{left:8px;top:132px;bottom:auto;min-width:0;max-width:calc(100vw - 178px);font-size:9.5px;line-height:1.35;padding:6px 8px}
  #v81e-depth{right:8px;top:auto;bottom:56px;transform:none;width:158px;padding:7px 8px}
  #v81e-depth .v81e-big{font-size:18px}
  #v81e-depth .v81e-row{font-size:9.5px}
  #v81e-depth canvas{width:112px;height:112px;display:block;margin:5px auto 0}
  #v81e-pad{left:8px;bottom:56px;width:126px;height:126px}
  #v81e-pad button{width:38px;height:38px;font-size:14px}
  #v81e-attr{left:8px;right:8px;bottom:6px;max-width:none;font-size:8.5px;line-height:1.25;padding:4px 7px;text-align:center}
}
`;

export class Hud {
  constructor(root, { mobile = false } = {}) {
    this.root = root; this.mobile = mobile; this.handlers = {};
    const st = document.createElement('style'); st.textContent = CSS; root.appendChild(st);
    const el = (id, cls = 'v81e-panel', html = '') => { const d = document.createElement('div'); d.id = id; d.className = cls; d.innerHTML = html; root.appendChild(d); return d; };
    this.title = el('v81e-title', 'v81e-panel', '<b>🌍 PROVADIA ANIMATED EARTH · v81</b><div class="v81e-sub" id="v81e-sub">Booting geodata worker…</div>');
    this.bar = el('v81e-bar');
    const btns = [['orbit', '🛰 ORBIT'], ['street', '🚶 STREET'], ['harbor', '⚓ HARBOR'], ['dive', '🌊 DIVE'], ['fleet', '🚢 FLEET'], ['places', '🗺 177 NATIONS'], ['time', '🌓 TIME'], ['exit', '✕ CITY']];
    this.btn = {}; for (const [k, label] of btns) { const b = document.createElement('button'); b.className = 'v81e-btn'; b.type = 'button'; b.textContent = label; b.dataset.k = k; b.addEventListener('click', (e) => { e.stopPropagation(); this.emit('btn', k); }); this.bar.appendChild(b); this.btn[k] = b; }
    this.menu = el('v81e-menu');
    this.tel = el('v81e-tel'); this.depth = el('v81e-depth', 'v81e-panel', '<div style="font-size:10.5px;color:#d9cfb8;letter-spacing:.1em">DEPTH · PRESSURE · SONAR</div><div class="v81e-big" id="v81e-d">0 m</div><div id="v81e-drows"></div><canvas id="v81e-sonar" width="176" height="176"></canvas>');
    this.help = el('v81e-help'); this.attr = el('v81e-attr'); this.toastEl = el('v81e-toast'); this.load = el('v81e-load');
    this.attr.innerHTML = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, <a href="https://docs.overturemaps.org/attribution" target="_blank" rel="noopener">Overture Maps Foundation</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · Terrain: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">Mapzen Terrain Tiles / AWS Open Data</a> (SRTM, GMTED2010, ETOPO1, NED…) · A PROVADIA Production.';
    this.pad = el('v81e-pad', 'v81e-panel'); this.padKeys = {};
    for (const [k, l, x, y] of [['w', '▲', 45, 0], ['s', '▼', 45, 90], ['a', '◀', 0, 45], ['d', '▶', 90, 45]]) { const b = document.createElement('button'); b.className = 'v81e-btn'; b.textContent = l; b.style.left = x + 'px'; b.style.top = y + 'px'; const on = (v) => (e) => { e.preventDefault(); e.stopPropagation(); this.padKeys[k] = v; }; b.addEventListener('pointerdown', on(true)); b.addEventListener('pointerup', on(false)); b.addEventListener('pointerleave', on(false)); this.pad.appendChild(b); }
    this.sonar = this.depth.querySelector('#v81e-sonar').getContext('2d');
    this.menuOpen = null;
  }
  on(ev, fn) { (this.handlers[ev] ||= []).push(fn); }
  emit(ev, ...a) { (this.handlers[ev] || []).forEach((f) => { try { f(...a); } catch (e) { console.warn('[v81-hud]', e && e.message); } }); }
  setSub(html) { this.title.querySelector('#v81e-sub').innerHTML = html; }
  setMode(mode) { for (const [k, b] of Object.entries(this.btn)) b.classList.toggle('on', k === mode); this.pad.style.display = (this.mobile && (mode === 'street' || mode === 'pilot' || mode === 'dive')) ? 'block' : 'none'; }
  setHelp(t) { this.help.textContent = t; }
  toast(t, ms = 2600) { this.toastEl.textContent = t; this.toastEl.style.display = 'block'; clearTimeout(this._tt); this._tt = setTimeout(() => { this.toastEl.style.display = 'none'; }, ms); }
  loading(t) { this.load.style.display = t ? 'block' : 'none'; if (t) this.load.textContent = t; }
  telemetry(lines) { if (!lines) { this.tel.style.display = 'none'; return; } this.tel.style.display = 'block'; this.tel.innerHTML = lines; }
  depthHud(d) {
    if (!d) { this.depth.style.display = 'none'; return; } this.depth.style.display = 'block';
    this.depth.querySelector('#v81e-d').textContent = Math.round(d.depth).toLocaleString('en-US') + ' m';
    this.depth.querySelector('#v81e-drows').innerHTML = `<div class="v81e-row">${d.zone}</div><div class="v81e-row">Pressure ${d.bar.toFixed(1)} bar · ${d.mpa.toFixed(2)} MPa</div><div class="v81e-row">Light (480 nm) ${(d.light * 100).toFixed(d.light < 0.01 ? 4 : 1)} %</div><div class="v81e-row">Water ${d.temp.toFixed(1)} °C <span style="opacity:.6">(model)</span></div><div class="v81e-row">Seafloor ${d.floor === null ? '—' : Math.round(d.floor).toLocaleString('en-US') + ' m'} · alt ${d.alt === null ? '—' : Math.round(d.alt) + ' m'}</div>`;
    const g = this.sonar; const W = 176, R = 84; g.clearRect(0, 0, W, W); g.save(); g.translate(W / 2, W / 2);
    g.strokeStyle = 'rgba(212,175,55,.35)'; for (let r = 1; r <= 3; r++) { g.beginPath(); g.arc(0, 0, R * r / 3, 0, Math.PI * 2); g.stroke(); }
    const sweep = (performance.now() / 1000 * 1.6) % (Math.PI * 2); const grd = g.createConicGradient ? g.createConicGradient(sweep - 0.6, 0, 0) : null;
    if (grd) { grd.addColorStop(0, 'rgba(247,220,121,0)'); grd.addColorStop(0.09, 'rgba(247,220,121,.35)'); grd.addColorStop(0.1, 'rgba(247,220,121,0)'); g.fillStyle = grd; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); }
    for (const c of d.contacts || []) { const rr = Math.min(1, c.d / d.range) * R; const x = Math.sin(c.bearing) * rr, y = -Math.cos(c.bearing) * rr; g.fillStyle = c.kind === 'vessel' ? '#5ff3ff' : c.kind === 'habitat' ? '#f7dc79' : c.kind === 'monument' ? '#ffb347' : '#9fe870'; g.beginPath(); g.arc(x, y, c.kind === 'vessel' ? 3.5 : 2.4, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#f7dc79'; g.font = '700 10px sans-serif'; g.textAlign = 'center'; g.fillText(`${d.range} m`, 0, R - 6); g.restore();
  }
  openMenu(kind, html) { if (this.menuOpen === kind) { this.closeMenu(); return; } this.menuOpen = kind; this.menu.style.display = 'block'; this.menu.innerHTML = html; }
  closeMenu() { this.menuOpen = null; this.menu.style.display = 'none'; }
  dispose() { this.root.innerHTML = ''; }
}
export default Hud;
