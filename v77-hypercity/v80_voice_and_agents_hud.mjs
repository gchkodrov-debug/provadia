// /v77-hypercity/v80_voice_and_agents_hud.mjs
// PROVADIA v80 — "Voice in · Voice out" mounts for (a) the Living Matrix AI Dashboard chat and
// (b) a 3D embodied-agent dialogue HUD (POST /api/rpg/agents/:id/talk). Local voice only:
// whisper.cpp STT + Kokoro-82M TTS behind https://api.provadiacoin.com/api/models/voice (see js/provadia_voice_bar_v80.mjs).
// Mounted once from v79_genesis_to_head_nothing_left_behind_hub.mjs (no loader slot, no index.html edit).
// Every reply shows its real mode: LIVE model text vs the server's labelled fallback (mode + fallbackReason).
// A PROVADIA Production.

import { mountProvadiaVoiceBar } from '/js/provadia_voice_bar_v80.mjs';

export const V80_VOICE_HUD_VERSION = '80.0.0-voice-and-agents-hud';
const API = 'https://api.provadiacoin.com';
const VOICE_API = API + '/api/models/voice';

/* ---------------------------------------------------------------- voice map (config/provadia_voice_map_v80.json ids) */
const FEMALE_NAME = /\b(nora|vasilisa|lyra|aria|sera|abyssia)\b/i;
export function voiceIdForAgent(a = {}) {
  const id = String(a.agentId || a.id || '');
  const name = String(a.name || '');
  const cohort = String(a.cohort || '');
  if (/IVO/i.test(id) || /^ivo\b/i.test(name)) return 'ivo';
  if (/SERA/i.test(id) || /sera vane/i.test(name)) return 'sera_vane';
  if (id === 'W15-001' || id === 'ENVOY-SKIN-01' || /^solnik\b/i.test(name)) return 'solnik';
  if (id === 'FLAGSHIP-M1-CYBORG') return 'model1';
  if (id === 'FLAGSHIP-M2-CYBORG') return 'model2';
  if (cohort.startsWith('FOUNDING_ENVOY') || cohort.startsWith('LWIN') || cohort.startsWith('FC021')) return FEMALE_NAME.test(name) ? 'envoy_female' : 'envoy_male';
  // W15 workforce: the voice of the local brain that answers for this agent
  return String(a.brainPrimary || '').startsWith('M2') ? 'model2' : 'model1';
}
export function voiceIdForMatrixMode() {
  const act = document.querySelector('.mc-selector .mc-mode.active');
  const id = act ? act.id : 'mode-both';
  if (id === 'mode-m1') return 'model1';
  if (id === 'mode-m2') return 'model2';
  if (id === 'mode-nearest') return 'model3';
  return 'model2';
}

/* ---------------------------------------------------------------- serial speech queue (never cut a reply mid-sentence) */
function makeQueue(getBar) {
  let chain = Promise.resolve();
  return function speakQueued(text, voiceId) {
    chain = chain.then(async () => {
      const bar = getBar(); if (!bar) return;
      const t0 = performance.now();
      while (bar.state.speaking && performance.now() - t0 < 60000) await new Promise((r) => setTimeout(r, 120));
      try { await bar.speak(text, { voiceId }); } catch (_) {}
    });
    return chain;
  };
}

const STYLE = `
.v80vh-dock{margin:0 10px 6px;flex:none}
.matrix-chat-dock.minimized .v80vh-dock{display:none}
/* keep header/selector/chips/composer at natural height; only the message stream gives up room for the voice bar */
.matrix-chat-dock>*{flex-shrink:0}
.matrix-chat-dock>.mc-stream{flex:1 1 0;min-height:0}
@media (max-width:760px){.matrix-chat-dock .mc-chips{display:none}.matrix-chat-dock .v80vh-dock{margin:0 6px 3px}}
#v80-agent-talk-pill{position:fixed;left:50%;transform:translateX(-50%);bottom:122px;z-index:41;display:none;
 font:600 12px/1.2 Inter,system-ui,sans-serif;color:#F5F1E6;background:#050505;border:1px solid #D4AF37;border-radius:999px;
 padding:7px 14px;cursor:pointer;box-shadow:0 6px 22px rgba(0,0,0,.7);white-space:nowrap;max-width:min(560px,calc(100vw - 300px));overflow:hidden;text-overflow:ellipsis}
#v80-agent-talk-pill b{color:#F3D77A}
#v80-agent-dialogue{position:fixed;left:50%;transform:translateX(-50%);bottom:122px;z-index:9640;display:none;width:min(560px,calc(100vw - 520px));
 max-height:min(430px,calc(100vh - 330px));flex-direction:column;background:#050505;border:1.5px solid #D4AF37;border-radius:16px;
 box-shadow:0 24px 70px rgba(0,0,0,.92);font-family:Inter,system-ui,sans-serif;color:#F5F1E6;overflow:hidden}
#v80-agent-dialogue.open{display:flex}
#v80-agent-dialogue .hd{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid rgba(212,175,55,.35)}
#v80-agent-dialogue .nm{font-weight:800;font-size:13px;color:#F3D77A}
#v80-agent-dialogue .rl{font-size:11px;color:#E8E1CF;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#v80-agent-dialogue .x{all:unset;cursor:pointer;color:#F3D77A;font-weight:800;padding:2px 8px;border:1px solid #D4AF37;border-radius:8px}
#v80-agent-dialogue .log{flex:1;overflow-y:auto;padding:10px 12px;display:grid;gap:8px;font-size:12.5px;line-height:1.45}
#v80-agent-dialogue .me{justify-self:end;background:#15120a;border:1px solid rgba(212,175,55,.35);border-radius:10px;padding:6px 9px;max-width:85%}
#v80-agent-dialogue .ag{justify-self:start;background:#0b0a07;border:1px solid rgba(212,175,55,.6);border-radius:10px;padding:6px 9px;max-width:92%}
#v80-agent-dialogue .mode{display:block;margin-top:4px;font-size:10.5px;color:#E8E1CF;letter-spacing:.02em}
#v80-agent-dialogue .mode.fb{color:#F5C98A}
#v80-agent-dialogue form{display:flex;gap:6px;padding:8px 10px;border-top:1px solid rgba(212,175,55,.35)}
#v80-agent-dialogue input{flex:1;min-width:0;background:#0d0b07;border:1px solid rgba(212,175,55,.6);border-radius:9px;color:#F5F1E6;padding:7px 9px;font-size:12.5px}
#v80-agent-dialogue button.snd{all:unset;cursor:pointer;padding:0 12px;border-radius:9px;font-weight:800;font-size:12px;color:#050505;background:linear-gradient(180deg,#fbe7a1,#D4AF37 55%,#a67c1a)}
#v80-agent-dialogue .vb{padding:0 10px 9px}
/* Phase F contrast lift (Founder HUD target >= 11.3:1): slate-grey HUD labels -> cream on the dark panels */
:root{--muted:#D6CFBD}
.matrix-chat-dock .mc-mode:not(.active){color:#E8E1CF}
.status-card .m-lbl{color:#E8E1CF}
#v79-cameo-placeholder{color:#E8E1CF !important}
#v79-ota-dot{color:#050505 !important}
@media (max-width:760px){
 #v80-agent-dialogue{left:8px;right:8px;transform:none;width:auto;bottom:auto;top:150px;max-height:calc(100vh - 420px);min-height:220px}
 #v80-agent-talk-pill{bottom:auto;top:150px;max-width:calc(100vw - 150px);left:8px;transform:none}
}`;

// The shared bar is sized for full-width rows; inside the 475 px dock / 560 px dialogue it gets a compact skin
// (open shadow root, additive <style>, no change to js/provadia_voice_bar_v80.mjs).
function compactBar(bar) {
  try {
    const sr = bar.element.shadowRoot; if (!sr) return;
    const s = document.createElement('style');
    s.textContent = `.bar{gap:6px;padding:6px 8px;min-height:42px}.brand{display:none}
      button{height:30px;padding:0 8px;font-size:11px;flex:none}canvas{min-width:40px;height:28px}
      .status{min-width:0;max-width:110px;flex:0 1 auto;font-size:10.5px;color:#E8E1CF}
      @media (max-width:520px){.vad{display:none}canvas{min-width:20px}button{padding:0 7px;font-size:10.5px}.bar{gap:5px;padding:5px 6px}}`;
    sr.appendChild(s);
  } catch (_) {}
}

/* ---------------------------------------------------------------- (a) Living Matrix chat voice bar */
function mountMatrixVoice(state) {
  const dock = document.getElementById('matrix-chat-dock');
  const form = dock && dock.querySelector('form.mc-composer');
  const input = document.getElementById('mc-input');
  if (!dock || !form || !input) return { mounted: false, reason: 'matrix chat dock not found' };
  const wrap = document.createElement('div');
  wrap.className = 'v80vh-dock';
  wrap.id = 'v80-matrix-voice-bar';
  dock.insertBefore(wrap, form);
  const bar = mountProvadiaVoiceBar(wrap, {
    voiceId: voiceIdForMatrixMode(), apiBase: VOICE_API,
    onTranscript: (text) => {
      const t = String(text || '').trim(); if (!t) return;
      state.matrix.transcripts++;
      dock.classList.remove('minimized');
      input.value = t;
      if (typeof form.requestSubmit === 'function') form.requestSubmit(); else form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    },
  });
  compactBar(bar);
  state.matrix.bar = bar;
  document.querySelectorAll('.mc-selector .mc-mode').forEach((b) => b.addEventListener('click', () => bar.setVoice(voiceIdForMatrixMode())));
  // Route the dashboard's own finished-reply speech (speakAloud → speechSynthesis) through local Kokoro when online.
  // speakAloud tags seats by pitch: 0.85 = Model #1, 1.0 = Model #2, 1.15 = worker/nearest cyborg (small local Model #3 voice).
  const speakQueued = makeQueue(() => state.matrix.bar);
  const synth = window.speechSynthesis;
  if (synth && !synth.__v80VoiceHudWrapped) {
    const orig = synth.speak.bind(synth);
    synth.speak = function (u) {
      const b = state.matrix.bar;
      if (b && b.state.online && !b.state.muted && u && !u.__v80Passthrough && u.text) {
        const seat = Math.abs((u.pitch ?? 1) - 0.85) < 0.01 ? 'model1' : (Math.abs((u.pitch ?? 1) - 1.15) < 0.01 ? 'model3' : 'model2');
        // Matrix Council: each seat keeps its own voice; a single selected model always speaks with that model's voice.
        const vid = document.getElementById('mode-both')?.classList.contains('active') ? seat : voiceIdForMatrixMode();
        state.matrix.routedToKokoro++; state.matrix.lastVoiceId = vid;
        speakQueued(u.text, vid);
        return;
      }
      state.matrix.passedToBrowserTts++;
      return orig(u);
    };
    synth.__v80VoiceHudWrapped = true;
  }
  return { mounted: true };
}

/* ---------------------------------------------------------------- (b) 3D agent dialogue HUD */
function mountAgentDialogue(state, sceneContext) {
  const pill = document.createElement('button');
  pill.type = 'button'; pill.id = 'v80-agent-talk-pill';
  const panel = document.createElement('section');
  panel.id = 'v80-agent-dialogue';
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Embodied agent dialogue');
  panel.innerHTML = `<div class="hd"><span class="nm"></span><span class="rl"></span><button type="button" class="x" aria-label="Close">✕</button></div>
    <div class="log" aria-live="polite"></div>
    <form><input type="text" maxlength="400" placeholder="Say something to this agent…" autocomplete="off"><button class="snd" type="submit">TALK</button></form>
    <div class="vb"></div>`;
  document.body.appendChild(pill); document.body.appendChild(panel);
  const $ = (s) => panel.querySelector(s);
  const log = $('.log'), input = $('input');
  let current = null;
  const bar = mountProvadiaVoiceBar($('.vb'), { voiceId: 'solnik', apiBase: VOICE_API, onTranscript: (t) => { if (String(t || '').trim()) talk(String(t).trim()); } });
  compactBar(bar);
  state.agents.bar = bar;
  const speakQueued = makeQueue(() => state.agents.bar);

  function esc(s) { return String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function add(cls, html) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }

  async function talk(message) {
    if (!current) return;
    const a = current;
    add('me', esc(message));
    const pending = add('ag', `<i>${esc(a.name)} is thinking…</i>`);
    const t0 = performance.now();
    try {
      const r = await fetch(`${API}/api/rpg/agents/${encodeURIComponent(a.agentId)}/talk`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, playerId: (sessionStorage.getItem('provadia_citizen_passport') || 'CITIZEN').slice(0, 64) }),
      });
      const j = await r.json();
      const utter = j?.envelope?.utterance || j?.reply || j?.text || '';
      const live = j && j.ok && !j.fallbackReason && !/CACHE|FALLBACK|BARK/i.test(String(j.mode || ''));
      const modeTxt = live
        ? `LIVE · ${esc(j.brainPrimary || j.modelId || 'local model')} · ${Math.round(j.latencyMs || performance.now() - t0)} ms`
        : `FALLBACK (labelled) · ${esc(j?.mode || 'n/a')}${j?.fallbackReason ? ' · ' + esc(j.fallbackReason) : ''}${j?.fallbackBarkSource ? ' · ' + esc(j.fallbackBarkSource) : ''}`;
      pending.innerHTML = `${esc(utter || (j && j.error) || 'No reply')}<span class="mode ${live ? '' : 'fb'}">${modeTxt} · voice ${esc(voiceIdForAgent(a))}</span>`;
      state.agents.talks++; state.agents.last = { agentId: a.agentId, live, mode: j?.mode || null, fallbackReason: j?.fallbackReason || null, voiceId: voiceIdForAgent(a) };
      if (utter) speakQueued(utter, voiceIdForAgent(a));
    } catch (e) {
      pending.innerHTML = `Agent link unreachable<span class="mode fb">ERROR · ${esc(e.message || e)}</span>`;
    }
  }

  function open(a) {
    current = a;
    $('.nm').textContent = a.name;
    $('.rl').textContent = `${a.role || ''} · ${String(a.cohort || '').replace(/_/g, ' ')} · ${a.agentId}`;
    log.innerHTML = '';
    bar.setVoice(voiceIdForAgent(a));
    panel.classList.add('open'); pill.style.display = 'none';
    state.agents.opened++;
    setTimeout(() => input.focus(), 30);
  }
  function close() { panel.classList.remove('open'); bar.stop(); current = null; }
  $('.x').addEventListener('click', close);
  $('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; talk(v); });
  pill.addEventListener('click', () => { if (state.agents.nearest) open(state.agents.nearest); });
  window.addEventListener('keydown', (e) => {
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if ((e.key === 't' || e.key === 'T') && !e.ctrlKey && !e.metaKey && !e.altKey && state.agents.nearest && !panel.classList.contains('open')) { e.preventDefault(); open(state.agents.nearest); }
    if (e.key === 'Escape' && panel.classList.contains('open')) close();
  });

  // nearest roster agent (v80 characters lane) within 8 m of the player — polled 4×/s, no per-frame cost
  const RANGE = 8;
  setInterval(() => {
    const chars = window.__v80Apis?.characters || window.__v80Apis?.worldA?.characters;
    const list = chars && chars.agents;
    if (!list || panel.classList.contains('open')) { if (!panel.classList.contains('open')) pill.style.display = 'none'; return; }
    const pp = sceneContext.playerState?.position;
    let best = null, bd = Infinity;
    for (const ag of list) {
      const s = ag.a && ag.a.station; if (!s) continue;
      const d = pp ? Math.hypot(s.x - pp.x, (s.y || 0) - (pp.y || 0), s.z - pp.z) : ag.dist;
      if (d < bd) { bd = d; best = ag; }
    }
    if (best && bd < RANGE) {
      const a = { agentId: best.a.id || best.a.agentId, name: best.a.name, role: best.a.role, cohort: best.a.cohort, brainPrimary: best.a.brainPrimary };
      if (!state.agents.nearest || state.agents.nearest.agentId !== a.agentId) pill.innerHTML = `Press <b>T</b> to talk · <b>${esc(a.name)}</b> <span style="color:#E8E1CF">(${bd.toFixed(1)} m)</span>`;
      state.agents.nearest = a; pill.style.display = 'block';
    } else { state.agents.nearest = null; pill.style.display = 'none'; }
  }, 250);

  return { open, close, talk, get current() { return current; } };
}

/* ---------------------------------------------------------------- mount */
export function mountV80VoiceAndAgentsHud(sceneContext = {}) {
  if (typeof document === 'undefined') return null;
  if (window.__v80VoiceHud) return window.__v80VoiceHud;
  const st = document.createElement('style'); st.id = 'v80-voice-hud-style'; st.textContent = STYLE; document.head.appendChild(st);
  const state = { version: V80_VOICE_HUD_VERSION, matrix: { transcripts: 0, routedToKokoro: 0, passedToBrowserTts: 0, lastVoiceId: null, bar: null }, agents: { talks: 0, opened: 0, nearest: null, last: null, bar: null } };
  let matrix = { mounted: false }, dialogue = null;
  try { matrix = mountMatrixVoice(state); } catch (e) { matrix = { mounted: false, reason: String(e.message || e) }; console.warn('[v80-voice-hud] matrix', e); }
  try { dialogue = mountAgentDialogue(state, sceneContext); } catch (e) { console.warn('[v80-voice-hud] dialogue', e); }
  const api = {
    version: V80_VOICE_HUD_VERSION, matrix, dialogue, voiceIdForAgent, voiceIdForMatrixMode,
    openAgent: (agent) => dialogue && dialogue.open(agent),
    bars: { get matrix() { return state.matrix.bar; }, get agent() { return state.agents.bar; } },
    stats: () => ({
      version: V80_VOICE_HUD_VERSION, matrixMounted: matrix.mounted,
      matrixVoice: state.matrix.bar ? state.matrix.bar.state.voiceId : null, matrixOnline: state.matrix.bar ? state.matrix.bar.state.online : null,
      routedToKokoro: state.matrix.routedToKokoro, passedToBrowserTts: state.matrix.passedToBrowserTts, transcripts: state.matrix.transcripts,
      agentTalks: state.agents.talks, agentDialogsOpened: state.agents.opened, nearestAgent: state.agents.nearest, lastAgentTalk: state.agents.last,
      agentVoice: state.agents.bar ? state.agents.bar.state.voiceId : null,
    }),
  };
  window.__v80VoiceHud = api;
  return api;
}

export default mountV80VoiceAndAgentsHud;
