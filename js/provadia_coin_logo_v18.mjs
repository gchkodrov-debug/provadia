/**
 * PROVADIA v18.0 (FILE 237) — CANONICAL PROVADIA COIN LOGO & AI SURFER STAGE BAR
 *
 * House Law:
 *  - PROVADIA Logo = PROVADIA sovereign coin with "PROVADIA" engraved on it everywhere.
 *  - AI Surfer signature = PRESENT -> SEPARATE -> EXPLAIN -> OPERATE -> REASSEMBLE.
 */

export const AI_SURFER_STAGES = [
  { id: 'PRESENT',    index: 0, label: '01 · PRESENT',    desc: 'Sealed hammered-bronze instrument at rest' },
  { id: 'SEPARATE',   index: 1, label: '02 · SEPARATE',   desc: 'Weighted mechanical separation with cyan core light' },
  { id: 'EXPLAIN',    index: 2, label: '03 · EXPLAIN',    desc: 'Diegetic leader lines & 3 interactive bullets per part' },
  { id: 'OPERATE',    index: 3, label: '04 · OPERATE',    desc: 'Live instruments, real feeds, Solnik Inside active' },
  { id: 'REASSEMBLE', index: 4, label: '05 · REASSEMBLE', desc: 'Reverse weighted mechanical lock back to sealed rest' },
];

let _uidCounter = 0;

/**
 * Returns the canonical inline SVG markup for the PROVADIA Coin Logo
 * (milled antique-gold coin with curved "PROVADIA" engraving, winged P crest,
 * and glowing sapphire-cyan Living Heart core).
 */
export function renderProvadiaCoinLogoSVG({ size = 44, animated = true } = {}) {
  const uid = `prvcoin_${++_uidCounter}`;
  const s = Math.max(24, Number(size) || 44);
  const animClass = animated ? ' is-animated' : '';
  return `<span class="prv-coin-badge${animClass}" style="width:${s}px;height:${s}px;" aria-label="PROVADIA Coin Emblem" title="PROVADIA">
  <svg viewBox="0 0 120 120" width="${s}" height="${s}" xmlns="http://www.w3.org/2000/svg" role="img">
    <defs>
      <radialGradient id="${uid}_gold" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#fff0bd"/>
        <stop offset="32%" stop-color="#e5be6a"/>
        <stop offset="72%" stop-color="#8b6628"/>
        <stop offset="100%" stop-color="#3a280e"/>
      </radialGradient>
      <radialGradient id="${uid}_core" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#e8ffff"/>
        <stop offset="42%" stop-color="#54ecff"/>
        <stop offset="100%" stop-color="rgba(84,236,255,0)"/>
      </radialGradient>
      <path id="${uid}_arcTop" d="M 18,60 A 42,42 0 1,1 102,60"/>
      <path id="${uid}_arcBot" d="M 100,64 A 40,40 0 0,1 20,64"/>
    </defs>
    <!-- Milled outer coin rim -->
    <circle cx="60" cy="60" r="57" fill="url(#${uid}_gold)" stroke="#f8dea0" stroke-width="2.2"/>
    <circle cx="60" cy="60" r="52" fill="#17120a" stroke="#c89d4e" stroke-width="1.4" stroke-dasharray="3.2 2.2"/>
    <!-- Inner sculpted bronze field -->
    <circle cx="60" cy="60" r="46" fill="url(#${uid}_gold)" fill-opacity="0.22" stroke="#e2bc6b" stroke-width="1.2"/>
    <!-- Luminous sapphire-cyan Living Heart -->
    <circle class="prv-coin-aura" cx="60" cy="60" r="24" fill="url(#${uid}_core)"/>
    <circle cx="60" cy="60" r="24" fill="none" stroke="#54ecff" stroke-width="1.4" stroke-opacity="0.82"/>
    <!-- Winged Harmonic P Crest -->
    <g fill="#f8dea0" stroke="#3a280e" stroke-width="0.6">
      <path d="M36 56 L49 53 L49 58 L39 60 Z M38 62 L49 60 L49 64 L41 66 Z"/>
      <path d="M84 56 L71 53 L71 58 L81 60 Z M82 62 L71 60 L71 64 L79 66 Z"/>
      <rect x="53.5" y="45" width="4.4" height="30" rx="1.6"/>
      <circle cx="62" cy="54" r="6.8" fill="none" stroke="#f8dea0" stroke-width="3.2"/>
      <circle cx="62" cy="66.5" r="5.6" fill="none" stroke="#e2bc6b" stroke-width="2.5"/>
    </g>
    <!-- Curved PROVADIA Sovereign Name on Coin Face -->
    <text fill="#f8dea0" font-family="Cinzel, Georgia, serif" font-size="11.2" font-weight="700" letter-spacing="2.4">
      <textPath href="#${uid}_arcTop" startOffset="50%" text-anchor="middle">PROVADIA</textPath>
    </text>
    <text fill="#54ecff" font-family="Consolas, monospace" font-size="6.4" font-weight="700" letter-spacing="1.6">
      <textPath href="#${uid}_arcBot" startOffset="50%" text-anchor="middle">CHAIN 777111</textPath>
    </text>
  </svg>
</span>`;
}

/**
 * Mounts the canonical PROVADIA Coin Logo + optional brand wordmark inside containerEl.
 */
export function mountProvadiaCoinLogo(containerEl, { size = 44, title = 'PROVADIA', subtitle = '', animated = true } = {}) {
  if (!containerEl) return null;
  const svg = renderProvadiaCoinLogoSVG({ size, animated });
  if (!title && !subtitle) {
    containerEl.innerHTML = svg;
  } else {
    containerEl.innerHTML = `<span class="prv-brand">${svg}<span class="prv-brand-text">${
      title ? `<span class="prv-brand-title">${title}</span>` : ''
    }${subtitle ? `<span class="prv-brand-sub">${subtitle}</span>` : ''}</span></span>`;
  }
  return containerEl;
}

/**
 * Mounts an interactive AI Surfer 5-stage bar (PRESENT -> SEPARATE -> EXPLAIN -> OPERATE -> REASSEMBLE)
 * into containerEl and returns { setStage(stageIdOrIndex), getStage(), nextStage(), destroy() }.
 */
export function createSurferStageController(containerEl, { initialStage = 'PRESENT', onStageChange = null } = {}) {
  if (!containerEl) return null;
  let currentIdx = AI_SURFER_STAGES.findIndex((s) => s.id === initialStage);
  if (currentIdx < 0) currentIdx = 0;

  containerEl.innerHTML = `
    <div class="prv-surfer-bar" role="region" aria-label="AI Surfer Choreography Stage">
      <div class="prv-surfer-steps">
        ${AI_SURFER_STAGES.map(
          (st) =>
            `<button type="button" class="prv-surfer-step" data-surfer-stage="${st.id}" title="${st.desc}">
              <span class="prv-surfer-dot"></span><span>${st.label}</span>
            </button>`
        ).join('')}
      </div>
      <div class="prv-surfer-meta">
        <span class="prv-pill is-cyan" data-surfer-desc>${AI_SURFER_STAGES[currentIdx].desc}</span>
      </div>
    </div>
  `;

  const btns = Array.from(containerEl.querySelectorAll('[data-surfer-stage]'));
  const descEl = containerEl.querySelector('[data-surfer-desc]');

  function syncUI(emit = false) {
    const active = AI_SURFER_STAGES[currentIdx];
    btns.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === currentIdx);
      btn.classList.toggle('is-done', idx < currentIdx);
      btn.setAttribute('aria-pressed', idx === currentIdx ? 'true' : 'false');
    });
    if (descEl) descEl.textContent = active.desc;
    if (emit && typeof onStageChange === 'function') {
      onStageChange(active);
    }
  }

  function setStage(stageIdOrIndex, emit = true) {
    let idx = typeof stageIdOrIndex === 'number'
      ? stageIdOrIndex
      : AI_SURFER_STAGES.findIndex((s) => s.id === String(stageIdOrIndex).toUpperCase());
    if (idx < 0 || idx >= AI_SURFER_STAGES.length) return;
    currentIdx = idx;
    syncUI(emit);
  }

  const handlers = btns.map((btn, idx) => {
    const fn = () => setStage(idx, true);
    btn.addEventListener('click', fn);
    return { btn, fn };
  });

  syncUI(false);

  return {
    setStage,
    getStage: () => AI_SURFER_STAGES[currentIdx],
    nextStage: () => setStage((currentIdx + 1) % AI_SURFER_STAGES.length, true),
    destroy: () => {
      handlers.forEach(({ btn, fn }) => btn.removeEventListener('click', fn));
      containerEl.innerHTML = '';
    },
  };
}
