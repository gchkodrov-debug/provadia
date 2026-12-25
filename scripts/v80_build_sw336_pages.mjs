#!/usr/bin/env node
// PROVADIA v80 — builds the two SW-336 SUITE-OCEANIC-TRILLION-100 workstation pages from one template:
//   softwares/app/SW-336.html                         (catalog workstation, typed data-key fields lengthM/beamM)
//   softwares/suite_336_oceanic_naval_trillion.html   (suite showroom + 10-pillar capability index)
// Both mount softwares/app/sw336/sw336_workstation.mjs (Three.js r187 via the site importmap) and call the live
// :4575 SW-336 solver at https://api.provadiacoin.com. Embeds the honest SUPPORT DESK snippet. A PROVADIA Production.
// Usage: node scripts/v80_build_sw336_pages.mjs [--sync-webroot]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUPPORT_DESK_SNIPPET } from './v80_support_desk_honesty.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = '/var/www/provadiacoin';

const OPT_FIELDS = [
  ['draftToBeam', 'Draft / beam T/B', 'number', 0.01],
  ['blockCoeff', 'Block coefficient Cb', 'number', 0.01],
  ['midshipCoeff', 'Midship coefficient Cm', 'number', 0.005],
  ['designFroude', 'Design Froude Fn', 'number', 0.01],
  ['propellerCount', 'Propellers', 'number', 1],
  ['bladeCount', 'Blades Z', 'number', 1],
  ['bladeAreaRatio', 'AE/A0', 'number', 0.05],
  ['subDepthM', 'Submersible depth (m)', 'number', 100],
  ['subMaterial', 'Sphere material', ['Ti-6Al-4V', 'HY-100', 'Acrylic']],
  ['sphereInnerRadiusM', 'Sphere inner radius (m)', 'number', 0.05],
  ['sphereWallMm', 'Sphere wall (mm)', 'number', 1],
  ['significantWaveHeightM', 'Sea state Hs (m)', 'number', 0.1],
  ['peakPeriodS', 'Peak period Tp (s)', 'number', 0.5],
  ['batteryKWh', 'Battery (kWh)', 'number', 100],
  ['rotorCount', 'Flettner rotors', 'number', 1],
  ['fuel', 'Fuel', ['MGO', 'HFO', 'LNG', 'METHANOL']],
  ['shipType', 'CII ship type', ['cruise_passenger', 'ro_pax', 'general_cargo', 'container', 'tanker', 'bulk_carrier']]
];

const PILLARS = [
  ['P1 HULL FORM & .GLB', 'Analytic parametric hull family; Cb hit by bisection on Simpson-integrated volume; 21×14 station/waterline offsets + buttocks; binary glTF 2.0 (.glb) FLOAT32 positions/normals + UINT16 indices, self-validated.'],
  ['P2 HYDROSTATICS', "Composite Simpson's rule (40×40): ∇, Δ salt/fresh, LCB, KB, LCF, Awp, I_T, I_L, TPC, MCT1cm, wetted surface, hydrostatic table."],
  ['P3 STABILITY', 'BM = I_T/∇, GM; GZ 0–90° by heeled-section polygon clipping at constant displacement; areas 0–30/0–40/30–40, AVS, IMO 2008 IS Code 2.2 criteria; lost-buoyancy flooding.'],
  ['P4 PRESSURE HULL', 'Lamé thick-wall sphere/cylinder, von Mises SF, Zoelly & Windenburg–Trilling buckling with knockdown, Kirsch viewport field, foam/VBT trim, depth compressibility, drop-weight ascent.'],
  ['P5 RESISTANCE', 'ITTC-1957 CF, Holtrop–Mennen 1984 form factor, Rw-a/Rw-b wave resistance, correlation allowance, appendages; EHP/BHP sweep across speed.'],
  ['P6 PROPELLER', 'Wageningen B-series 39/47-term KT/KQ polynomials, operating J, optimum P/D search, Burrill & Keller cavitation checks.'],
  ['P7 SEAKEEPING', 'JONSWAP / Pierson–Moskowitz spectrum, heave/pitch/roll periods, single-DOF RAOs, response spectra, NORDFORSK comfort, catenary mooring.'],
  ['P8 HULL GIRDER', 'Load-curve still-water shear & moment, IACS UR S11 wave moments, box-girder section modulus, shear flow, Euler/Johnson plate buckling.'],
  ['P9 ZERO-EMISSION', 'Battery + PEM fuel-cell endurance & range, Flettner rotor thrust, IMO CII attained vs required with A–E rating.'],
  ['P10 WEIGHT-CG', 'Watson–Gilfillan steel, outfit & machinery or caller BOM items → KG, LCG, trim; feeds stability and hull girder.']
];

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function optField([k, label, type, step]) {
  if (Array.isArray(type)) return `<label>${esc(label)}<select data-opt="${k}">${type.map((o) => `<option value="${o}">${o}</option>`).join('')}</select></label>`;
  return `<label>${esc(label)}<input data-opt="${k}" type="number" step="${step}"></label>`;
}

const CSS = `
:root{--obs:#050505;--gold:#f5c85b;--gold2:#d9a93f;--goldLine:rgba(245,200,91,.55);--sap:#47d7ff;--ink:#e9eef6;}
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#050505;color:var(--ink);font-family:Inter,"Segoe UI",system-ui,-apple-system,sans-serif;overflow:hidden}
#skinCanvas,#sw336Canvas,#leaders{position:fixed;inset:0;width:100vw;height:100vh}
#skinCanvas{z-index:0}#sw336Canvas{z-index:1;touch-action:none}#leaders{z-index:3;pointer-events:none}
#leaders .ld{fill:none;stroke:var(--gold);stroke-width:1.2;opacity:.9;filter:drop-shadow(0 0 3px rgba(245,200,91,.8))}
#leaders .ld.thin{stroke-width:.8}#leaders .dot{fill:var(--gold);filter:drop-shadow(0 0 4px #f5c85b)}
#leaders .stg{fill:#f8dc8c;font:600 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;paint-order:stroke;stroke:#050505;stroke-width:3px}
.crest{position:fixed;z-index:6;top:0;left:50%;transform:translateX(-50%);width:min(1120px,70vw);height:46px;display:flex;align-items:center;justify-content:center;
 background:linear-gradient(180deg,#2b2212,#120e07 60%,#0a0805);border:1.5px solid var(--gold2);border-top:none;
 clip-path:polygon(0 0,100% 0,97% 100%,3% 100%);box-shadow:0 6px 30px rgba(245,200,91,.18)}
.crest:before{content:"";position:absolute;inset:3px 4% 4px;border:1px solid rgba(245,200,91,.35);clip-path:polygon(0 0,100% 0,98.5% 100%,1.5% 100%)}
.crest h1{margin:0;font:600 clamp(10px,1.05vw,15px)/1.2 "Cinzel",Georgia,serif;letter-spacing:.06em;color:var(--gold);text-shadow:0 0 12px rgba(245,200,91,.45);text-align:center;padding:0 5%}
.cluster{position:fixed;z-index:6;top:8px;display:flex;gap:8px;align-items:center;font:11px/1.3 ui-monospace,Menlo,monospace;color:#bfe9ff}
.cluster.left{left:12px}.cluster.right{right:12px;flex-wrap:wrap;justify-content:flex-end;max-width:22vw}
.inst{border:1px solid rgba(71,215,255,.35);background:rgba(6,16,28,.55);backdrop-filter:blur(10px);padding:5px 8px;border-radius:4px;min-width:84px}
.inst b{color:var(--gold);font-weight:600}
.brass-latch{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;background:linear-gradient(180deg,rgba(36,29,13,.95),rgba(15,12,6,.98));color:#F3DC7A;border:1px solid rgba(228,198,91,.48);
 clip-path:polygon(6px 0%,calc(100% - 6px) 0%,100% 6px,100% calc(100% - 6px),calc(100% - 6px) 100%,6px 100%,0% calc(100% - 6px),0% 6px);font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;text-decoration:none}
.brass-latch:hover,.brass-latch.active{background:linear-gradient(180deg,#E4C65B,#B78E1A);color:#060503}
#solverStatus{position:fixed;z-index:6;top:50px;left:50%;transform:translateX(-50%);font:10.5px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.05em;padding:3px 10px;border-radius:3px;background:rgba(5,5,5,.6);white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}
.status.ok{color:#2ce69b}.status.busy{color:var(--gold)}.status.bad{color:#ff8a6a}
#cardRail{display:contents}
.glass{position:fixed;z-index:5;width:clamp(300px,21vw,390px);padding:10px 12px 10px;background:linear-gradient(160deg,rgba(10,34,62,.48),rgba(4,12,24,.42));border:1px solid rgba(80,200,255,.5);
 border-radius:6px;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 0 22px rgba(40,160,255,.18),inset 0 0 24px rgba(60,180,255,.08);transition:box-shadow .3s,border-color .3s}
.glass.focus{border-color:var(--gold);box-shadow:0 0 28px rgba(245,200,91,.45),inset 0 0 24px rgba(245,200,91,.08)}
.glass h2{margin:0 0 6px;font:700 11px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.06em;color:#dff6ff;border-bottom:1px solid rgba(80,200,255,.3);padding-bottom:5px}
.glass h3{margin:6px 0 3px;font:600 9.5px/1 ui-monospace,Menlo,monospace;color:#8fdcff;letter-spacing:.08em}
.glass canvas{width:100%;display:block}
#cardGz{left:1.6vw;top:12vh}#cardFea{left:1.6vw;bottom:118px}#cardCfd{right:1.6vw;top:44vh}
#gzChart{height:150px}#propChart{height:120px}#feaSphere{height:150px}#cfdField{height:118px;border:1px solid rgba(80,200,255,.25);border-radius:3px}
.tbl{display:grid;grid-template-columns:1fr;gap:1px;font:10px/1.35 ui-monospace,Menlo,monospace}
.tbl div{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(80,200,255,.12);padding:1px 0}.tbl span{color:#9fbad3}.tbl b{color:#f8dc8c;font-weight:600;text-align:right}
.cap{font:9px/1.3 ui-monospace,Menlo,monospace;color:#7f9bb5;margin-top:4px}
#pillarStrip{position:fixed;z-index:5;left:50%;transform:translateX(-50%);bottom:84px;display:flex;gap:6px;max-width:min(1060px,60vw);overflow:hidden;flex-wrap:wrap;justify-content:center}
.chip{font:9.5px/1.25 ui-monospace,Menlo,monospace;padding:3px 7px;border:1px solid rgba(245,200,91,.35);background:rgba(10,8,4,.55);border-radius:3px;color:#cfd8e3}.chip b{color:var(--gold);margin-right:5px}
.dock{position:fixed;z-index:6;bottom:0;left:50%;transform:translateX(-50%);width:min(1080px,96vw);padding:9px 64px 18px;display:flex;flex-direction:column;align-items:center;gap:6px;
 background:linear-gradient(180deg,#1c160a,#0a0805);border:1.5px solid var(--gold2);border-bottom:none;clip-path:polygon(3% 0,97% 0,100% 100%,0 100%);box-shadow:0 -6px 30px rgba(245,200,91,.16)}
.dock .knob{position:absolute;top:50%;width:38px;height:38px;margin-top:-17px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff1b8,#d9a93f 45%,#6b4d12);box-shadow:0 0 12px rgba(245,200,91,.5)}
.dock .knob.l{left:16px}.dock .knob.r{right:16px}
.dockRow{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.dockBtn{font:700 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;color:#f3dc7a;background:linear-gradient(180deg,#15120a,#060504);border:1px solid rgba(245,200,91,.6);padding:9px 13px;border-radius:3px;cursor:pointer;text-transform:uppercase}
.dockBtn:hover,.dockBtn.active{background:linear-gradient(180deg,#E4C65B,#B78E1A);color:#060503;box-shadow:0 0 14px rgba(245,200,91,.55)}
.dockBtn.awaken{border-color:#f5c85b;box-shadow:0 0 10px rgba(245,200,91,.35);display:inline-flex;align-items:center;gap:6px}
.spark{width:14px;height:14px;fill:currentColor;filter:drop-shadow(0 0 4px rgba(245,200,91,.9))}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.dockMeta{display:flex;gap:10px;align-items:center;font:10px/1.2 ui-monospace,Menlo,monospace;color:#9fb3c8;flex-wrap:wrap;justify-content:center}
.dockMeta .credit{color:var(--gold);letter-spacing:.08em}
#shareOut{width:200px;font:9px ui-monospace,monospace;background:#090909;color:#9fdcff;border:1px solid rgba(80,200,255,.3);padding:3px}
#drawer{position:fixed;z-index:9;top:0;bottom:0;left:0;width:330px;transform:translateX(-104%);transition:transform .35s;background:rgba(6,8,12,.92);backdrop-filter:blur(16px);border-right:1px solid var(--goldLine);padding:14px;overflow-y:auto}
body.drawerOpen #drawer{transform:none}
#drawer h2{font:700 11px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.12em;color:var(--gold);margin:4px 0 10px}
#drawer label{display:block;font-size:11px;color:#c9d4df;margin-bottom:7px}
#drawer input,#drawer select{width:100%;margin-top:3px;padding:6px;background:#0b0b0f;color:#fff;border:1px solid rgba(228,198,91,.38);font:12px ui-monospace,Menlo,monospace}
#drawer .row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
#drawer .pill{font:10.5px/1.45 ui-monospace,Menlo,monospace;color:#b9c7d6;border-left:2px solid var(--gold);padding:3px 8px;margin:6px 0;background:rgba(245,200,91,.04)}
#drawer .pill b{color:var(--gold)}
body.presentMode #drawerBtn,body.presentMode #drawer{display:none}
@media (max-width:760px){
 .crest{width:96vw;height:40px;clip-path:polygon(0 0,100% 0,98% 100%,2% 100%)}.crest h1{font-size:9.5px}
 .cluster.left{display:none}.cluster.right{top:44px;right:6px;left:6px;max-width:none;justify-content:center;gap:5px}.cluster.right .inst{display:none}
 #solverStatus{top:124px;font-size:9px}
 #supportBotStatusBadge{font-size:8.5px!important;padding:4px 8px}
 #cardRail{display:flex;position:fixed;z-index:5;left:0;right:0;bottom:150px;gap:10px;overflow-x:auto;padding:0 10px;scroll-snap-type:x mandatory}
 #cardRail .glass{position:relative;left:auto;right:auto;top:auto;bottom:auto;flex:0 0 86vw;width:86vw;scroll-snap-align:center;max-height:44vh;overflow-y:auto}
 #pillarStrip{display:none}
 .dock{padding:8px 8px 10px;width:100vw;clip-path:none}.dock .knob{display:none}
 .dockRow{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;width:100%}.dockBtn{font-size:9.5px;padding:8px 4px}
 #shareOut{width:120px}#drawer{width:88vw}
}`;

function page({ variant }) {
  const isApp = variant === 'app';
  const title = isApp
    ? 'SW-336 — #336 SUITE-OCEANIC-TRILLION-100 Naval, Submersible & Ship Architecture Workstation | PROVADIA'
    : '#336 SUITE-OCEANIC-TRILLION-100 — Civilian Naval Architecture, Scientific Submersible, Yacht, Boat & Ship Engineering 100-in-1 OS | PROVADIA';
  const typed = `<label>Waterline length LWL (m)<input id="v1" name="lengthM" data-key="lengthM" type="number" step="any" value="60"></label>
      <label>Waterline beam B (m)<input id="v2" name="beamM" data-key="beamM" type="number" step="any" value="11"></label>`;
  const pillars = PILLARS.map(([a, b]) => `<div class="pill"><b>${esc(a)}</b><br>${esc(b)}</div>`).join('\n      ');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="Free ($0.00) live naval architecture workstation: parametric hull .glb, Simpson hydrostatics, GZ stability & IMO criteria, deep-sea pressure hull, ITTC-1957/Holtrop resistance, Wageningen B-series propeller, seakeeping, hull girder and IMO CII — computed live by the SW-336 solver. A PROVADIA Production.">
<link rel="icon" href="data:,">
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<style>${CSS}</style>
</head>
<body data-variant="${variant}">
<canvas id="skinCanvas" aria-hidden="true"></canvas>
<canvas id="sw336Canvas" aria-label="Live 3D seven-stage research submersible and solver-generated yacht hull"></canvas>
<svg id="leaders" aria-hidden="true"></svg>

<div class="cluster left">
  <a class="brass-latch" id="returnMetropolisBtn" href="/v77-hypercity/">← METROPOLIS</a>
  <div class="inst" id="crestReadout">Δ —<br>GM —<br>— kn</div>
  <div class="inst"><b>HULL</b><br><span id="glbMini">SW-336 · #496</span></div>
</div>
<header class="crest"><h1>PROVADIA #336 • SUITE-OCEANIC-TRILLION-100 • NAVAL, SUBMERSIBLE &amp; SHIP ARCHITECTURE OS • 100% FREE ($0.00)</h1></header>
<div class="cluster right">
  <div class="inst" id="depthReadout">— m<br>— MPa<br>—</div>
  <div class="inst"><b id="fpsReadout">— FPS</b><br>THREE r187</div>
  <button class="brass-latch" id="drawerBtn" type="button">PARAMETERS</button>
  ${SUPPORT_DESK_SNIPPET}
</div>
<div id="solverStatus" class="status busy">CONNECTING TO :4575 …</div>

<aside id="drawer">
  <h2>${isApp ? 'TYPED SW-336 DOMAIN PARAMETERS' : 'SUITE-OCEANIC-TRILLION-100 PARAMETERS'}</h2>
      ${typed}
  <div class="row">
    <button class="brass-latch" type="button" data-preset="superyacht">60 M SUPERYACHT</button>
    <button class="brass-latch" type="button" data-preset="cargo">120 M CARGO</button>
    <button class="brass-latch" type="button" data-preset="research">85 M RESEARCH</button>
  </div>
  ${OPT_FIELDS.map(optField).join('\n  ')}
  <button class="brass-latch active" id="runBtn" type="button" style="width:100%;justify-content:center;padding:10px;margin-top:6px">▶ RUN LIVE SW-336 SOLVER ($0.00 FREE)</button>
  <label style="margin-top:10px"><input type="checkbox" id="autoDl" style="width:auto"> auto-download .glb when [NURBS HULL .GLB] is pressed</label>
  ${isApp ? '' : `<h2 style="margin-top:14px">10 PILLARS — IMPLEMENTED CAPABILITIES</h2>
      ${pillars}`}
  <div class="pill">Scope: peaceful civilian, commercial, educational, yacht/boat, clean-shipping, offshore-energy and scientific deep-ocean research engineering only (0 weapons). Engineering estimates — not a class-society approval.</div>
</aside>

<div id="cardRail">
  <section class="glass" id="cardGz">
    <h2 id="gzTitle">GM — • DISPLACEMENT — • HULL Cb —</h2>
    <h3>LIVE GZ RIGHTING-ARM STABILITY CURVE (0°–90°)</h3>
    <canvas id="gzChart"></canvas>
    <h3>HYDROSTATIC NUMBERS (SIMPSON'S RULE)</h3>
    <div class="tbl" id="gzTable"></div>
  </section>
  <section class="glass" id="cardFea">
    <h2 id="feaTitle">— M PRESSURE SPHERE • SAFETY —</h2>
    <h3>COLOR-MAPPED VON MISES FIELD UNDER HYDROSTATIC PRESSURE</h3>
    <canvas id="feaSphere"></canvas>
    <div class="tbl" id="feaTable"></div>
    <div class="cap">Analytic Lamé membrane + Kirsch small-opening field around the viewport (not a meshed FEA).</div>
  </section>
  <section class="glass" id="cardCfd">
    <h2 id="cfdTitle">ITTC-1957 DRAG &amp; PROPELLER EFFICIENCY —</h2>
    <h3>VELOCITY FIELD (POTENTIAL FLOW, RANKINE OVOID AT HULL B/L)</h3>
    <canvas id="cfdField"></canvas>
    <h3>WAGENINGEN B-SERIES OPEN-WATER CURVES</h3>
    <canvas id="propChart"></canvas>
    <div class="tbl" id="propTable"></div>
  </section>
</div>
<div id="pillarStrip"></div>

<nav class="dock" aria-label="SW-336 control dock">
  <span class="knob l"></span><span class="knob r"></span>
  <div class="dockRow">
    <button class="dockBtn" data-mode="hull" type="button">NURBS HULL .GLB</button>
    <button class="dockBtn" data-mode="buoyancy" type="button">BUOYANCY</button>
    <button class="dockBtn" data-mode="gz" type="button">GZ STABILITY</button>
    <button class="dockBtn" data-mode="fea" type="button">11,000M HULL FEA</button>
    <button class="dockBtn" data-mode="cfd" type="button">CFD &amp; PROPELLER</button>
    <button class="dockBtn awaken" data-mode="awaken" type="button" aria-label="✨ AWAKEN 7-STAGE CUTAWAY"><svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.2 7.8L22 11l-7.8 2.2L12 21l-2.2-7.8L2 11l7.8-2.2z"/><path d="M19.5 15.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg><span class="sr">✨ </span>AWAKEN 7-STAGE CUTAWAY</button>
  </div>
  <div class="dockMeta">
    <button class="brass-latch" id="glbBtn" type="button">↓ EXPORT HULL .GLB</button>
    <span id="glbInfo">.GLB —</span>
    <button class="brass-latch" id="shareBtn" type="button">PRESENT IN 3D</button>
    <input id="shareOut" readonly aria-label="present link" placeholder="?present= link">
    <span class="credit">A PROVADIA Production.</span>
  </div>
</nav>
<script type="module" src="/softwares/app/sw336/sw336_workstation.mjs"></script>
</body>
</html>
`;
}

const outputs = [
  [path.join(REPO, 'softwares/app/SW-336.html'), page({ variant: 'app' })],
  [path.join(REPO, 'softwares/suite_336_oceanic_naval_trillion.html'), page({ variant: 'suite' })]
];
for (const [fp, html] of outputs) fs.writeFileSync(fp, html, 'utf8');
const synced = [];
if (process.argv.includes('--sync-webroot')) {
  for (const rel of ['softwares/app/SW-336.html', 'softwares/suite_336_oceanic_naval_trillion.html', 'softwares/app/sw336/sw336_workstation.mjs']) {
    fs.mkdirSync(path.dirname(path.join(WEB, rel)), { recursive: true });
    fs.copyFileSync(path.join(REPO, rel), path.join(WEB, rel));
    synced.push(rel);
  }
}
console.log(JSON.stringify({ written: outputs.map(([fp, h]) => ({ file: path.relative(REPO, fp), bytes: Buffer.byteLength(h) })), synced }, null, 2));
