// /js/provadia_w15_plaza_286_and_ruflo_v80.mjs
// PROVADIA v80 — W15 Plaza: all 286 embodied agents (GET /api/rpg/agents/roster), cohort filters, click-to-talk
// (POST /api/rpg/agents/:id/talk, honest LIVE vs labelled-fallback), local voice in/out (whisper.cpp + Kokoro-82M),
// and the RuFlo 98-role swarm console (POST /api/v72/skills/execute {trigger:'/ruflo', prompt}) showing the task id,
// HNSW hits and the Sovereign Director verdicts exactly as the server returns them. A PROVADIA Production.

import { mountProvadiaVoiceBar } from '/js/provadia_voice_bar_v80.mjs';

const API = 'https://api.provadiacoin.com';
const COHORTS = [
  ['ALL', 'All'], ['W15_WORKFORCE_238', 'W15'], ['LWIN_GOVERNOR_30', 'LWIN'], ['FOUNDING_ENVOY_10_V65_6_PACKAGE_H', 'Envoys'],
  ['FC021_COMPANION_4', 'FC-021'], ['FLAGSHIP_MIND_4', 'Flagship'],
];
const FEMALE_NAME = /\b(nora|vasilisa|lyra|aria|sera|abyssia)\b/i;
export function voiceIdForAgent(a = {}) {
  const id = String(a.agentId || ''), name = String(a.name || ''), cohort = String(a.cohort || '');
  if (/IVO/i.test(id) || /^ivo\b/i.test(name)) return 'ivo';
  if (/SERA/i.test(id) || /sera vane/i.test(name)) return 'sera_vane';
  if (id === 'W15-001' || id === 'ENVOY-SKIN-01' || /^solnik\b/i.test(name)) return 'solnik';
  if (id === 'FLAGSHIP-M1-CYBORG') return 'model1';
  if (id === 'FLAGSHIP-M2-CYBORG') return 'model2';
  if (cohort.startsWith('FOUNDING_ENVOY') || cohort.startsWith('LWIN') || cohort.startsWith('FC021')) return FEMALE_NAME.test(name) ? 'envoy_female' : 'envoy_male';
  return String(a.brainPrimary || '').startsWith('M2') ? 'model2' : 'model1';
}
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const CSS = `
#w15p-open{position:fixed;right:14px;bottom:14px;z-index:9700;font:700 12px/1 Inter,system-ui,sans-serif;color:#050505;background:linear-gradient(180deg,#fbe7a1,#D4AF37 55%,#a67c1a);
 border:0;border-radius:999px;padding:11px 16px;cursor:pointer;box-shadow:0 8px 26px rgba(0,0,0,.7)}
#w15p{position:fixed;inset:0;z-index:9690;display:none;background:rgba(5,5,5,.97);color:#F5F1E6;font:14px/1.45 Inter,"Segoe UI",system-ui,sans-serif}
#w15p.open{display:grid;grid-template-rows:auto 1fr}
#w15p *{box-sizing:border-box}
#w15p header{display:flex;align-items:center;gap:14px;padding:12px 18px;border-bottom:1px solid rgba(212,175,55,.45);flex-wrap:wrap}
#w15p h1{margin:0;font-size:18px;color:#F3D77A;font-weight:800;letter-spacing:.02em}
#w15p .sub{font-size:12.5px;color:#E8E1CF}
#w15p .x{margin-left:auto;all:unset;cursor:pointer;color:#F3D77A;border:1px solid #D4AF37;border-radius:9px;padding:5px 12px;font-weight:800;font-size:12.5px}
#w15p .cols{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(380px,1fr);gap:14px;padding:14px 18px;min-height:0}
#w15p .col{min-height:0;display:flex;flex-direction:column;gap:10px}
#w15p .card{border:1px solid rgba(212,175,55,.45);border-radius:14px;background:#0b0a07;padding:12px}
#w15p h2{margin:0 0 8px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#F3D77A}
#w15p .chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#w15p .chip{all:unset;cursor:pointer;padding:5px 11px;border-radius:999px;border:1px solid rgba(212,175,55,.55);color:#F5F1E6;font-size:12px;background:#120f08}
#w15p .chip[aria-pressed=true]{background:#D4AF37;color:#050505;font-weight:800}
#w15p input[type=search],#w15p textarea,#w15p .talk input{background:#050505;border:1px solid rgba(212,175,55,.6);border-radius:9px;color:#F5F1E6;padding:7px 10px;font:inherit;font-size:13px}
#w15p input[type=search]{flex:1;min-width:140px}
#w15p .grid{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:7px;align-content:start;padding-right:4px}
#w15p .ag{all:unset;cursor:pointer;display:block;border:1px solid rgba(212,175,55,.3);border-radius:10px;padding:7px 9px;background:#0f0d08}
#w15p .ag:hover,#w15p .ag:focus-visible,#w15p .ag.sel{border-color:#D4AF37;background:#17130a}
#w15p .ag b{display:block;font-size:12.5px;color:#F5F1E6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#w15p .ag span{display:block;font-size:11px;color:#E8E1CF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#w15p .ag i{font-style:normal;font-size:10.5px;color:#F3D77A}
#w15p .log{max-height:190px;overflow-y:auto;display:grid;gap:6px;font-size:13px;margin:8px 0}
#w15p .me{justify-self:end;background:#15120a;border:1px solid rgba(212,175,55,.35);border-radius:10px;padding:5px 9px;max-width:88%}
#w15p .re{justify-self:start;background:#050505;border:1px solid rgba(212,175,55,.6);border-radius:10px;padding:6px 9px;max-width:95%}
#w15p .mode{display:block;font-size:11px;color:#E8E1CF;margin-top:3px}#w15p .mode.fb{color:#F5C98A}
#w15p .talk form,#w15p .ruflo form{display:flex;gap:6px}
#w15p .talk input{flex:1;min-width:0}
#w15p .btn{all:unset;cursor:pointer;padding:7px 14px;border-radius:9px;font-weight:800;font-size:12.5px;color:#050505;background:linear-gradient(180deg,#fbe7a1,#D4AF37 55%,#a67c1a)}
#w15p .btn[disabled]{opacity:.55;cursor:wait}
#w15p textarea{flex:1;min-height:40px;resize:vertical}
#w15p .kv{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:12.5px;margin-top:8px}
#w15p .kv dt{color:#E8E1CF}#w15p .kv dd{margin:0;color:#F5F1E6;word-break:break-all}
#w15p .ok{color:#9BE7B0}#w15p .warn{color:#F5C98A}
#w15p table{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px}
#w15p td,#w15p th{border-bottom:1px solid rgba(212,175,55,.2);padding:4px 6px;text-align:left;vertical-align:top;color:#F5F1E6}
#w15p th{color:#F3D77A;font-weight:700}
#w15p .roles{display:flex;flex-wrap:wrap;gap:4px;max-height:96px;overflow-y:auto;margin-top:8px}
#w15p .roles span{font-size:10.5px;padding:2px 7px;border-radius:999px;border:1px solid rgba(212,175,55,.3);color:#E8E1CF}
#w15p .roles span.hit{border-color:#D4AF37;color:#050505;background:#D4AF37;font-weight:700}
#w15p .ruflo-out{overflow-y:auto;min-height:0;flex:1}
#w15p footer{font-size:11.5px;color:#E8E1CF}
@media (max-width:900px){#w15p .cols{grid-template-columns:1fr;overflow-y:auto}#w15p .grid{max-height:44vh}#w15p{overflow-y:auto}#w15p.open{display:block}}
`;

export async function mountW15Plaza() {
  if (document.getElementById('w15p')) return window.__w15Plaza;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const openBtn = document.createElement('button'); openBtn.id = 'w15p-open'; openBtn.type = 'button';
  openBtn.textContent = '286 Agents Plaza · RuFlo 98 Console';
  const root = document.createElement('section'); root.id = 'w15p'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'W15 Plaza — 286 embodied agents and RuFlo 98 swarm console');
  root.innerHTML = `
  <header><div><h1>W15 Plaza · <span data-k="total">…</span> Embodied Agents</h1><div class="sub" data-k="sub">Loading the live roster…</div></div>
   <button type="button" class="x" data-k="close" aria-label="Close the plaza and return to the 3D city">✕ Back to the 3D city</button></header>
  <div class="cols">
   <div class="col">
    <div class="card" style="display:flex;flex-direction:column;gap:8px;min-height:0;flex:1">
     <div class="chips" data-k="chips"></div>
     <div class="chips"><input type="search" data-k="q" placeholder="Search name, role, world or id…" aria-label="Search agents"><span class="sub" data-k="shown"></span></div>
     <div class="grid" data-k="grid" role="list"></div>
    </div>
   </div>
   <div class="col">
    <div class="card talk"><h2>Talk · <span data-k="tn">pick an agent</span></h2>
     <div class="sub" data-k="tr">Click any agent card. Replies say whether they came LIVE from a local model or from the server's labelled fallback.</div>
     <div class="log" data-k="log" aria-live="polite"></div>
     <form data-k="tf"><input type="text" maxlength="400" placeholder="Say something…" aria-label="Message to agent" data-k="ti" disabled><button class="btn" type="submit" data-k="tb" disabled>TALK</button></form>
     <div data-k="vb" style="margin-top:8px"></div>
    </div>
    <div class="card ruflo" style="display:flex;flex-direction:column;min-height:0;flex:1">
     <h2>RuFlo 98-Role Swarm Console · /ruflo</h2>
     <form data-k="rf"><textarea data-k="rp" maxlength="1200" aria-label="Swarm task">Audit the WA26 balcony-ad checkout flow for Two-Regime compliance and list the risks.</textarea><button class="btn" type="submit" data-k="rb">RUN SWARM</button></form>
     <div class="roles" data-k="roles" aria-label="98 RuFlo roles"></div>
     <div class="ruflo-out" data-k="ro"><div class="sub" style="margin-top:8px">Runs on the server through the Sovereign Director firewall (input + output). Local models only; 0 external calls.</div></div>
    </div>
    <footer>A PROVADIA Production. · Citizen Passport session · $0.00</footer>
   </div>
  </div>`;
  document.body.appendChild(root); document.body.appendChild(openBtn);
  const $ = (k) => root.querySelector(`[data-k="${k}"]`);
  const state = { agents: [], cohort: 'ALL', q: '', current: null, roster: null, roles: [], lastRuflo: null, talks: 0 };

  const open = () => { root.classList.add('open'); openBtn.style.display = 'none'; try { sessionStorage.setItem('w15p_open', '1'); } catch (_) {} };
  const close = () => { root.classList.remove('open'); openBtn.style.display = ''; voice.stop(); try { sessionStorage.setItem('w15p_open', '0'); } catch (_) {} };
  openBtn.addEventListener('click', open); $('close').addEventListener('click', close);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('open') && !e.defaultPrevented) close(); });

  const voice = mountProvadiaVoiceBar($('vb'), { voiceId: 'solnik', onTranscript: (t) => { if (state.current && String(t || '').trim()) talk(String(t).trim()); } });

  function renderChips() {
    const counts = {}; state.agents.forEach((a) => { counts[a.cohort] = (counts[a.cohort] || 0) + 1; });
    $('chips').innerHTML = COHORTS.map(([k, l]) => `<button type="button" class="chip" data-c="${k}" aria-pressed="${state.cohort === k}">${l} ${k === 'ALL' ? state.agents.length : (counts[k] || 0)}</button>`).join('');
    $('chips').querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => { state.cohort = b.dataset.c; renderChips(); renderGrid(); }));
  }
  function renderGrid() {
    const q = state.q.toLowerCase();
    const list = state.agents.filter((a) => (state.cohort === 'ALL' || a.cohort === state.cohort) && (!q || `${a.name} ${a.role} ${a.agentId} ${a.homeWorld} ${a.numberTag || ''}`.toLowerCase().includes(q)));
    $('grid').innerHTML = list.map((a) => `<button type="button" role="listitem" class="ag${state.current && state.current.agentId === a.agentId ? ' sel' : ''}" data-id="${esc(a.agentId)}"><b>${esc(a.name)}</b><span>${esc(a.role || a.tier || '')}</span><i>${esc(a.agentId)} · ${esc(a.homeWorld || '')} · ${esc(String(a.brainPrimary || '').replace('_', ' :'))}</i></button>`).join('');
    $('shown').textContent = `${list.length} shown`;
  }
  $('grid').addEventListener('click', (e) => { const b = e.target.closest('.ag'); if (!b) return; const a = state.agents.find((x) => x.agentId === b.dataset.id); if (a) select(a); });
  $('q').addEventListener('input', (e) => { state.q = e.target.value; renderGrid(); });

  function select(a) {
    state.current = a;
    $('tn').textContent = a.name;
    $('tr').textContent = `${a.role || ''} · ${String(a.cohort).replace(/_/g, ' ')} · ${a.agentId} · voice ${voiceIdForAgent(a)}`;
    $('log').innerHTML = ''; $('ti').disabled = false; $('tb').disabled = false; $('ti').focus();
    voice.setVoice(voiceIdForAgent(a));
    renderGrid();
  }
  function add(cls, html) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; $('log').appendChild(d); $('log').scrollTop = 1e9; return d; }
  async function talk(message) {
    const a = state.current; if (!a) return;
    add('me', esc(message));
    const p = add('re', `<i>${esc(a.name)} is thinking…</i>`);
    const t0 = performance.now();
    try {
      const r = await fetch(`${API}/api/rpg/agents/${encodeURIComponent(a.agentId)}/talk`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) });
      const j = await r.json();
      const utter = j?.envelope?.utterance || j?.reply || '';
      const live = !!(j && j.ok && !j.fallbackReason && !/CACHE|FALLBACK|BARK/i.test(String(j.mode || '')));
      const mode = live ? `LIVE · ${esc(j.brainPrimary || 'local model')} · ${Math.round(j.latencyMs || performance.now() - t0)} ms`
        : `FALLBACK (labelled) · ${esc(j?.mode || 'n/a')}${j?.fallbackReason ? ' · ' + esc(j.fallbackReason) : ''}${j?.fallbackBarkSource ? ' · ' + esc(j.fallbackBarkSource) : ''}`;
      p.innerHTML = `${esc(utter || j?.error || 'No reply')}<span class="mode ${live ? '' : 'fb'}">${mode} · voice ${esc(voiceIdForAgent(a))}</span>`;
      state.talks++; state.lastTalk = { agentId: a.agentId, live, mode: j?.mode || null, fallbackReason: j?.fallbackReason || null, latencyMs: j?.latencyMs ?? null, voiceId: voiceIdForAgent(a) };
      if (utter) voice.speak(utter, { voiceId: voiceIdForAgent(a) });
    } catch (e) { p.innerHTML = `Agent link unreachable<span class="mode fb">ERROR · ${esc(e.message || e)}</span>`; }
  }
  $('tf').addEventListener('submit', (e) => { e.preventDefault(); const v = $('ti').value.trim(); if (!v) return; $('ti').value = ''; talk(v); });

  async function runRuflo(prompt) {
    $('rb').disabled = true; $('ro').innerHTML = '<div class="sub" style="margin-top:8px">Dispatching to the 98-role swarm…</div>';
    const t0 = performance.now();
    try {
      const r = await fetch(`${API}/api/v72/skills/execute`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trigger: '/ruflo', prompt }) });
      const j = await r.json();
      const res = j?.output?.result || {};
      state.lastRuflo = { httpStatus: r.status, ok: j.ok, status: j?.output?.status || j.status, taskId: res.taskId || null, hnswHits: (res.hnsw?.hits || []).length, directorIn: res.director?.verdict || null, directorOut: res.outputDirector?.verdict || null, swarm: (res.swarm || []).map((s) => s.roleId), modelStatus: (res.modelDispatch?.models || []).map((m) => m.status), clientMs: Math.round(performance.now() - t0) };
      const hits = res.hnsw?.hits || [];
      const models = res.modelDispatch?.models || [];
      const hitIds = new Set((res.swarm || []).map((s) => s.roleId));
      $('roles').querySelectorAll('span').forEach((s) => s.classList.toggle('hit', hitIds.has(s.dataset.r)));
      const dv = (d) => d ? `<span class="${d.blocked ? 'warn' : 'ok'}">${esc(d.verdict)}</span>${d.reasonCode ? ' · ' + esc(d.reasonCode) : ''} · ${esc(d.frozenFilesGuarded)} frozen files guarded` : '—';
      $('ro').innerHTML = `
        <dl class="kv">
         <dt>Task id</dt><dd><b>${esc(res.taskId || '—')}</b></dd>
         <dt>Status</dt><dd>${esc(j?.output?.status || j.status || '')} · ${esc(res.status || '')}</dd>
         <dt>Director (input)</dt><dd>${dv(res.director)}</dd>
         <dt>Director (output)</dt><dd>${dv(res.outputDirector)}</dd>
         <dt>Topology</dt><dd>${esc(res.topology || '—')} · swarm ${esc((res.swarm || []).map((s) => `${s.roleId} (${s.localBrain})`).join(', '))}</dd>
         <dt>HNSW</dt><dd>${hits.length} hits · ${esc(res.hnsw?.visitedNodes)} nodes visited of ${esc(res.hnsw?.indexSize)} · M ${esc(res.hnsw?.params?.M)} · efSearch ${esc(res.hnsw?.params?.efSearch)}</dd>
         <dt>Models</dt><dd>${models.length ? models.map((m) => `${esc(m.roleId)} → ${esc(m.modelId)}: <span class="${m.ok ? 'ok' : 'warn'}">${esc(m.status)}</span>${m.text ? ' — ' + esc(String(m.text).slice(0, 220)) : ''}`).join('<br>') : '—'}</dd>
         <dt>Time</dt><dd>${esc(res.elapsedMs ?? j.elapsedMs)} ms server · ${state.lastRuflo.clientMs} ms round-trip · ${esc(res.externalCalls ?? 0)} external calls</dd>
         <dt>Receipt</dt><dd>${esc(j.receiptSha256 || '—')}</dd>
        </dl>
        <table><thead><tr><th>#</th><th>HNSW hit</th><th>Score</th><th>Preview</th></tr></thead><tbody>
        ${hits.map((h, i) => `<tr><td>${i + 1}</td><td>${esc(h.namespace)}/${esc(h.key)}</td><td>${esc(Number(h.score).toFixed(3))}</td><td>${esc(String(h.preview || '').slice(0, 90))}</td></tr>`).join('')}
        </tbody></table>`;
    } catch (e) { $('ro').innerHTML = `<div class="warn" style="margin-top:8px">Swarm unreachable: ${esc(e.message || e)}</div>`; }
    $('rb').disabled = false;
    return state.lastRuflo;
  }
  $('rf').addEventListener('submit', (e) => { e.preventDefault(); const v = $('rp').value.trim(); if (v) runRuflo(v); });

  // data
  try {
    const r = await fetch(`${API}/api/rpg/agents/roster`, { cache: 'no-store' });
    const j = await r.json();
    state.roster = { sha: j.rosterSha256, totals: j.totals };
    state.agents = (j.agents || []).map((a) => ({ agentId: a.agentId, name: a.name, role: a.role, tier: a.tier, cohort: a.cohort, homeWorld: a.homeWorld, numberTag: a.numberTag, brainPrimary: a.brainPrimary }));
    $('total').textContent = String(state.agents.length);
    const b = j.totals?.byCohort || {};
    $('sub').textContent = `W15 ${b.W15_WORKFORCE_238 ?? '?'} · LWIN ${b.LWIN_GOVERNOR_30 ?? '?'} · Envoys ${b.FOUNDING_ENVOY_10_V65_6_PACKAGE_H ?? '?'} · FC-021 ${b.FC021_COMPANION_4 ?? '?'} · Flagship ${b.FLAGSHIP_MIND_4 ?? '?'} · roster sha256 ${String(j.rosterSha256 || '').slice(0, 12)}… · brains M1 ${j.validation?.brainSplit?.M1_4681 ?? '?'} / M2 ${j.validation?.brainSplit?.M2_4682 ?? '?'}`;
  } catch (e) { $('sub').textContent = 'Roster unreachable: ' + (e.message || e); }
  renderChips(); renderGrid();
  try {
    const r = await fetch('/config/v80_ruflo_98_role_profiles.json', { cache: 'no-store' });
    const j = await r.json(); state.roles = j.profiles || [];
    $('roles').innerHTML = state.roles.map((p) => `<span data-r="${esc(p.roleId)}" title="${esc(p.description || '')}">${esc(p.roleId)}</span>`).join('');
    root.querySelector('.ruflo h2').textContent = `RuFlo ${state.roles.length}-Role Swarm Console · /ruflo`;
  } catch (_) {}

  const qs = new URLSearchParams(location.search);
  let wantOpen = qs.get('plaza') === '1';
  try { if (!wantOpen && sessionStorage.getItem('w15p_open') === '1') wantOpen = true; } catch (_) {}
  if (wantOpen) open();
  const api = { open, close, select: (id) => { const a = state.agents.find((x) => x.agentId === id); if (a) select(a); return !!a; }, talk, runRuflo, voice, state, stats: () => ({ agents: state.agents.length, roles: state.roles.length, talks: state.talks, lastTalk: state.lastTalk || null, lastRuflo: state.lastRuflo, roster: state.roster }) };
  window.__w15Plaza = api;
  return api;
}

if (typeof window !== 'undefined' && !window.__w15PlazaNoAuto) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountW15Plaza());
  else mountW15Plaza();
}
export default mountW15Plaza;
