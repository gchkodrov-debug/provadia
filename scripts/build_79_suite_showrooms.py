#!/usr/bin/env python3
"""Generate all 79 10-Part Living Product Showroom pages (#143-#221) + showroom index.html
Uses genuine 240-frame 30fps HTML5 <canvas> WebP packs (ZERO <video> tags!),
Car Steering-Wheel STRICT_MODULE_BOUNDARY, exact BigInt Two-Regime pricing,
and 0 dead buttons.
A PROVADIA Production.
"""

import html as htmllib
import json
from pathlib import Path

ROOT = Path("/root/provadia-forge")
OUT_DIR = ROOT / "v72_organism" / "showrooms"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def fmt_usd(cents_str):
    c = int(cents_str)
    return f"${c // 100:,}.{c % 100:02d}"


def main():
    sw_reg = json.loads((ROOT / "v72_organism" / "catalog" / "softwares_221_registry.json").read_text(encoding="utf-8"))
    mod_reg = json.loads((ROOT / "v72_organism" / "modules" / "modules_7276_registry.json").read_text(encoding="utf-8"))
    skin_manifest = json.loads((ROOT / "v72_organism" / "surfer_packs_247" / "manifest_247_skins.json").read_text(encoding="utf-8"))

    skin_by_id = {s["skinId"]: s for s in skin_manifest["skins"]}
    mods_by_sw = {}
    for m in mod_reg["modules"]:
        mods_by_sw.setdefault(m["softwareId"], []).append(m)

    suites = [s for s in sw_reg["softwares"] if s["softwareId"] >= 143]
    assert len(suites) == 79, f"Expected 79 suites, got {len(suites)}"

    cards = []
    for s in suites:
        sid = s["softwareId"]
        code = s["code"]
        title = s["title"].replace("\\#", "#").replace("`", "")
        track = s["track"]
        tier = s["tier"]
        retail_str = fmt_usd(s["retailUsdCents"])
        coin_str = fmt_usd(s["coinPriceUsdCents"])
        sw_mods = mods_by_sw.get(sid, [])

        # Assign 4 unique skins for Crown-Jewel #212-#221 per handoff_index.md, 1-2 for #143-#211
        if 212 <= sid <= 221:
            base = 208 + (sid - 212) * 4
            assigned_ids = [base, base + 1, base + 2, base + 3]
        else:
            primary = s["skinId"]
            assigned_ids = [primary, ((primary + 37) % 247) + 1]

        skins_cfg = []
        for aid in assigned_ids:
            sk = skin_by_id[aid]
            skins_cfg.append({
                "skinId": sk["skinId"],
                "frameCount": sk["frameCount"],
                "fps": sk["fps"],
                "originType": sk["originType"],
                "urlPrefix": "../../" + sk["relDir"],
            })

        skin_buttons = "\n".join(
            f'<button class="btn" data-skin-idx="{i}">Skin #{sc["skinId"]}</button>'
            for i, sc in enumerate(skins_cfg)
        )
        mod_rows = "\n".join(
            f'<tr><td>{m["moduleId"]}</td><td>{htmllib.escape(m["title"][:68])}</td><td>{m["engine"]}</td><td>{m["invariant"]}</td></tr>'
            for m in sw_mods[:12]
        )

        cfg_json = json.dumps({
            "softwareId": sid,
            "suiteCode": code,
            "title": title,
            "retailUsdCents": s["retailUsdCents"],
            "coinPriceUsdCents": s["coinPriceUsdCents"],
            "skins": skins_cfg,
        })

        page_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PROVADIA #{sid} · {htmllib.escape(code)} — 10-Part Living Product Showroom</title>
  <style>
    :root {{ --obsidian:#050505; --gold:#e6be4c; --gold2:#f6dc84; --cyan:#38bdf8; --emerald:#00e5a0; }}
    * {{ box-sizing:border-box; margin:0; padding:0; }}
    html, body {{ background:var(--obsidian); color:#f4f7ff; font-family:system-ui,-apple-system,sans-serif; min-height:100vh; }}
    header {{
      display:flex; justify-content:space-between; align-items:center; gap:16px;
      padding:18px 28px; border-bottom:1px solid rgba(230,190,76,0.42);
      background:linear-gradient(180deg, rgba(16,12,6,0.92), rgba(5,5,8,0.94));
    }}
    .brand {{ font-family:Georgia,serif; font-size:20px; color:var(--gold2); letter-spacing:0.12em; }}
    .sub {{ font-family:ui-monospace,monospace; font-size:11px; color:#9fc5ff; margin-top:4px; }}
    .btn {{
      cursor:pointer; text-decoration:none; display:inline-block;
      padding:9px 14px; font-size:12px; font-weight:600; color:var(--gold2);
      background:rgba(14,18,28,0.9); border:1px solid rgba(230,190,76,0.48); border-radius:8px;
    }}
    .btn:hover {{ background:rgba(230,190,76,0.22); border-color:var(--gold2); }}
    main {{ max-width:1440px; margin:0 auto; padding:24px 28px 60px; display:grid; grid-template-columns: 1.35fr 1fr; gap:24px; }}
    .stage-panel, .info-panel {{
      background:rgba(8,10,16,0.88); border:1px solid rgba(230,190,76,0.40); border-radius:14px; padding:18px;
    }}
    #surfer-canvas {{ width:100%; height:auto; aspect-ratio:16/9; background:#050505; border-radius:10px; display:block; }}
    .hud-row {{ display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:12px; font-family:ui-monospace,monospace; font-size:11px; color:var(--emerald); }}
    #frame-scrubber {{ width:100%; margin-top:10px; accent-color:var(--gold); }}
    .btn-row {{ display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }}
    h2 {{ font-family:Georgia,serif; font-size:16px; color:var(--gold2); margin-bottom:10px; }}
    .price-box {{ display:flex; justify-content:space-between; padding:12px 14px; border:1px solid rgba(0,229,160,0.4); border-radius:10px; margin-bottom:14px; background:rgba(0,229,160,0.06); font-family:ui-monospace,monospace; font-size:13px; }}
    #quote-output {{ margin-top:10px; padding:10px 12px; border-radius:8px; background:rgba(56,189,248,0.1); border:1px solid rgba(56,189,248,0.35); font-family:ui-monospace,monospace; font-size:11px; color:#b8e4ff; }}
    .parts-grid {{ grid-column:1 / -1; display:grid; grid-template-columns:repeat(5, 1fr); gap:12px; }}
    .part-card {{ background:rgba(10,12,18,0.9); border:1px solid rgba(230,190,76,0.30); border-radius:10px; padding:12px; font-size:11px; line-height:1.45; }}
    .part-card strong {{ display:block; color:var(--gold2); margin-bottom:4px; font-family:ui-monospace,monospace; }}
    .mod-table-wrap {{ grid-column:1 / -1; background:rgba(8,10,16,0.9); border:1px solid rgba(230,190,76,0.34); border-radius:12px; padding:16px; overflow-x:auto; }}
    table {{ width:100%; border-collapse:collapse; font-family:ui-monospace,monospace; font-size:11px; }}
    th, td {{ text-align:left; padding:8px 10px; border-bottom:1px solid rgba(255,255,255,0.08); }}
    th {{ color:var(--gold2); }}
    footer {{ text-align:center; padding:18px; font-size:11px; color:#94a3b8; border-top:1px solid rgba(230,190,76,0.25); }}
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand">#{sid} · {htmllib.escape(code)} — {htmllib.escape(title[:76])}</div>
      <div class="sub">TIER: {tier} · TRACK: {track} · {len(sw_mods)} DETERMINISTIC MODULES · STRICT_MODULE_BOUNDARY · <span id="active-skin-label">SKIN #{skins_cfg[0]['skinId']} · {skins_cfg[0]['originType']}</span></div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn" href="./index.html">All 79 Showrooms</a>
      <a class="btn" href="../../gate00_supreme.html">GATE-00 SUPREME</a>
    </div>
  </header>

  <main>
    <section class="stage-panel">
      <h2>Part 1–2 · 240-Frame 30fps HTML5 &lt;canvas&gt; Living Instrument (Zero &lt;video&gt; Tags)</h2>
      <canvas id="surfer-canvas" width="1280" height="720"></canvas>
      <div class="hud-row">
        <span id="frame-label">FRAME 001 / {skins_cfg[0]['frameCount']} · 30 FPS CANVAS</span>
        <span id="stage-label">STAGE 1/7 · PRESENT</span>
      </div>
      <input id="frame-scrubber" type="range" min="1" max="{skins_cfg[0]['frameCount']}" value="1" />
      <div class="btn-row">
        <button class="btn" id="btn-play">Play 30fps Awaken</button>
        <button class="btn" id="btn-awaken-stage">Jump to REVEAL Stage</button>
        <button class="btn" id="btn-reset">Reset Frame 001</button>
        {skin_buttons}
      </div>
    </section>

    <section class="info-panel">
      <h2>Part 3–5 · Two-Regime 4-Rail Checkout (BigInt Fixed-Point)</h2>
      <div class="price-box">
        <div>Perpetual Retail<br/><strong style="color:#f6dc84;font-size:17px;">{retail_str}</strong></div>
        <div>-10% PROVADIA Coin<br/><strong style="color:#00e5a0;font-size:17px;">{coin_str}</strong></div>
      </div>
      <p style="font-size:12px;line-height:1.5;color:#cbd5e1;margin-bottom:12px;">
        Single-product Car Steering-Wheel boundary (<code>STRICT_MODULE_BOUNDARY: true</code>). Inference powered locally by <strong>Magnitude Apache-2.0</strong> + <strong>Proactive Coco</strong> + <strong>Coco-Voice MIT</strong> (0 legacy LLM egress).
      </p>
      <div class="btn-row">
        <button class="btn" id="btn-quote-card">Quote CARD</button>
        <button class="btn" id="btn-quote-bank">Quote BANK</button>
        <button class="btn" id="btn-quote-coin">Quote PROVADIA Coin (-10%)</button>
        <button class="btn" id="btn-quote-777111">Quote Chain 777111</button>
      </div>
      <div id="quote-output">FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL · signAllowed: false · Select a rail to compute exact BigInt quote.</div>
    </section>

    <section class="parts-grid" aria-label="10-Part Living Product Showroom">
      <div class="part-card"><strong>01. Hero Canvas</strong>240-frame 30fps radial-feathered #050505 WebP canvas.</div>
      <div class="part-card"><strong>02. 7-Stage Scrubber</strong>PROVADIA Living Signature PRESENT → REASSEMBLE choreography.</div>
      <div class="part-card"><strong>03. Boundary Shield</strong>Car Steering-Wheel isolated customer UI.</div>
      <div class="part-card"><strong>04. Exact Pricing</strong>BigInt USD cents + 6-dec Solana Coin math.</div>
      <div class="part-card"><strong>05. 4-Rail Rehearsal</strong>Card, Bank, Coin (-10%), Chain 777111 quote.</div>
      <div class="part-card"><strong>06. Deterministic Core</strong>{len(sw_mods)} verified modules wired to AIOS/MCP.</div>
      <div class="part-card"><strong>07. Zero-Burn Engine</strong>Magnitude Apache-2.0 tiered RAM/NVMe MoE.</div>
      <div class="part-card"><strong>08. Voice & Agency</strong>Proactive Coco + Coco-Voice MIT + Piper TTS.</div>
      <div class="part-card"><strong>09. Citizen Passport</strong>Anonymous public identity (0 personal names).</div>
      <div class="part-card"><strong>10. Dynasty Seal</strong>A PROVADIA Production. · Commercial #{s['commercialId']}.</div>
    </section>

    <section class="mod-table-wrap">
      <h2>Sample Verified Deterministic Modules ({len(sw_mods)} total in suite)</h2>
      <table>
        <thead><tr><th>Module ID</th><th>Title</th><th>Engine</th><th>Invariant</th></tr></thead>
        <tbody>
          {mod_rows}
        </tbody>
      </table>
    </section>
  </main>

  <footer>A PROVADIA Production. · Anonymous Citizen Passport · Plate {s.get('plateId','N/A')} · FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL</footer>

  <script type="module">
    import {{ initLivingShowroom }} from './living_showroom_240_engine.js';
    initLivingShowroom({cfg_json});
  </script>
</body>
</html>
"""
        (OUT_DIR / f"suite_{sid}.html").write_text(page_html, encoding="utf-8")
        cards.append(
            f'<a class="card" href="./suite_{sid}.html"><strong>#{sid} · {htmllib.escape(code)}</strong>'
            f'<span>{htmllib.escape(title[:62])}</span>'
            f'<em>{track} · {len(sw_mods)} mods · {retail_str} (Coin {coin_str})</em></a>'
        )

    index_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PROVADIA — All 79 Sovereign Suite 10-Part Living Showrooms (#143–#221)</title>
  <style>
    * {{ box-sizing:border-box; margin:0; padding:0; }}
    body {{ background:#050505; color:#f4f7ff; font-family:system-ui,sans-serif; padding:26px; }}
    header {{ display:flex; justify-content:space-between; align-items:center; margin-bottom:22px; border-bottom:1px solid rgba(230,190,76,0.45); padding-bottom:14px; }}
    h1 {{ font-family:Georgia,serif; font-size:22px; color:#f6dc84; }}
    .btn {{ text-decoration:none; padding:9px 14px; border:1px solid rgba(230,190,76,0.55); color:#f6dc84; border-radius:8px; font-size:12px; font-weight:600; }}
    .grid {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(290px, 1fr)); gap:14px; }}
    .card {{ display:flex; flex-direction:column; gap:6px; text-decoration:none; color:#f4f7ff; padding:14px; background:rgba(10,12,18,0.9); border:1px solid rgba(230,190,76,0.34); border-radius:10px; }}
    .card:hover {{ border-color:#f6dc84; background:rgba(230,190,76,0.08); }}
    .card strong {{ color:#f6dc84; font-family:ui-monospace,monospace; font-size:12px; }}
    .card span {{ font-size:12px; color:#cbd5e1; }}
    .card em {{ font-style:normal; font-family:ui-monospace,monospace; font-size:11px; color:#00e5a0; }}
  </style>
</head>
<body>
  <header>
    <div>
      <h1>All 79 Sovereign Suite 10-Part Living Product Showrooms (#143–#221)</h1>
      <p style="font-family:ui-monospace,monospace;font-size:11px;color:#9fc5ff;margin-top:4px;">7,276 Deterministic Modules · 247 Zero-Overlap 240-Frame 30fps WebP Skins · A PROVADIA Production.</p>
    </div>
    <a class="btn" href="../../gate00_supreme.html">GATE-00 SUPREME</a>
  </header>
  <div class="grid">
    {"".join(cards)}
  </div>
</body>
</html>
"""
    (OUT_DIR / "index.html").write_text(index_html, encoding="utf-8")
    print(f"Generated 79 suite showrooms + index.html in {OUT_DIR}")


if __name__ == "__main__":
    main()
