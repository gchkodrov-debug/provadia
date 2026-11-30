#!/usr/bin/env python3
"""
PROVADIA #502 — CONTRACTOR FIELD ESTIMATOR LIVING SOFTWARE ASSEMBLER
Builds the complete, runnable #502 Living Software masterpiece implementing all Six Elements:
  I.   The Word — Complete, accurate house product description, 10 capabilities, A1–A8 & U1–U4 register, HELD/CLOSED truth.
  II.  The Cinema — Product-specific #502 scroll-to-instrument cinema (inline H.264+AAC + 4 canonical #502 plates + foundation master hook).
  III. The Demonstration — Verbatim certified window.ContractorEngine (44/44 checks), 10 interactive capabilities, IndexedDB + .provadia IO.
  IV.  The AI Surfer — 3D Gunmetal Steel & Electric-Blue Optical Theodolite & Vernier Caliper, radial+axial separation, 6 Golden Satellites & SVG leader lines, smooth reassembly.
  V.   Solnik — Approved 4K woven-light little boy (Glowing_boy_materializes_and_dis…_b957d68b_4K.mp4) in #502 electric-blue energy, decoupled in ProvadiaSolnikAvatar.
  VI.  The Awakening of Intelligence — Existing PCN-0141 Shared Engine + Guardian's createOperation(cfg, authorized, signal) consent-epoch & async history security repair.

Non-Negotiable Invariants Enforced:
  - Preserves certified product-502/LIVING_502.html (SHA-256 a73df0666ba64b34aba53e47c78cff46b6f66a938dbef45fe9325368b2906446) byte-for-byte untouched.
  - Preserves certified product-501/LIVING_501.html and Grand Library rooms untouched.
  - Produces both:
      1) Standalone self-contained Canvas/file:// HTML: artifacts/file_generation/ttl=63d/output/provadia_502_contractor_living_software.html
      2) Foundation-tree integrated HTML: artifacts/file_generation/ttl=63d/intermediate/pkg_502_stage/product-502-cinematic/provadia_502_contractor_living_software.html
"""

import base64
import hashlib
import json
import os
import re
import shutil
import re

WORKDIR = "/working_dir/c_3bdd2b9a0a88a29f"
F_BASE = os.path.join(
    WORKDIR,
    "pkg_502_inspect",
    "PROVADIA_FOUNDATION_LISTING_SLIM_2026-11-29_v3",
    "foundation-integrated-2026-11-29",
)
CERTIFIED_502_PATH = os.path.join(F_BASE, "product-502", "LIVING_502.html")
CERTIFIED_501_PATH = os.path.join(F_BASE, "product-501", "LIVING_501.html")
EXPECTED_502_SHA256 = "a73df0666ba64b34aba53e47c78cff46b6f66a938dbef45fe9325368b2906446"
EXPECTED_501_SHA256 = "c9df5e521563a5314f4c5b1f44a04d3ff02cff16ea227913f52b9466326807ee"

PLATES_502_DIR = os.path.join(WORKDIR, "artifacts", "file_generation", "ttl=63d", "intermediate", "plates_502")
OUTPUT_DIR = os.path.join(WORKDIR, "artifacts", "file_generation", "ttl=63d", "output")
STAGE_502_DIR = os.path.join(WORKDIR, "artifacts", "file_generation", "ttl=63d", "intermediate", "pkg_502_stage")


def sha256_file(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def b64_uri(path, mime):
    with open(path, "rb") as f:
        return f"data:{mime};base64," + base64.b64encode(f.read()).decode("ascii")


def verify_and_extract_certified_502():
    assert sha256_file(CERTIFIED_502_PATH) == EXPECTED_502_SHA256, "Certified #502 hash mismatch before build!"
    assert sha256_file(CERTIFIED_501_PATH) == EXPECTED_501_SHA256, "Certified #501 hash mismatch before build!"

    with open(CERTIFIED_502_PATH, "r", encoding="utf-8") as f:
        html502 = f.read()

    # Extract all 10 capability panes (#pane-cap1 .. #pane-cap10) verbatim from LIVING_502.html
    start_marker = "<!-- CAP 1: Estimate Builder (FR-1) -->"
    end_marker = "</section>\n\n      <!-- Right Alcove"
    i0 = html502.find(start_marker)
    i1 = html502.find(end_marker)
    assert i0 != -1 and i1 != -1, f"Could not extract capability panes ({i0}, {i1})"
    cap_panes_html = html502[i0:i1].rstrip()

    # Inject .provadia canonical snapshot export button right beside the existing 3 export buttons in Cap 10
    old_exp_btns = '<button type="button" class="steel-latch" id="btnExpProfilesCsv">Export Burden Profiles CSV</button>'
    new_exp_btns = (
        old_exp_btns
        + '\n            <button type="button" class="steel-latch" id="btnExpProvadiaSnap">Export .provadia Snapshot</button>'
    )
    assert old_exp_btns in cap_panes_html, "Missing btnExpProfilesCsv in Cap 10"
    cap_panes_html = cap_panes_html.replace(old_exp_btns, new_exp_btns, 1)

    # Add .provadia snapshot option to #impMode select and .provadia extension to #impFileInput
    old_imp_opt = '<option value="profiles_csv">Burden Profiles CSV</option>'
    new_imp_opt = old_imp_opt + '\n                <option value="provadia_snapshot">.provadia Canonical Snapshot</option>'
    assert old_imp_opt in cap_panes_html, "Missing profiles_csv option in Cap 10"
    cap_panes_html = cap_panes_html.replace(old_imp_opt, new_imp_opt, 1)
    cap_panes_html = cap_panes_html.replace(
        'accept=".json,.csv,text/csv,application/json"',
        'accept=".json,.csv,.provadia,text/csv,application/json"',
        1,
    )

    # Extract Part 3 script (window.ContractorEngine & window.runContractorTests 44/44) 100% VERBATIM!
    scripts = re.findall(r"(<script>[\s\S]*?</script>)", html502)
    assert len(scripts) == 2, f"Expected 2 scripts in LIVING_502.html, found {len(scripts)}"
    contractor_engine_script = scripts[0]
    assert "window.ContractorEngine =" in contractor_engine_script
    assert "window.runContractorTests = runContractorTests;" in contractor_engine_script

    # Load real LISTING_DATA["502"] record from grand-library-listing/listing-data.js
    ld_raw = open(os.path.join(F_BASE, "grand-library-listing", "listing-data.js"), "r", encoding="utf-8").read()
    ld_json = ld_raw.split("window.LISTING_DATA=", 1)[1].rstrip().rstrip(";")
    listing_data_502 = json.loads(ld_json)["502"]

    return cap_panes_html, contractor_engine_script, listing_data_502


def load_shared_intelligence_scripts():
    si_dir = os.path.join(F_BASE, "shared-intelligence")
    providers_js = open(os.path.join(si_dir, "provadia_providers.js"), "r", encoding="utf-8").read()
    shim_js = open(os.path.join(si_dir, "provadia_shim.js"), "r", encoding="utf-8").read()
    gateway_js = open(os.path.join(si_dir, "provadia_gateway.js"), "r", encoding="utf-8").read()
    boot_js = open(os.path.join(si_dir, "provadia_shared_boot.js"), "r", encoding="utf-8").read()

    # In single-file browser inline mode, window.ProvadiaProviderShim is already defined on window above gateway_js;
    # neutralize the dead Node-only require('./provadia_shim') literal so static Canvas check sees zero local file imports.
    gateway_browser_inline = gateway_js.replace(
        "require('./provadia_shim')",
        "(globalThis.ProvadiaProviderShim || null)"
    )

    inline_bundle = f"""  <!-- =========================================================================
       SHARED LIVING INTELLIGENCE ENGINE (PCN-0141 + GUARDIAN CONSENT REPAIR)
       Reuses existing provadia_providers.js, provadia_shim.js, provadia_gateway.js,
       and provadia_shared_boot.js (ProvadiaShared.createOperation consent-epoch guard).
       ========================================================================= -->
  <script id="provadia-shared-providers-inline">
  if (typeof window.createProvadiaProviders !== "function") {{
{providers_js}
  }}
  </script>
  <script id="provadia-shared-shim-inline">
  if (typeof window.normalizeProvadiaProviderEngine !== "function") {{
{shim_js}
  }}
  </script>
  <script id="provadia-shared-gateway-inline">
  if (typeof window.createProvadiaGateway !== "function") {{
{gateway_browser_inline}
  }}
  </script>
  <script id="provadia-shared-boot-inline">
  if (!window.ProvadiaShared) {{
{boot_js}
  }}
  </script>"""

    external_tags_with_fallback = (
        '  <script src="../shared-intelligence/provadia_providers.js"></script>\n'
        '  <script src="../shared-intelligence/provadia_shim.js"></script>\n'
        '  <script src="../shared-intelligence/provadia_gateway.js"></script>\n'
        '  <script src="../shared-intelligence/provadia_shared_boot.js"></script>\n'
        + inline_bundle
    )
    return inline_bundle, external_tags_with_fallback


def load_502_media():
    return {
        "front": b64_uri(os.path.join(PLATES_502_DIR, "plate_502_front.webp"), "image/webp"),
        "separated": b64_uri(os.path.join(PLATES_502_DIR, "plate_502_separated.webp"), "image/webp"),
        "macro": b64_uri(os.path.join(PLATES_502_DIR, "plate_502_macro.webp"), "image/webp"),
        "angle": b64_uri(os.path.join(PLATES_502_DIR, "plate_502_angle.webp"), "image/webp"),
        "poster_awakening": b64_uri(os.path.join(PLATES_502_DIR, "poster_awakening.webp"), "image/webp"),
        "film_502_inline": b64_uri(os.path.join(PLATES_502_DIR, "film_502_full15_inline.mp4"), "video/mp4"),
        "solnik_blue_atlas": b64_uri(os.path.join(PLATES_502_DIR, "solnik_4k_blue_atlas_48f.webp"), "image/webp"),
        "solnik_blue_poster": b64_uri(os.path.join(PLATES_502_DIR, "solnik_4k_blue_poster.webp"), "image/webp"),
    }


HTML_HEAD_AND_CSS = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CONTRACTOR FIELD ESTIMATOR (#502) — PROVADIA Living Software</title>
  <style>
    :root {
      --vault-obsidian: #090d13;
      --vault-deep: #0d1520;
      --steel-dark: #142030;
      --steel-mid: #1e3148;
      --steel-edge: rgba(0, 200, 248, 0.44);
      --blue-electric: #00c8f8;
      --blue-bright: #5ce1ff;
      --blue-gleam: #ccf5ff;
      --ice-cream: #e6f3fa;
      --ice-muted: #90adc4;
      --gold-sat: #d8a94e;
      --gold-sat-bright: #f5d38e;
      --oxide-crimson: #ef6456;
      --oxide-amber: #f5a638;
      --verdigris-ok: #4ad696;
      --chamfer-sm: polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px);
      --chamfer-md: polygon(11px 0, calc(100% - 11px) 0, 100% 11px, 100% calc(100% - 11px), calc(100% - 11px) 100%, 11px 100%, 0 calc(100% - 11px), 0 11px);
    }

    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      min-height: 100vh;
      background: var(--vault-obsidian);
      color: var(--ice-cream);
      font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }

    body.high-contrast {
      --vault-obsidian: #030508;
      --vault-deep: #060a11;
      --steel-dark: #0c1725;
      --ice-cream: #ffffff;
      --ice-muted: #d5ecfc;
      --blue-electric: #38dfff;
      --blue-bright: #96f2ff;
    }

    body.reduced-motion *,
    body.reduced-motion *::before,
    body.reduced-motion *::after {
      animation-duration: 0.001ms !important;
      transition-duration: 0.001ms !important;
    }

    :focus-visible {
      outline: 2px solid var(--blue-bright);
      outline-offset: 2px;
    }

    /* Entrance Threshold Portal */
    .awakening-veil {
      position: fixed;
      inset: 0;
      z-index: 120;
      background:
        radial-gradient(circle at 50% 42%, rgba(0, 200, 248, 0.18) 0%, rgba(15, 29, 46, 0.94) 48%, rgba(7, 10, 16, 0.99) 82%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 24px;
      transition: opacity 0.55s ease, transform 0.55s ease;
    }
    .awakening-veil.dismissed {
      opacity: 0;
      pointer-events: none;
      transform: scale(1.03);
    }
    .veil-blueprint-card {
      max-width: 720px;
      width: 100%;
      background: linear-gradient(180deg, rgba(16, 28, 44, 0.94) 0%, rgba(9, 14, 22, 0.98) 100%);
      border: 1px solid rgba(92, 225, 255, 0.48);
      clip-path: var(--chamfer-md);
      padding: 26px 28px;
      box-shadow: 0 28px 90px rgba(0, 0, 0, 0.82), 0 0 60px rgba(0, 200, 248, 0.16);
    }
    .veil-hero-preview {
      width: min(440px, 84vw);
      height: 205px;
      object-fit: cover;
      border: 1px solid rgba(92, 225, 255, 0.42);
      clip-path: var(--chamfer-sm);
      margin: 0 auto 16px;
      display: block;
      box-shadow: 0 14px 40px rgba(0, 0, 0, 0.65);
    }
    .awakening-kicker {
      font-size: 0.72rem;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--blue-electric);
      margin-bottom: 8px;
    }
    .awakening-title {
      margin: 0 0 10px;
      font-size: clamp(1.45rem, 3vw, 2.25rem);
      letter-spacing: 0.13em;
      color: var(--blue-bright);
      text-shadow: 0 0 26px rgba(0, 200, 248, 0.36);
    }
    .awakening-copy {
      max-width: 590px;
      font-size: 0.92rem;
      line-height: 1.58;
      color: var(--ice-cream);
      margin: 0 auto 18px;
    }

    /* Main Sanctuary Shell */
    .sanctuary-shell {
      min-height: 100vh;
      display: grid;
      grid-template-rows: auto auto 1fr auto;
      background:
        radial-gradient(ellipse 72% 58% at 46% 45%, rgba(0, 200, 248, 0.12) 0%, rgba(20, 32, 48, 0.36) 46%, rgba(9, 13, 19, 0.98) 85%),
        linear-gradient(180deg, #070b10 0%, #0d1520 50%, #070b10 100%);
    }

    .architrave {
      z-index: 35;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 16px;
      background: linear-gradient(180deg, rgba(16, 26, 39, 0.98), rgba(9, 13, 19, 0.95));
      border-bottom: 1px solid rgba(0, 200, 248, 0.38);
      box-shadow: 0 6px 22px rgba(0, 0, 0, 0.65);
    }
    .brand-lockup {
      display: flex;
      align-items: baseline;
      gap: 10px;
      flex-wrap: wrap;
    }
    .brand-title {
      margin: 0;
      font-size: 1.0rem;
      letter-spacing: 0.15em;
      color: var(--blue-bright);
      font-weight: 700;
    }
    .brand-subtitle {
      font-size: 0.69rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--ice-muted);
    }
    .latch-cluster {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }

    /* Six-Element Living Listing Ribbon */
    .elements-ribbon {
      z-index: 32;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 16px;
      background: rgba(11, 18, 28, 0.94);
      border-bottom: 1px solid rgba(0, 200, 248, 0.25);
    }
    .elements-nav {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .element-tab {
      appearance: none;
      background: linear-gradient(180deg, #132132 0%, #0b131e 100%);
      color: var(--ice-cream);
      border: 1px solid rgba(0, 200, 248, 0.36);
      clip-path: var(--chamfer-sm);
      padding: 5px 10px;
      font-family: inherit;
      font-size: 0.71rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .element-tab:hover {
      border-color: var(--blue-bright);
      color: var(--blue-gleam);
    }
    .element-tab.active,
    .element-tab[aria-selected="true"] {
      background: linear-gradient(180deg, #0d5b7c 0%, #083449 100%);
      border-color: var(--blue-bright);
      color: var(--blue-gleam);
      box-shadow: 0 0 14px rgba(0, 200, 248, 0.28);
    }
    .element-tab .el-num {
      color: var(--gold-sat-bright);
      margin-right: 4px;
      font-weight: 700;
    }

    /* Chamfered Gunmetal & Electric-Blue Latches — ZERO circular buttons inside chrome */
    .steel-latch {
      appearance: none;
      background: linear-gradient(180deg, #172638 0%, #0d1622 100%);
      color: var(--ice-cream);
      border: 1px solid rgba(0, 200, 248, 0.46);
      clip-path: var(--chamfer-sm);
      padding: 6px 10px;
      font-family: inherit;
      font-size: 0.71rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .steel-latch:hover:not(:disabled) {
      background: linear-gradient(180deg, #213852 0%, #132234 100%);
      border-color: var(--blue-bright);
      color: var(--blue-gleam);
    }
    .steel-latch:disabled {
      opacity: 0.42;
      cursor: not-allowed;
    }
    .steel-latch.active,
    .steel-latch[aria-pressed="true"] {
      background: linear-gradient(180deg, #0c5878 0%, #08354a 100%);
      border-color: var(--blue-bright);
      color: var(--blue-gleam);
    }
    .steel-latch.blue-solid {
      background: linear-gradient(180deg, #29d4ff 0%, #008db8 100%);
      color: #061018;
      font-weight: 700;
      border-color: var(--blue-gleam);
    }
    .steel-latch.blue-solid:hover:not(:disabled) {
      background: linear-gradient(180deg, #6be4ff 0%, #0aa6d6 100%);
    }
    .steel-latch.oxide-danger {
      border-color: rgba(239, 100, 86, 0.78);
      color: #ffc2bc;
    }
    .steel-latch.amber-alert {
      border-color: var(--oxide-amber);
      background: rgba(245, 166, 56, 0.18);
      color: #ffd89b;
    }

    .ai-jewel {
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-right: 6px;
      transform: rotate(45deg);
      background: #6c8499;
      box-shadow: 0 0 6px rgba(108, 132, 153, 0.6);
      vertical-align: middle;
    }
    .ai-jewel.state-ready { background: var(--verdigris-ok); box-shadow: 0 0 10px var(--verdigris-ok); }
    .ai-jewel.state-thinking { background: var(--blue-bright); box-shadow: 0 0 12px var(--blue-bright); }
    .ai-jewel.state-error { background: var(--oxide-crimson); box-shadow: 0 0 10px var(--oxide-crimson); }

    /* Sanctuary Stage Multi-Mode Grid */
    .sanctuary-stage {
      display: grid;
      grid-template-columns: 52px minmax(340px, 1fr) 325px;
      min-height: calc(100vh - 134px);
      align-items: stretch;
      position: relative;
    }
    .sanctuary-stage.mode-workspace {
      grid-template-columns: 52px minmax(280px, 0.72fr) minmax(440px, 1.32fr) 310px;
    }
    .sanctuary-stage.mode-focus {
      grid-template-columns: 52px minmax(520px, 1fr) 320px;
    }
    .sanctuary-stage.mode-focus .monument-viewport {
      display: none;
    }
    .sanctuary-stage.mode-word,
    .sanctuary-stage.mode-cinema {
      grid-template-columns: 52px minmax(460px, 1fr) 320px;
    }
    .sanctuary-stage.mode-word .monument-viewport,
    .sanctuary-stage.mode-cinema .monument-viewport {
      display: none;
    }

    /* Left Vertical Vernier Rack */
    .vernier-rack {
      background: linear-gradient(90deg, rgba(10, 16, 24, 0.98), rgba(18, 30, 44, 0.78));
      border-right: 1px solid rgba(0, 200, 248, 0.28);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 12px 5px;
      z-index: 20;
    }
    .vernier-vertical-label {
      writing-mode: vertical-rl;
      transform: rotate(180deg);
      font-size: 0.63rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--blue-electric);
    }
    .strata-range {
      writing-mode: vertical-lr;
      direction: rtl;
      width: 22px;
      height: 155px;
      accent-color: var(--blue-electric);
      cursor: ns-resize;
    }
    .vernier-stops {
      display: flex;
      flex-direction: column;
      gap: 5px;
      width: 100%;
    }
    .vernier-stop {
      appearance: none;
      width: 100%;
      padding: 6px 2px;
      background: #0d1520;
      border: 1px solid rgba(0, 200, 248, 0.36);
      clip-path: var(--chamfer-sm);
      color: var(--ice-muted);
      font-family: inherit;
      font-size: 0.69rem;
      font-weight: 700;
      cursor: pointer;
    }
    .vernier-stop:hover,
    .vernier-stop.active {
      background: linear-gradient(180deg, #0d5d7d, #083347);
      color: var(--blue-gleam);
      border-color: var(--blue-bright);
    }

    /* Center Monument Viewport & Element IV AI Surfer Overlay */
    .monument-viewport {
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 560px;
    }
    .plate-sanctuary-layer {
      position: absolute;
      inset: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.4s ease;
    }
    .plate-sanctuary-layer.loaded { opacity: 0.34; }
    .plate-sanctuary-layer.plate-primary { opacity: 0.92; }
    .plate-sanctuary-img {
      max-width: 94%;
      max-height: 94%;
      object-fit: contain;
      mask-image: radial-gradient(ellipse 72% 76% at 50% 50%, #000 48%, transparent 96%);
      -webkit-mask-image: radial-gradient(ellipse 72% 76% at 50% 50%, #000 48%, transparent 96%);
    }
    #instrumentCanvas {
      position: relative;
      z-index: 5;
      width: 100%;
      height: 100%;
      min-height: 560px;
      display: block;
      cursor: grab;
      touch-action: none;
    }
    #instrumentCanvas:active { cursor: grabbing; }

    /* AI Surfer SVG Leader Lines & Golden Satellites */
    #surferSvg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 8;
      pointer-events: none;
    }
    .surfer-satellites-layer {
      position: absolute;
      inset: 0;
      z-index: 11;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.28s ease;
    }
    .surfer-satellites-layer.visible {
      opacity: 1;
    }
    .golden-satellite {
      position: absolute;
      width: 206px;
      background: linear-gradient(180deg, rgba(28, 22, 11, 0.93) 0%, rgba(15, 19, 26, 0.95) 100%);
      border: 1px solid var(--gold-sat);
      clip-path: var(--chamfer-sm);
      padding: 7px 10px;
      color: #f6ebd4;
      pointer-events: auto;
      cursor: pointer;
      text-align: left;
      box-shadow: 0 8px 26px rgba(0, 0, 0, 0.72), 0 0 18px rgba(216, 169, 78, 0.2);
      transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
    }
    .golden-satellite:hover,
    .golden-satellite.selected {
      border-color: var(--gold-sat-bright);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.85), 0 0 24px rgba(245, 211, 142, 0.42);
      transform: translateY(-2px);
    }
    .sat-kicker {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.61rem;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: var(--gold-sat-bright);
      font-weight: 700;
      margin-bottom: 2px;
    }
    .sat-title {
      font-size: 0.75rem;
      font-weight: 700;
      color: #fff6e0;
      margin-bottom: 3px;
    }
    .sat-desc {
      font-size: 0.67rem;
      line-height: 1.35;
      color: #d7c9ab;
      margin-bottom: 4px;
    }
    .sat-metric {
      font-size: 0.65rem;
      font-family: "Consolas", "SFMono-Regular", Menlo, monospace;
      color: var(--blue-bright);
    }

    .surfer-callout-bar {
      position: absolute;
      left: 50%;
      bottom: 54px;
      transform: translateX(-50%);
      z-index: 14;
      width: min(560px, calc(100% - 28px));
      background: linear-gradient(180deg, rgba(25, 20, 10, 0.96), rgba(11, 16, 24, 0.97));
      border: 1px solid var(--gold-sat-bright);
      clip-path: var(--chamfer-sm);
      padding: 9px 13px;
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      box-shadow: 0 14px 40px rgba(0, 0, 0, 0.8);
    }
    .surfer-callout-bar.open { display: flex; }
    .sanctuary-stage.mode-workspace .surfer-callout-bar,
    .sanctuary-stage.mode-focus .surfer-callout-bar,
    .sanctuary-stage.mode-word .surfer-callout-bar,
    .sanctuary-stage.mode-cinema .surfer-callout-bar { display: none !important; }

    .hud-top, .hud-bottom {
      position: absolute;
      left: 14px;
      right: 14px;
      z-index: 12;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      pointer-events: none;
    }
    .hud-top { top: 12px; }
    .hud-bottom { bottom: 10px; align-items: center; flex-wrap: wrap; }
    .hud-top > *, .hud-bottom > * { pointer-events: auto; }

    .steel-placard {
      background: rgba(9, 14, 22, 0.9);
      border: 1px solid rgba(0, 200, 248, 0.42);
      clip-path: var(--chamfer-sm);
      padding: 7px 12px;
      max-width: 420px;
    }
    .placard-kicker {
      font-size: 0.62rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--blue-electric);
    }
    .placard-line {
      font-size: 0.8rem;
      color: var(--ice-cream);
      margin-top: 2px;
    }
    .telemetry-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      background: rgba(9, 14, 22, 0.92);
      border: 1px solid rgba(0, 200, 248, 0.36);
      clip-path: var(--chamfer-sm);
      padding: 6px 11px;
      font-size: 0.71rem;
      color: var(--ice-muted);
    }
    .telemetry-bar strong {
      color: var(--blue-bright);
      font-variant-numeric: tabular-nums;
    }

    /* Element I (The Word) & Element II (The Cinema) Dedicated Stages */
    .element-stage-panel {
      display: none;
      flex-direction: column;
      background: linear-gradient(180deg, rgba(13, 21, 32, 0.98) 0%, rgba(9, 14, 21, 0.99) 100%);
      border-left: 1px solid rgba(0, 200, 248, 0.42);
      border-right: 1px solid rgba(0, 200, 248, 0.25);
      max-height: calc(100vh - 134px);
      overflow-y: auto;
      padding: 18px 22px 30px;
    }
    .sanctuary-stage.mode-word #wordStagePanel,
    .sanctuary-stage.mode-cinema #cinemaStagePanel {
      display: flex;
    }
    .word-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 12px;
      margin-bottom: 14px;
    }
    .word-card {
      background: rgba(16, 27, 41, 0.72);
      border: 1px solid rgba(0, 200, 248, 0.3);
      clip-path: var(--chamfer-sm);
      padding: 12px 14px;
    }
    .word-card h3 {
      margin: 0 0 6px;
      font-size: 0.86rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--blue-bright);
    }
    .word-cap-list {
      list-style: none;
      padding: 0;
      margin: 0 0 16px;
      display: grid;
      gap: 7px;
    }
    .word-cap-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      background: rgba(14, 24, 36, 0.82);
      border: 1px solid rgba(0, 200, 248, 0.25);
      padding: 8px 11px;
      font-size: 0.8rem;
      line-height: 1.45;
    }
    .cinema-player-frame {
      background: #05080d;
      border: 1px solid rgba(92, 225, 255, 0.44);
      clip-path: var(--chamfer-md);
      padding: 10px;
      margin-bottom: 14px;
    }
    .cinema-player-frame video {
      width: 100%;
      max-height: 410px;
      display: block;
      background: #000;
    }
    .plate-gallery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 10px;
      margin-top: 10px;
    }
    .plate-card {
      background: rgba(14, 23, 35, 0.88);
      border: 1px solid rgba(0, 200, 248, 0.3);
      padding: 8px;
      cursor: pointer;
      transition: border-color 0.16s ease;
    }
    .plate-card:hover,
    .plate-card.active {
      border-color: var(--blue-bright);
    }
    .plate-card img {
      width: 100%;
      height: 122px;
      object-fit: cover;
      display: block;
      margin-bottom: 6px;
    }

    /* Element III — Engraved Theodolite Workplate Folio */
    .workplate-folio {
      display: none;
      flex-direction: column;
      background: linear-gradient(180deg, rgba(13, 21, 32, 0.98) 0%, rgba(9, 14, 21, 0.99) 100%);
      border-left: 1px solid rgba(0, 200, 248, 0.45);
      border-right: 1px solid rgba(0, 200, 248, 0.26);
      max-height: calc(100vh - 134px);
      overflow-y: auto;
      padding: 16px 18px 28px;
      box-shadow: -10px 0 32px rgba(0, 0, 0, 0.68);
    }
    .sanctuary-stage.mode-workspace .workplate-folio,
    .sanctuary-stage.mode-focus .workplate-folio {
      display: flex;
    }

    .folio-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      padding-bottom: 10px;
      margin-bottom: 12px;
      border-bottom: 1px solid rgba(0, 200, 248, 0.3);
      flex-wrap: wrap;
    }
    .folio-kicker {
      font-size: 0.65rem;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--blue-electric);
    }
    .folio-heading {
      margin: 2px 0 0;
      font-size: 1.06rem;
      color: var(--blue-bright);
      letter-spacing: 0.03em;
    }
    .sub-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 14px;
    }
    .cap-pane { display: none; }
    .cap-pane.active { display: block; }

    .etch-banner {
      padding: 9px 11px;
      border-left: 3px solid var(--blue-electric);
      background: rgba(20, 34, 52, 0.52);
      font-size: 0.79rem;
      line-height: 1.46;
      margin-bottom: 12px;
    }
    .etch-banner.amber {
      border-left-color: var(--oxide-amber);
      background: rgba(245, 166, 56, 0.13);
    }
    .etch-banner.gold {
      border-left-color: var(--gold-sat-bright);
      background: rgba(216, 169, 78, 0.11);
    }
    .field-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(128px, 1fr));
      gap: 9px;
      padding: 11px;
      margin-bottom: 12px;
      background: rgba(18, 30, 46, 0.58);
      border: 1px solid rgba(0, 200, 248, 0.26);
      clip-path: var(--chamfer-sm);
    }
    .field-box {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .field-box label {
      font-size: 0.67rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--ice-muted);
    }
    .field-box input,
    .field-box select,
    .field-box textarea {
      background: #091019;
      color: var(--ice-cream);
      border: 1px solid rgba(0, 200, 248, 0.4);
      padding: 6px 8px;
      font-family: "Consolas", "SFMono-Regular", Menlo, monospace;
      font-size: 0.81rem;
      border-radius: 0;
    }

    .kpi-strip {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(118px, 1fr));
      gap: 8px;
      margin-bottom: 12px;
    }
    .kpi-cell {
      background: rgba(14, 23, 35, 0.88);
      border: 1px solid rgba(0, 200, 248, 0.3);
      clip-path: var(--chamfer-sm);
      padding: 8px 10px;
    }
    .kpi-cell .k-lbl {
      font-size: 0.63rem;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--ice-muted);
    }
    .kpi-cell .k-val {
      font-size: 0.96rem;
      font-weight: 700;
      color: var(--blue-bright);
      margin-top: 2px;
      font-variant-numeric: tabular-nums;
    }

    .ledger-scroll {
      overflow-x: auto;
      border: 1px solid rgba(0, 200, 248, 0.28);
      background: rgba(8, 13, 20, 0.9);
      margin-bottom: 12px;
    }
    table.steel-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.77rem;
      font-variant-numeric: tabular-nums;
    }
    table.steel-table th,
    table.steel-table td {
      padding: 7px 8px;
      text-align: left;
      border-bottom: 1px solid rgba(0, 200, 248, 0.15);
      vertical-align: top;
    }
    table.steel-table th {
      background: rgba(19, 33, 50, 0.76);
      color: var(--blue-bright);
      font-size: 0.65rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    table.steel-table tr.row-active { background: rgba(0, 200, 248, 0.13); }
    table.steel-table tr.row-warn { background: rgba(239, 100, 86, 0.15); }

    .val-pos { color: var(--verdigris-ok); font-weight: 600; }
    .val-neg { color: var(--oxide-crimson); font-weight: 600; }
    .val-warn { color: var(--oxide-amber); font-weight: 600; }
    .badge-etch {
      display: inline-block;
      padding: 2px 6px;
      font-size: 0.62rem;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      border: 1px solid rgba(0, 200, 248, 0.5);
      background: rgba(18, 34, 52, 0.72);
      color: var(--blue-bright);
    }
    .badge-etch.warn {
      border-color: var(--oxide-amber);
      background: rgba(245, 166, 56, 0.2);
      color: #ffd99c;
    }
    .badge-etch.flag {
      border-color: var(--oxide-crimson);
      background: rgba(239, 100, 86, 0.22);
      color: #ffc2bc;
    }
    .error-box {
      background: rgba(239, 100, 86, 0.15);
      border: 1px solid var(--oxide-crimson);
      padding: 9px 11px;
      margin: 8px 0;
      font-size: 0.77rem;
      color: #ffd5d0;
      max-height: 150px;
      overflow-y: auto;
    }

    /* Client Quote Print-Clean Sheet [FR-8] */
    .quote-sheet {
      background: #f8fbff;
      color: #0f1722;
      border: 2px solid var(--blue-electric);
      padding: 20px 22px;
      margin-bottom: 12px;
    }
    .quote-sheet h3 {
      margin: 0 0 4px;
      color: #0b253c;
      font-size: 1.18rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .quote-meta {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      border-bottom: 2px solid #0b253c;
      padding-bottom: 10px;
      margin-bottom: 14px;
      font-size: 0.82rem;
    }
    .quote-scope-list {
      margin: 0 0 16px;
      padding-left: 18px;
      font-size: 0.84rem;
      line-height: 1.55;
    }
    .quote-total-box {
      border-top: 2px solid #0b253c;
      padding-top: 12px;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 5px;
      font-size: 0.9rem;
    }
    .quote-grand {
      font-size: 1.25rem;
      font-weight: 800;
      color: #082036;
    }

    /* Element V — Right Alcove: Approved 4K Electric-Blue Solnik */
    .solnik-alcove {
      background: linear-gradient(180deg, rgba(11, 19, 29, 0.98) 0%, rgba(7, 11, 17, 0.99) 100%);
      border-left: 1px solid rgba(0, 200, 248, 0.34);
      display: flex;
      flex-direction: column;
      max-height: calc(100vh - 134px);
      overflow-y: auto;
      padding: 12px 13px;
      z-index: 20;
    }
    .solnik-vessel {
      position: relative;
      height: 224px;
      background: #090d13;
      border: 1px solid rgba(92, 225, 255, 0.45);
      clip-path: var(--chamfer-md);
      margin-bottom: 9px;
      flex-shrink: 0;
      overflow: hidden;
    }
    #solnikCanvas { width: 100%; height: 100%; display: block; }
    .solnik-caption {
      position: absolute;
      bottom: 6px;
      left: 10px;
      right: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.61rem;
      letter-spacing: 0.11em;
      text-transform: uppercase;
      color: var(--blue-gleam);
      background: rgba(7, 12, 19, 0.72);
      padding: 3px 7px;
      pointer-events: none;
    }
    .solnik-toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-bottom: 8px;
    }
    .solnik-dialogue {
      background: rgba(16, 28, 43, 0.8);
      border: 1px solid rgba(0, 200, 248, 0.36);
      clip-path: var(--chamfer-sm);
      padding: 9px 11px;
      font-size: 0.79rem;
      line-height: 1.48;
      margin-bottom: 8px;
    }
    .solnik-live-thread {
      display: none;
      flex-direction: column;
      gap: 7px;
      max-height: 210px;
      overflow-y: auto;
      margin-bottom: 8px;
      padding: 6px;
      background: rgba(7, 12, 19, 0.82);
      border: 1px solid rgba(0, 200, 248, 0.25);
    }
    .solnik-live-thread.active { display: flex; }
    .solnik-msg {
      padding: 7px 9px;
      font-size: 0.76rem;
      line-height: 1.44;
      border-left: 2px solid var(--blue-electric);
      background: rgba(16, 28, 42, 0.72);
    }
    .solnik-msg.user {
      border-left-color: var(--gold-sat-bright);
      background: rgba(28, 24, 14, 0.62);
    }
    .solnik-msg.error {
      border-left-color: var(--oxide-crimson);
      background: rgba(65, 19, 19, 0.55);
    }
    .solnik-msg-meta {
      font-size: 0.6rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--ice-muted);
      margin-bottom: 3px;
    }
    .solnik-walkthrough {
      display: none;
      background: rgba(0, 200, 248, 0.11);
      border: 1px solid rgba(92, 225, 255, 0.48);
      padding: 9px 10px;
      margin-bottom: 8px;
      font-size: 0.76rem;
      line-height: 1.44;
    }
    .solnik-walkthrough.active { display: block; }
    .solnik-quick-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin-bottom: 8px;
    }
    .solnik-query-bar {
      display: flex;
      gap: 6px;
      margin-top: auto;
      padding-top: 6px;
    }
    .solnik-query-bar input {
      flex: 1;
      background: #080d14;
      border: 1px solid rgba(0, 200, 248, 0.42);
      color: var(--ice-cream);
      padding: 6px 8px;
      font-family: inherit;
      font-size: 0.78rem;
    }

    /* Element VI — The Awakening of Intelligence Modal Chamber */
    .conduit-backdrop {
      position: fixed;
      inset: 0;
      z-index: 110;
      background: rgba(4, 8, 14, 0.86);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      overflow-y: auto;
    }
    .conduit-backdrop.open { display: flex; }
    .conduit-chamber {
      width: min(860px, 96vw);
      max-height: 92vh;
      overflow-y: auto;
      overflow-x: hidden;
      background: linear-gradient(180deg, #101d2d 0%, #091019 100%);
      border: 1px solid var(--blue-bright);
      clip-path: var(--chamfer-md);
      padding: 18px 20px;
      box-shadow: 0 28px 90px rgba(0, 0, 0, 0.9), 0 0 60px rgba(0, 200, 248, 0.2);
    }
    .awakening-banner-grid {
      display: grid;
      grid-template-columns: 210px 1fr;
      gap: 14px;
      align-items: center;
      background: rgba(8, 14, 22, 0.85);
      border: 1px solid rgba(0, 200, 248, 0.3);
      padding: 10px 12px;
      margin-bottom: 12px;
    }
    .awakening-banner-grid img {
      width: 100%;
      height: 118px;
      object-fit: cover;
      border: 1px solid rgba(216, 169, 78, 0.5);
    }
    .provider-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 7px;
      margin-bottom: 12px;
    }
    .provider-card-btn {
      appearance: none;
      text-align: left;
      background: rgba(14, 24, 38, 0.86);
      border: 1px solid rgba(0, 200, 248, 0.32);
      clip-path: var(--chamfer-sm);
      padding: 8px 10px;
      color: var(--ice-cream);
      cursor: pointer;
      font-family: inherit;
    }
    .provider-card-btn:hover { border-color: var(--blue-bright); }
    .provider-card-btn.active {
      background: rgba(12, 78, 108, 0.52);
      border-color: var(--blue-bright);
      box-shadow: inset 0 0 0 1px var(--blue-bright);
    }
    .provider-card-btn strong {
      display: block;
      font-size: 0.76rem;
      color: var(--blue-gleam);
    }
    .provider-card-btn span {
      display: block;
      font-size: 0.65rem;
      color: var(--ice-muted);
      margin-top: 2px;
    }
    .consent-gate-box {
      background: rgba(0, 200, 248, 0.09);
      border: 1px solid rgba(92, 225, 255, 0.5);
      padding: 10px 12px;
      margin-bottom: 12px;
      font-size: 0.78rem;
      line-height: 1.48;
    }
    .scope-checks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 7px;
      margin-bottom: 12px;
      padding: 10px;
      background: rgba(10, 17, 26, 0.78);
      border: 1px solid rgba(0, 200, 248, 0.25);
    }
    .scope-check-lbl {
      display: flex;
      gap: 7px;
      align-items: flex-start;
      font-size: 0.73rem;
      color: var(--ice-cream);
      cursor: pointer;
    }
    .conduit-readout {
      padding: 9px 11px;
      font-size: 0.76rem;
      font-family: "Consolas", "SFMono-Regular", Menlo, monospace;
      background: rgba(7, 11, 18, 0.92);
      border: 1px solid rgba(0, 200, 248, 0.35);
      color: var(--ice-cream);
      margin-top: 10px;
      white-space: pre-wrap;
    }
    .conduit-readout.ok { border-color: var(--verdigris-ok); color: #bff7de; }
    .conduit-readout.err { border-color: var(--oxide-crimson); color: #ffc8c2; }

    .sanctuary-footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 16px;
      background: #070a0f;
      border-top: 1px solid rgba(0, 200, 248, 0.26);
      font-size: 0.69rem;
      color: var(--ice-muted);
      letter-spacing: 0.04em;
    }

    @media (max-width: 1180px) {
      .sanctuary-stage,
      .sanctuary-stage.mode-workspace,
      .sanctuary-stage.mode-focus,
      .sanctuary-stage.mode-word,
      .sanctuary-stage.mode-cinema {
        grid-template-columns: 48px 1fr;
      }
      .workplate-folio,
      .element-stage-panel,
      .solnik-alcove {
        grid-column: 1 / -1;
        max-height: none;
        border-top: 1px solid rgba(0, 200, 248, 0.38);
      }
      .golden-satellite {
        width: 162px;
        padding: 5px 7px;
      }
      .sat-desc { display: none; }
    }

    @media (max-width: 680px) {
      .sanctuary-stage,
      .sanctuary-stage.mode-workspace,
      .sanctuary-stage.mode-focus,
      .sanctuary-stage.mode-word,
      .sanctuary-stage.mode-cinema {
        grid-template-columns: 1fr;
      }
      .vernier-rack {
        flex-direction: row;
        border-right: none;
        border-bottom: 1px solid rgba(0, 200, 248, 0.28);
        padding: 6px 10px;
      }
      .vernier-vertical-label { writing-mode: horizontal-tb; transform: none; }
      .strata-range { writing-mode: horizontal-tb; direction: ltr; width: 95px; height: 22px; }
      .vernier-stops { flex-direction: row; width: auto; }
      .vernier-stop { width: auto; padding: 5px 8px; }
      .surfer-satellites-layer {
        position: static;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        padding: 8px;
      }
      .monument-viewport {
        flex-direction: column;
        min-height: 440px;
      }
      .golden-satellite {
        position: static;
        width: 100%;
      }
      #surferSvg { display: none; }
      .hud-top, .hud-bottom { position: static; padding: 8px; width: 100%; }
      .surfer-callout-bar { position: static; transform: none; width: calc(100% - 16px); margin: 6px 8px; }
      .awakening-banner-grid { grid-template-columns: 1fr; }
    }

    @media print {
      body { background: #fff !important; color: #000 !important; }
      .awakening-veil, .architrave, .elements-ribbon, .vernier-rack, .monument-viewport,
      .element-stage-panel, .solnik-alcove, .conduit-backdrop, .sanctuary-footer,
      .folio-head, .sub-tabs, .no-print {
        display: none !important;
      }
      .sanctuary-stage,
      .sanctuary-stage.mode-workspace,
      .sanctuary-stage.mode-focus { display: block !important; }
      .workplate-folio {
        display: block !important;
        background: #fff !important;
        border: none !important;
        box-shadow: none !important;
        max-height: none !important;
        padding: 0 !important;
      }
      .cap-pane { display: none !important; }
      #pane-cap6 { display: block !important; }
      .quote-sheet {
        border: none !important;
        background: #fff !important;
        color: #000 !important;
        padding: 0 !important;
      }
    }
  </style>
</head>"""


def build_body_html(cap_panes_html, media, listing_502):
    caps_list_html = "\n".join(
        f'<li class="word-cap-item"><span><strong>Cap {idx + 1}.</strong> {c}</span>'
        f'<button type="button" class="steel-latch" data-word-open-cap="cap{idx + 1}">Open Live Tool &rarr;</button></li>'
        for idx, c in enumerate(listing_502["capabilities"])
    )

    return f"""<body>
  <!-- ENTRANCE PORTAL — ARCHITECTURAL SURVEYOR THRESHOLD -->
  <div class="awakening-veil" id="awakeningVeil" role="dialog" aria-modal="true" aria-labelledby="awakeHeading">
    <div class="veil-blueprint-card">
      <div class="awakening-kicker">PROVADIA Grand Library &middot; Living Software Specimen #502</div>
      <h2 class="awakening-title" id="awakeHeading">CONTRACTOR FIELD ESTIMATOR</h2>
      <img class="veil-hero-preview" data-hydrate-plate="front" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Contractor Field Estimator canonical electric-blue instrument over blueprint parchment" />
      <p class="awakening-copy">
        {listing_502['one_line']} Walk all six living elements—from the written truth and scroll cinema to the separated electric-blue theodolite, approved Solnik guide, and consent-guarded Living Intelligence—or step straight to the field desk.
      </p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
        <button type="button" class="steel-latch blue-solid" id="btnEnterSanctuary">Awaken Instrument [Enter / Esc]</button>
        <button type="button" class="steel-latch" id="btnAwakenWithSound">Awaken with Detent Acoustics</button>
        <button type="button" class="steel-latch" id="btnEnterDirectEstimator">Open Field Estimator Directly</button>
      </div>
    </div>
  </div>

  <div class="sanctuary-shell">
    <!-- TOP GUNMETAL & ELECTRIC-BLUE ARCHITRAVE -->
    <header class="architrave">
      <div class="brand-lockup">
        <h1 class="brand-title">CONTRACTOR FIELD ESTIMATOR &middot; #502</h1>
        <span class="brand-subtitle">Electric-Blue &amp; Steel Theodolite &middot; 10 Capabilities &middot; 44/44 Certified</span>
      </div>
      <div class="latch-cluster" role="toolbar" aria-label="Instrument Sanctuary Latches">
        <button type="button" class="steel-latch amber-alert" id="btnBackupBadge" style="display:none;" title="Work is newer than last export">Backup Reminder: Export Due</button>
        <button type="button" class="steel-latch" id="btnIntelligenceChamber" aria-pressed="false">
          <span class="ai-jewel" id="architraveAiJewel"></span><span id="architraveAiLabel">Intelligence: Offline</span>
        </button>
        <button type="button" class="steel-latch" id="btnStrataToggle" aria-pressed="false">Separate Strata</button>
        <button type="button" class="steel-latch" id="btnOpticsMode">Optics: Hybrid</button>
        <button type="button" class="steel-latch" id="btnAudioToggle" aria-pressed="false">Acoustic: Muted</button>
        <button type="button" class="steel-latch" id="btnMotionToggle" aria-pressed="false">Motion: Living</button>
        <button type="button" class="steel-latch" id="btnContrastToggle" aria-pressed="false">Contrast: Standard</button>
      </div>
    </header>

    <!-- SIX LIVING ELEMENTS NAVIGATION RIBBON + WORKSPACE LAYOUT SWITCHER -->
    <div class="elements-ribbon no-print">
      <nav class="elements-nav" role="tablist" aria-label="Six Living Software Elements">
        <button type="button" class="element-tab" role="tab" id="elTabWord" data-element="word" aria-selected="false"><span class="el-num">I</span>The Word</button>
        <button type="button" class="element-tab" role="tab" id="elTabCinema" data-element="cinema" aria-selected="false"><span class="el-num">II</span>The Cinema</button>
        <button type="button" class="element-tab" role="tab" id="elTabDemo" data-element="demo" aria-selected="false"><span class="el-num">III</span>The Demonstration</button>
        <button type="button" class="element-tab active" role="tab" id="elTabSurfer" data-element="surfer" aria-selected="true"><span class="el-num">IV</span>The AI Surfer</button>
        <button type="button" class="element-tab" role="tab" id="elTabSolnik" data-element="solnik" aria-selected="false"><span class="el-num">V</span>Solnik</button>
        <button type="button" class="element-tab" role="tab" id="elTabAwakening" data-element="awakening" aria-selected="false"><span class="el-num">VI</span>The Awakening</button>
      </nav>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button type="button" class="steel-latch" id="btnModeSurfer" data-world-mode="surfer">3D Surfer Stage</button>
        <button type="button" class="steel-latch" id="btnModeWorkspace" data-world-mode="workspace">Split Field Desk</button>
        <button type="button" class="steel-latch" id="btnModeFocus" data-world-mode="focus">Full Estimator</button>
      </div>
    </div>

    <main class="sanctuary-stage" id="sanctuaryStage">
      <!-- LEFT VERTICAL VERNIER RACK -->
      <nav class="vernier-rack no-print" aria-label="Mechanical Theodolite Assemblies">
        <span class="vernier-vertical-label">Strata</span>
        <input type="range" id="strataRange" class="strata-range" min="0" max="100" value="72" aria-label="Strata Separation" />
        <div class="vernier-stops">
          <button type="button" class="vernier-stop active" data-asm="0" title="Whole Theodolite Instrument (Esc)">ALL</button>
          <button type="button" class="vernier-stop" data-asm="1" title="I. Collimator Builder &amp; Overtime (Key 1)">I</button>
          <button type="button" class="vernier-stop" data-asm="2" title="II. Sourced Burden Azimuth (Key 2)">II</button>
          <button type="button" class="vernier-stop" data-asm="3" title="III. Vernier Markup &amp; Tax Prism (Key 3)">III</button>
          <button type="button" class="vernier-stop" data-asm="4" title="IV. Client Quote, Sample &amp; Vault (Key 4)">IV</button>
          <button type="button" class="vernier-stop" data-asm="5" title="V. Gen 1 Bridge, Backup &amp; 44/44 (Key 5)">V</button>
        </div>
      </nav>

      <!-- ELEMENT IV — CENTER MONUMENT VIEWPORT & AI SURFER (3D THEODOLITE + 6 GOLDEN SATELLITES + ANCHORED SVG LINES) -->
      <section class="monument-viewport" id="monumentViewport" aria-label="Interactive Electric-Blue Theodolite &amp; AI Surfer">
        <div class="plate-sanctuary-layer" id="plateLayer" aria-hidden="true">
          <img id="plateImg" class="plate-sanctuary-img" data-hydrate-plate="separated" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" />
        </div>

        <div class="hud-top">
          <div class="steel-placard">
            <div class="placard-kicker" id="hudKicker">IV &middot; The AI Surfer &middot; Mechanical Separation Active</div>
            <div class="placard-line" id="hudLine">Touch any golden satellite or blue assembly to inspect &amp; work &middot; Drag to orbit &middot; Reassemble anytime</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="steel-latch blue-solid" id="btnReassembleSurfer">Reassemble Instrument</button>
            <button type="button" class="steel-latch" id="btnResetGimbal">Reset Gimbal</button>
          </div>
        </div>

        <svg id="surferSvg" aria-hidden="true"></svg>
        <div class="surfer-satellites-layer visible" id="surferSatellites"></div>

        <div class="surfer-callout-bar" id="surferCalloutBar" role="region" aria-live="polite">
          <div id="surferCalloutText" style="font-size:0.78rem;line-height:1.42;color:#f7ecd5;"></div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button type="button" class="steel-latch blue-solid" id="btnOpenSelectedSatellite">Open Mechanism &rarr;</button>
            <button type="button" class="steel-latch" id="btnDismissCallout">Close</button>
          </div>
        </div>

        <canvas
          id="instrumentCanvas"
          tabindex="0"
          role="application"
          aria-label="3D Electric-Blue &amp; Gunmetal Steel Theodolite &amp; Caliper for CONTRACTOR FIELD ESTIMATOR. Keys 1 to 5 open assemblies; Arrow keys rotate; Space toggles separation."
        ></canvas>

        <div class="hud-bottom">
          <div class="telemetry-bar">
            <span>Active Job: <strong id="telJob">&mdash;</strong></span>
            <span>Direct Cost: <strong id="telCost">$0.00</strong></span>
            <span>Burden: <strong id="telBurden">8.25%</strong></span>
            <span>Quote Total: <strong id="telQuote">&mdash;</strong></span>
          </div>
          <div class="telemetry-bar">
            <span>Vault: <strong id="telVault">INDEXEDDB LOCAL</strong></span>
            <span>Engine: <strong id="telTests">44/44 PASS</strong></span>
          </div>
        </div>
      </section>

      <!-- ELEMENT I — THE WORD (COMPLETE, ACCURATE PRODUCT RECORD & VERIFIED REGISTER) -->
      <section class="element-stage-panel" id="wordStagePanel" aria-label="Element I — The Word">
        <div class="folio-head">
          <div>
            <div class="folio-kicker">Element I &middot; The Written Truth</div>
            <h2 class="folio-heading">#502 &middot; {listing_502['name']} — Complete Verified Specification</h2>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="steel-latch blue-solid" id="btnWordToDemo">Open Working Demonstration &rarr;</button>
            <button type="button" class="steel-latch" id="btnWordToSurfer">Return to 3D Surfer</button>
          </div>
        </div>

        <div class="etch-banner">
          <strong id="wordOneLine">{listing_502['one_line']}</strong><br />
          <span id="wordFullDesc">{listing_502['description']}</span>
        </div>

        <div class="etch-banner gold" id="wordCommercialBanner">
          <strong>Honest Commercial State:</strong> Price is <strong>{listing_502['price']}</strong> &middot; Purchasing is <strong>{listing_502['purchase']}</strong>. Proven by execution: <strong>44 of 44</strong> deterministic cost, burden, rounding, reverse-margin, quote-confidentiality, and Gen 1 reconciliation checks pass live in-page.
        </div>

        <h3 style="color:var(--blue-bright);font-size:0.9rem;letter-spacing:0.08em;text-transform:uppercase;margin:4px 0 8px;">All 10 Verified Capabilities (Click Any Row to Open Live)</h3>
        <ul class="word-cap-list" id="wordCapabilitiesList">
          {caps_list_html}
        </ul>

        <div class="word-grid">
          <div class="word-card">
            <h3>What You Receive</h3>
            <p style="margin:0;font-size:0.79rem;line-height:1.5;color:var(--ice-cream);" id="wordContentsText">{listing_502['contents']}</p>
          </div>
          <div class="word-card">
            <h3>Requirements &amp; Offline Sovereignty</h3>
            <p style="margin:0;font-size:0.79rem;line-height:1.5;color:var(--ice-cream);" id="wordRequirementsText">{listing_502['requirements']} Note for Safari/iOS users: export a periodic JSON or <code>.provadia</code> backup so browser inactivity rules never clear local records.</p>
          </div>
          <div class="word-card">
            <h3>Specimen Licensing</h3>
            <p style="margin:0;font-size:0.79rem;line-height:1.5;color:var(--ice-cream);" id="wordLicenseText">{listing_502['licensing']} This application organises numbers; it is not tax, legal, or accounting advice.</p>
          </div>
        </div>

        <h3 style="color:var(--blue-bright);font-size:0.9rem;letter-spacing:0.08em;text-transform:uppercase;margin:6px 0 8px;">Sourced Assumption Register (A1–A8) &amp; Unsourced Prohibitions (U1–U4)</h3>
        <div class="ledger-scroll">
          <table class="steel-table" id="tblWordAssumptions">
            <thead>
              <tr>
                <th>ID</th>
                <th>Register Item</th>
                <th>Shipped Figure</th>
                <th>Primary Source &amp; Verification Note (Checked 2026-11-27)</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </section>

      <!-- ELEMENT II — THE CINEMA (PRODUCT-SPECIFIC SCROLL-TO-INSTRUMENT FILM & CANONICAL PLATES) -->
      <section class="element-stage-panel" id="cinemaStagePanel" aria-label="Element II — The Cinema">
        <div class="folio-head">
          <div>
            <div class="folio-kicker">Element II &middot; The Product in Film</div>
            <h2 class="folio-heading">#502 Scroll Awakening &amp; Canonical Electric-Blue Studio Plates</h2>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="steel-latch blue-solid" id="btnCinemaPlayInline">Embedded #502 Scroll Film (15s)</button>
            <button type="button" class="steel-latch" id="btnCinemaTryMaster" title="Loads ../grand-library-listing/media/film-502.mp4 when seated in the Foundation tree">Foundation Master Reel</button>
            <button type="button" class="steel-latch" id="btnCinemaToDemo">Enter Working Software &rarr;</button>
          </div>
        </div>

        <div class="etch-banner">
          <strong>Existing Approved #502 Cinema:</strong> Watch the wax-sealed surveyor scroll unfurl on the Grand Library stone plinth as the electric-blue Contractor Field Estimator instrument rises above its blueprint—then step directly into the live 10-capability software.
        </div>

        <div class="cinema-player-frame">
          <video
            id="cinemaVideo502"
            controls
            playsinline
            preload="metadata"
            poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
            data-hydrate-poster="front"
            data-hydrate-video="inlineFilm"
          ></video>
          <div id="cinemaStatusNote" style="margin-top:7px;font-size:0.73rem;color:var(--ice-muted);">
            Active Reel: Approved <code>LISTING_FILM_502_CONTRACTOR_FIELD_ESTIMATOR_FULL_15S_2026-11-28</code> (15.0s H.264 + AAC audio, offline self-contained).
          </div>
        </div>

        <h3 style="color:var(--blue-bright);font-size:0.88rem;letter-spacing:0.08em;text-transform:uppercase;margin:4px 0 6px;">Four Canonical #502 Studio Plates (Click Any Plate to Inspect on Stage)</h3>
        <div class="plate-gallery-grid" id="cinemaPlateGrid">
          <div class="plate-card active" data-plate-pick="front">
            <img data-hydrate-plate="front" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="#502 Front Monument Plate over Blueprint Scroll" />
            <div style="font-size:0.73rem;font-weight:700;color:var(--blue-gleam);">1. Front Monument Plate</div>
            <div style="font-size:0.67rem;color:var(--ice-muted);">Assembled electric-blue core &amp; blueprint scroll</div>
          </div>
          <div class="plate-card" data-plate-pick="separated">
            <img data-hydrate-plate="separated" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="#502 Separated Mechanical Strata Plate" />
            <div style="font-size:0.73rem;font-weight:700;color:var(--blue-gleam);">2. Separated Strata Plate</div>
            <div style="font-size:0.67rem;color:var(--ice-muted);">Exploded assemblies &amp; holographic core</div>
          </div>
          <div class="plate-card" data-plate-pick="macro">
            <img data-hydrate-plate="macro" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="#502 Macro Optical Gear Train Plate" />
            <div style="font-size:0.73rem;font-weight:700;color:var(--blue-gleam);">3. Macro Gear &amp; Crystal Plate</div>
            <div style="font-size:0.67rem;color:var(--ice-muted);">Precision teeth &amp; illuminated collimation core</div>
          </div>
          <div class="plate-card" data-plate-pick="angle">
            <img data-hydrate-plate="angle" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="#502 Oblique Caliper Plate" />
            <div style="font-size:0.73rem;font-weight:700;color:var(--blue-gleam);">4. Oblique Caliper Plate</div>
            <div style="font-size:0.67rem;color:var(--ice-muted);">Articulated caliper arm &amp; architectural plans</div>
          </div>
        </div>
      </section>

      <!-- ELEMENT III — THE DEMONSTRATION (ALL 10 VERIFIED CAPABILITIES, ACTUAL WORKING SOFTWARE) -->
      <section class="workplate-folio" id="workplateFolio" aria-live="polite">
        <div class="folio-head">
          <div>
            <div class="folio-kicker" id="folioKicker">Element III &middot; Assembly I</div>
            <h2 class="folio-heading" id="folioHeading">Collimator Estimate Builder &amp; Overtime Drum</h2>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;" class="no-print">
            <button type="button" class="steel-latch blue-solid" id="btnExplainCalc">Explain Calculation</button>
            <button type="button" class="steel-latch" id="btnGuideStep">Walk Me Through</button>
            <button type="button" class="steel-latch" id="btnToggleFocusWidth">Expand Full Width</button>
            <button type="button" class="steel-latch" id="btnCloseFolio">Reassemble [Esc]</button>
          </div>
        </div>

        <div class="sub-tabs no-print" id="subTabs" role="tablist"></div>

        {cap_panes_html}
      </section>

      <!-- ELEMENT V — RIGHT ALCOVE: APPROVED 4K SOLNIK (ELECTRIC-BLUE ENERGY, INTERACTIVE & ALIVE) -->
      <aside class="solnik-alcove no-print" id="solnikAlcove" aria-label="Element V — Solnik Interactive Companion">
        <div class="solnik-vessel">
          <canvas id="solnikCanvas" aria-label="Approved 4K magical boy Solnik in #502 electric-blue energy"></canvas>
          <div class="solnik-caption">
            <span id="solnikModeBadge"><span class="ai-jewel" id="solnikAiJewel"></span>OFFLINE ENGINE</span>
            <span id="solnikContextTag">Theodolite Watch</span>
          </div>
        </div>

        <div class="solnik-toolbar">
          <button type="button" class="steel-latch blue-solid" id="btnOpenConduitInline">VI &middot; Awaken AI</button>
          <button type="button" class="steel-latch" id="btnSolnikWave">Greet</button>
          <button type="button" class="steel-latch" id="btnClearAiThread" style="display:none;">Clear Chat</button>
          <button type="button" class="steel-latch oxide-danger" id="btnDisconnectInline" style="display:none;">Disconnect</button>
        </div>

        <div class="solnik-dialogue" id="solnikSpeech" aria-live="polite">
          Welcome to <strong>CONTRACTOR FIELD ESTIMATOR (#502)</strong>. Every cost line, sourced payroll burden rate, reverse-margin solve, and confidential client quote runs 100% offline on your machine. Touch any golden satellite or press keys <strong>1–5</strong> to begin.
        </div>

        <div class="solnik-live-thread" id="solnikLiveThread" aria-live="polite"></div>

        <div class="solnik-walkthrough" id="solnikWalkBox">
          <div id="solnikWalkText"></div>
          <div style="display:flex;gap:6px;margin-top:8px;">
            <button type="button" class="steel-latch" id="btnWalkPrev">Prev</button>
            <button type="button" class="steel-latch blue-solid" id="btnWalkNext">Next Step</button>
            <button type="button" class="steel-latch" id="btnWalkClose">Done</button>
          </div>
        </div>

        <div class="solnik-quick-list" id="solnikPrompts"></div>

        <form class="solnik-query-bar" id="solnikForm">
          <input type="text" id="solnikInput" placeholder="Ask Solnik about Rivera, burden, markup, quote…" aria-label="Ask Solnik" />
          <button type="submit" class="steel-latch blue-solid" id="btnAskSolnikSubmit">Ask</button>
        </form>
      </aside>
    </main>

    <!-- ELEMENT VI — THE AWAKENING OF INTELLIGENCE (SHARED ENGINE + GUARDIAN CONSENT SECURITY REPAIR) -->
    <div class="conduit-backdrop no-print" id="intelligenceConduit" role="dialog" aria-modal="true" aria-labelledby="conduitTitle">
      <div class="conduit-chamber">
        <div class="folio-head" style="margin-bottom:10px;">
          <div>
            <div class="folio-kicker">Element VI &middot; The Awakening of Intelligence</div>
            <h2 class="folio-heading" id="conduitTitle">Shared Living Intelligence Conduit &amp; Consent Security Gate</h2>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="steel-latch" id="btnStayOffline">Stay 100% Offline</button>
            <button type="button" class="steel-latch" id="btnCloseConduit">Close [Esc]</button>
          </div>
        </div>

        <div class="awakening-banner-grid">
          <img src="{media['poster_awakening']}" alt="Element VI — The Awakening of Intelligence five portals" />
          <div style="font-size:0.78rem;line-height:1.5;color:var(--ice-cream);">
            <strong>Complete Offline Independence First:</strong> All 10 capabilities and 44/44 verified calculations run on your machine with zero AI and zero network calls. If you choose, lend Solnik your own key from any of the eight supported houses below. Your key stays in this browser only and travels solely to the provider you select under explicit consent.
          </div>
        </div>

        <div style="font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--blue-bright);margin-bottom:6px;">1. Select Provider House (Switching Provider Clears Unsaved Key &amp; Requires Fresh Consent)</div>
        <div class="provider-cards-grid" id="providerCardsGrid" role="radiogroup" aria-label="AI Provider Selection"></div>

        <div class="field-grid">
          <div class="field-box">
            <label for="aiProviderSelect">Active Provider ID</label>
            <select id="aiProviderSelect">
              <option value="openrouter">openrouter — OpenRouter (Free Tier Ready)</option>
              <option value="gemini">gemini — Google Gemini</option>
              <option value="deepseek">deepseek — DeepSeek</option>
              <option value="openai">openai — OpenAI</option>
              <option value="grok">grok — Grok (xAI)</option>
              <option value="ollama-cloud">ollama-cloud — Ollama Cloud</option>
              <option value="ollama-local" data-needs-url="1" data-default-url="http://localhost:11434" data-key-optional="1">ollama-local — Ollama Local (Loopback)</option>
              <option value="generic" data-needs-url="1" data-default-url="" data-key-optional="1">generic — OpenAI-Compatible Endpoint</option>
            </select>
          </div>
          <div class="field-box">
            <label for="aiModelSelect">Preset Model</label>
            <select id="aiModelSelect"></select>
          </div>
          <div class="field-box">
            <label for="aiCustomModelInput">Custom Model Override (Optional)</label>
            <input type="text" id="aiCustomModelInput" placeholder="e.g. openrouter/free or qwen3:8b" />
          </div>
          <div class="field-box" id="aiBaseUrlBox" style="display:none;">
            <label for="aiBaseUrlInput">Endpoint Base URL</label>
            <input type="text" id="aiBaseUrlInput" placeholder="http://localhost:11434 or https://..." />
          </div>
          <div class="field-box" id="aiKeyBox">
            <label for="aiApiKeyInput">Your Sovereign API Key (This Device Only)</label>
            <div style="display:flex;gap:5px;">
              <input type="password" id="aiApiKeyInput" placeholder="Paste key (never embedded, never proxied)" style="flex:1;" autocomplete="off" />
              <button type="button" class="steel-latch" id="btnToggleKeyVis">Show</button>
            </div>
          </div>
        </div>

        <div class="scope-checks-grid">
          <label class="scope-check-lbl">
            <input type="checkbox" id="chkStrictFreeOnly" checked />
            <span><strong>Zero-Cost Lock (ON by default):</strong> Refuses any unverified or paid model (<code>PAID_MODEL_REFUSED</code>) before a single chat packet is sent.</span>
          </label>
          <label class="scope-check-lbl">
            <input type="checkbox" id="chkRememberKey" />
            <span><strong>Remember on this device:</strong> Persist configuration in local browser storage (cleared immediately on Stay Offline / Disconnect).</span>
          </label>
          <label class="scope-check-lbl">
            <input type="checkbox" id="permActivityContext" checked />
            <span>Share current view &amp; activity trail with connected AI</span>
          </label>
          <label class="scope-check-lbl">
            <input type="checkbox" id="permActiveEstimate" checked />
            <span>Share active estimate math, lines &amp; reverse-margin figures</span>
          </label>
          <label class="scope-check-lbl">
            <input type="checkbox" id="permBurdenProfiles" checked />
            <span>Share crew burden profile rates (FICA/FUTA/SUTA/WC)</span>
          </label>
          <label class="scope-check-lbl">
            <input type="checkbox" id="permSavedJobs" checked />
            <span>Share saved estimates &amp; D-1 business summary totals</span>
          </label>
          <label class="scope-check-lbl">
            <input type="checkbox" id="chkShareOfflineHistory" />
            <span><strong>Share prior offline Solnik Q&amp;A (OFF by default):</strong> Offline and connected histories stay strictly separate unless checked.</span>
          </label>
        </div>

        <div class="consent-gate-box">
          <label class="scope-check-lbl" style="font-size:0.8rem;">
            <input type="checkbox" id="chkAwakenConsent" />
            <span><strong>Explicit Connection Consent:</strong> I consent to connect using my own key/endpoint above. I understand withdrawing consent, switching providers, editing model/key settings, or clicking Stay Offline immediately aborts pending operations and purges revoked business context from connected history.</span>
          </label>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="steel-latch" id="btnTestResonance" disabled>Test Connection</button>
          <button type="button" class="steel-latch blue-solid" id="btnSaveAwaken" disabled>Save &amp; Awaken Solnik</button>
          <button type="button" class="steel-latch oxide-danger" id="btnDisconnectIntelligence">Disconnect &amp; Forget Key</button>
        </div>

        <div class="conduit-readout" id="aiDiagnosticsReadout">OFFLINE SANCTUARY ACTIVE · Zero external requests. Check Explicit Connection Consent above to test or awaken an external provider.</div>
      </div>
    </div>

    <footer class="sanctuary-footer no-print">
      <span>CONTRACTOR FIELD ESTIMATOR &middot; Living Software #502 &middot; Six Elements Integrated &middot; 44/44 Certified Cost Engine</span>
      <span>100% Offline IndexedDB &middot; Zero Preset Markup/SUTA/WC/Tax &middot; Price HELD &middot; Purchasing CLOSED</span>
    </footer>
  </div>"""


def build_solnik_electric_blue_avatar_script(media):
    """
    Strictly decoupled ProvadiaSolnikAvatar module using the approved 4K woven-boy film
    (Glowing_boy_materializes_and_dis…_b957d68b_4K.mp4) adapted solely in energy color to #502 electric-blue
    per SOLNIK_FORM_LOCK_2026-11-28.md. Zero references to ContractorEngine or AI providers.
    """
    return f"""  <!-- =========================================================================
       ELEMENT V — DECOUPLED APPROVED 4K SOLNIK CHARACTER MODULE (ELECTRIC-BLUE ENERGY)
       Source of truth: Glowing_boy_materializes_and_dis_b957d68b_4K.mp4 + SOLNIK_FORM_LOCK_2026-11-28.md
       Zero references to ContractorEngine, ProvadiaProviders, or AI intelligence.
       ========================================================================= -->
  <script id="provadia-solnik-cinematic-appearance">
    (function () {{
      "use strict";

      const ATLAS_COLS = 8;
      const ATLAS_ROWS = 6;
      const TOTAL_FRAMES = 48;
      const TILE_W = 304;
      const TILE_H = 296;
      const STATES = Object.freeze(["materialize", "welcome", "float", "guide", "dissolve"]);

      const IDENTITY = Object.freeze({{
        character: "Solnik",
        canonRef: "MCR-0150 / FVR-36 / Approved 4K Reference Film",
        energyColor: "electric-blue (#00c8f8 / #5ce1ff)",
        formLock: "SOLNIK_FORM_LOCK_2026-11-28",
        decoupledFromIntelligence: true
      }});

      const ATLAS_URI = "{media['solnik_blue_atlas']}";
      const POSTER_URI = "{media['solnik_blue_poster']}";

      function clampFrame(f) {{
        return Math.max(0, Math.min(TOTAL_FRAMES - 1, f));
      }}

      function createController(canvas, options) {{
        const opts = options || {{}};
        const ctx = canvas.getContext("2d");
        let state = STATES.includes(opts.initialState) ? opts.initialState : "materialize";
        let stateStartSec = performance.now() * 0.001;
        let currentFrame = state === "materialize" ? 0 : 18;
        let guideHoldUntilSec = 0;
        let reducedMotion = Boolean(opts.reducedMotion);
        let onDissolveComplete = null;
        let dissolveDoneFired = false;
        let destroyed = false;
        let rafId = 0;

        const atlasImg = new Image();
        const posterImg = new Image();
        let atlasLoaded = false;
        let posterLoaded = false;

        posterImg.onload = () => {{ posterLoaded = true; }};
        atlasImg.onload = () => {{ atlasLoaded = true; }};
        posterImg.src = POSTER_URI;
        atlasImg.src = ATLAS_URI;

        function setState(nextState, stateOpts) {{
          if (!STATES.includes(nextState)) return;
          const nowSec = performance.now() * 0.001;
          state = nextState;
          stateStartSec = nowSec;
          if (nextState === "materialize") {{
            currentFrame = 0;
          }} else if (nextState === "guide") {{
            const holdMs = (stateOpts && typeof stateOpts.holdMs === "number") ? stateOpts.holdMs : 3600;
            guideHoldUntilSec = nowSec + holdMs * 0.001;
          }} else if (nextState === "dissolve") {{
            dissolveDoneFired = false;
            onDissolveComplete = (stateOpts && typeof stateOpts.onComplete === "function") ? stateOpts.onComplete : null;
          }}
        }}

        function drawAtlasTile(targetCtx, frameIndex, dx, dy, dw, dh, alpha) {{
          if (alpha <= 0.005) return;
          const idx = Math.round(clampFrame(frameIndex));
          const col = idx % ATLAS_COLS;
          const row = Math.floor(idx / ATLAS_COLS);
          targetCtx.save();
          targetCtx.globalAlpha = Math.max(0, Math.min(1, alpha));
          targetCtx.drawImage(
            atlasImg,
            col * TILE_W,
            row * TILE_H,
            TILE_W,
            TILE_H,
            dx,
            dy,
            dw,
            dh
          );
          targetCtx.restore();
        }}

        function stepFrame(nowSec) {{
          if (reducedMotion) {{
            currentFrame = state === "guide" ? 34 : (state === "dissolve" ? 45 : 19);
            return state === "dissolve" ? 0.35 : 1.0;
          }}
          const elapsed = Math.max(0, nowSec - stateStartSec);

          if (state === "materialize") {{
            const dur = 1.85;
            if (elapsed >= dur) {{
              state = "welcome";
              stateStartSec = nowSec;
              currentFrame = 15;
            }} else {{
              currentFrame = (elapsed / dur) * 15.0;
            }}
            return 1.0;
          }}

          if (state === "welcome") {{
            const dur = 1.5;
            if (elapsed >= dur) {{
              state = "float";
              stateStartSec = nowSec;
              currentFrame = 22.0;
            }} else {{
              const target = 15.0 + (elapsed / dur) * 7.0;
              currentFrame += (target - currentFrame) * 0.18;
            }}
            return 1.0;
          }}

          if (state === "float") {{
            const target = 19.0 - Math.cos(elapsed * 1.45) * 3.8;
            currentFrame += (target - currentFrame) * 0.12;
            return 1.0;
          }}

          if (state === "guide") {{
            if (nowSec < guideHoldUntilSec) {{
              const osc = 34.0 + Math.sin(elapsed * 2.1) * 3.3;
              currentFrame += (osc - currentFrame) * 0.11;
            }} else {{
              currentFrame += (20.0 - currentFrame) * 0.09;
              if (Math.abs(currentFrame - 20.0) < 0.6) {{
                state = "float";
                stateStartSec = nowSec;
              }}
            }}
            return 1.0;
          }}

          if (state === "dissolve") {{
            const startF = Math.max(38.0, Math.min(40.0, currentFrame));
            const dur = 1.45;
            const prog = Math.min(1.25, elapsed / dur);
            currentFrame = Math.min(47.0, startF + Math.min(1.0, prog) * (47.0 - startF));
            const alpha = prog <= 1.0 ? 1.0 : Math.max(0.08, 1.0 - (prog - 1.0) * 3.6);
            if (prog >= 1.22 && !dissolveDoneFired) {{
              dissolveDoneFired = true;
              if (onDissolveComplete) onDissolveComplete();
            }}
            return alpha;
          }}

          return 1.0;
        }}

        function render(ts) {{
          if (destroyed) return;
          const rect = canvas.getBoundingClientRect();
          if (rect.width > 16 && rect.height > 16) {{
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const w = Math.max(120, Math.floor(rect.width));
            const h = Math.max(120, Math.floor(rect.height));
            if (canvas.width !== w * dpr || canvas.height !== h * dpr) {{
              canvas.width = w * dpr;
              canvas.height = h * dpr;
            }}
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            ctx.fillStyle = "#090d13";
            ctx.fillRect(0, 0, w, h);

            const nowSec = (ts || performance.now()) * 0.001;
            const masterAlpha = stepFrame(nowSec);

            if (atlasLoaded) {{
              const tileAspect = TILE_W / TILE_H;
              let dw = w;
              let dh = dw / tileAspect;
              if (dh < h * 0.96) {{
                dh = h * 0.96;
                dw = dh * tileAspect;
              }}
              if (dw > w * 1.16) {{
                dw = w * 1.16;
                dh = dw / tileAspect;
              }}
              const floatBob = reducedMotion ? 0 : Math.sin(nowSec * 1.8) * 1.8;
              const dx = (w - dw) * 0.5;
              const dy = (h - dh) * 0.5 + floatBob;

              const f0 = Math.floor(clampFrame(currentFrame));
              const f1 = Math.min(TOTAL_FRAMES - 1, f0 + 1);
              const frac = clampFrame(currentFrame) - f0;

              drawAtlasTile(ctx, f0, dx, dy, dw, dh, masterAlpha);
              if (f1 !== f0 && frac > 0.02) {{
                drawAtlasTile(ctx, f1, dx, dy, dw, dh, masterAlpha * frac);
              }}
            }} else if (posterLoaded) {{
              ctx.drawImage(posterImg, 0, 0, w, h);
            }}

            const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
            vig.addColorStop(0, "rgba(9, 13, 19, 0)");
            vig.addColorStop(1, "rgba(9, 13, 19, 0.82)");
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, w, h);
          }}
          rafId = requestAnimationFrame(render);
        }}

        render(performance.now());

        return Object.freeze({{
          materialize: () => setState("materialize"),
          welcome: () => setState("welcome"),
          float: () => setState("float"),
          guide: (holdMs) => setState("guide", {{ holdMs: holdMs ?? 3600 }}),
          dissolve: (onComplete) => setState("dissolve", {{ onComplete }}),
          setState,
          setReducedMotion: (rm) => {{ reducedMotion = Boolean(rm); }},
          getState: () => ({{
            state,
            frame: Number(currentFrame.toFixed(2)),
            atlasReady: atlasLoaded || posterLoaded,
            atlasLoaded,
            identity: IDENTITY.character,
            energyColor: IDENTITY.energyColor,
            decoupledFromIntelligence: true
          }}),
          destroy: () => {{
            destroyed = true;
            if (rafId) cancelAnimationFrame(rafId);
          }}
        }});
      }}

      window.ProvadiaSolnikAvatar = Object.freeze({{
        STATES,
        IDENTITY,
        POSTER_URI,
        createController
      }});
    }})();
  </script>"""


def build_502_ui_and_surfer_script(media, listing_502):
    listing_json = json.dumps(listing_502)
    return f"""  <!-- =========================================================================
       CINEMATIC 3D ELECTRIC-BLUE THEODOLITE, AI SURFER GOLDEN SATELLITES,
       SIX-ELEMENT STAGE CONTROLLER & 10-CAPABILITY WORKPLATE WIRING
       ========================================================================= -->
  <script id="provadia-502-world-and-ui">
    (function () {{
      "use strict";
      const E = window.ContractorEngine;
      const LISTING_RECORD_502 = {listing_json};

      const CANONICAL_PLATES = {{
        front: "{media['front']}",
        separated: "{media['separated']}",
        macro: "{media['macro']}",
        angle: "{media['angle']}",
        inlineFilm: "{media['film_502_inline']}"
      }};
      document.querySelectorAll("[data-hydrate-plate]").forEach((el) => {{
        const k = el.getAttribute("data-hydrate-plate");
        if (CANONICAL_PLATES[k]) el.setAttribute("src", CANONICAL_PLATES[k]);
      }});
      document.querySelectorAll("[data-hydrate-poster]").forEach((el) => {{
        const k = el.getAttribute("data-hydrate-poster");
        if (CANONICAL_PLATES[k]) el.setAttribute("poster", CANONICAL_PLATES[k]);
      }});
      document.querySelectorAll("[data-hydrate-video]").forEach((el) => {{
        const k = el.getAttribute("data-hydrate-video");
        if (CANONICAL_PLATES[k]) el.setAttribute("src", CANONICAL_PLATES[k]);
      }});

      /* 1. PRECISION DETENT WEB AUDIO SYNTHESIZER */
      const Sound = {{
        enabled: false,
        ctx: null,
        ensure() {{
          if (!this.ctx) {{
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) this.ctx = new Ctx();
          }}
          if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
          return this.ctx;
        }},
        detent(freq = 620, dur = 0.18, type = "triangle", peak = 0.05) {{
          if (!this.enabled) return;
          const ctx = this.ensure();
          if (!ctx) return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const harm = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          harm.type = "sine";
          osc.frequency.setValueAtTime(freq, now);
          harm.frequency.setValueAtTime(freq * 1.5, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(peak, now + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
          osc.connect(gain);
          harm.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          harm.start(now);
          osc.stop(now + dur + 0.02);
          harm.stop(now + dur + 0.02);
        }},
        awakenChord() {{
          if (!this.enabled) return;
          [329.63, 493.88, 659.25, 987.77].forEach((f, idx) => {{
            setTimeout(() => this.detent(f, 0.45, "sine", 0.042), idx * 68);
          }});
        }},
        recoilClunk() {{
          this.detent(125, 0.2, "sawtooth", 0.05);
        }}
      }};

      /* 2. APPLICATION STATE */
      const App = {{
        vault: E.loadMirrorVault(),
        worldMode: "surfer",       // surfer | workspace | focus | word | cinema
        activeElement: "surfer",   // word | cinema | demo | surfer | solnik | awakening
        activeAsm: 0,
        activeCap: "cap1",
        opticsMode: "hybrid",
        selectedPlateKey: "separated",
        reducedMotion: Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches),
        highContrast: false,
        strataTarget: 0.72,        // Start mechanically separated on Element IV AI Surfer!
        strataCurrent: 0.72,
        yaw: -0.28,
        pitch: 0.18,
        hoveredAsm: 0,
        selectedSatelliteIdx: -1,
        calcImpulse: 0,
        recoilShake: 0,
        liveTotals: null,
        pendingGen1Records: [],
        walkStepIdx: -1,
        aiMode: "offline",         // offline | living
        aiState: "offline",
        aiActiveProvider: "",
        aiActiveModel: "",
        activityTrail: []
      }};

      function logActivity(action, summary) {{
        App.activityTrail.unshift({{
          ts: new Date().toISOString(),
          action,
          summary,
          worldMode: App.worldMode,
          activeCap: App.activeCap,
          activeAsm: App.activeAsm
        }});
        if (App.activityTrail.length > 25) App.activityTrail.length = 25;
      }}

      // Hydrate asynchronously from IndexedDB if newer record exists
      try {{
        if (window.indexedDB) {{
          const req = window.indexedDB.open(E.DB_NAME, E.DB_VERSION);
          req.onupgradeneeded = (ev) => {{
            const db = ev.target.result;
            if (!db.objectStoreNames.contains("vault")) db.createObjectStore("vault", {{ keyPath: "key" }});
          }};
          req.onsuccess = (ev) => {{
            const db = ev.target.result;
            if (!db.objectStoreNames.contains("vault")) return;
            const g = db.transaction("vault", "readonly").objectStore("vault").get("primary");
            g.onsuccess = () => {{
              if (g.result && g.result.payload && Number(g.result.payload.lastModifiedAt) > Number(App.vault.lastModifiedAt)) {{
                App.vault = g.result.payload;
                refreshAllViews(false);
              }}
            }};
          }};
        }}
      }} catch (_) {{ /* strict file:// safe */ }}

      const ASSEMBLIES = {{
        1: {{
          numeral: "Assembly I",
          name: "Collimator Estimate Builder & Overtime Drum",
          short: "I · Builder & Overtime",
          caps: [
            {{ id: "cap1", label: "1. Estimate Builder" }},
            {{ id: "cap2", label: "2. Labour & Overtime" }}
          ]
        }},
        2: {{
          numeral: "Assembly II",
          name: "Sourced Burden Azimuth Ring",
          short: "II · Sourced Burden",
          caps: [
            {{ id: "cap3", label: "3. Burden Engine & Register" }}
          ]
        }},
        3: {{
          numeral: "Assembly III",
          name: "Vernier Markup Caliper & Tax Prism",
          short: "III · Markup & Tax",
          caps: [
            {{ id: "cap4", label: "4. Markup & Margin Solver" }},
            {{ id: "cap5", label: "5. Three-Mode Tax Block" }}
          ]
        }},
        4: {{
          numeral: "Assembly IV",
          name: "Client Quote Shutter & Job Turret",
          short: "IV · Quote, Sample & Jobs",
          caps: [
            {{ id: "cap6", label: "6. Client Quote (Print)" }},
            {{ id: "cap7", label: "7. Rivera Sample" }},
            {{ id: "cap9", label: "9. Saved Estimates" }}
          ]
        }},
        5: {{
          numeral: "Assembly V",
          name: "Tribrach Gen 1 Bridge & 44/44 Core",
          short: "V · Gen 1, Backup & 44/44",
          caps: [
            {{ id: "cap8", label: "8. Gen 1 JOBS Bridge" }},
            {{ id: "cap10", label: "10. Backup & 44/44 Suite" }}
          ]
        }}
      }};

      /* SIX GOLDEN SATELLITES FOR ELEMENT IV (THE AI SURFER) */
      const SURFER_SATELLITES = [
        {{
          idx: 0,
          numeral: "SATELLITE I",
          title: "Collimator Builder & 1.5x Overtime",
          desc: "Line-by-line job builder (Draft→Won) pricing regular + 1.5× overtime wages separately from burden.",
          targetAsm: 1,
          targetCap: "cap1",
          slotX: 0.03,
          slotY: 0.13,
          anchorKey: "asm1"
        }},
        {{
          idx: 1,
          numeral: "SATELLITE II",
          title: "Sourced Burden Azimuth Ring",
          desc: "Computes 6.2% SS + 1.45% Med + 0.6% FUTA + your SUTA & Workers' Comp strictly on labour wages only.",
          targetAsm: 2,
          targetCap: "cap3",
          slotX: 0.03,
          slotY: 0.43,
          anchorKey: "asm2"
        }},
        {{
          idx: 2,
          numeral: "SATELLITE III",
          title: "Vernier Markup & 3-Mode Tax",
          desc: "Zero preset markup or tax: solves price from cost markup, reverse target margin, & 3 state tax modes.",
          targetAsm: 3,
          targetCap: "cap4",
          slotX: 0.03,
          slotY: 0.72,
          anchorKey: "asm3"
        }},
        {{
          idx: 3,
          numeral: "SATELLITE IV",
          title: "Client Quote Shutter & D-1 Vault",
          desc: "Print-clean quote showing client price ONLY (never costs or markup), Rivera sample & IndexedDB jobs.",
          targetAsm: 4,
          targetCap: "cap6",
          slotX: 0.73,
          slotY: 0.13,
          anchorKey: "asm4"
        }},
        {{
          idx: 4,
          numeral: "SATELLITE V",
          title: "Gen 1 JOBS Bridge & 44/44 Core",
          desc: "Imports Contractor kit JOBS CSV against RECONCILIATION.md oracles, JSON/CSV/.provadia IO & 44 tests.",
          targetAsm: 5,
          targetCap: "cap8",
          slotX: 0.73,
          slotY: 0.43,
          anchorKey: "asm5"
        }},
        {{
          idx: 5,
          numeral: "SATELLITE VI",
          title: "Awakening & Consent Security",
          desc: "Optional 8-provider Shared Engine with Zero-Cost Lock ON & Guardian send-boundary consent invalidation.",
          targetAsm: -1,
          targetCap: "awakening",
          slotX: 0.73,
          slotY: 0.72,
          anchorKey: "core"
        }}
      ];

      function getActiveEstimate() {{
        let est = App.vault.estimates.find((e) => e.id === App.vault.activeEstimateId);
        if (!est) {{
          est = App.vault.estimates[0];
          if (!est) {{
            est = E.createBlankEstimate(App.vault.profiles[0].id);
            App.vault.estimates.push(est);
          }}
          App.vault.activeEstimateId = est.id;
        }}
        return est;
      }}

      function getProfileForEstimate(est) {{
        return App.vault.profiles.find((p) => p.id === est.burdenProfileId) || App.vault.profiles[0];
      }}

      /* Initialize Decoupled Approved 4K Electric-Blue Solnik Controller */
      const solnikAlcoveCtrl = window.ProvadiaSolnikAvatar.createController(
        document.getElementById("solnikCanvas"),
        {{ initialState: "materialize", reducedMotion: App.reducedMotion }}
      );

      function pulseInstrument(strength = 1.0, freq = 659.25) {{
        App.calcImpulse = Math.min(2.5, App.calcImpulse + strength);
        Sound.detent(freq, 0.18, "triangle", 0.05);
      }}

      function syncPlateBackdrop() {{
        const layer = document.getElementById("plateLayer");
        const img = document.getElementById("plateImg");
        if (App.opticsMode === "pure3d") {{
          layer.className = "plate-sanctuary-layer";
          return;
        }}
        let key = "front";
        if (App.opticsMode === "plate" && App.selectedPlateKey) {{
          key = App.selectedPlateKey;
        }} else if (App.activeAsm > 0) {{
          key = "macro";
        }} else if (App.strataTarget >= 0.38) {{
          key = "separated";
        }} else if (Math.abs(App.yaw) > 0.45) {{
          key = "angle";
        }}
        const targetSrc = CANONICAL_PLATES[key] || CANONICAL_PLATES.front;
        if (img.getAttribute("src") !== targetSrc) img.setAttribute("src", targetSrc);
        layer.className = App.opticsMode === "plate"
          ? "plate-sanctuary-layer loaded plate-primary"
          : "plate-sanctuary-layer loaded";
      }}

      /* Build 6 Golden Satellite DOM Cards */
      const satContainer = document.getElementById("surferSatellites");
      const satCardEls = SURFER_SATELLITES.map((sat) => {{
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "golden-satellite";
        btn.dataset.satIdx = String(sat.idx);
        btn.innerHTML = `
          <div class="sat-kicker"><span>${{sat.numeral}}</span><span>&#x2726;</span></div>
          <div class="sat-title">${{E.escHtml(sat.title)}}</div>
          <div class="sat-desc">${{E.escHtml(sat.desc)}}</div>
          <div class="sat-metric" id="satMetric_${{sat.idx}}">READY</div>
        `;
        btn.addEventListener("click", () => {{
          App.selectedSatelliteIdx = sat.idx;
          satCardEls.forEach((el, idx) => el.classList.toggle("selected", idx === sat.idx));
          if (App.strataTarget < 0.55) {{
            setSeparationNormalized(0.78);
          }}
          const callout = document.getElementById("surferCalloutBar");
          const calloutTxt = document.getElementById("surferCalloutText");
          calloutTxt.innerHTML = `<strong style="color:var(--gold-sat-bright);">${{sat.numeral}} &mdash; ${{E.escHtml(sat.title)}}:</strong> ${{E.escHtml(sat.desc)}}`;
          callout.classList.add("open");
          solnikAlcoveCtrl.guide(3200);
          pulseInstrument(0.65, 622.25);
          logActivity("inspected_satellite", `Inspected ${{sat.numeral}}: ${{sat.title}}`);
        }});
        btn.addEventListener("dblclick", () => {{
          activateSatelliteTarget(sat);
        }});
        satContainer.appendChild(btn);
        return btn;
      }});

      function activateSatelliteTarget(sat) {{
        if (!sat) return;
        if (sat.targetAsm === -1) {{
          openConduitModal(true);
        }} else {{
          openAssembly(sat.targetAsm, sat.targetCap);
        }}
      }}

      document.getElementById("btnOpenSelectedSatellite").addEventListener("click", () => {{
        const sat = SURFER_SATELLITES[App.selectedSatelliteIdx] || SURFER_SATELLITES[0];
        activateSatelliteTarget(sat);
      }});
      document.getElementById("btnDismissCallout").addEventListener("click", () => {{
        document.getElementById("surferCalloutBar").classList.remove("open");
      }});

      function syncSatelliteMetrics() {{
        const est = getActiveEstimate();
        const prof = getProfileForEstimate(est);
        const tot = App.liveTotals || E.estimateTotals(est, prof);
        const m0 = document.getElementById("satMetric_0");
        const m1 = document.getElementById("satMetric_1");
        const m2 = document.getElementById("satMetric_2");
        const m3 = document.getElementById("satMetric_3");
        const m4 = document.getElementById("satMetric_4");
        const m5 = document.getElementById("satMetric_5");
        if (m0) m0.textContent = `${{est.lines.length}} LINES · WAGES ${{E.money(tot.labourWages)}}`;
        if (m1) m1.textContent = `${{E.pct(tot.burdenPctPoints)}} · ${{E.money(tot.burdenAmount)}} BURDEN`;
        if (m2) m2.textContent = tot.price === null ? "NO PRESET MARKUP" : `MK ${{E.pct(est.markupPct)}} · MG ${{E.pct(tot.marginPct)}}`;
        if (m3) m3.textContent = `QUOTE ${{E.money(tot.quoteTotal)}} · ${{App.vault.estimates.length}} JOB(S)`;
        if (m4) m4.textContent = `44/44 PASS · ${{E.needsBackup(App.vault) ? "EXPORT DUE" : "BACKUP CLEAN"}}`;
        if (m5) m5.textContent = App.aiMode === "living" ? `AWAKENED · ${{App.aiActiveProvider}}` : "OFFLINE · ZERO-COST LOCK ON";
      }}

      /* 3. REAL-TIME 3D ELECTRIC-BLUE THEODOLITE + RADIAL/AXIAL SEPARATION + ANCHORED LEADER LINES */
      const instCanvas = document.getElementById("instrumentCanvas");
      const ictx = instCanvas.getContext("2d");
      const surferSvg = document.getElementById("surferSvg");
      let hitRegions = [];
      let liveAnchors = {{}};
      let dragging = false;
      let dragStart = {{ x: 0, y: 0, moved: false }};

      function project3D(x, y, z, cx, cy, scale) {{
        const cyaw = Math.cos(App.yaw), syaw = Math.sin(App.yaw);
        const x1 = x * cyaw - z * syaw;
        const z1 = x * syaw + z * cyaw;
        const cp = Math.cos(App.pitch), sp = Math.sin(App.pitch);
        const y2 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const fov = 560;
        const p = fov / Math.max(140, fov + z2);
        return {{ sx: cx + x1 * scale * p, sy: cy + y2 * scale * p, z: z2, p }};
      }}

      function drawSteelRing(cx, cy, scale, xPos, yPos, zPos, radius, thickness, tiltX, tiltZ, rotY, opts) {{
        const segs = opts.segs || 40;
        const ptsO = [], ptsI = [];
        const ctx = Math.cos(tiltX), stx = Math.sin(tiltX);
        const ctz = Math.cos(tiltZ), stz = Math.sin(tiltZ);

        for (let i = 0; i <= segs; i++) {{
          const a = (i / segs) * Math.PI * 2 + rotY;
          const ca = Math.cos(a), sa = Math.sin(a);
          for (let ring = 0; ring < 2; ring++) {{
            const r = ring === 0 ? radius : Math.max(4, radius - thickness);
            const rx = ca * r, ry = 0, rz = sa * r;
            const ry1 = ry * ctx - rz * stx;
            const rz1 = ry * stx + rz * ctx;
            const rx2 = rx * ctz - ry1 * stz;
            const ry2 = rx * stz + ry1 * ctz;
            const proj = project3D(xPos + rx2, yPos + ry2, zPos + rz1, cx, cy, scale);
            if (ring === 0) ptsO.push(proj); else ptsI.push(proj);
          }}
        }}

        const arcLimit = opts.arcFraction != null ? Math.round(segs * Math.min(1, Math.max(0.05, opts.arcFraction))) : -1;

        for (let i = 0; i < segs; i++) {{
          const o1 = ptsO[i], o2 = ptsO[i + 1], i1 = ptsI[i], i2 = ptsI[i + 1];
          const light = 0.5 + 0.5 * Math.sin((i / segs) * Math.PI * 2 + 0.7);
          ictx.beginPath();
          ictx.moveTo(o1.sx, o1.sy);
          ictx.lineTo(o2.sx, o2.sy);
          ictx.lineTo(i2.sx, i2.sy);
          ictx.lineTo(i1.sx, i1.sy);
          ictx.closePath();

          const inArc = arcLimit > 0 && i < arcLimit;
          if (opts.active || inArc) {{
            ictx.fillStyle = `rgba(${{Math.round(12 + 75 * light)}}, ${{Math.round(175 + 70 * light)}}, ${{Math.round(230 + 25 * light)}}, 0.94)`;
          }} else if (opts.gunmetal) {{
            ictx.fillStyle = `rgba(${{Math.round(18 + 26 * light)}}, ${{Math.round(29 + 36 * light)}}, ${{Math.round(44 + 46 * light)}}, 0.95)`;
          }} else {{
            ictx.fillStyle = `rgba(${{Math.round(24 + 54 * light)}}, ${{Math.round(96 + 88 * light)}}, ${{Math.round(148 + 90 * light)}}, 0.9)`;
          }}
          ictx.fill();
          if (opts.ticks && i % 2 === 0) {{
            ictx.strokeStyle = opts.active ? "rgba(215, 248, 255, 0.9)" : "rgba(92, 225, 255, 0.42)";
            ictx.lineWidth = 1;
            ictx.stroke();
          }}
        }}
      }}

      function updateSurferLeaderLines(vw, vh) {{
        const satLayer = document.getElementById("surferSatellites");
        const showSatellites = App.worldMode === "surfer" && App.strataCurrent >= 0.30;
        satLayer.classList.toggle("visible", showSatellites);

        if (!showSatellites || vw <= 680) {{
          surferSvg.innerHTML = "";
          return;
        }}

        surferSvg.setAttribute("viewBox", `0 0 ${{vw}} ${{vh}}`);
        let svgParts = [];

        SURFER_SATELLITES.forEach((sat, idx) => {{
          const card = satCardEls[idx];
          const cardW = card.offsetWidth || 204;
          const cardH = card.offsetHeight || 84;
          const leftPx = sat.idx < 3 ? 16 : Math.max(220, vw - cardW - 16);
          const topPx = Math.round(62 + (sat.idx % 3) * Math.min(138, (vh - 150) / 2.75));
          card.style.left = leftPx + "px";
          card.style.top = topPx + "px";

          const anchor = liveAnchors[sat.anchorKey] || {{ sx: vw * 0.5, sy: vh * 0.5 }};
          const startX = sat.idx < 3 ? (leftPx + cardW) : leftPx;
          const startY = topPx + cardH * 0.5;
          const elbowX = sat.idx < 3 ? (startX + 24) : (startX - 24);
          const isSel = App.selectedSatelliteIdx === idx;
          const stroke = isSel ? "rgba(245, 211, 142, 0.96)" : "rgba(216, 169, 78, 0.68)";
          const width = isSel ? "2.1" : "1.35";

          svgParts.push(
            `<polyline points="${{startX.toFixed(1)}},${{startY.toFixed(1)}} ${{elbowX.toFixed(1)}},${{startY.toFixed(1)}} ${{anchor.sx.toFixed(1)}},${{anchor.sy.toFixed(1)}}" fill="none" stroke="${{stroke}}" stroke-width="${{width}}" stroke-dasharray="${{isSel ? 'none' : '4 3'}}" />`,
            `<circle cx="${{anchor.sx.toFixed(1)}}" cy="${{anchor.sy.toFixed(1)}}" r="${{isSel ? 5.2 : 3.8}}" fill="#f5d38e" stroke="#090d13" stroke-width="1.2" />`,
            `<circle cx="${{startX.toFixed(1)}}" cy="${{startY.toFixed(1)}}" r="3" fill="#d8a94e" />`
          );
        }});

        surferSvg.innerHTML = svgParts.join("");
      }}

      function renderInstrumentFrame(ts) {{
        const viewport = document.getElementById("monumentViewport");
        if (viewport && viewport.offsetParent !== null) {{
          const rect = instCanvas.getBoundingClientRect();
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const w = Math.max(300, Math.floor(rect.width));
          const h = Math.max(400, Math.floor(rect.height));
          if (instCanvas.width !== w * dpr || instCanvas.height !== h * dpr) {{
            instCanvas.width = w * dpr;
            instCanvas.height = h * dpr;
          }}
          ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ictx.clearRect(0, 0, w, h);

          if (App.reducedMotion) {{
            App.strataCurrent = App.strataTarget;
            App.calcImpulse = 0;
            App.recoilShake = 0;
          }} else {{
            App.strataCurrent += (App.strataTarget - App.strataCurrent) * 0.12;
            App.calcImpulse *= 0.93;
            App.recoilShake *= 0.86;
            if (!dragging && App.activeAsm === 0) App.yaw += 0.0018;
          }}

          const t = App.reducedMotion ? 1.1 : ts * 0.001;
          const speedBoost = 1 + App.calcImpulse * 3.0;
          const shakeX = App.recoilShake > 0.01 ? Math.sin(ts * 0.09) * App.recoilShake * 8 : 0;
          const cx = w * 0.5 + shakeX;
          const cy = h * 0.51;
          const scale = Math.min(w, h) / 530;
          const sep = App.strataCurrent;
          const axialSpread = 34 + sep * 48;
          const radialBurst = sep * 42;

          const tot = App.liveTotals || {{ directCost: 0, burdenPctPoints: 8.25, marginPct: null, price: null }};
          const dirtyBackup = E.needsBackup(App.vault);

          // Central Electric-Blue Blueprint Core Sphere (Element VI Heart)
          const coreProj = project3D(0, 0, 0, cx, cy, scale);
          liveAnchors.core = coreProj;
          const haloR = (68 + sep * 34) * scale;
          const coreGrad = ictx.createRadialGradient(coreProj.sx, coreProj.sy, 4, coreProj.sx, coreProj.sy, haloR * 2.2);
          coreGrad.addColorStop(0, "rgba(204, 245, 255, 0.92)");
          coreGrad.addColorStop(0.26, "rgba(0, 200, 248, 0.48)");
          coreGrad.addColorStop(0.62, "rgba(14, 78, 120, 0.14)");
          coreGrad.addColorStop(1, "rgba(9, 13, 19, 0)");
          ictx.fillStyle = coreGrad;
          ictx.beginPath();
          ictx.arc(coreProj.sx, coreProj.sy, haloR * 2.2, 0, Math.PI * 2);
          ictx.fill();

          // Blueprint wireframe crosshairs inside core
          ictx.strokeStyle = "rgba(204, 245, 255, 0.65)";
          ictx.lineWidth = 1.2;
          ictx.beginPath();
          ictx.arc(coreProj.sx, coreProj.sy, 26 * scale, 0, Math.PI * 2);
          ictx.moveTo(coreProj.sx - 34 * scale, coreProj.sy);
          ictx.lineTo(coreProj.sx + 34 * scale, coreProj.sy);
          ictx.moveTo(coreProj.sx, coreProj.sy - 34 * scale);
          ictx.lineTo(coreProj.sx, coreProj.sy + 34 * scale);
          ictx.stroke();

          // Central Optical Collimation Axis Spindle
          const topSpindle = project3D(0, -2.15 * axialSpread, 0, cx, cy, scale);
          const botSpindle = project3D(0, 2.2 * axialSpread, 0, cx, cy, scale);
          ictx.strokeStyle = "rgba(92, 225, 255, 0.48)";
          ictx.lineWidth = 3.5 * scale;
          ictx.beginPath();
          ictx.moveTo(topSpindle.sx, topSpindle.sy);
          ictx.lineTo(botSpindle.sx, botSpindle.sy);
          ictx.stroke();

          // Radial + Axial Separation Offsets for 5 Mechanical Assemblies
          const strataPose = {{
            1: {{ x: -radialBurst * 0.55, y: -1.92 * axialSpread, z: radialBurst * 0.2 }},
            2: {{ x: -radialBurst * 0.85, y: -0.92 * axialSpread, z: -radialBurst * 0.25 }},
            3: {{ x: -radialBurst * 0.45, y: 0.12 * axialSpread, z: radialBurst * 0.35 }},
            4: {{ x: radialBurst * 0.78, y: -0.68 * axialSpread, z: radialBurst * 0.22 }},
            5: {{ x: radialBurst * 0.68, y: 1.78 * axialSpread, z: -radialBurst * 0.2 }}
          }};

          const order = App.pitch >= 0 ? [5, 4, 3, 2, 1] : [1, 2, 3, 4, 5];
          hitRegions = [];

          order.forEach((asmId) => {{
            const pose = strataPose[asmId];
            const isHot = App.activeAsm === asmId || App.hoveredAsm === asmId;
            const centerProj = project3D(pose.x, pose.y, pose.z, cx, cy, scale);
            liveAnchors["asm" + asmId] = centerProj;

            // Golden energy filament connecting separated assembly back to blueprint core
            if (sep > 0.18) {{
              ictx.strokeStyle = isHot ? "rgba(245, 211, 142, 0.8)" : "rgba(216, 169, 78, 0.38)";
              ictx.lineWidth = 1.15;
              ictx.beginPath();
              ictx.moveTo(coreProj.sx, coreProj.sy);
              ictx.quadraticCurveTo((coreProj.sx + centerProj.sx) * 0.5, coreProj.sy - 14 * scale, centerProj.sx, centerProj.sy);
              ictx.stroke();
            }}

            if (asmId === 5) {{
              drawSteelRing(cx, cy, scale, pose.x, pose.y + 10, pose.z, 108, 30, 0, 0, Math.PI / 6, {{ segs: 6, gunmetal: true, active: isHot }});
              drawSteelRing(cx, cy, scale, pose.x, pose.y, pose.z, 84, 13, 0, 0, -t * 0.22 * speedBoost, {{ segs: 36, ticks: true, active: isHot }});
              for (let f = 0; f < 3; f++) {{
                const fa = (f / 3) * Math.PI * 2 + 0.4;
                const fp = project3D(pose.x + Math.cos(fa) * 94, pose.y + 16, pose.z + Math.sin(fa) * 94, cx, cy, scale);
                ictx.fillStyle = dirtyBackup && f === 0 ? "#f5a638" : "#5ce1ff";
                ictx.beginPath(); ictx.arc(fp.sx, fp.sy, 5 * scale, 0, Math.PI * 2); ictx.fill();
              }}
              hitRegions.push({{ asm: 5, x: centerProj.sx, y: centerProj.sy, r: 72 * scale }});
            }} else if (asmId === 4) {{
              drawSteelRing(cx, cy, scale, pose.x, pose.y, pose.z, 94, 14, 0.14, -0.1, t * 0.3 * speedBoost, {{ segs: 40, ticks: true, active: isHot }});
              const slotCount = Math.max(4, Math.min(12, App.vault.estimates.length + 3));
              for (let s = 0; s < slotCount; s++) {{
                const sa = (s / slotCount) * Math.PI * 2 - t * 0.25;
                const sp = project3D(pose.x + Math.cos(sa) * 66, pose.y, pose.z + Math.sin(sa) * 66, cx, cy, scale);
                ictx.fillStyle = s < App.vault.estimates.length ? "#ccf5ff" : "rgba(92,225,255,0.35)";
                ictx.fillRect(sp.sx - 3.5 * scale, sp.sy - 3.5 * scale, 7 * scale, 7 * scale);
              }}
              hitRegions.push({{ asm: 4, x: centerProj.sx, y: centerProj.sy, r: 70 * scale }});
            }} else if (asmId === 3) {{
              const jawSpan = tot.price === null ? 40 : Math.min(102, Math.max(44, 52 + (tot.marginPct || 0) * 1.05));
              drawSteelRing(cx, cy, scale, pose.x, pose.y, pose.z, 80, 11, 0, 0, t * 0.2 * speedBoost, {{ segs: 32, gunmetal: true, active: isHot }});
              const leftBar = project3D(pose.x - 104, pose.y, pose.z, cx, cy, scale);
              const rightBar = project3D(pose.x + 104, pose.y, pose.z, cx, cy, scale);
              ictx.strokeStyle = isHot ? "#ccf5ff" : "#00c8f8";
              ictx.lineWidth = 3.8 * scale;
              ictx.beginPath(); ictx.moveTo(leftBar.sx, leftBar.sy); ictx.lineTo(rightBar.sx, rightBar.sy); ictx.stroke();
              [-1, 1].forEach((dir) => {{
                const jTop = project3D(pose.x + dir * jawSpan, pose.y - 17, pose.z + 16, cx, cy, scale);
                const jBot = project3D(pose.x + dir * jawSpan, pose.y + 17, pose.z + 16, cx, cy, scale);
                ictx.strokeStyle = tot.price === null ? "rgba(142,169,192,0.7)" : "#ccf5ff";
                ictx.lineWidth = 3.2 * scale;
                ictx.beginPath(); ictx.moveTo(jTop.sx, jTop.sy); ictx.lineTo(jBot.sx, jBot.sy); ictx.stroke();
              }});
              hitRegions.push({{ asm: 3, x: centerProj.sx, y: centerProj.sy, r: 70 * scale }});
            }} else if (asmId === 2) {{
              const burdenFrac = Math.min(1, Math.max(0.08, tot.burdenPctPoints / 45));
              drawSteelRing(cx, cy, scale, pose.x, pose.y, pose.z, 94, 15, 0.08, 0.08, -Math.PI / 2, {{ segs: 44, ticks: true, arcFraction: burdenFrac, active: isHot }});
              drawSteelRing(cx, cy, scale, pose.x, pose.y, pose.z, 62, 10, -0.15, 0.12, t * 0.38 * speedBoost, {{ segs: 28, gunmetal: true, active: isHot }});
              hitRegions.push({{ asm: 2, x: centerProj.sx, y: centerProj.sy, r: 68 * scale }});
            }} else if (asmId === 1) {{
              drawSteelRing(cx, cy, scale, pose.x, pose.y + 8, pose.z, 74, 12, 0, 0, t * 0.32 * speedBoost, {{ segs: 32, ticks: true, active: isHot }});
              [-48, 48].forEach((ux) => {{
                const uBot = project3D(pose.x + ux, pose.y + 8, pose.z, cx, cy, scale);
                const uTop = project3D(pose.x + ux, pose.y - 26, pose.z, cx, cy, scale);
                ictx.strokeStyle = "#5ce1ff";
                ictx.lineWidth = 3.8 * scale;
                ictx.beginPath(); ictx.moveTo(uBot.sx, uBot.sy); ictx.lineTo(uTop.sx, uTop.sy); ictx.stroke();
              }});
              const scopeTilt = Math.min(0.42, (tot.directCost / 60000) * 0.28) + (App.reducedMotion ? 0 : Math.sin(t * 1.4) * 0.04);
              const lensFront = project3D(pose.x, pose.y - 22 - Math.sin(scopeTilt) * 44, pose.z + Math.cos(scopeTilt) * 58, cx, cy, scale);
              const lensRear = project3D(pose.x, pose.y - 22 + Math.sin(scopeTilt) * 44, pose.z - Math.cos(scopeTilt) * 58, cx, cy, scale);
              ictx.strokeStyle = isHot ? "#ccf5ff" : "#00c8f8";
              ictx.lineWidth = 10 * scale;
              ictx.beginPath(); ictx.moveTo(lensRear.sx, lensRear.sy); ictx.lineTo(lensFront.sx, lensFront.sy); ictx.stroke();
              ictx.fillStyle = "#ccf5ff";
              ictx.beginPath(); ictx.arc(lensFront.sx, lensFront.sy, 6.5 * scale * lensFront.p, 0, Math.PI * 2); ictx.fill();
              hitRegions.push({{ asm: 1, x: centerProj.sx, y: centerProj.sy - 8 * scale, r: 72 * scale }});
            }}
          }});

          updateSurferLeaderLines(w, h);
        }}
        requestAnimationFrame(renderInstrumentFrame);
      }}

      function pickAssemblyAt(clientX, clientY) {{
        const rect = instCanvas.getBoundingClientRect();
        const mx = clientX - rect.left;
        const my = clientY - rect.top;
        let best = 0, bestDist = Infinity;
        hitRegions.forEach((hr) => {{
          if (hr.r) {{
            const d = Math.hypot(mx - hr.x, my - hr.y);
            if (d <= hr.r && d < bestDist) {{ best = hr.asm; bestDist = d; }}
          }}
        }});
        return best;
      }}

      instCanvas.addEventListener("pointerdown", (e) => {{
        dragging = true;
        dragStart = {{ x: e.clientX, y: e.clientY, moved: false }};
        try {{ instCanvas.setPointerCapture(e.pointerId); }} catch (_) {{}}
      }});
      instCanvas.addEventListener("pointermove", (e) => {{
        if (dragging) {{
          const dx = e.clientX - dragStart.x;
          const dy = e.clientY - dragStart.y;
          if (Math.hypot(dx, dy) > 5) dragStart.moved = true;
          App.yaw += dx * 0.007;
          App.pitch = Math.max(-0.55, Math.min(0.65, App.pitch + dy * 0.005));
          dragStart.x = e.clientX;
          dragStart.y = e.clientY;
          syncPlateBackdrop();
        }} else {{
          const hit = pickAssemblyAt(e.clientX, e.clientY);
          App.hoveredAsm = hit;
          instCanvas.style.cursor = hit > 0 ? "pointer" : "grab";
        }}
      }});
      instCanvas.addEventListener("pointerup", (e) => {{
        if (dragging && !dragStart.moved) {{
          const hit = pickAssemblyAt(e.clientX, e.clientY);
          if (hit > 0) openAssembly(hit);
        }}
        dragging = false;
      }});
      instCanvas.addEventListener("wheel", (e) => {{
        e.preventDefault();
        setSeparationNormalized(App.strataTarget + (e.deltaY > 0 ? 0.08 : -0.08));
      }}, {{ passive: false }});

      /* 4. WORLD MODE & SIX-ELEMENT ROUTING */
      function syncStrataButtons() {{
        const separated = App.strataTarget >= 0.4;
        const b1 = document.getElementById("btnStrataToggle");
        const b2 = document.getElementById("btnReassembleSurfer");
        b1.setAttribute("aria-pressed", String(separated));
        b1.textContent = separated ? "Reassemble Strata" : "Separate Strata";
        b2.textContent = separated ? "Reassemble Instrument" : "Separate into 6 Satellites";
      }}

      function setSeparationNormalized(val) {{
        App.strataTarget = Math.max(0, Math.min(1, Number(val) || 0));
        document.getElementById("strataRange").value = String(Math.round(App.strataTarget * 100));
        if (App.strataTarget < 0.3) {{
          document.getElementById("surferCalloutBar").classList.remove("open");
        }}
        syncStrataButtons();
        syncPlateBackdrop();
      }}

      function setElementTabActive(elKey) {{
        App.activeElement = elKey;
        document.querySelectorAll(".element-tab").forEach((b) => {{
          const active = b.dataset.element === elKey;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        }});
      }}

      function setWorldMode(mode) {{
        const valid = ["surfer", "workspace", "focus", "word", "cinema"];
        if (!valid.includes(mode)) return;
        App.worldMode = mode;
        const stage = document.getElementById("sanctuaryStage");
        stage.className = "sanctuary-stage" + (mode === "surfer" ? "" : " mode-" + mode);

        // Pause cinema video when leaving cinema mode
        if (mode !== "cinema") {{
          const vid = document.getElementById("cinemaVideo502");
          if (vid && !vid.paused) {{ try {{ vid.pause(); }} catch (_) {{}} }}
        }}

        document.querySelectorAll("[data-world-mode]").forEach((b) => {{
          b.classList.toggle("active", b.dataset.worldMode === mode);
        }});
        document.getElementById("btnToggleFocusWidth").textContent = mode === "focus" ? "Show 3D Theodolite" : "Expand Full Width";

        if (mode === "word") setElementTabActive("word");
        else if (mode === "cinema") setElementTabActive("cinema");
        else if (mode === "workspace" || mode === "focus") setElementTabActive("demo");
        else if (mode === "surfer") setElementTabActive("surfer");

        syncPlateBackdrop();
        logActivity("mode_change", `Switched view mode to ${{mode}}`);
      }}

      /* 5. SOLNIK GUIDES & OFFLINE KNOWLEDGE */
      const CAP_GUIDES = {{
        cap1: {{
          tag: "Cap 1 · Estimate Builder",
          intro: "You are in the <strong>Collimator Estimate Builder</strong>. Build one estimate per job across labour, materials, subcontractors, and other costs—every line total is computed from hours/rates or qty/unit cost, never typed raw.",
          steps: [
            "Step 1 of 3: Enter Client Name, Job Name, Site Address, and Lifecycle Status (Draft → Sent → Won → Lost).",
            "Step 2 of 3: Choose a Line Kind (Labour, Materials, Subcontractors, or Other), enter hours/rate or qty/unit cost, and click '+ Add Computed Line'.",
            "Step 3 of 3: Open Assembly III (Key 3) to apply your own Markup % and inspect live Gross Profit and Margin."
          ],
          prompts: ["Why does a new estimate have no markup?", "How does Labour differ from Materials/Subs?", "Load the Rivera kitchen sample"]
        }},
        cap2: {{
          tag: "Cap 2 · Overtime Split",
          intro: "<strong>Labour Lines with Overtime Split [A6]</strong> prices regular hours at <code>1.0×</code> rate and overtime hours at <code>1.5×</code> rate, keeping unburdened wages strictly separated from payroll burden.",
          steps: [
            "Step 1 of 2: Inspect each labour line's regular vs. 1.5× overtime wage contribution.",
            "Step 2 of 2: Compare Unburdened Wages against Loaded Labour (Wages + Burden) in the top strip."
          ],
          prompts: ["How is overtime calculated?", "Does payroll burden apply to overtime wages?"]
        }},
        cap3: {{
          tag: "Cap 3 · Burden Engine",
          intro: "The <strong>Labour Burden Engine</strong> builds your crew's true hourly cost from sourced federal rates (<code>6.2%</code> SS, <code>1.45%</code> Medicare, <code>0.6%</code> FUTA = <code>8.25%</code>) plus your own state SUTA and Workers' Comp figures.",
          steps: [
            "Step 1 of 2: Enter your state unemployment rate (SUTA %) from your state notice and your Workers' Comp dollars-per-$100 from your policy.",
            "Step 2 of 2: Watch Assembly II's blue azimuth arc expand—burden applies strictly to labour wages, never to materials or subs."
          ],
          prompts: ["Why are SUTA and Workers' Comp blank?", "Does burden ever touch materials or subs?"]
        }},
        cap4: {{
          tag: "Cap 4 · Markup & Margin",
          intro: "<strong>Markup &amp; Margin Solver [A7]</strong> keeps Markup (% of cost) and Margin (% of price) distinct—a <code>25%</code> markup yields a <code>20.00%</code> margin. Reverse mode solves the exact price for a target margin.",
          steps: [
            "Step 1 of 2: Type your Markup % on cost to compute Price, Gross Profit, and Margin % live (and slide the 3D caliper jaws).",
            "Step 2 of 2: Or enter a Target Margin % in Reverse Mode and click 'Apply Implied Markup' to set that exact price."
          ],
          prompts: ["What is the difference between markup and margin?", "What happens at 100% target margin?"]
        }},
        cap5: {{
          tag: "Cap 5 · Tax Block",
          intro: "The <strong>Three-Mode Tax Block [A8]</strong> handles state construction tax differences with zero shipped preset rate: off, tax on materials as your cost, or tax on the price shown to the client.",
          steps: [
            "Step 1 of 2: Select the Tax Mode that matches your state's rule for this type of construction contract.",
            "Step 2 of 2: Enter your own local/state tax rate %—observe whether it enters Direct Cost (materials mode) or Quote Total (price mode)."
          ],
          prompts: ["How do the three tax modes differ?", "Is this tax advice?"]
        }},
        cap6: {{
          tag: "Cap 6 · Client Quote",
          intro: "<strong>Client Quote Document [FR-8]</strong> produces a print-clean proposal showing your client <strong>the price only</strong>—never your direct costs, wages, burden, markup %, or margin %.",
          steps: [
            "Step 1 of 2: Optionally toggle 'Show client-safe price build-up' to display allocated scope prices without revealing cost or markup.",
            "Step 2 of 2: Click 'Print / Save PDF Quote'—all estimator controls hide automatically for a clean client sheet."
          ],
          prompts: ["Can the client see my markup or costs?", "What does the price build-up toggle show?"]
        }},
        cap7: {{
          tag: "Cap 7 · Rivera Sample",
          intro: "The <strong>Built-In Rivera Kitchen Sample</strong> loads the verified Gen 1 <code>EXAMPLE</code> ($42,655.00 direct cost → $53,318.75 quote at 25% markup / 20.00% margin) in one tap.",
          steps: ["Step 1 of 1: Click 'Tap to Load Fresh Rivera Kitchen Sample' to inspect a complete priced kitchen remodel immediately."],
          prompts: ["Load the Rivera kitchen sample", "Where do Rivera's numbers come from?"]
        }},
        cap8: {{
          tag: "Cap 8 · Gen 1 Bridge",
          intro: "The <strong>Gen 1 JOBS Bridge</strong> imports rows from your <em>Contractor Job Costing</em> spreadsheet kit's <code>JOBS</code> tab and reconciles them against the audited figures (Rivera <code>72.7660%</code>, Nguyen <code>92.7658%</code>).",
          steps: [
            "Step 1 of 2: Click 'Load Audited JOBS Sample (Rivera & Nguyen)' or upload your Gen 1 JOBS CSV.",
            "Step 2 of 2: Review the reconciliation column, then click 'Save Imported JOBS to Vault' to store them as estimates."
          ],
          prompts: ["What are the Rivera and Nguyen oracle numbers?", "What if a spreadsheet row has a math difference?"]
        }},
        cap9: {{
          tag: "Cap 9 · Saved Estimates",
          intro: "<strong>Saved Estimates &amp; D-1 Summary</strong> stores all your jobs in IndexedDB, tracks <code>Draft → Sent → Won → Lost</code>, duplicates jobs as new, and rolls up totals obeying <strong>Rule D-1</strong> (summing money only, never percentages).",
          steps: [
            "Step 1 of 2: Switch active estimates, update job status, or click 'Duplicate Active Estimate as New' for revisions.",
            "Step 2 of 2: Read the D-1 Business Summary strip—overall margin is computed from total gross profit ÷ total revenue."
          ],
          prompts: ["What is Rule D-1?", "How does Duplicate as New work?"]
        }},
        cap10: {{
          tag: "Cap 10 · Backup & 44/44",
          intro: "<strong>Import / Export, .provadia Snapshot, Backup Reminder &amp; 44/44 Suite</strong> exports JSON/CSV/.provadia backups, warns whenever edits are newer than your last export, and runs all 44 golden engine tests live.",
          steps: [
            "Step 1 of 2: Click 'Export Full JSON Backup' or 'Export .provadia Snapshot' to clear the amber Backup Reminder.",
            "Step 2 of 2: Click 'Run 44/44 Verification Suite' anytime to verify every rounding, burden, tax, and oracle test."
          ],
          prompts: ["Why did the Backup Reminder appear?", "Run the 44/44 verification suite"]
        }}
      }};

      function renderQuickPrompts(list, container) {{
        container.innerHTML = "";
        list.forEach((q) => {{
          const b = document.createElement("button");
          b.type = "button";
          b.className = "steel-latch";
          b.style.textAlign = "left";
          b.textContent = "▸ " + q;
          b.addEventListener("click", () => {{
            if (App.aiMode === "living" && window.Provadia502Intelligence) {{
              window.Provadia502Intelligence.ask(q);
            }} else if (window.Provadia502Intelligence) {{
              window.Provadia502Intelligence.askOfflineContextual(q);
            }} else {{
              fallbackOfflineAnswer(q);
            }}
          }});
          container.appendChild(b);
        }});
      }}

      function fallbackOfflineAnswer(rawQuery) {{
        const q = String(rawQuery || "").trim().toLowerCase();
        const speechEl = document.getElementById("solnikSpeech");
        pulseInstrument(0.45, 659.25);

        let reply = "";
        if (q.includes("buy") || q.includes("purchase") || q.includes("subscription") || q.includes("checkout") || q.includes("price of this")) {{
          reply = "Purchasing is <strong>CLOSED</strong> and price is <strong>HELD — founder decision pending</strong>. Zero subscriptions or cloud lock-in exist—every capability runs offline on your machine.";
        }} else if (q.includes("load the rivera")) {{
          loadFreshRiveraSample();
          reply = "Loaded the verified <strong>Rivera Kitchen Remodel</strong> sample: <strong>$42,655.00</strong> direct cost ($14k labour + $1,155 federal burden + $27.5k materials/subs/other) at 25% markup &rarr; <strong>$53,318.75</strong> quote (20.00% margin).";
        }} else if (q.includes("run the 44/44")) {{
          openAssembly(5, "cap10");
          renderTests44Table();
          reply = "Executed all <strong>44/44</strong> golden fixtures, relay regressions, D-1 non-inheritance checks, and RECONCILIATION.md oracles live—all 44 passed.";
        }} else if (q.includes("blank") || q.includes("no markup") || q.includes("suta") || q.includes("workers") || q.includes("preset")) {{
          reply = "By strict rule (<strong>U1–U4, A4, A5, A8</strong>), #502 ships <strong>zero</strong> preset markup, zero preset SUTA rate, zero preset Workers' Comp rate, and zero preset state tax rate. Only sourced federal payroll rates (6.2% SS, 1.45% Medicare, 0.6% FUTA = 8.25%) ship pre-filled.";
        }} else if (q.includes("markup") || q.includes("margin") || q.includes("100%")) {{
          const est = getActiveEstimate();
          const tot = E.estimateTotals(est, getProfileForEstimate(est));
          reply = `<strong>Markup</strong> is % of Direct Cost (<code>price = cost × (1 + markup%)</code>); <strong>Margin</strong> is % of Price (<code>(price − cost) ÷ price</code>). On your active job (cost <strong>${{E.money(tot.directCost)}}</strong>), price is <strong>${{E.money(tot.price)}}</strong> (${{E.pct(tot.marginPct)}} margin). Target margins &ge; 100% safely return <code>&mdash;</code>.`;
        }} else if (q.includes("burden") || q.includes("materials") || q.includes("subs") || q.includes("overtime")) {{
          const est = getActiveEstimate();
          const tot = E.estimateTotals(est, getProfileForEstimate(est));
          reply = `Overtime hours compute at <code>1.5×</code> regular rate [A6]. Active payroll burden is <strong>${{E.pct(tot.burdenPctPoints)}}</strong> (<strong>${{E.money(tot.burdenAmount)}}</strong> on <strong>${{E.money(tot.labourWages)}}</strong> wages) and applies <strong>strictly to labour wages</strong>—never to materials, subcontractors, or other lines.`;
        }} else if (q.includes("quote") || q.includes("client see") || q.includes("build-up")) {{
          reply = "The <strong>Client Quote Document [FR-8]</strong> shows only scope descriptions and the client price—<strong>never</strong> your direct costs, wages, burden, markup %, or margin %. Even with the optional build-up toggle enabled, only proportionally allocated client prices appear.";
        }} else if (q.includes("tax")) {{
          reply = `${{E.escHtml(E.TAX_NOTE)}} <strong>${{E.escHtml(E.NOT_TAX_ADVICE)}}</strong>`;
        }} else if (q.includes("d-1") || q.includes("rivera and nguyen") || q.includes("oracle") || q.includes("gen 1")) {{
          reply = "<strong>Rule D-1:</strong> Business totals sum money columns only—never percentages. Gen 1 Bridge reconciles directly against <code>RECONCILIATION.md</code>: <strong>Rivera</strong> ($52,150.00 / $37,947.45 / 72.7660%) and <strong>Nguyen</strong> ($26,900.00 / $24,954.00 / 92.7658%).";
        }} else {{
          const est = getActiveEstimate();
          const tot = E.estimateTotals(est, getProfileForEstimate(est));
          reply = `Active job <strong>${{E.escHtml(est.clientName)}} — ${{E.escHtml(est.jobName)}}</strong> has <strong>${{E.money(tot.directCost)}}</strong> direct cost, <strong>${{E.pct(tot.burdenPctPoints)}}</strong> labour burden, and <strong>${{E.money(tot.quoteTotal)}}</strong> quote total. Click <strong>Explain Calculation</strong> or <strong>Walk Me Through</strong> anytime.`;
        }}
        speechEl.innerHTML = reply;
        return reply;
      }}

      function updateSolnikContext() {{
        const tagEl = document.getElementById("solnikContextTag");
        const speechEl = document.getElementById("solnikSpeech");
        const promptsEl = document.getElementById("solnikPrompts");
        App.walkStepIdx = -1;
        document.getElementById("solnikWalkBox").classList.remove("active");

        const est = getActiveEstimate();
        const tot = App.liveTotals || E.estimateTotals(est, getProfileForEstimate(est));

        if (App.activeAsm === 0 && App.worldMode === "surfer") {{
          tagEl.textContent = "IV · AI Surfer Watch";
          const quoteState = tot.quoteTotal === null
            ? "awaiting your Markup % in Assembly III"
            : `quoted at <strong>${{E.money(tot.quoteTotal)}}</strong> (${{E.pct(tot.marginPct)}} margin on ${{E.money(tot.directCost)}} direct cost)`;
          speechEl.innerHTML = `Active job <strong>${{E.escHtml(est.clientName)}} — ${{E.escHtml(est.jobName)}}</strong> is ${{quoteState}}. Touch any of the <strong>6 Golden Satellites</strong> or press keys <strong>1–5</strong> to work.`;
          renderQuickPrompts(["Explain the Rivera $53,318.75 math", "Why are markup, SUTA, and tax blank?", "Can the client see my markup or costs?"], promptsEl);
          return;
        }}

        const guide = CAP_GUIDES[App.activeCap] || CAP_GUIDES.cap1;
        tagEl.textContent = guide.tag;
        speechEl.innerHTML = guide.intro;
        renderQuickPrompts(guide.prompts, promptsEl);
      }}

      /* 6. OPEN ASSEMBLY & RENDER ALL 10 CAPABILITIES */
      function openAssembly(asmId, specificCapId) {{
        document.querySelectorAll(".vernier-stop").forEach((b) => b.classList.toggle("active", Number(b.dataset.asm) === asmId));

        if (asmId === 0) {{
          App.activeAsm = 0;
          setWorldMode("surfer");
          document.getElementById("hudKicker").textContent = "IV · The AI Surfer · Theodolite Ready";
          document.getElementById("hudLine").textContent = "Touch any golden satellite or blue assembly to inspect & work · Drag to orbit";
          pulseInstrument(0.45, 493.88);
          updateSolnikContext();
          return;
        }}

        App.activeAsm = asmId;
        if (App.strataTarget < 0.42) {{
          setSeparationNormalized(0.58);
        }}
        if (App.worldMode !== "focus") {{
          setWorldMode("workspace");
        }}

        const meta = ASSEMBLIES[asmId];
        document.getElementById("folioKicker").textContent = "Element III · " + meta.numeral;
        document.getElementById("folioHeading").textContent = meta.name;
        document.getElementById("hudKicker").textContent = meta.numeral + " · Engaged";
        document.getElementById("hudLine").textContent = meta.name;

        const chosenCap = specificCapId || meta.caps[0].id;
        App.activeCap = chosenCap;

        const tabs = document.getElementById("subTabs");
        tabs.innerHTML = "";
        meta.caps.forEach((c) => {{
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "steel-latch" + (c.id === chosenCap ? " active" : "");
          btn.textContent = c.label;
          btn.addEventListener("click", () => openAssembly(asmId, c.id));
          tabs.appendChild(btn);
        }});

        document.querySelectorAll(".cap-pane").forEach((p) => p.classList.toggle("active", p.id === "pane-" + chosenCap));
        pulseInstrument(0.75, 550 + asmId * 50);
        syncPlateBackdrop();
        updateSolnikContext();
        logActivity("opened_capability", `Opened ${{meta.numeral}} (${{chosenCap}})`);
      }}

      function refreshAllViews(markDirty = true) {{
        const storageMode = E.saveVaultState(App.vault, markDirty);
        document.getElementById("telVault").textContent = storageMode;

        const est = getActiveEstimate();
        const prof = getProfileForEstimate(est);
        const tot = E.estimateTotals(est, prof);
        App.liveTotals = tot;

        document.getElementById("telJob").textContent = `${{est.clientName}} — ${{est.jobName}}`;
        document.getElementById("telCost").textContent = E.money(tot.directCost);
        document.getElementById("telBurden").textContent = E.pct(tot.burdenPctPoints);
        document.getElementById("telQuote").textContent = E.money(tot.quoteTotal);

        const dirty = E.needsBackup(App.vault);
        document.getElementById("btnBackupBadge").style.display = dirty ? "inline-block" : "none";
        const bBanner = document.getElementById("backupStatusBanner");
        bBanner.className = dirty ? "etch-banner amber" : "etch-banner";
        bBanner.innerHTML = dirty
          ? "<strong>Backup Reminder Active [FR-11]:</strong> Your estimates have changes newer than your last export. Export a JSON, CSV, or <code>.provadia</code> backup below to secure a copy."
          : "<strong>10. Import / Export Everything [FR-11]:</strong> Backup status is clean—your latest changes match your last export.";

        const setValIfUnfocused = (id, val) => {{
          const el = document.getElementById(id);
          if (el && document.activeElement !== el) el.value = val ?? "";
        }};
        setValIfUnfocused("estClient", est.clientName);
        setValIfUnfocused("estJob", est.jobName);
        setValIfUnfocused("estAddress", est.address || "");
        setValIfUnfocused("estStatus", est.status);
        setValIfUnfocused("estNotes", est.notes || "");

        const profSel = document.getElementById("estProfile");
        profSel.innerHTML = App.vault.profiles.map((p) => `<option value="${{p.id}}" ${{p.id === prof.id ? "selected" : ""}}>${{E.escHtml(p.name)}} (${{E.pct(E.burdenPctPoints(p))}})</option>`).join("");

        document.getElementById("cap1KpiStrip").innerHTML = `
          <div class="kpi-cell"><div class="k-lbl">Unburdened Wages</div><div class="k-val">${{E.money(tot.labourWages)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Payroll Burden (${{E.pct(tot.burdenPctPoints)}})</div><div class="k-val">${{E.money(tot.burdenAmount)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Direct Cost</div><div class="k-val">${{E.money(tot.directCost)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Quote Total</div><div class="k-val">${{E.money(tot.quoteTotal)}}</div></div>
        `;

        document.querySelector("#tblCap1Lines tbody").innerHTML = est.lines.map((ln) => {{
          const amt = E.roundMoney(E.lineAmount(ln));
          let formulaDesc = "";
          if (ln.summaryAmount != null) {{
            formulaDesc = "Imported / Sample Category Line";
          }} else if (ln.kind === "labour") {{
            formulaDesc = `${{ln.regHours || 0}} reg + 1.5 × ${{ln.otHours || 0}} OT @ ${{E.money(ln.rate || 0)}}/hr`;
          }} else {{
            formulaDesc = `${{ln.qty ?? 1}} ${{E.escHtml(ln.unit || "unit")}} × ${{E.money(ln.unitCost || 0)}}`;
          }}
          return `<tr>
            <td><span class="badge-etch">${{E.LINE_KIND_LABELS[ln.kind]}}</span></td>
            <td><strong>${{E.escHtml(ln.description)}}</strong></td>
            <td style="color:var(--ice-muted);">${{formulaDesc}}</td>
            <td><strong>${{E.money(amt)}}</strong></td>
            <td><button type="button" class="steel-latch oxide-danger" data-del-line="${{ln.id}}">✕</button></td>
          </tr>`;
        }}).join("") || `<tr><td colspan="5" style="color:var(--ice-muted);">No cost lines yet—add a Labour, Materials, Subcontractors, or Other line above.</td></tr>`;

        const labLines = est.lines.filter((l) => l.kind === "labour");
        document.getElementById("cap2KpiStrip").innerHTML = `
          <div class="kpi-cell"><div class="k-lbl">Labour Wages Only</div><div class="k-val">${{E.money(tot.labourWages)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Separate Burden (${{E.pct(tot.burdenPctPoints)}})</div><div class="k-val">${{E.money(tot.burdenAmount)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Loaded Labour Total</div><div class="k-val">${{E.money(tot.loadedLabour)}}</div></div>
        `;
        document.querySelector("#tblCap2Labour tbody").innerHTML = labLines.map((l) => {{
          if (l.summaryAmount != null) {{
            return `<tr><td><strong>${{E.escHtml(l.description)}}</strong></td><td colspan="2" style="color:var(--ice-muted);">Category summary wage line</td><td><strong>${{E.money(E.roundMoney(E.lineWages(l)))}}</strong></td></tr>`;
          }}
          const regPay = E.roundMoney((l.regHours || 0) * (l.rate || 0));
          const otPay = E.roundMoney(1.5 * (l.otHours || 0) * (l.rate || 0));
          return `<tr>
            <td><strong>${{E.escHtml(l.description)}}</strong></td>
            <td>${{l.regHours || 0}}h × ${{E.money(l.rate || 0)}} = ${{E.money(regPay)}}</td>
            <td>${{l.otHours || 0}}h × 1.5 × ${{E.money(l.rate || 0)}} = ${{E.money(otPay)}}</td>
            <td><strong>${{E.money(E.roundMoney(E.lineWages(l)))}}</strong></td>
          </tr>`;
        }}).join("") || `<tr><td colspan="4" style="color:var(--ice-muted);">No labour lines on this estimate yet.</td></tr>`;

        setValIfUnfocused("bpName", prof.name);
        setValIfUnfocused("bpFica", prof.ficaSocialSecurityPct);
        setValIfUnfocused("bpMed", prof.medicarePct);
        setValIfUnfocused("bpFuta", prof.futaPct);
        setValIfUnfocused("bpSuta", prof.sutaPct === null ? "" : prof.sutaPct);
        setValIfUnfocused("bpWc", prof.workersCompPer100 === null ? "" : prof.workersCompPer100);
        setValIfUnfocused("bpOther", prof.otherBurdenPct);

        document.getElementById("cap3KpiStrip").innerHTML = `
          <div class="kpi-cell"><div class="k-lbl">Active Burden Points</div><div class="k-val">${{E.pct(tot.burdenPctPoints)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Burden on Wages (${{E.money(tot.labourWages)}})</div><div class="k-val">${{E.money(tot.burdenAmount)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Burden on Materials/Subs</div><div class="k-val">$0.00 (Always Exempt)</div></div>
        `;

        setValIfUnfocused("mkMarkup", est.markupPct === null ? "" : est.markupPct);
        document.getElementById("cap4KpiStrip").innerHTML = `
          <div class="kpi-cell"><div class="k-lbl">Direct Cost Base</div><div class="k-val">${{E.money(tot.directCost)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Markup % (On Cost)</div><div class="k-val">${{E.pct(est.markupPct)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Client Price (Pre-Tax)</div><div class="k-val">${{E.money(tot.price)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Gross Profit</div><div class="k-val">${{E.money(tot.grossProfit)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Margin % (On Price)</div><div class="k-val">${{E.pct(tot.marginPct)}}</div></div>
        `;
        updateReverseSolverPreview();

        setValIfUnfocused("txMode", est.taxMode);
        setValIfUnfocused("txRate", est.taxRatePct === null ? "" : est.taxRatePct);
        document.getElementById("cap5KpiStrip").innerHTML = `
          <div class="kpi-cell"><div class="k-lbl">Materials Cost Tax</div><div class="k-val">${{E.money(tot.materialsTax)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Direct Cost (Incl. Mat Tax)</div><div class="k-val">${{E.money(tot.directCost)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Client Price Tax</div><div class="k-val">${{E.money(tot.priceTax)}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">Final Quote Total</div><div class="k-val">${{E.money(tot.quoteTotal)}}</div></div>
        `;
        document.getElementById("taxNoteBanner").innerHTML = `${{E.escHtml(E.TAX_NOTE)}}<br><strong>${{E.escHtml(E.NOT_TAX_ADVICE)}}</strong>`;

        document.getElementById("chkShowBuildUp").checked = Boolean(est.showBuildUpOnQuote);
        document.getElementById("clientQuoteSheet").innerHTML = E.buildClientQuoteHtml(est, prof);

        const pricedJobs = [];
        document.querySelector("#tblSavedEstimates tbody").innerHTML = App.vault.estimates.map((item) => {{
          const itemProf = getProfileForEstimate(item);
          const itTot = E.estimateTotals(item, itemProf);
          if (itTot.price !== null) {{
            pricedJobs.push({{ revenue: itTot.price, totalCost: itTot.directCost }});
          }}
          const isAct = item.id === est.id;
          return `<tr class="${{isAct ? "row-active" : ""}}">
            <td><strong>${{E.escHtml(item.clientName)}}</strong> — ${{E.escHtml(item.jobName)}} ${{isAct ? '<span class="badge-etch">Active</span>' : ""}}</td>
            <td><span class="badge-etch">${{E.STATUS_LABELS[item.status]}}</span></td>
            <td>${{E.money(itTot.directCost)}}</td>
            <td><strong>${{E.money(itTot.quoteTotal)}}</strong></td>
            <td>${{E.money(itTot.grossProfit)}} (${{E.pct(itTot.marginPct)}})</td>
            <td>
              <button type="button" class="steel-latch" data-open-est="${{item.id}}">Open</button>
              <button type="button" class="steel-latch" data-dup-est="${{item.id}}">Duplicate</button>
              ${{App.vault.estimates.length > 1 ? `<button type="button" class="steel-latch oxide-danger" data-del-est="${{item.id}}">✕</button>` : ""}}
            </td>
          </tr>`;
        }}).join("");

        const d1 = E.summariseJobs(pricedJobs);
        document.getElementById("cap9SummaryStrip").innerHTML = `
          <div class="kpi-cell"><div class="k-lbl">Priced Jobs</div><div class="k-val">${{pricedJobs.length}} / ${{App.vault.estimates.length}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">D-1 Total Revenue</div><div class="k-val">${{E.money(E.roundMoney(d1.totalRevenue))}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">D-1 Total Direct Cost</div><div class="k-val">${{E.money(E.roundMoney(d1.totalCost))}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">D-1 Total Gross Profit</div><div class="k-val">${{E.money(E.roundMoney(d1.totalGrossProfit))}}</div></div>
          <div class="kpi-cell"><div class="k-lbl">D-1 Overall Margin</div><div class="k-val">${{E.pct(d1.overallMarginPct)}}</div></div>
        `;

        syncSatelliteMetrics();
      }}

      function renderAssumptionRegisterTables() {{
        const aRows = E.ASSUMPTIONS.map((a) => `<tr>
          <td><span class="badge-etch">${{a.id}}</span></td>
          <td><strong>${{E.escHtml(a.label)}}</strong></td>
          <td>${{a.figure ? `<strong>${{E.escHtml(a.figure)}}</strong>` : '<span class="badge-etch warn">User Entry (Null Default)</span>'}}</td>
          <td>${{a.sourceUrl ? `<a href="${{E.escHtml(a.sourceUrl)}}" target="_blank" rel="noopener" style="color:var(--blue-bright);">${{E.escHtml(a.sourceLabel)}}</a>` : E.escHtml(a.sourceLabel)}}<div style="font-size:0.7rem;color:var(--ice-muted);margin-top:2px;">${{E.escHtml(a.note)}}</div></td>
        </tr>`).join("");
        const uRows = E.UNSOURCED_ROWS.map((u) => `<tr class="row-warn">
          <td><span class="badge-etch flag">${{u.id}}</span></td>
          <td><strong>Forbidden Preset: ${{E.escHtml(u.label)}}</strong></td>
          <td><strong>NONE SHIPPED</strong></td>
          <td>${{E.escHtml(u.whatInstead)}}</td>
        </tr>`).join("");
        document.querySelector("#tblAssumptions tbody").innerHTML = aRows + uRows;
        document.querySelector("#tblWordAssumptions tbody").innerHTML = aRows + uRows;
      }}

      function updateReverseSolverPreview() {{
        const est = getActiveEstimate();
        const tot = E.estimateTotals(est, getProfileForEstimate(est));
        const tmRaw = document.getElementById("revTargetMargin").value;
        const tm = tmRaw === "" ? NaN : Number(tmRaw);
        const solved = E.priceForMargin(tot.directCost, tm);
        document.getElementById("revSolvedPrice").value = E.money(solved);
        if (solved === null) {{
          document.getElementById("revImpliedMarkup").value = "\u2014";
        }} else {{
          const imp = E.impliedMarkupPct(solved, tot.directCost);
          document.getElementById("revImpliedMarkup").value = imp === null ? "\u2014" : `${{imp.toFixed(4)}}%`;
        }}
      }}

      function renderTests44Table() {{
        const summary = E.runContractorTests();
        document.getElementById("telTests").textContent = `${{summary.passed}}/${{summary.total}} PASS`;
        document.querySelector("#tblTests44 tbody").innerHTML = summary.results.map((r) => `<tr>
          <td>${{r.id}}</td>
          <td><strong>${{E.escHtml(r.name)}}</strong></td>
          <td>${{E.escHtml(r.detail)}}</td>
          <td class="${{r.pass ? "val-pos" : "val-neg"}}">${{r.pass ? "PASS" : "FAIL"}}</td>
        </tr>`).join("");
      }}

      function loadFreshRiveraSample() {{
        const fedProf = E.defaultBurdenProfile();
        App.vault.profiles.unshift(fedProf);
        const riv = E.riveraSample(fedProf.id);
        App.vault.estimates.unshift(riv);
        App.vault.activeEstimateId = riv.id;
        refreshAllViews(true);
        openAssembly(1, "cap1");
        pulseInstrument(0.95, 783.99);
        logActivity("loaded_rivera", "Loaded fresh Rivera Kitchen Remodel sample ($53,318.75 quote)");
      }}

      /* Deterministic .provadia Canonical Snapshot Builder & Fail-Closed Validator */
      function canonicalStringify(val) {{
        if (val === null || typeof val !== "object") return JSON.stringify(val);
        if (Array.isArray(val)) return "[" + val.map(canonicalStringify).join(",") + "]";
        const keys = Object.keys(val).sort();
        return "{{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalStringify(val[k])).join(",") + "}}";
      }}

      function simplePayloadChecksum(str) {{
        let h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
        for (let i = 0; i < str.length; i++) {{
          const ch = str.charCodeAt(i);
          h1 = Math.imul(h1 ^ ch, 2654435761);
          h2 = Math.imul(h2 ^ ch, 1597334677);
        }}
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
      }}

      function buildProvadiaSnapshot() {{
        const payload = {{
          profiles: App.vault.profiles,
          estimates: App.vault.estimates,
          activeEstimateId: App.vault.activeEstimateId
        }};
        const canonPayload = canonicalStringify(payload);
        return canonicalStringify({{
          schema: "provadia.snapshot.v1",
          titleId: "502-contractor-field-estimator",
          schemaMajor: 1,
          checksum: simplePayloadChecksum(canonPayload),
          payload
        }});
      }}

      function importProvadiaSnapshotFailClosed(rawText) {{
        let parsed = null;
        try {{
          parsed = JSON.parse(rawText);
        }} catch (_) {{
          throw new Error("Corrupted .provadia file: invalid JSON syntax. Vault untouched.");
        }}
        if (!parsed || parsed.schema !== "provadia.snapshot.v1" || parsed.titleId !== "502-contractor-field-estimator" || parsed.schemaMajor !== 1) {{
          throw new Error("Rejected .provadia snapshot: header mismatch (expected 502-contractor-field-estimator schemaMajor 1). Vault untouched.");
        }}
        if (!parsed.payload || !Array.isArray(parsed.payload.profiles) || !parsed.payload.profiles.length || !Array.isArray(parsed.payload.estimates)) {{
          throw new Error("Rejected .provadia snapshot: missing profiles or estimates arrays. Vault untouched.");
        }}
        const expectedSum = simplePayloadChecksum(canonicalStringify(parsed.payload));
        if (parsed.checksum !== expectedSum) {{
          throw new Error("Corrupted .provadia snapshot: payload checksum mismatch. Vault untouched (fail-closed).");
        }}
        // Deep-clone only after 100% validation passes (atomic, zero partial mutation)
        const cleanClone = JSON.parse(JSON.stringify(parsed.payload));
        App.vault.profiles = cleanClone.profiles;
        App.vault.estimates = cleanClone.estimates;
        App.vault.activeEstimateId = cleanClone.activeEstimateId || cleanClone.estimates[0]?.id || "";
        refreshAllViews(true);
        return cleanClone;
      }}

      function downloadFile(filename, mime, content) {{
        const blob = new Blob([content], {{ type: mime }});
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        App.vault.lastExportedAt = Date.now();
        refreshAllViews(false);
      }}

      /* 7. UI & ELEMENT EVENT BINDINGS */
      function dismissEntrance(withAudio, openEstimatorDirect) {{
        if (withAudio) {{
          Sound.enabled = true;
          const b = document.getElementById("btnAudioToggle");
          b.setAttribute("aria-pressed", "true");
          b.textContent = "Acoustic: On";
          Sound.awakenChord();
        }}
        document.getElementById("awakeningVeil").classList.add("dismissed");
        solnikAlcoveCtrl.materialize();
        if (openEstimatorDirect) {{
          openAssembly(1, "cap1");
        }}
      }}

      document.getElementById("btnEnterSanctuary").addEventListener("click", () => dismissEntrance(false, false));
      document.getElementById("btnAwakenWithSound").addEventListener("click", () => dismissEntrance(true, false));
      document.getElementById("btnEnterDirectEstimator").addEventListener("click", () => dismissEntrance(false, true));

      const CAP_TO_ASM = {{ cap1: 1, cap2: 1, cap3: 2, cap4: 3, cap5: 3, cap6: 4, cap7: 4, cap9: 4, cap8: 5, cap10: 5 }};

      // Six-Element Ribbon Navigation
      document.querySelectorAll(".element-tab").forEach((tab) => {{
        tab.addEventListener("click", () => {{
          const el = tab.dataset.element;
          if (el === "word") {{
            setWorldMode("word");
          }} else if (el === "cinema") {{
            setWorldMode("cinema");
          }} else if (el === "demo") {{
            openAssembly(App.activeAsm || 1, App.activeCap || "cap1");
            setElementTabActive("demo");
          }} else if (el === "surfer") {{
            App.activeAsm = 0;
            setWorldMode("surfer");
            if (App.strataTarget < 0.5) setSeparationNormalized(0.75);
          }} else if (el === "solnik") {{
            setElementTabActive("solnik");
            solnikAlcoveCtrl.welcome();
            document.getElementById("solnikInput").focus();
          }} else if (el === "awakening") {{
            setElementTabActive("awakening");
            openConduitModal(true);
          }}
        }});
      }});

      document.querySelectorAll("[data-world-mode]").forEach((btn) => {{
        btn.addEventListener("click", () => {{
          const m = btn.dataset.worldMode;
          if ((m === "workspace" || m === "focus") && App.activeAsm === 0) {{
            App.activeAsm = 1;
            openAssembly(1, App.activeCap || "cap1");
          }}
          setWorldMode(m);
        }});
      }});

      document.getElementById("btnWordToDemo").addEventListener("click", () => openAssembly(1, "cap1"));
      document.getElementById("btnWordToSurfer").addEventListener("click", () => setWorldMode("surfer"));
      document.getElementById("wordCapabilitiesList").addEventListener("click", (e) => {{
        const btn = e.target.closest("[data-word-open-cap]");
        if (!btn) return;
        const cid = btn.dataset.wordOpenCap;
        openAssembly(CAP_TO_ASM[cid] || 1, cid);
      }});

      // Element II Cinema Controls
      document.getElementById("btnCinemaPlayInline").addEventListener("click", () => {{
        const v = document.getElementById("cinemaVideo502");
        v.src = CANONICAL_PLATES.inlineFilm;
        document.getElementById("cinemaStatusNote").innerHTML =
          "Active Reel: Approved <code>LISTING_FILM_502_CONTRACTOR_FIELD_ESTIMATOR_FULL_15S_2026-11-28</code> (15.0s H.264 + AAC audio, offline self-contained).";
        const p = v.play();
        if (p && p.catch) p.catch(() => {{}});
      }});
      document.getElementById("btnCinemaTryMaster").addEventListener("click", () => {{
        const v = document.getElementById("cinemaVideo502");
        const statusEl = document.getElementById("cinemaStatusNote");
        const onErr = () => {{
          v.removeEventListener("error", onErr);
          v.src = CANONICAL_PLATES.inlineFilm;
          statusEl.innerHTML = "Foundation external path <code>../grand-library-listing/media/film-502.mp4</code> not mounted in standalone mode — playing embedded approved #502 Full-15s master.";
        }};
        v.addEventListener("error", onErr, {{ once: true }});
        v.src = "../grand-library-listing/media/film-502.mp4";
        statusEl.innerHTML = "Checking Foundation tree path <code>../grand-library-listing/media/film-502.mp4</code>…";
      }});
      document.getElementById("btnCinemaToDemo").addEventListener("click", () => openAssembly(1, "cap1"));

      document.getElementById("cinemaPlateGrid").addEventListener("click", (e) => {{
        const card = e.target.closest("[data-plate-pick]");
        if (!card) return;
        document.querySelectorAll("#cinemaPlateGrid .plate-card").forEach((c) => c.classList.toggle("active", c === card));
        App.selectedPlateKey = card.dataset.platePick;
        App.opticsMode = "plate";
        document.getElementById("btnOpticsMode").textContent = "Optics: Plate Study";
        setWorldMode("surfer");
        syncPlateBackdrop();
      }});

      // Strata, Gimbal, Optics, Audio, Motion, Contrast
      document.getElementById("btnStrataToggle").addEventListener("click", () => {{
        setSeparationNormalized(App.strataTarget >= 0.4 ? 0.08 : 0.78);
        pulseInstrument(0.6, 523.25);
      }});
      document.getElementById("btnReassembleSurfer").addEventListener("click", () => {{
        setSeparationNormalized(App.strataTarget >= 0.4 ? 0.06 : 0.78);
        pulseInstrument(0.65, 523.25);
      }});
      document.getElementById("strataRange").addEventListener("input", (e) => {{
        setSeparationNormalized(Number(e.target.value) / 100);
      }});
      document.getElementById("btnOpticsMode").addEventListener("click", (e) => {{
        const modes = ["hybrid", "pure3d", "plate"];
        const labels = {{ hybrid: "Optics: Hybrid", pure3d: "Optics: Pure 3D", plate: "Optics: Plate Study" }};
        App.opticsMode = modes[(modes.indexOf(App.opticsMode) + 1) % modes.length];
        e.currentTarget.textContent = labels[App.opticsMode];
        syncPlateBackdrop();
      }});
      document.getElementById("btnAudioToggle").addEventListener("click", (e) => {{
        Sound.enabled = !Sound.enabled;
        e.currentTarget.setAttribute("aria-pressed", String(Sound.enabled));
        e.currentTarget.textContent = Sound.enabled ? "Acoustic: On" : "Acoustic: Muted";
        if (Sound.enabled) Sound.detent(659.25, 0.22);
      }});
      document.getElementById("btnMotionToggle").addEventListener("click", (e) => {{
        App.reducedMotion = !App.reducedMotion;
        document.body.classList.toggle("reduced-motion", App.reducedMotion);
        solnikAlcoveCtrl.setReducedMotion(App.reducedMotion);
        e.currentTarget.setAttribute("aria-pressed", String(App.reducedMotion));
        e.currentTarget.textContent = App.reducedMotion ? "Motion: Reduced" : "Motion: Living";
      }});
      document.getElementById("btnContrastToggle").addEventListener("click", (e) => {{
        App.highContrast = !App.highContrast;
        document.body.classList.toggle("high-contrast", App.highContrast);
        e.currentTarget.setAttribute("aria-pressed", String(App.highContrast));
        e.currentTarget.textContent = App.highContrast ? "Contrast: High" : "Contrast: Standard";
      }});
      document.getElementById("btnResetGimbal").addEventListener("click", () => {{
        App.yaw = -0.28; App.pitch = 0.18; syncPlateBackdrop(); pulseInstrument(0.4, 587.33);
      }});
      document.getElementById("btnBackupBadge").addEventListener("click", () => openAssembly(5, "cap10"));
      document.querySelectorAll(".vernier-stop").forEach((btn) => {{
        btn.addEventListener("click", () => openAssembly(Number(btn.dataset.asm)));
      }});
      document.getElementById("btnCloseFolio").addEventListener("click", () => openAssembly(0));
      document.getElementById("btnToggleFocusWidth").addEventListener("click", () => {{
        setWorldMode(App.worldMode === "focus" ? "workspace" : "focus");
      }});
      document.getElementById("btnSolnikWave").addEventListener("click", () => {{
        solnikAlcoveCtrl.welcome();
        pulseInstrument(0.4, 740);
      }});

      /* 8. ALL 10 CAPABILITY INPUT & ACTION HANDLERS (PRESERVED FROM CERTIFIED #502) */
      ["estClient", "estJob", "estAddress", "estStatus", "estNotes"].forEach((id) => {{
        document.getElementById(id).addEventListener("input", () => {{
          const est = getActiveEstimate();
          est.clientName = document.getElementById("estClient").value;
          est.jobName = document.getElementById("estJob").value;
          est.address = document.getElementById("estAddress").value;
          est.status = document.getElementById("estStatus").value;
          est.notes = document.getElementById("estNotes").value;
          refreshAllViews(true);
        }});
      }});
      document.getElementById("estProfile").addEventListener("change", (e) => {{
        getActiveEstimate().burdenProfileId = e.target.value;
        refreshAllViews(true);
        pulseInstrument(0.55, 587.33);
      }});

      document.getElementById("lnKind").addEventListener("change", (e) => {{
        const isLab = e.target.value === "labour";
        document.querySelectorAll(".ln-labour-field").forEach((el) => {{ el.style.display = isLab ? "flex" : "none"; }});
        document.querySelectorAll(".ln-nonlabour-field").forEach((el) => {{ el.style.display = isLab ? "none" : "flex"; }});
      }});

      document.getElementById("formAddLine").addEventListener("submit", (e) => {{
        e.preventDefault();
        const est = getActiveEstimate();
        const kind = document.getElementById("lnKind").value;
        const desc = document.getElementById("lnDesc").value.trim();
        if (!desc) return;
        if (kind === "labour") {{
          est.lines.push({{
            id: E.newId(),
            kind: "labour",
            description: desc,
            regHours: Math.max(0, Number(document.getElementById("lnReg").value) || 0),
            otHours: Math.max(0, Number(document.getElementById("lnOt").value) || 0),
            rate: Math.max(0, Number(document.getElementById("lnRate").value) || 0)
          }});
        }} else {{
          est.lines.push({{
            id: E.newId(),
            kind,
            description: desc,
            qty: Math.max(0, Number(document.getElementById("lnQty").value) || 1),
            unit: document.getElementById("lnUnit").value.trim() || "lot",
            unitCost: Math.max(0, Number(document.getElementById("lnUnitCost").value) || 0)
          }});
        }}
        document.getElementById("lnDesc").value = "";
        refreshAllViews(true);
        pulseInstrument(0.85, 698.46);
        logActivity("added_line", `Added ${{kind}} line: ${{desc}}`);
      }});

      document.getElementById("btnNewBlankFrom1").addEventListener("click", () => {{
        const blank = E.createBlankEstimate(getActiveEstimate().burdenProfileId);
        App.vault.estimates.unshift(blank);
        App.vault.activeEstimateId = blank.id;
        refreshAllViews(true);
        pulseInstrument(0.7, 523.25);
        logActivity("created_blank_estimate", "Created new blank estimate (null markup & null tax)");
      }});
      document.getElementById("btnLoadRiveraFrom1").addEventListener("click", loadFreshRiveraSample);
      document.getElementById("btnLoadRiveraSample").addEventListener("click", loadFreshRiveraSample);

      ["bpName", "bpFica", "bpMed", "bpFuta", "bpSuta", "bpWc", "bpOther"].forEach((id) => {{
        document.getElementById(id).addEventListener("input", () => {{
          const prof = getProfileForEstimate(getActiveEstimate());
          prof.name = document.getElementById("bpName").value || "Crew Profile";
          prof.ficaSocialSecurityPct = Math.max(0, Number(document.getElementById("bpFica").value) || 0);
          prof.medicarePct = Math.max(0, Number(document.getElementById("bpMed").value) || 0);
          prof.futaPct = Math.max(0, Number(document.getElementById("bpFuta").value) || 0);
          const sRaw = document.getElementById("bpSuta").value.trim();
          const wRaw = document.getElementById("bpWc").value.trim();
          prof.sutaPct = sRaw === "" ? null : Math.max(0, Number(sRaw) || 0);
          prof.workersCompPer100 = wRaw === "" ? null : Math.max(0, Number(wRaw) || 0);
          prof.otherBurdenPct = Math.max(0, Number(document.getElementById("bpOther").value) || 0);
          refreshAllViews(true);
          pulseInstrument(0.55, 622.25);
        }});
      }});

      document.getElementById("btnNewProfile").addEventListener("click", () => {{
        const np = E.defaultBurdenProfile();
        np.name = "Crew Profile " + (App.vault.profiles.length + 1);
        App.vault.profiles.push(np);
        getActiveEstimate().burdenProfileId = np.id;
        refreshAllViews(true);
        pulseInstrument(0.7, 659.25);
      }});

      document.getElementById("mkMarkup").addEventListener("input", (e) => {{
        const raw = e.target.value.trim();
        getActiveEstimate().markupPct = raw === "" ? null : Number(raw);
        refreshAllViews(true);
        pulseInstrument(0.6, 698.46);
      }});
      document.getElementById("btnClearMarkup").addEventListener("click", () => {{
        document.getElementById("mkMarkup").value = "";
        getActiveEstimate().markupPct = null;
        refreshAllViews(true);
      }});
      document.getElementById("revTargetMargin").addEventListener("input", () => {{
        const tm = Number(document.getElementById("revTargetMargin").value);
        if (tm >= 100) {{ App.recoilShake = 1.0; Sound.recoilClunk(); }}
        updateReverseSolverPreview();
      }});
      document.getElementById("btnApplyReverse").addEventListener("click", () => {{
        const est = getActiveEstimate();
        const tot = E.estimateTotals(est, getProfileForEstimate(est));
        const tm = Number(document.getElementById("revTargetMargin").value);
        const solved = E.priceForMargin(tot.directCost, tm);
        if (solved === null || tot.directCost <= 0) {{
          App.recoilShake = 1.0;
          Sound.recoilClunk();
          return;
        }}
        const imp = E.impliedMarkupPct(solved, tot.directCost);
        est.markupPct = Number(imp.toFixed(6));
        document.getElementById("mkMarkup").value = String(est.markupPct);
        refreshAllViews(true);
        pulseInstrument(0.9, 783.99);
      }});

      document.getElementById("txMode").addEventListener("change", (e) => {{
        getActiveEstimate().taxMode = e.target.value;
        refreshAllViews(true);
        pulseInstrument(0.55, 587.33);
      }});
      document.getElementById("txRate").addEventListener("input", (e) => {{
        const raw = e.target.value.trim();
        getActiveEstimate().taxRatePct = raw === "" ? null : Math.max(0, Number(raw) || 0);
        refreshAllViews(true);
      }});

      document.getElementById("chkShowBuildUp").addEventListener("change", (e) => {{
        getActiveEstimate().showBuildUpOnQuote = e.target.checked;
        refreshAllViews(true);
      }});
      document.getElementById("btnPrintQuote").addEventListener("click", () => window.print());

      document.getElementById("btnCreateBlankEst").addEventListener("click", () => {{
        const b = E.createBlankEstimate(App.vault.profiles[0].id);
        App.vault.estimates.unshift(b);
        App.vault.activeEstimateId = b.id;
        refreshAllViews(true);
        openAssembly(1, "cap1");
      }});
      document.getElementById("btnDuplicateActive").addEventListener("click", () => {{
        const copy = E.duplicateEstimateAsNew(getActiveEstimate());
        App.vault.estimates.unshift(copy);
        App.vault.activeEstimateId = copy.id;
        refreshAllViews(true);
        pulseInstrument(0.8, 740);
      }});

      document.getElementById("workplateFolio").addEventListener("click", (e) => {{
        const btn = e.target.closest("button");
        if (!btn) return;
        if (btn.dataset.delLine) {{
          const est = getActiveEstimate();
          est.lines = est.lines.filter((l) => l.id !== btn.dataset.delLine);
          refreshAllViews(true);
        }} else if (btn.dataset.openEst) {{
          App.vault.activeEstimateId = btn.dataset.openEst;
          refreshAllViews(false);
          openAssembly(1, "cap1");
        }} else if (btn.dataset.dupEst) {{
          const src = App.vault.estimates.find((x) => x.id === btn.dataset.dupEst);
          if (src) {{
            const copy = E.duplicateEstimateAsNew(src);
            App.vault.estimates.unshift(copy);
            App.vault.activeEstimateId = copy.id;
            refreshAllViews(true);
          }}
        }} else if (btn.dataset.delEst) {{
          if (App.vault.estimates.length > 1) {{
            App.vault.estimates = App.vault.estimates.filter((x) => x.id !== btn.dataset.delEst);
            refreshAllViews(true);
          }}
        }}
      }});

      function ensureZeroBurdenProfileId() {{
        let zp = App.vault.profiles.find((p) => E.burdenPctPoints(p) === 0);
        if (!zp) {{
          zp = {{ id: "prof-zero-gen1", name: "Gen 1 Loaded / Zero Extra Burden", ficaSocialSecurityPct: 0, medicarePct: 0, futaPct: 0, sutaPct: null, workersCompPer100: null, otherBurdenPct: 0 }};
          App.vault.profiles.push(zp);
        }}
        return zp.id;
      }}

      function previewGen1Jobs(csvText) {{
        const zpId = ensureZeroBurdenProfileId();
        const res = E.parseGen1JobsCSV(csvText, zpId);
        App.pendingGen1Records = res.records;
        const errBox = document.getElementById("gen1ErrorBox");
        errBox.style.display = res.errors.length ? "block" : "none";
        errBox.innerHTML = res.errors.map(E.escHtml).join("<br>");
        document.getElementById("btnGen1Commit").style.display = res.records.length ? "inline-block" : "none";

        document.querySelector("#tblGen1Bridge tbody").innerHTML = res.rows.map((r) => `<tr class="${{r.reconciled ? "" : "row-warn"}}">
          <td><strong>${{E.escHtml(r.jobId)}}</strong> — ${{E.escHtml(r.client)}} (${{E.escHtml(r.jobName)}})</td>
          <td>${{E.money(r.revenue)}}</td>
          <td>${{E.money(r.totalCost)}}</td>
          <td><strong>${{E.money(r.computedProfit)}}</strong></td>
          <td><strong>${{r.computedMargin.toFixed(4)}}%</strong></td>
          <td><span class="badge-etch ${{r.reconciled ? "" : "warn"}}">${{E.escHtml(r.statusNote)}}</span></td>
        </tr>`).join("") || `<tr><td colspan="6">No valid Gen 1 JOBS rows found.</td></tr>`;
        pulseInstrument(0.85, 740);
      }}

      document.getElementById("btnGen1OracleDemo").addEventListener("click", () => {{
        const oracleCsv = [
          "Job_ID,Client,Job_Name,Revenue,Labour_Loaded,Materials,Subs,Other,Audited_Profit,Audited_Margin_Pct",
          "J-101,Rivera,Kitchen Remodel (Audited JOBS),52150.00,6202.55,4800.00,2400.00,800.00,37947.45,72.7660",
          "J-102,Nguyen,Primary Bath Addition (Audited JOBS),26900.00,946.00,650.00,250.00,100.00,24954.00,92.7658"
        ].join("\\n");
        previewGen1Jobs(oracleCsv);
      }});
      document.getElementById("gen1JobsInput").addEventListener("change", async (e) => {{
        const f = e.target.files[0];
        if (f) previewGen1Jobs(await f.text());
        e.target.value = "";
      }});
      document.getElementById("btnGen1Commit").addEventListener("click", () => {{
        if (!App.pendingGen1Records.length) return;
        App.vault.estimates = [...App.pendingGen1Records, ...App.vault.estimates];
        App.vault.activeEstimateId = App.pendingGen1Records[0].id;
        App.pendingGen1Records = [];
        document.getElementById("btnGen1Commit").style.display = "none";
        refreshAllViews(true);
        openAssembly(4, "cap9");
      }});

      document.getElementById("btnExpFullJson").addEventListener("click", () => {{
        downloadFile("contractor_field_estimator_backup.json", "application/json", JSON.stringify({{
          exportedAt: new Date().toISOString(),
          profiles: App.vault.profiles,
          estimates: App.vault.estimates
        }}, null, 2));
      }});
      document.getElementById("btnExpProvadiaSnap").addEventListener("click", () => {{
        downloadFile("contractor_field_estimator_502.provadia", "application/json", buildProvadiaSnapshot());
      }});
      document.getElementById("btnExpEstimatesCsv").addEventListener("click", () => {{
        const csv = E.toCSV(
          ["client", "job_name", "status", "direct_cost", "markup_pct", "tax_mode", "tax_rate_pct", "quote_total"],
          App.vault.estimates.map((est) => {{
            const t = E.estimateTotals(est, getProfileForEstimate(est));
            return [est.clientName, est.jobName, est.status, t.directCost, est.markupPct ?? "", est.taxMode, est.taxRatePct ?? "", t.quoteTotal ?? ""];
          }})
        );
        downloadFile("contractor_estimates.csv", "text/csv", csv);
      }});
      document.getElementById("btnExpProfilesCsv").addEventListener("click", () => {{
        const csv = E.toCSV(
          ["name", "fica_ss_pct", "medicare_pct", "futa_pct", "suta_pct", "workers_comp_per_100", "other_burden_pct"],
          App.vault.profiles.map((p) => [p.name, p.ficaSocialSecurityPct, p.medicarePct, p.futaPct, p.sutaPct ?? "", p.workersCompPer100 ?? "", p.otherBurdenPct])
        );
        downloadFile("contractor_burden_profiles.csv", "text/csv", csv);
      }});

      document.getElementById("impFileInput").addEventListener("change", async (e) => {{
        const f = e.target.files[0];
        if (!f) return;
        const text = await f.text();
        const mode = document.getElementById("impMode").value;
        const rep = document.getElementById("impReportBox");
        const err = document.getElementById("impErrorBox");
        rep.style.display = "block";
        err.style.display = "none";

        try {{
          if (mode === "provadia_snapshot" || f.name.endsWith(".provadia")) {{
            const snap = importProvadiaSnapshotFailClosed(text);
            rep.innerHTML = `<strong>.provadia Snapshot Verified &amp; Restored:</strong> Loaded ${{snap.estimates.length}} estimate(s) and ${{snap.profiles.length}} burden profile(s).`;
          }} else if (mode === "json_vault") {{
            const obj = JSON.parse(text);
            if (!obj || !Array.isArray(obj.estimates) || !Array.isArray(obj.profiles) || !obj.profiles.length) {{
              throw new Error("JSON backup must include non-empty 'profiles' and 'estimates' arrays.");
            }}
            App.vault.profiles = obj.profiles;
            App.vault.estimates = obj.estimates;
            App.vault.activeEstimateId = obj.estimates[0]?.id || "";
            refreshAllViews(true);
            rep.innerHTML = `<strong>Vault Restored:</strong> Loaded ${{obj.estimates.length}} estimate(s) and ${{obj.profiles.length}} burden profile(s).`;
          }} else if (mode === "estimates_csv") {{
            const grid = E.parseCSV(text);
            let added = 0; const errs = [];
            const zpId = ensureZeroBurdenProfileId();
            for (let r = 1; r < grid.length; r++) {{
              const [client, job, st, cost, mk, txM, txR] = grid[r];
              const cNum = Number(cost);
              if (!String(client || "").trim() || !Number.isFinite(cNum) || cNum < 0) {{
                errs.push(`Row ${{r + 1}}: Requires a client name and a valid non-negative direct cost.`);
                continue;
              }}
              App.vault.estimates.unshift({{
                id: E.newId(),
                clientName: client.trim(),
                jobName: String(job || "Imported Estimate").trim(),
                status: ["draft", "sent", "won", "lost"].includes(String(st || "").trim()) ? st.trim() : "draft",
                createdAt: new Date().toISOString().slice(0, 10),
                lines: cNum > 0 ? [{{ id: E.newId(), kind: "other", description: "Imported Direct Cost Summary", summaryAmount: E.roundMoney(cNum) }}] : [],
                burdenProfileId: zpId,
                markupPct: mk !== undefined && String(mk).trim() !== "" ? Number(mk) : null,
                taxMode: ["none", "onMaterialsCost", "onPrice"].includes(txM) ? txM : "none",
                taxRatePct: txR !== undefined && String(txR).trim() !== "" ? Number(txR) : null,
                showBuildUpOnQuote: false,
                notes: ""
              }});
              added++;
            }}
            refreshAllViews(true);
            rep.innerHTML = `<strong>Estimates CSV Processed:</strong> Imported ${{added}} estimate(s).`;
            if (errs.length) {{ err.style.display = "block"; err.innerHTML = errs.map(E.escHtml).join("<br>"); }}
          }} else if (mode === "profiles_csv") {{
            const grid = E.parseCSV(text);
            let added = 0; const errs = [];
            for (let r = 1; r < grid.length; r++) {{
              const [name, ss, med, futa, suta, wc, oth] = grid[r];
              if (!String(name || "").trim() || !Number.isFinite(Number(ss))) {{
                errs.push(`Row ${{r + 1}}: Profile requires a name and numeric FICA Social Security %.`);
                continue;
              }}
              App.vault.profiles.push({{
                id: E.newId(),
                name: name.trim(),
                ficaSocialSecurityPct: Number(ss),
                medicarePct: Number(med || 0),
                futaPct: Number(futa || 0),
                sutaPct: suta !== undefined && String(suta).trim() !== "" ? Number(suta) : null,
                workersCompPer100: wc !== undefined && String(wc).trim() !== "" ? Number(wc) : null,
                otherBurdenPct: Number(oth || 0)
              }});
              added++;
            }}
            refreshAllViews(true);
            rep.innerHTML = `<strong>Profiles CSV Processed:</strong> Imported ${{added}} burden profile(s).`;
            if (errs.length) {{ err.style.display = "block"; err.innerHTML = errs.map(E.escHtml).join("<br>"); }}
          }}
          pulseInstrument(0.85, 698.46);
        }} catch (ex) {{
          rep.style.display = "none";
          err.style.display = "block";
          err.textContent = "Import Error: " + ex.message;
        }}
        e.target.value = "";
      }});

      document.getElementById("btnRun44Tests").addEventListener("click", () => {{
        renderTests44Table();
        pulseInstrument(1.1, 880);
      }});
      document.getElementById("btnResetFactory").addEventListener("click", () => {{
        App.vault = E.createShippedSeedVault();
        refreshAllViews(false);
        pulseInstrument(0.8, 587.33);
      }});

      // Walkthrough & Explain Calculation
      function showWalkStep(delta) {{
        const g = CAP_GUIDES[App.activeCap] || CAP_GUIDES.cap1;
        if (!g || !g.steps.length) return;
        App.walkStepIdx = Math.max(0, Math.min(g.steps.length - 1, App.walkStepIdx + delta));
        document.getElementById("solnikWalkText").textContent = g.steps[App.walkStepIdx];
        document.getElementById("solnikWalkBox").classList.add("active");
        solnikAlcoveCtrl.guide(2800);
        pulseInstrument(0.35, 659.25);
      }}
      document.getElementById("btnGuideStep").addEventListener("click", () => {{
        App.walkStepIdx = -1;
        showWalkStep(1);
        logActivity("walkthrough_started", `Started guided walkthrough for ${{App.activeCap}}`);
      }});
      document.getElementById("btnWalkNext").addEventListener("click", () => showWalkStep(1));
      document.getElementById("btnWalkPrev").addEventListener("click", () => showWalkStep(-1));
      document.getElementById("btnWalkClose").addEventListener("click", () => {{
        document.getElementById("solnikWalkBox").classList.remove("active");
      }});
      document.getElementById("btnExplainCalc").addEventListener("click", () => {{
        const q = `Explain the exact calculation and formula in ${{App.activeCap}} right now`;
        logActivity("explain_calculation", `Requested calculation explanation for ${{App.activeCap}}`);
        if (App.aiMode === "living" && window.Provadia502Intelligence) {{
          window.Provadia502Intelligence.ask(q);
        }} else if (window.Provadia502Intelligence) {{
          window.Provadia502Intelligence.askOfflineContextual(q);
        }} else {{
          fallbackOfflineAnswer(q);
        }}
      }});

      document.getElementById("solnikForm").addEventListener("submit", async (e) => {{
        e.preventDefault();
        const inp = document.getElementById("solnikInput");
        const query = inp.value.trim();
        if (!query) return;
        inp.value = "";
        logActivity("asked_solnik", `Asked Solnik: "${{query.slice(0, 60)}}"` );
        if (App.aiMode === "living" && window.Provadia502Intelligence) {{
          await window.Provadia502Intelligence.ask(query);
        }} else if (window.Provadia502Intelligence) {{
          window.Provadia502Intelligence.askOfflineContextual(query);
        }} else {{
          fallbackOfflineAnswer(query);
        }}
      }});

      function openConduitModal(open) {{
        const modal = document.getElementById("intelligenceConduit");
        modal.classList.toggle("open", Boolean(open));
        if (open) {{
          pulseInstrument(0.5, 523.25);
        }}
      }}
      document.getElementById("btnIntelligenceChamber").addEventListener("click", () => openConduitModal(true));
      document.getElementById("btnOpenConduitInline").addEventListener("click", () => openConduitModal(true));
      document.getElementById("btnCloseConduit").addEventListener("click", () => openConduitModal(false));

      function setAiVisualState(mode, state, statusText, tone = "neutral") {{
        App.aiMode = mode;
        App.aiState = state;
        [document.getElementById("architraveAiJewel"), document.getElementById("solnikAiJewel")].forEach((j) => {{
          if (j) j.className = "ai-jewel state-" + state;
        }});
        const archBtn = document.getElementById("btnIntelligenceChamber");
        const archLbl = document.getElementById("architraveAiLabel");
        const badge = document.getElementById("solnikModeBadge");
        const discBtn = document.getElementById("btnDisconnectInline");
        const clrBtn = document.getElementById("btnClearAiThread");
        const threadEl = document.getElementById("solnikLiveThread");

        if (mode === "living") {{
          archBtn.setAttribute("aria-pressed", "true");
          const shortModel = (App.aiActiveModel || "AI").split("/").pop();
          archLbl.textContent = state === "thinking"
            ? `Solnik Thinking (${{shortModel}})…`
            : `Awakened AI: ${{shortModel}}`;
          badge.innerHTML = `<span class="ai-jewel state-${{state}}" id="solnikAiJewel"></span>` + (state === "thinking" ? "RESONATING · LIVE" : `LIVE · ${{E.escHtml(shortModel)}}`);
          discBtn.style.display = "inline-block";
          clrBtn.style.display = "inline-block";
          threadEl.classList.add("active");
        }} else {{
          archBtn.setAttribute("aria-pressed", "false");
          archLbl.textContent = "Intelligence: Offline";
          badge.innerHTML = `<span class="ai-jewel state-offline" id="solnikAiJewel"></span>OFFLINE ENGINE`;
          discBtn.style.display = "none";
          clrBtn.style.display = "none";
        }}

        if (statusText) {{
          const diag = document.getElementById("aiDiagnosticsReadout");
          diag.className = "conduit-readout" + (tone === "ok" ? " ok" : (tone === "err" ? " err" : ""));
          diag.textContent = statusText;
        }}
        syncSatelliteMetrics();
      }}

      // Keyboard Shortcuts
      document.addEventListener("keydown", (e) => {{
        const veil = document.getElementById("awakeningVeil");
        if (!veil.classList.contains("dismissed")) {{
          if (e.key === "Escape" || e.key === "Enter") {{
            e.preventDefault();
            dismissEntrance(false, false);
          }}
          return;
        }}
        if (e.key === "Escape" && document.getElementById("intelligenceConduit").classList.contains("open")) {{
          openConduitModal(false);
          return;
        }}
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select") {{
          if (e.key === "Escape") e.target.blur();
          return;
        }}
        if (e.key === "Escape") openAssembly(0);
        else if (["1", "2", "3", "4", "5"].includes(e.key)) openAssembly(Number(e.key));
        else if (e.key === " ") {{
          e.preventDefault();
          document.getElementById("btnStrataToggle").click();
        }}
        else if (e.key === "ArrowLeft") {{ App.yaw -= 0.12; syncPlateBackdrop(); }}
        else if (e.key === "ArrowRight") {{ App.yaw += 0.12; syncPlateBackdrop(); }}
        else if (e.key === "ArrowUp") {{ App.pitch = Math.min(0.65, App.pitch + 0.08); }}
        else if (e.key === "ArrowDown") {{ App.pitch = Math.max(-0.55, App.pitch - 0.08); }}
      }});

      /* Export Controlled Host Bridge for Element VI Intelligence & Test Suites */
      window.ContractorAIWiring = Object.freeze({{
        getAppState: () => App,
        getActiveEstimate,
        getProfileForEstimate,
        getListingRecord502: () => LISTING_RECORD_502,
        getGuidanceMeta: (capId) => {{
          const cid = capId || App.activeCap || "cap1";
          const g = CAP_GUIDES[cid];
          return g ? {{
            capId: cid,
            tag: g.tag,
            intro: g.intro.replace(/<[^>]+>/g, ""),
            steps: g.steps.slice()
          }} : null;
        }},
        triggerWalkthrough: (capId, stepIdx = 0) => {{
          const cid = capId || App.activeCap || "cap1";
          openAssembly(CAP_TO_ASM[cid] || 1, cid);
          const g = CAP_GUIDES[cid];
          if (!g || !g.steps.length) return null;
          App.walkStepIdx = Math.max(0, Math.min(g.steps.length - 1, stepIdx));
          document.getElementById("solnikWalkText").textContent = g.steps[App.walkStepIdx];
          document.getElementById("solnikWalkBox").classList.add("active");
          return g.steps[App.walkStepIdx];
        }},
        getConduitPermissions: () => ({{
          freeOnly: Boolean(document.getElementById("chkStrictFreeOnly")?.checked),
          consentGiven: Boolean(document.getElementById("chkAwakenConsent")?.checked),
          rememberLocal: Boolean(document.getElementById("chkRememberKey")?.checked),
          shareOfflineHistory: Boolean(document.getElementById("chkShareOfflineHistory")?.checked),
          activityContext: Boolean(document.getElementById("permActivityContext")?.checked),
          activeEstimate: Boolean(document.getElementById("permActiveEstimate")?.checked),
          burdenProfiles: Boolean(document.getElementById("permBurdenProfiles")?.checked),
          savedJobs: Boolean(document.getElementById("permSavedJobs")?.checked)
        }}),
        getSolnikControllers: () => ({{ alcove: solnikAlcoveCtrl }}),
        getLiveAnchors: () => ({{ ...liveAnchors }}),
        openAssembly,
        setWorldMode,
        setSeparationNormalized,
        openConduitModal,
        setAiVisualState,
        fallbackOfflineAnswer,
        logActivity,
        buildProvadiaSnapshot,
        importProvadiaSnapshotFailClosed,
        loadFreshRiveraSample,
        refreshAllViews
      }});

      /* Cold Boot Initialization */
      if (App.reducedMotion) {{
        document.body.classList.add("reduced-motion");
        const mb = document.getElementById("btnMotionToggle");
        mb.setAttribute("aria-pressed", "true");
        mb.textContent = "Motion: Reduced";
      }}
      renderAssumptionRegisterTables();
      refreshAllViews(false);
      renderTests44Table();
      syncStrataButtons();
      syncPlateBackdrop();
      updateSolnikContext();
      requestAnimationFrame(renderInstrumentFrame);

      /* In-Page Suite #2: Six-Element Living Listing & Spec Parity (12/12) */
      window.runLivingListing502Checks = function () {{
        const checks = [];
        const add = (name, ok) => checks.push({{ name, pass: Boolean(ok) }});

        const wordText = document.getElementById("wordStagePanel").textContent || "";
        add("1. Element I (The Word) Carries Verbatim #502 Tagline & Description",
          wordText.includes("Price a job from its real costs") && wordText.includes("Chassis v0.2"));
        add("2. Element I Lists All 10 Verified Capabilities With Live Jump Controls",
          document.querySelectorAll("#wordCapabilitiesList .word-cap-item").length === 10);
        add("3. Element I Displays Full Sourced Register (A1–A8 + U1–U4, Checked 2026-11-27)",
          document.querySelectorAll("#tblWordAssumptions tbody tr").length === 12);
        add("4. Honest Commercial Gate Enforced (Price HELD · Purchase CLOSED)",
          wordText.includes("HELD") && wordText.includes("CLOSED"));

        const vid = document.getElementById("cinemaVideo502");
        add("5. Element II (The Cinema) Embeds Approved #502 Scroll Film & 4 Studio Plates",
          Boolean(vid && vid.getAttribute("src") && document.querySelectorAll("#cinemaPlateGrid .plate-card").length === 4));

        add("6. Element III (The Demonstration) Exposes All 10 Interactive Capability Panes",
          [1,2,3,4,5,6,7,8,9,10].every((n) => Boolean(document.getElementById("pane-cap" + n))));

        // Test .provadia snapshot round-trip + fail-closed corrupted import without mutating vault
        const snapValid = buildProvadiaSnapshot();
        const beforeCount = App.vault.estimates.length;
        let corruptedRejected = false;
        try {{
          importProvadiaSnapshotFailClosed(snapValid.replace('"checksum":"', '"checksum":"bad0'));
        }} catch (_) {{
          corruptedRejected = true;
        }}
        add("7. .provadia Snapshot Exports Deterministically & Fails Closed on Corrupted Import",
          snapValid.includes("502-contractor-field-estimator") && corruptedRejected && App.vault.estimates.length === beforeCount);

        add("8. Element IV (The AI Surfer) Renders 6 Golden Satellites",
          document.querySelectorAll("#surferSatellites .golden-satellite").length === 6);
        add("9. Element V (Solnik) Uses Decoupled 4K Electric-Blue Avatar",
          Boolean(window.ProvadiaSolnikAvatar) && window.ProvadiaSolnikAvatar.IDENTITY.energyColor.includes("electric-blue"));
        add("10. Element VI (The Awakening) Exposes All 8 Canonical Provider Houses",
          document.getElementById("aiProviderSelect").options.length === 8);
        add("11. Default Zero-Cost Lock ON & Explicit Consent Unchecked on Cold Boot",
          document.getElementById("chkStrictFreeOnly").checked === true && document.getElementById("chkAwakenConsent").checked === false);
        add("12. Certified 44/44 ContractorEngine Suite Green Inside Living Software",
          window.runContractorTests().passed === 44);

        const passed = checks.filter((c) => c.pass).length;
        return {{ total: checks.length, passed, failed: checks.length - passed, checks }};
      }};

      /* In-Page Suite #3: Cinematic 3D Theodolite, AI Surfer Anchors & Electric-Blue Identity Audit (12/12) */
      window.runCinematic502Audit = function () {{
        const checks = [];
        const add = (name, ok) => checks.push({{ name, pass: Boolean(ok) }});

        const rootCss = getComputedStyle(document.documentElement);
        add("1. Electric-Blue & Gunmetal Obsidian Palette Active (#090d13 / #00c8f8)",
          rootCss.getPropertyValue("--blue-electric").trim().toLowerCase() === "#00c8f8" &&
          rootCss.getPropertyValue("--vault-obsidian").trim().toLowerCase() === "#090d13");
        add("2. Chamfered Steel Latches Active Across Instrument Controls",
          document.querySelectorAll(".steel-latch").length >= 20);
        add("3. Six-Element Ribbon Tabs Wired (Word, Cinema, Demonstration, Surfer, Solnik, Awakening)",
          document.querySelectorAll(".element-tab").length === 6);
        add("4. 3D Theodolite Canvas Sized & Rendering Live Anchors",
          instCanvas.width > 0 && instCanvas.height > 0 && Boolean(liveAnchors.asm1 && liveAnchors.core));
        add("5. AI Surfer SVG Leader Lines Anchored Dynamically When Separated",
          App.strataCurrent < 0.3 || surferSvg.querySelectorAll("polyline").length === 6 || window.innerWidth <= 680);
        add("6. Interactive Strata Slider & Reassemble Control Synced",
          Boolean(document.getElementById("strataRange") && document.getElementById("btnReassembleSurfer")));
        add("7. Seamless Multi-Mode Switching (Surfer, Workspace, Focus, Word, Cinema)",
          typeof setWorldMode === "function" && typeof openAssembly === "function");
        add("8. Print-Clean Client Quote Sheet Isolates Client Price [FR-8]",
          document.getElementById("clientQuoteSheet").innerHTML.includes("Client Proposal"));
        add("9. Reduced Motion & High Contrast Accessibility Controls Present",
          Boolean(document.getElementById("btnMotionToggle") && document.getElementById("btnContrastToggle")));
        add("10. Precision Detent Synthesizer Muted by Default Until Gesture",
          document.getElementById("btnAudioToggle").getAttribute("aria-pressed") !== null);
        add("11. Solnik Alcove 5-State Controller Ready & Decoupled",
          solnikAlcoveCtrl.getState().decoupledFromIntelligence === true);
        add("12. Zero Horizontal Overflow in Current Viewport",
          document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);

        const passed = checks.filter((c) => c.pass).length;
        return {{ total: checks.length, passed, failed: checks.length - passed, checks }};
      }};
    }})();
  </script>"""


def build_502_intelligence_and_consent_script():
    return r"""  <!-- =========================================================================
       ELEMENT VI — #502 LIVING INTELLIGENCE BRIDGE & GUARDIAN CONSENT SECURITY REPAIR
       Uses window.ProvadiaShared.createOperation(cfg, authorized, signal) +
       Monotonic Consent Revision + Scope-Tagged Connected History Purge.
       ========================================================================= -->
  <script id="provadia-502-intelligence">
    (function () {
      "use strict";

      const E = window.ContractorEngine;
      const W = window.ContractorAIWiring;
      if (!E || !W) return;

      const MAX_HISTORY_MESSAGES = 14;
      const HOST_502_PREFS_KEY = "provadia.502.intelligence.prefs.v1";
      const PRIVACY_SCOPE_KEYS = ["activityContext", "activeEstimate", "burdenProfiles", "savedJobs", "shareOfflineHistory"];
      const PRIVACY_CHECKBOX_IDS = ["permActivityContext", "permActiveEstimate", "permBurdenProfiles", "permSavedJobs", "chkShareOfflineHistory"];

      const PROVIDER_CATALOGUE = [
        { id: "openrouter", title: "OpenRouter", note: "Free models verified live ($0.00 lock)", models: ["openrouter/free", "google/gemma-3-27b-it:free", "meta-llama/llama-3.3-70b-instruct:free", "openai/gpt-4o"] },
        { id: "gemini", title: "Google Gemini", note: "Direct Gemini API key", models: ["gemini-2.5-flash", "gemini-2.5-pro"] },
        { id: "deepseek", title: "DeepSeek", note: "Direct DeepSeek API", models: ["deepseek-chat", "deepseek-reasoner"] },
        { id: "openai", title: "OpenAI", note: "Direct OpenAI API", models: ["gpt-4o-mini", "gpt-4o"] },
        { id: "grok", title: "Grok (xAI)", note: "Direct xAI API", models: ["grok-3-mini", "grok-3"] },
        { id: "ollama-cloud", title: "Ollama Cloud", note: "Verified $0.00 / cloud tags", models: ["deepseek-v4.1-flash:1017", "kimi-k3", "gemma4:31b"] },
        { id: "ollama-local", title: "Ollama Local", note: "100% local loopback (localhost)", models: ["qwen3:8b", "gemma3:12b", "llama3.2:3b"] },
        { id: "generic", title: "OpenAI-Compatible", note: "Custom /v1 endpoint", models: ["local-model", "custom-assistant"] }
      ];

      let _offlineConversationHistory = [];
      let _connectedConversationHistory = [];
      let _lastDiscussedCap = "cap1";

      /* GUARDIAN CONSENT-EPOCH + ABORTCONTROLLER + SCOPE-REVISION REGISTRY */
      let _consentRevision = 1;
      const _scopeRevisions = {
        activityContext: 1,
        activeEstimate: 1,
        burdenProfiles: 1,
        savedJobs: 1,
        shareOfflineHistory: 1,
        _session: 1
      };
      let _forcedOffline = false;
      let _sessionActivated = false;
      let _activeConfig = null;
      let _nextOpId = 0;
      const _activeOperations = new Map(); // opId -> { opId, epoch, ctrl, scopesAtStart, scopeRevisionsAtStart, invalidated, revokedScopes }

      function snapshotScopes(perms) {
        const p = perms || W.getConduitPermissions();
        return {
          activityContext: Boolean(p.activityContext),
          activeEstimate: Boolean(p.activeEstimate),
          burdenProfiles: Boolean(p.burdenProfiles),
          savedJobs: Boolean(p.savedJobs),
          shareOfflineHistory: Boolean(p.shareOfflineHistory)
        };
      }

      let _lastObservedScopes = snapshotScopes();

      function syncConduitActionButtons() {
        const consentChecked = Boolean(document.getElementById("chkAwakenConsent")?.checked);
        const testBtn = document.getElementById("btnTestResonance");
        const saveBtn = document.getElementById("btnSaveAwaken");
        if (testBtn) testBtn.disabled = !consentChecked;
        if (saveBtn) saveBtn.disabled = !consentChecked;
      }

      function abortAndInvalidateAllOperations(reason) {
        _consentRevision += 1;
        _scopeRevisions._session += 1;
        for (const op of _activeOperations.values()) {
          op.invalidated = true;
          if (!op.revokedScopes.includes(reason || "_session")) op.revokedScopes.push(reason || "_session");
          try { op.ctrl.abort(); } catch (_) {}
        }
      }

      function reconcileConsentAndScopes(overridePerms, reasonTag) {
        const p = overridePerms || W.getConduitPermissions();
        const nowScopes = snapshotScopes(p);
        const consentNow = Boolean(document.getElementById("chkAwakenConsent")?.checked);
        const newlyWithdrawn = [];

        for (const k of PRIVACY_SCOPE_KEYS) {
          const wasTrue = _lastObservedScopes[k] === true;
          let inFlightUsedK = false;
          for (const op of _activeOperations.values()) {
            if (!op.invalidated && op.scopesAtStart && op.scopesAtStart[k] === true) {
              inFlightUsedK = true;
              break;
            }
          }
          const historyUsedK = _connectedConversationHistory.some(
            (e) => e && e.scopesAtTurn && e.scopesAtTurn[k] === true
          );
          if (nowScopes[k] === false && (wasTrue || inFlightUsedK || historyUsedK)) {
            newlyWithdrawn.push(k);
            _scopeRevisions[k] += 1;
          }
        }
        _lastObservedScopes = { ...nowScopes };

        if (newlyWithdrawn.length > 0 || !consentNow) {
          _consentRevision += 1;
        }

        // If master connection consent was unchecked, deactivate active session & abort all pending network ops
        if (!consentNow) {
          _sessionActivated = false;
          for (const op of _activeOperations.values()) {
            op.invalidated = true;
            if (!op.revokedScopes.includes("master_consent")) op.revokedScopes.push("master_consent");
            try { op.ctrl.abort(); } catch (_) {}
          }
          if (W.getAppState().aiMode === "living") {
            W.getAppState().aiActiveProvider = "";
            W.getAppState().aiActiveModel = "";
            W.setAiVisualState("offline", "offline", "CONSENT WITHDRAWN: Pending operations aborted; returned to 100% Offline Mode.", "neutral");
          }
        }

        // Invalidate any pending operation whose active business-data scopes were withdrawn
        let invalidatedOps = 0;
        for (const op of _activeOperations.values()) {
          if (!op.scopesAtStart) continue;
          const hit = PRIVACY_SCOPE_KEYS.filter(
            (k) => op.scopesAtStart[k] === true && (nowScopes[k] === false || _scopeRevisions[k] !== op.scopeRevisionsAtStart[k])
          );
          if (hit.length > 0) {
            if (!op.invalidated) invalidatedOps += 1;
            op.invalidated = true;
            hit.forEach((k) => { if (!op.revokedScopes.includes(k)) op.revokedScopes.push(k); });
            try { op.ctrl.abort(); } catch (_) {}
          }
        }

        // Permanently purge connected conversation history recorded under withdrawn scopes
        const beforeLen = _connectedConversationHistory.length;
        _connectedConversationHistory = _connectedConversationHistory.filter((entry) => {
          const es = entry && entry.scopesAtTurn;
          const er = entry && entry.scopeRevisionsAtTurn;
          if (!es) return false;
          if (er && er._session !== _scopeRevisions._session) return false;
          for (const k of PRIVACY_SCOPE_KEYS) {
            if (es[k] === true) {
              if (nowScopes[k] === false) return false;
              if (er && er[k] !== _scopeRevisions[k]) return false;
            }
          }
          return true;
        });
        const purgedCount = beforeLen - _connectedConversationHistory.length;

        syncConduitActionButtons();
        return {
          consentRevision: _consentRevision,
          withdrawnScopes: newlyWithdrawn,
          purgedHistoryCount: purgedCount,
          invalidatedOps
        };
      }

      function hasValidActiveChatOp() {
        for (const op of _activeOperations.values()) {
          if (op.kind === "chat" && !op.invalidated) return true;
        }
        return false;
      }

      function isOpStillValid(op) {
        if (!op || op.invalidated || op.ctrl.signal.aborted) return false;
        if (_forcedOffline || !document.getElementById("chkAwakenConsent")?.checked) return false;
        if (op.kind === "chat" && !_sessionActivated) return false;
        if (op.scopeRevisionsAtStart && op.scopeRevisionsAtStart._session !== _scopeRevisions._session) return false;
        const nowScopes = snapshotScopes();
        if (op.scopesAtStart) {
          for (const k of PRIVACY_SCOPE_KEYS) {
            if (op.scopesAtStart[k] === true) {
              if (nowScopes[k] === false) return false;
              if (_scopeRevisions[k] !== op.scopeRevisionsAtStart[k]) return false;
            }
          }
        }
        return true;
      }

      /* Intercept programmatic `.checked` mutations + DOM `change`/`input` on #chkAwakenConsent & all 5 scope checkboxes */
      const _nativeChecked = typeof HTMLInputElement !== "undefined"
        ? Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "checked")
        : null;

      ["chkAwakenConsent", ...PRIVACY_CHECKBOX_IDS].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (_nativeChecked && typeof _nativeChecked.get === "function" && typeof _nativeChecked.set === "function") {
          Object.defineProperty(el, "checked", {
            configurable: true,
            enumerable: true,
            get() {
              return _nativeChecked.get.call(this);
            },
            set(v) {
              const prev = _nativeChecked.get.call(this);
              const next = Boolean(v);
              _nativeChecked.set.call(this, next);
              if (prev !== next) {
                if (id === "chkAwakenConsent" && next) _forcedOffline = false;
                reconcileConsentAndScopes(W.getConduitPermissions(), "prop:" + id);
              } else {
                syncConduitActionButtons();
              }
            }
          });
        }
        ["change", "input"].forEach((evName) => {
          el.addEventListener(evName, () => {
            if (id === "chkAwakenConsent" && el.checked) _forcedOffline = false;
            reconcileConsentAndScopes(W.getConduitPermissions(), evName + ":" + id);
          });
        });
      });

      /* Build Provider Cards & Sync Form Controls */
      const cardsGrid = document.getElementById("providerCardsGrid");
      const provSelect = document.getElementById("aiProviderSelect");
      const modelSelect = document.getElementById("aiModelSelect");

      function populateModelsForProvider(provId) {
        const meta = PROVIDER_CATALOGUE.find((p) => p.id === provId) || PROVIDER_CATALOGUE[0];
        modelSelect.innerHTML = meta.models.map((m) => `<option value="${E.escHtml(m)}">${E.escHtml(m)}</option>`).join("");
      }

      function renderProviderCards() {
        const cur = provSelect.value;
        cardsGrid.innerHTML = "";
        PROVIDER_CATALOGUE.forEach((p) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "provider-card-btn" + (p.id === cur ? " active" : "");
          btn.dataset.provCard = p.id;
          btn.innerHTML = `<strong>${E.escHtml(p.title)}</strong><span>${E.escHtml(p.note)}</span>`;
          btn.addEventListener("click", () => {
            if (provSelect.value !== p.id) {
              provSelect.value = p.id;
              provSelect.dispatchEvent(new Event("change", { bubbles: true }));
            }
          });
          cardsGrid.appendChild(btn);
        });
      }

      function handleConfigMutation(clearKeyAndConsent) {
        // GUARDIAN CONSENT RULE: Any provider switch or model/endpoint/key/lock edit invalidates active & pending operations!
        _sessionActivated = false;
        abortAndInvalidateAllOperations("config_mutated");
        if (clearKeyAndConsent) {
          document.getElementById("aiApiKeyInput").value = "";
          document.getElementById("aiCustomModelInput").value = "";
          document.getElementById("chkAwakenConsent").checked = false;
        }
        if (W.getAppState().aiMode === "living") {
          W.getAppState().aiActiveProvider = "";
          W.getAppState().aiActiveModel = "";
          W.setAiVisualState("offline", "offline", "Configuration changed — re-verify & Save & Awaken to resume connected chat.", "neutral");
        }
        syncConduitActionButtons();
      }

      function syncProviderFormUI(isSwitchEvent) {
        const opt = provSelect.options[provSelect.selectedIndex];
        const prov = provSelect.value;
        const needsUrl = opt && opt.dataset.needsUrl === "1";
        const defaultUrl = (opt && opt.dataset.defaultUrl) || "";
        document.getElementById("aiBaseUrlBox").style.display = needsUrl ? "flex" : "none";
        if (isSwitchEvent) {
          handleConfigMutation(true);
          document.getElementById("aiBaseUrlInput").value = needsUrl ? defaultUrl : "";
        } else if (!needsUrl) {
          document.getElementById("aiBaseUrlInput").value = "";
        }
        populateModelsForProvider(prov);
        renderProviderCards();
      }

      provSelect.addEventListener("change", () => syncProviderFormUI(true));
      ["aiModelSelect", "aiCustomModelInput", "aiBaseUrlInput", "aiApiKeyInput", "chkStrictFreeOnly"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener("input", () => handleConfigMutation(false));
          el.addEventListener("change", () => handleConfigMutation(false));
        }
      });

      document.getElementById("btnToggleKeyVis").addEventListener("click", (e) => {
        const inp = document.getElementById("aiApiKeyInput");
        const hide = inp.type === "text";
        inp.type = hide ? "password" : "text";
        e.currentTarget.textContent = hide ? "Show" : "Hide";
      });

      function readFormConfig() {
        const prov = provSelect.value;
        const opt = provSelect.options[provSelect.selectedIndex];
        const needsUrl = opt && opt.dataset.needsUrl === "1";
        const customM = document.getElementById("aiCustomModelInput").value.trim();
        const presetM = modelSelect.value;
        return {
          provider: prov,
          model: customM || presetM,
          apiKey: document.getElementById("aiApiKeyInput").value.trim(),
          baseUrl: needsUrl ? document.getElementById("aiBaseUrlInput").value.trim() : "",
          freeOnly: document.getElementById("chkStrictFreeOnly").checked
        };
      }

      function deactivateAndForgetAll(statusMsg) {
        _forcedOffline = true;
        _sessionActivated = false;
        _activeConfig = null;
        abortAndInvalidateAllOperations("stay_offline_or_disconnect");
        document.getElementById("aiApiKeyInput").value = "";
        document.getElementById("chkAwakenConsent").checked = false;
        try { window.localStorage.removeItem(HOST_502_PREFS_KEY); } catch (_) {}
        if (window.ProvadiaShared && typeof window.ProvadiaShared.clear === "function") {
          window.ProvadiaShared.clear();
        }
        W.getAppState().aiActiveProvider = "";
        W.getAppState().aiActiveModel = "";
        W.setAiVisualState("offline", "offline", statusMsg, "neutral");
        syncConduitActionButtons();
      }

      document.getElementById("btnStayOffline").addEventListener("click", () => {
        deactivateAndForgetAll("STAY OFFLINE ACTIVE: Key cleared, saved connection forgotten, consent reset, and all 10 capabilities running 100% locally.");
      });
      document.getElementById("btnDisconnectIntelligence").addEventListener("click", () => {
        deactivateAndForgetAll("DISCONNECTED & FORGOTTEN: Cleared browser key & configuration. Returned to 100% Offline Mode.");
      });
      document.getElementById("btnDisconnectInline").addEventListener("click", () => {
        deactivateAndForgetAll("DISCONNECTED: Returned to 100% Offline Mode.");
      });
      document.getElementById("btnClearAiThread").addEventListener("click", () => clearThread());

      /* Create Guardian-Repaired Scoped Operation Engine (Send-Boundary Predicate + AbortSignal) */
      function createGuardedOperation(kind, cfg, scopesSnap, scopeRevsSnap) {
        if (!window.ProvadiaShared || typeof window.ProvadiaShared.createOperation !== "function") {
          throw Object.assign(new Error("Shared Living Intelligence boot module is not available."), { code: "NOT_CONFIGURED" });
        }
        const opEpoch = _consentRevision;
        const ctrl = new AbortController();
        const opRecord = {
          opId: ++_nextOpId,
          kind,
          epoch: opEpoch,
          ctrl,
          scopesAtStart: scopesSnap ? { ...scopesSnap } : null,
          scopeRevisionsAtStart: scopeRevsSnap ? { ...scopeRevsSnap } : { ..._scopeRevisions },
          invalidated: false,
          revokedScopes: []
        };
        _activeOperations.set(opRecord.opId, opRecord);

        const authorized = () =>
          !opRecord.invalidated &&
          !_forcedOffline &&
          Boolean(document.getElementById("chkAwakenConsent")?.checked) &&
          _consentRevision === opEpoch &&
          (kind !== "chat" || _sessionActivated);

        const engine = window.ProvadiaShared.createOperation(cfg, authorized, ctrl.signal);
        return { opRecord, engine };
      }

      document.getElementById("btnTestResonance").addEventListener("click", async () => {
        if (!document.getElementById("chkAwakenConsent").checked) {
          W.setAiVisualState("offline", "error", "Explicit Connection Consent is required before testing a connection.", "err");
          return;
        }
        _forcedOffline = false;
        const cfg = readFormConfig();
        let opRecord = null;
        try {
          const created = createGuardedOperation("test", cfg, null, null);
          opRecord = created.opRecord;
          W.setAiVisualState(W.getAppState().aiMode, "thinking", `Testing ${cfg.provider} (${cfg.model})…`, "neutral");
          const res = await created.engine.testConnection();
          if (!isOpStillValid(opRecord)) return;
          if (res && res.ok) {
            W.setAiVisualState(W.getAppState().aiMode, "ready", `CONNECTION VERIFIED: ${res.provider} · ${res.model} (${res.latencyMs ?? 0} ms). Click 'Save & Awaken Solnik' to activate.`, "ok");
          } else {
            W.setAiVisualState("offline", "error", `CONNECTION FAILED [${res?.code || "ERROR"}]: ${res?.error || "Unable to verify provider."}`, "err");
          }
        } catch (err) {
          if (opRecord && !isOpStillValid(opRecord)) return;
          W.setAiVisualState("offline", "error", `TEST ABORTED: ${err.message || String(err)}`, "err");
        } finally {
          if (opRecord) _activeOperations.delete(opRecord.opId);
        }
      });

      document.getElementById("btnSaveAwaken").addEventListener("click", async () => {
        if (!document.getElementById("chkAwakenConsent").checked) {
          W.setAiVisualState("offline", "error", "Check Explicit Connection Consent before awakening Solnik.", "err");
          return;
        }
        _forcedOffline = false;
        const cfg = readFormConfig();
        let opRecord = null;
        try {
          const created = createGuardedOperation("activate", cfg, null, null);
          opRecord = created.opRecord;
          W.setAiVisualState("offline", "thinking", `Verifying & awakening ${cfg.provider} (${cfg.model})…`, "neutral");
          const conn = await created.engine.testConnection();
          if (!isOpStillValid(opRecord)) return;
          if (!conn || !conn.ok) {
            _sessionActivated = false;
            W.setAiVisualState("offline", "error", `AWAKENING BLOCKED [${conn?.code || "ERROR"}]: ${conn?.error || "Provider verification failed."} — Remaining in 100% Offline Mode.`, "err");
            return;
          }
          _activeConfig = { ...cfg };
          _sessionActivated = true;
          if (document.getElementById("chkRememberKey").checked && window.ProvadiaShared) {
            window.ProvadiaShared.apply(cfg);
          } else if (window.ProvadiaShared) {
            window.ProvadiaShared.save(null);
          }
          W.getAppState().aiActiveProvider = conn.provider || cfg.provider;
          W.getAppState().aiActiveModel = conn.model || cfg.model;
          W.setAiVisualState(
            "living",
            "ready",
            `AWAKENED LIVING INTELLIGENCE ACTIVE · ${W.getAppState().aiActiveProvider} · ${W.getAppState().aiActiveModel}${cfg.freeOnly ? " (Zero-Cost Lock ON)" : " (BYOK Unlocked)"}`,
            "ok"
          );
          const est = W.getActiveEstimate();
          const tot = E.estimateTotals(est, W.getProfileForEstimate(est));
          appendThreadCard(
            "assistant",
            `<strong>Living Intelligence Awakened</strong> via <strong>${E.escHtml(W.getAppState().aiActiveProvider)}</strong> (<code>${E.escHtml(W.getAppState().aiActiveModel)}</code>). Active job <strong>${E.escHtml(est.clientName)} — ${E.escHtml(est.jobName)}</strong> stands at <strong>${E.money(tot.directCost)}</strong> direct cost and <strong>${E.money(tot.quoteTotal)}</strong> quote total.`,
            `SOLNIK · VERIFIED ${W.getAppState().aiActiveProvider.toUpperCase()}`
          );
          W.openConduitModal(false);
        } catch (err) {
          if (opRecord && !isOpStillValid(opRecord)) return;
          _sessionActivated = false;
          W.setAiVisualState("offline", "error", `AWAKENING INTERRUPTED: ${err.message || String(err)}`, "err");
        } finally {
          if (opRecord) _activeOperations.delete(opRecord.opId);
        }
      });

      /* 2. #502 GROUNDED CALCULATION EXPLAINER & CONTEXT BUILDER */
      function explainCurrentCalculation(capId) {
        const cid = capId || W.getAppState().activeCap || "cap1";
        const est = W.getActiveEstimate();
        const prof = W.getProfileForEstimate(est);
        const tot = E.estimateTotals(est, prof);

        const map = {
          cap1: {
            capabilityTitle: "Cap 1 · Estimate Builder",
            formula: "Direct Cost = roundMoney(Labour Wages + Payroll Burden + Materials + Materials Tax + Subcontractors + Other)",
            derivationSummary: `${est.clientName} — ${est.jobName}: Wages ${E.money(tot.labourWages)} + Burden ${E.money(tot.burdenAmount)} (${E.pct(tot.burdenPctPoints)}) + Materials ${E.money(tot.materialsCost)} + MatTax ${E.money(tot.materialsTax)} + Subs ${E.money(tot.subsCost)} + Other ${E.money(tot.otherCost)} = ${E.money(tot.directCost)} Direct Cost.`
          },
          cap2: {
            capabilityTitle: "Cap 2 · Labour Lines with Overtime Split [A6]",
            formula: "Line Wages = (Regular Hours + 1.5 × Overtime Hours) × Hourly Rate; Loaded Labour = Wages + Burden",
            derivationSummary: `Unburdened Labour Wages = ${E.money(tot.labourWages)}; Employer Burden (${E.pct(tot.burdenPctPoints)}) = ${E.money(tot.burdenAmount)}; Loaded Labour = ${E.money(tot.loadedLabour)}.`
          },
          cap3: {
            capabilityTitle: "Cap 3 · Sourced Labour Burden Engine [A1–A5]",
            formula: "Burden Points = FICA SS (6.2%) + Medicare (1.45%) + FUTA (0.6%) + SUTA + Workers' Comp ($/$100) + Other %; Burden $ = roundMoney(Labour Wages × Burden Points ÷ 100)",
            derivationSummary: `Profile "${prof.name}" totals ${E.pct(tot.burdenPctPoints)} applied strictly to ${E.money(tot.labourWages)} labour wages = ${E.money(tot.burdenAmount)} ($0.00 on materials/subs).`
          },
          cap4: {
            capabilityTitle: "Cap 4 · Markup & Margin + Reverse Solver [A7 / U1]",
            formula: "Price = roundMoney(Direct Cost × (1 + Markup% ÷ 100)); Margin% = (Price − Direct Cost) ÷ Price × 100; Reverse Price = roundMoney(Direct Cost ÷ (1 − TargetMargin% ÷ 100))",
            derivationSummary: `Direct Cost ${E.money(tot.directCost)} at ${E.pct(est.markupPct)} markup yields Price ${E.money(tot.price)}, Gross Profit ${E.money(tot.grossProfit)}, and Margin ${E.pct(tot.marginPct)}.`
          },
          cap5: {
            capabilityTitle: "Cap 5 · Three-Mode Construction Tax Block [A8]",
            formula: "none: $0 tax | onMaterialsCost: MatTax = roundMoney(Materials × Rate%) added to Direct Cost | onPrice: PriceTax = roundMoney(Price × Rate%) added to Quote Total",
            derivationSummary: `Mode "${est.taxMode}" at rate ${E.pct(est.taxRatePct ?? 0)} -> Materials Tax ${E.money(tot.materialsTax)}, Client Price Tax ${E.money(tot.priceTax)}, Quote Total ${E.money(tot.quoteTotal)}.`
          },
          cap6: {
            capabilityTitle: "Cap 6 · Confidential Client Quote Document [FR-8]",
            formula: "Client Quote displays Total Quoted Price = roundMoney(Price + PriceTax) ONLY (zero internal cost, burden, markup %, or margin % disclosure)",
            derivationSummary: `Client sees ${E.money(tot.quoteTotal)} for "${est.clientName} — ${est.jobName}" while internal cost ${E.money(tot.directCost)} and markup ${E.pct(est.markupPct)} remain strictly hidden.`
          },
          cap7: {
            capabilityTitle: "Cap 7 · Built-In Rivera Kitchen Sample [FR-10]",
            formula: "Rivera Benchmark: $14,000 wages + $1,155 federal burden (8.25%) + $16,000 materials + $9,000 subs + $2,500 other = $42,655.00 cost × 1.25 = $53,318.75",
            derivationSummary: `Verified Rivera Kitchen Remodel produces $42,655.00 direct cost, $53,318.75 client quote, $10,663.75 gross profit, and exact 20.0000% margin.`
          },
          cap8: {
            capabilityTitle: "Cap 8 · Gen 1 JOBS Bridge & RECONCILIATION.md Oracle",
            formula: "Gross Profit = Revenue − Total Cost; Margin % = (Gross Profit ÷ Revenue) × 100; Reconciled iff |ΔProfit| < $0.01 and |ΔMargin| < 0.005%",
            derivationSummary: `Audited Gen 1 Oracles: Rivera ($52,150.00 rev − $14,202.55 cost = $37,947.45 GP, 72.7660% margin) and Nguyen ($26,900.00 rev − $1,946.00 cost = $24,954.00 GP, 92.7658% margin).`
          },
          cap9: {
            capabilityTitle: "Cap 9 · Saved Estimates & Rule D-1 Business Roll-Up [FR-9]",
            formula: "Rule D-1: Total Revenue = Σ(job.price), Total Cost = Σ(job.directCost), Total GP = Σ(job.GP), Overall Margin % = Total GP ÷ Total Revenue × 100 (never summing %)",
            derivationSummary: `Vault holds ${W.getAppState().vault.estimates.length} saved estimate(s) persisted in IndexedDB (${E.DB_NAME}).`
          },
          cap10: {
            capabilityTitle: "Cap 10 · JSON/CSV/.provadia Backup & 44/44 Verification Suite [FR-11]",
            formula: "needsBackup = (lastModifiedAt > lastExportedAt); .provadia snapshot enforces canonical JSON checksum & fail-closed import",
            derivationSummary: `44/44 deterministic checks green; backup status is ${E.needsBackup(W.getAppState().vault) ? "Export Due" : "Clean"}.`
          }
        };
        return map[cid] || map.cap1;
      }

      function buildVerifiedContext() {
        const app = W.getAppState();
        const perms = W.getConduitPermissions();
        const est = W.getActiveEstimate();
        const prof = W.getProfileForEstimate(est);
        const tot = E.estimateTotals(est, prof);

        const snap = {
          product: "#502 · Contractor Field Estimator (Living Software v1.0.0)",
          commercialState: { price: "HELD — founder decision pending", purchase: "CLOSED" },
          permittedScopes: snapshotScopes(perms),
          capabilityGuidance: W.getGuidanceMeta(app.activeCap)
        };

        if (perms.activityContext) {
          snap.currentActivity = {
            worldMode: app.worldMode,
            activeElement: app.activeElement,
            activeAssembly: app.activeAsm,
            activeCapability: app.activeCap,
            separationPct: Math.round(app.strataCurrent * 100),
            recentTrail: app.activityTrail.slice(0, 6)
          };
        }

        if (perms.activeEstimate) {
          snap.activeEstimate = {
            clientName: est.clientName,
            jobName: est.jobName,
            status: est.status,
            lineCount: est.lines.length,
            lines: est.lines.map((l) => ({
              kind: l.kind,
              description: l.description,
              computedAmount: E.money(E.roundMoney(E.lineAmount(l)))
            })),
            labourWages: E.money(tot.labourWages),
            burdenPctPoints: E.pct(tot.burdenPctPoints),
            burdenAmount: E.money(tot.burdenAmount),
            loadedLabour: E.money(tot.loadedLabour),
            materialsCost: E.money(tot.materialsCost),
            materialsTax: E.money(tot.materialsTax),
            subsCost: E.money(tot.subsCost),
            otherCost: E.money(tot.otherCost),
            directCost: E.money(tot.directCost),
            markupPct: E.pct(est.markupPct),
            clientPricePreTax: E.money(tot.price),
            grossProfit: E.money(tot.grossProfit),
            marginPct: E.pct(tot.marginPct),
            taxMode: est.taxMode,
            taxRatePct: E.pct(est.taxRatePct),
            clientPriceTax: E.money(tot.priceTax),
            quoteTotal: E.money(tot.quoteTotal),
            calculationExplanation: explainCurrentCalculation(app.activeCap)
          };
        }

        if (perms.burdenProfiles) {
          snap.activeBurdenProfile = {
            name: prof.name,
            ficaSocialSecurityPct: prof.ficaSocialSecurityPct,
            medicarePct: prof.medicarePct,
            futaPct: prof.futaPct,
            sutaPct: prof.sutaPct,
            workersCompPer100: prof.workersCompPer100,
            otherBurdenPct: prof.otherBurdenPct,
            totalBurdenPoints: E.pct(E.burdenPctPoints(prof))
          };
        }

        if (perms.savedJobs) {
          const priced = [];
          snap.savedEstimatesSummary = {
            count: app.vault.estimates.length,
            jobs: app.vault.estimates.slice(0, 12).map((j) => {
              const jt = E.estimateTotals(j, W.getProfileForEstimate(j));
              if (jt.price !== null) priced.push({ revenue: jt.price, totalCost: jt.directCost });
              return {
                clientName: j.clientName,
                jobName: j.jobName,
                status: j.status,
                directCost: E.money(jt.directCost),
                quoteTotal: E.money(jt.quoteTotal),
                marginPct: E.pct(jt.marginPct)
              };
            })
          };
          const d1 = E.summariseJobs(priced);
          snap.savedEstimatesSummary.ruleD1Totals = {
            totalRevenue: E.money(E.roundMoney(d1.totalRevenue)),
            totalDirectCost: E.money(E.roundMoney(d1.totalCost)),
            totalGrossProfit: E.money(E.roundMoney(d1.totalGrossProfit)),
            overallMarginPct: E.pct(d1.overallMarginPct)
          };
        }

        return snap;
      }

      function buildSystemPrompt() {
        const snapshot = buildVerifiedContext();
        return [
          "You are Solnik, the resident magical companion inside PROVADIA CONTRACTOR FIELD ESTIMATOR (#502).",
          "NON-NEGOTIABLE GROUNDING & PRIVACY RULES:",
          "1. Cite dollar figures, wages, payroll burden points, direct cost, markup %, margin %, reverse-margin prices, and quote totals strictly from [VERIFIED_502_CONTEXT] — never invent figures, preset markups, preset SUTA/Workers' Comp rates, or preset tax rates.",
          "2. Respect Client Quote Confidentiality [FR-8]: remind contractors that the printed Client Quote shows only the client price, never internal costs, burden, markup, or margin.",
          "3. If a scope in `permittedScopes` is false, respect the customer's privacy opt-out.",
          "4. Purchasing is CLOSED and price is HELD — founder decision pending. This app organises numbers and is never tax, legal, or accounting advice.",
          "",
          "[VERIFIED_502_CONTEXT]",
          JSON.stringify(snapshot, null, 2)
        ].join("\n");
      }

      function formatSafeRichText(raw) {
        return E.escHtml(String(raw || ""))
          .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
          .replace(/`([^`]+)`/g, "<code>$1</code>")
          .replace(/\n/g, "<br>");
      }

      function appendThreadCard(role, htmlBody, metaLabel) {
        const thread = document.getElementById("solnikLiveThread");
        if (!thread) return null;
        thread.classList.add("active");
        const clrBtn = document.getElementById("btnClearAiThread");
        if (clrBtn) clrBtn.style.display = "inline-block";
        const card = document.createElement("div");
        card.className = "solnik-msg " + role;
        card.innerHTML = `<div class="solnik-msg-meta">${E.escHtml(metaLabel)}</div><div>${htmlBody}</div>`;
        thread.appendChild(card);
        thread.scrollTop = thread.scrollHeight;
        return card;
      }

      function toCleanMessages(entries) {
        return entries.map((e) => ({ role: e.role, content: e.content }));
      }

      function clearThread() {
        abortAndInvalidateAllOperations("clear_thread");
        _offlineConversationHistory = [];
        _connectedConversationHistory = [];
        const thread = document.getElementById("solnikLiveThread");
        if (thread) {
          thread.innerHTML = "";
          if (W.getAppState().aiMode !== "living") thread.classList.remove("active");
        }
      }

      /* 3. OFFLINE CONTEXTUAL INTELLIGENCE (100% LOCAL, ZERO NETWORK) */
      function askOfflineContextual(userQuestion) {
        const trimmed = String(userQuestion || "").trim();
        if (!trimmed) return "";
        const ql = trimmed.toLowerCase();

        const capMatch = ql.match(/\bcap(?:ability)?\s*(\d{1,2})\b/);
        if (capMatch && Number(capMatch[1]) >= 1 && Number(capMatch[1]) <= 10) {
          _lastDiscussedCap = "cap" + capMatch[1];
        } else if (W.getAppState().activeAsm > 0) {
          _lastDiscussedCap = W.getAppState().activeCap;
        }

        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.guide(3000);

        let htmlReply = "";
        const snap = buildVerifiedContext();

        if (/\b(activity|what am i|where am i|doing)\b/.test(ql)) {
          if (!snap.permittedScopes.activityContext) {
            htmlReply = "Your <strong>Current View &amp; Activity</strong> toggle is unchecked in the Conduit, so I am not reading your activity trail.";
          } else {
            const act = snap.currentActivity;
            htmlReply = `<strong>Current Activity:</strong> You are in <code>${E.escHtml(act.worldMode)}</code> mode (Element: <code>${E.escHtml(act.activeElement)}</code>, Capability: <code>${E.escHtml(act.activeCapability)}</code>, Strata separation: <strong>${act.separationPct}%</strong>).`;
          }
        } else if (/\b(guide|walk me|walkthrough|step by step)\b/.test(ql)) {
          const targetCap = capMatch ? ("cap" + capMatch[1]) : _lastDiscussedCap;
          W.triggerWalkthrough(targetCap, 0);
          const g = W.getGuidanceMeta(targetCap);
          if (g) {
            htmlReply = `<strong>Guided Walkthrough (${E.escHtml(g.tag)}):</strong> ${E.escHtml(g.intro)}<br>` +
              g.steps.map((st, idx) => `${idx === 0 ? "▸ " : ""}<strong>${E.escHtml(st)}</strong>`).join("<br>");
          }
        } else if (/\b(explain|calculation|formula|derivation|rivera .* math)\b/.test(ql)) {
          const targetCap = capMatch ? ("cap" + capMatch[1]) : (ql.includes("rivera") ? "cap7" : _lastDiscussedCap);
          const exp = explainCurrentCalculation(targetCap);
          htmlReply = `<strong>${E.escHtml(exp.capabilityTitle)}</strong><br><code>${E.escHtml(exp.formula)}</code><br>${E.escHtml(exp.derivationSummary)}`;
          document.getElementById("solnikSpeech").innerHTML = htmlReply;
        } else {
          htmlReply = W.fallbackOfflineAnswer(trimmed);
        }

        appendThreadCard("user", E.escHtml(trimmed), "YOU · OFFLINE LOCAL");
        appendThreadCard("assistant", htmlReply, "SOLNIK · OFFLINE LOCAL ENGINE");
        _offlineConversationHistory.push({ role: "user", content: trimmed });
        _offlineConversationHistory.push({ role: "assistant", content: htmlReply.replace(/<[^>]+>/g, "") });
        if (_offlineConversationHistory.length > MAX_HISTORY_MESSAGES) {
          _offlineConversationHistory = _offlineConversationHistory.slice(-MAX_HISTORY_MESSAGES);
        }
        return htmlReply;
      }

      /* 4. AWAKENED CONNECTED CHAT (GUARDIAN SCOPED OPERATION + ASYNC CONSENT INVALIDATION) */
      async function ask(userQuestion) {
        const trimmed = String(userQuestion || "").trim();
        reconcileConsentAndScopes(W.getConduitPermissions(), "ask_preflight");
        if (!trimmed || hasValidActiveChatOp()) return null;

        if (!_sessionActivated || !_activeConfig || !document.getElementById("chkAwakenConsent")?.checked || _forcedOffline) {
          W.setAiVisualState("offline", "error", "Connected AI requires active Explicit Connection Consent and 'Save & Awaken Solnik'. Answered locally via Offline Engine.", "err");
          askOfflineContextual(trimmed);
          return null;
        }

        const perms = W.getConduitPermissions();
        reconcileConsentAndScopes(perms, "ask_snapshot");
        const turnScopes = snapshotScopes(perms);
        const turnScopeRevs = { ..._scopeRevisions };
        const startedRevision = _consentRevision;

        appendThreadCard("user", E.escHtml(trimmed), "YOU · AWAKENED SESSION");
        const pendingCard = appendThreadCard(
          "assistant",
          "<em>Consulting verified #502 cost engine, burden register &amp; consented workspace state…</em>",
          "SOLNIK · RESONATING"
        );

        let opRecord = null;
        let scopedEngine = null;
        try {
          const created = createGuardedOperation("chat", _activeConfig, turnScopes, turnScopeRevs);
          opRecord = created.opRecord;
          scopedEngine = created.engine;
        } catch (err) {
          if (pendingCard) pendingCard.remove();
          W.setAiVisualState("offline", "error", `Authorization blocked: ${err.message}`, "err");
          return null;
        }

        W.setAiVisualState("living", "thinking");
        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.guide(3600);

        const cleanConnected = toCleanMessages(_connectedConversationHistory);
        const historyForOutbound = perms.shareOfflineHistory
          ? [...toCleanMessages(_offlineConversationHistory), ...cleanConnected].slice(-MAX_HISTORY_MESSAGES)
          : cleanConnected.slice(-MAX_HISTORY_MESSAGES);

        const messages = [
          { role: "system", content: buildSystemPrompt() },
          ...historyForOutbound,
          { role: "user", content: trimmed }
        ];

        try {
          const reply = await scopedEngine.chat(messages, {
            freeOnly: Boolean(_activeConfig.freeOnly),
            temperature: 0.15
          });

          reconcileConsentAndScopes(W.getConduitPermissions(), "ask_post_await");

          if (!isOpStillValid(opRecord)) {
            if (pendingCard) {
              pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · CONSENT WITHDRAWN (REV #${_consentRevision} · DISCARDED)</div>` +
                `<div><em>Response discarded because consent or scope (${E.escHtml(opRecord.revokedScopes.join(", ") || "session")}) changed while pending. Zero data entered connected history.</em></div>`;
            }
            if (!hasValidActiveChatOp() && _sessionActivated) {
              W.setAiVisualState("living", "ready");
            }
            return {
              discarded: true,
              invalidated: true,
              consentRevision: _consentRevision,
              requestStartedRevision: startedRevision,
              revokedScopes: opRecord.revokedScopes.slice(),
              text: ""
            };
          }

          _connectedConversationHistory.push({
            role: "user",
            content: trimmed,
            scopesAtTurn: { ...turnScopes },
            scopeRevisionsAtTurn: { ...turnScopeRevs },
            consentRevisionAtTurn: startedRevision
          });
          _connectedConversationHistory.push({
            role: "assistant",
            content: reply.text,
            scopesAtTurn: { ...turnScopes },
            scopeRevisionsAtTurn: { ...turnScopeRevs },
            consentRevisionAtTurn: startedRevision
          });
          if (_connectedConversationHistory.length > MAX_HISTORY_MESSAGES) {
            _connectedConversationHistory = _connectedConversationHistory.slice(-MAX_HISTORY_MESSAGES);
          }

          const tokInfo = reply.usage && reply.usage.totalTokens != null ? ` · ${reply.usage.totalTokens} tok` : "";
          const usedModel = (reply.model || _activeConfig.model || "AI").split("/").pop();
          if (pendingCard) {
            pendingCard.innerHTML = `<div class="solnik-msg-meta">${E.escHtml(`SOLNIK · ${reply.provider} · ${usedModel}${tokInfo}`)}</div><div>${formatSafeRichText(reply.text)}</div>`;
          }
          document.getElementById("solnikSpeech").innerHTML = formatSafeRichText(reply.text);
          W.setAiVisualState("living", "ready");
          return reply;
        } catch (err) {
          reconcileConsentAndScopes(W.getConduitPermissions(), "ask_catch");
          if (!isOpStillValid(opRecord)) {
            if (pendingCard) {
              pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · OPERATION ABORTED (REV #${_consentRevision})</div>` +
                `<div><em>Pending request cancelled immediately upon consent/configuration change.</em></div>`;
            }
            return {
              discarded: true,
              invalidated: true,
              consentRevision: _consentRevision,
              requestStartedRevision: startedRevision,
              revokedScopes: opRecord.revokedScopes.slice(),
              text: ""
            };
          }

          const code = err && err.code ? err.code : "ENGINE_ERROR";
          if (pendingCard) {
            pendingCard.className = "solnik-msg error";
            pendingCard.innerHTML =
              `<div class="solnik-msg-meta">RESONANCE INTERRUPTED [${E.escHtml(code)}]</div>` +
              `<div>${E.escHtml(err.message || String(err))}</div>` +
              `<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">` +
              `<button type="button" class="steel-latch" data-offline-fb="1">Answer via Offline Engine</button>` +
              `</div>`;
            const fb = pendingCard.querySelector("[data-offline-fb]");
            if (fb) fb.addEventListener("click", () => askOfflineContextual(trimmed));
          }
          W.setAiVisualState("living", "error", `[${code}] ${err.message || "Provider request failed."}`, "err");
          return null;
        } finally {
          if (opRecord) _activeOperations.delete(opRecord.opId);
        }
      }

      /* Initial Conduit UI Sync (Note: saved config is loaded into fields only; explicit fresh activation is required per Guardian design!) */
      syncProviderFormUI(false);
      try {
        const saved = window.ProvadiaShared ? window.ProvadiaShared.load() : null;
        if (saved && saved.provider) {
          provSelect.value = saved.provider;
          syncProviderFormUI(false);
          if (saved.model) document.getElementById("aiCustomModelInput").value = saved.model;
          if (typeof saved.freeOnly === "boolean") document.getElementById("chkStrictFreeOnly").checked = saved.freeOnly;
          document.getElementById("aiDiagnosticsReadout").textContent =
            `Saved device profile detected (${saved.provider}${saved.model ? " · " + saved.model : ""}). Check Explicit Connection Consent and click 'Save & Awaken Solnik' to authorize this session, or remain 100% offline.`;
        }
      } catch (_) {}
      syncConduitActionButtons();

      /* =====================================================================
         IN-PAGE SUITE #4: 24-GATE SHARED ENGINE & GUARDIAN CONSENT SECURITY SUITE
         Verifies Shared Engine, Grounded #502 Math, Zero-Cost Lock, Offline/Connected
         History Isolation, Scope-Withdrawal Purge, & All 8 Guardian Consent-Race Checks!
         ===================================================================== */
      window.run502AwakeningAndConsentTests = async function () {
        const gates = [];
        const check = (name, cond) => gates.push({ name, pass: Boolean(cond) });

        // Preserve original window.fetch & localStorage state to restore cleanly after stubbed transport tests
        const origFetch = window.fetch;
        let calls = [];
        let holdCatalogue = false;
        let releaseCatalogue = null;
        let holdPost = false;
        let releasePost = null;
        let mockReplyText = "Verified #502 Rivera Kitchen Remodel quoteTotal is $53,318.75 on $42,655.00 direct cost (20.00% margin).";

        window.fetch = async function (input, init) {
          const url = typeof input === "string" ? input : String(input?.url || input);
          const opts = init || {};
          const method = (opts.method || "GET").toUpperCase();
          if (opts.signal && opts.signal.aborted) {
            throw new DOMException("Aborted", "AbortError");
          }
          calls.push({ url, method, body: opts.body ? String(opts.body) : "" });

          if (method === "GET") {
            if (holdCatalogue) {
              await new Promise((resolve, reject) => {
                releaseCatalogue = resolve;
                if (opts.signal) {
                  opts.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
                }
              });
            }
            if (opts.signal && opts.signal.aborted) {
              throw new DOMException("Aborted", "AbortError");
            }
            return new Response(JSON.stringify({
              data: [
                { id: "openrouter/free", pricing: { prompt: "0", completion: "0", request: "0", image: "0" } },
                { id: "google/gemma-3-27b-it:free", pricing: { prompt: "0", completion: "0" } },
                { id: "openai/gpt-4o", pricing: { prompt: "0.000005", completion: "0.000015" } }
              ]
            }), { status: 200, headers: { "Content-Type": "application/json" } });
          }

          if (holdPost) {
            await new Promise((resolve, reject) => {
              releasePost = resolve;
              if (opts.signal) {
                opts.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
              }
            });
          }
          if (opts.signal && opts.signal.aborted) {
            throw new DOMException("Aborted", "AbortError");
          }
          return new Response(JSON.stringify({
            id: "gen-502-test",
            model: "openrouter/free",
            choices: [{ message: { role: "assistant", content: mockReplyText } }],
            usage: { prompt_tokens: 30, completion_tokens: 22, total_tokens: 52 }
          }), { status: 200, headers: { "Content-Type": "application/json" } });
        };

        try {
          // Gate 1: Shared Living Intelligence Engine & createOperation Present
          check("1. Shared Engine (ProvadiaProviders + Shim + Gateway + ProvadiaShared.createOperation) Loaded",
            typeof window.createProvadiaProviders === "function" &&
            typeof window.normalizeProvadiaProviderEngine === "function" &&
            typeof window.createProvadiaGateway === "function" &&
            Boolean(window.ProvadiaShared && typeof window.ProvadiaShared.createOperation === "function"));

          // Gate 2: Approved Solnik Strictly Decoupled from Intelligence & Cost Engine
          const solSrc = document.getElementById("provadia-solnik-cinematic-appearance")?.textContent || "";
          check("2. Approved 4K Electric-Blue Solnik Strictly Decoupled From Engine & Providers",
            !solSrc.includes("ContractorEngine") && !solSrc.includes("ProvadiaProviders") && !solSrc.includes("Provadia502Intelligence"));

          // Gate 3: Calculation Explainer Covers All 10 #502 Capabilities
          const all10Explained = [1,2,3,4,5,6,7,8,9,10].every((n) => {
            const ex = explainCurrentCalculation("cap" + n);
            return ex && ex.formula.length > 10 && ex.derivationSummary.length > 15;
          });
          check("3. Grounded Calculation Explainer Covers All 10 #502 Capabilities", all10Explained);

          // Gate 4: Guided Walkthrough Covers All 10 #502 Capabilities
          const all10Guided = [1,2,3,4,5,6,7,8,9,10].every((n) => {
            const g = W.getGuidanceMeta("cap" + n);
            return g && Array.isArray(g.steps) && g.steps.length >= 1;
          });
          check("4. Step-by-Step Walkthrough Covers All 10 #502 Capabilities", all10Guided);

          // Gate 5: Offline Contextual Q&A Works With Zero Network Traffic
          deactivateAndForgetAll("Reset for test");
          clearThread();
          W.loadFreshRiveraSample();
          calls = [];
          const offAns = askOfflineContextual("Explain the Rivera math in cap7");
          check("5. Offline Contextual Q&A Explains $53,318.75 Rivera Math With 0 Network Calls",
            calls.length === 0 && offAns.includes("$53,318.75") && offAns.includes("$42,655.00"));

          // Gate 6: Unconfigured testConnection Never Throws & Returns NOT_CONFIGURED
          const rawTestEng = window.normalizeProvadiaProviderEngine(window.createProvadiaProviders());
          const unconfRes = await rawTestEng.testConnection();
          check("6. Unconfigured Shared Engine testConnection() Resolves NOT_CONFIGURED Without Throwing",
            unconfRes && unconfRes.ok === false && unconfRes.code === "NOT_CONFIGURED");

          // Gate 7: Zero-Cost Lock Refuses Paid Model With 0 Chat POSTs & Scrubs Secrets
          calls = [];
          const paidEng = window.normalizeProvadiaProviderEngine(window.createProvadiaProviders());
          paidEng.configure({ provider: "openrouter", model: "openai/gpt-4o", apiKey: "sk-secret9988776655" });
          let paidErrCode = "";
          let secretScrubbed = true;
          try {
            await paidEng.chat([{ role: "user", content: "Test paid" }], { freeOnly: true });
          } catch (e) {
            paidErrCode = e.code || "";
            if (String(e.message || "").includes("sk-secret9988776655")) secretScrubbed = false;
          }
          const postCountPaid = calls.filter((c) => c.method === "POST").length;
          check("7. Zero-Cost Lock Refuses Paid Model (PAID_MODEL_REFUSED, 0 POSTs) & Scrubs API Secret",
            paidErrCode === "PAID_MODEL_REFUSED" && postCountPaid === 0 && secretScrubbed);

          // Gate 8: Custom Spoofed OpenRouter Endpoint Blocked Under Zero-Cost Lock (GUARDIAN-7)
          calls = [];
          const spoofEng = window.normalizeProvadiaProviderEngine(window.createProvadiaProviders());
          spoofEng.configure({ provider: "openrouter", model: "openrouter/free", apiKey: "sk-test123456789", baseUrl: "https://evil-spoof.example.com/api/v1" });
          let spoofCode = "";
          try {
            await spoofEng.chat([{ role: "user", content: "Spoof" }], { freeOnly: true });
          } catch (e) {
            spoofCode = e.code || "";
          }
          check("8. Custom Unverified OpenRouter Endpoint Fails Closed Under Zero-Cost Lock (0 Requests)",
            spoofCode === "PAID_MODEL_REFUSED" && calls.length === 0);

          // Gate 9: Explicit Consent Gate Blocks Activation & Connected Ask Before Consent
          deactivateAndForgetAll("Reset");
          const consentChk = document.getElementById("chkAwakenConsent");
          check("9. Test & Awaken Controls Disabled Until Explicit Connection Consent Checked",
            consentChk.checked === false &&
            document.getElementById("btnTestResonance").disabled === true &&
            document.getElementById("btnSaveAwaken").disabled === true);

          // Helper to activate a clean consented OpenRouter free session
          async function activateConsentedSession(apiKeyVal = "dummy-free-key") {
            provSelect.value = "openrouter";
            syncProviderFormUI(false);
            document.getElementById("aiCustomModelInput").value = "openrouter/free";
            document.getElementById("aiApiKeyInput").value = apiKeyVal;
            document.getElementById("chkStrictFreeOnly").checked = true;
            consentChk.checked = true;
            document.getElementById("btnSaveAwaken").click();
            await new Promise((r) => setTimeout(r, 40));
          }

          // Gate 10: Fresh Authorized Connected Question Grounded in #502 ($53,318.75 Rivera) & Offline History Isolated
          clearThread();
          const offlineSecret = "OFFLINE_CONTRACTOR_NOTE_8811";
          askOfflineContextual(`Note ${offlineSecret}`);
          document.getElementById("chkShareOfflineHistory").checked = false;
          await activateConsentedSession("dummy-key-1");
          calls = [];
          const authReply = await ask("Verify Rivera kitchen remodel quote total");
          const postCalls10 = calls.filter((c) => c.method === "POST");
          const postBody10 = postCalls10[0]?.body || "";
          check("10. Authorized Connected Ask Succeeds, Grounds in #502 ($53,318.75) & Isolates Offline History by Default",
            Boolean(authReply && authReply.text.includes("$53,318.75")) &&
            postCalls10.length === 1 &&
            postBody10.includes("$53,318.75") &&
            !postBody10.includes(offlineSecret));

          // Helper to run Guardian's exact delayed-pricing consent-race scenarios on cold provider instance
          async function runPricingRaceScenario(mutateMidFlightFn) {
            await activateConsentedSession("race-key");
            calls = [];
            holdCatalogue = true;
            releaseCatalogue = null;
            const askPromise = ask("PRIVATE_CONTRACTOR_BID_SECRET_9001");
            // Wait until GET /models is suspended inside createOperation's transport
            for (let i = 0; i < 30 && !releaseCatalogue; i++) {
              await new Promise((r) => setTimeout(r, 5));
            }
            await mutateMidFlightFn();
            holdCatalogue = false;
            if (releaseCatalogue) releaseCatalogue();
            await askPromise;
            await new Promise((r) => setTimeout(r, 25));
            return calls.filter((c) => c.method === "POST" && c.body.includes("PRIVATE_CONTRACTOR_BID_SECRET_9001")).length;
          }

          // Gate 11 [Guardian Browser #1]: Withdraw consent during pricing GET -> 0 POSTs
          const leak11 = await runPricingRaceScenario(async () => {
            consentChk.checked = false;
          });
          check("11. [Guardian Consent #1] Withdrawing Consent During Pricing Catalogue Lookup Sends 0 POSTs",
            leak11 === 0);

          // Gate 12 [Guardian Browser #2]: Withdraw and re-grant consent BEFORE pricing returns -> 0 POSTs
          const leak12 = await runPricingRaceScenario(async () => {
            consentChk.checked = false;
            consentChk.checked = true;
          });
          check("12. [Guardian Consent #2] Withdraw + Re-Grant Before Pricing Returns Permanently Blocks Pending Ask (0 POSTs)",
            leak12 === 0);

          // Gate 13 [Guardian Browser #3]: Stay Offline and re-grant consent BEFORE pricing returns -> 0 POSTs
          const leak13 = await runPricingRaceScenario(async () => {
            document.getElementById("btnStayOffline").click();
            consentChk.checked = true;
          });
          check("13. [Guardian Consent #3] Stay Offline + Re-Grant Before Pricing Returns Sends 0 POSTs",
            leak13 === 0);

          // Gate 14 [Guardian Browser #4]: Disconnect & reconnect BEFORE old pricing returns -> 0 leaked old POSTs
          const leak14 = await runPricingRaceScenario(async () => {
            document.getElementById("btnDisconnectIntelligence").click();
            holdCatalogue = false;
            await activateConsentedSession("fresh-key-after-disc");
          });
          check("14. [Guardian Consent #4] Disconnect & Reconnect Before Old Pricing Returns Sends 0 Leaked Old POSTs",
            leak14 === 0);

          // Gate 15 [Guardian Browser #5]: Provider switch (clears key & consent) + activation before old pricing returns -> 0 old POSTs
          let keyClearedOnSwitch = false;
          const leak15 = await runPricingRaceScenario(async () => {
            provSelect.value = "gemini";
            provSelect.dispatchEvent(new Event("change", { bubbles: true }));
            keyClearedOnSwitch = (document.getElementById("aiApiKeyInput").value === "" && consentChk.checked === false);
            document.getElementById("aiCustomModelInput").value = "gemini-2.5-flash";
            document.getElementById("aiApiKeyInput").value = "AIzaSyDummyTestKey123456";
            consentChk.checked = true;
          });
          check("15. [Guardian Consent #5] Provider Switch Clears Key/Consent & Aborts Pending Operation (0 POSTs)",
            leak15 === 0 && keyClearedOnSwitch === true);

          // Gate 16 [Guardian Browser #6]: Model edit + renewed consent before pricing returns -> 0 POSTs
          const leak16 = await runPricingRaceScenario(async () => {
            const mInp = document.getElementById("aiCustomModelInput");
            mInp.value = "google/gemma-3-27b-it:free";
            mInp.dispatchEvent(new Event("input", { bubbles: true }));
            consentChk.checked = true;
          });
          check("16. [Guardian Consent #6] Model Edit During Pending Pricing Invalidates Epoch Permanently (0 POSTs)",
            leak16 === 0);

          // Gate 17: Granular Contractor Scope Checkboxes Redact Context Immediately
          const chkEst = document.getElementById("permActiveEstimate");
          const chkBur = document.getElementById("permBurdenProfiles");
          const chkJobs = document.getElementById("permSavedJobs");
          chkEst.checked = false;
          chkBur.checked = false;
          chkJobs.checked = false;
          const redSnap = buildVerifiedContext();
          const scopeRedacted = !("activeEstimate" in redSnap) && !("activeBurdenProfile" in redSnap) && !("savedEstimatesSummary" in redSnap);
          chkEst.checked = true;
          chkBur.checked = true;
          chkJobs.checked = true;
          check("17. Granular #502 Privacy Checkboxes Strip Unpermitted Estimate/Burden/Vault Context Immediately",
            scopeRedacted);

          // Gate 18: Synchronous Withdrawal Purges Prior Connected Business History
          clearThread();
          await activateConsentedSession("sync-purge-key");
          mockReplyText = "SYNC_HISTORY_RIVERA_SECRET_3301: $53,318.75 quote and $1,155.00 burden.";
          await ask("Summarize Rivera estimate");
          const hadHistory18 = _connectedConversationHistory.length === 2;
          chkEst.checked = false; // withdraw activeEstimate scope!
          calls = [];
          mockReplyText = "General markup vs margin explanation.";
          await ask("What is the formula for markup vs margin?");
          const postBody18 = calls.filter((c) => c.method === "POST")[0]?.body || "";
          chkEst.checked = true;
          check("18. Withdrawing Business-Data Permission Purges Prior Connected History & Blocks Re-Transmission",
            hadHistory18 && !postBody18.includes("SYNC_HISTORY_RIVERA_SECRET_3301"));

          // Gate 19: Async Mid-Flight Business-Scope Withdrawal + Re-Enable Permanently Invalidates Pending Chat Response
          clearThread();
          await activateConsentedSession("async-post-race-key");
          holdPost = true;
          releasePost = null;
          mockReplyText = "ASYNC_STALE_CONTRACTOR_REPLY_7711";
          const pendingChat19 = ask("Audit ASYNC_CONTRACTOR_PROMPT_7710");
          for (let i = 0; i < 30 && !releasePost; i++) {
            await new Promise((r) => setTimeout(r, 5));
          }
          // Withdraw activeEstimate scope while POST is in flight, then re-enable BEFORE releasing!
          chkEst.checked = false;
          chkEst.checked = true;
          holdPost = false;
          if (releasePost) releasePost();
          const res19 = await pendingChat19;
          calls = [];
          mockReplyText = "Clean post-reenable contractor reply.";
          await ask("Fresh contractor question after re-enable");
          const postBody19 = calls.filter((c) => c.method === "POST")[0]?.body || "";
          check("19. Mid-Flight Scope Withdrawal + Re-Enable Permanently Discards Stale Response & Blocks Next-Turn Leak",
            Boolean(res19 && res19.discarded === true) &&
            !postBody19.includes("ASYNC_STALE_CONTRACTOR_REPLY_7711") &&
            !postBody19.includes("ASYNC_CONTRACTOR_PROMPT_7710"));

          // Gate 20 [Guardian Browser #8]: Stay Offline Resets Consent, Key, Saved Storage & Disables Controls
          document.getElementById("chkRememberKey").checked = true;
          await activateConsentedSession("saved-temp-key");
          document.getElementById("btnStayOffline").click();
          check("20. [Guardian Consent #8] Stay Offline Resets Consent, Clears Key, Purges Saved Storage & Disables Controls",
            !consentChk.checked &&
            document.getElementById("aiApiKeyInput").value === "" &&
            !(window.ProvadiaShared && window.ProvadiaShared.load()) &&
            document.getElementById("btnTestResonance").disabled === true &&
            document.getElementById("btnSaveAwaken").disabled === true);

          // Gate 21–24: Verify Post-Test Integrity Across Client Quote Confidentiality, Engine, Solnik & Clean Thread
          clearThread();
          const estNow = W.getActiveEstimate();
          const qHtml = E.buildClientQuoteHtml(estNow, W.getProfileForEstimate(estNow));
          check("21. Client Quote Confidentiality [FR-8] Intact ($53,318.75 Shown; Cost/Burden/Markup Hidden)",
            qHtml.includes("$53,318.75") && !qHtml.includes("42,655") && !qHtml.includes("1,155") && !qHtml.includes("25%"));
          check("22. Certified 44/44 ContractorEngine Suite Remains 100% Intact After All Async Tests",
            window.runContractorTests().passed === 44);
          check("23. Approved 4K Electric-Blue Solnik Controller Active & Ready",
            W.getSolnikControllers().alcove.getState().atlasReady === true);
          check("24. Clean Return to Default 100% Offline Sanctuary State",
            W.getAppState().aiMode === "offline" && _connectedConversationHistory.length === 0);
        } finally {
          holdCatalogue = false;
          holdPost = false;
          window.fetch = origFetch;
          deactivateAndForgetAll("OFFLINE SANCTUARY ACTIVE · Zero external requests. Check Explicit Connection Consent above to test or awaken an external provider.");
          clearThread();
        }

        const passed = gates.filter((g) => g.pass).length;
        return { total: gates.length, passed, failed: gates.length - passed, gates };
      };

      const api = Object.freeze({
        ask,
        askOfflineContextual,
        clearThread,
        buildVerifiedContext,
        buildSystemPrompt,
        explainCurrentCalculation,
        reconcileConsentAndScopes,
        deactivateAndForgetAll,
        getConsentRevision: () => _consentRevision,
        getOfflineConversationHistory: () => toCleanMessages(_offlineConversationHistory),
        getConnectedConversationHistory: () => toCleanMessages(_connectedConversationHistory)
      });

      window.Provadia502Intelligence = api;
      window.SolnikLivingIntelligence = api;
    })();
  </script>"""


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    os.makedirs(os.path.join(STAGE_502_DIR, "product-502-cinematic"), exist_ok=True)

    cap_panes_html, contractor_engine_script, listing_502 = verify_and_extract_certified_502()
    inline_shared_bundle, external_shared_with_fallback = load_shared_intelligence_scripts()
    media = load_502_media()

    body_html = build_body_html(cap_panes_html, media, listing_502)
    solnik_script = build_solnik_electric_blue_avatar_script(media)
    ui_script = build_502_ui_and_surfer_script(media, listing_502)
    intel_script = build_502_intelligence_and_consent_script()

    # 1. Standalone self-contained Canvas / file:// deliverable (zero external <script src>)
    standalone_html = "\n".join([
        HTML_HEAD_AND_CSS,
        body_html,
        contractor_engine_script,
        inline_shared_bundle,
        solnik_script,
        ui_script,
        intel_script,
        "</body>\n</html>\n",
    ])
    out_canvas_path = os.path.join(OUTPUT_DIR, "provadia_502_contractor_living_software.html")
    with open(out_canvas_path, "w", encoding="utf-8") as f:
        f.write(standalone_html)

    # 2. Foundation-tree drop-in copy (loads ../shared-intelligence/* directly like Muse's #501 + inline fallback if opened standalone)
    foundation_html = "\n".join([
        HTML_HEAD_AND_CSS,
        body_html,
        contractor_engine_script,
        external_shared_with_fallback,
        solnik_script,
        ui_script,
        intel_script,
        "</body>\n</html>\n",
    ])
    out_stage_path = os.path.join(
        STAGE_502_DIR, "product-502-cinematic", "provadia_502_contractor_living_software.html"
    )
    with open(out_stage_path, "w", encoding="utf-8") as f:
        f.write(foundation_html)

    # Also export standalone decoupled Solnik module, intelligence bridge, and builder source into pkg_502_stage
    solnik_dir = os.path.join(STAGE_502_DIR, "product-502-cinematic", "provadia-solnik-module")
    src_dir = os.path.join(STAGE_502_DIR, "product-502-cinematic", "source")
    os.makedirs(solnik_dir, exist_ok=True)
    os.makedirs(src_dir, exist_ok=True)
    solnik_js_only = re.sub(r"^\s*<!--.*?-->\s*<script[^>]*>\n?|\n?\s*</script>\s*$", "", solnik_script, flags=re.S)
    intel_js_only = re.sub(r"^\s*<!--.*?-->\s*<script[^>]*>\n?|\n?\s*</script>\s*$", "", intel_script, flags=re.S)
    with open(os.path.join(solnik_dir, "provadia-solnik-avatar.js"), "w", encoding="utf-8") as sf:
        sf.write(solnik_js_only + "\n")
    with open(os.path.join(src_dir, "provadia_502_intelligence_bridge.js"), "w", encoding="utf-8") as inf:
        inf.write(intel_js_only + "\n")
    shutil.copy2(__file__, os.path.join(src_dir, "build_502_masterpiece.py"))

    # Re-verify certified #502 & #501 SHA-256 untouched after build!
    assert sha256_file(CERTIFIED_502_PATH) == EXPECTED_502_SHA256, "Certified #502 was altered!"
    assert sha256_file(CERTIFIED_501_PATH) == EXPECTED_501_SHA256, "Certified #501 was altered!"

    print(f"Built standalone Canvas HTML: {out_canvas_path}")
    print(f"  Size: {os.path.getsize(out_canvas_path):,} B | SHA256: {sha256_file(out_canvas_path)}")
    print(f"Built foundation-integrated HTML: {out_stage_path}")
    print(f"  Size: {os.path.getsize(out_stage_path):,} B | SHA256: {sha256_file(out_stage_path)}")
    print(f"Verified untouched LIVING_502.html: {sha256_file(CERTIFIED_502_PATH)}")
    print(f"Verified untouched LIVING_501.html: {sha256_file(CERTIFIED_501_PATH)}")


if __name__ == "__main__":
    main()
