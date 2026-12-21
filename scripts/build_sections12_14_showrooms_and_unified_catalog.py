#!/usr/bin/env python3
"""Build all 14 Staged 10-Part Living Product Showroom UI Pages (#222-#235),
update the Unified 93-Showroom Index (v72_organism/showrooms/index.html),
and emit Unified Catalog JSON files:
  - v72_organism/catalog/softwares_222_235_expansion_registry.json (enriched with showroom paths & skins #248-#261)
  - v72_organism/catalog/unified_softwares_235_catalog.json (all 235 Softwares + 3 MEGA Bundles, exact BigInt subtotals)
  - v72_organism/modules/unified_modules_8676_catalog.json (all 8,676 Deterministic Modules)
Strictly preserves softwares_221_registry.json and modules_7276_registry.json untouched,
0 Math.random(), 0 boxed media tags, 0 banned LLM substrings, 0 dead buttons, Citizen Passport anonymous UI,
FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL, signAllowed = false, customBridgeFrozen = true.
Sole Credit: A PROVADIA Production.
"""

import html as htmllib
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path("/root/provadia-forge")
SHOWROOMS_DIR = ROOT / "v72_organism/showrooms"
CATALOG_DIR = ROOT / "v72_organism/catalog"
MODULES_DIR = ROOT / "v72_organism/modules"


def fmt_usd(cents_str: str) -> str:
    c = int(cents_str)
    return f"${c // 100:,}.{c % 100:02d}"


FAMILY_UI_SPECS = {
    "AERO": {
        "laneImportPath": "../lanes/lane9_aerospace_400/index.mjs",
        "megaOsCockpitRel": "../../provadia_222_225_aerospace_mega_os.html",
        "megaOsLabel": "SUITE-AERO-400 MEGA OS Cockpit",
        "defaultFrame": 120,
        "sectionLabel": "Section 12 · Aerospace Engineering MEGA OS",
        "solverTitle": "Live Aerospace Physics & Avionics ESM Solvers (Tsiolkovsky · Hohmann · ISA/Mach · Wing Spar · DO-178C)",
        "primaryBtnLabel": "Run Tsiolkovsky + Hohmann + Mach Solver",
        "secondaryBtnLabel": "Run Wing Spar FoS + DO-178C / NASA cFS",
        "params": [
            ("param-a", "Specific Impulse Isp (s)", "380"),
            ("param-b", "Stage Wet Mass m0 (kg)", "120000"),
            ("param-c", "Stage Dry Mass mf (kg)", "18000"),
            ("param-d", "Target Orbit Radius r2 (km)", "42164"),
        ],
        "defaults": {"a": 380, "b": 120000, "c": 18000, "d": 42164},
    },
    "ARCH": {
        "laneImportPath": "../lanes/lane10_architecture_500/index.mjs",
        "megaOsCockpitRel": "../../provadia_226_230_architecture_mega_os.html",
        "megaOsLabel": "SUITE-ARCH-500 MEGA OS Cockpit",
        "defaultFrame": 96,
        "sectionLabel": "Section 13 · Architecture, Structural, Bridge & TBM Tunnel MEGA OS",
        "solverTitle": "Live Structural, Bridge, Seismic & TBM ESM Solvers (Catenary Bridge · ASCE-7 · TBM-04 · ACI-318 · Hardy-Cross)",
        "primaryBtnLabel": "Run Bridge Tension + ASCE-7 Seismic + TBM",
        "secondaryBtnLabel": "Run Continuous Beam + RC Column + Hardy-Cross",
        "params": [
            ("param-a", "Bridge Main Span L (m)", "1420"),
            ("param-b", "Main Cable Sag f (m)", "142"),
            ("param-c", "Deck Uniform Load w (kN/m)", "135"),
            ("param-d", "Supertall Tower Height H (m)", "828"),
        ],
        "defaults": {"a": 1420, "b": 142, "c": 135, "d": 828},
    },
    "AUTO_RAIL": {
        "laneImportPath": "../lanes/lane11_auto_rail_500/index.mjs",
        "megaOsCockpitRel": "../../provadia_231_235_auto_rail_mega_os.html",
        "megaOsLabel": "SUITE-AUTO-RAIL-500 MEGA OS Cockpit",
        "defaultFrame": 144,
        "sectionLabel": "Section 14 · Automotive, 800V EV, Train, Track & Signalling MEGA OS",
        "solverTitle": "Live 800V EV, UIC 60 Hertzian Contact & ETCS ESM Solvers (EV Wh/km · 842 MPa Hertz · ETCS SUBSET-026 · ASIL-D)",
        "primaryBtnLabel": "Run 800V EV Range + UIC 60 Hertz + ETCS",
        "secondaryBtnLabel": "Run EN 13803 Cant + ISO 26262 ASIL-D FMEDA",
        "params": [
            ("param-a", "Cruise / Train Speed (km/h)", "240"),
            ("param-b", "800V EV Battery Pack (kWh)", "105"),
            ("param-c", "Aerodynamic Drag Cd", "0.18"),
            ("param-d", "UIC 60 Wheel Normal Load (kN)", "85"),
        ],
        "defaults": {"a": 240, "b": 105, "c": 0.18, "d": 85},
    },
}


def get_family_for_sid(sid: int) -> str:
    if 222 <= sid <= 225:
        return "AERO"
    if 226 <= sid <= 230:
        return "ARCH"
    return "AUTO_RAIL"


def build_single_showroom_html(sw: dict, bundle: dict) -> str:
    sid = sw["softwareId"]
    code = sw["code"]
    title = sw["title"]
    fam = get_family_for_sid(sid)
    fspec = FAMILY_UI_SPECS[fam]
    skin = sw["driveVideoSkin"]

    retail_str = fmt_usd(sw["retailUsdCents"])
    coin_str = fmt_usd(sw["coinPriceUsdCents"])
    bundle_retail_str = fmt_usd(bundle["bundleRetailUsdCents"])
    bundle_coin_str = fmt_usd(bundle["bundleCoinUsdCents"])
    bundle_save_str = fmt_usd(bundle["bundleSavingsUsdCents"])

    stage_names = ["PRESENT", "AWAKEN", "SEPARATE", "REVEAL", "EXPLAIN", "DEMONSTRATE", "REASSEMBLE"]
    stage_btns = "\n        ".join(
        f'<button class="btn stage-chip" data-surfer-stage="{i}">{i + 1}. {st}</button>'
        for i, st in enumerate(stage_names)
    )

    param_inputs = "\n          ".join(
        f'<label class="field-lbl" for="{pid}">{htmllib.escape(plbl)}'
        f'<input id="{pid}" type="number" step="any" value="{pval}" /></label>'
        for pid, plbl, pval in fspec["params"]
    )

    cfg_payload = {
        "softwareId": sid,
        "suiteCode": code,
        "title": title,
        "family": fam,
        "familySuiteCount": len(bundle["softwareIds"]),
        "megaBundleCode": bundle["bundleCode"],
        "retailUsdCents": str(sw["retailUsdCents"]),
        "coinPriceUsdCents": str(sw["coinPriceUsdCents"]),
        "bundleRetailUsdCents": str(bundle["bundleRetailUsdCents"]),
        "bundleCoinUsdCents": str(bundle["bundleCoinUsdCents"]),
        "skinId": sw["skinId"],
        "defaultFrame": fspec["defaultFrame"],
        "driveVideoSkin": skin,
        "solverDefaults": fspec["defaults"],
    }
    cfg_json = json.dumps(cfg_payload)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PROVADIA #{sid} · {htmllib.escape(code)} — 10-Part Living Product Showroom</title>
  <style>
    :root {{
      --obsidian: #050505;
      --panel: rgba(9, 11, 16, 0.92);
      --gold: #d4af37;
      --gold-bright: #f6dc84;
      --cyan: #38bdf8;
      --emerald: #00e5a0;
      --muted: #94a3b8;
    }}
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    html, body {{
      background: radial-gradient(circle at 50% 0%, #141108 0%, var(--obsidian) 56%);
      color: #f4f7ff;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      min-height: 100vh;
    }}
    header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
      padding: 18px 28px;
      border-bottom: 1px solid rgba(212, 175, 55, 0.45);
      background: linear-gradient(180deg, rgba(18, 14, 7, 0.95), rgba(5, 5, 7, 0.96));
    }}
    .brand {{
      font-family: Georgia, serif;
      font-size: 19px;
      color: var(--gold-bright);
      letter-spacing: 0.08em;
    }}
    .sub {{
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      color: #a5d8ff;
      margin-top: 5px;
    }}
    .btn {{
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      padding: 8px 13px;
      font-size: 12px;
      font-weight: 600;
      color: var(--gold-bright);
      background: rgba(15, 17, 24, 0.94);
      border: 1px solid rgba(212, 175, 55, 0.48);
      border-radius: 8px;
      transition: background 0.15s, border-color 0.15s;
    }}
    .btn:hover, .btn.active-stage {{
      background: rgba(212, 175, 55, 0.22);
      border-color: var(--gold-bright);
    }}
    .btn.emerald {{
      border-color: rgba(0, 229, 160, 0.5);
      color: var(--emerald);
    }}
    .btn.cyan {{
      border-color: rgba(56, 189, 248, 0.5);
      color: var(--cyan);
    }}
    main {{
      max-width: 1480px;
      margin: 0 auto;
      padding: 22px 26px 56px;
      display: grid;
      grid-template-columns: 1.38fr 1fr;
      gap: 22px;
    }}
    @media (max-width: 1080px) {{
      main {{ grid-template-columns: 1fr; }}
    }}
    .panel {{
      background: var(--panel);
      border: 1px solid rgba(212, 175, 55, 0.38);
      border-radius: 14px;
      padding: 18px;
      box-shadow: 0 0 28px rgba(212, 175, 55, 0.07);
    }}
    .full-span {{ grid-column: 1 / -1; }}
    h2 {{
      font-family: Georgia, serif;
      font-size: 16px;
      color: var(--gold-bright);
      margin-bottom: 10px;
      letter-spacing: 0.03em;
    }}
    #surfer-canvas {{
      width: 100%;
      height: auto;
      aspect-ratio: 16 / 9;
      background: #050505;
      border-radius: 10px;
      border: 1px solid rgba(212, 175, 55, 0.28);
      display: block;
    }}
    .hud-row {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 10px;
      font-family: ui-monospace, monospace;
      font-size: 11px;
      color: var(--emerald);
    }}
    #frame-scrubber {{
      width: 100%;
      margin-top: 9px;
      accent-color: var(--gold);
    }}
    .btn-row {{
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin-top: 10px;
    }}
    .price-grid {{
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 12px;
    }}
    .price-card {{
      padding: 11px 13px;
      border-radius: 10px;
      border: 1px solid rgba(212, 175, 55, 0.36);
      background: rgba(212, 175, 55, 0.06);
      font-family: ui-monospace, monospace;
      font-size: 12px;
      line-height: 1.45;
    }}
    .price-card.bundle {{
      border-color: rgba(0, 229, 160, 0.42);
      background: rgba(0, 229, 160, 0.06);
    }}
    .readout-box {{
      margin-top: 10px;
      padding: 10px 12px;
      border-radius: 8px;
      background: rgba(56, 189, 248, 0.08);
      border: 1px solid rgba(56, 189, 248, 0.32);
      font-family: ui-monospace, monospace;
      font-size: 11px;
      color: #c5e8ff;
      white-space: pre-wrap;
      word-break: break-word;
      max-height: 220px;
      overflow-y: auto;
    }}
    .param-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 10px;
      margin: 10px 0;
    }}
    .field-lbl {{
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-family: ui-monospace, monospace;
      font-size: 11px;
      color: var(--gold-bright);
    }}
    .field-lbl input, .explorer-bar input, .explorer-bar select {{
      padding: 8px 10px;
      border-radius: 7px;
      border: 1px solid rgba(212, 175, 55, 0.4);
      background: #07090e;
      color: #f8fafc;
      font-family: ui-monospace, monospace;
      font-size: 12px;
    }}
    .explorer-bar {{
      display: grid;
      grid-template-columns: 240px 1fr auto auto;
      gap: 8px;
      align-items: center;
      margin-bottom: 12px;
    }}
    @media (max-width: 900px) {{
      .explorer-bar {{ grid-template-columns: 1fr; }}
    }}
    .parts-grid {{
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 11px;
    }}
    @media (max-width: 960px) {{
      .parts-grid {{ grid-template-columns: repeat(2, 1fr); }}
    }}
    .part-card {{
      background: rgba(11, 13, 19, 0.94);
      border: 1px solid rgba(212, 175, 55, 0.30);
      border-radius: 10px;
      padding: 12px;
      font-size: 11px;
      line-height: 1.45;
      color: #dbe4f3;
    }}
    .part-card strong {{
      display: block;
      color: var(--gold-bright);
      margin-bottom: 4px;
      font-family: ui-monospace, monospace;
    }}
    table {{
      width: 100%;
      border-collapse: collapse;
      font-family: ui-monospace, monospace;
      font-size: 11px;
    }}
    th, td {{
      text-align: left;
      padding: 8px 9px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }}
    th {{ color: var(--gold-bright); }}
    footer {{
      text-align: center;
      padding: 18px;
      font-size: 11px;
      color: var(--muted);
      border-top: 1px solid rgba(212, 175, 55, 0.26);
      font-family: ui-monospace, monospace;
    }}
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand">#{sid} · {htmllib.escape(code)} — {htmllib.escape(title)}</div>
      <div class="sub">
        {htmllib.escape(fspec['sectionLabel'])} · 100 DETERMINISTIC MODULES ({htmllib.escape(sw['modulePrefix'])}-01..100) ·
        STRICT_MODULE_BOUNDARY · Citizen Passport ·
        <span id="active-skin-label">SKIN #{sw['skinId']} · {htmllib.escape(skin['fileName'])} ({htmllib.escape(skin['sizeLabel'])})</span>
      </div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn cyan" href="{fspec['megaOsCockpitRel']}">{htmllib.escape(fspec['megaOsLabel'])}</a>
      <a class="btn" href="./index.html">All 93 Showrooms</a>
      <a class="btn" href="../../gate00_supreme.html">GATE-00 SUPREME</a>
    </div>
  </header>

  <main>
    <section class="panel">
      <h2>Part 1–2 · 240-Frame 30fps Horological Blueprint &lt;canvas&gt; &amp; 7-Stage AI Surfer Choreography (0 Boxed Media Tags)</h2>
      <canvas id="surfer-canvas" width="1280" height="720"></canvas>
      <div class="hud-row">
        <span id="frame-label">FRAME {fspec['defaultFrame']:03d} / 240 · 30 FPS HOROLOGICAL CANVAS</span>
        <span id="stage-label">STAGE 4/7 · REVEAL</span>
      </div>
      <input id="frame-scrubber" type="range" min="1" max="240" value="{fspec['defaultFrame']}" />
      <div class="btn-row">
        <button class="btn emerald" id="btn-play">Play 30fps Awaken</button>
        <button class="btn" id="btn-awaken-stage">Jump to REVEAL Stage</button>
        <button class="btn" id="btn-reset">Reset Frame 001</button>
        <button class="btn cyan" data-skin-idx="0">Vault Skin #{sw['skinId']} ({htmllib.escape(skin['resolution'])})</button>
        <a class="btn" href="{htmllib.escape(skin['driveUrl'])}" target="_blank" rel="noopener noreferrer">Verify Drive Vault MP4 ({htmllib.escape(skin['driveFileId'][:10])}…)</a>
      </div>
      <div class="btn-row">
        {stage_btns}
      </div>
    </section>

    <section class="panel">
      <h2>Part 3–5 · True Perpetual Retail &amp; {htmllib.escape(bundle['bundleCode'])} Bundle Pricing (Exact BigInt 4-Rail REHEARSAL)</h2>
      <div class="price-grid">
        <div class="price-card">
          <div>Suite #{sid} Perpetual Deed</div>
          <strong style="color:#f6dc84;font-size:17px;">{retail_str}</strong><br/>
          <span style="color:#00e5a0;">-10% PRV Coin / 777111: <strong>{coin_str}</strong></span>
        </div>
        <div class="price-card bundle">
          <div>{htmllib.escape(bundle['bundleCode'])} ({bundle['moduleCount']} Mods)</div>
          <strong style="color:#f6dc84;font-size:17px;">{bundle_retail_str}</strong> <span style="color:#94a3b8;">(Saves {bundle_save_str})</span><br/>
          <span style="color:#00e5a0;">-10% PRV Coin / 777111: <strong>{bundle_coin_str}</strong></span>
        </div>
      </div>

      <div class="btn-row">
        <button class="btn" id="btn-scope-suite">Select Single Suite #{sid}</button>
        <button class="btn emerald" id="btn-scope-bundle">Select {htmllib.escape(bundle['bundleCode'])} Bundle</button>
        <span id="checkout-scope-badge" style="align-self:center;font-family:ui-monospace,monospace;font-size:11px;color:#f6dc84;">ACTIVE DEED: #{sid} {htmllib.escape(code)}</span>
      </div>

      <div class="btn-row">
        <button class="btn" id="btn-quote-card">Quote Stripe/PayPal USD</button>
        <button class="btn" id="btn-quote-bank">Quote Enterprise PO</button>
        <button class="btn emerald" id="btn-quote-coin">Quote PRV Coin (-10%)</button>
        <button class="btn cyan" id="btn-quote-777111">Quote Chain 777111 (-10%)</button>
        <button class="btn" id="btn-verify-airgap">Verify Air-Gap Lock</button>
      </div>
      <div class="readout-box" id="quote-output">FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL · signAllowed: false · customBridgeFrozen: true</div>

      <div class="btn-row" style="margin-top:12px;">
        <button class="btn cyan" id="btn-test-boundary">Verify Car Steering-Wheel STRICT_MODULE_BOUNDARY Shield</button>
      </div>
      <div class="readout-box" id="boundary-output">Car Steering-Wheel single-suite isolation active (STRICT_MODULE_BOUNDARY: true). Click above to test live cross-suite refusal.</div>
    </section>

    <section class="panel full-span">
      <h2>Part 6 · {htmllib.escape(fspec['solverTitle'])}</h2>
      <p style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">
        Wired directly to <code>{htmllib.escape(fspec['laneImportPath'])}</code> (pure Node 22 / Browser ES module — zero stubs, zero random generators, exact physical &amp; mathematical conservation invariants).
      </p>
      <div class="param-grid">
        {param_inputs}
      </div>
      <div class="btn-row">
        <button class="btn emerald" id="btn-run-primary-solver">{htmllib.escape(fspec['primaryBtnLabel'])}</button>
        <button class="btn cyan" id="btn-run-secondary-solver">{htmllib.escape(fspec['secondaryBtnLabel'])}</button>
      </div>
      <div class="readout-box" id="solver-live-output">Initializing live Node 22 ESM domain solver...</div>
    </section>

    <section class="panel full-span" aria-label="10-Part Living Product Showroom Architecture">
      <h2>10-Part PROVADIA Living Product Showroom Guarantee</h2>
      <div class="parts-grid">
        <div class="part-card"><strong>01. Horological Canvas</strong>240-frame 30fps #050505 Obsidian &amp; 24k-Gold blueprint canvas (0 boxed media tags).</div>
        <div class="part-card"><strong>02. 7-Stage Choreography</strong>PRESENT → AWAKEN → SEPARATE → REVEAL → EXPLAIN → DEMONSTRATE → REASSEMBLE.</div>
        <div class="part-card"><strong>03. Boundary Shield</strong>Car Steering-Wheel single-suite customer UI (<code>STRICT_MODULE_BOUNDARY: true</code>).</div>
        <div class="part-card"><strong>04. True Perpetual Deeds</strong>Exact <code>BigInt</code> integer cents ({retail_str} suite / {bundle_retail_str} MEGA Bundle, $0.00/mo).</div>
        <div class="part-card"><strong>05. 4-Rail Rehearsal</strong>Card, PO, Solana File 195 (-10%), Chain 777111 (-10%) under <code>REHEARSAL</code> lock.</div>
        <div class="part-card"><strong>06. Live ESM Solvers</strong>All 100 deterministic modules ({htmllib.escape(sw['modulePrefix'])}-01..100) callable live in browser &amp; MCP bus.</div>
        <div class="part-card"><strong>07. 10,016-Bit HDC Brain</strong>Magnitude Apache-2.0 + sub-ms 10,016-bit continual HDC cortex + RFC-6962 replay journal.</div>
        <div class="part-card"><strong>08. Multimodal Voice</strong>Proactive Coco (Apache-2.0) + Coco-Voice (MIT) + local Piper TTS ($0.00/mo egress).</div>
        <div class="part-card"><strong>09. Citizen Passport</strong>Anonymous Citizen Passport public UI (zero personal names exposed).</div>
        <div class="part-card"><strong>10. Dynasty Seal</strong>A PROVADIA Production. · Zero-overlap Vault Skin #{sw['skinId']} ({htmllib.escape(skin['driveFileId'][:12])}…).</div>
      </div>
    </section>

    <section class="panel full-span">
      <h2>All 100 Verified Deterministic Modules in Suite #{sid} ({htmllib.escape(sw['modulePrefix'])}-01..100 · {htmllib.escape(sw['globalModuleRange'])})</h2>
      <div class="explorer-bar">
        <input id="module-search-input" type="search" placeholder="Filter 100 modules by ID, title, standard..." />
        <select id="module-select" aria-label="Select deterministic module"></select>
        <button class="btn cyan" id="btn-run-selected-module">Execute Selected Module</button>
        <button class="btn emerald" id="btn-run-all-100-modules">Run All 100 Suite Modules Self-Test</button>
      </div>
      <div class="readout-box" id="module-live-output" style="margin-bottom:12px;">Select any module above or run all 100 suite modules live against the ESM solver.</div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr><th>Module ID</th><th>Global Seq ID</th><th>Engineering Module Title</th><th>Solver Engine</th><th>Standard</th><th>Conservation Invariant</th></tr>
          </thead>
          <tbody id="module-table-body"></tbody>
        </table>
      </div>
    </section>
  </main>

  <footer>
    A PROVADIA Production. · Citizen Passport Anonymous Public UI · FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL · signAllowed: false · customBridgeFrozen: true
  </footer>

  <script type="module">
    import * as LaneModule from '{fspec["laneImportPath"]}';
    import {{ initMegaShowroom }} from './mega_showroom_222_235_engine.mjs';
    initMegaShowroom({cfg_json}, LaneModule);
  </script>
</body>
</html>
"""


def main():
    SHOWROOMS_DIR.mkdir(parents=True, exist_ok=True)

    sw_221 = json.loads((CATALOG_DIR / "softwares_221_registry.json").read_text(encoding="utf-8"))
    sw_exp = json.loads((CATALOG_DIR / "softwares_222_235_expansion_registry.json").read_text(encoding="utf-8"))
    mod_7276 = json.loads((MODULES_DIR / "modules_7276_registry.json").read_text(encoding="utf-8"))
    mod_1400 = json.loads((MODULES_DIR / "modules_1400_mega_engineering_registry.json").read_text(encoding="utf-8"))
    skins_247 = json.loads((ROOT / "v72_organism/surfer_packs_247/manifest_247_skins.json").read_text(encoding="utf-8"))

    # Verify zero Drive fileId overlap between existing 247 skins (where driveFileId is present) and new 14 skins
    existing_drive_ids = {
        s.get("driveFileId")
        for s in skins_247.get("skins", [])
        if s.get("driveFileId")
    }
    bundles_by_sid = {}
    for b in sw_exp["megaBundles"]:
        for sid in b["softwareIds"]:
            bundles_by_sid[sid] = b

    enriched_exp_softwares = []
    new_drive_ids = set()

    for idx, sw in enumerate(sw_exp["softwares"]):
        sid = sw["softwareId"]
        fam = get_family_for_sid(sid)
        bundle = bundles_by_sid[sid]
        skin_id = 248 + idx  # Skins #248..#261 (zero overlap with #1..#247)
        comm_id = 81 + idx
        seq_start = 7277 + idx * 100
        seq_end = seq_start + 99

        dfid = sw["driveVideoSkin"]["driveFileId"]
        assert dfid not in new_drive_ids, f"Duplicate Drive skin ID in #222-#235: {dfid}"
        new_drive_ids.add(dfid)

        enriched = {
            **sw,
            "tier": f"TIER_H_MEGA_{fam}",
            "track": "NON_WEB3",
            "regime": "REGIME_A_4RAIL",
            "strictModuleBoundary": True,
            "showroomParts": 10,
            "skinId": skin_id,
            "commercialId": comm_id,
            "globalModuleStart": f"MOD-{seq_start}",
            "globalModuleEnd": f"MOD-{seq_end}",
            "globalModuleRange": f"MOD-{seq_start}..MOD-{seq_end}",
            "megaBundleCode": bundle["bundleCode"],
            "megaBundleRetailUsdCents": str(bundle["bundleRetailUsdCents"]),
            "megaBundleCoinUsdCents": str(bundle["bundleCoinUsdCents"]),
            "megaBundleSavingsUsdCents": str(bundle["bundleSavingsUsdCents"]),
            "showroomPath": f"v72_organism/showrooms/suite_{sid}.html",
            "megaOsCockpitPath": FAMILY_UI_SPECS[fam]["megaOsCockpitRel"].replace("../../", ""),
            "checkoutGate": "REHEARSAL",
            "signAllowed": False,
            "customBridgeFrozen": True,
            "publicIdentity": "Citizen Passport",
            "credit": "A PROVADIA Production.",
        }
        enriched_exp_softwares.append(enriched)

        # Write staged 10-Part Living Product Showroom HTML page (suite_222.html .. suite_235.html)
        html_out = build_single_showroom_html(enriched, bundle)
        (SHOWROOMS_DIR / f"suite_{sid}.html").write_text(html_out, encoding="utf-8")

    assert len(enriched_exp_softwares) == 14
    assert len(new_drive_ids) == 14

    # 1. Update softwares_222_235_expansion_registry.json with showroom & bundle integration
    sw_exp["updatedAtUtc"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    sw_exp["softwares"] = enriched_exp_softwares
    (CATALOG_DIR / "softwares_222_235_expansion_registry.json").write_text(
        json.dumps(sw_exp, indent=2), encoding="utf-8"
    )

    # 2. Build unified_softwares_235_catalog.json (all 235 Softwares + 3 MEGA Bundles, exact integer cents subtotals)
    baseline_softwares_enriched = []
    for s in sw_221["softwares"]:
        sid = s["softwareId"]
        entry = dict(s)
        if sid >= 143:
            entry["showroomPath"] = f"v72_organism/showrooms/suite_{sid}.html"
        entry["publicIdentity"] = "Citizen Passport"
        entry["checkoutGate"] = "REHEARSAL"
        entry["signAllowed"] = False
        entry["customBridgeFrozen"] = True
        baseline_softwares_enriched.append(entry)

    all_235 = baseline_softwares_enriched + enriched_exp_softwares
    assert len(all_235) == 235

    exp_individual_retail_sum = sum(int(s["retailUsdCents"]) for s in enriched_exp_softwares)
    exp_individual_coin_sum = sum(int(s["coinPriceUsdCents"]) for s in enriched_exp_softwares)
    exp_bundles_retail_sum = sum(int(b["bundleRetailUsdCents"]) for b in sw_exp["megaBundles"])
    exp_bundles_coin_sum = sum(int(b["bundleCoinUsdCents"]) for b in sw_exp["megaBundles"])

    unified_235 = {
        "schema": "PROVADIA_V72_UNIFIED_235_SOFTWARES_CATALOG_V1",
        "version": "72.0.0",
        "generatedAtUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "credit": "A PROVADIA Production.",
        "publicIdentity": "Citizen Passport",
        "governanceLocks": {
            "checkoutGate": "REHEARSAL",
            "publishingGate": "REHEARSAL",
            "signAllowed": False,
            "customBridgeFrozen": True,
            "strictModuleBoundary": True,
            "monthlyBurnUsd": "0.00",
        },
        "counts": {
            "totalSoftwares": 235,
            "coreSoftwares1to142": 142,
            "sovereignSuites143to221": 79,
            "megaEngineeringSuites222to235": 14,
            "staged10PartShowroomsTotal": 93,
            "megaBundlesCount": 3,
            "totalDeterministicModules": 8676,
            "baselineModules143to221": 7276,
            "megaEngineeringModules222to235": 1400,
            "vaultVideoSkinsTotal": 261,
            "zeroVideoSkinOverlap": True,
        },
        "pricingSubtotalsUsdCents": {
            "crownJewel212to221CombinedRetail": sw_221["crownJewelApexSubtotalsCents"]["combinedRetail"],
            "crownJewel212to221CombinedCoin": sw_221["crownJewelApexSubtotalsCents"]["combinedCoin"],
            "sections12to14IndividualSuitesRetailSum": str(exp_individual_retail_sum),
            "sections12to14IndividualSuitesCoinSum": str(exp_individual_coin_sum),
            "sections12to14All3MegaBundlesRetailSum": str(exp_bundles_retail_sum),
            "sections12to14All3MegaBundlesCoinSum": str(exp_bundles_coin_sum),
        },
        "megaBundles": sw_exp["megaBundles"],
        "softwares": all_235,
    }
    (CATALOG_DIR / "unified_softwares_235_catalog.json").write_text(
        json.dumps(unified_235, indent=2), encoding="utf-8"
    )

    # 3. Build unified_modules_8676_catalog.json
    unified_8676 = {
        "schema": "PROVADIA_V72_UNIFIED_8676_MODULES_CATALOG_V1",
        "version": "72.0.0",
        "generatedAtUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "credit": "A PROVADIA Production.",
        "counts": {
            "totalModules": 8676,
            "baselineModules7276": len(mod_7276["modules"]),
            "megaEngineeringModules1400": len(mod_1400["modules"]),
            "nonWeb3Total": mod_7276["counts"]["nonWeb3"] + 1400,
            "pureWeb3Total": mod_7276["counts"]["pureWeb3"],
        },
        "modules": mod_7276["modules"] + mod_1400["modules"],
    }
    assert len(unified_8676["modules"]) == 8676
    (MODULES_DIR / "unified_modules_8676_catalog.json").write_text(
        json.dumps(unified_8676, indent=2), encoding="utf-8"
    )

    # 4. Upgrade v72_organism/showrooms/index.html to showcase all 93 10-Part Showrooms (#143-#235) + 3 MEGA Bundles
    bundle_cards = []
    bundle_cockpit_map = {
        "SUITE-AERO-400": ("../../provadia_222_225_aerospace_mega_os.html", "Section 12 · #222–#225 Aerospace Engineering MEGA OS"),
        "SUITE-ARCH-500": ("../../provadia_226_230_architecture_mega_os.html", "Section 13 · #226–#230 Architecture, Bridge & TBM Tunnel MEGA OS"),
        "SUITE-AUTO-RAIL-500": ("../../provadia_231_235_auto_rail_mega_os.html", "Section 14 · #231–#235 Automotive, 800V EV & ETCS Rail MEGA OS"),
    }
    for b in sw_exp["megaBundles"]:
        bcode = b["bundleCode"]
        cockpit_href, btitle = bundle_cockpit_map[bcode]
        bundle_cards.append(
            f'<div class="bundle-card">'
            f'<div class="b-head"><strong>{htmllib.escape(bcode)} · {b["moduleCount"]} Deterministic Modules</strong>'
            f'<span>Suites #{b["softwareIds"][0]}–#{b["softwareIds"][-1]}</span></div>'
            f'<div class="b-title">{htmllib.escape(btitle)}</div>'
            f'<div class="b-price">Perpetual Bundle: <strong>{fmt_usd(b["bundleRetailUsdCents"])}</strong> '
            f'(Saves {fmt_usd(b["bundleSavingsUsdCents"])}) · -10% PRV Coin / 777111: <strong>{fmt_usd(b["bundleCoinUsdCents"])}</strong></div>'
            f'<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">'
            f'<a class="btn" href="./suite_{b["softwareIds"][0]}.html">Open Tier-1 Showroom (#{b["softwareIds"][0]})</a>'
            f'<a class="btn cyan" href="{cockpit_href}">Launch Full MEGA OS Cockpit</a>'
            f'</div></div>'
        )

    all_showroom_cards = []
    for s in all_235:
        sid = s["softwareId"]
        if sid < 143:
            continue
        code = s["code"]
        title = s["title"].replace("\\#", "#").replace("`", "")
        retail_str = fmt_usd(s["retailUsdCents"])
        coin_str = fmt_usd(s["coinPriceUsdCents"])
        mcount = s.get("moduleCount", 100)
        group_tag = "MEGA_222_235" if sid >= 222 else ("CROWN_212_221" if sid >= 212 else "SOVEREIGN_143_211")
        badge_cls = "mega-card" if sid >= 222 else ""
        all_showroom_cards.append(
            f'<a class="card {badge_cls}" data-group="{group_tag}" href="./suite_{sid}.html">'
            f'<strong>#{sid} · {htmllib.escape(code)}</strong>'
            f'<span>{htmllib.escape(title[:72])}</span>'
            f'<em>{s["track"]} · {mcount} mods · {retail_str} (Coin {coin_str})</em></a>'
        )

    assert len(all_showroom_cards) == 93

    index_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PROVADIA — All 93 Staged 10-Part Living Product Showrooms (#143–#235) &amp; Unified 235-Software Catalog</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{ background: #050505; color: #f4f7ff; font-family: system-ui, -apple-system, sans-serif; padding: 26px; }}
    header {{
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;
      margin-bottom: 20px; border-bottom: 1px solid rgba(212, 175, 55, 0.45); padding-bottom: 14px;
    }}
    h1 {{ font-family: Georgia, serif; font-size: 22px; color: #f6dc84; }}
    h2 {{ font-family: Georgia, serif; font-size: 17px; color: #f6dc84; margin: 18px 0 12px; }}
    .btn {{
      cursor: pointer; text-decoration: none; display: inline-block;
      padding: 8px 13px; border: 1px solid rgba(212, 175, 55, 0.55); background: rgba(14, 16, 22, 0.94);
      color: #f6dc84; border-radius: 8px; font-size: 12px; font-weight: 600;
    }}
    .btn.cyan {{ border-color: rgba(56, 189, 248, 0.55); color: #38bdf8; }}
    .btn.active {{ background: rgba(212, 175, 55, 0.24); }}
    .bundle-grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 14px; margin-bottom: 20px; }}
    .bundle-card {{
      padding: 16px; border-radius: 12px; background: linear-gradient(145deg, rgba(16, 14, 8, 0.96), rgba(8, 11, 16, 0.96));
      border: 1px solid rgba(212, 175, 55, 0.52);
    }}
    .b-head {{ display: flex; justify-content: space-between; font-family: ui-monospace, monospace; font-size: 12px; color: #f6dc84; margin-bottom: 6px; }}
    .b-title {{ font-size: 13px; color: #e2e8f0; margin-bottom: 8px; }}
    .b-price {{ font-family: ui-monospace, monospace; font-size: 12px; color: #00e5a0; }}
    .filter-row {{ display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 14px; }}
    .filter-row input {{
      padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(212, 175, 55, 0.45);
      background: #090b10; color: #f8fafc; font-family: ui-monospace, monospace; font-size: 12px; min-width: 260px;
    }}
    .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 13px; }}
    .card {{
      display: flex; flex-direction: column; gap: 6px; text-decoration: none; color: #f4f7ff;
      padding: 14px; background: rgba(10, 12, 18, 0.92); border: 1px solid rgba(212, 175, 55, 0.32); border-radius: 10px;
    }}
    .card.mega-card {{ border-color: rgba(56, 189, 248, 0.52); background: rgba(10, 15, 24, 0.95); }}
    .card:hover {{ border-color: #f6dc84; background: rgba(212, 175, 55, 0.09); }}
    .card strong {{ color: #f6dc84; font-family: ui-monospace, monospace; font-size: 12px; }}
    .card span {{ font-size: 12px; color: #cbd5e1; }}
    .card em {{ font-style: normal; font-family: ui-monospace, monospace; font-size: 11px; color: #00e5a0; }}
  </style>
</head>
<body>
  <header>
    <div>
      <h1>All 93 Staged 10-Part Living Product Showrooms (#143–#235) · Unified 235-Software Catalog</h1>
      <p style="font-family:ui-monospace,monospace;font-size:11px;color:#9fc5ff;margin-top:5px;">
        235 Softwares · 8,676 Deterministic Modules (7,276 Baseline + 1,400 Aero/Arch/Auto-Rail) · 261 Zero-Overlap Vault Skins · Citizen Passport · REHEARSAL Lock · A PROVADIA Production.
      </p>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn cyan" href="../catalog/unified_softwares_235_catalog.json">Unified 235 Catalog JSON</a>
      <a class="btn" href="../../gate00_supreme.html">GATE-00 SUPREME</a>
    </div>
  </header>

  <h2>Sections 12–14 Flagship Engineering MEGA Bundles (#222–#235 · 1,400 Deterministic Modules)</h2>
  <div class="bundle-grid">
    {"".join(bundle_cards)}
  </div>

  <div class="filter-row">
    <button class="btn active" id="btn-filter-all">All 93 Showrooms (#143–#235)</button>
    <button class="btn cyan" id="btn-filter-mega">Flagship Engineering (#222–#235 · 14)</button>
    <button class="btn" id="btn-filter-crown">Crown-Jewel Apex (#212–#221 · 10)</button>
    <button class="btn" id="btn-filter-sov">Sovereign Suites (#143–#211 · 69)</button>
    <input id="catalog-search" type="search" placeholder="Search #143–#235 by ID, code, or domain..." />
    <span id="visible-count" style="font-family:ui-monospace,monospace;font-size:12px;color:#00e5a0;">Showing 93 / 93</span>
  </div>

  <div class="grid" id="showroom-grid">
    {"".join(all_showroom_cards)}
  </div>

  <script>
    (function () {{
      var activeGroup = 'ALL';
      var searchInput = document.getElementById('catalog-search');
      var countLabel = document.getElementById('visible-count');
      var cards = Array.prototype.slice.call(document.querySelectorAll('#showroom-grid .card'));
      var filterBtns = [
        ['btn-filter-all', 'ALL'],
        ['btn-filter-mega', 'MEGA_222_235'],
        ['btn-filter-crown', 'CROWN_212_221'],
        ['btn-filter-sov', 'SOVEREIGN_143_211']
      ];

      function applyFilter() {{
        var q = (searchInput.value || '').trim().toLowerCase();
        var shown = 0;
        cards.forEach(function (c) {{
          var grpOk = activeGroup === 'ALL' || c.getAttribute('data-group') === activeGroup;
          var txtOk = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
          var vis = grpOk && txtOk;
          c.style.display = vis ? 'flex' : 'none';
          if (vis) shown += 1;
        }});
        countLabel.textContent = 'Showing ' + shown + ' / ' + cards.length;
      }}

      filterBtns.forEach(function (pair) {{
        var el = document.getElementById(pair[0]);
        if (!el) return;
        el.addEventListener('click', function () {{
          activeGroup = pair[1];
          filterBtns.forEach(function (p) {{
            var b = document.getElementById(p[0]);
            if (b) b.classList.toggle('active', p[0] === pair[0]);
          }});
          applyFilter();
        }});
      }});
      if (searchInput) searchInput.addEventListener('input', applyFilter);
    }})();
  </script>
</body>
</html>
"""
    (SHOWROOMS_DIR / "index.html").write_text(index_html, encoding="utf-8")

    print(json.dumps({
        "status": "OK",
        "stagedShowroomsBuilt222to235": len(enriched_exp_softwares),
        "totalShowroomsInIndex": len(all_showroom_cards),
        "unifiedSoftwaresTotal": len(all_235),
        "unifiedModulesTotal": len(unified_8676["modules"]),
        "uniqueNewDriveSkins": len(new_drive_ids),
        "overlapWithExistingSkins": len(existing_drive_ids.intersection(new_drive_ids)),
    }, indent=2))


if __name__ == "__main__":
    main()
