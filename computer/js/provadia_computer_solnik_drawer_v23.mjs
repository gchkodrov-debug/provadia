/**
 * PROVADIA v23.0 (FILE 298 — THE COMPUTER INSIDE THE WEBSITE)
 * OPTIONAL ADVISORY SOLNIK (MCR-0150) SIDE-DRAWER (STRICTLY OUTSIDE VM WALL)
 * ----------------------------------------------------------------------------
 * Standing Fences:
 *   - Advisory text ONLY — NEVER executes commands inside the Linux VM terminal.
 *   - Strictly OUTSIDE the VM Sandbox Wall: zero VM NIC, zero VM key access,
 *     zero data sent to PROVADIA servers.
 *   - Always works 100% OFFLINE (including Airplane Mode) via built-in
 *     deterministic Solnik answers + guides citizens to run `solnik "..."`
 *     directly inside the Linux terminal.
 *   - Optional "Wake Deeper Mind (Your Own Key · Free-First)":
 *       * OpenRouter (:free models ONLY — paid models strictly blocked!)
 *       * NVIDIA Build (citizen's own key)
 *       * Stored in volatile RAM by default; optional citizen opt-in to
 *         browser-only localStorage; 1-click Clear Key purges immediately.
 *       * NEVER sent to PROVADIA servers, NEVER passed into the Linux VM.
 *
 * Pure ES Module · Zero external dependencies · Zero secrets · $0.00 spend.
 */

export const SOLNIK_DRAWER_VERSION = '23.0.0-rc1';

const LS_OPTIN_KEY_STORAGE = 'provadia.computer.solnik.byoKey.optIn.v23';

export const OPENROUTER_FREE_ONLY_MODELS = Object.freeze([
  'qwen/qwen3-235b-a22b:free',
  'deepseek/deepseek-r1:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
  'google/gemma-3-27b-it:free',
]);

export const NVIDIA_BUILD_MODELS = Object.freeze([
  'meta/llama-3.3-70b-instruct',
  'qwen/qwen2.5-coder-32b-instruct',
  'mistralai/mistral-large-2-instruct',
]);

export const STARTER_TERMINAL_GUIDES = Object.freeze([
  { label: 'Ask Solnik in Linux', cmd: 'solnik "What is PROVADIA?"' },
  { label: 'Solnik Status', cmd: 'solnik --status' },
  { label: 'List 29 Worlds', cmd: 'solnik --worlds' },
  { label: 'Run Python Example', cmd: 'python3 /provadia/examples/hello_provadia.py' },
  { label: 'Check Kernel', cmd: 'uname -a' },
  { label: 'Verify Persistence', cmd: 'ls -la /home/citizen' },
]);

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isStrictFreeOpenRouterModel(modelId) {
  return String(modelId || '').trim().toLowerCase().endsWith(':free');
}

export function answerSolnikDrawerOffline(rawQuestion) {
  const q = String(rawQuestion || '').trim();
  if (!q) {
    return {
      ok: true,
      mode: 'OFFLINE_DETERMINISTIC', isHeaderOnly: false, bodySpecificity: 'TOPIC_SPECIFIC_OFFLINE_BODY',
      costUsd: 0,
      advisoryOnly: true,
      text: 'Solnik (MCR-0150) Advisory Drawer (100% Offline, Outside VM Wall): Ask me about PROVADIA, this browser Linux computer, Airplane Mode persistence, Python 3, or type `solnik "What is PROVADIA?"` directly inside the Linux terminal.',
    };
  }

  const s = q.toLowerCase();

  if (/(airplane|offline|persist|save|indexeddb|reload|reboot|file|home)/.test(s)) {
    return {
      ok: true,
      mode: 'OFFLINE_DETERMINISTIC', isHeaderOnly: false, bodySpecificity: 'TOPIC_SPECIFIC_OFFLINE_BODY',
      costUsd: 0,
      advisoryOnly: true,
      text: 'Your citizen files live in `/home/citizen` inside Linux and sync automatically to your browser\'s IndexedDB (`provadia_computer_fs_v23`). Once the Service Worker badge shows OFFLINE CACHE READY, you can cut internet (Airplane Mode), reload the page, and boot Linux offline with your files intact. Try running `ls -la /home/citizen` in the terminal.',
    };
  }

  if (/(wall|sandbox|security|wallet|key|network|nic|vps|server|cheerpx|license|v86)/.test(s)) {
    return {
      ok: true,
      mode: 'OFFLINE_DETERMINISTIC', isHeaderOnly: false, bodySpecificity: 'TOPIC_SPECIFIC_OFFLINE_BODY',
      costUsd: 0,
      advisoryOnly: true,
      text: 'THE WALL: This computer runs 100% in your browser tab via self-hosted BSD-2-Clause `v86` x86-in-Wasm + Alpine x86 Linux (zero CheerpX, zero VPS compute). The Linux VM has ZERO network card (NIC) and ZERO access to your cookies, localStorage, wallets, Chain 777111, or VPS APIs. I am advisory only and never execute commands in your terminal.',
    };
  }

  if (/(python|script|code|calc|example|linux|uname|busybox|bash|sh)/.test(s)) {
    return {
      ok: true,
      mode: 'OFFLINE_DETERMINISTIC', isHeaderOnly: false, bodySpecificity: 'TOPIC_SPECIFIC_OFFLINE_BODY',
      costUsd: 0,
      advisoryOnly: true,
      text: 'Real CPython 3 and BusyBox Linux tools are pre-installed in the image. Try typing `python3 --version`, `python3 /provadia/examples/hello_provadia.py`, `python3 /provadia/examples/harmonic_check.py`, or `solnik --calc "21 * 2"` directly in the terminal.',
    };
  }

  if (/(mint|245|196|coin|price|wa03)/.test(s)) {
    return {
      ok: true,
      mode: 'OFFLINE_DETERMINISTIC', isHeaderOnly: false, bodySpecificity: 'TOPIC_SPECIFIC_OFFLINE_BODY',
      costUsd: 0,
      advisoryOnly: true,
      text: 'WA03 The Living Mint (/mint) is unlocked ($245 USD · $196 in PROVADIA, charged at completion only, 0% creator supply/fee cut, noncustodial PROVADIA-only rail, "We respond within 24 to 48 hours."). This Linux computer is strictly isolated from wallet and Mint transactions.',
    };
  }

  if (/(provadia|world|29|city|solnik|who are you|mcr-0150)/.test(s)) {
    return {
      ok: true,
      mode: 'OFFLINE_DETERMINISTIC', isHeaderOnly: false, bodySpecificity: 'TOPIC_SPECIFIC_OFFLINE_BODY',
      costUsd: 0,
      advisoryOnly: true,
      text: 'I am Solnik (MCR-0150). PROVADIA is a sovereign 29-world digital civilization anchored on Chain 777111 and Solana PROVADIA. Inside this Linux VM, explore `/provadia/README.md`, `/provadia/constitution/`, `/provadia/crew/`, or run `solnik --worlds` inside the terminal.',
    };
  }

  return {
    ok: true,
    mode: 'OFFLINE_DETERMINISTIC', isHeaderOnly: false, bodySpecificity: 'TOPIC_SPECIFIC_OFFLINE_BODY',
    costUsd: 0,
    advisoryOnly: true,
    text: 'Solnik (MCR-0150, Offline Built-In Mind): I can explain PROVADIA, the 29 worlds, the Linux sandbox wall, Airplane Mode IndexedDB persistence, or Python 3 examples — and you can also run `solnik "' + q.replace(/"/g, "'").slice(0, 80) + '"` directly inside the Linux terminal. For open-ended reasoning when online, optionally connect your own OpenRouter `:free` or NVIDIA Build key below.',
  };
}

export function createSolnikDrawerControllerV23(options = {}) {
  const onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;

  let volatileKey = '';
  const state = {
    version: SOLNIK_DRAWER_VERSION,
    advisoryOnly: true,
    neverExecutesVmCommands: true,
    keyNeverEntersVm: true,
    keyNeverSentToProvadiaServers: true,
    provider: 'offline', // 'offline' | 'openrouter_free' | 'nvidia_build'
    selectedModel: OPENROUTER_FREE_ONLY_MODELS[0],
    rememberInBrowserOptIn: false,
    keyLoaded: false,
    busy: false,
    lastStatus: 'Offline Built-In Solnik Mind active ($0.00 · Outside VM Wall · Advisory Only).',
    history: [
      {
        role: 'solnik',
        mode: 'OFFLINE_DETERMINISTIC', isHeaderOnly: false, bodySpecificity: 'TOPIC_SPECIFIC_OFFLINE_BODY',
        text: 'Solnik (MCR-0150) Advisory Drawer ready. I live strictly outside the Linux VM wall and never run commands for you. Run `solnik "What is PROVADIA?"` inside the terminal or ask me here offline.',
        ts: new Date().toISOString(),
      },
    ],
  };

  // Restore ONLY if citizen previously opted in explicitly
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(LS_OPTIN_KEY_STORAGE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.key && parsed.provider) {
          volatileKey = String(parsed.key);
          state.provider = parsed.provider === 'nvidia_build' ? 'nvidia_build' : 'openrouter_free';
          state.rememberInBrowserOptIn = true;
          state.keyLoaded = true;
          state.lastStatus = `Citizen BYO key restored from browser-only opt-in storage (${state.provider}).`;
        }
      }
    } catch (_) {}
  }

  function emit() {
    if (onStateChange) {
      try { onStateChange(getState()); } catch (_) {}
    }
  }

  function configureByoKey({ provider = 'openrouter_free', apiKey = '', rememberInBrowserOptIn = false } = {}) {
    const cleanKey = String(apiKey || '').trim();
    const prov = provider === 'nvidia_build' ? 'nvidia_build' : (provider === 'openrouter_free' ? 'openrouter_free' : 'offline');

    if (prov === 'offline' || !cleanKey) {
      return clearKey();
    }

    volatileKey = cleanKey;
    state.provider = prov;
    state.selectedModel = prov === 'nvidia_build' ? NVIDIA_BUILD_MODELS[0] : OPENROUTER_FREE_ONLY_MODELS[0];
    state.rememberInBrowserOptIn = Boolean(rememberInBrowserOptIn);
    state.keyLoaded = true;
    state.lastStatus = state.rememberInBrowserOptIn
      ? `BYO ${prov} key saved in browser-only storage (never sent to PROVADIA servers, never enters VM).`
      : `BYO ${prov} key held in volatile RAM only (cleared on reload; never enters VM).`;

    if (typeof window !== 'undefined') {
      try {
        if (state.rememberInBrowserOptIn) {
          window.localStorage.setItem(LS_OPTIN_KEY_STORAGE, JSON.stringify({ provider: prov, key: cleanKey }));
        } else {
          window.localStorage.removeItem(LS_OPTIN_KEY_STORAGE);
        }
      } catch (_) {}
    }
    emit();
    return { ok: true, provider: state.provider, keyLoaded: true, rememberInBrowserOptIn: state.rememberInBrowserOptIn };
  }

  function clearKey() {
    volatileKey = '';
    state.provider = 'offline';
    state.rememberInBrowserOptIn = false;
    state.keyLoaded = false;
    state.lastStatus = 'BYO key cleared. Operating in 100% Offline Built-In Solnik Mind ($0.00).';
    if (typeof window !== 'undefined') {
      try { window.localStorage.removeItem(LS_OPTIN_KEY_STORAGE); } catch (_) {}
    }
    emit();
    return { ok: true, provider: 'offline', keyLoaded: false };
  }

  async function callByoProviderDirect(question) {
    if (!volatileKey) return null;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    if (typeof fetch !== 'function') return null;

    const systemPrompt =
      'You are Solnik (MCR-0150), an advisory guide strictly outside the PROVADIA browser Linux VM sandbox wall. Give concise, accurate technical advice. Never claim to execute commands in the user terminal.';

    if (state.provider === 'openrouter_free') {
      for (const model of OPENROUTER_FREE_ONLY_MODELS) {
        if (!isStrictFreeOpenRouterModel(model)) continue; // Hard :free guard
        try {
          const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${volatileKey}`,
              'HTTP-Referer': 'https://provadiacoin.com/computer/',
              'X-Title': 'PROVADIA Computer Solnik Advisory',
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: question },
              ],
              max_tokens: 280,
            }),
          });
          if (res && res.ok) {
            const j = await res.json();
            const txt = j?.choices?.[0]?.message?.content;
            if (txt) {
              state.selectedModel = model;
              return { mode: `BYO_OPENROUTER_FREE (${model})`, text: String(txt).trim() };
            }
          }
        } catch (_) {
          // Rotate automatically to next :free model
        }
      }
      return null;
    }

    if (state.provider === 'nvidia_build') {
      for (const model of NVIDIA_BUILD_MODELS) {
        try {
          const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${volatileKey}`,
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: question },
              ],
              max_tokens: 280,
            }),
          });
          if (res && res.ok) {
            const j = await res.json();
            const txt = j?.choices?.[0]?.message?.content;
            if (txt) {
              state.selectedModel = model;
              return { mode: `BYO_NVIDIA_BUILD (${model})`, text: String(txt).trim() };
            }
          }
        } catch (_) {
          // Rotate to next NVIDIA Build model
        }
      }
      return null;
    }

    return null;
  }

  async function ask(rawQuestion) {
    const q = String(rawQuestion || '').trim();
    if (!q) return answerSolnikDrawerOffline('');

    state.history.push({ role: 'user', text: q, ts: new Date().toISOString() });
    state.busy = true;
    emit();

    let reply = null;
    if (state.provider !== 'offline' && volatileKey) {
      const online = await callByoProviderDirect(q);
      if (online) {
        reply = { role: 'solnik', mode: online.mode, text: online.text, ts: new Date().toISOString() };
      } else {
        const fallback = answerSolnikDrawerOffline(q);
        reply = {
          role: 'solnik',
          mode: 'OFFLINE_FALLBACK',
          text: `[Offline / BYO rotation fallback] ${fallback.text}`,
          ts: new Date().toISOString(),
        };
      }
    } else {
      const offline = answerSolnikDrawerOffline(q);
      reply = { role: 'solnik', mode: offline.mode, text: offline.text, ts: new Date().toISOString() };
    }

    state.busy = false;
    state.history.push(reply);
    if (state.history.length > 24) state.history = state.history.slice(-24);
    emit();
    return reply;
  }

  function getState() {
    return Object.freeze({
      version: state.version,
      advisoryOnly: true,
      neverExecutesVmCommands: true,
      keyNeverEntersVm: true,
      keyNeverSentToProvadiaServers: true,
      provider: state.provider,
      selectedModel: state.selectedModel,
      rememberInBrowserOptIn: state.rememberInBrowserOptIn,
      keyLoaded: state.keyLoaded,
      busy: state.busy,
      lastStatus: state.lastStatus,
      history: state.history.slice(-12),
    });
  }

  const api = {
    version: SOLNIK_DRAWER_VERSION,
    OPENROUTER_FREE_ONLY_MODELS,
    NVIDIA_BUILD_MODELS,
    STARTER_TERMINAL_GUIDES,
    ask,
    configureByoKey,
    clearKey,
    getState,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_COMPUTER_SOLNIK_DRAWER_V23 = api;
  }
  return api;
}

export function mountSolnikDrawerV23(containerEl, opts = {}) {
  if (!containerEl || typeof document === 'undefined') return null;

  const root = document.createElement('aside');
  root.className = 'prv-comp-solnik-drawer';
  root.setAttribute('aria-label', 'Solnik Advisory Side-Drawer (Outside VM Wall)');
  root.style.cssText = [
    'display:flex', 'flex-direction:column', 'gap:10px', 'padding:12px',
    'border-radius:14px', 'background:rgba(7,13,24,0.96)',
    'border:1px solid rgba(236,196,106,0.42)', 'color:#eef6ff',
    "font-family:'Inter',system-ui,sans-serif", 'font-size:12px',
  ].join(';');

  let ctrl = null;
  function render(st) {
    root.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid rgba(236,196,106,0.22);padding-bottom:8px;">
        <div>
          <div style="font-size:9.5px;font-weight:800;letter-spacing:0.12em;color:#ecc46a;text-transform:uppercase;">
            SOLNIK (MCR-0150) · OUTSIDE VM WALL
          </div>
          <strong style="font-size:13.5px;color:#fff;">Advisory Guide (Never Over Controls)</strong>
        </div>
        <span style="font-size:9.5px;font-family:ui-monospace,Consolas,monospace;padding:2px 8px;border-radius:999px;border:1px solid #4cf0b4;color:#4cf0b4;background:rgba(76,240,180,0.12);">
          ${st.keyLoaded ? esc(st.provider.toUpperCase()) : 'OFFLINE · $0'}
        </span>
      </div>

      <div style="font-size:11px;color:#98b4d2;line-height:1.4;">
        Run <code>solnik "What is PROVADIA?"</code> inside the Linux terminal for offline CLI answers, or ask me here. This drawer is advisory only and never executes commands in your VM.
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:5px;">
        ${STARTER_TERMINAL_GUIDES.map(
          (g) => `<button type="button" data-copy-guide="${esc(g.cmd)}" title="Copy command hint" style="padding:4px 7px;border-radius:7px;font-size:10px;border:1px solid rgba(84,232,255,0.30);background:rgba(10,20,38,0.88);color:#cfe8ff;cursor:pointer;">${esc(g.label)}</button>`
        ).join('')}
      </div>

      <div id="solnikDrawerLog" style="display:flex;flex-direction:column;gap:7px;max-height:220px;overflow-y:auto;padding:4px 2px;">
        ${st.history
          .map(
            (m) => `<div style="padding:8px 9px;border-radius:9px;border:1px solid ${m.role === 'user' ? 'rgba(236,196,106,0.34)' : 'rgba(84,232,255,0.26)'};background:${m.role === 'user' ? 'rgba(30,22,10,0.68)' : 'rgba(6,16,32,0.88)'};font-size:11.5px;line-height:1.42;">
              <div style="font-size:9px;font-weight:800;color:${m.role === 'user' ? '#ecc46a' : '#54e8ff'};margin-bottom:2px;">
                ${m.role === 'user' ? 'CITIZEN' : `SOLNIK · ${esc(m.mode)}`}
              </div>
              <div>${esc(m.text)}</div>
            </div>`
          )
          .join('')}
      </div>

      <form id="solnikDrawerForm" style="display:flex;gap:6px;">
        <input id="solnikDrawerInput" type="text" placeholder="Ask Solnik advisory offline..." style="flex:1;min-width:0;padding:7px 9px;border-radius:8px;border:1px solid rgba(84,232,255,0.34);background:#040914;color:#fff;font-size:11.5px;" />
        <button type="submit" style="padding:7px 11px;border-radius:8px;border:1px solid #ecc46a;background:rgba(236,196,106,0.22);color:#fff6dc;font-size:11px;font-weight:800;cursor:pointer;">Ask</button>
      </form>

      <details style="border-top:1px solid rgba(84,232,255,0.18);padding-top:8px;">
        <summary style="cursor:pointer;font-size:11px;font-weight:800;color:#ecc46a;">
          Wake Deeper Mind (Your Own Key · Free-First)
        </summary>
        <div style="display:flex;flex-direction:column;gap:7px;margin-top:8px;">
          <div style="font-size:10.5px;color:#98b4d2;line-height:1.4;">
            Optional BYO key (OpenRouter <code>:free</code> models only or NVIDIA Build). Sent directly from your browser — NEVER sent to PROVADIA servers and NEVER passed into the Linux VM.
          </div>
          <select id="solnikByoProvider" style="padding:6px 8px;border-radius:7px;border:1px solid rgba(84,232,255,0.34);background:#040914;color:#fff;font-size:11.5px;">
            <option value="openrouter_free" ${st.provider === 'openrouter_free' ? 'selected' : ''}>OpenRouter (:free models ONLY · Free-First)</option>
            <option value="nvidia_build" ${st.provider === 'nvidia_build' ? 'selected' : ''}>NVIDIA Build (Own Key)</option>
          </select>
          <input id="solnikByoKeyInput" type="password" placeholder="Paste your personal API key (never enters VM)" style="padding:6px 8px;border-radius:7px;border:1px solid rgba(84,232,255,0.34);background:#040914;color:#fff;font-size:11.5px;" />
          <label style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#cfe2f7;cursor:pointer;">
            <input id="solnikByoRemember" type="checkbox" ${st.rememberInBrowserOptIn ? 'checked' : ''} style="accent-color:#4cf0b4;" />
            <span>Opt-in: remember key in this browser only (OFF = RAM only)</span>
          </label>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="solnikByoSaveBtn" style="padding:6px 10px;border-radius:7px;border:1px solid #4cf0b4;background:rgba(76,240,180,0.18);color:#d8fff0;font-size:11px;font-weight:700;cursor:pointer;">Connect Key</button>
            <button type="button" id="solnikByoClearBtn" style="padding:6px 10px;border-radius:7px;border:1px solid rgba(255,107,107,0.5);background:rgba(46,12,18,0.88);color:#ffc4c4;font-size:11px;font-weight:700;cursor:pointer;">Clear Key</button>
          </div>
          <div style="font-size:10px;color:#98b4d2;">${esc(st.lastStatus)}</div>
        </div>
      </details>
    `;

    root.querySelectorAll('[data-copy-guide]').forEach((b) => {
      b.addEventListener('click', () => {
        const cmd = b.getAttribute('data-copy-guide');
        if (navigator.clipboard) navigator.clipboard.writeText(cmd).catch(() => {});
        const inp = root.querySelector('#solnikDrawerInput');
        if (inp) inp.placeholder = `Copied hint: ${cmd} (paste in terminal)`;
      });
    });

    root.querySelector('#solnikDrawerForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = root.querySelector('#solnikDrawerInput');
      if (inp && inp.value.trim()) {
        ctrl.ask(inp.value.trim());
        inp.value = '';
      }
    });

    root.querySelector('#solnikByoSaveBtn')?.addEventListener('click', () => {
      const prov = root.querySelector('#solnikByoProvider')?.value || 'openrouter_free';
      const key = root.querySelector('#solnikByoKeyInput')?.value || '';
      const rem = Boolean(root.querySelector('#solnikByoRemember')?.checked);
      ctrl.configureByoKey({ provider: prov, apiKey: key, rememberInBrowserOptIn: rem });
    });

    root.querySelector('#solnikByoClearBtn')?.addEventListener('click', () => {
      ctrl.clearKey();
    });

    const logEl = root.querySelector('#solnikDrawerLog');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  }

  ctrl = opts.controller || createSolnikDrawerControllerV23({ onStateChange: render });
  containerEl.innerHTML = '';
  containerEl.appendChild(root);
  render(ctrl.getState());
  return { controller: ctrl, root };
}

export default createSolnikDrawerControllerV23;
