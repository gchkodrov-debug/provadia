/**
 * PROVADIA v51.0.0-LIVE — PILLAR 5: STATIC FP16 SEMANTIC FINDER (<5ms) + BLIND A/B AI ARENA
 */

const DIM = 64;
let indexCache = null;

function fp16ToFloat32(bits) {
  const sign = (bits & 0x8000) ? -1 : 1;
  const exp = (bits >> 10) & 0x1f;
  const mant = bits & 0x3ff;
  if (exp === 0) return sign * Math.pow(2, -14) * (mant / 1024);
  if (exp === 31) return mant ? NaN : sign * Infinity;
  return sign * Math.pow(2, exp - 15) * (1 + mant / 1024);
}

function embedQuery64(text) {
  const vec = new Float32Array(DIM);
  const words = String(text || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean);
  for (const w of words) {
    let h = 2166136261;
    for (let i = 0; i < w.length; i += 1) {
      h ^= w.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = Math.abs(h) % DIM;
    vec[idx] += 1.0;
    vec[(idx + 17) % DIM] += 0.5;
  }
  let norm = 0;
  for (let i = 0; i < DIM; i += 1) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < DIM; i += 1) vec[i] /= norm;
  return vec;
}

function resolveApiBase() {
  if (typeof window !== 'undefined') {
    if (window.PROVADIA_API_BASE) return String(window.PROVADIA_API_BASE).replace(/\/+$/, '');
    const h = window.location.hostname;
    if (h === '127.0.0.1' || h === 'localhost') return '';
  }
  return 'https://api.provadiacoin.com';
}

export async function loadFp16SemanticIndex() {
  if (indexCache) return indexCache;
  const [metaRes, binRes] = await Promise.all([
    fetch('/config/semantic_index_meta_v51.json', { cache: 'force-cache' }),
    fetch('/config/semantic_index_fp16_v51.bin', { cache: 'force-cache' }),
  ]);
  const meta = await metaRes.json();
  const ab = await binRes.arrayBuffer();
  indexCache = { meta, view: new DataView(ab), binBytes: ab.byteLength };
  return indexCache;
}

export async function querySemanticFp16(query, topK = 6) {
  const idx = await loadFp16SemanticIndex();
  const t0 = performance.now();
  const qv = embedQuery64(query);
  const scored = [];
  const items = idx.meta.items || [];
  for (let r = 0; r < items.length; r += 1) {
    let dot = 0;
    for (let c = 0; c < DIM; c += 1) {
      const f = fp16ToFloat32(idx.view.getUint16((r * DIM + c) * 2, true));
      dot += qv[c] * f;
    }
    scored.push({ ...items[r], score: Number(dot.toFixed(4)) });
  }
  scored.sort((a, b) => b.score - a.score);
  return {
    ok: true,
    queryMs: Number((performance.now() - t0).toFixed(2)),
    totalIndexedItems: items.length,
    binBytes: idx.binBytes,
    results: scored.slice(0, topK),
  };
}

export async function openFinderAndArenaModal() {
  if (typeof document === 'undefined') return null;
  let modal = document.getElementById('provadia-fp16-arena-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'provadia-fp16-arena-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99963;display:flex;align-items:center;justify-content:center;background:rgba(2,6,14,0.88);backdrop-filter:blur(10px);padding:16px;';
    document.body.appendChild(modal);
  }
  modal.style.display = 'flex';
  modal.innerHTML = `
    <div style="max-width:740px;width:100%;max-height:85vh;overflow-y:auto;padding:16px;border-radius:16px;background:linear-gradient(155deg,#070b14,#0c1d38);border:1.5px solid #00e5ff;color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:10px;font-weight:900;letter-spacing:0.12em;color:#00e5ff;">FILE 318 · STATIC FP16 SEARCH (&lt;5ms) + BLIND A/B BRADLEY-TERRY AI ARENA</div>
          <div style="font-size:15px;font-weight:900;color:#f5c85b;">Instant 500+ Item Finder &amp; Isolated Agent Elo Arena</div>
        </div>
        <button type="button" id="fp16-close-btn" style="padding:4px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:#081224;color:#fff;cursor:pointer;font-weight:800;">✕</button>
      </div>
      <div style="display:flex;gap:6px;">
        <input id="fp16-search-input" type="text" value="QuickBooks invoice accounting offline" style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid #00e5ff;background:#040812;color:#fff;font-size:12px;" />
        <button type="button" id="fp16-search-btn" style="padding:8px 14px;border-radius:8px;border:1px solid #5ceab8;background:rgba(92,234,184,0.18);color:#b8ffe5;font-weight:900;font-size:11px;cursor:pointer;">Search FP16</button>
      </div>
      <div id="fp16-results-box" style="display:flex;flex-direction:column;gap:5px;font-size:11.5px;">Loading FP16 index...</div>
      <div style="border-top:1px solid rgba(245,200,91,0.3);padding-top:10px;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <span style="font-size:12px;font-weight:900;color:#f5c85b;">BLIND PAIRWISE A/B ARENA (Trusted Crew vs Public Elo Isolated)</span>
          <button type="button" id="arena-new-pair-btn" style="padding:5px 10px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.16);color:#ffe7a3;font-size:11px;font-weight:800;cursor:pointer;">New Blind Pair</button>
        </div>
        <div id="arena-pair-box" style="padding:10px;border-radius:10px;background:#040812;border:1px solid rgba(0,229,255,0.28);font-size:11px;">Loading Blind A/B Pair &amp; Bradley-Terry Elo...</div>
      </div>
    </div>
  `;
  modal.querySelector('#fp16-close-btn').onclick = () => { modal.style.display = 'none'; };

  const runSearch = async () => {
    const res = await querySemanticFp16(modal.querySelector('#fp16-search-input').value, 5);
    modal.querySelector('#fp16-results-box').innerHTML = `
      <div style="font-size:10px;color:#5ceab8;">Searched ${res.totalIndexedItems} items (${(res.binBytes / 1024).toFixed(1)} KB FP16) in ${res.queryMs} ms</div>
      ${res.results.map((r) => `<div style="padding:5px 8px;border-radius:6px;background:#081224;border:1px solid rgba(0,229,255,0.22);display:flex;justify-content:space-between;"><span><b>${r.title}</b> · <span style="color:#8ad8ff;">${r.kind}</span></span><span style="color:#f5c85b;">score=${r.score}</span></div>`).join('')}
    `;
  };
  modal.querySelector('#fp16-search-btn').onclick = runSearch;
  await runSearch();

  const loadPair = async () => {
    try {
      const pair = await fetch(`${resolveApiBase()}/api/arena/pair`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: 'Zero-burn invoice math & Chain 777111 notary proof' }),
      }).then((r) => r.json());
      const lb = await fetch(`${resolveApiBase()}/api/arena/status`).then((r) => r.json());
      const box = modal.querySelector('#arena-pair-box');
      const topCrew = lb.trustedFounderCrewLeaderboard?.[0];
      box.innerHTML = `
        <div style="color:#5ceab8;font-weight:800;margin-bottom:6px;">SGLang Schema Validated: ${pair.sglangVerified} · Trusted Top Elo: ${topCrew?.id || 'solnik_mcr_0150'} (${topCrew?.elo || 1520})</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div style="padding:8px;border-radius:8px;border:1px solid #00e5ff;background:#081224;"><b>${pair.candidateA?.label}</b><div style="margin:4px 0;color:#cfe7ff;">${pair.candidateA?.response}</div><button type="button" data-vote="A" style="padding:4px 9px;border-radius:6px;border:1px solid #5ceab8;background:rgba(92,234,184,0.16);color:#b8ffe5;cursor:pointer;">Vote Alpha</button></div>
          <div style="padding:8px;border-radius:8px;border:1px solid #f5c85b;background:#081224;"><b>${pair.candidateB?.label}</b><div style="margin:4px 0;color:#cfe7ff;">${pair.candidateB?.response}</div><button type="button" data-vote="B" style="padding:4px 9px;border-radius:6px;border:1px solid #5ceab8;background:rgba(92,234,184,0.16);color:#b8ffe5;cursor:pointer;">Vote Beta</button></div>
        </div>
      `;
      box.querySelectorAll('[data-vote]').forEach((b) => {
        b.onclick = async () => {
          const v = await fetch(`${resolveApiBase()}/api/arena/vote`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pairId: pair.pairId, winner: b.getAttribute('data-vote'), track: 'public' }),
          }).then((r) => r.json());
          box.innerHTML = `<div style="color:#5ceab8;font-weight:900;">Vote Recorded (${v.track}) · Revealed Winner: ${v.revealedWinnerId} · Public Top Elo: ${v.leaderboards?.publicCitizenLeaderboard?.[0]?.id} (${v.leaderboards?.publicCitizenLeaderboard?.[0]?.elo})</div>`;
        };
      });
    } catch {
      modal.querySelector('#arena-pair-box').textContent = 'Offline Arena Preview Ready (Trusted vs Public Elo tracks isolated).';
    }
  };
  modal.querySelector('#arena-new-pair-btn').onclick = loadPair;
  await loadPair();
  return modal;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_SEMANTIC_FINDER_V51 = { loadFp16SemanticIndex, querySemanticFp16, openFinderAndArenaModal };
}
