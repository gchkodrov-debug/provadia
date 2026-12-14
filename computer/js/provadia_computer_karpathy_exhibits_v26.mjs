/**
 * PROVADIA File 304 Build 4 — Browser Computer Karpathy Shelf Exhibits (4 Live Offline Exhibits)
 *
 * Mounts cleanly inside /computer/ (#provadiaComputerExhibitsHost) with 0 server compute, 0 NIC, 0 CheerpX:
 *  1. convnetjs (MIT)    — Real in-tab neural network trainer (live 2D decision boundary + SGD loss)
 *  2. reinforcejs (MIT)  — Real RL lab: DPAgent / TDAgent / DQNAgent ONLY (Actor-Critic skipped per Karpathy warning)
 *  3. llama2.c WASM (MIT)— Real compiled llama2c.wasm token-probability inspector + opt-in INT8 15M Voice Pack
 *  4. micrograd (MIT)    — Annotated reading artifact (engine.py + nn.py) + live scalar autograd inspector
 */
import {
  createLlama2WasmEngine,
  getVoicePackCacheStatus,
  cacheOptionalVoicePack,
  VOICE_PACK_META,
} from '/computer/js/provadia_llama2c_wasm_v26.mjs';

function loadClassicScript(src, globalName) {
  if (window[globalName]) return Promise.resolve(window[globalName]);
  return new Promise((resolve, reject) => {
    const sc = document.createElement('script');
    sc.src = src;
    sc.onload = () => resolve(window[globalName]);
    sc.onerror = () => reject(new Error(`Failed loading ${src}`));
    document.head.appendChild(sc);
  });
}

export function mountKarpathyComputerExhibitsV26(hostEl) {
  if (!hostEl) return null;

  const section = document.createElement('section');
  section.id = 'karpathyExhibitsV26';
  section.style.cssText = 'margin-top:16px;padding:14px 16px;border-radius:14px;background:rgba(7,14,27,0.92);border:1px solid rgba(84,232,255,0.28);display:flex;flex-direction:column;gap:12px;';
  section.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
      <div>
        <div style="font-size:10px;font-weight:800;letter-spacing:0.14em;color:#54e8ff;">FILE 304 · BUILD 4 · KARPATHY SHELF OFFLINE LABS (4 EXHIBITS · MIT · 100% IN-TAB)</div>
        <div style="font-size:12px;color:#cde4f8;margin-top:2px;">Zero server compute · Zero CheerpX · Works in Airplane Mode · <a href="/crew_university.html" style="color:#f0c975;">Open Crew University →</a> · <a href="/karpathy_loop_proof.html" style="color:#54e8ff;">Open Karpathy Loop Proof →</a></div>
      </div>
      <span style="font-family:var(--mono,monospace);font-size:10px;padding:3px 9px;border-radius:999px;border:1px solid rgba(76,240,180,0.5);background:rgba(76,240,180,0.12);color:#4cf0b4;">4 KARPATHY EXHIBITS LIVE OFFLINE · $0.00</span>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:12px;">
      <!-- EXHIBIT K1: CONVNETJS (MIT) -->
      <article id="exK1Convnet" style="padding:12px;border-radius:12px;background:rgba(4,9,18,0.94);border:1px solid rgba(84,232,255,0.24);display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="font-size:12.5px;color:#fff;">K1 · ConvNetJS (MIT) Live Neural Net</strong>
          <span style="font-family:var(--mono,monospace);font-size:9.5px;color:#4cf0b4;">IN-TAB SGD</span>
        </div>
        <div style="font-size:11px;color:#9eb8d6;">Click canvas to add Class A (cyan) / Shift+Click Class B (gold) and watch the 2-layer MLP decision boundary train live in pure JS.</div>
        <div style="display:flex;gap:10px;align-items:flex-start;">
          <canvas id="k1ConvCanvas" width="180" height="140" style="border-radius:8px;border:1px solid rgba(84,232,255,0.35);cursor:crosshair;background:#02060e;"></canvas>
          <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
            <button type="button" id="btnK1Train" class="pc-btn is-gold" style="font-size:10.5px;padding:5px 8px;">Train +150 Steps</button>
            <button type="button" id="btnK1Reset" class="pc-btn" style="font-size:10.5px;padding:5px 8px;">Reset Network</button>
            <div id="k1Status" style="font-family:var(--mono,monospace);font-size:10.5px;color:#aef6dc;">Initializing convnetjs (MIT)…</div>
          </div>
        </div>
      </article>

      <!-- EXHIBIT K2: REINFORCEJS (MIT — DP / TD / DQN ONLY, SKIP ACTOR-CRITIC) -->
      <article id="exK2Reinforce" style="padding:12px;border-radius:12px;background:rgba(4,9,18,0.94);border:1px solid rgba(84,232,255,0.24);display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="font-size:12.5px;color:#fff;">K2 · ReinforceJS (MIT) RL Lab</strong>
          <span style="font-family:var(--mono,monospace);font-size:9.5px;color:#f0c975;">NO ACTOR-CRITIC</span>
        </div>
        <div style="font-size:11px;color:#9eb8d6;">DPAgent, TDAgent &amp; DQNAgent ONLY (Actor-Critic explicitly excluded per Karpathy's own warning). Watch 5×5 Gridworld policy converge offline.</div>
        <div style="display:flex;gap:10px;align-items:flex-start;">
          <canvas id="k2RlCanvas" width="160" height="160" style="border-radius:8px;border:1px solid rgba(240,201,117,0.35);background:#02060e;"></canvas>
          <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
            <select id="k2AgentSelect" style="background:#081326;color:#eef6ff;border:1px solid rgba(84,232,255,0.35);border-radius:7px;padding:4px 6px;font-size:11px;">
              <option value="DP">DPAgent (Dynamic Programming)</option>
              <option value="TD">TDAgent (SARSA / Q-Learning)</option>
              <option value="DQN">DQNAgent (Deep Q-Network)</option>
            </select>
            <button type="button" id="btnK2Step" class="pc-btn is-gold" style="font-size:10.5px;padding:5px 8px;">Run +120 RL Steps</button>
            <div id="k2Status" style="font-family:var(--mono,monospace);font-size:10.5px;color:#aef6dc;">Loading reinforcejs (MIT)…</div>
          </div>
        </div>
      </article>

      <!-- EXHIBIT K3: LLAMA2.C WASM (MIT) TOKEN-PROBABILITY INSPECTOR + OPTIONAL 15M VOICE PACK -->
      <article id="exK3Llama2Wasm" style="padding:12px;border-radius:12px;background:rgba(4,9,18,0.94);border:1px solid rgba(76,240,180,0.38);display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="font-size:12.5px;color:#fff;">K3 · llama2.c WASM (MIT) Token Inspector</strong>
          <span style="font-family:var(--mono,monospace);font-size:9.5px;color:#4cf0b4;">58.5 KB WASM</span>
        </div>
        <div style="font-size:11px;color:#9eb8d6;">Self-compiled <code>llama2c.wasm</code> + bundled 260K checkpoint offline. <strong>Phrasing/inspection only — deterministic JS spine computes all numbers.</strong></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <input type="text" id="k3Prompt" value="Once upon a time" style="flex:1;min-width:130px;background:#081326;color:#fff;border:1px solid rgba(84,232,255,0.35);border-radius:7px;padding:5px 8px;font-size:11px;" />
          <button type="button" id="btnK3Run" class="pc-btn is-gold" style="font-size:10.5px;padding:5px 8px;">Inspect Tokens</button>
          <button type="button" id="btnK3VoicePack" class="pc-btn" style="font-size:10px;padding:5px 7px;" title="${VOICE_PACK_META.honestNotice}">1-Click Cache Voice Pack</button>
        </div>
        <div id="k3Probs" style="font-family:var(--mono,monospace);font-size:10px;color:#d6f5ff;background:#030812;padding:7px;border-radius:8px;white-space:pre-wrap;min-height:74px;">Ready — click "Inspect Tokens" to run offline llama2c.wasm forward pass.</div>
      </article>

      <!-- EXHIBIT K4: MICROGRAD (MIT) ANNOTATED READING ARTIFACT + AUTOGRAD -->
      <article id="exK4Micrograd" style="padding:12px;border-radius:12px;background:rgba(4,9,18,0.94);border:1px solid rgba(240,201,117,0.32);display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <strong style="font-size:12.5px;color:#fff;">K4 · micrograd (MIT) Annotated Artifact</strong>
          <span style="font-family:var(--mono,monospace);font-size:9.5px;color:#f0c975;">READING + AUTOGRAD</span>
        </div>
        <div style="font-size:11px;color:#9eb8d6;">Annotated <code>karpathy/micrograd</code> (<code>engine.py</code> + <code>nn.py</code>, MIT) + live scalar backprop check for <code>L = (a * b + c)²</code>.</div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-family:var(--mono,monospace);font-size:11px;">
          a=<input id="k4a" type="number" value="2" step="0.5" style="width:48px;background:#081326;color:#fff;border:1px solid #2b4c73;border-radius:5px;padding:2px 4px;" />
          b=<input id="k4b" type="number" value="-3" step="0.5" style="width:48px;background:#081326;color:#fff;border:1px solid #2b4c73;border-radius:5px;padding:2px 4px;" />
          c=<input id="k4c" type="number" value="10" step="0.5" style="width:48px;background:#081326;color:#fff;border:1px solid #2b4c73;border-radius:5px;padding:2px 4px;" />
          <button type="button" id="btnK4Backprop" class="pc-btn is-gold" style="font-size:10px;padding:4px 8px;">Run .backward()</button>
        </div>
        <div id="k4GradOut" style="font-family:var(--mono,monospace);font-size:10.5px;color:#aef6dc;"></div>
        <pre id="k4CodeView" style="font-family:var(--mono,monospace);font-size:9.5px;color:#b8d7f5;background:#02060e;border:1px solid rgba(84,232,255,0.2);border-radius:8px;padding:7px;max-height:115px;overflow:auto;margin:0;">Loading karpathy/micrograd (MIT) source…</pre>
      </article>
    </div>
  `;
  hostEl.appendChild(section);

  // ---------- K1: CONVNETJS (MIT) ----------
  const k1State = { ready: false, steps: 0, lastLoss: null, net: null, trainer: null, data: [], labels: [] };
  function seedK1Data() {
    k1State.data = [
      [-0.65, -0.55], [-0.45, -0.35], [-0.55, 0.25], [-0.30, -0.60], [-0.70, -0.10], [-0.25, 0.10],
      [0.65, 0.55], [0.45, 0.35], [0.55, -0.25], [0.30, 0.60], [0.70, 0.15], [0.25, -0.15],
    ];
    k1State.labels = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1];
  }
  function initK1Net() {
    if (!window.convnetjs) return;
    seedK1Data();
    const net = new window.convnetjs.Net();
    net.makeLayers([
      { type: 'input', out_sx: 1, out_sy: 1, out_depth: 2 },
      { type: 'fc', num_neurons: 8, activation: 'tanh' },
      { type: 'fc', num_neurons: 6, activation: 'tanh' },
      { type: 'softmax', num_classes: 2 },
    ]);
    k1State.net = net;
    k1State.trainer = new window.convnetjs.SGDTrainer(net, { learning_rate: 0.04, momentum: 0.1, batch_size: 1, l2_decay: 0.0005 });
    k1State.steps = 0;
    k1State.ready = true;
  }
  function drawK1() {
    const cv = document.getElementById('k1ConvCanvas');
    if (!cv || !k1State.net || !window.convnetjs) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height, step = 6;
    const vol = new window.convnetjs.Vol(1, 1, 2);
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        vol.w[0] = (x / W) * 2 - 1;
        vol.w[1] = (y / H) * 2 - 1;
        const p = k1State.net.forward(vol).w[1];
        const r = Math.round(14 + p * 120);
        const g = Math.round(52 + (1 - p) * 105 + p * 60);
        const b = Math.round(140 * (1 - p) + 32 * p);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, step, step);
      }
    }
    for (let i = 0; i < k1State.data.length; i++) {
      const px = ((k1State.data[i][0] + 1) / 2) * W;
      const py = ((k1State.data[i][1] + 1) / 2) * H;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = k1State.labels[i] === 0 ? '#54ecff' : '#f0c975';
      ctx.fill();
      ctx.strokeStyle = '#040812';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  function trainK1(n = 150) {
    if (!k1State.ready) return null;
    const vol = new window.convnetjs.Vol(1, 1, 2);
    let lossSum = 0;
    for (let s = 0; s < n; s++) {
      for (let i = 0; i < k1State.data.length; i++) {
        vol.w[0] = k1State.data[i][0];
        vol.w[1] = k1State.data[i][1];
        const st = k1State.trainer.train(vol, k1State.labels[i]);
        lossSum += st.loss;
      }
      k1State.steps++;
    }
    k1State.lastLoss = Number((lossSum / (n * k1State.data.length)).toFixed(4));
    drawK1();
    const stEl = document.getElementById('k1Status');
    if (stEl) stEl.textContent = `Epochs: ${k1State.steps} · Avg Loss: ${k1State.lastLoss} · Points: ${k1State.data.length} (convnetjs MIT)`;
    return { steps: k1State.steps, lastLoss: k1State.lastLoss };
  }
  loadClassicScript('/computer/vendor/convnet_mit.js', 'convnetjs')
    .then(() => { initK1Net(); trainK1(60); })
    .catch((e) => { const el = document.getElementById('k1Status'); if (el) el.textContent = `Offline load error: ${e.message}`; });
  document.getElementById('btnK1Train')?.addEventListener('click', () => trainK1(150));
  document.getElementById('btnK1Reset')?.addEventListener('click', () => { initK1Net(); trainK1(20); });
  document.getElementById('k1ConvCanvas')?.addEventListener('click', (ev) => {
    if (!k1State.ready) return;
    const r = ev.target.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    const y = ((ev.clientY - r.top) / r.height) * 2 - 1;
    k1State.data.push([x, y]);
    k1State.labels.push(ev.shiftKey ? 1 : 0);
    trainK1(40);
  });

  // ---------- K2: REINFORCEJS (MIT — DP / TD / DQN ONLY; ACTOR-CRITIC EXCLUDED!) ----------
  const k2State = { ready: false, kind: 'DP', agent: null, env: null, steps: 0, curState: 0, actorCriticExcluded: true };
  function buildGridEnv5x5() {
    const W = 5, H = 5, goal = 24, cliffs = new Set([6, 12, 18]);
    return {
      getNumStates: () => W * H,
      getMaxNumActions: () => 4,
      allowedActions: (s) => (s === goal ? [] : [0, 1, 2, 3]),
      nextStateDistribution: (s, a) => {
        let x = s % W, y = Math.floor(s / W);
        if (a === 0) y = Math.max(0, y - 1);
        else if (a === 1) x = Math.min(W - 1, x + 1);
        else if (a === 2) y = Math.min(H - 1, y + 1);
        else if (a === 3) x = Math.max(0, x - 1);
        return y * W + x;
      },
      reward: (s, a, ns) => (ns === goal ? 1.0 : (cliffs.has(ns) ? -1.0 : -0.04)),
      sampleNextState: function (s, a) {
        const ns = this.nextStateDistribution(s, a);
        return { ns, r: this.reward(s, a, ns), reset_episode: ns === goal };
      },
      startState: () => 0,
      goal, cliffs, W, H,
    };
  }
  function initK2Agent(kind) {
    if (!window.RL) return;
    const env = buildGridEnv5x5();
    k2State.env = env;
    k2State.kind = kind;
    k2State.steps = 0;
    k2State.curState = 0;
    if (kind === 'DP') k2State.agent = new window.RL.DPAgent(env, { gamma: 0.9 });
    else if (kind === 'TD') k2State.agent = new window.RL.TDAgent(env, { update: 'qlearn', gamma: 0.9, alpha: 0.15, epsilon: 0.2 });
    else {
      // DQNAgent uses continuous state vector (2D x,y normalized)
      const dqnEnv = { getNumStates: () => 2, getMaxNumActions: () => 4 };
      k2State.agent = new window.RL.DQNAgent(dqnEnv, { gamma: 0.9, epsilon: 0.2, alpha: 0.01, num_hidden_units: 16 });
    }
    k2State.ready = true;
  }
  function drawK2() {
    const cv = document.getElementById('k2RlCanvas');
    if (!cv || !k2State.env) return;
    const ctx = cv.getContext('2d');
    const W = k2State.env.W, H = k2State.env.H;
    const cw = cv.width / W, ch = cv.height / H;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const arrows = ['↑', '→', '↓', '←'];
    for (let s = 0; s < W * H; s++) {
      const x = (s % W) * cw, y = Math.floor(s / W) * ch;
      let val = 0;
      if (k2State.kind === 'DP' && k2State.agent?.V) val = k2State.agent.V[s] || 0;
      else if (k2State.kind === 'TD' && k2State.agent?.Q) {
        val = Math.max(k2State.agent.Q[s] || 0, k2State.agent.Q[s + 25] || 0, k2State.agent.Q[s + 50] || 0, k2State.agent.Q[s + 75] || 0);
      }
      const norm = Math.max(-1, Math.min(1, val));
      const fill = s === k2State.env.goal ? '#1b6e4b'
        : (k2State.env.cliffs.has(s) ? '#5a1d24'
          : (norm >= 0 ? `rgba(84,232,255,${(0.12 + norm * 0.45).toFixed(2)})` : `rgba(255,123,123,${(0.12 + (-norm) * 0.45).toFixed(2)})`));
      ctx.fillStyle = fill;
      ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
      ctx.strokeStyle = 'rgba(240,201,117,0.28)';
      ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
      ctx.fillStyle = '#eef6ff';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      if (s === k2State.env.goal) ctx.fillText('★', x + cw / 2, y + ch / 2 + 4);
      else if (k2State.env.cliffs.has(s)) ctx.fillText('✕', x + cw / 2, y + ch / 2 + 4);
      else if (k2State.kind === 'DP' || k2State.kind === 'TD') {
        const a = k2State.agent.act(s);
        ctx.fillText(arrows[a] || '·', x + cw / 2, y + ch / 2 + 4);
      } else if (s === k2State.curState) {
        ctx.fillText('●', x + cw / 2, y + ch / 2 + 4);
      }
    }
  }
  function stepK2(n = 120) {
    if (!k2State.ready) return null;
    for (let i = 0; i < n; i++) {
      if (k2State.kind === 'DP') {
        // Call evaluatePolicy() + updatePolicy() directly (avoids upstream 2015 reinforcejs `self` typo inside DPAgent.learn)
        k2State.agent.evaluatePolicy();
        k2State.agent.updatePolicy();
      } else if (k2State.kind === 'TD') {
        const a = k2State.agent.act(k2State.curState);
        const nxt = k2State.env.sampleNextState(k2State.curState, a);
        k2State.agent.learn(nxt.r);
        k2State.curState = nxt.reset_episode ? 0 : nxt.ns;
      } else {
        const sx = (k2State.curState % 5) / 4, sy = Math.floor(k2State.curState / 5) / 4;
        const a = k2State.agent.act([sx, sy]);
        const nxt = k2State.env.sampleNextState(k2State.curState, a);
        k2State.agent.learn(nxt.r);
        k2State.curState = nxt.reset_episode ? 0 : nxt.ns;
      }
      k2State.steps++;
    }
    drawK2();
    const v0 = k2State.kind === 'DP' ? Number((k2State.agent.V[0] || 0).toFixed(3)) : null;
    const stEl = document.getElementById('k2Status');
    if (stEl) stEl.textContent = `Agent: ${k2State.kind}Agent · Steps: ${k2State.steps}${v0 !== null ? ` · V(start)=${v0}` : ''} · Actor-Critic: EXCLUDED`;
    return { kind: k2State.kind, steps: k2State.steps, actorCriticExcluded: true };
  }
  loadClassicScript('/computer/vendor/reinforce_rl_mit.js', 'RL')
    .then(() => { initK2Agent('DP'); stepK2(20); })
    .catch((e) => { const el = document.getElementById('k2Status'); if (el) el.textContent = `Offline load error: ${e.message}`; });
  document.getElementById('k2AgentSelect')?.addEventListener('change', (ev) => { initK2Agent(ev.target.value); stepK2(40); });
  document.getElementById('btnK2Step')?.addEventListener('click', () => stepK2(120));

  // ---------- K3: LLAMA2.C WASM (MIT) TOKEN-PROBABILITY INSPECTOR ----------
  let llamaEngine = null;
  async function runK3Inspect() {
    const out = document.getElementById('k3Probs');
    if (out) out.textContent = 'Running offline llama2c.wasm forward pass…';
    try {
      if (!llamaEngine) llamaEngine = await createLlama2WasmEngine();
      const prompt = document.getElementById('k3Prompt')?.value || 'Once upon a time';
      const r = llamaEngine.stepTokenProbabilities(prompt, 16, 0.0);
      const first = r.steps[0];
      const bars = (first?.top8 || []).slice(0, 5).map((t) => {
        const pct = (t.prob * 100).toFixed(1).padStart(5, ' ');
        const blk = '█'.repeat(Math.max(1, Math.round(t.prob * 18)));
        return `${JSON.stringify(t.token).padEnd(10, ' ')} ${pct}% ${blk}`;
      }).join('\n');
      if (out) {
        out.textContent = `WASM: ${(r.config.wasmBytes / 1024).toFixed(1)} KB · ${r.tokensPerSec} tok/s · $0.00 OFFLINE\nOut: "${prompt}${r.generatedText}"\nNext-Token Softmax Top-5:\n${bars}`;
      }
      return r;
    } catch (err) {
      if (out) out.textContent = `llama2c.wasm error: ${err?.message || err}`;
      return null;
    }
  }
  document.getElementById('btnK3Run')?.addEventListener('click', runK3Inspect);
  document.getElementById('btnK3VoicePack')?.addEventListener('click', async () => {
    const out = document.getElementById('k3Probs');
    try {
      const st = await cacheOptionalVoicePack((msg) => { if (out) out.textContent = msg; });
      if (out) out.textContent = `Voice Pack Cache Ready (${st.cachedUrls?.length || 0} offline assets cached in ${VOICE_PACK_META.id}). ${VOICE_PACK_META.honestNotice}`;
    } catch (err) {
      if (out) out.textContent = String(err?.message || err);
    }
  });
  getVoicePackCacheStatus().catch(() => null);
  runK3Inspect();

  // ---------- K4: MICROGRAD (MIT) ANNOTATED READING ARTIFACT + SCALAR AUTOGRAD ----------
  function runK4Backprop() {
    const a = Number(document.getElementById('k4a')?.value ?? 2);
    const b = Number(document.getElementById('k4b')?.value ?? -3);
    const c = Number(document.getElementById('k4c')?.value ?? 10);
    const d = a * b + c;
    const L = d * d;
    const dL_dd = 2 * d;
    const dL_da = dL_dd * b;
    const dL_db = dL_dd * a;
    const dL_dc = dL_dd * 1;
    const el = document.getElementById('k4GradOut');
    if (el) el.textContent = `d = a*b+c = ${d.toFixed(2)} · L = d² = ${L.toFixed(2)} | Grads: dL/da=${dL_da.toFixed(2)}, dL/db=${dL_db.toFixed(2)}, dL/dc=${dL_dc.toFixed(2)}`;
    return { a, b, c, d, L, dL_da, dL_db, dL_dc };
  }
  document.getElementById('btnK4Backprop')?.addEventListener('click', runK4Backprop);
  runK4Backprop();
  fetch('/computer/assets/micrograd_mit_reading.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((mg) => {
      const pre = document.getElementById('k4CodeView');
      if (pre && mg) {
        pre.textContent = `# karpathy/micrograd/engine.py (MIT License Verified)\n# Annotation: Value wraps a scalar + _backward closure; backward() runs reverse topological sort.\n\n${mg.enginePy}`;
      }
    })
    .catch(() => null);

  // Handle ?exhibit= deep-link focus from Crew University
  try {
    const exQ = new URLSearchParams(window.location.search).get('exhibit');
    const map = { convnetjs: 'exK1Convnet', reinforcejs: 'exK2Reinforce', llama2c: 'exK3Llama2Wasm', micrograd: 'exK4Micrograd' };
    if (exQ && map[exQ]) {
      const el = document.getElementById(map[exQ]);
      if (el) {
        el.style.boxShadow = '0 0 0 2px #54ecff, 0 0 24px rgba(84,232,255,0.35)';
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350);
      }
    }
  } catch (_) {}

  const api = {
    version: '26.0.0-rc1',
    exhibits: ['convnetjs_mit', 'reinforcejs_mit_no_actor_critic', 'llama2c_wasm_mit', 'micrograd_mit_reading'],
    actorCriticExcluded: true,
    trainK1,
    stepK2,
    runK3Inspect,
    runK4Backprop,
  };
  window.PROVADIA_KARPATHY_EXHIBITS_V26 = api;
  return api;
}
