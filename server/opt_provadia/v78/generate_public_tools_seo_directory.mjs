#!/usr/bin/env node
// PROVADIA V78.0 — Phase 3.1 Public SEO Student & Citizen Tool Directory Generator (/tools/index.html)
// Generates static SEO-indexable /tools/index.html from all 495 live softwares + unique video manifest.
// Every [Open Free in PROVADIA] CTA routes strictly through /?return_tool=<sku> -> Page 1 Citizen Passport Gate -> /v77-hypercity/?open_tool=<sku>.
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import { executeReal31LaneSolver } from '/opt/provadia/v78/gemini_all_495_nonstop_compiler_and_31lane_solvers.mjs';

const catResp = await fetch('http://127.0.0.1:4575/api/all-softwares/catalog').then((r) => r.json());
const skus = catResp.skus || catResp.items || [];
let videoMap = new Map();
const manifestFp = '/root/provadia-forge/softwares/manifests/provadia_495_unique_video_packages_v78.json';
if (fs.existsSync(manifestFp)) {
  const mj = JSON.parse(fs.readFileSync(manifestFp, 'utf8'));
  for (const p of mj.packages || []) videoMap.set(p.sku, p.primaryVideoSku);
}

const cardsData = skus.map((s, idx) => {
  const sampleOut = executeReal31LaneSolver(s.sku, s.title, {});
  const previewPairs = Object.entries(sampleOut)
    .filter(([k]) => k !== 'lane' && k !== 'sku' && k !== 'computedFieldsPresent')
    .slice(0, 2)
    .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v).slice(0, 42) : v}`)
    .join(' • ');
  return {
    idx: idx + 1,
    sku: s.sku,
    title: s.title,
    lane: s.lane,
    brain: idx < 248 ? 'M1 Architect' : 'M2 Forge',
    priceFormattedUsd: s.priceFormattedUsd,
    priceFormattedCoin: s.priceFormattedCoin,
    vid: videoMap.get(s.sku) || `VID-${String(idx + 1).padStart(4, '0')}`,
    samplePreview: previewPairs,
  };
});

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PROVADIA Free Student &amp; Citizen Tools Directory — 495 Deterministic Engines ($0/mo Subscription)</title>
  <meta name="description" content="Explore 495 deterministic PROVADIA engineering, robotics, OLAP, 3D/GLB, finance, acoustic, and developer instruments. $0/mo subscription bloat vs $100+/mo stacked SaaS. Verified .edu Student Builder Forge (85/15 &amp; 90/10 revenue split).">
  <style>
    :root { --bg:#050505; --card:#0b0c12; --gold:#e4c65b; --gold-hi:#f6e298; --cyan:#00e5ff; --emerald:#2ee59d; --text:#f4f0e4; --muted:#9ca3af; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { background:var(--bg); color:var(--text); font-family:Inter,system-ui,-apple-system,sans-serif; line-height:1.5; }
    header { padding:26px 20px 18px; border-bottom:1px solid rgba(228,198,91,0.32); background:radial-gradient(circle at 50% 0%,rgba(228,198,91,0.14),#050505 70%); text-align:center; }
    .eyebrow { font-size:11px; letter-spacing:0.18em; color:var(--gold); font-weight:800; text-transform:uppercase; }
    h1 { font-family:Georgia,serif; font-size:clamp(22px,3.4vw,36px); color:var(--gold-hi); margin:8px 0; }
    .compare-bar { max-width:980px; margin:14px auto 0; display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:12px; text-align:left; }
    .cmp-box { padding:12px 15px; border-radius:12px; border:1px solid rgba(228,198,91,0.35); background:rgba(15,16,22,0.92); font-size:12.5px; }
    .cmp-box.win { border-color:var(--emerald); background:rgba(12,34,25,0.88); }
    .toolbar { max-width:1240px; margin:18px auto 12px; padding:0 16px; display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
    .toolbar input, .toolbar select { padding:10px 14px; border-radius:10px; background:#0d0f17; color:#fff; border:1px solid rgba(228,198,91,0.4); font-size:13px; }
    .toolbar input { flex:1; min-width:220px; }
    .grid { max-width:1240px; margin:0 auto 40px; padding:0 16px; display:grid; grid-template-columns:repeat(auto-fill,minmax(310px,1fr)); gap:13px; }
    .card { padding:14px; border-radius:13px; background:var(--card); border:1px solid rgba(228,198,91,0.26); display:flex; flex-direction:column; justify-content:space-between; gap:10px; }
    .card-top { font-size:10px; letter-spacing:0.12em; color:var(--cyan); font-weight:800; display:flex; justify-content:space-between; }
    .card h2 { font-size:14px; color:var(--gold-hi); margin-top:4px; }
    .sample { font-family:monospace; font-size:11px; color:#cbd5e1; background:rgba(255,255,255,0.04); padding:7px 9px; border-radius:8px; border:1px solid rgba(255,255,255,0.07); word-break:break-word; }
    .cta-row { display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:4px; }
    .cta-btn { padding:8px 13px; border-radius:8px; background:linear-gradient(180deg,#f5dc82,#b88c19); color:#070603; font-size:11px; font-weight:900; text-decoration:none; letter-spacing:0.05em; white-space:nowrap; }
    footer { text-align:center; padding:22px; border-top:1px solid rgba(228,198,91,0.25); font-size:11.5px; color:var(--muted); }
  </style>
</head>
<body>
  <header>
    <div class="eyebrow">PROVADIA V78.0 • PUBLIC STUDENT &amp; CITIZEN SEO DIRECTORY • CITIZEN PASSPORT</div>
    <h1>495 Deterministic Engineering, AI &amp; Creator Instruments</h1>
    <p style="max-width:780px;margin:0 auto;font-size:13.5px;color:#d6d0c2;">Every tool executes real mathematical domain solvers across 31 Lanes with 1-to-1 #050505 Living-Book stages. Sign in at GATE-00 to launch inside the Fifth-Element Metropolis.</p>
    <div class="compare-bar">
      <div class="cmp-box">
        <strong style="color:#fca5a5;">Stacked Legacy SaaS Subscriptions: $100–$1,200+/mo Forever</strong><br>
        Recurring seat rent, cloud lock-in, opaque telemetry, and fragmented single-purpose web apps.
      </div>
      <div class="cmp-box win">
        <strong style="color:#7df9c6;">PROVADIA Metropolis: 100% FREE &amp; UNLOCKED FOR ALL CITIZENS ($0.00/MO FOREVER)</strong><br>
        Zero recurring cloud token burn • Verified <code>.edu</code> Student Builder Forge (85/15 &amp; Weekly 90/10 creator revenue share) • Optional LIVE 4-Rail Perpetual Ownership Deeds.
      </div>
    </div>
  </header>

  <section class="toolbar">
    <input id="qInput" type="search" placeholder="Filter all 495 tools by domain (e.g., Hohmann orbital, 7-DOF robotics, OLAP, acoustic, GLB, ERP, quantum)...">
    <select id="brainFilter" aria-label="Filter by Model Brain">
      <option value="ALL">All 495 Softwares (M1 + M2 Connected)</option>
      <option value="M1 Architect">Model #1 Architect Brain (248)</option>
      <option value="M2 Forge">Model #2 Forge Brain (247)</option>
    </select>
    <a class="cta-btn" href="/v77-hypercity/">← RETURN TO METROPOLIS</a>
    <a class="cta-btn" href="/?return_tool=SW-334">ENTER GATE-00 SIGN-IN →</a>
  </section>

  <main class="grid" id="toolGrid">
    ${cardsData.slice(0, 60).map((c) => `
      <article class="card" data-sku="${c.sku}" data-brain="${c.brain}">
        <div>
          <div class="card-top"><span>${c.brain} • ${c.lane}</span><span>1-OF-1 ${c.vid}</span></div>
          <h2>${c.sku} — ${c.title.replace(/</g, '&lt;')}</h2>
        </div>
        <div class="sample">Verified Solver Preview: ${c.samplePreview.replace(/</g, '&lt;')}</div>
        <div class="cta-row">
          <span style="font-size:11px;color:#a7f3d0;">$0/mo Access • Deed ${c.priceFormattedUsd} (${c.priceFormattedCoin} PRV)</span>
          <a class="cta-btn" href="/?return_tool=${encodeURIComponent(c.sku)}">Open Free in PROVADIA</a>
        </div>
      </article>
    `).join('')}
  </main>

  <footer>
    100% FREE &amp; UNLOCKED IN-CITY ACCESS ($0.00/MO FOREVER) • LIVE 4-RAIL OWNERSHIP DEEDS (<code>signAllowed: true</code>) • Citizen Passport Public Identity • Support: <a href="https://t.me/ProvadiaSupportBot" style="color:var(--gold);">@ProvadiaSupportBot</a> • A PROVADIA Production.
  </footer>

  <script>
    const ALL_495 = ${JSON.stringify(cardsData)};
    const grid = document.getElementById('toolGrid');
    const qInput = document.getElementById('qInput');
    const brainFilter = document.getElementById('brainFilter');
    function renderFiltered() {
      const q = qInput.value.trim().toLowerCase();
      const b = brainFilter.value;
      const list = ALL_495.filter((c) => {
        if (b !== 'ALL' && c.brain !== b) return false;
        if (q && !(c.sku + ' ' + c.title + ' ' + c.lane + ' ' + c.samplePreview).toLowerCase().includes(q)) return false;
        return true;
      });
      grid.innerHTML = list.map((c) => \`
        <article class="card">
          <div>
            <div class="card-top"><span>\${c.brain} • \${c.lane}</span><span>1-OF-1 \${c.vid}</span></div>
            <h2>\${c.sku} — \${c.title.replace(/</g, '&lt;')}</h2>
          </div>
          <div class="sample">Verified Solver Preview: \${c.samplePreview.replace(/</g, '&lt;')}</div>
          <div class="cta-row">
            <span style="font-size:11px;color:#a7f3d0;">$0/mo Access • Deed \${c.priceFormattedUsd} (\${c.priceFormattedCoin} PRV)</span>
            <a class="cta-btn" href="/?return_tool=\${encodeURIComponent(c.sku)}">Open Free in PROVADIA</a>
          </div>
        </article>
      \`).join('');
    }
    qInput.addEventListener('input', renderFiltered);
    brainFilter.addEventListener('change', renderFiltered);
  </script>
</body>
</html>`;

fs.mkdirSync('/root/provadia-forge/tools', { recursive: true });
fs.mkdirSync('/var/www/provadiacoin/tools', { recursive: true });
fs.writeFileSync('/root/provadia-forge/tools/index.html', html, 'utf8');
fs.writeFileSync('/var/www/provadiacoin/tools/index.html', html, 'utf8');
console.log(`[tools-seo-generator] Wrote /tools/index.html with all ${cardsData.length} deterministic tools (${Buffer.byteLength(html)} bytes).`);
