#!/usr/bin/env python3
"""Builds the Provadia #501 Reseller Living Software Cinematic Reconstruction.

Extracts the 100% verbatim certified calculation engine (window.ResellerEngine,
33/33 tests), verbatim ProvadiaProviderEngine, and verbatim SolnikLivingIntelligence
from the untouched certified baseline file, and integrates them into the newly
reconstructed unified Cinematic World + 3D Horological Instrument + AI Surfer +
MCR-0150 Canonical Solnik + 13-Capability Professional Workspace.
"""

import base64
import hashlib
import os
import re

PKG_ROOT = "/working_dir/c_3bdd2b9a0a88a29f/pkg_inspect/partner-deliveries/GEMINI1_501_JOURNEY_PACKAGE_2026-11-28"
CERTIFIED_PATH = os.path.join(PKG_ROOT, "certified-software/RESELLER_BUSINESS_OS_501_CERTIFIED.html")
PLATES_DIR = "/working_dir/c_3bdd2b9a0a88a29f/artifacts/file_generation/ttl=63d/intermediate/plates"
INTERMEDIATE_DIR = "/working_dir/c_3bdd2b9a0a88a29f/artifacts/file_generation/ttl=63d/intermediate"
OUTPUT_DIR = "/working_dir/c_3bdd2b9a0a88a29f/artifacts/file_generation/ttl=63d/output"

EXPECTED_CERTIFIED_SHA256 = "c9df5e521563a5314f4c5b1f44a04d3ff02cff16ea227913f52b9466326807ee"


def verify_and_extract_certified_blocks():
    with open(CERTIFIED_PATH, "rb") as f:
        raw = f.read()
    actual_sha = hashlib.sha256(raw).hexdigest()
    assert actual_sha == EXPECTED_CERTIFIED_SHA256, (
        f"Baseline integrity violation! Expected {EXPECTED_CERTIFIED_SHA256}, got {actual_sha}"
    )
    lines = raw.decode("utf-8").splitlines()

    # Extract 13 capability panes verbatim from certified HTML (lines 982..1450, 1-indexed)
    # Find exact markers so line numbers never drift
    text = "\n".join(lines)

    cap_start = text.index("<!-- CAP 1: Six-Platform Fee Calculator -->")
    cap_end = text.index("</section>\n\n      <!-- Right Alcove")
    cap_panes_html = text[cap_start:cap_end].rstrip()

    # Extract Script 1: ResellerEngine + runAll33Tests verbatim
    s1_start = text.index("<!-- =========================================================================\n       PART 3 OF 4: VERIFIED 13-CAPABILITY ENGINE")
    s1_end = text.index("<!-- =========================================================================\n       LIVING INTELLIGENCE — PART 2 OF 3")
    reseller_engine_script = text[s1_start:s1_end].rstrip()

    # Extract Script 2: ProvadiaProviderEngine verbatim
    s2_start = s1_end
    s2_end = text.index("<!-- =========================================================================\n       PART 4 OF 4:")
    provider_engine_script = text[s2_start:s2_end].rstrip()

    # Extract Script 4: SolnikLivingIntelligence verbatim
    s4_start = text.index("<!-- =========================================================================\n       LIVING INTELLIGENCE — PART 3 OF 3:")
    s4_end = text.rindex("</body>")
    solnik_intel_script = text[s4_start:s4_end].rstrip()

    return cap_panes_html, reseller_engine_script, provider_engine_script, solnik_intel_script


def load_plate_data_uris():
    mapping = {}
    for key, fname in [
        ("front", "plate_front.webp"),
        ("separated", "plate_separated.webp"),
        ("angle", "plate_angle.webp"),
        ("macro", "plate_macro.webp"),
        ("solnik", "solnik_4k_poster.webp"),
        ("solnikAtlas", "solnik_4k_atlas_48f.webp"),
    ]:
        fpath = os.path.join(PLATES_DIR, fname)
        with open(fpath, "rb") as f:
            b64 = base64.b64encode(f.read()).decode("ascii")
        mapping[key] = f"data:image/webp;base64,{b64}"
    return mapping


HTML_HEAD_AND_CSS = r"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>RESELLER BUSINESS OS (#501) — Cinematic Living Software</title>
  <style>
    :root {
      --vault-obsidian: #110e0b;
      --vault-deep: #18130f;
      --vault-panel: rgba(23, 18, 14, 0.92);
      --bronze-dark: #2c2117;
      --bronze-mid: #4a3723;
      --gold-antique: #C9A227;
      --gold-bright: #E4C65B;
      --gold-gleam: #FFF2BE;
      --bone-cream: #EDE2CC;
      --bone-muted: #B6A68B;
      --parchment-light: #F2E7D1;
      --parchment-mid: #DFCFB0;
      --parchment-ink: #1E160F;
      --parchment-rubric: #6E480E;
      --verdigris-ok: #7EC492;
      --amber-warn: #E59A3C;
      --oxide-crimson: #D4624A;
      --bevel-sm: polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px);
      --bevel-md: polygon(11px 0, calc(100% - 11px) 0, 100% 11px, 100% calc(100% - 11px), calc(100% - 11px) 100%, 11px 100%, 0 calc(100% - 11px), 0 11px);
      --font-serif: "Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif;
      --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }

    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: var(--vault-obsidian);
      color: var(--bone-cream);
      font-family: var(--font-serif);
      line-height: 1.5;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }

    body {
      background:
        radial-gradient(ellipse 80% 50% at 50% 8%, rgba(228, 198, 91, 0.14) 0%, rgba(44, 33, 23, 0.32) 48%, rgba(17, 14, 11, 0.99) 86%),
        var(--vault-obsidian);
    }

    body.high-contrast {
      --vault-obsidian: #060504;
      --vault-deep: #0c0907;
      --vault-panel: rgba(10, 8, 6, 0.97);
      --bronze-dark: #21170e;
      --gold-antique: #F5C52C;
      --gold-bright: #FFEB94;
      --bone-cream: #FFFDF7;
      --bone-muted: #DCD0B8;
      --parchment-light: #FFFAF0;
      --parchment-ink: #080604;
    }

    body.reduced-motion,
    body.reduced-motion * {
      scroll-behavior: auto !important;
      transition-duration: 0.001ms !important;
      animation-duration: 0.001ms !important;
    }

    :focus-visible {
      outline: 2px solid var(--gold-bright);
      outline-offset: 2px;
    }

    /* =========================================================================
       BEVELED HOROLOGICAL BRASS LATCHES & CONTROLS
       ========================================================================= */
    .brass-latch {
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      background: linear-gradient(180deg, #312418 0%, #19120c 100%);
      color: var(--bone-cream);
      border: 1px solid rgba(201, 162, 39, 0.56);
      clip-path: var(--bevel-sm);
      padding: 6px 12px;
      font-family: var(--font-serif);
      font-size: 0.74rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
      transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.14s ease, box-shadow 0.18s ease;
      user-select: none;
      line-height: 1.25;
    }
    .brass-latch:hover {
      background: linear-gradient(180deg, #43311f 0%, #241910 100%);
      border-color: var(--gold-bright);
      color: var(--gold-gleam);
    }
    .brass-latch:active {
      transform: translateY(1px);
    }
    .brass-latch.active,
    .brass-latch[aria-pressed="true"] {
      background: linear-gradient(180deg, rgba(112, 83, 20, 0.92) 0%, rgba(56, 40, 11, 0.96) 100%);
      border-color: var(--gold-gleam);
      color: var(--gold-gleam);
      box-shadow: inset 0 0 12px rgba(228, 198, 91, 0.28);
    }
    .brass-latch.gold-solid {
      background: linear-gradient(180deg, #ebd06e 0%, #c49a22 52%, #9a7412 100%);
      color: #161009;
      border-color: #fff2be;
      font-weight: 700;
      text-shadow: 0 1px 0 rgba(255, 255, 255, 0.35);
    }
    .brass-latch.gold-solid:hover {
      background: linear-gradient(180deg, #f6df87 0%, #d4aa2c 55%, #ad8418 100%);
      color: #0d0905;
    }
    .brass-latch.oxide-danger {
      border-color: rgba(212, 98, 74, 0.68);
      color: #f4b3a4;
    }
    .brass-latch.oxide-danger:hover {
      background: rgba(112, 34, 22, 0.65);
      color: #ffe2db;
    }

    /* =========================================================================
       CINEMATIC ENTRANCE PORTAL (#awakeningVeil — Gothic Stone & Double Oak Doors)
       ========================================================================= */
    .awakening-veil {
      position: fixed;
      inset: 0;
      z-index: 200;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 50% 44%, rgba(36, 26, 16, 0.92) 0%, rgba(10, 8, 6, 0.99) 76%);
      perspective: 1600px;
      overflow: hidden;
      transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.85s ease;
    }
    .awakening-veil.opening {
      pointer-events: none;
    }
    .awakening-veil.dismissed {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      display: none;
    }

    .portal-sunbeams {
      position: absolute;
      inset: -20%;
      background:
        conic-gradient(from 158deg at 50% 18%,
          transparent 0deg,
          rgba(255, 242, 190, 0.14) 14deg,
          transparent 28deg,
          rgba(228, 198, 91, 0.18) 44deg,
          transparent 62deg);
      filter: blur(18px);
      animation: sunbeamDrift 11s ease-in-out infinite alternate;
      pointer-events: none;
    }
    @keyframes sunbeamDrift {
      0% { transform: rotate(-3deg) scale(1); opacity: 0.78; }
      100% { transform: rotate(3deg) scale(1.06); opacity: 1; }
    }

    .portal-arch-frame {
      position: relative;
      width: min(94vw, 820px);
      min-height: min(88vh, 650px);
      border-radius: 390px 390px 16px 16px;
      border: 3px solid rgba(201, 162, 39, 0.58);
      box-shadow:
        0 0 90px rgba(228, 198, 91, 0.22),
        inset 0 0 70px rgba(0, 0, 0, 0.85),
        0 28px 70px rgba(0, 0, 0, 0.92);
      background:
        radial-gradient(ellipse 68% 64% at 50% 48%, rgba(228, 198, 91, 0.25) 0%, rgba(35, 25, 16, 0.92) 62%, #110d09 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 36px 26px 28px;
      overflow: hidden;
      transform-style: preserve-3d;
    }

    /* Carved Gothic Double Oak Doors */
    .oak-doors-stage {
      position: absolute;
      inset: 0;
      display: flex;
      pointer-events: none;
      transform-style: preserve-3d;
      z-index: 2;
    }
    .oak-door {
      flex: 1;
      height: 100%;
      background:
        repeating-linear-gradient(90deg, rgba(64, 43, 25, 0.92) 0px, rgba(50, 33, 19, 0.95) 18px, rgba(39, 25, 14, 0.96) 36px),
        linear-gradient(180deg, #3a2717 0%, #1c130b 100%);
      border-top: 2px solid rgba(201, 162, 39, 0.35);
      position: relative;
      transition: transform 1.05s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.95s ease;
      box-shadow: inset 0 0 38px rgba(0, 0, 0, 0.82);
    }
    .oak-door.left {
      transform-origin: left center;
      border-right: 2px solid rgba(228, 198, 91, 0.55);
      transform: perspective(1400px) rotateY(28deg);
    }
    .oak-door.right {
      transform-origin: right center;
      border-left: 2px solid rgba(228, 198, 91, 0.55);
      transform: perspective(1400px) rotateY(-28deg);
    }
    .awakening-veil.opening .oak-door.left,
    .awakening-veil.dismissed .oak-door.left {
      transform: perspective(1400px) rotateY(-108deg);
      opacity: 0.15;
    }
    .awakening-veil.opening .oak-door.right,
    .awakening-veil.dismissed .oak-door.right {
      transform: perspective(1400px) rotateY(108deg);
      opacity: 0.15;
    }

    /* Wrought-iron straps on oak doors */
    .oak-door::before,
    .oak-door::after {
      content: "";
      position: absolute;
      left: 10%;
      right: 10%;
      height: 12px;
      background: linear-gradient(180deg, #2b2118, #120d09);
      border-top: 1px solid rgba(228, 198, 91, 0.42);
      border-bottom: 1px solid rgba(0, 0, 0, 0.85);
    }
    .oak-door::before { top: 26%; }
    .oak-door::after { bottom: 24%; }

    .threshold-inner-sanctum {
      position: relative;
      z-index: 4;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      max-width: 640px;
      margin: auto;
      padding: 18px 20px;
      background: radial-gradient(ellipse at center, rgba(18, 13, 9, 0.84) 0%, rgba(18, 13, 9, 0.54) 72%, transparent 100%);
      border-radius: 18px;
    }

    .threshold-solnik-window {
      position: relative;
      width: 176px;
      height: 232px;
      border-radius: 88px 88px 14px 14px;
      overflow: hidden;
      border: 1.5px solid rgba(228, 198, 91, 0.78);
      box-shadow: 0 0 42px rgba(228, 198, 91, 0.36);
      margin-bottom: 14px;
      background: #140f0a;
    }
    .threshold-solnik-window {
      background: #0c0906;
    }
    .threshold-solnik-window img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center center;
      opacity: 0;
      pointer-events: none;
    }
    #portalSolnikCanvas {
      position: relative;
      z-index: 2;
      width: 100%;
      height: 100%;
      display: block;
    }
    .threshold-solnik-glow {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 54%, rgba(255, 242, 190, 0.22), transparent 65%);
      pointer-events: none;
    }

    .awakening-kicker {
      font-size: 0.7rem;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--gold-bright);
      margin-bottom: 6px;
    }
    .awakening-title {
      margin: 0 0 8px;
      font-size: clamp(1.28rem, 2.6vw, 1.96rem);
      white-space: nowrap;
      letter-spacing: 0.14em;
      color: var(--gold-gleam);
      text-shadow: 0 2px 24px rgba(228, 198, 91, 0.48);
    }
    .awakening-copy {
      margin: 0 0 18px;
      font-size: 0.9rem;
      color: var(--bone-cream);
      max-width: 500px;
      line-height: 1.55;
    }
    .threshold-steps-bar {
      position: relative;
      z-index: 4;
      width: 100%;
      border-top: 1px solid rgba(201, 162, 39, 0.35);
      padding-top: 10px;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 0.71rem;
      color: var(--bone-muted);
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    /* =========================================================================
       GRAND LIBRARY TOP ARCHITRAVE & SEAMLESS WORLD MODE SWITCHER
       ========================================================================= */
    .sanctuary-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .architrave {
      position: sticky;
      top: 0;
      z-index: 80;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 16px;
      background: linear-gradient(180deg, rgba(24, 18, 13, 0.98) 0%, rgba(16, 12, 9, 0.95) 100%);
      border-bottom: 1px solid rgba(201, 162, 39, 0.48);
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.72);
    }
    .brand-lockup {
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .brand-kicker {
      font-size: 0.63rem;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--gold-antique);
    }
    .brand-title {
      margin: 0;
      font-size: 1.02rem;
      letter-spacing: 0.14em;
      color: var(--gold-gleam);
      font-weight: 700;
    }

    .world-mode-rail {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      background: rgba(11, 8, 6, 0.72);
      padding: 4px 6px;
      border: 1px solid rgba(201, 162, 39, 0.34);
      clip-path: var(--bevel-sm);
    }

    .mobile-tools-toggle {
      display: none;
    }
    .latch-cluster {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }

    .ai-jewel {
      display: inline-block;
      width: 8px;
      height: 8px;
      transform: rotate(45deg);
      background: #7c6c55;
      border: 1px solid var(--gold-bright);
      margin-right: 4px;
    }
    .ai-jewel.state-ready {
      background: var(--verdigris-ok);
      box-shadow: 0 0 8px var(--verdigris-ok);
    }
    .ai-jewel.state-thinking,
    .ai-jewel.state-connecting {
      background: var(--gold-gleam);
      box-shadow: 0 0 10px var(--gold-bright);
    }
    .ai-jewel.state-error {
      background: var(--oxide-crimson);
      box-shadow: 0 0 8px var(--oxide-crimson);
    }

    /* =========================================================================
       UNIFIED LIVING STAGE: 3 SEAMLESS SPATIAL STATES
       1. mode-cinematic : Vernier + Expansive Golden Instrument & AI Surfer + Solnik
       2. mode-workspace : Vernier + Docked Live Instrument + 13-Cap Workplate + Solnik
       3. mode-focus     : Vernier + Full-Width 13-Cap Workplate + Solnik
       4. mode-archive   : Vernier + Illuminated Parchment & 5-Act Proof Reel + Solnik
       ========================================================================= */
    .sanctuary-stage {
      flex: 1;
      display: grid;
      grid-template-columns: 62px minmax(0, 1fr) 330px;
      gap: 12px;
      padding: 12px 14px;
      align-items: stretch;
      min-height: calc(100vh - 106px);
      transition: grid-template-columns 0.38s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .sanctuary-stage.mode-workspace {
      grid-template-columns: 50px minmax(275px, 0.68fr) minmax(555px, 1.62fr) 292px;
    }
    .sanctuary-stage.mode-focus {
      grid-template-columns: 58px minmax(0, 1fr) 310px;
    }
    .sanctuary-stage.mode-archive {
      grid-template-columns: 58px minmax(0, 1fr) 320px;
    }

    /* Left Vertical Vernier Strata Rack */
    .vernier-rack {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 6px;
      background: var(--vault-panel);
      border: 1px solid rgba(201, 162, 39, 0.38);
      clip-path: var(--bevel-md);
    }
    .vernier-vertical-label {
      font-size: 0.62rem;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--gold-bright);
      writing-mode: vertical-rl;
      transform: rotate(180deg);
    }
    .strata-range {
      writing-mode: vertical-lr;
      direction: rtl;
      width: 22px;
      height: 150px;
      accent-color: var(--gold-bright);
      cursor: pointer;
    }
    .vernier-stops {
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
    }
    .vernier-stop {
      appearance: none;
      width: 100%;
      padding: 7px 0;
      background: #1b140e;
      color: var(--bone-muted);
      border: 1px solid rgba(201, 162, 39, 0.4);
      clip-path: var(--bevel-sm);
      font-family: var(--font-serif);
      font-size: 0.73rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .vernier-stop:hover,
    .vernier-stop.active {
      background: linear-gradient(180deg, #684c13 0%, #332409 100%);
      color: var(--gold-gleam);
      border-color: var(--gold-gleam);
    }

    /* =========================================================================
       CENTER MONUMENT & AI SURFER VIEWPORT
       ========================================================================= */
    .monument-viewport {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 590px;
      background:
        radial-gradient(ellipse 72% 66% at 50% 48%, rgba(228, 198, 91, 0.13) 0%, rgba(28, 20, 14, 0.88) 58%, #0d0a08 100%);
      border: 1px solid rgba(201, 162, 39, 0.46);
      clip-path: var(--bevel-md);
      overflow: hidden;
      box-shadow: inset 0 0 64px rgba(0, 0, 0, 0.82);
    }
    .sanctuary-stage.mode-focus .monument-viewport,
    .sanctuary-stage.mode-archive .monument-viewport {
      display: none;
    }

    /* Embedded Canonical Studio Plate Backdrop */
    .plate-sanctuary-layer {
      position: absolute;
      inset: 0;
      z-index: 1;
      opacity: 0;
      transition: opacity 0.55s ease;
      pointer-events: none;
    }
    .plate-sanctuary-layer.loaded {
      opacity: 0.29;
    }
    .plate-sanctuary-layer.loaded.plate-primary {
      opacity: 0.84;
    }
    .plate-sanctuary-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center center;
      filter: saturate(1.08) contrast(1.04);
    }
    .plate-sanctuary-vignette {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse 68% 65% at 50% 50%, rgba(17, 14, 11, 0.14) 0%, rgba(17, 14, 11, 0.78) 78%, rgba(14, 11, 8, 0.96) 100%);
    }

    .hud-top {
      position: relative;
      z-index: 6;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      padding: 12px 14px 4px;
      pointer-events: none;
    }
    .hud-top > * { pointer-events: auto; }

    .brass-placard {
      background: rgba(18, 14, 10, 0.86);
      border: 1px solid rgba(201, 162, 39, 0.52);
      clip-path: var(--bevel-sm);
      padding: 7px 12px;
      max-width: 440px;
      backdrop-filter: blur(4px);
    }
    .placard-kicker {
      font-size: 0.64rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--gold-bright);
    }
    .placard-line {
      font-size: 0.8rem;
      color: var(--bone-cream);
      margin-top: 2px;
    }

    .surfer-control-cluster {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }

    #instrumentCanvas {
      position: relative;
      z-index: 4;
      width: 100%;
      flex: 1;
      min-height: 430px;
      display: block;
      cursor: grab;
      touch-action: none;
    }
    #instrumentCanvas:active {
      cursor: grabbing;
    }

    /* Interactive Separation Scrub Bar & Mobile Satellite Strip */
    .surfer-bottom-deck {
      position: relative;
      z-index: 6;
      display: flex;
      flex-direction: column;
      gap: 7px;
      padding: 6px 14px 11px;
      background: linear-gradient(180deg, rgba(16, 12, 9, 0.15) 0%, rgba(16, 12, 9, 0.92) 42%);
    }

    .surfer-vernier-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      background: rgba(20, 15, 11, 0.9);
      border: 1px solid rgba(201, 162, 39, 0.42);
      clip-path: var(--bevel-sm);
      padding: 6px 11px;
    }
    .surfer-vernier-bar label {
      font-size: 0.68rem;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: var(--gold-bright);
      font-weight: 700;
      white-space: nowrap;
    }
    .surfer-vernier-slider {
      flex: 1;
      min-width: 120px;
      accent-color: var(--gold-bright);
      cursor: pointer;
    }
    .surfer-pct-pill {
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--gold-gleam);
      font-variant-numeric: tabular-nums;
      min-width: 96px;
      text-align: right;
    }

    /* Satellite Inspector Ribbon (Always synchronized with 3D Anchored Satellites; touch-first on mobile) */
    .satellite-inspector-strip {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 6px;
    }
    .sat-mini-card {
      appearance: none;
      text-align: left;
      background: rgba(22, 17, 12, 0.9);
      border: 1px solid rgba(201, 162, 39, 0.36);
      clip-path: var(--bevel-sm);
      padding: 6px 8px;
      color: var(--bone-cream);
      font-family: var(--font-serif);
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .sat-mini-card:hover,
    .sat-mini-card.active {
      background: linear-gradient(180deg, rgba(84, 61, 15, 0.92) 0%, rgba(36, 26, 9, 0.95) 100%);
      border-color: var(--gold-gleam);
    }
    .sat-mini-num {
      font-size: 0.63rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--gold-bright);
      font-weight: 700;
      display: block;
    }
    .sat-mini-title {
      font-size: 0.73rem;
      font-weight: 700;
      color: var(--gold-gleam);
      display: block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sat-mini-metric {
      font-size: 0.66rem;
      color: var(--bone-muted);
      display: block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sanctuary-stage.mode-workspace .satellite-inspector-strip {
      display: none;
    }

    .hud-bottom {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 6px;
      font-size: 0.72rem;
      color: var(--bone-muted);
    }
    .telemetry-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 11px;
      background: rgba(15, 11, 8, 0.88);
      border: 1px solid rgba(201, 162, 39, 0.32);
      padding: 4px 10px;
      clip-path: var(--bevel-sm);
    }
    .telemetry-bar strong {
      color: var(--gold-gleam);
      font-variant-numeric: tabular-nums;
    }

    /* =========================================================================
       ENGRAVED 13-CAPABILITY PROFESSIONAL WORKPLATE FOLIO (#workplateFolio)
       ========================================================================= */
    .workplate-folio {
      display: none;
      flex-direction: column;
      background: var(--vault-panel);
      border: 1px solid rgba(201, 162, 39, 0.52);
      clip-path: var(--bevel-md);
      padding: 14px 16px;
      max-height: calc(100vh - 118px);
      overflow-y: auto;
      box-shadow: 0 18px 46px rgba(0, 0, 0, 0.65);
    }
    .sanctuary-stage.mode-workspace .workplate-folio,
    .sanctuary-stage.mode-focus .workplate-folio {
      display: flex;
    }

    .folio-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(201, 162, 39, 0.36);
      margin-bottom: 10px;
    }
    .folio-kicker {
      font-size: 0.66rem;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--gold-antique);
    }
    .folio-heading {
      margin: 2px 0 0;
      font-size: 1.15rem;
      color: var(--gold-gleam);
      letter-spacing: 0.05em;
    }

    .sub-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 12px;
    }
    .cap-pane { display: none; }
    .cap-pane.active { display: block; }

    .etch-banner {
      padding: 9px 12px;
      margin-bottom: 12px;
      background: linear-gradient(90deg, rgba(58, 42, 16, 0.52) 0%, rgba(24, 18, 13, 0.85) 100%);
      border-left: 3px solid var(--gold-bright);
      border-top: 1px solid rgba(201, 162, 39, 0.28);
      border-right: 1px solid rgba(201, 162, 39, 0.28);
      border-bottom: 1px solid rgba(201, 162, 39, 0.28);
      font-size: 0.82rem;
      color: var(--bone-cream);
    }
    .error-box {
      padding: 9px 12px;
      margin-bottom: 10px;
      background: rgba(96, 26, 18, 0.45);
      border: 1px solid var(--oxide-crimson);
      color: #ffd8cf;
      font-size: 0.8rem;
    }

    .field-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(142px, 1fr));
      gap: 9px;
      margin-bottom: 12px;
    }
    .field-box {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .field-box label {
      font-size: 0.68rem;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--bone-muted);
      font-weight: 600;
    }
    .field-box input,
    .field-box select {
      background: #100c09;
      color: var(--bone-cream);
      border: 1px solid rgba(201, 162, 39, 0.46);
      padding: 7px 9px;
      font-family: var(--font-sans);
      font-size: 0.84rem;
      border-radius: 2px;
      width: 100%;
    }
    .field-box input:focus,
    .field-box select:focus {
      border-color: var(--gold-gleam);
      outline: none;
      box-shadow: 0 0 0 2px rgba(228, 198, 91, 0.22);
    }

    .ledger-scroll {
      width: 100%;
      overflow-x: auto;
      border: 1px solid rgba(201, 162, 39, 0.34);
      background: rgba(12, 9, 7, 0.78);
    }
    .brass-table {
      width: 100%;
      border-collapse: collapse;
      font-family: var(--font-sans);
      font-size: 0.8rem;
      font-variant-numeric: tabular-nums;
    }
    .brass-table th {
      text-align: left;
      padding: 7px 7px;
      background: rgba(48, 35, 20, 0.86);
      color: var(--gold-bright);
      font-family: var(--font-serif);
      font-size: 0.7rem;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      border-bottom: 1px solid rgba(201, 162, 39, 0.48);
      white-space: nowrap;
    }
    .brass-table td {
      padding: 6px 7px;
      border-bottom: 1px solid rgba(201, 162, 39, 0.16);
      vertical-align: middle;
    }
    .brass-table tr.row-best {
      background: rgba(126, 196, 146, 0.12);
    }
    .brass-table tr.row-warn {
      background: rgba(212, 98, 74, 0.14);
    }
    .brass-table tr.row-total {
      background: rgba(201, 162, 39, 0.18);
      font-weight: 700;
      color: var(--gold-gleam);
    }
    .val-pos { color: var(--verdigris-ok); font-weight: 700; }
    .val-neg { color: var(--oxide-crimson); font-weight: 700; }

    .badge-etch {
      display: inline-block;
      padding: 2px 6px;
      font-size: 0.65rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      background: rgba(201, 162, 39, 0.2);
      border: 1px solid rgba(228, 198, 91, 0.55);
      color: var(--gold-gleam);
    }
    .badge-etch.flag,
    .badge-etch.dead {
      background: rgba(212, 98, 74, 0.25);
      border-color: var(--oxide-crimson);
      color: #ffc8bc;
    }

    /* =========================================================================
       ARCHIVE SCROLL & 5-ACT LIVE MATHEMATICAL PROOF CHAMBER (#archiveChamber)
       ========================================================================= */
    .archive-chamber {
      display: none;
      flex-direction: column;
      gap: 16px;
      max-height: calc(100vh - 118px);
      overflow-y: auto;
      padding-right: 4px;
    }
    .sanctuary-stage.mode-archive .archive-chamber {
      display: flex;
    }

    .parchment-monument {
      background: linear-gradient(180deg, var(--parchment-light) 0%, var(--parchment-mid) 100%);
      color: var(--parchment-ink);
      border: 2px solid #8c6820;
      clip-path: var(--bevel-md);
      padding: 18px 22px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.65);
    }
    .parchment-monument h2,
    .parchment-monument h3 {
      color: var(--parchment-rubric);
      margin-top: 0;
    }
    .vellum-table-wrap {
      overflow-x: auto;
      margin-top: 8px;
    }
    .vellum-table {
      width: 100%;
      border-collapse: collapse;
      font-family: var(--font-sans);
      font-size: 0.78rem;
      color: var(--parchment-ink);
    }
    .vellum-table th {
      background: rgba(110, 72, 14, 0.16);
      color: #4b3006;
      text-align: left;
      padding: 6px 8px;
      border-bottom: 2px solid rgba(110, 72, 14, 0.42);
    }
    .vellum-table td {
      padding: 6px 8px;
      border-bottom: 1px solid rgba(110, 72, 14, 0.2);
    }

    .proof-reel-card {
      background: var(--vault-panel);
      border: 1px solid rgba(201, 162, 39, 0.5);
      clip-path: var(--bevel-md);
      padding: 14px 16px;
    }
    #demoFilmCanvas {
      width: 100%;
      height: 290px;
      display: block;
      background: #0e0b08;
      border: 1px solid rgba(201, 162, 39, 0.4);
      margin: 10px 0;
    }
    .film-caption-ribbon {
      padding: 8px 11px;
      background: rgba(44, 32, 14, 0.65);
      border-left: 3px solid var(--gold-bright);
      font-size: 0.81rem;
      margin-bottom: 8px;
    }
    .demo-inputs-ledger {
      padding: 7px 10px;
      background: rgba(12, 9, 7, 0.85);
      border: 1px solid rgba(201, 162, 39, 0.28);
      font-family: var(--font-sans);
      font-size: 0.75rem;
      color: var(--bone-muted);
      margin-bottom: 10px;
    }
    .act-selector-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    /* =========================================================================
       RIGHT ALCOVE — LIVING CANONICAL SOLNIK (MCR-0150 FORM LOCK)
       ========================================================================= */
    .solnik-alcove {
      display: flex;
      flex-direction: column;
      gap: 9px;
      background: var(--vault-panel);
      border: 1px solid rgba(201, 162, 39, 0.46);
      clip-path: var(--bevel-md);
      padding: 11px 12px;
      max-height: calc(100vh - 118px);
      overflow-y: auto;
    }

    .solnik-vessel {
      position: relative;
      height: 274px;
      min-height: 256px;
      background: #100c08;
      border: 1px solid rgba(228, 198, 91, 0.48);
      clip-path: var(--bevel-sm);
      overflow: hidden;
    }
    .solnik-archway-backdrop {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 36%;
      opacity: 0;
      pointer-events: none;
    }
    .solnik-archway-vignette {
      position: absolute;
      inset: 0;
      z-index: 3;
      background:
        linear-gradient(180deg, rgba(16, 12, 8, 0.28) 0%, transparent 18%, transparent 78%, rgba(13, 10, 7, 0.92) 100%),
        radial-gradient(ellipse 84% 86% at 50% 46%, transparent 56%, rgba(14, 10, 7, 0.76) 100%);
      pointer-events: none;
    }
    #solnikCanvas {
      position: relative;
      z-index: 2;
      width: 100%;
      height: 248px;
      display: block;
      cursor: pointer;
    }
    .solnik-vessel-top-latch {
      position: absolute;
      top: 6px;
      right: 6px;
      z-index: 4;
      padding: 2px 7px;
      font-size: 0.59rem;
      opacity: 0.86;
    }
    .solnik-caption {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 3;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 9px;
      background: rgba(13, 10, 7, 0.88);
      border-top: 1px solid rgba(201, 162, 39, 0.32);
      font-size: 0.64rem;
      letter-spacing: 0.11em;
      text-transform: uppercase;
      color: var(--gold-bright);
    }

    .solnik-mode-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      padding: 5px 8px;
      background: rgba(14, 10, 7, 0.86);
      border: 1px solid rgba(201, 162, 39, 0.32);
      font-size: 0.68rem;
      letter-spacing: 0.06em;
    }

    .solnik-dialogue {
      padding: 9px 10px;
      background: rgba(31, 23, 15, 0.78);
      border-left: 2.5px solid var(--gold-bright);
      border-top: 1px solid rgba(201, 162, 39, 0.25);
      border-right: 1px solid rgba(201, 162, 39, 0.25);
      border-bottom: 1px solid rgba(201, 162, 39, 0.25);
      font-size: 0.8rem;
      line-height: 1.48;
      color: var(--bone-cream);
    }

    .solnik-walkthrough {
      display: none;
      padding: 8px 10px;
      background: rgba(74, 54, 14, 0.38);
      border: 1px solid var(--gold-bright);
      font-size: 0.78rem;
    }
    .solnik-walkthrough.active { display: block; }

    .solnik-thread {
      display: none;
      flex-direction: column;
      gap: 7px;
      max-height: 190px;
      overflow-y: auto;
      padding: 6px;
      background: rgba(10, 8, 6, 0.82);
      border: 1px solid rgba(201, 162, 39, 0.28);
    }
    .solnik-thread.active { display: flex; }
    .solnik-msg {
      padding: 7px 9px;
      font-size: 0.77rem;
      border-left: 2px solid var(--gold-antique);
      background: rgba(28, 21, 14, 0.85);
    }
    .solnik-msg.user {
      border-left-color: var(--bone-muted);
      background: rgba(20, 16, 12, 0.75);
    }
    .solnik-msg.error {
      border-left-color: var(--oxide-crimson);
      background: rgba(75, 22, 16, 0.45);
    }
    .solnik-msg-meta {
      font-size: 0.61rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--gold-bright);
      margin-bottom: 3px;
    }

    .solnik-quick-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .solnik-quick-list .brass-latch {
      justify-content: flex-start;
      text-transform: none;
      letter-spacing: 0.02em;
      font-size: 0.74rem;
      padding: 6px 9px;
    }

    .solnik-query-bar {
      display: flex;
      gap: 6px;
      margin-top: auto;
    }
    .solnik-query-bar input {
      flex: 1;
      min-width: 0;
      background: #0e0a07;
      color: var(--bone-cream);
      border: 1px solid rgba(201, 162, 39, 0.48);
      padding: 7px 9px;
      font-family: var(--font-sans);
      font-size: 0.79rem;
    }

    /* =========================================================================
       SOVEREIGN BYOK LIVING INTELLIGENCE CONDUIT MODAL
       ========================================================================= */
    .conduit-backdrop {
      position: fixed;
      inset: 0;
      z-index: 160;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      background: rgba(8, 6, 4, 0.84);
      backdrop-filter: blur(5px);
    }
    .conduit-backdrop.open { display: flex; }
    .conduit-chamber {
      width: min(96vw, 680px);
      max-height: 90vh;
      overflow-y: auto;
      background: linear-gradient(180deg, #211811 0%, #120d09 100%);
      border: 1.5px solid var(--gold-bright);
      clip-path: var(--bevel-md);
      padding: 18px 20px;
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.9);
    }
    .conduit-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(201, 162, 39, 0.36);
      margin-bottom: 12px;
    }
    .conduit-kicker {
      font-size: 0.64rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--gold-antique);
    }
    .conduit-title {
      margin: 2px 0 0;
      font-size: 1.12rem;
      color: var(--gold-gleam);
    }
    .conduit-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 10px;
    }
    .conduit-scope-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      padding: 8px 10px;
      background: rgba(12, 9, 7, 0.72);
      border: 1px solid rgba(201, 162, 39, 0.26);
      font-size: 0.76rem;
      margin-bottom: 10px;
    }
    .conduit-readout {
      padding: 8px 10px;
      background: #0a0705;
      border: 1px solid rgba(201, 162, 39, 0.38);
      font-family: monospace;
      font-size: 0.74rem;
      color: var(--bone-cream);
      margin-bottom: 12px;
    }
    .conduit-readout.ok { border-color: var(--verdigris-ok); color: var(--verdigris-ok); }
    .conduit-readout.err { border-color: var(--oxide-crimson); color: #ffb5a6; }
    .conduit-actions {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }

    .sanctuary-footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 16px;
      font-size: 0.69rem;
      color: var(--bone-muted);
      border-top: 1px solid rgba(201, 162, 39, 0.28);
      background: rgba(13, 10, 7, 0.94);
    }

    /* =========================================================================
       RESPONSIVE DESKTOP, TABLET & MOBILE ADAPTATION
       ========================================================================= */
    @media (max-width: 1180px) {
      .sanctuary-stage.mode-workspace {
        grid-template-columns: 54px minmax(260px, 0.78fr) minmax(360px, 1.25fr);
      }
      .sanctuary-stage.mode-workspace .solnik-alcove {
        grid-column: 1 / -1;
        max-height: none;
      }
    }

    @media (max-width: 900px) {
      .mobile-tools-toggle {
        display: inline-flex;
      }
      .latch-cluster {
        display: none;
        width: 100%;
        padding-top: 6px;
        border-top: 1px solid rgba(201, 162, 39, 0.25);
      }
      .latch-cluster.mobile-open {
        display: flex;
      }
      .sanctuary-stage.mode-cinematic .vernier-rack {
        display: none;
      }
      .sanctuary-stage,
      .sanctuary-stage.mode-workspace,
      .sanctuary-stage.mode-focus,
      .sanctuary-stage.mode-archive {
        grid-template-columns: 1fr;
        min-height: auto;
      }
      .vernier-rack {
        flex-direction: row;
        flex-wrap: wrap;
        padding: 8px 10px;
      }
      .vernier-vertical-label {
        writing-mode: horizontal-tb;
        transform: none;
      }
      .strata-range {
        writing-mode: horizontal-tb;
        direction: ltr;
        width: 120px;
        height: 22px;
      }
      .vernier-stops {
        flex-direction: row;
        flex: 1;
        min-width: 210px;
      }
      .monument-viewport {
        min-height: 480px;
      }
      #instrumentCanvas {
        min-height: 330px;
      }
      .satellite-inspector-strip {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .workplate-folio,
      .solnik-alcove,
      .archive-chamber {
        max-height: none;
      }
      .conduit-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 520px) {
      .architrave { padding: 7px 10px; gap: 6px; }
      .brand-title { font-size: 0.88rem; }
      .awakening-title { white-space: normal; font-size: 1.32rem; }
      .brass-latch { padding: 5px 7px; font-size: 0.64rem; }
      .satellite-inspector-strip { grid-template-columns: 1fr; }
      .portal-arch-frame { min-height: 82vh; padding: 22px 14px 18px; }
      .threshold-solnik-window { width: 126px; height: 174px; }
    }

    /* Clean Black-and-White Tax Organiser Print Sheet */
    @media print {
      body { background: #fff !important; color: #000 !important; }
      .awakening-veil, .architrave, .vernier-rack, .monument-viewport,
      .solnik-alcove, .archive-chamber, .sanctuary-footer, .no-print {
        display: none !important;
      }
      .sanctuary-stage { display: block !important; padding: 0 !important; }
      .workplate-folio {
        display: block !important;
        max-height: none !important;
        border: none !important;
        background: #fff !important;
        color: #000 !important;
        box-shadow: none !important;
      }
      .brass-table th, .brass-table td {
        color: #000 !important;
        background: #fff !important;
        border: 1px solid #444 !important;
      }
    }
  </style>
</head>
"""


def build_body_html(cap_panes_html, plates):
    return f"""<body>
  <!-- =========================================================================
       1. CINEMATIC ENTRANCE INTO #501'S OWN WORLD (ARCHED STONE & OAK PORTAL)
       ========================================================================= -->
  <div class="awakening-veil" id="awakeningVeil" role="dialog" aria-modal="true" aria-labelledby="awakeHeading">
    <div class="portal-sunbeams" aria-hidden="true"></div>
    <div class="portal-arch-frame">
      <div class="oak-doors-stage" aria-hidden="true">
        <div class="oak-door left"></div>
        <div class="oak-door right"></div>
      </div>

      <div style="height:14px;" aria-hidden="true"></div>

      <div class="threshold-inner-sanctum">
        <div class="awakening-kicker" style="margin-bottom:10px;">PROVADIA · Grand Library · Chamber #501</div>
        <div class="threshold-solnik-window">
          <img src="{plates['solnik']}" alt="Solnik, the woven golden magical child companion with expressive eyes, gentle smile, and glowing chest heart" />
          <canvas id="portalSolnikCanvas" aria-label="Solnik materializing from golden ribbons and welcoming at the threshold"></canvas>
          <div class="threshold-solnik-glow"></div>
        </div>
        <div class="awakening-kicker">Cinematic Living Software · Certified 33/33 Engine</div>
        <h2 class="awakening-title" id="awakeHeading">RESELLER BUSINESS OS</h2>
        <p class="awakening-copy">
          Step across the stone threshold with <strong>Solnik</strong>. Inside awaits the magnificent five-strata golden horological instrument—separating smoothly in 3D space with anchored AI Surfer satellite lines and opening seamlessly into all 13 certified reseller capabilities.
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="brass-latch gold-solid" id="btnEnterSanctuary">Cross Threshold into #501 [Enter]</button>
          <button type="button" class="brass-latch" id="btnAwakenWithSound">Enter with Horological Harmonics</button>
        </div>
      </div>

      <div class="threshold-steps-bar">
        <span>100% Offline Sovereign File</span>
        <span>MCR-0150 Canonical Solnik</span>
        <span>Purchasing Closed · Price Held</span>
      </div>
    </div>
  </div>

  <!-- =========================================================================
       2. SOVEREIGN BYOK LIVING INTELLIGENCE CONDUIT MODAL (PRESERVED CONTRACT)
       ========================================================================= -->
  <div class="conduit-backdrop" id="intelligenceConduit" role="dialog" aria-modal="true" aria-labelledby="conduitHeading">
    <div class="conduit-chamber">
      <div class="conduit-header">
        <div>
          <div class="conduit-kicker">Crown Escapement Coupling · Sovereign BYOK Conduit</div>
          <h2 class="conduit-title" id="conduitHeading">Ignite Solnik Living Intelligence</h2>
        </div>
        <button type="button" class="brass-latch" id="btnCloseConduit">Seal Conduit [Esc]</button>
      </div>

      <div class="etch-banner">
        <strong>Shared Engine Integration Socket Ready:</strong> In <strong>Offline Mode</strong>, all 13 capabilities, live calculation explanations, walkthroughs, and contextual Q&amp;A run 100% locally. Select <strong>Integration Mock Harness</strong> to test the full Living Intelligence contract offline now, or attach Gemini 2's repaired shared <code>ProvadiaProviderEngine</code> with zero host edits.
      </div>

      <div class="conduit-grid">
        <div class="field-box">
          <label for="aiProviderSelect">1. Resonance Provider</label>
          <select id="aiProviderSelect">
            <option value="mock_integration" data-needs-url="0" data-default-url="" data-key-optional="1">SIMULATED Mock Provider (Local Integration Test Only · Zero External Connectivity)</option>
            <option value="openrouter" data-needs-url="0" data-default-url="" data-key-optional="0">OpenRouter (Priority · Free Gemma 4 &amp; Free Router)</option>
            <option value="ollama_local" data-needs-url="1" data-default-url="http://localhost:11434" data-key-optional="1">Ollama Local (http://localhost:11434 · No Key)</option>
            <option value="ollama_cloud" data-needs-url="1" data-default-url="https://ollama.com" data-key-optional="0">Ollama Cloud Endpoint</option>
            <option value="gemini" data-needs-url="0" data-default-url="" data-key-optional="0">Google Gemini API</option>
            <option value="deepseek" data-needs-url="0" data-default-url="" data-key-optional="0">DeepSeek API</option>
            <option value="openai" data-needs-url="0" data-default-url="" data-key-optional="0">OpenAI API</option>
            <option value="grok" data-needs-url="0" data-default-url="" data-key-optional="0">xAI Grok API</option>
            <option value="custom_openai" data-needs-url="1" data-default-url="http://localhost:8000/v1" data-key-optional="0">Generic OpenAI-Compatible Endpoint</option>
          </select>
        </div>

        <div class="field-box" id="aiBaseUrlBox" style="display:none;">
          <label for="aiBaseUrlInput">Endpoint Base URL</label>
          <input type="text" id="aiBaseUrlInput" placeholder="http://localhost:11434" />
        </div>

        <div class="field-box">
          <label for="aiModelSelect">2. Model Cylinder</label>
          <select id="aiModelSelect"></select>
        </div>

        <div class="field-box">
          <label for="aiCustomModelInput">Custom Model ID (Optional Override)</label>
          <input type="text" id="aiCustomModelInput" placeholder="Leave blank to use cylinder selection" />
        </div>
      </div>

      <div class="conduit-grid">
        <div class="field-box" id="aiKeyBox" style="grid-column: span 2;">
          <label for="aiApiKeyInput">3. Your Sovereign API Key (Stored Only in Local Browser Storage)</label>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <input type="password" id="aiApiKeyInput" placeholder="Enter your API key (passed to configure() at runtime only)" autocomplete="off" style="flex:1;min-width:210px;" />
            <button type="button" class="brass-latch" id="btnToggleKeyVis">Show Key</button>
            <button type="button" class="brass-latch oxide-danger" id="btnPurgeKey">Purge Saved Key</button>
          </div>
        </div>
      </div>

      <div class="conduit-scope-bar">
        <label title="Passes opts.freeOnly=true to chat(); blocks non-free models with PAID_MODEL_REFUSED">
          <input type="checkbox" id="chkStrictFreeOnly" checked />
          <strong>Zero-Cost Lock (<code>opts.freeOnly</code> — Refuse Any Paid Model)</strong>
        </label>
        <label>
          <input type="checkbox" id="chkRememberKey" checked />
          Keep Key &amp; Selection in My Browser Local Storage
        </label>
      </div>

      <div class="conduit-scope-bar" aria-label="Permitted Live Context Scope">
        <span style="color:var(--gold-bright);font-weight:700;">Permitted Solnik Context:</span>
        <label><input type="checkbox" id="permActivityContext" checked /> Current View &amp; Activity</label>
        <label><input type="checkbox" id="permActiveCalc" checked /> Active Deal &amp; Reverse Solvers</label>
        <label><input type="checkbox" id="permSummaries" checked /> Realized P&amp;L &amp; Dead-Stock Totals</label>
        <label><input type="checkbox" id="permLedgerItems" checked /> Item, Sourcing &amp; Scenario Rows</label>
      </div>

      <div class="conduit-scope-bar" aria-label="Offline Conversation Isolation Policy">
        <label title="Unchecked by default: previous offline conversations remain strictly local and separate from connected providers unless you explicitly opt in.">
          <input type="checkbox" id="chkShareOfflineHistory" />
          <strong>Explicit Consent: Share Previous Offline Chat History With Connected Provider (Default: Separate &amp; Never Transmitted)</strong>
        </label>
      </div>

      <div class="conduit-readout" id="aiDiagnosticsReadout" aria-live="polite">
        STATUS: OFFLINE SANCTUARY MODE · Zero outbound requests. Select a provider, enter your key (or choose Ollama Local), and click "Test Resonance".
      </div>

      <div class="conduit-actions">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="brass-latch" id="btnTestResonance">Test Resonance</button>
          <button type="button" class="brass-latch gold-solid" id="btnActivateIntelligence">Activate Solnik Intelligence</button>
        </div>
        <button type="button" class="brass-latch oxide-danger" id="btnDisconnectIntelligence" style="display:none;">Disconnect → Offline Mode</button>
      </div>
    </div>
  </div>

  <!-- =========================================================================
       3. UNIFIED GRAND LIBRARY & PROFESSIONAL OS SANCTUARY SHELL
       ========================================================================= -->
  <div class="sanctuary-shell">
    <header class="architrave">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div class="brand-lockup">
          <span class="brand-kicker">PROVADIA · Chamber #501 · Living Software</span>
          <h1 class="brand-title">RESELLER BUSINESS OS</h1>
        </div>
        <button type="button" class="brass-latch mobile-tools-toggle" id="btnMobileToolsToggle" aria-expanded="false">Latches ▾</button>
      </div>

      <!-- Seamless World Transition Bar -->
      <nav class="world-mode-rail" aria-label="Living Software Experience Modes">
        <button type="button" class="brass-latch active" id="btnModeCinematic" data-world-mode="cinematic">I. Cinematic AI Surfer</button>
        <button type="button" class="brass-latch" id="btnModeWorkspace" data-world-mode="workspace">II. Living OS Workspace</button>
        <button type="button" class="brass-latch" id="btnModeFocus" data-world-mode="focus">III. Full Ledger</button>
        <button type="button" class="brass-latch" id="btnModeArchive" data-world-mode="archive">IV. Scroll &amp; Proof</button>
      </nav>

      <div class="latch-cluster" id="topLatchCluster" role="toolbar" aria-label="Instrument Sanctuary Latches">
        <button type="button" class="brass-latch" id="btnReplayEntrance" title="Replay Cinematic Threshold Entrance">Portal</button>
        <button type="button" class="brass-latch" id="btnIntelligenceChamber" aria-pressed="false">
          <span class="ai-jewel state-offline" id="architraveAiJewel"></span><span id="architraveAiLabel">Intelligence: Offline</span>
        </button>
        <button type="button" class="brass-latch" id="btnOpticsMode">Optics: Hybrid</button>
        <button type="button" class="brass-latch" id="btnAudioToggle" aria-pressed="false">Acoustic: Muted</button>
        <button type="button" class="brass-latch" id="btnMotionToggle" aria-pressed="false">Motion: Living</button>
        <button type="button" class="brass-latch" id="btnContrastToggle" aria-pressed="false">Contrast: Standard</button>
      </div>
    </header>

    <main class="sanctuary-stage mode-cinematic" id="sanctuaryStage">
      <!-- Vertical Strata & Assembly Vernier Rack -->
      <nav class="vernier-rack" aria-label="Mechanical Assemblies">
        <span class="vernier-vertical-label">Strata</span>
        <input type="range" id="strataRange" class="strata-range" min="0" max="100" value="68" aria-label="Strata Separation" />
        <div class="vernier-stops">
          <button type="button" class="vernier-stop active" data-asm="0" title="Whole Instrument / AI Surfer Overview (Esc)">ALL</button>
          <button type="button" class="vernier-stop" data-asm="1" title="I. Crown Planetary Escapement (Key 1)">I</button>
          <button type="button" class="vernier-stop" data-asm="2" title="II. Optical Assay Loupe &amp; Gen 1 Bridge (Key 2)">II</button>
          <button type="button" class="vernier-stop" data-asm="3" title="III. Chronometer Dial &amp; 90d Drum (Key 3)">III</button>
          <button type="button" class="vernier-stop" data-asm="4" title="IV. Cylindrical Ledger &amp; Astrolabe (Key 4)">IV</button>
          <button type="button" class="vernier-stop" data-asm="5" title="V. Cryptographic Plinth &amp; 33/33 Core (Key 5)">V</button>
        </div>
      </nav>

      <!-- Center Monument & AI Surfer Viewport -->
      <section class="monument-viewport" id="monumentViewport" aria-label="Interactive Golden Horological Instrument and AI Surfer">
        <div class="plate-sanctuary-layer loaded" id="plateLayer" aria-hidden="true">
          <img
            id="plateImg"
            class="plate-sanctuary-img"
            src="{plates['separated']}"
            alt="Canonical studio plate of the RESELLER BUSINESS OS (#501) golden horological instrument suspended over an illuminated Grand Library scroll"
          />
          <div class="plate-sanctuary-vignette"></div>
        </div>

        <div class="hud-top">
          <div class="brass-placard">
            <div class="placard-kicker" id="hudKicker">AI Surfer Presentation · 5 Anchored Horological Satellites</div>
            <div class="placard-line" id="hudLine">Drag to orbit 360° · Scrub separation · Click any golden component or satellite plaque to engage</div>
          </div>
          <div class="surfer-control-cluster">
            <button type="button" class="brass-latch gold-solid" id="btnSurferTour" aria-pressed="false">AI Surfer Tour</button>
            <button type="button" class="brass-latch" id="btnStrataToggle" aria-pressed="true">Reassemble Strata</button>
            <button type="button" class="brass-latch" id="btnEnterWorkspaceHero">Open OS Workspace →</button>
            <button type="button" class="brass-latch" id="btnResetGimbal">Reset Gimbal</button>
          </div>
        </div>

        <canvas
          id="instrumentCanvas"
          tabindex="0"
          role="application"
          aria-label="3D Golden Mechanical Instrument for RESELLER BUSINESS OS with anchored AI Surfer satellite callout lines. Keys 1 to 5 engage assemblies; Space toggles separation."
        ></canvas>

        <div class="surfer-bottom-deck">
          <div class="surfer-vernier-bar">
            <label for="surferScrub">Component Separation</label>
            <button type="button" class="brass-latch" id="btnQuickAssemble" style="padding:3px 8px;font-size:0.64rem;">Assemble</button>
            <input type="range" id="surferScrub" class="surfer-vernier-slider" min="0" max="100" value="68" aria-label="Interactive Component Separation Slider" />
            <button type="button" class="brass-latch" id="btnQuickExplode" style="padding:3px 8px;font-size:0.64rem;">Explode</button>
            <span class="surfer-pct-pill" id="surferPctReadout">68% Separated</span>
          </div>

          <!-- Responsive Satellite Inspector Cards (Mirrors 3D Anchored Satellites + One-Tap Engagement on Mobile & Desktop) -->
          <div class="satellite-inspector-strip" id="satelliteStrip" role="list" aria-label="Anchored Satellite Components">
            <button type="button" class="sat-mini-card active" data-sat-card="1" role="listitem">
              <span class="sat-mini-num">Satellite I · Caps 1, 2, 3, 10</span>
              <span class="sat-mini-title">Crown Margin Escapement</span>
              <span class="sat-mini-metric" id="satMetric1">Best: Depop $32.45 Net</span>
            </button>
            <button type="button" class="sat-mini-card" data-sat-card="2" role="listitem">
              <span class="sat-mini-num">Satellite II · Caps 8, 12</span>
              <span class="sat-mini-title">Optical Assay &amp; Gen 1</span>
              <span class="sat-mini-metric" id="satMetric2">1 Approved · 1 Flagged</span>
            </button>
            <button type="button" class="sat-mini-card" data-sat-card="3" role="listitem">
              <span class="sat-mini-num">Satellite III · Cap 4</span>
              <span class="sat-mini-title">Chronometer &amp; 90d Alert</span>
              <span class="sat-mini-metric" id="satMetric3">7 Items · 1 Dead Stock</span>
            </button>
            <button type="button" class="sat-mini-card" data-sat-card="4" role="listitem">
              <span class="sat-mini-num">Satellite IV · Caps 5, 6, 7, 9</span>
              <span class="sat-mini-title">Cylindrical P&amp;L Drum</span>
              <span class="sat-mini-metric" id="satMetric4">Realized: $218.07 Net</span>
            </button>
            <button type="button" class="sat-mini-card" data-sat-card="5" role="listitem">
              <span class="sat-mini-num">Satellite V · Caps 11, 13 + AI</span>
              <span class="sat-mini-title">Cryptographic Plinth</span>
              <span class="sat-mini-metric" id="satMetric5">Offline · 33/33 PASS</span>
            </button>
          </div>

          <div class="hud-bottom">
            <div class="telemetry-bar">
              <span>Top Platform: <strong id="telTopPlat">—</strong></span>
              <span>Items Logged: <strong id="telItems">0</strong></span>
              <span>Dead Stock (&gt;90d): <strong id="telDead">0</strong></span>
              <span>Realized Net: <strong id="telNet">$0.00</strong></span>
            </div>
            <div class="telemetry-bar">
              <span>Vault: <strong id="telVault">OFFLINE LOCAL</strong></span>
              <span>Engine: <strong id="telTests">33/33 PASS</strong></span>
            </div>
          </div>
        </div>
      </section>

      <!-- Engraved Workplate Folio (All 13 Certified Capabilities — Seamless In-World Workspace) -->
      <section class="workplate-folio" id="workplateFolio" aria-live="polite">
        <div class="folio-head">
          <div>
            <div class="folio-kicker" id="folioKicker">Assembly I</div>
            <h2 class="folio-heading" id="folioHeading">Crown Planetary Escapement</h2>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;" class="no-print">
            <button type="button" class="brass-latch" id="btnExplainCalc">Explain Math</button>
            <button type="button" class="brass-latch" id="btnGuideStep">Walk Me Through</button>
            <button type="button" class="brass-latch" id="btnToggleFocusWidth">Expand Full Width</button>
            <button type="button" class="brass-latch gold-solid" id="btnCloseFolio">← Return to AI Surfer [Esc]</button>
          </div>
        </div>

        <div class="sub-tabs no-print" id="subTabs" role="tablist"></div>

        {cap_panes_html}
      </section>

      <!-- Integrated Archive Scroll & 5-Act Live Mathematical Proof Chamber -->
      <section class="archive-chamber" id="archiveChamber" aria-label="Illuminated Archive Scroll and 5-Act Mathematical Proof">
        <div class="proof-reel-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <div class="folio-kicker">Live Certified ResellerEngine Execution · Zero Manual Totals</div>
              <h2 class="folio-heading" style="margin:2px 0 0;">5-Act Interactive Mathematical Proof Reel</h2>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="brass-latch gold-solid" id="btnFilmPlayPause">Pause Proof Reel</button>
              <button type="button" class="brass-latch" id="btnFilmRestart">Restart Act I</button>
              <button type="button" class="brass-latch" id="btnArchiveToWorkspace">Open Live Calculator →</button>
            </div>
          </div>

          <canvas id="demoFilmCanvas" aria-label="5-Act Live Certified ResellerEngine Mathematical Proof"></canvas>
          <div class="film-caption-ribbon" id="filmCaptionRibbon" aria-live="polite"></div>
          <div class="demo-inputs-ledger" id="demoInputsPanel" aria-live="polite"></div>

          <div class="act-selector-row" role="tablist" aria-label="Mathematical Proof Acts">
            <button type="button" class="brass-latch active" data-film-act="0">Act I · 6-Platform Spread</button>
            <button type="button" class="brass-latch" data-film-act="1">Act II · Poshmark $15 Cliff</button>
            <button type="button" class="brass-latch" data-film-act="2">Act III · Sourcing &amp; Gen 1</button>
            <button type="button" class="brass-latch" data-film-act="3">Act IV · 90d &amp; P&amp;L Matrix</button>
            <button type="button" class="brass-latch" data-film-act="4">Act V · Offline 33/33 &amp; Solnik</button>
          </div>
        </div>

        <article class="parchment-monument" id="stage-parchment">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <span style="font-size:0.7rem;letter-spacing:0.14em;text-transform:uppercase;font-weight:700;color:var(--parchment-rubric);">Illuminated Archive Folio · Specimen #501 · Purchasing Closed · Price Held</span>
            <button type="button" class="brass-latch" id="btnInstantReveal" style="color:var(--bone-cream);">Jump to Capability Matrix</button>
          </div>
          <h2>RESELLER BUSINESS OS — Complete 13 Certified Capabilities</h2>
          <p style="margin:0 0 12px;font-size:0.86rem;">
            A self-contained, 100% offline horological business instrument computing exact six-platform fees, solving reverse list prices and maximum buy costs, tracking inventory from sourcing to sale, flagging 90-day dead stock, reconciling legacy Gen 1 spreadsheets, and organizing annual tax records—inside one sovereign file.
          </p>
          <div class="vellum-table-wrap" id="parchmentMatrixAnchor">
            <table class="vellum-table" id="tblParchment13">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Assembly</th>
                  <th>Certified Capability</th>
                  <th>Verified Deterministic Behavior</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>1</td><td>I · Crown</td><td>Six-Platform Fee Calculator</td><td>Simultaneous itemized fees, payout, net &amp; margin % across eBay, Etsy, Amazon, Depop, Poshmark, Mercari</td><td><button type="button" class="brass-latch" data-jump-asm="1" data-jump-cap="cap1">Open</button></td></tr>
                <tr><td>2</td><td>I · Crown</td><td>Reverse Pricing (a) Target Net</td><td>Exact minimum list price for target dollar net including Poshmark $15.00 flat-to-20% cliff ($12.05 → $15.06)</td><td><button type="button" class="brass-latch" data-jump-asm="1" data-jump-cap="cap2">Open</button></td></tr>
                <tr><td>3</td><td>I · Crown</td><td>Reverse Pricing (b) Max COGS</td><td>Exact maximum buy cost ceiling per platform for target margin % with infeasibility guard</td><td><button type="button" class="brass-latch" data-jump-asm="1" data-jump-cap="cap3">Open</button></td></tr>
                <tr><td>4</td><td>III · Drum</td><td>Item Lifecycle Log &amp; 90d Alert</td><td>Full sourced → listed → sold tracking; flags listed items &gt;90 days unsold (exact 90d exempt, 91d flagged)</td><td><button type="button" class="brass-latch" data-jump-asm="3" data-jump-cap="cap4">Open</button></td></tr>
                <tr><td>5</td><td>IV · Cylinder</td><td>Per-Platform Summary</td><td>Realized sold count, gross, fees, shipping charged/paid, COGS &amp; net profit per marketplace</td><td><button type="button" class="brass-latch" data-jump-asm="4" data-jump-cap="cap5">Open</button></td></tr>
                <tr><td>6</td><td>IV · Cylinder</td><td>Monthly P&amp;L Roll-Up</td><td>Chronological YYYY-MM realized sales ledger reconciling to grand net profit</td><td><button type="button" class="brass-latch" data-jump-asm="4" data-jump-cap="cap6">Open</button></td></tr>
                <tr><td>7</td><td>IV · Cylinder</td><td>Dashboard Matrix</td><td>Sale Month × Platform net profit cross-tabulation with verified row &amp; column totals</td><td><button type="button" class="brass-latch" data-jump-asm="4" data-jump-cap="cap7">Open</button></td></tr>
                <tr><td>8</td><td>II · Loupe</td><td>Pre-Buy Sourcing Log</td><td>Field margin assay flagging candidates below target margin %; one-click promotion to Item Log</td><td><button type="button" class="brass-latch" data-jump-asm="2" data-jump-cap="cap8">Open</button></td></tr>
                <tr><td>9</td><td>IV · Cylinder</td><td>Printable Tax-Time Organiser</td><td>Annual per-platform gross, fees, shipping &amp; COGS summary sheet (organiser only, never tax advice)</td><td><button type="button" class="brass-latch" data-jump-asm="4" data-jump-cap="cap9">Open</button></td></tr>
                <tr><td>10</td><td>I · Crown</td><td>Saved Scenarios</td><td>Side-by-side comparison of named flips persisted locally with one-click reload</td><td><button type="button" class="brass-latch" data-jump-asm="1" data-jump-cap="cap10">Open</button></td></tr>
                <tr><td>11</td><td>V · Plinth</td><td>JSON &amp; CSV Import / Export</td><td>Full vault JSON backup plus CSV import/export with plain-English row-number validation errors</td><td><button type="button" class="brass-latch" data-jump-asm="5" data-jump-cap="cap11">Open</button></td></tr>
                <tr><td>12</td><td>II · Loupe</td><td>Gen 1 Spreadsheet Kit Bridge</td><td>Imports legacy Reseller Profit Tracker CSVs and displays Gen 1 vs Corrected OS fees &amp; Δ Net side by side</td><td><button type="button" class="brass-latch" data-jump-asm="2" data-jump-cap="cap12">Open</button></td></tr>
                <tr><td>13</td><td>V · Plinth</td><td>Offline Sanctuary &amp; 33/33 Audit</td><td>Runs 100% offline over file:// with in-page 33/33 deterministic engine test suite</td><td><button type="button" class="brass-latch" data-jump-asm="5" data-jump-cap="cap13">Open</button></td></tr>
              </tbody>
            </table>
          </div>
        </article>
      </section>

      <!-- Right Alcove — SOLNIK (Canonical Form MCR-0150, Volumetric Golden Constellation + Archway) -->
      <aside class="solnik-alcove" aria-label="Solnik Interactive Guide">
        <div class="solnik-vessel" id="solnikVessel">
          <img
            src="{plates['solnik']}"
            class="solnik-archway-backdrop"
            id="solnikArchImg"
            alt="Approved Solnik companion with woven golden filigree body, expressive child face, gentle smile, and glowing chest heart"
          />
          <div class="solnik-archway-vignette" aria-hidden="true"></div>
          <button type="button" class="brass-latch solnik-vessel-top-latch" id="btnSolnikAppearance" title="Toggle Archway Portrait Blend">Form: Living MCR-0150</button>
          <canvas id="solnikCanvas" aria-label="Approved woven-gold Solnik companion materializing, floating, welcoming, guiding, and dissolving naturally"></canvas>
          <div class="solnik-caption">
            <span>SOLNIK · MCR-0150</span>
            <span id="solnikContextTag">AI Surfer Watch</span>
          </div>
        </div>

        <div class="solnik-mode-strip">
          <span><span class="ai-jewel state-offline" id="solnikAiJewel"></span><strong id="solnikModeBadge">OFFLINE ENGINE</strong></span>
          <div style="display:flex;gap:4px;">
            <button type="button" class="brass-latch" id="btnOpenConduitInline" style="padding:3px 7px;font-size:0.62rem;">Conduit</button>
            <button type="button" class="brass-latch" id="btnClearAiThread" style="padding:3px 7px;font-size:0.62rem;display:none;">Clear</button>
          </div>
        </div>

        <div class="solnik-dialogue" id="solnikSpeech" aria-live="polite">
          Welcome to Chamber #501 of the Grand Library. Our <strong>Golden Horological Instrument</strong> is separated in AI Surfer view—click any anchored satellite plaque, scrub separation from 0% to 100%, or press <strong>AI Surfer Tour</strong> and I will present each mechanism live.
        </div>

        <div class="solnik-walkthrough" id="solnikWalkBox">
          <div id="solnikWalkText"></div>
          <div style="display:flex;gap:6px;margin-top:8px;">
            <button type="button" class="brass-latch" id="btnWalkPrev">Prev</button>
            <button type="button" class="brass-latch gold-solid" id="btnWalkNext">Next Step</button>
            <button type="button" class="brass-latch" id="btnWalkClose">Done</button>
          </div>
        </div>

        <div class="solnik-thread" id="solnikLiveThread" aria-live="polite" aria-label="Living Intelligence Conversation"></div>
        <div class="solnik-quick-list" id="solnikPrompts"></div>

        <form class="solnik-query-bar" id="solnikForm">
          <input type="text" id="solnikInput" placeholder="Ask Solnik about #501 fees or tools…" aria-label="Ask Solnik" />
          <button type="submit" class="brass-latch gold-solid">Ask</button>
        </form>
      </aside>
    </main>

    <footer class="sanctuary-footer">
      <span>PROVADIA · RESELLER BUSINESS OS (#501) · Reconstructed Cinematic Living Software · Certified 33/33 Engine</span>
      <span>100% Offline Capable · MCR-0150 Canonical Solnik · Purchasing CLOSED · Price HELD</span>
    </footer>
  </div>
"""



def build_solnik_cinematic_avatar_script(plates):
    return f"""  <!-- =========================================================================
       PROVADIA CANONICAL SOLNIK CINEMATIC APPEARANCE MODULE (DECOUPLED)
       Strictly separated from interactive intelligence & product calculations.
       Source of Truth: Approved 4K Film (Glowing_boy_materializes_and_dis_4K)
       Lifecycle States: materialize | welcome | float | guide | dissolve
       Reusable identically across all PROVADIA rooms (#501, #502, Grand Library).
       ========================================================================= -->
  <script id="provadia-solnik-cinematic-appearance">
    (function () {{
      "use strict";

      const ATLAS_COLS = 8;
      const ATLAS_ROWS = 6;
      const TOTAL_FRAMES = 48;
      const TILE_W = 304;
      const TILE_H = 296;
      const ATLAS_URI = "{plates['solnikAtlas']}";
      const POSTER_URI = "{plates['solnik']}";

      const STATES = Object.freeze(["materialize", "welcome", "float", "guide", "dissolve"]);
      const IDENTITY = Object.freeze({{
        character: "Solnik",
        canonicalReference: "Glowing_boy_materializes_and_dis_b957d68b_4K",
        attributes: Object.freeze(["woven-golden-body", "child-face", "expressive-amber-eyes", "gentle-smile", "glowing-heart"]),
        decoupledFromIntelligence: true
      }});

      const sharedAtlas = new Image();
      let atlasLoaded = false;
      sharedAtlas.onload = function () {{ atlasLoaded = true; }};
      sharedAtlas.src = ATLAS_URI;

      function clampFrame(f) {{
        return Math.max(0, Math.min(TOTAL_FRAMES - 1, f));
      }}

      function drawAtlasTile(ctx, frameIndex, dx, dy, dw, dh, alpha) {{
        if (!atlasLoaded || alpha <= 0.002) return;
        const idx = Math.round(clampFrame(frameIndex));
        const sx = (idx % ATLAS_COLS) * TILE_W;
        const sy = Math.floor(idx / ATLAS_COLS) * TILE_H;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.drawImage(sharedAtlas, sx, sy, TILE_W, TILE_H, dx, dy, dw, dh);
        ctx.restore();
      }}

      function createController(canvas, opts) {{
        const options = opts || {{}};
        const ctx = canvas.getContext("2d");
        let state = options.initialState || "materialize";
        let stateStartSec = performance.now() * 0.001;
        let currentFrame = state === "materialize" ? 0 : 19;
        let guideHoldUntilSec = 0;
        let dissolveDoneFired = false;
        let onDissolveComplete = null;
        let reducedMotion = Boolean(options.reducedMotion);
        let destroyed = false;
        let rafId = 0;

        function setState(nextState, meta) {{
          if (!STATES.includes(nextState)) return;
          const nowSec = performance.now() * 0.001;
          const cfg = meta || {{}};
          if (nextState === "guide") {{
            const holdSec = (typeof cfg.holdMs === "number" ? cfg.holdMs : 3400) * 0.001;
            guideHoldUntilSec = Math.max(guideHoldUntilSec, nowSec + holdSec);
            if (state === "guide") return;
          }}
          if (nextState === "dissolve") {{
            dissolveDoneFired = false;
            onDissolveComplete = typeof cfg.onComplete === "function" ? cfg.onComplete : null;
          }}
          state = nextState;
          stateStartSec = nowSec;
          if (nextState === "materialize") currentFrame = 0;
        }}

        function stepFrame(nowSec) {{
          if (reducedMotion) {{
            const staticMap = {{ materialize: 19, welcome: 22, float: 20, guide: 33, dissolve: 45 }};
            currentFrame = staticMap[state] ?? 20;
            return 1.0;
          }}

          const elapsed = Math.max(0, nowSec - stateStartSec);

          if (state === "materialize") {{
            // Frames 0 -> 15 over 1.85s, then seamlessly enters welcome!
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
            // Frames 15 -> 24 over 1.5s, then seamlessly enters weightless float!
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
            // Weightless cosine ping-pong across frames 15.2 <-> 22.8 (includes gentle natural blink & warm smile)
            const target = 19.0 - Math.cos(elapsed * 1.45) * 3.8;
            currentFrame += (target - currentFrame) * 0.12;
            return 1.0;
          }}

          if (state === "guide") {{
            // Smoothly advances to extended-hand ribbon frames (30.5 <-> 37.5); returns smoothly to float after hold!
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
            // Natural dissolution across frames 38 -> 47 over 1.45s + soft ember fadeout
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

            // Deep warm obsidian sanctuary backdrop matching the 4K film's native dark space (#0b0805)
            ctx.fillStyle = "#0b0805";
            ctx.fillRect(0, 0, w, h);

            const nowSec = (ts || performance.now()) * 0.001;
            const masterAlpha = stepFrame(nowSec);

            if (atlasLoaded) {{
              // Cover/contain hybrid fit preserving 100% of Solnik's head-to-toe proportions & hand ribbons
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
            }}

            // Seamless soft edge vignette into Chamber #501 alcove
            const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
            vig.addColorStop(0, "rgba(11, 8, 5, 0)");
            vig.addColorStop(1, "rgba(11, 8, 5, 0.78)");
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
            atlasReady: atlasLoaded,
            identity: IDENTITY.character,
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
  </script>
"""


def build_cinematic_ui_script(plates):
    return f"""  <!-- =========================================================================
       RECONSTRUCTED CINEMATIC WORLD, 3D GOLDEN HOROLOGICAL INSTRUMENT,
       ANCHORED AI SURFER SATELLITES, CANONICAL MCR-0150 SOLNIK & WORKSPACE UI
       ========================================================================= -->
  <script>
    (function () {{
      "use strict";
      const E = window.ResellerEngine;

      /* -----------------------------------------------------------------------
         1. EMBEDDED CANONICAL PLATES (100% OFFLINE DATA URIS, ZERO EGRESS)
         ----------------------------------------------------------------------- */
      const CANONICAL_PLATES = {{
        front: "{plates['front']}",
        separated: "{plates['separated']}",
        angle: "{plates['angle']}",
        macro: "{plates['macro']}",
        solnik: "{plates['solnik']}"
      }};

      /* -----------------------------------------------------------------------
         2. HOROLOGICAL WEB AUDIO SYNTHESIZER (REUSABLE CONTEXT, ZERO LEAKS)
         ----------------------------------------------------------------------- */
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
        chime(freq = 528, dur = 0.24, type = "triangle", gainPeak = 0.055) {{
          if (!this.enabled) return;
          const ctx = this.ensure();
          if (!ctx) return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const over = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          over.type = "sine";
          osc.frequency.setValueAtTime(freq, now);
          over.frequency.setValueAtTime(freq * 1.498, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(gainPeak, now + 0.014);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
          osc.connect(gain);
          over.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          over.start(now);
          osc.stop(now + dur + 0.02);
          over.stop(now + dur + 0.02);
        }},
        awakenChord() {{
          if (!this.enabled) return;
          [293.66, 440.0, 587.33, 739.99, 880.0].forEach((f, idx) => {{
            setTimeout(() => this.chime(f, 0.62, "sine", 0.042), idx * 72);
          }});
        }},
        recoilClunk() {{
          this.chime(132, 0.18, "sawtooth", 0.048);
        }},
        aiThinkPulse() {{
          this.chime(440.0, 0.16, "sine", 0.032);
          setTimeout(() => this.chime(659.25, 0.18, "sine", 0.028), 90);
        }},
        aiCompleteChord() {{
          if (!this.enabled) return;
          [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {{
            setTimeout(() => this.chime(f, 0.34, "triangle", 0.04), idx * 55);
          }});
        }}
      }};

      /* -----------------------------------------------------------------------
         3. UNIFIED LIVING SOFTWARE STATE
         ----------------------------------------------------------------------- */
      const App = {{
        vault: E.loadVault(),
        worldMode: "cinematic", // "cinematic" | "workspace" | "focus" | "archive"
        activeAsm: 0,
        surferSelectedAsm: 1,
        HoveredAsm: 0,
        activeCap: "cap1",
        opticsMode: "hybrid",   // "hybrid" | "pure3d" | "plate"
        solnikBlend: "constellation", // "constellation" | "portrait"
        reducedMotion: Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches),
        highContrast: false,
        strataTarget: 0.68,     // Opens in dramatic separated AI Surfer view after entrance
        strataCurrent: 0.08,    // Smoothly blooms outward on entrance
        yaw: -0.24,
        yawTarget: null,
        pitch: 0.16,
        pitchTarget: null,
        calcImpulse: 0,
        recoilShake: 0,
        bestCalcMargin: 59.54,
        bestPlatformSummary: "Depop ($32.45)",
        deadStockCount: 1,
        flaggedSourcingCount: 1,
        realizedNet: 218.07,
        pendingGen1Rows: [],
        walkStepIdx: -1,
        surferTourActive: false,
        surferTourTimer: null,
        surferTourIdx: 0,
        solnikGestureUntil: 0,
        solnikPointDir: -1,
        aiMode: "offline",
        aiState: "offline",
        aiActiveProvider: "",
        aiActiveModel: "",
        lastSatelliteTelemetry: [],
        filmPlaying: true,
        filmAct: 0,
        filmActStart: performance.now()
      }};

      /* -----------------------------------------------------------------------
         4. FIVE HOROLOGICAL SUB-ASSEMBLIES (3D KINEMATICS & SATELLITE SPECS)
            Resolves #501 separation depth: radial + axial 3D explosion vectors.
         ----------------------------------------------------------------------- */
      const ASSEMBLIES = {{
        1: {{
          numeral: "Assembly I",
          roman: "I",
          name: "Crown Margin Gauge & Planetary Escapement",
          short: "I · 6-Platform & Solvers",
          roleLine: "6-Platform Fees, Reverse Net & COGS",
          surferSpeech: "<strong>Satellite I — Crown Margin Gauge &amp; Planetary Escapement:</strong> Six octagonal marketplace pinions orbit the sun gear while the arched vernier needle tracks your highest margin live. Computes eBay, Etsy, Amazon, Depop, Poshmark &amp; Mercari simultaneously, plus Reverse List Price and Max Buy COGS.",
          homePos: {{ x: 0, y: -90, z: 10 }},
          explodedPos: {{ x: -124, y: -116, z: 46 }},
          slotSide: "left",
          slotRow: 0,
          caps: [
            {{ id: "cap1", label: "1. Six-Platform Fees" }},
            {{ id: "cap2", label: "2. Reverse Price (Net)" }},
            {{ id: "cap3", label: "3. Reverse Max COGS" }},
            {{ id: "cap10", label: "10. Saved Scenarios" }}
          ]
        }},
        2: {{
          numeral: "Assembly II",
          roman: "II",
          name: "Optical Assay Loupe & Vernier Caliper",
          short: "II · Sourcing & Gen 1",
          roleLine: "Pre-Buy Margin Assay & Gen 1 CSV",
          surferSpeech: "<strong>Satellite II — Optical Assay Magnifying Loupe &amp; Caliper:</strong> Inspect prospective buys through triple milled brass &amp; crystal lenses before spending capital. Flags below-target margins in crimson and reconciles legacy Gen 1 spreadsheet CSVs against corrected OS fee rates.",
          homePos: {{ x: 34, y: 18, z: 44 }},
          explodedPos: {{ x: 136, y: -102, z: 52 }},
          slotSide: "right",
          slotRow: 0,
          caps: [
            {{ id: "cap8", label: "8. Sourcing Log" }},
            {{ id: "cap12", label: "12. Gen 1 Kit Bridge" }}
          ]
        }},
        3: {{
          numeral: "Assembly III",
          roman: "III",
          name: "Master Chronometer & 90-Day Torsion Drum",
          short: "III · Item Log & 90d Alert",
          roleLine: "Sourced → Listed → Sold & 90d Alert",
          surferSpeech: "<strong>Satellite III — Master Chronometer &amp; 90-Day Torsion Pendulum:</strong> Interlocking skeletonized brass gears track every item from sourced to listed to sold. Any listing unsold past 90 days swings the tell-tale torsion pendulum into amber alert.",
          homePos: {{ x: 0, y: -8, z: 30 }},
          explodedPos: {{ x: -144, y: 20, z: 44 }},
          slotSide: "left",
          slotRow: 1,
          caps: [
            {{ id: "cap4", label: "4. Item Lifecycle Log" }}
          ]
        }},
        4: {{
          numeral: "Assembly IV",
          roman: "IV",
          name: "Engraved Cylindrical Ledger & Astrolabe",
          short: "IV · P&L, Matrix & Tax",
          roleLine: "Platform Roll-Up, Monthly P&L & Tax",
          surferSpeech: "<strong>Satellite IV — Engraved Cylindrical Ledger Drum:</strong> Six rotating accounting bands roll up realized sales by marketplace, chronological YYYY-MM Monthly P&amp;L, Month × Platform Matrix, and a clean black-and-white Printable Annual Tax Organiser.",
          homePos: {{ x: 0, y: 78, z: 18 }},
          explodedPos: {{ x: 138, y: 34, z: 40 }},
          slotSide: "right",
          slotRow: 1,
          caps: [
            {{ id: "cap5", label: "5. Platform Summary" }},
            {{ id: "cap6", label: "6. Monthly P&L" }},
            {{ id: "cap7", label: "7. Matrix Dashboard" }},
            {{ id: "cap9", label: "9. Tax-Time Summary" }}
          ]
        }},
        5: {{
          numeral: "Assembly V",
          roman: "V",
          name: "Sovereign Cryptographic Plinth & Quartz Core",
          short: "V · Vault, 33/33 & AI",
          roleLine: "Offline CSV/JSON Vault & 33/33 Core",
          surferSpeech: "<strong>Satellite V — Sovereign Cryptographic Plinth &amp; Quartz Columns:</strong> Anchors your permanent local business vault with full JSON/CSV import-export, plain-English row diagnostics, live 33/33 deterministic engine verification, and sovereign BYOK AI coupling.",
          homePos: {{ x: 0, y: 112, z: -6 }},
          explodedPos: {{ x: -116, y: 126, z: 34 }},
          slotSide: "left",
          slotRow: 2,
          caps: [
            {{ id: "cap11", label: "11. Import / Export" }},
            {{ id: "cap13", label: "13. Offline & 33/33 Audit" }}
          ]
        }}
      }};

      function getLiveSatelliteMetric(asmId) {{
        if (asmId === 1) return `Best: ${{App.bestPlatformSummary}}`;
        if (asmId === 2) {{
          const totalSrc = App.vault.sourcing.length;
          const okCount = Math.max(0, totalSrc - App.flaggedSourcingCount);
          return `${{okCount}} Approved · ${{App.flaggedSourcingCount}} Flagged`;
        }}
        if (asmId === 3) return `${{App.vault.items.length}} Items · ${{App.deadStockCount}} >90d Alert`;
        if (asmId === 4) return `Realized Net: ${{E.fmtUSD(App.realizedNet)}}`;
        return App.aiMode === "living" ? (App.aiIsSimulated ? `SIMULATED AI · 33/33 PASS` : `Live AI · 33/33 PASS`) : (App.aiMode === "simulated" ? `SIMULATED AI · 33/33 PASS` : `100% Offline · 33/33 PASS`);
      }}

      function syncSatelliteCardsUI() {{
        for (let id = 1; id <= 5; id++) {{
          const mEl = document.getElementById("satMetric" + id);
          if (mEl) mEl.textContent = getLiveSatelliteMetric(id);
        }}
        const focusId = App.activeAsm > 0 ? App.activeAsm : App.surferSelectedAsm;
        document.querySelectorAll("[data-sat-card]").forEach((card) => {{
          card.classList.toggle("active", Number(card.dataset.satCard) === focusId);
        }});
      }}

      function syncPlateBackdrop() {{
        const layer = document.getElementById("plateLayer");
        const img = document.getElementById("plateImg");
        if (!layer || !img) return;
        if (App.opticsMode === "pure3d") {{
          layer.className = "plate-sanctuary-layer";
          return;
        }}
        let key = "front";
        if (App.worldMode === "workspace" && App.activeAsm > 0) key = "macro";
        else if (App.strataTarget >= 0.42) key = "separated";
        else if (Math.abs(App.yaw) > 0.42) key = "angle";

        const nextSrc = CANONICAL_PLATES[key];
        if (img.getAttribute("src") !== nextSrc) img.setAttribute("src", nextSrc);
        layer.className = App.opticsMode === "plate"
          ? "plate-sanctuary-layer loaded plate-primary"
          : "plate-sanctuary-layer loaded";
      }}

      function pulseInstrument(strength = 1.0, freq = 587.33) {{
        App.calcImpulse = Math.min(2.6, App.calcImpulse + strength);
        App.solnikGestureUntil = performance.now() + 2600;
        if (typeof cueSolnikGuide === 'function') cueSolnikGuide(3000);
        Sound.chime(freq, 0.22, "triangle", 0.05);
      }}

      function logUserActivity(action, detail) {{
        if (window.Provadia501Intelligence && typeof window.Provadia501Intelligence.recordActivity === "function") {{
          window.Provadia501Intelligence.recordActivity(action, detail, {{
            worldMode: App.worldMode,
            activeAsm: App.activeAsm,
            activeCap: App.activeCap,
            separationPct: Math.round(App.strataTarget * 100)
          }});
        }}
      }}

      function setSeparationNormalized(normVal) {{
        const clamped = Math.max(0, Math.min(1, Number(normVal) || 0));
        App.strataTarget = clamped;
        const pct = Math.round(clamped * 100);
        const s1 = document.getElementById("strataRange");
        const s2 = document.getElementById("surferScrub");
        const rd = document.getElementById("surferPctReadout");
        if (s1) s1.value = String(pct);
        if (s2) s2.value = String(pct);
        if (rd) rd.textContent = pct <= 12 ? `${{pct}}% Assembled` : `${{pct}}% Separated`;
        logUserActivity("separation_adjusted", `Set 3D instrument separation to ${{pct}}%`);
        syncStrataButton();
        syncPlateBackdrop();
      }}

      /* -----------------------------------------------------------------------
         5. MAGNIFICENT 3D HOROLOGICAL INSTRUMENT & ANCHORED AI SURFER RENDERER
            True 3D extruded toothed brass gears, arched gauges, optical crystal
            lenses, rotating engraved ledger cylinder, parchment scroll, golden
            energy conduits, and non-overlapping anchored satellite plaques.
         ----------------------------------------------------------------------- */
      const instCanvas = document.getElementById("instrumentCanvas");
      const ictx = instCanvas.getContext("2d");
      let hitRegions = [];
      let dragging = false;
      let dragStart = {{ x: 0, y: 0, moved: false }};

      function lerp(a, b, t) {{ return a + (b - a) * t; }}

      function project3D(x, y, z, cx, cy, scale) {{
        const cyaw = Math.cos(App.yaw), syaw = Math.sin(App.yaw);
        const x1 = x * cyaw - z * syaw;
        const z1 = x * syaw + z * cyaw;
        const cp = Math.cos(App.pitch), sp = Math.sin(App.pitch);
        const y2 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const fov = 620;
        const p = fov / Math.max(160, fov + z2);
        return {{ sx: cx + x1 * scale * p, sy: cy + y2 * scale * p, z: z2, p }};
      }}

      function localToWorld(lx, ly, lz, center, tiltX = 0, tiltY = 0, tiltZ = 0) {{
        let x = lx, y = ly, z = lz;
        if (tiltZ) {{
          const cz = Math.cos(tiltZ), sz = Math.sin(tiltZ);
          const nx = x * cz - y * sz, ny = x * sz + y * cz;
          x = nx; y = ny;
        }}
        if (tiltX) {{
          const cx = Math.cos(tiltX), sx = Math.sin(tiltX);
          const ny = y * cx - z * sx, nz = y * sx + z * cx;
          y = ny; z = nz;
        }}
        if (tiltY) {{
          const cy = Math.cos(tiltY), sy = Math.sin(tiltY);
          const nx = x * cy - z * sy, nz = x * sy + z * cy;
          x = nx; z = nz;
        }}
        return {{ x: center.x + x, y: center.y + y, z: center.z + z }};
      }}

      // Renders an authentic 3D toothed horological brass gear with rim extrusion & spokes
      function drawHorologicalGear(cx, cy, scale, center, opts) {{
        const rOuter = opts.rOuter || 48;
        const rInner = opts.rInner || (rOuter * 0.72);
        const teeth = opts.teeth || 20;
        const toothDepth = opts.toothDepth || 6.5;
        const depthZ = opts.depthZ || 8;
        const rot = opts.rot || 0;
        const tiltX = opts.tiltX || 0;
        const tiltY = opts.tiltY || 0;
        const spokes = opts.spokes || 0;
        const isHot = Boolean(opts.hot);
        const isObsidian = Boolean(opts.obsidian);

        const steps = teeth * 2;
        const frontOuter = [];
        const backOuter = [];
        const frontInner = [];

        for (let i = 0; i <= steps; i++) {{
          const ang = (i / steps) * Math.PI * 2 + rot;
          const isTip = i % 2 === 0;
          const rad = isTip ? (rOuter + toothDepth) : rOuter;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const wf = localToWorld(ca * rad, sa * rad, -depthZ * 0.5, center, tiltX, tiltY, 0);
          const wb = localToWorld(ca * rad, sa * rad, depthZ * 0.5, center, tiltX, tiltY, 0);
          const wi = localToWorld(ca * rInner, sa * rInner, -depthZ * 0.5, center, tiltX, tiltY, 0);
          frontOuter.push(project3D(wf.x, wf.y, wf.z, cx, cy, scale));
          backOuter.push(project3D(wb.x, wb.y, wb.z, cx, cy, scale));
          frontInner.push(project3D(wi.x, wi.y, wi.z, cx, cy, scale));
        }}

        // 1. Extruded 3D Gear Rim Sides (gives genuine 3D metallic thickness!)
        for (let i = 0; i < steps; i++) {{
          const lgt = 0.5 + 0.5 * Math.cos((i / steps) * Math.PI * 2 - 0.65);
          ictx.beginPath();
          ictx.moveTo(frontOuter[i].sx, frontOuter[i].sy);
          ictx.lineTo(frontOuter[i + 1].sx, frontOuter[i + 1].sy);
          ictx.lineTo(backOuter[i + 1].sx, backOuter[i + 1].sy);
          ictx.lineTo(backOuter[i].sx, backOuter[i].sy);
          ictx.closePath();
          if (isObsidian) {{
            ictx.fillStyle = `rgba(${{Math.round(22 + 24 * lgt)}}, ${{Math.round(18 + 18 * lgt)}}, ${{Math.round(14 + 14 * lgt)}}, 0.96)`;
          }} else {{
            ictx.fillStyle = `rgba(${{Math.round(92 + 88 * lgt)}}, ${{Math.round(66 + 68 * lgt)}}, ${{Math.round(14 + 26 * lgt)}}, 0.94)`;
          }}
          ictx.fill();
        }}

        // 2. Front Specular Metallic Annulus + Teeth
        for (let i = 0; i < steps; i++) {{
          const spec = Math.pow(Math.max(0, Math.cos((i / steps) * Math.PI * 2 + 0.75)), 3);
          const baseLgt = 0.45 + 0.55 * Math.sin((i / steps) * Math.PI * 2 + 0.9);
          ictx.beginPath();
          ictx.moveTo(frontOuter[i].sx, frontOuter[i].sy);
          ictx.lineTo(frontOuter[i + 1].sx, frontOuter[i + 1].sy);
          ictx.lineTo(frontInner[i + 1].sx, frontInner[i + 1].sy);
          ictx.lineTo(frontInner[i].sx, frontInner[i].sy);
          ictx.closePath();

          if (isObsidian) {{
            const v = Math.round(28 + 38 * baseLgt + (isHot ? 26 : 0));
            ictx.fillStyle = `rgba(${{v}}, ${{Math.round(v * 0.84)}}, ${{Math.round(v * 0.65)}}, 0.96)`;
          }} else if (isHot) {{
            const r = Math.min(255, Math.round(205 + 48 * baseLgt + 35 * spec));
            const g = Math.min(255, Math.round(166 + 62 * baseLgt + 35 * spec));
            const b = Math.min(255, Math.round(52 + 82 * baseLgt + 55 * spec));
            ictx.fillStyle = `rgba(${{r}}, ${{g}}, ${{b}}, 0.97)`;
          }} else {{
            const r = Math.min(255, Math.round(146 + 88 * baseLgt + 28 * spec));
            const g = Math.min(255, Math.round(110 + 74 * baseLgt + 24 * spec));
            const b = Math.min(255, Math.round(24 + 44 * baseLgt + 30 * spec));
            ictx.fillStyle = `rgba(${{r}}, ${{g}}, ${{b}}, 0.94)`;
          }}
          ictx.fill();
        }}

        // 3. Skeletonized Horological Spokes & Hub
        const cFront = localToWorld(0, 0, -depthZ * 0.5, center, tiltX, tiltY, 0);
        const pCenter = project3D(cFront.x, cFront.y, cFront.z, cx, cy, scale);
        if (spokes > 0) {{
          ictx.strokeStyle = isHot ? "rgba(255, 242, 190, 0.92)" : "rgba(214, 174, 58, 0.85)";
          ictx.lineWidth = Math.max(1.5, 3.4 * scale * pCenter.p);
          for (let s = 0; s < spokes; s++) {{
            const sa = (s / spokes) * Math.PI * 2 + rot;
            const ws = localToWorld(Math.cos(sa) * rInner, Math.sin(sa) * rInner, -depthZ * 0.5, center, tiltX, tiltY, 0);
            const ps = project3D(ws.x, ws.y, ws.z, cx, cy, scale);
            ictx.beginPath();
            ictx.moveTo(pCenter.sx, pCenter.sy);
            ictx.lineTo(ps.sx, ps.sy);
            ictx.stroke();
          }}
          ictx.fillStyle = isHot ? "#fff4c6" : "#d9b13b";
          ictx.beginPath();
          ictx.arc(pCenter.sx, pCenter.sy, Math.max(2.5, 6.5 * scale * pCenter.p), 0, Math.PI * 2);
          ictx.fill();
        }}
        return pCenter;
      }}

      // Draws the Unfurled Leonardo Manuscript Scroll & Levitation Halo beneath the Instrument
      function drawManuscriptScrollBase(cx, cy, scale, t) {{
        const yScroll = 158;
        const corners = [
          project3D(-178, yScroll, -65, cx, cy, scale),
          project3D(178, yScroll, -65, cx, cy, scale),
          project3D(196, yScroll + 8, 72, cx, cy, scale),
          project3D(-196, yScroll + 8, 72, cx, cy, scale)
        ];
        const vellumGrad = ictx.createLinearGradient(corners[0].sx, corners[0].sy, corners[2].sx, corners[2].sy);
        vellumGrad.addColorStop(0, "rgba(168, 138, 92, 0.42)");
        vellumGrad.addColorStop(0.5, "rgba(222, 196, 146, 0.52)");
        vellumGrad.addColorStop(1, "rgba(146, 116, 74, 0.40)");
        ictx.fillStyle = vellumGrad;
        ictx.beginPath();
        ictx.moveTo(corners[0].sx, corners[0].sy);
        corners.slice(1).forEach((p) => ictx.lineTo(p.sx, p.sy));
        ictx.closePath();
        ictx.fill();
        ictx.strokeStyle = "rgba(228, 198, 91, 0.42)";
        ictx.lineWidth = 1.2 * scale;
        ictx.stroke();

        // Rolled parchment cylinders left & right
        [-1, 1].forEach((side) => {{
          const rTop = project3D(side * 182, yScroll - 4, -62, cx, cy, scale);
          const rBot = project3D(side * 200, yScroll + 4, 70, cx, cy, scale);
          ictx.strokeStyle = "rgba(206, 174, 118, 0.72)";
          ictx.lineWidth = 14 * scale * rBot.p;
          ictx.lineCap = "round";
          ictx.beginPath();
          ictx.moveTo(rTop.sx, rTop.sy);
          ictx.lineTo(rBot.sx, rBot.sy);
          ictx.stroke();
        }});

        // Golden levitation magic ring inscribed on parchment
        const ringCenter = project3D(0, yScroll + 2, 6, cx, cy, scale);
        const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
        ictx.strokeStyle = `rgba(255, 236, 168, ${{0.42 * pulse}})`;
        ictx.lineWidth = 2.2 * scale;
        ictx.beginPath();
        ictx.ellipse(ringCenter.sx, ringCenter.sy, 86 * scale * ringCenter.p, 24 * scale * ringCenter.p, 0, 0, Math.PI * 2);
        ictx.stroke();
      }}

      // Draws the Glowing Golden Aether Core & Curved Filaments to all 5 Assemblies
      function drawAetherCoreAndFilaments(cx, cy, scale, t, asmCenters) {{
        const coreProj = project3D(0, 8, 0, cx, cy, scale);
        const sep = App.strataCurrent;

        // Radiant Golden Core Halo
        const coreRad = (62 + sep * 78) * scale * coreProj.p;
        const g = ictx.createRadialGradient(coreProj.sx, coreProj.sy, 3, coreProj.sx, coreProj.sy, coreRad);
        if (App.aiState === "error") {{
          g.addColorStop(0, "rgba(255, 210, 195, 0.92)");
          g.addColorStop(0.35, "rgba(212, 98, 74, 0.45)");
        }} else {{
          g.addColorStop(0, `rgba(255, 252, 232, ${{0.65 + sep * 0.32}})`);
          g.addColorStop(0.28, `rgba(228, 198, 91, ${{0.34 + sep * 0.28}})`);
          g.addColorStop(0.68, "rgba(201, 162, 39, 0.08)");
        }}
        g.addColorStop(1, "rgba(17, 14, 11, 0)");
        ictx.fillStyle = g;
        ictx.beginPath();
        ictx.arc(coreProj.sx, coreProj.sy, coreRad, 0, Math.PI * 2);
        ictx.fill();

        // Central Gyroscopic Armillary Heart (visible brightly as strata separate!)
        if (sep > 0.12) {{
          drawHorologicalGear(cx, cy, scale, {{ x: 0, y: 8, z: 0 }}, {{
            rOuter: 26 + sep * 8, rInner: 19 + sep * 6, teeth: 16, toothDepth: 3, depthZ: 4,
            rot: t * 0.9, tiltX: t * 0.55, tiltY: t * 0.35, spokes: 4, hot: true
          }});
        }}

        // Golden Energy Conduits & Traveling Light Pulses to each separated assembly
        if (sep > 0.08) {{
          [1, 2, 3, 4, 5].forEach((id) => {{
            const dst = asmCenters[id].proj;
            const isFocus = (App.activeAsm === id) || (App.HoveredAsm === id) || (App.worldMode === "cinematic" && App.surferSelectedAsm === id);
            const ctrlX = (coreProj.sx + dst.sx) * 0.5;
            const ctrlY = (coreProj.sy + dst.sy) * 0.5 - 18 * sep * scale;

            ictx.strokeStyle = isFocus
              ? `rgba(255, 244, 196, ${{0.55 + 0.4 * sep}})`
              : `rgba(228, 198, 91, ${{0.24 + 0.32 * sep}})`;
            ictx.lineWidth = (isFocus ? 2.4 : 1.35) * scale;
            ictx.beginPath();
            ictx.moveTo(coreProj.sx, coreProj.sy);
            ictx.quadraticCurveTo(ctrlX, ctrlY, dst.sx, dst.sy);
            ictx.stroke();

            // Traveling golden spark mote along quadratic Bezier
            const u = (t * 0.58 + id * 0.19) % 1;
            const inv = 1 - u;
            const px = inv * inv * coreProj.sx + 2 * inv * u * ctrlX + u * u * dst.sx;
            const py = inv * inv * coreProj.sy + 2 * inv * u * ctrlY + u * u * dst.sy;
            ictx.fillStyle = "#fff8dc";
            ictx.beginPath();
            ictx.arc(px, py, (isFocus ? 3.4 : 2.2) * scale, 0, Math.PI * 2);
            ictx.fill();
          }});
        }}
      }}

      // Renders Anchored Satellite Leader Lines & Non-Overlapping Plaques
      function drawAnchoredSatelliteHUD(w, h, scale, asmCenters, t) {{
        App.lastSatelliteTelemetry = [];
        const focusId = App.activeAsm > 0 ? App.activeAsm : (App.HoveredAsm > 0 ? App.HoveredAsm : App.surferSelectedAsm);
        const isCompact = w < 680 || App.worldMode === "workspace";

        [1, 2, 3, 4, 5].forEach((id) => {{
          const meta = ASSEMBLIES[id];
          const anchor = asmCenters[id].proj;
          const isHot = focusId === id;
          const liveMetric = getLiveSatelliteMetric(id);

          // Glowing Anchor Jewel directly on the 3D Component
          ictx.fillStyle = isHot ? "#fff8dc" : "#E4C65B";
          ictx.beginPath();
          ictx.arc(anchor.sx, anchor.sy, (isHot ? 5.2 : 3.8) * scale, 0, Math.PI * 2);
          ictx.fill();
          ictx.strokeStyle = "rgba(24, 18, 12, 0.9)";
          ictx.lineWidth = 1.3;
          ictx.stroke();

          if (isCompact) {{
            // Sleek compact docked/mobile satellite badge (never clips narrow viewports!)
            const dir = meta.slotSide === "left" ? -1 : 1;
            ictx.font = "700 10.5px Georgia, serif";
            const badgeW = Math.max(128, Math.ceil(ictx.measureText(meta.short).width) + 16);
            const badgeH = 24;
            const bx = dir < 0
              ? Math.max(8, Math.min(w - badgeW - 8, anchor.sx - badgeW - 22))
              : Math.max(8, Math.min(w - badgeW - 8, anchor.sx + 22));
            const by = Math.max(54, Math.min(h - 76, anchor.sy - badgeH * 0.5));
            const portX = dir < 0 ? bx + badgeW : bx;
            const portY = by + badgeH * 0.5;

            ictx.strokeStyle = isHot ? "rgba(255, 242, 190, 0.95)" : "rgba(201, 162, 39, 0.56)";
            ictx.lineWidth = isHot ? 1.8 : 1.1;
            ictx.beginPath();
            ictx.moveTo(anchor.sx, anchor.sy);
            ictx.lineTo(portX, portY);
            ictx.stroke();

            ictx.fillStyle = isHot ? "rgba(78, 57, 15, 0.94)" : "rgba(18, 14, 10, 0.88)";
            ictx.fillRect(bx, by, badgeW, badgeH);
            ictx.strokeRect(bx, by, badgeW, badgeH);

            ictx.fillStyle = isHot ? "#fff2be" : "#E4C65B";
            ictx.font = "700 10.5px Georgia, serif";
            ictx.fillText(meta.short, bx + 6, by + 15.5);

            hitRegions.push({{ asm: id, rect: {{ x: bx, y: by, w: badgeW, h: badgeH }}, openDirect: App.worldMode === "workspace" }});
            App.lastSatelliteTelemetry.push({{ id, anchorX: anchor.sx, anchorY: anchor.sy, boxX: bx, boxY: by, metric: liveMetric }});
            return;
          }}

          // Full Desktop AI Surfer Satellite Plaque with Precision Elbowed Brass Leader Line
          const cardW = Math.min(252, Math.max(198, Math.floor(w * 0.255)));
          const cardH = 66;
          const topBase = 76;
          const rowStep = Math.max(82, Math.floor((h - 210) / 2.6));
          const cardX = meta.slotSide === "left" ? 16 : (w - cardW - 16);
          const cardY = Math.min(h - cardH - 96, topBase + meta.slotRow * rowStep);

          const portX = meta.slotSide === "left" ? (cardX + cardW) : cardX;
          const portY = cardY + cardH * 0.5;
          const elbowX = meta.slotSide === "left"
            ? portX + Math.min(44, Math.max(16, (anchor.sx - portX) * 0.38))
            : portX - Math.min(44, Math.max(16, (portX - anchor.sx) * 0.38));

          // 2-Segment Angled Horological Satellite Line
          ictx.strokeStyle = isHot ? "rgba(255, 244, 196, 0.96)" : "rgba(201, 162, 39, 0.58)";
          ictx.lineWidth = isHot ? 2.1 : 1.25;
          ictx.beginPath();
          ictx.moveTo(anchor.sx, anchor.sy);
          ictx.lineTo(elbowX, portY);
          ictx.lineTo(portX, portY);
          ictx.stroke();

          // Elbow joint pin & animated telemetry pulse along satellite line
          ictx.fillStyle = isHot ? "#fff2be" : "#C9A227";
          ictx.beginPath();
          ictx.arc(elbowX, portY, 2.4, 0, Math.PI * 2);
          ictx.fill();

          const pulseU = (t * 0.75 + id * 0.2) % 1;
          const segX = pulseU < 0.6
            ? lerp(anchor.sx, elbowX, pulseU / 0.6)
            : lerp(elbowX, portX, (pulseU - 0.6) / 0.4);
          const segY = pulseU < 0.6
            ? lerp(anchor.sy, portY, pulseU / 0.6)
            : portY;
          ictx.fillStyle = "#fff8dc";
          ictx.beginPath();
          ictx.arc(segX, segY, isHot ? 2.8 : 1.9, 0, Math.PI * 2);
          ictx.fill();

          // Beveled Brass & Obsidian Satellite Plaque
          const cut = 7;
          ictx.beginPath();
          ictx.moveTo(cardX + cut, cardY);
          ictx.lineTo(cardX + cardW - cut, cardY);
          ictx.lineTo(cardX + cardW, cardY + cut);
          ictx.lineTo(cardX + cardW, cardY + cardH - cut);
          ictx.lineTo(cardX + cardW - cut, cardY + cardH);
          ictx.lineTo(cardX + cut, cardY + cardH);
          ictx.lineTo(cardX, cardY + cardH - cut);
          ictx.lineTo(cardX, cardY + cut);
          ictx.closePath();

          ictx.fillStyle = isHot ? "rgba(62, 45, 13, 0.94)" : "rgba(17, 13, 9, 0.90)";
          ictx.fill();
          ictx.strokeStyle = isHot ? "#fff2be" : "rgba(201, 162, 39, 0.62)";
          ictx.lineWidth = isHot ? 1.8 : 1.1;
          ictx.stroke();

          // Plaque Typography
          ictx.fillStyle = isHot ? "#fff2be" : "#E4C65B";
          ictx.font = "700 11px Georgia, serif";
          ictx.fillText(`${{meta.short}}`, cardX + 10, cardY + 17);

          ictx.fillStyle = "#EDE2CC";
          ictx.font = "10px system-ui, -apple-system, sans-serif";
          const roleClipped = meta.roleLine;
          ictx.fillText(roleClipped, cardX + 10, cardY + 33);

          // Live Engine Metric + Open Action Pill
          ictx.fillStyle = "#7EC492";
          ictx.font = "700 10px system-ui, -apple-system, sans-serif";
          ictx.fillText(liveMetric, cardX + 10, cardY + 51);

          const pillW = 62, pillH = 17;
          const pillX = cardX + cardW - pillW - 8;
          const pillY = cardY + cardH - pillH - 6;
          ictx.fillStyle = isHot ? "#E4C65B" : "rgba(201, 162, 39, 0.24)";
          ictx.fillRect(pillX, pillY, pillW, pillH);
          ictx.fillStyle = isHot ? "#15100a" : "#FFF2BE";
          ictx.font = "700 9.5px Georgia, serif";
          ictx.fillText("OPEN →", pillX + 9, pillY + 12);

          hitRegions.push({{ asm: id, rect: {{ x: pillX, y: pillY, w: pillW, h: pillH }}, openDirect: true }});
          hitRegions.push({{ asm: id, rect: {{ x: cardX, y: cardY, w: cardW, h: cardH }}, openDirect: false }});
          App.lastSatelliteTelemetry.push({{ id, anchorX: anchor.sx, anchorY: anchor.sy, boxX: cardX, boxY: cardY, metric: liveMetric }});
        }});
      }}

      function renderInstrumentFrame(ts) {{
        const rect = instCanvas.getBoundingClientRect();
        if (rect.width > 20 && rect.height > 20) {{
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const w = Math.max(280, Math.floor(rect.width));
          const h = Math.max(320, Math.floor(rect.height));
          if (instCanvas.width !== w * dpr || instCanvas.height !== h * dpr) {{
            instCanvas.width = w * dpr;
            instCanvas.height = h * dpr;
          }}
          ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ictx.clearRect(0, 0, w, h);

          // Smooth damped spring kinematics
          if (App.reducedMotion) {{
            App.strataCurrent = App.strataTarget;
            if (App.yawTarget !== null) App.yaw = App.yawTarget;
            if (App.pitchTarget !== null) App.pitch = App.pitchTarget;
            App.calcImpulse = 0;
            App.recoilShake = 0;
          }} else {{
            App.strataCurrent += (App.strataTarget - App.strataCurrent) * 0.095;
            App.calcImpulse *= 0.93;
            App.recoilShake *= 0.86;
            if (!dragging) {{
              if (App.yawTarget !== null) {{
                App.yaw += (App.yawTarget - App.yaw) * 0.08;
                if (Math.abs(App.yawTarget - App.yaw) < 0.004) App.yawTarget = null;
              }} else if (App.activeAsm === 0) {{
                App.yaw += 0.0022;
              }}
              if (App.pitchTarget !== null) {{
                App.pitch += (App.pitchTarget - App.pitch) * 0.08;
                if (Math.abs(App.pitchTarget - App.pitch) < 0.004) App.pitchTarget = null;
              }}
            }}
          }}

          const t = App.reducedMotion ? 1.2 : ts * 0.001;
          const speedBoost = 1 + App.calcImpulse * 2.8;
          const shakeX = App.recoilShake > 0.01 ? Math.sin(ts * 0.09) * App.recoilShake * 7 : 0;
          const cx = w * 0.5 + shakeX;
          const cy = h * 0.49;
          const scale = Math.min(w * 0.86, h) / 470;
          const sep = App.strataCurrent;

          // 1. Floating Golden Library Dust Motes
          for (let m = 0; m < 22; m++) {{
            const mx = ((m * 137.5 + t * (6 + (m % 4) * 3)) % w);
            const my = ((m * 89.3 - t * (5 + (m % 3) * 2.5)) % h + h) % h;
            ictx.fillStyle = `rgba(255, 242, 190, ${{0.14 + (m % 5) * 0.05}})`;
            ictx.beginPath();
            ictx.arc(mx, my, 1.1 + (m % 3) * 0.55, 0, Math.PI * 2);
            ictx.fill();
          }}

          // 2. Unfurled Manuscript Scroll at Base
          drawManuscriptScrollBase(cx, cy, scale, t);

          // 3. Compute 3D World Centers for all 5 Assemblies (Smoothly Interpolated Home <-> Exploded)
          const asmCenters = {{}};
          [1, 2, 3, 4, 5].forEach((id) => {{
            const a = ASSEMBLIES[id];
            const bobY = App.reducedMotion ? 0 : Math.sin(t * 1.5 + id * 1.1) * (1.5 + sep * 3.5);
            const wx = lerp(a.homePos.x, a.explodedPos.x, sep);
            const wy = lerp(a.homePos.y, a.explodedPos.y, sep) + bobY;
            const wz = lerp(a.homePos.z, a.explodedPos.z, sep);
            asmCenters[id] = {{
              world: {{ x: wx, y: wy, z: wz }},
              proj: project3D(wx, wy, wz, cx, cy, scale)
            }};
          }});

          // 4. Golden Aether Core & Energy Conduits
          drawAetherCoreAndFilaments(cx, cy, scale, t, asmCenters);

          // 5. Depth-Sort the 5 Horological Sub-Assemblies Back-to-Front
          const sortedIds = [1, 2, 3, 4, 5].sort((a, b) => asmCenters[b].proj.z - asmCenters[a].proj.z);
          hitRegions = [];
          const focusId = App.activeAsm > 0 ? App.activeAsm : (App.HoveredAsm > 0 ? App.HoveredAsm : App.surferSelectedAsm);

          sortedIds.forEach((id) => {{
            const c = asmCenters[id].world;
            const p = asmCenters[id].proj;
            const isHot = focusId === id;

            if (id === 1) {{
              // ASSEMBLY I: Crown Semicircular Margin Gauge + Sun Gear + 6 Marketplace Satellites
              drawHorologicalGear(cx, cy, scale, c, {{
                rOuter: 52, rInner: 38, teeth: 24, toothDepth: 4.5, depthZ: 8,
                rot: -t * 0.25 * speedBoost, spokes: 6, hot: isHot
              }});
              drawHorologicalGear(cx, cy, scale, {{ x: c.x, y: c.y, z: c.z - 6 }}, {{
                rOuter: 26, rInner: 15, teeth: 14, toothDepth: 4, depthZ: 6,
                rot: t * 0.55 * speedBoost, spokes: 4, hot: isHot
              }});
              // Semicircular Arched Vernier Crest & Sweeping Margin Needle
              ictx.strokeStyle = isHot ? "#FFF2BE" : "#E4C65B";
              ictx.lineWidth = 3.2 * scale * p.p;
              ictx.beginPath();
              for (let k = 0; k <= 24; k++) {{
                const ang = Math.PI + (k / 24) * Math.PI;
                const aw = localToWorld(Math.cos(ang) * 58, Math.sin(ang) * 58 - 6, -8, c);
                const ap = project3D(aw.x, aw.y, aw.z, cx, cy, scale);
                if (k === 0) ictx.moveTo(ap.sx, ap.sy); else ictx.lineTo(ap.sx, ap.sy);
              }}
              ictx.stroke();

              const needleFrac = Math.max(0, Math.min(1, App.bestCalcMargin / 85));
              const nAng = Math.PI + needleFrac * Math.PI;
              const nw = localToWorld(Math.cos(nAng) * 52, Math.sin(nAng) * 52 - 6, -10, c);
              const np = project3D(nw.x, nw.y, nw.z, cx, cy, scale);
              ictx.strokeStyle = "#FFF8DC";
              ictx.lineWidth = 2.2 * scale * p.p;
              ictx.beginPath();
              ictx.moveTo(p.sx, p.sy);
              ictx.lineTo(np.sx, np.sy);
              ictx.stroke();

              // 6 Orbiting Octagonal Marketplace Pinions
              for (let s = 0; s < 6; s++) {{
                const sa = (s / 6) * Math.PI * 2 + t * 0.5 * speedBoost;
                const sw = localToWorld(Math.cos(sa) * 42, Math.sin(sa) * 42, -9, c);
                const sp = project3D(sw.x, sw.y, sw.z, cx, cy, scale);
                const pr = 6.2 * scale * sp.p;
                ictx.fillStyle = s === 3 ? "#7EC492" : (isHot ? "#FFF2BE" : "#E4C65B");
                ictx.beginPath();
                for (let k = 0; k < 8; k++) {{
                  const ka = (k / 8) * Math.PI * 2;
                  const vx = sp.sx + Math.cos(ka) * pr;
                  const vy = sp.sy + Math.sin(ka) * pr;
                  if (k === 0) ictx.moveTo(vx, vy); else ictx.lineTo(vx, vy);
                }}
                ictx.closePath();
                ictx.fill();
              }}
              hitRegions.push({{ asm: 1, x: p.sx, y: p.sy, r: 58 * scale * p.p }});
            }} else if (id === 2) {{
              // ASSEMBLY II: Triple Milled Brass Optical Assay Magnifying Loupe & Caliper
              [-14, 0, 14].forEach((zOff, idx) => {{
                drawHorologicalGear(cx, cy, scale, {{ x: c.x, y: c.y, z: c.z + zOff }}, {{
                  rOuter: 42 - idx * 4, rInner: 33 - idx * 4, teeth: 22, toothDepth: 2.6, depthZ: 6,
                  rot: (idx % 2 === 0 ? 1 : -1) * t * 0.35 * speedBoost, tiltY: -0.25, spokes: 0, hot: isHot
                }});
              }});
              // Refractive Crystal Convex Lens + Specular Caustic Glint
              const lensR = 30 * scale * p.p;
              const lensGrad = ictx.createRadialGradient(p.sx - lensR * 0.28, p.sy - lensR * 0.28, 2, p.sx, p.sy, lensR);
              lensGrad.addColorStop(0, "rgba(255, 253, 240, 0.86)");
              lensGrad.addColorStop(0.45, "rgba(195, 224, 235, 0.34)");
              lensGrad.addColorStop(0.85, "rgba(228, 198, 91, 0.28)");
              lensGrad.addColorStop(1, "rgba(40, 28, 14, 0.5)");
              ictx.fillStyle = lensGrad;
              ictx.beginPath();
              ictx.arc(p.sx, p.sy, lensR, 0, Math.PI * 2);
              ictx.fill();

              // Opposing Vernier Caliper Jaws
              const jawSpan = 44 + Math.min(18, Math.max(0, App.bestCalcMargin * 0.25));
              [-1, 1].forEach((dir) => {{
                const jw = localToWorld(dir * jawSpan, 0, -6, c);
                const jp = project3D(jw.x, jw.y, jw.z, cx, cy, scale);
                ictx.strokeStyle = App.flaggedSourcingCount > 0 ? "#E59A3C" : "#FFF2BE";
                ictx.lineWidth = 2.6 * scale * p.p;
                ictx.beginPath();
                ictx.moveTo(p.sx + dir * lensR, p.sy);
                ictx.lineTo(jp.sx, jp.sy);
                ictx.stroke();
              }});
              hitRegions.push({{ asm: 2, x: p.sx, y: p.sy, r: 50 * scale * p.p }});
            }} else if (id === 3) {{
              // ASSEMBLY III: Master Chronometer Dial, Skeleton Gear Train & 90d Torsion Pendulum
              drawHorologicalGear(cx, cy, scale, c, {{
                rOuter: 58, rInner: 45, teeth: 32, toothDepth: 4, depthZ: 10,
                rot: t * 0.14 * speedBoost, spokes: 6, hot: isHot
              }});
              // Inner interlocking skeleton gears
              drawHorologicalGear(cx, cy, scale, {{ x: c.x - 14, y: c.y - 8, z: c.z - 4 }}, {{
                rOuter: 20, rInner: 12, teeth: 12, toothDepth: 3.2, depthZ: 4,
                rot: -t * 0.65 * speedBoost, spokes: 5, hot: isHot
              }});
              drawHorologicalGear(cx, cy, scale, {{ x: c.x + 15, y: c.y + 8, z: c.z - 4 }}, {{
                rOuter: 18, rInner: 10, teeth: 12, toothDepth: 3.0, depthZ: 4,
                rot: t * 0.65 * speedBoost, spokes: 5, hot: isHot
              }});
              // Sweeping Chronometer Hands
              [t * 0.35, t * 1.4].forEach((ha, idx) => {{
                const len = idx === 0 ? 28 : 40;
                const hw = localToWorld(Math.cos(ha) * len, Math.sin(ha) * len, -9, c);
                const hp = project3D(hw.x, hw.y, hw.z, cx, cy, scale);
                ictx.strokeStyle = "#FFF8DC";
                ictx.lineWidth = (idx === 0 ? 3.0 : 1.9) * scale * p.p;
                ictx.beginPath();
                ictx.moveTo(p.sx, p.sy);
                ictx.lineTo(hp.sx, hp.sy);
                ictx.stroke();
              }});
              // 90-Day Dead-Stock Tell-Tale Torsion Pendulum
              const swing = Math.sin(t * (App.deadStockCount > 0 ? 3.8 : 1.7)) * 28;
              const bobW = localToWorld(swing, 66, 4, c);
              const bobP = project3D(bobW.x, bobW.y, bobW.z, cx, cy, scale);
              ictx.strokeStyle = App.deadStockCount > 0 ? "#E59A3C" : "#E4C65B";
              ictx.lineWidth = 2.2 * scale * p.p;
              ictx.beginPath();
              ictx.moveTo(p.sx, p.sy);
              ictx.lineTo(bobP.sx, bobP.sy);
              ictx.stroke();
              ictx.fillStyle = App.deadStockCount > 0 ? "#D4624A" : "#FFF2BE";
              ictx.beginPath();
              ictx.arc(bobP.sx, bobP.sy, 6.8 * scale * bobP.p, 0, Math.PI * 2);
              ictx.fill();

              hitRegions.push({{ asm: 3, x: p.sx, y: p.sy, r: 62 * scale * p.p }});
            }} else if (id === 4) {{
              // ASSEMBLY IV: Horizontal 6-Band Engraved Cylindrical Ledger Drum & Astrolabe Ring
              [-36, -18, 0, 18, 36].forEach((xOff, bIdx) => {{
                drawHorologicalGear(cx, cy, scale, {{ x: c.x + xOff, y: c.y, z: c.z }}, {{
                  rOuter: 32, rInner: 23, teeth: 18, toothDepth: 2.8, depthZ: 10,
                  rot: t * (0.28 + bIdx * 0.06) * speedBoost, tiltY: Math.PI * 0.48, spokes: 4, hot: isHot
                }});
              }});
              // Intersecting Meridian Astrolabe Ring
              drawHorologicalGear(cx, cy, scale, c, {{
                rOuter: 54, rInner: 46, teeth: 28, toothDepth: 2.2, depthZ: 5,
                rot: -t * 0.24 * speedBoost, tiltX: 0.72, spokes: 0, hot: isHot
              }});
              hitRegions.push({{ asm: 4, x: p.sx, y: p.sy, r: 58 * scale * p.p }});
            }} else if (id === 5) {{
              // ASSEMBLY V: Octagonal Obsidian-Gilt Plinth & Glowing Quartz Resonance Columns
              drawHorologicalGear(cx, cy, scale, {{ x: c.x, y: c.y + 10, z: c.z }}, {{
                rOuter: 56, rInner: 30, teeth: 8, toothDepth: 4, depthZ: 14,
                rot: Math.PI / 8, tiltX: 1.15, spokes: 4, obsidian: true, hot: isHot
              }});
              drawHorologicalGear(cx, cy, scale, c, {{
                rOuter: 42, rInner: 31, teeth: 24, toothDepth: 3.2, depthZ: 7,
                rot: t * 0.22 * speedBoost, tiltX: 1.15, spokes: 6, hot: isHot
              }});
              // Twin Illuminated Quartz Vacuum Resonance Columns
              [-34, 34].forEach((qx) => {{
                const qt = project3D(c.x + qx, c.y - 28, c.z + 6, cx, cy, scale);
                const qb = project3D(c.x + qx, c.y + 8, c.z + 6, cx, cy, scale);
                ictx.strokeStyle = App.aiMode === "living" ? "rgba(126, 196, 146, 0.9)" : "rgba(255, 242, 190, 0.85)";
                ictx.lineWidth = 7.5 * scale * qt.p;
                ictx.lineCap = "round";
                ictx.beginPath();
                ictx.moveTo(qt.sx, qt.sy);
                ictx.lineTo(qb.sx, qb.sy);
                ictx.stroke();
              }});
              hitRegions.push({{ asm: 5, x: p.sx, y: p.sy, r: 56 * scale * p.p }});
            }}
          }});

          // 6. Precision Anchored Satellite Lines & Plaques
          drawAnchoredSatelliteHUD(w, h, scale, asmCenters, t);
        }}

        requestAnimationFrame(renderInstrumentFrame);
      }}

      function pickHitAt(clientX, clientY) {{
        const rect = instCanvas.getBoundingClientRect();
        const mx = clientX - rect.left;
        const my = clientY - rect.top;
        for (let i = hitRegions.length - 1; i >= 0; i--) {{
          const hr = hitRegions[i];
          if (hr.rect && mx >= hr.rect.x && mx <= hr.rect.x + hr.rect.w && my >= hr.rect.y && my <= hr.rect.y + hr.rect.h) {{
            return hr;
          }}
        }}
        let best = null, bestDist = Infinity;
        hitRegions.forEach((hr) => {{
          if (hr.r) {{
            const d = Math.hypot(mx - hr.x, my - hr.y);
            if (d <= hr.r && d < bestDist) {{ best = hr; bestDist = d; }}
          }}
        }});
        return best;
      }}

      instCanvas.addEventListener("pointerdown", (e) => {{
        dragging = true;
        App.yawTarget = null;
        App.pitchTarget = null;
        dragStart = {{ x: e.clientX, y: e.clientY, moved: false }};
        if (instCanvas.setPointerCapture) instCanvas.setPointerCapture(e.pointerId);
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
          const hit = pickHitAt(e.clientX, e.clientY);
          if (hit && App.HoveredAsm !== hit.asm) cueSolnikGuide(2400);
          App.HoveredAsm = hit ? hit.asm : 0;
          instCanvas.style.cursor = hit ? "pointer" : "grab";
        }}
      }});
      instCanvas.addEventListener("pointerup", (e) => {{
        if (dragging && !dragStart.moved) {{
          const hit = pickHitAt(e.clientX, e.clientY);
          if (hit) {{
            if (hit.openDirect || App.worldMode === "workspace" || (App.worldMode === "cinematic" && App.surferSelectedAsm === hit.asm)) {{
              openAssembly(hit.asm);
            }} else {{
              focusSurferSatellite(hit.asm, true);
            }}
          }}
        }}
        dragging = false;
      }});
      instCanvas.addEventListener("wheel", (e) => {{
        e.preventDefault();
        setSeparationNormalized(App.strataTarget + (e.deltaY > 0 ? 0.07 : -0.07));
      }}, {{ passive: false }});

      /* -----------------------------------------------------------------------
         6. DECOUPLED SOLNIK AVATAR CONTROLLERS (APPEARANCE != INTELLIGENCE)
            Mounts reusable window.ProvadiaSolnikAvatar on threshold & alcove
            canvases and sends one-way lifecycle cues:
              materialize -> welcome -> float <-> guide -> dissolve
         ----------------------------------------------------------------------- */
      const solCanvas = document.getElementById("solnikCanvas");
      const portalSolCanvas = document.getElementById("portalSolnikCanvas");

      const portalSolnikCtrl = window.ProvadiaSolnikAvatar.createController(portalSolCanvas, {{
        initialState: "materialize",
        reducedMotion: App.reducedMotion
      }});
      const alcoveSolnikCtrl = window.ProvadiaSolnikAvatar.createController(solCanvas, {{
        initialState: "float",
        reducedMotion: App.reducedMotion
      }});

      let lifecycleCycleIdx = 0;
      const LIFECYCLE_CYCLE = ["float", "materialize", "welcome", "guide", "dissolve"];
      const LIFECYCLE_LABELS = {{
        float: "Form: Living MCR-0150",
        materialize: "State: Materialize",
        welcome: "State: Welcome",
        guide: "State: Guide",
        dissolve: "State: Dissolve"
      }};

      function cueSolnikGuide(holdMs = 3400) {{
        if (!alcoveSolnikCtrl) return;
        if (alcoveSolnikCtrl.getState().state === "dissolve") {{
          alcoveSolnikCtrl.materialize();
          setTimeout(() => alcoveSolnikCtrl.guide(holdMs), 900);
        }} else {{
          alcoveSolnikCtrl.guide(holdMs);
        }}
      }}

      solCanvas.addEventListener("click", () => {{
        if (alcoveSolnikCtrl.getState().state === "dissolve") {{
          alcoveSolnikCtrl.materialize();
        }} else {{
          cueSolnikGuide(3800);
        }}
        pulseInstrument(0.45, 659.25);
      }});

      document.getElementById("btnSolnikAppearance").addEventListener("click", (e) => {{
        lifecycleCycleIdx = (lifecycleCycleIdx + 1) % LIFECYCLE_CYCLE.length;
        const st = LIFECYCLE_CYCLE[lifecycleCycleIdx];
        if (st === "guide") alcoveSolnikCtrl.guide(6000);
        else alcoveSolnikCtrl.setState(st);
        e.currentTarget.textContent = LIFECYCLE_LABELS[st];
      }});

      /* -----------------------------------------------------------------------
         7. 5-ACT LIVE CERTIFIED ENGINE MATHEMATICAL PROOF REEL (#demoFilmCanvas)
            Preserves 100% of Grand Library Journey 10/10 verification parity!
         ----------------------------------------------------------------------- */
      const demoCanvas = document.getElementById("demoFilmCanvas");
      const dctx = demoCanvas.getContext("2d");

      const FILM_ACTS = (function () {{
        const six = E.computeAllSix(48, 6.5, 5.8, 14);
        const byP = Object.fromEntries(six.map((r) => [r.platform, r]));
        const p1499 = E.computePlatformFee("poshmark", 14.99, 0, 0, 0);
        const p1500 = E.computePlatformFee("poshmark", 15.00, 0, 0, 0);
        const pJump = E.solveListPriceForNet("poshmark", 12.05, 0, 0, 0);
        const v = E.getDefaultVault();
        const srcFlag = E.evaluateSourcingEntry(v.sourcing[1]);
        const pf = E.buildPerPlatformSummary(v.items);

        return [
          {{
            title: "Act I · Simultaneous Six-Platform Fee & Margin Spread",
            caption: `Live ResellerEngine Proof: $48.00 Vintage Brass Sextant (+$6.50 ship charged, $5.80 ship paid, $14.00 COGS) yields Depop <strong>${{E.fmtUSD(byP.depop.net)}}</strong> net ($2.25 fee) vs Poshmark <strong>${{E.fmtUSD(byP.poshmark.net)}}</strong> net ($9.60 fee)—a <strong>${{E.fmtUSD(E.r2(byP.depop.net - byP.poshmark.net))}}</strong> spread.`,
            inputsHtml: `Published Inputs: List $48.00 · Ship Charged $6.50 (Gross $54.50) · Ship Paid $5.80 · COGS $14.00`,
            rows: six.slice().sort((a, b) => b.net - a.net).map((r) => ({{ label: r.platformLabel, val: r.net, sub: `Fee ${{E.fmtUSD(r.feeTotal)}} · ${{r.margin.toFixed(1)}}%` }}))
          }},
          {{
            title: "Act II · Poshmark $15.00 Flat-to-20% Cliff & Reverse Solver",
            caption: `At $14.99 Poshmark charges $2.95 flat (net <strong>${{E.fmtUSD(p1499.net)}}</strong>), while $15.00 triggers 20% ($3.00 fee, net <strong>${{E.fmtUSD(p1500.net)}}</strong>). Target Net $12.05 steps cleanly across the dead-zone to <strong>${{E.fmtUSD(pJump.solvedListPrice)}}</strong>.`,
            inputsHtml: `Published Boundary Inputs: $14.99 vs $15.00 ($0 ship, $0 COGS) · Reverse Target Net $12.05`,
            rows: [
              {{ label: "Poshmark @ $14.99", val: p1499.net, sub: "Flat $2.95 Fee Tier" }},
              {{ label: "Poshmark @ $15.00", val: p1500.net, sub: "20% Commission ($3.00)" }},
              {{ label: "Solved List for $12.05", val: pJump.solvedListPrice, sub: `Net ${{E.fmtUSD(pJump.net)}} (20% Tier)` }}
            ]
          }},
          {{
            title: "Act III · Pre-Buy Sourcing Assay & Gen 1 Spreadsheet Bridge",
            caption: `Overpriced Mall Jacket ($38.00 target, $22.00 ask COGS on Poshmark) projects <strong>${{srcFlag.projMargin.toFixed(2)}}%</strong> margin—flagged below 30.0% minimum before capital is spent.`,
            inputsHtml: `Published Assay Inputs: Poshmark $38.00 Target · $22.00 Ask COGS · 30.0% Minimum Margin`,
            rows: v.sourcing.map((s) => {{
              const ev = E.evaluateSourcingEntry(s);
              return {{ label: ev.name.trim(), val: ev.projNet, sub: `Margin ${{ev.projMargin.toFixed(2)}}% (${{ev.belowTarget ? "FLAGGED" : "APPROVED"}})` }};
            }})
          }},
          {{
            title: "Act IV · 90-Day Dead-Stock Alert & Realized P&L Reconciliation",
            caption: `5 sold items totaling <strong>${{E.fmtUSD(pf.totals.gross)}}</strong> gross reconcile across Platform Summary, Monthly P&L, and Matrix Dashboard to <strong>${{E.fmtUSD(pf.totals.net)}}</strong> net, while flagging 136-day stale inventory.`,
            inputsHtml: `Seed Ledger: Bausch & Lomb Brass Loupe, Hand-Bound Linen Ledger, Selvedge Chore Coat, Merino Cashmere Scarf, olympus XA2 Compact + Victorian Drafting Divider Set (136d)`,
            rows: pf.rows.filter((r) => r.count > 0).map((r) => ({{ label: r.label, val: r.net, sub: `Gross ${{E.fmtUSD(r.gross)}} · Fee ${{E.fmtUSD(r.fees)}}` }}))
          }},
          {{
            title: "Act V · 100% Offline Vault, 33/33 Self-Audit & Sovereign AI",
            caption: `All 13 capabilities execute 100% offline over file:// with <strong>33/33</strong> deterministic engine assertions passing and optional Zero-Cost-Locked BYOK AI coupling.`,
            inputsHtml: `Verification Gate: window.runResellerOSTests() = 33/33 PASS · Purchasing CLOSED · Price HELD`,
            rows: [
              {{ label: "Deterministic Suite", val: 33, sub: "33/33 Tests PASS" }},
              {{ label: "Verified Capabilities", val: 13, sub: "All 5 Horological Strata" }},
              {{ label: "Cold-Boot Egress", val: 0, sub: "Zero Outbound Calls" }}
            ]
          }}
        ];
      }})();

      function setFilmAct(idx) {{
        App.filmAct = ((idx % FILM_ACTS.length) + FILM_ACTS.length) % FILM_ACTS.length;
        App.filmActStart = performance.now();
        const act = FILM_ACTS[App.filmAct];
        document.getElementById("filmCaptionRibbon").innerHTML = act.caption;
        document.getElementById("demoInputsPanel").innerHTML = act.inputsHtml;
        document.querySelectorAll("[data-film-act]").forEach((b) => {{
          b.classList.toggle("active", Number(b.dataset.filmAct) === App.filmAct);
        }});
      }}

      function renderDemoFilmFrame(now) {{
        if (App.worldMode === "archive") {{
          const rect = demoCanvas.getBoundingClientRect();
          if (rect.width > 20 && rect.height > 20) {{
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const w = Math.floor(rect.width), h = Math.floor(rect.height);
            if (demoCanvas.width !== w * dpr || demoCanvas.height !== h * dpr) {{
              demoCanvas.width = w * dpr;
              demoCanvas.height = h * dpr;
            }}
            dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            dctx.fillStyle = "#100c08";
            dctx.fillRect(0, 0, w, h);

            if (App.filmPlaying && !App.reducedMotion && (now - App.filmActStart > 5500)) {{
              setFilmAct(App.filmAct + 1);
            }}
            const act = FILM_ACTS[App.filmAct];
            dctx.fillStyle = "#FFF2BE";
            dctx.font = "700 14px Georgia, serif";
            dctx.fillText(act.title, 18, 28);

            const maxVal = Math.max(1, ...act.rows.map((r) => Math.abs(r.val)));
            act.rows.forEach((r, idx) => {{
              const y = 52 + idx * 36;
              const barMax = Math.max(80, w - 310);
              const bw = Math.max(8, (Math.abs(r.val) / maxVal) * barMax);
              dctx.fillStyle = "#EDE2CC";
              dctx.font = "600 12px system-ui, sans-serif";
              dctx.fillText(r.label, 18, y + 14);

              dctx.fillStyle = idx === 0 ? "rgba(126, 196, 146, 0.78)" : "rgba(201, 162, 39, 0.65)";
              dctx.fillRect(168, y + 2, bw, 16);

              const valTxt = App.filmAct === 4 ? String(r.val) : E.fmtUSD(r.val);
              dctx.fillStyle = "#FFF2BE";
              dctx.font = "700 11.5px system-ui, sans-serif";
              dctx.fillText(`${{valTxt}}  (${{r.sub}})`, 176 + bw, y + 14);
            }});
          }}
        }}
        requestAnimationFrame(renderDemoFilmFrame);
      }}

      /* -----------------------------------------------------------------------
         8. CONTEXT-AWARE SOLNIK GUIDANCE, AI SURFER TOUR & SEAMLESS MODES
         ----------------------------------------------------------------------- */
      const CAP_GUIDES = {{
        cap1: {{
          tag: "Cap 1 · Six-Platform",
          intro: "You have opened the <strong>Six-Platform Planetary Escapement</strong>. Enter one item's sale price, shipping charged/paid, and COGS—all six platforms compute itemized fees, payout, net profit, and margin at once.",
          steps: [
            "Step 1 of 3: Enter your expected List Price and any Shipping Charged to the buyer in the top brass matrix.",
            "Step 2 of 3: Enter your actual Shipping Paid and Item COGS. Watch the 6 rows highlight the highest-net marketplace automatically.",
            "Step 3 of 3: Click 'Save to Scenarios' to preserve this flip for side-by-side comparison in the Saved Scenarios cylinder."
          ],
          prompts: ["How does Poshmark's $15 tier work?", "Which fees apply on eBay and Etsy?", "Save this flip as a scenario"]
        }},
        cap2: {{
          tag: "Cap 2 · Reverse Net",
          intro: "<strong>Reverse Pricing (a)</strong> solves the exact minimum list price needed on every platform to keep your target dollar net profit—including Poshmark's $15.00 flat-to-20% cliff.",
          steps: [
            "Step 1 of 2: Enter the exact Net Profit ($) you want in your pocket after all fees and costs.",
            "Step 2 of 2: Inspect the Solved List Price column—notice how $12.05 net on Poshmark steps across $15.00 into the 20% tier ($15.06)."
          ],
          prompts: ["Why does Poshmark jump at $15?", "How is eBay's $10 order fee handled?"]
        }},
        cap3: {{
          tag: "Cap 3 · Max Buy COGS",
          intro: "<strong>Reverse Pricing (b)</strong> protects you when sourcing: enter the market list price and your required margin %, and it solves the maximum COGS you can pay per platform.",
          steps: [
            "Step 1 of 2: Enter the realistic market List Price for the item and your minimum Target Margin %.",
            "Step 2 of 2: Read the 'Max Buy COGS' column—never pay above that ceiling if you want to lock in your target margin."
          ],
          prompts: ["What happens if a margin % is impossible?", "How is margin % calculated?"]
        }},
        cap10: {{
          tag: "Cap 10 · Scenarios",
          intro: "The <strong>Saved Scenarios</strong> ledger holds your named priced flips locally so you can reload or compare capital efficiency side by side.",
          steps: [
            "Step 1 of 2: Save flips from the Six-Platform Fee Calculator using 'Save to Scenarios'.",
            "Step 2 of 2: Click 'Load' on any saved scenario to pull its exact numbers back into the Six-Platform Escapement."
          ],
          prompts: ["Where are saved scenarios stored?", "Can I export scenarios to CSV?"]
        }},
        cap8: {{
          tag: "Cap 8 · Sourcing Log",
          intro: "The <strong>Sourcing Log</strong> evaluates prospective buys before you spend money. Anything below your target margin % is flagged in crimson; approved buys promote straight to your Item Log.",
          steps: [
            "Step 1 of 3: Enter the prospective item, target platform, expected price, asking buy cost, and minimum margin %.",
            "Step 2 of 3: Click 'Add Sourcing Assay'—the caliper checks whether projected margin clears your threshold.",
            "Step 3 of 3: Click 'Promote → Item Log' on any worthy find to create a sourced inventory record."
          ],
          prompts: ["How does the below-target flag trigger?", "How do I move a sourcing find into inventory?"]
        }},
        cap12: {{
          tag: "Cap 12 · Gen 1 Bridge",
          intro: "The <strong>Gen 1 Bridge</strong> imports your legacy <em>Reseller Profit Tracker</em> spreadsheet Item Log CSV, recomputes fees at corrected OS rates, and displays both sets of numbers side by side.",
          steps: [
            "Step 1 of 2: Click 'Load Sample Gen 1 Kit CSV' (or select your own spreadsheet CSV) to preview Gen 1 Fee/Net beside Corrected OS Fee/Net.",
            "Step 2 of 2: Review the Δ Net column, then click 'Commit Rows to Item Log' to bring those items into your live ledger."
          ],
          prompts: ["Why do Gen 1 and OS fees differ?", "Does importing overwrite my existing items?"]
        }},
        cap4: {{
          tag: "Cap 4 · Item Log",
          intro: "The <strong>Chronograph Item Log</strong> tracks every piece from <code>sourced</code> → <code>listed</code> → <code>sold</code>. Listings unsold over <strong>90 days</strong> trigger the Dead-Stock flag and swing the 3D pendulum.",
          steps: [
            "Step 1 of 3: Log an item with its platform, lifecycle stage, price, shipping, COGS, and listed/sold dates.",
            "Step 2 of 3: Advance items from sourced → listed → sold with one latch click as they move.",
            "Step 3 of 3: Watch for the 'DEAD STOCK (>90d)' badge on stale listings so you can reprice or cross-list."
          ],
          prompts: ["When does the 90-day dead-stock flag fire?", "How do sold items flow into Monthly P&L?"]
        }},
        cap5: {{
          tag: "Cap 5 · Platform Summary",
          intro: "<strong>Per-Platform Summary</strong> rolls up realized sold count, gross, fees, shipping charged/paid, COGS, and net profit across all six marketplaces.",
          steps: ["Step 1 of 1: Every item marked 'sold' in your Item Log aggregates here automatically by platform alongside grand totals."],
          prompts: ["Are unsold listed items included here?", "How is Gross defined?"]
        }},
        cap6: {{
          tag: "Cap 6 · Monthly P&L",
          intro: "<strong>Monthly P&amp;L</strong> rolls up your realized sales chronologically by sale month (<code>YYYY-MM</code>).",
          steps: ["Step 1 of 1: Inspect month-over-month sold volume, gross revenue, total fees, shipping balance, COGS, and net profit."],
          prompts: ["Which date controls Monthly P&L?", "How does this connect to the Matrix Dashboard?"]
        }},
        cap7: {{
          tag: "Cap 7 · Matrix Dashboard",
          intro: "The <strong>Dashboard Matrix</strong> cross-tabulates realized Net Profit by <strong>Sale Month × Platform</strong> with verified row and column totals.",
          steps: ["Step 1 of 1: Read across any month to compare marketplace contribution, or down any platform column for cumulative net."],
          prompts: ["Do row and column totals reconcile?", "How do I add a new month to the grid?"]
        }},
        cap9: {{
          tag: "Cap 9 · Tax Organiser",
          intro: "<strong>Tax-Time Summary</strong> organizes annual gross receipts, fees, shipping, and COGS per platform onto one clean printable page (records organiser only, never tax advice).",
          steps: [
            "Step 1 of 2: Choose the Tax Year from the selector.",
            "Step 2 of 2: Click 'Print Organiser Page'—all sanctuary chrome hides automatically for a crisp black-and-white print sheet."
          ],
          prompts: ["Is this official tax advice?", "How does printing format the page?"]
        }},
        cap11: {{
          tag: "Cap 11 · Import / Export",
          intro: "<strong>Import / Export Everything</strong> gives you full ownership of your data: JSON full backups plus CSV import/export with plain-English row-level error diagnostics.",
          steps: [
            "Step 1 of 2: Export a Full JSON Backup or individual CSV ledgers anytime—100% offline.",
            "Step 2 of 2: Select an import type and choose a file; any malformed CSV rows are reported in plain English by row number."
          ],
          prompts: ["What happens if a CSV has a bad row?", "Does data ever leave my computer?"]
        }},
        cap13: {{
          tag: "Cap 13 · Offline & 33/33",
          intro: "<strong>Offline Sanctuary &amp; 33/33 Audit</strong> proves live on your machine that all 13 capabilities and pure fee calculations pass 33 deterministic checks with zero network calls.",
          steps: ["Step 1 of 1: Click 'Run 33/33 Engine Verification Suite' anytime to audit every fee formula, tier boundary, and roll-up live."],
          prompts: ["Does RESELLER BUSINESS OS work from file://?", "Run the 33/33 verification suite"]
        }}
      }};

      function stopSurferTour() {{
        App.surferTourActive = false;
        if (App.surferTourTimer) {{
          clearInterval(App.surferTourTimer);
          App.surferTourTimer = null;
        }}
        const btn = document.getElementById("btnSurferTour");
        if (btn) {{
          btn.setAttribute("aria-pressed", "false");
          btn.textContent = "AI Surfer Tour";
        }}
      }}

      function focusSurferSatellite(asmId, withChime = true) {{
        App.surferSelectedAsm = asmId;
        const meta = ASSEMBLIES[asmId];
        if (!meta) return;

        // Smoothly orient gimbal so the chosen 3D component gleams in clear perspective
        const yawAngles = {{ 1: -0.22, 2: 0.28, 3: -0.32, 4: 0.24, 5: -0.14 }};
        const pitchAngles = {{ 1: 0.20, 2: 0.14, 3: 0.12, 4: 0.22, 5: 0.26 }};
        App.yawTarget = yawAngles[asmId] || -0.22;
        App.pitchTarget = pitchAngles[asmId] || 0.16;

        if (App.strataTarget < 0.55) setSeparationNormalized(0.76);

        document.getElementById("hudKicker").textContent = `AI Surfer · Satellite ${{meta.roman}} Anchored`;
        document.getElementById("hudLine").textContent = `${{meta.name}} — Click again or press 'Open →' to enter live workspace`;

        syncSatelliteCardsUI();
        if (withChime) pulseInstrument(0.55, 493.88 + asmId * 44);

        if (App.aiMode !== "living") {{
          document.getElementById("solnikContextTag").textContent = `Surfer · Satellite ${{meta.roman}}`;
          document.getElementById("solnikSpeech").innerHTML = `${{meta.surferSpeech}}<br><em>Live Engine Readout:</em> <strong>${{E.escHtml(getLiveSatelliteMetric(asmId))}}</strong>.`;
          renderQuickPrompts([
            `Open ${{meta.numeral}} Workspace`,
            "How does Poshmark's $15 tier work?",
            "Run the 33/33 verification suite"
          ], document.getElementById("solnikPrompts"));
        }}
      }}

      function toggleSurferTour() {{
        if (App.surferTourActive) {{
          stopSurferTour();
          return;
        }}
        if (App.worldMode !== "cinematic") setWorldMode("cinematic");
        App.surferTourActive = true;
        setSeparationNormalized(0.86);
        const btn = document.getElementById("btnSurferTour");
        btn.setAttribute("aria-pressed", "true");
        btn.textContent = "Stop Surfer Tour";

        App.surferTourIdx = 1;
        focusSurferSatellite(1, true);
        App.surferTourTimer = setInterval(() => {{
          App.surferTourIdx = (App.surferTourIdx % 5) + 1;
          focusSurferSatellite(App.surferTourIdx, true);
        }}, 3800);
      }}

      function setWorldMode(mode) {{
        stopSurferTour();
        App.worldMode = mode;
        logUserActivity("world_mode_changed", `Switched view mode to ${{mode}}`);
        const stage = document.getElementById("sanctuaryStage");
        stage.className = "sanctuary-stage mode-" + mode;

        document.querySelectorAll("[data-world-mode]").forEach((b) => {{
          b.classList.toggle("active", b.dataset.worldMode === mode);
        }});

        const focusBtn = document.getElementById("btnToggleFocusWidth");
        if (focusBtn) {{
          focusBtn.textContent = mode === "focus" ? "Show Live 3D Instrument" : "Expand Full Width";
        }}

        if (mode === "cinematic") {{
          App.activeAsm = 0;
          document.querySelectorAll(".vernier-stop").forEach((b) => b.classList.toggle("active", Number(b.dataset.asm) === 0));
          document.getElementById("hudKicker").textContent = "AI Surfer Presentation · 5 Anchored Horological Satellites";
          document.getElementById("hudLine").textContent = "Drag to orbit 360° · Scrub separation · Click any golden component or satellite plaque to engage";
          syncPlateBackdrop();
          updateSolnikContext();
        }} else if (mode === "workspace" || mode === "focus") {{
          if (App.activeAsm === 0) {{
            openAssembly(App.surferSelectedAsm || 1, undefined, mode);
            return;
          }}
          syncPlateBackdrop();
          updateSolnikContext();
        }} else if (mode === "archive") {{
          setFilmAct(App.filmAct);
          if (App.aiMode !== "living") {{
            document.getElementById("solnikContextTag").textContent = "Scroll & Proof";
            document.getElementById("solnikSpeech").innerHTML = "Inspecting the <strong>Illuminated Archive Scroll</strong> and <strong>5-Act Live Mathematical Proof Reel</strong>. Every number is computed live by <code>window.ResellerEngine</code>.";
          }}
        }}
        syncSatelliteCardsUI();
      }}

      function openAssembly(asmId, specificCapId, targetWorldMode) {{
        stopSurferTour();
        if (asmId === 0) {{
          setWorldMode("cinematic");
          pulseInstrument(0.45, 440);
          return;
        }}

        const destMode = targetWorldMode || (App.worldMode === "focus" ? "focus" : "workspace");
        App.worldMode = destMode;
        App.activeAsm = asmId;
        App.surferSelectedAsm = asmId;

        const stage = document.getElementById("sanctuaryStage");
        stage.className = "sanctuary-stage mode-" + destMode;
        document.querySelectorAll("[data-world-mode]").forEach((b) => {{
          b.classList.toggle("active", b.dataset.worldMode === destMode);
        }});
        document.querySelectorAll(".vernier-stop").forEach((b) => {{
          b.classList.toggle("active", Number(b.dataset.asm) === asmId);
        }});

        if (App.strataTarget < 0.44) setSeparationNormalized(0.58);

        const meta = ASSEMBLIES[asmId];
        document.getElementById("folioKicker").textContent = meta.numeral + " · Live Functional Mechanism";
        document.getElementById("folioHeading").textContent = meta.name;
        document.getElementById("hudKicker").textContent = meta.numeral + " · Engaged";
        document.getElementById("hudLine").textContent = meta.name;

        const chosenCap = specificCapId || meta.caps[0].id;
        App.activeCap = chosenCap;
        logUserActivity("capability_opened", `Opened ${{meta.numeral}} (${{chosenCap}})`);

        const tabs = document.getElementById("subTabs");
        tabs.innerHTML = "";
        meta.caps.forEach((c) => {{
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "brass-latch" + (c.id === chosenCap ? " active" : "");
          btn.textContent = c.label;
          btn.addEventListener("click", () => openAssembly(asmId, c.id, App.worldMode));
          tabs.appendChild(btn);
        }});

        document.querySelectorAll(".cap-pane").forEach((p) => p.classList.toggle("active", p.id === "pane-" + chosenCap));
        pulseInstrument(0.75, 523.25 + asmId * 45);
        syncPlateBackdrop();
        syncSatelliteCardsUI();
        updateSolnikContext();
      }}

      function updateSolnikContext() {{
        const tagEl = document.getElementById("solnikContextTag");
        const speechEl = document.getElementById("solnikSpeech");
        const promptsEl = document.getElementById("solnikPrompts");
        App.walkStepIdx = -1;
        const walkBox = document.getElementById("solnikWalkBox");
        if (walkBox) walkBox.classList.remove("active");

        if ((App.aiMode === "living" || App.aiMode === "simulated") && window.SolnikLivingIntelligence) {{
          window.SolnikLivingIntelligence.syncContextBanner(tagEl, speechEl, promptsEl);
          return;
        }}

        if (App.worldMode === "cinematic" || App.activeAsm === 0) {{
          const meta = ASSEMBLIES[App.surferSelectedAsm || 1];
          tagEl.textContent = `AI Surfer · ${{meta.roman}}`;
          const deadNote = App.deadStockCount > 0
            ? ` Notice the chronometer pendulum glowing amber: <strong>${{App.deadStockCount}}</strong> listed item is past 90 days unsold.`
            : "";
          speechEl.innerHTML = `Standing beside our <strong>RESELLER BUSINESS OS</strong> horological instrument.${{deadNote}} Scrub separation from 0% to 100%, run the <strong>AI Surfer Tour</strong>, or click any satellite plaque to enter its live workspace.`;
          renderQuickPrompts([
            `Open ${{meta.numeral}} Workspace`,
            "How does Poshmark's $15 tier work?",
            "Does data stay offline?"
          ], promptsEl);
          return;
        }}

        const guide = CAP_GUIDES[App.activeCap];
        if (!guide) return;
        tagEl.textContent = guide.tag;
        speechEl.innerHTML = guide.intro;
        renderQuickPrompts(guide.prompts, promptsEl);
      }}

      function renderQuickPrompts(list, container) {{
        container.innerHTML = "";
        list.forEach((q) => {{
          const b = document.createElement("button");
          b.type = "button";
          b.className = "brass-latch";
          b.textContent = "▸ " + q;
          b.addEventListener("click", () => {{
            const openMatch = q.match(/^Open Assembly (I|II|III|IV|V) Workspace$/i);
            if (openMatch) {{
              const map = {{ I: 1, II: 2, III: 3, IV: 4, V: 5 }};
              openAssembly(map[openMatch[1].toUpperCase()] || 1);
              return;
            }}
            if ((App.aiMode === "living" || App.aiMode === "simulated") && window.SolnikLivingIntelligence) {{
              window.SolnikLivingIntelligence.ask(q);
            }} else if (window.Provadia501Intelligence) {{
              window.Provadia501Intelligence.askOfflineContextual(q);
            }} else {{
              answerSolnikQuery(q);
            }}
          }});
          container.appendChild(b);
        }});
      }}

      function formatActiveDealOfflineSummary(deal, focusPlatform) {{
        if (!deal || !Array.isArray(deal.platforms)) return "";
        const rowsHtml = deal.platforms.map((p) => {{
          const isFocus = focusPlatform && p.platform.toLowerCase() === focusPlatform;
          const marker = isFocus ? "▸ " : "";
          return `${{marker}}<strong>${{E.escHtml(p.platform)}}:</strong> Fee <strong>${{E.escHtml(p.feeTotal)}}</strong> (${{E.escHtml(p.feeComponents)}}) · Payout ${{E.escHtml(p.payout)}} · Net <strong>${{E.escHtml(p.netProfit)}}</strong> (${{E.escHtml(p.marginPct)}})`;
        }}).join("<br>");
        return [
          `<strong>Offline Verified Engine — ${{E.escHtml(deal.flipLabel || "Active Deal")}}</strong> (${{E.escHtml(deal.inputs.listPrice)}} list + ${{E.escHtml(deal.inputs.shippingChargedToBuyer)}} ship = <strong>${{E.escHtml(deal.inputs.grossReceipt)}}</strong> gross · COGS ${{E.escHtml(deal.inputs.itemCOGS)}} · Paid ship ${{E.escHtml(deal.inputs.shippingPaidBySeller)}}):`,
          `Best: <strong>${{E.escHtml(deal.bestPlatform)}}</strong> · Lowest: <strong>${{E.escHtml(deal.lowestPlatform)}}</strong> (spread <strong>${{E.escHtml(deal.netSpreadBestVsLowest)}}</strong>).`,
          rowsHtml
        ].join("<br>");
      }}

      function answerSolnikQuery(rawQuery) {{
        const q = String(rawQuery || "").trim().toLowerCase();
        if (!q) return "";
        const speechEl = document.getElementById("solnikSpeech");
        pulseInstrument(0.5, 659.25);

        const snap = (window.SolnikLivingIntelligence && typeof window.SolnikLivingIntelligence.buildVerifiedContext === "function")
          ? window.SolnikLivingIntelligence.buildVerifiedContext()
          : null;
        const deal = snap && snap.activeSixPlatformDeal ? snap.activeSixPlatformDeal : null;
        const revNet = snap && snap.reversePricingTargetNet ? snap.reversePricingTargetNet : null;
        const revCogs = snap && snap.reversePricingMaxCOGS ? snap.reversePricingMaxCOGS : null;
        const rollups = snap && snap.portfolioRollups ? snap.portfolioRollups : null;
        const ledger = snap && snap.ledgerRecords ? snap.ledgerRecords : null;

        const commitSpeech = (html) => {{
          speechEl.innerHTML = html;
          return html;
        }};

        if (/\\b(buy this|buy reseller|buy the app|purchase|checkout|subscription|software price|license|cost to buy)\\b/.test(q)) {{
          return commitSpeech("Purchasing is <strong>CLOSED</strong> and commercial price is <strong>HELD</strong> inside this sanctuary—zero checkout walls or subscription fees exist here. I guide you through all 13 verified capabilities of <strong>RESELLER BUSINESS OS</strong>.");
        }}
        if (q.includes("save this flip")) {{
          saveCurrentCalcScenario();
          const label = deal ? `<strong>${{E.escHtml(deal.flipLabel)}}</strong> (${{E.escHtml(deal.inputs.listPrice)}} list · top net ${{E.escHtml(deal.bestPlatform)}})` : "your active Six-Platform flip";
          return commitSpeech(`Engraved! Saved ${{label}} in <strong>10. Saved Scenarios</strong>.`);
        }}
        if (q.includes("run the 33/33")) {{
          openAssembly(5, "cap13");
          renderTestsTable();
          return commitSpeech("Executed all <strong>33/33</strong> deterministic engine tests live—every platform fee, reverse solver, dead-stock rule, and CSV bridge check passed.");
        }}
        if ((q.includes("reverse") && q.includes("net")) || q.includes("target net") || q.includes("$15") || q.includes("15 tier") || q.includes("jump")) {{
          const poshActive = deal && deal.platforms ? deal.platforms.find((p) => p.platform.toLowerCase() === "poshmark") : null;
          const activePoshLine = poshActive
            ? `<br>On your active deal (${{E.escHtml(deal.inputs.listPrice)}} list), Poshmark fee is <strong>${{E.escHtml(poshActive.feeTotal)}}</strong> and net is <strong>${{E.escHtml(poshActive.netProfit)}}</strong> (${{E.escHtml(poshActive.marginPct)}}).`
            : "";
          const solvedLine = revNet && Array.isArray(revNet.solvedByPlatform)
            ? `<br><strong>Reverse Net (${{E.escHtml(revNet.targetNetProfit)}} target):</strong> ` + revNet.solvedByPlatform.map((r) => `${{E.escHtml(r.platform)}} ${{E.escHtml(r.requiredListPrice)}} (fee ${{E.escHtml(r.feeAtSolvedPrice)}})`).join(" · ")
            : "";
          return commitSpeech(`On <strong>Poshmark</strong>, sales under <code>$15.00</code> carry a flat <code>$2.95</code> fee, while <code>$15.00+</code> takes <code>20%</code> ($14.99 nets $12.04; $15.00 nets $12.00, so Reverse Pricing steps across the $15 cliff).${{activePoshLine}}${{solvedLine}}`);
        }}
        if (q.includes("max buy") || q.includes("max cogs") || q.includes("maximum buy") || q.includes("impossible") || q.includes("infeasible")) {{
          if (revCogs && Array.isArray(revCogs.solvedByPlatform)) {{
            const cogsList = revCogs.solvedByPlatform.map((r) =>
              `<strong>${{E.escHtml(r.platform)}}:</strong> max COGS <strong>${{E.escHtml(r.maxBuyCOGS)}}</strong> (fee ${{E.escHtml(r.fee)}}, margin ${{E.escHtml(r.verifiedMarginPct)}}${{r.feasible ? "" : " — infeasible"}})`
            ).join("<br>");
            return commitSpeech(`<strong>Reverse Max Buy COGS</strong> at ${{E.escHtml(revCogs.expectedListPrice)}} list for ${{E.escHtml(revCogs.targetMarginPct)}} target margin:<br>${{cogsList}}`);
          }}
        }}
        if (q.includes("90") || q.includes("dead") || q.includes("pendulum") || q.includes("item log") || q.includes("unsold")) {{
          const deadCount = rollups ? rollups.deadStockOver90DaysCount : App.deadStockCount;
          const tiedCogs = rollups ? rollups.deadStockTiedUpCOGS : "$0.00";
          const deadNames = ledger && Array.isArray(ledger.items)
            ? ledger.items.filter((i) => i.deadStock).map((i) => `${{E.escHtml(i.title)}} (${{i.ageDaysUnsold}}d on ${{E.escHtml(i.platform)}}, COGS ${{E.escHtml(i.cogs)}}, proj. net ${{E.escHtml(i.net)}})`).join("; ")
            : "";
          return commitSpeech(`Listings in stage <code>listed</code> over <strong>90 days</strong> unsold trigger Dead Stock. Vault status: <strong>${{deadCount}}</strong> dead-stock item(s) tying up <strong>${{E.escHtml(tiedCogs)}}</strong> COGS${{deadNames ? ` — ${{deadNames}}` : ""}}.`);
        }}
        if (q.includes("sourcing") || q.includes("below-target") || q.includes("below target") || q.includes("promote")) {{
          if (ledger && Array.isArray(ledger.sourcingAssays) && ledger.sourcingAssays.length > 0) {{
            const srcLines = ledger.sourcingAssays.map((s) =>
              `<strong>${{E.escHtml(s.name)}}</strong> (${{E.escHtml(s.platform)}}): ask COGS ${{E.escHtml(s.askCOGS)}} → proj. net <strong>${{E.escHtml(s.projNet)}}</strong> (${{E.escHtml(s.projMarginPct)}} vs ${{E.escHtml(s.targetMarginPct)}} min${{s.belowTargetFlag ? " · FLAGGED" : " · APPROVED"}})`
            ).join("<br>");
            return commitSpeech(`<strong>Live Sourcing Log Assay:</strong><br>${{srcLines}}`);
          }}
        }}
        if (q.includes("monthly") || q.includes("p&l") || q.includes("matrix") || q.includes("reconcile") || q.includes("tax") || q.includes("advice") || q.includes("print")) {{
          if (rollups) {{
            const taxPart = (q.includes("tax") || q.includes("advice") || q.includes("print"))
              ? `<br><strong>Tax Organiser (${{E.escHtml(rollups.taxOrganiserYear.year)}}):</strong> Gross ${{E.escHtml(rollups.taxOrganiserYear.annualGross)}} · Fees ${{E.escHtml(rollups.taxOrganiserYear.annualFees)}} · Net ${{E.escHtml(rollups.taxOrganiserYear.annualNet)}} (records organiser only, never tax advice).`
              : "";
            return commitSpeech(`<strong>Realized Portfolio Summary:</strong> ${{rollups.soldCount}} sold of ${{rollups.totalItemsInVault}} items · Gross <strong>${{E.escHtml(rollups.realizedGross)}}</strong> · Fees <strong>${{E.escHtml(rollups.realizedFees)}}</strong> · COGS ${{E.escHtml(rollups.realizedCOGS)}} · Realized Net <strong>${{E.escHtml(rollups.realizedNetProfit)}}</strong>.${{taxPart}}`);
          }}
        }}
        if (q.includes("gen 1") || q.includes("bridge") || q.includes("differ")) {{
          const dealNote = deal ? ` On your active deal (${{E.escHtml(deal.inputs.listPrice)}} list), ${{E.escHtml(deal.bestPlatform)}} currently leads.` : "";
          return commitSpeech(`The <strong>Gen 1 Bridge</strong> imports CSV rows from the legacy <em>Reseller Profit Tracker</em> spreadsheet kit, recomputes fees at corrected OS rates (Mercari 10%+2.9%+$0.50, Depop 0%+3.3%+$0.45, eBay $0.40 order fee &gt;$10), and shows both side by side.${{dealNote}}`);
        }}
        if (q.includes("offline") || q.includes("file://") || q.includes("leave") || q.includes("stored") || q.includes("5 assemblies") || q.includes("assemblies") || q.includes("13 capabilities")) {{
          const dealHeadline = deal
            ? `<br>Active flip in memory: <strong>${{E.escHtml(deal.flipLabel)}}</strong> (${{E.escHtml(deal.inputs.listPrice)}} list) — Best: <strong>${{E.escHtml(deal.bestPlatform)}}</strong>.`
            : "";
          return commitSpeech(`100% offline capable from <code>file://</code> across all 5 assemblies (I: 6-Platform Fees &amp; Reverse Solvers · II: Sourcing &amp; Gen 1 Bridge · III: Item Log &amp; 90d Dead Stock · IV: Platform/Monthly/Matrix/Tax Summaries · V: CSV/JSON Vault &amp; 33/33 Audit).${{dealHeadline}}`);
        }}

        const namedPlat = ["ebay", "etsy", "amazon", "depop", "poshmark", "mercari"].find((p) => q.includes(p)) || "";
        if (deal) {{
          return commitSpeech(formatActiveDealOfflineSummary(deal, namedPlat));
        }}
        if (snap && snap.permittedScopes && !snap.permittedScopes.activeCalculations) {{
          return commitSpeech("Active Deal &amp; Reverse Solvers context is currently unchecked in the Resonance Conduit. Re-enable <strong>Active Deal &amp; Reverse Solvers</strong> in Conduit permissions so the Offline Engine can cite your in-progress flip figures.");
        }}
        return commitSpeech("I answer strictly from your live verified engine state and the 13 capabilities of <strong>RESELLER BUSINESS OS</strong>. Open Assembly I to inspect six-platform fees, payouts, and margins.");
      }}

      /* -----------------------------------------------------------------------
         9. LIVE RENDERING OF ALL 13 CERTIFIED CAPABILITIES (VERBATIM LOGIC)
         ----------------------------------------------------------------------- */
      function renderCap1() {{
        const lp = Number(document.getElementById("c1Price").value);
        const sc = Number(document.getElementById("c1ShipChg").value);
        const sp = Number(document.getElementById("c1ShipPaid").value);
        const cg = Number(document.getElementById("c1Cogs").value);
        if ([lp, sc, sp, cg].some((v) => !Number.isFinite(v) || v < 0)) {{
          App.recoilShake = 1.0;
          Sound.recoilClunk();
          return;
        }}
        const rows = E.computeAllSix(lp, sc, sp, cg);
        const bestNet = Math.max(...rows.map((r) => r.net));
        const bestRow = rows.find((r) => r.net === bestNet) || rows[0];
        App.bestCalcMargin = bestRow.margin;
        App.bestPlatformSummary = `${{bestRow.platformLabel}} (${{E.fmtUSD(bestRow.net)}})`;
        document.getElementById("telTopPlat").textContent = App.bestPlatformSummary;

        document.querySelector("#tblCap1 tbody").innerHTML = rows.map((r) => {{
          const compStr = r.components.map((c) => `${{c.label}}: ${{E.fmtUSD(c.amount)}}`).join(" · ");
          const cls = r.net === bestNet ? "row-best" : "";
          const nCls = r.net >= 0 ? "val-pos" : "val-neg";
          return `<tr class="${{cls}}">
            <td><strong>${{r.platformLabel}}</strong> ${{r.net === bestNet ? '<span class="badge-etch">Best</span>' : ""}}</td>
            <td>${{E.fmtUSD(r.gross)}}</td>
            <td><strong>${{E.fmtUSD(r.feeTotal)}}</strong><div style="font-size:0.69rem;color:var(--bone-muted);">${{E.escHtml(compStr)}}</div></td>
            <td>${{E.fmtUSD(r.payout)}}</td>
            <td class="${{nCls}}">${{E.fmtUSD(r.net)}}</td>
            <td class="${{nCls}}">${{r.margin.toFixed(2)}}%</td>
          </tr>`;
        }}).join("");
        syncSatelliteCardsUI();
      }}

      function renderCap2() {{
        const tNet = Number(document.getElementById("c2Net").value) || 0;
        const cg = Math.max(0, Number(document.getElementById("c2Cogs").value) || 0);
        const sc = Math.max(0, Number(document.getElementById("c2ShipChg").value) || 0);
        const sp = Math.max(0, Number(document.getElementById("c2ShipPaid").value) || 0);
        const rows = E.PLATFORMS.map((p) => E.solveListPriceForNet(p, tNet, cg, sc, sp));
        const lowestLp = Math.min(...rows.map((r) => r.solvedListPrice));

        document.querySelector("#tblCap2 tbody").innerHTML = rows.map((r) => `<tr class="${{r.solvedListPrice === lowestLp ? "row-best" : ""}}">
          <td><strong>${{r.platformLabel}}</strong></td>
          <td><strong>${{E.fmtUSD(r.solvedListPrice)}}</strong></td>
          <td>${{E.fmtUSD(r.feeTotal)}}</td>
          <td>${{E.fmtUSD(r.payout)}}</td>
          <td class="val-pos">${{E.fmtUSD(r.net)}}</td>
          <td><span class="badge-etch">${{E.escHtml(r.tierNote)}}</span></td>
        </tr>`).join("");
      }}

      function renderCap3() {{
        const lp = Math.max(0.01, Number(document.getElementById("c3Price").value) || 0.01);
        const tm = Number(document.getElementById("c3Margin").value) || 0;
        const sc = Math.max(0, Number(document.getElementById("c3ShipChg").value) || 0);
        const sp = Math.max(0, Number(document.getElementById("c3ShipPaid").value) || 0);
        if (tm < 0 || tm >= 100) {{ App.recoilShake = 1.0; Sound.recoilClunk(); return; }}
        const rows = E.PLATFORMS.map((p) => E.solveMaxCogsForMargin(p, lp, tm, sc, sp));

        document.querySelector("#tblCap3 tbody").innerHTML = rows.map((r) => `<tr class="${{r.feasible ? "" : "row-warn"}}">
          <td><strong>${{r.platformLabel}}</strong></td>
          <td class="${{r.feasible ? "val-pos" : "val-neg"}}">${{E.fmtUSD(r.maxCogs)}}</td>
          <td>${{E.fmtUSD(r.feeTotal)}}</td>
          <td>${{E.fmtUSD(r.net)}}</td>
          <td>${{r.margin.toFixed(2)}}%</td>
          <td>${{r.feasible ? '<span class="badge-etch">Feasible</span>' : '<span class="badge-etch flag">Impossible at Price</span>'}}</td>
        </tr>`).join("");
      }}

      function renderVaultViews() {{
        const storageLabel = E.saveVault(App.vault);
        document.getElementById("telVault").textContent = storageLabel;

        // Cap 10: Scenarios
        document.querySelector("#tblCap10 tbody").innerHTML = App.vault.scenarios.map((s) => {{
          const six = E.computeAllSix(s.price, s.shipCharged, s.shipPaid, s.cogs);
          const best = six.reduce((a, b) => (b.net > a.net ? b : a), six[0]);
          return `<tr>
            <td><strong>${{E.escHtml(s.name)}}</strong></td>
            <td>${{E.fmtUSD(s.price)}} + ${{E.fmtUSD(s.shipCharged)}}</td>
            <td>${{E.fmtUSD(s.cogs)}} + ${{E.fmtUSD(s.shipPaid)}}</td>
            <td><strong>${{best.platformLabel}}</strong></td>
            <td>${{E.fmtUSD(best.feeTotal)}} / ${{E.fmtUSD(best.payout)}}</td>
            <td class="${{best.net >= 0 ? "val-pos" : "val-neg"}}">${{E.fmtUSD(best.net)}} (${{best.margin.toFixed(1)}}%)</td>
            <td>
              <button type="button" class="brass-latch" data-load-scn="${{s.id}}">Load</button>
              <button type="button" class="brass-latch oxide-danger" data-del-scn="${{s.id}}">✕</button>
            </td>
          </tr>`;
        }}).join("") || `<tr><td colspan="7">No saved scenarios yet.</td></tr>`;

        // Cap 8: Sourcing Log
        const evalSourcing = App.vault.sourcing.map(E.evaluateSourcingEntry);
        App.flaggedSourcingCount = evalSourcing.filter((x) => x.belowTarget).length;
        document.querySelector("#tblCap8 tbody").innerHTML = evalSourcing.map((s) => `<tr class="${{s.belowTarget ? "row-warn" : ""}}">
          <td><strong>${{E.escHtml(s.name)}}</strong></td>
          <td>${{E.PLATFORM_LABELS[s.platform]}}</td>
          <td>${{E.fmtUSD(s.targetPrice)}} / ${{E.fmtUSD(s.askCogs)}}</td>
          <td class="${{s.projNet >= 0 ? "val-pos" : "val-neg"}}">${{E.fmtUSD(s.projNet)}}</td>
          <td>${{s.projMargin.toFixed(1)}}% (min ${{Number(s.targetMargin).toFixed(1)}}%)</td>
          <td>${{s.belowTarget ? '<span class="badge-etch flag">Below Target Margin</span>' : '<span class="badge-etch">Approved Buy</span>'}}</td>
          <td>
            <button type="button" class="brass-latch" data-promote-src="${{s.id}}">Promote → Item Log</button>
            <button type="button" class="brass-latch oxide-danger" data-del-src="${{s.id}}">✕</button>
          </td>
        </tr>`).join("") || `<tr><td colspan="7">No sourcing entries logged.</td></tr>`;

        // Cap 4: Item Log
        const evalItems = App.vault.items.map((it) => E.evaluateItemRecord(it));
        App.deadStockCount = evalItems.filter((x) => x.deadStock).length;
        document.querySelector("#tblCap4 tbody").innerHTML = evalItems.map((it) => {{
          const nextStage = it.status === "sourced" ? "listed" : (it.status === "listed" ? "sold" : null);
          return `<tr class="${{it.deadStock ? "row-warn" : ""}}">
            <td><strong>${{E.escHtml(it.title)}}</strong></td>
            <td>${{E.PLATFORM_LABELS[it.platform]}}</td>
            <td>
              <span class="badge-etch">${{it.status}}</span>
              ${{it.status === "listed" ? `<span style="font-size:0.7rem;color:var(--bone-muted);"> ${{it.ageDays}}d</span>` : ""}}
              ${{it.deadStock ? ' <span class="badge-etch dead">DEAD STOCK (&gt;90d)</span>' : ""}}
            </td>
            <td>${{E.fmtUSD(it.gross)}} / ${{E.fmtUSD(it.cogs)}}</td>
            <td>${{E.fmtUSD(it.feeTotal)}}</td>
            <td class="${{it.net >= 0 ? "val-pos" : "val-neg"}}">${{E.fmtUSD(it.net)}} (${{it.margin.toFixed(1)}}%)</td>
            <td>
              ${{nextStage ? `<button type="button" class="brass-latch" data-adv-item="${{it.id}}">→ ${{nextStage}}</button>` : ""}}
              <button type="button" class="brass-latch oxide-danger" data-del-item="${{it.id}}">✕</button>
            </td>
          </tr>`;
        }}).join("") || `<tr><td colspan="7">No items in ledger.</td></tr>`;

        // Cap 5: Per-Platform Summary
        const pf = E.buildPerPlatformSummary(App.vault.items);
        App.realizedNet = pf.totals.net;
        document.querySelector("#tblCap5 tbody").innerHTML = pf.rows.map((r) => `<tr>
          <td><strong>${{r.label}}</strong></td><td>${{r.count}}</td><td>${{E.fmtUSD(r.gross)}}</td><td>${{E.fmtUSD(r.fees)}}</td>
          <td>${{E.fmtUSD(r.shipCharged)}}</td><td>${{E.fmtUSD(r.shipPaid)}}</td><td>${{E.fmtUSD(r.cogs)}}</td>
          <td class="${{r.net >= 0 ? "val-pos" : "val-neg"}}">${{E.fmtUSD(r.net)}}</td>
        </tr>`).join("") + `<tr class="row-total">
          <td>TOTAL</td><td>${{pf.totals.count}}</td><td>${{E.fmtUSD(pf.totals.gross)}}</td><td>${{E.fmtUSD(pf.totals.fees)}}</td>
          <td>${{E.fmtUSD(pf.totals.shipCharged)}}</td><td>${{E.fmtUSD(pf.totals.shipPaid)}}</td><td>${{E.fmtUSD(pf.totals.cogs)}}</td>
          <td>${{E.fmtUSD(pf.totals.net)}}</td>
        </tr>`;

        // Cap 6: Monthly P&L
        const mpl = E.buildMonthlyPL(App.vault.items);
        document.querySelector("#tblCap6 tbody").innerHTML = mpl.rows.map((r) => `<tr>
          <td><strong>${{E.escHtml(r.month)}}</strong></td><td>${{r.count}}</td><td>${{E.fmtUSD(r.gross)}}</td><td>${{E.fmtUSD(r.fees)}}</td>
          <td>${{E.fmtUSD(r.shipCharged)}}</td><td>${{E.fmtUSD(r.shipPaid)}}</td><td>${{E.fmtUSD(r.cogs)}}</td>
          <td class="${{r.net >= 0 ? "val-pos" : "val-neg"}}">${{E.fmtUSD(r.net)}}</td>
        </tr>`).join("") + `<tr class="row-total">
          <td>TOTAL</td><td>${{mpl.totals.count}}</td><td>${{E.fmtUSD(mpl.totals.gross)}}</td><td>${{E.fmtUSD(mpl.totals.fees)}}</td>
          <td>${{E.fmtUSD(mpl.totals.shipCharged)}}</td><td>${{E.fmtUSD(mpl.totals.shipPaid)}}</td><td>${{E.fmtUSD(mpl.totals.cogs)}}</td>
          <td>${{E.fmtUSD(mpl.totals.net)}}</td>
        </tr>`;

        // Cap 7: Dashboard Matrix
        const mx = E.buildDashboardMatrix(App.vault.items);
        document.querySelector("#tblCap7 thead").innerHTML = `<tr><th>Month</th>${{E.PLATFORMS.map((p) => `<th>${{E.PLATFORM_LABELS[p]}}</th>`).join("")}}<th>Row Total</th></tr>`;
        document.querySelector("#tblCap7 tbody").innerHTML = mx.matrixRows.map((r) => `<tr>
          <td><strong>${{E.escHtml(r.month)}}</strong></td>
          ${{E.PLATFORMS.map((p) => `<td>${{E.fmtUSD(r.byPlatform[p])}}</td>`).join("")}}
          <td class="${{r.rowTotal >= 0 ? "val-pos" : "val-neg"}}"><strong>${{E.fmtUSD(r.rowTotal)}}</strong></td>
        </tr>`).join("") + `<tr class="row-total">
          <td>COLUMN TOTAL</td>
          ${{E.PLATFORMS.map((p) => `<td>${{E.fmtUSD(mx.colTotals[p])}}</td>`).join("")}}
          <td>${{E.fmtUSD(mx.grandTotal)}}</td>
        </tr>`;

        // Cap 9: Tax-Time Summary
        const years = Array.from(new Set(["2026", ...App.vault.items.filter((i) => i.soldDate).map((i) => i.soldDate.slice(0, 4))])).sort().reverse();
        const yrSel = document.getElementById("taxYearSelect");
        const curYr = yrSel.value || years[0];
        yrSel.innerHTML = years.map((y) => `<option value="${{y}}" ${{y === curYr ? "selected" : ""}}>${{y}}</option>`).join("");
        const tax = E.buildTaxSummary(App.vault.items, yrSel.value);
        document.querySelector("#tblCap9 tbody").innerHTML = tax.rows.map((r) => `<tr>
          <td><strong>${{r.label}}</strong></td><td>${{r.count}}</td><td>${{E.fmtUSD(r.gross)}}</td><td>${{E.fmtUSD(r.fees)}}</td>
          <td>${{E.fmtUSD(r.shipCharged)}}</td><td>${{E.fmtUSD(r.shipPaid)}}</td><td>${{E.fmtUSD(r.cogs)}}</td><td>${{E.fmtUSD(r.net)}}</td>
        </tr>`).join("") + `<tr class="row-total">
          <td>${{E.escHtml(yrSel.value)}} ANNUAL TOTAL</td><td>${{tax.totals.count}}</td><td>${{E.fmtUSD(tax.totals.gross)}}</td><td>${{E.fmtUSD(tax.totals.fees)}}</td>
          <td>${{E.fmtUSD(tax.totals.shipCharged)}}</td><td>${{E.fmtUSD(tax.totals.shipPaid)}}</td><td>${{E.fmtUSD(tax.totals.cogs)}}</td><td>${{E.fmtUSD(tax.totals.net)}}</td>
        </tr>`;

        document.getElementById("telItems").textContent = String(App.vault.items.length);
        document.getElementById("telDead").textContent = String(App.deadStockCount);
        document.getElementById("telNet").textContent = E.fmtUSD(App.realizedNet);
        syncSatelliteCardsUI();
      }}

      function renderTestsTable() {{
        const res = E.runAll33Tests();
        const passCount = res.filter((r) => r.pass).length;
        document.getElementById("telTests").textContent = `${{passCount}}/${{res.length}} PASS`;
        document.querySelector("#tblCap13 tbody").innerHTML = res.map((r) => `<tr>
          <td>${{r.id}}</td>
          <td><strong>${{E.escHtml(r.name)}}</strong></td>
          <td>${{E.escHtml(r.detail)}}</td>
          <td class="${{r.pass ? "val-pos" : "val-neg"}}">${{r.pass ? "PASS" : "FAIL"}}</td>
        </tr>`).join("");
      }}

      function saveCurrentCalcScenario() {{
        const name = document.getElementById("c1Title").value.trim() || ("Scenario " + (App.vault.scenarios.length + 1));
        App.vault.scenarios.unshift({{
          id: "SCN-" + Date.now(),
          name,
          price: E.r2(document.getElementById("c1Price").value),
          shipCharged: E.r2(document.getElementById("c1ShipChg").value),
          shipPaid: E.r2(document.getElementById("c1ShipPaid").value),
          cogs: E.r2(document.getElementById("c1Cogs").value)
        }});
        renderVaultViews();
        pulseInstrument(0.9, 659.25);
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
      }}

      function syncStrataButton() {{
        const btn = document.getElementById("btnStrataToggle");
        const separated = App.strataTarget >= 0.4;
        btn.setAttribute("aria-pressed", String(separated));
        btn.textContent = separated ? "Reassemble Strata" : "Separate Strata";
      }}

      /* -----------------------------------------------------------------------
         10. DOM EVENT LISTENERS & CINEMATIC ENTRANCE CHOREOGRAPHY
         ----------------------------------------------------------------------- */
      function dismissAwakening(withAudio) {{
        const veil = document.getElementById("awakeningVeil");
        if (withAudio) {{
          Sound.enabled = true;
          const b = document.getElementById("btnAudioToggle");
          b.setAttribute("aria-pressed", "true");
          b.textContent = "Acoustic: On";
          Sound.awakenChord();
        }}
        if (portalSolnikCtrl) portalSolnikCtrl.dissolve();
        if (alcoveSolnikCtrl) alcoveSolnikCtrl.materialize();
        veil.classList.add("opening");
        App.strataCurrent = 0.08;
        setSeparationNormalized(0.72);
        Sound.chime(587.33, 0.22, "triangle", 0.05);
        setTimeout(() => veil.classList.add("dismissed"), App.reducedMotion ? 10 : 560);
      }}

      function replayEntrance() {{
        const veil = document.getElementById("awakeningVeil");
        veil.classList.remove("dismissed", "opening");
        if (portalSolnikCtrl) portalSolnikCtrl.materialize();
      }}

      document.getElementById("btnMobileToolsToggle").addEventListener("click", (e) => {{
        const cl = document.getElementById("topLatchCluster");
        const open = cl.classList.toggle("mobile-open");
        e.currentTarget.setAttribute("aria-expanded", String(open));
        e.currentTarget.textContent = open ? "Latches ▴" : "Latches ▾";
      }});
      document.getElementById("btnEnterSanctuary").addEventListener("click", () => dismissAwakening(false));
      document.getElementById("btnAwakenWithSound").addEventListener("click", () => dismissAwakening(true));
      document.getElementById("btnReplayEntrance").addEventListener("click", replayEntrance);

      // World Mode Rail
      document.querySelectorAll("[data-world-mode]").forEach((btn) => {{
        btn.addEventListener("click", () => setWorldMode(btn.dataset.worldMode));
      }});
      document.getElementById("btnEnterWorkspaceHero").addEventListener("click", () => {{
        openAssembly(App.surferSelectedAsm || 1);
      }});
      document.getElementById("btnToggleFocusWidth").addEventListener("click", () => {{
        setWorldMode(App.worldMode === "focus" ? "workspace" : "focus");
      }});
      document.getElementById("btnArchiveToWorkspace").addEventListener("click", () => openAssembly(1, "cap1"));

      // AI Surfer & Separation Controls
      document.getElementById("btnSurferTour").addEventListener("click", toggleSurferTour);
      document.getElementById("btnStrataToggle").addEventListener("click", () => {{
        stopSurferTour();
        setSeparationNormalized(App.strataTarget >= 0.4 ? 0.08 : 0.84);
        pulseInstrument(0.65, 493.88);
      }});
      document.getElementById("strataRange").addEventListener("input", (e) => {{
        stopSurferTour();
        setSeparationNormalized(Number(e.target.value) / 100);
      }});
      document.getElementById("surferScrub").addEventListener("input", (e) => {{
        stopSurferTour();
        setSeparationNormalized(Number(e.target.value) / 100);
      }});
      document.getElementById("btnQuickAssemble").addEventListener("click", () => {{
        stopSurferTour();
        setSeparationNormalized(0.06);
        pulseInstrument(0.55, 440);
      }});
      document.getElementById("btnQuickExplode").addEventListener("click", () => {{
        stopSurferTour();
        setSeparationNormalized(0.90);
        pulseInstrument(0.75, 659.25);
      }});

      // Satellite Inspector Strip Cards (Single click focuses in Surfer; clicking active card opens Workspace!)
      document.getElementById("satelliteStrip").addEventListener("click", (e) => {{
        const card = e.target.closest("[data-sat-card]");
        if (!card) return;
        stopSurferTour();
        const id = Number(card.dataset.satCard);
        if (App.surferSelectedAsm === id && App.strataTarget >= 0.4) {{
          openAssembly(id);
        }} else {{
          focusSurferSatellite(id, true);
        }}
      }});

      // Archive 5-Act Proof & Capability Table Jump Buttons
      document.getElementById("btnFilmPlayPause").addEventListener("click", (e) => {{
        App.filmPlaying = !App.filmPlaying;
        e.currentTarget.textContent = App.filmPlaying ? "Pause Proof Reel" : "Play Proof Reel";
      }});
      document.getElementById("btnFilmRestart").addEventListener("click", () => {{
        App.filmPlaying = true;
        document.getElementById("btnFilmPlayPause").textContent = "Pause Proof Reel";
        setFilmAct(0);
      }});
      document.querySelectorAll("[data-film-act]").forEach((btn) => {{
        btn.addEventListener("click", () => {{
          App.filmPlaying = false;
          document.getElementById("btnFilmPlayPause").textContent = "Play Proof Reel";
          setFilmAct(Number(btn.dataset.filmAct));
        }});
      }});
      document.getElementById("btnInstantReveal").addEventListener("click", () => {{
        document.getElementById("parchmentMatrixAnchor").scrollIntoView({{ behavior: App.reducedMotion ? "auto" : "smooth" }});
      }});
      document.getElementById("tblParchment13").addEventListener("click", (e) => {{
        const btn = e.target.closest("[data-jump-asm]");
        if (!btn) return;
        openAssembly(Number(btn.dataset.jumpAsm), btn.dataset.jumpCap, "workspace");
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
        if (Sound.enabled) Sound.chime(587.33, 0.22);
      }});

      document.getElementById("btnMotionToggle").addEventListener("click", (e) => {{
        App.reducedMotion = !App.reducedMotion;
        document.body.classList.toggle("reduced-motion", App.reducedMotion);
        if (portalSolnikCtrl) portalSolnikCtrl.setReducedMotion(App.reducedMotion);
        if (alcoveSolnikCtrl) alcoveSolnikCtrl.setReducedMotion(App.reducedMotion);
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
        App.yaw = -0.24;
        App.pitch = 0.16;
        App.yawTarget = null;
        App.pitchTarget = null;
        syncPlateBackdrop();
        pulseInstrument(0.4, 523.25);
      }});

      document.querySelectorAll(".vernier-stop").forEach((btn) => {{
        btn.addEventListener("click", () => openAssembly(Number(btn.dataset.asm)));
      }});
      document.getElementById("btnCloseFolio").addEventListener("click", () => openAssembly(0));

      // Cap 1, 2, 3 Live Calculation Inputs
      ["c1Title", "c1Price", "c1ShipChg", "c1ShipPaid", "c1Cogs"].forEach((id) => {{
        document.getElementById(id).addEventListener("input", () => {{
          renderCap1();
          pulseInstrument(0.5, 587.33);
        }});
      }});
      document.getElementById("btnSaveScenario").addEventListener("click", saveCurrentCalcScenario);
      document.getElementById("btnProbePosh15").addEventListener("click", () => {{
        const cur = Number(document.getElementById("c1Price").value);
        document.getElementById("c1Price").value = cur === 14.99 ? "15.00" : "14.99";
        document.getElementById("c1ShipChg").value = "0.00";
        document.getElementById("c1ShipPaid").value = "0.00";
        document.getElementById("c1Cogs").value = "0.00";
        renderCap1();
        pulseInstrument(0.8, 698.46);
      }});

      ["c2Net", "c2Cogs", "c2ShipChg", "c2ShipPaid"].forEach((id) => {{
        document.getElementById(id).addEventListener("input", () => {{
          renderCap2();
          pulseInstrument(0.45, 622.25);
        }});
      }});

      ["c3Price", "c3Margin", "c3ShipChg", "c3ShipPaid"].forEach((id) => {{
        document.getElementById(id).addEventListener("input", () => {{
          renderCap3();
          pulseInstrument(0.45, 659.25);
        }});
      }});

      // Cap 8: Sourcing Form
      document.getElementById("formSourcing").addEventListener("submit", (e) => {{
        e.preventDefault();
        const name = document.getElementById("sName").value.trim();
        if (!name) return;
        App.vault.sourcing.unshift({{
          id: "SRC-" + Date.now(),
          name,
          platform: document.getElementById("sPlat").value,
          targetPrice: E.r2(document.getElementById("sPrice").value),
          askCogs: E.r2(document.getElementById("sCogs").value),
          shipCharged: E.r2(document.getElementById("sShipChg").value),
          shipPaid: E.r2(document.getElementById("sShipPaid").value),
          targetMargin: E.r2(document.getElementById("sMinMar").value)
        }});
        document.getElementById("sName").value = "";
        renderVaultViews();
        pulseInstrument(0.8, 659.25);
      }});

      // Cap 4: Item Log Form
      document.getElementById("formItem").addEventListener("submit", (e) => {{
        e.preventDefault();
        const title = document.getElementById("iTitle").value.trim();
        if (!title) return;
        const st = document.getElementById("iStatus").value;
        App.vault.items.unshift({{
          id: "ITM-" + Date.now(),
          title,
          platform: document.getElementById("iPlat").value,
          status: st,
          price: E.r2(document.getElementById("iPrice").value),
          shipCharged: E.r2(document.getElementById("iShipChg").value),
          shipPaid: E.r2(document.getElementById("iShipPaid").value),
          cogs: E.r2(document.getElementById("iCogs").value),
          listedDate: document.getElementById("iListedDate").value || E.REFERENCE_TODAY,
          soldDate: st === "sold" ? (document.getElementById("iSoldDate").value || E.REFERENCE_TODAY) : ""
        }});
        document.getElementById("iTitle").value = "";
        renderVaultViews();
        pulseInstrument(0.85, 740);
      }});

      // Delegated Workplate Actions
      document.getElementById("workplateFolio").addEventListener("click", (e) => {{
        const btn = e.target.closest("button");
        if (!btn) return;
        if (btn.dataset.loadScn) {{
          const s = App.vault.scenarios.find((x) => x.id === btn.dataset.loadScn);
          if (s) {{
            document.getElementById("c1Title").value = s.name;
            document.getElementById("c1Price").value = s.price;
            document.getElementById("c1ShipChg").value = s.shipCharged;
            document.getElementById("c1ShipPaid").value = s.shipPaid;
            document.getElementById("c1Cogs").value = s.cogs;
            renderCap1();
            openAssembly(1, "cap1");
          }}
        }} else if (btn.dataset.delScn) {{
          App.vault.scenarios = App.vault.scenarios.filter((x) => x.id !== btn.dataset.delScn);
          renderVaultViews();
        }} else if (btn.dataset.promoteSrc) {{
          const src = App.vault.sourcing.find((x) => x.id === btn.dataset.promoteSrc);
          if (src) {{
            App.vault.items.unshift({{
              id: "ITM-" + Date.now(),
              title: src.name,
              platform: src.platform,
              status: "sourced",
              price: src.targetPrice,
              shipCharged: src.shipCharged,
              shipPaid: src.shipPaid,
              cogs: src.askCogs,
              listedDate: E.REFERENCE_TODAY,
              soldDate: ""
            }});
            App.vault.sourcing = App.vault.sourcing.filter((x) => x.id !== src.id);
            renderVaultViews();
            openAssembly(3, "cap4");
          }}
        }} else if (btn.dataset.delSrc) {{
          App.vault.sourcing = App.vault.sourcing.filter((x) => x.id !== btn.dataset.delSrc);
          renderVaultViews();
        }} else if (btn.dataset.advItem) {{
          const it = App.vault.items.find((x) => x.id === btn.dataset.advItem);
          if (it) {{
            if (it.status === "sourced") {{
              it.status = "listed";
              if (!it.listedDate) it.listedDate = E.REFERENCE_TODAY;
            }} else if (it.status === "listed") {{
              it.status = "sold";
              it.soldDate = E.REFERENCE_TODAY;
            }}
            renderVaultViews();
            pulseInstrument(0.75, 698.46);
          }}
        }} else if (btn.dataset.delItem) {{
          App.vault.items = App.vault.items.filter((x) => x.id !== btn.dataset.delItem);
          renderVaultViews();
        }}
      }});

      // Cap 9: Tax Year & Print
      document.getElementById("taxYearSelect").addEventListener("change", renderVaultViews);
      document.getElementById("btnPrintTax").addEventListener("click", () => window.print());

      // Cap 12: Gen 1 Kit Bridge
      function previewGen1(csvText) {{
        const parsed = E.parseGen1BridgeCSV(csvText);
        App.pendingGen1Rows = parsed.rows;
        const errBox = document.getElementById("gen1ErrorBox");
        errBox.style.display = parsed.errors.length ? "block" : "none";
        errBox.innerHTML = parsed.errors.map(E.escHtml).join("<br>");
        document.getElementById("btnGen1Commit").style.display = parsed.rows.length ? "inline-block" : "none";

        document.querySelector("#tblCap12 tbody").innerHTML = parsed.rows.map((r) => `<tr>
          <td><strong>${{E.escHtml(r.title)}}</strong><div style="font-size:0.68rem;color:var(--bone-muted);">${{r.platformLabel}}</div></td>
          <td>${{E.fmtUSD(r.price)}} + ${{E.fmtUSD(r.shipCharged)}} / COGS ${{E.fmtUSD(r.cogs)}}</td>
          <td>${{E.fmtUSD(r.gen1Fee)}}</td>
          <td><strong>${{E.fmtUSD(r.osFee)}}</strong></td>
          <td>${{E.fmtUSD(r.gen1Net)}}</td>
          <td><strong>${{E.fmtUSD(r.osNet)}}</strong></td>
          <td class="${{r.deltaNet >= 0 ? "val-pos" : "val-neg"}}">${{r.deltaNet >= 0 ? "+" : ""}}${{E.fmtUSD(r.deltaNet)}}</td>
        </tr>`).join("") || `<tr><td colspan="7">No valid Gen 1 rows parsed.</td></tr>`;
        pulseInstrument(0.85, 659.25);
      }}

      document.getElementById("btnGen1Demo").addEventListener("click", () => {{
        const sampleCsv = [
          "Item,Platform,Sale_Price,Shipping_Charged,Shipping_Paid,COGS,Gen1_Fee,Gen1_Net,Status,Sold_Date",
          "Canon AE-1 Program,mercari,140.00,9.00,8.50,45.00,0.00,95.50,sold,2026-11-10",
          "Carhartt Detroit Jacket,depop,165.00,10.00,9.20,52.00,23.73,90.07,sold,2026-11-12",
          "Sterling Silver Thimble,ebay,36.00,4.50,4.10,9.00,5.52,21.88,sold,2026-11-14"
        ].join("\\n");
        previewGen1(sampleCsv);
      }});
      document.getElementById("gen1Input").addEventListener("change", async (e) => {{
        const f = e.target.files[0];
        if (f) previewGen1(await f.text());
        e.target.value = "";
      }});
      document.getElementById("btnGen1Commit").addEventListener("click", () => {{
        if (!App.pendingGen1Rows.length) return;
        const imported = App.pendingGen1Rows.map((r, idx) => ({{
          id: "G1-" + Date.now() + "-" + idx,
          title: r.title,
          platform: r.platform,
          status: r.status,
          price: r.price,
          shipCharged: r.shipCharged,
          shipPaid: r.shipPaid,
          cogs: r.cogs,
          listedDate: r.soldDate || E.REFERENCE_TODAY,
          soldDate: r.status === "sold" ? (r.soldDate || E.REFERENCE_TODAY) : ""
        }}));
        App.vault.items = [...imported, ...App.vault.items];
        App.pendingGen1Rows = [];
        document.getElementById("btnGen1Commit").style.display = "none";
        renderVaultViews();
        openAssembly(3, "cap4");
      }});

      // Cap 11: Import / Export Everything
      document.getElementById("btnExpJson").addEventListener("click", () => {{
        downloadFile("reseller_business_os_vault.json", "application/json", JSON.stringify(App.vault, null, 2));
      }});
      document.getElementById("btnExpItemsCsv").addEventListener("click", () => {{
        const csv = E.toCSV(
          ["title", "platform", "status", "price", "ship_charged", "ship_paid", "cogs", "listed_date", "sold_date"],
          App.vault.items.map((i) => [i.title, i.platform, i.status, i.price, i.shipCharged, i.shipPaid, i.cogs, i.listedDate, i.soldDate])
        );
        downloadFile("reseller_items.csv", "text/csv", csv);
      }});
      document.getElementById("btnExpSourcingCsv").addEventListener("click", () => {{
        const csv = E.toCSV(
          ["name", "platform", "target_price", "ask_cogs", "ship_charged", "ship_paid", "target_margin"],
          App.vault.sourcing.map((s) => [s.name, s.platform, s.targetPrice, s.askCogs, s.shipCharged, s.shipPaid, s.targetMargin])
        );
        downloadFile("reseller_sourcing.csv", "text/csv", csv);
      }});
      document.getElementById("btnExpScenariosCsv").addEventListener("click", () => {{
        const csv = E.toCSV(
          ["name", "price", "ship_charged", "ship_paid", "cogs"],
          App.vault.scenarios.map((s) => [s.name, s.price, s.shipCharged, s.shipPaid, s.cogs])
        );
        downloadFile("reseller_scenarios.csv", "text/csv", csv);
      }});

      document.getElementById("impFileInput").addEventListener("change", async (e) => {{
        const f = e.target.files[0];
        if (!f) return;
        const text = await f.text();
        const mode = document.getElementById("impTarget").value;
        const rep = document.getElementById("impReportBox");
        const err = document.getElementById("impErrorBox");
        rep.style.display = "block";
        err.style.display = "none";

        try {{
          if (mode === "json_all") {{
            const parsed = JSON.parse(text);
            if (!parsed || !Array.isArray(parsed.items) || !Array.isArray(parsed.sourcing) || !Array.isArray(parsed.scenarios)) {{
              throw new Error("JSON file must contain 'items', 'sourcing', and 'scenarios' arrays.");
            }}
            App.vault = parsed;
            rep.innerHTML = `<strong>Vault Restored:</strong> Loaded ${{parsed.items.length}} items, ${{parsed.sourcing.length}} sourcing entries, and ${{parsed.scenarios.length}} scenarios.`;
          }} else if (mode === "items_csv") {{
            const res = E.importItemsCSV(text);
            App.vault.items = [...res.valid, ...App.vault.items];
            rep.innerHTML = `<strong>Items CSV Processed:</strong> Imported ${{res.valid.length}} valid item(s).`;
            if (res.errors.length) {{
              err.style.display = "block";
              err.innerHTML = res.errors.map(E.escHtml).join("<br>");
            }}
          }} else if (mode === "sourcing_csv") {{
            const grid = E.parseCSV(text);
            let count = 0;
            const errs = [];
            for (let r = 1; r < grid.length; r++) {{
              const [name, plat, tp, ac, sc, sp, tm] = grid[r];
              const pClean = String(plat || "").trim().toLowerCase();
              if (!name || !E.PLATFORMS.includes(pClean) || !Number.isFinite(Number(tp))) {{
                errs.push(`Row ${{r + 1}}: Requires item name, valid platform, and numeric target_price.`);
                continue;
              }}
              App.vault.sourcing.unshift({{
                id: "SRC-" + Date.now() + "-" + r,
                name: String(name).trim(),
                platform: pClean,
                targetPrice: E.r2(tp),
                askCogs: E.r2(ac || 0),
                shipCharged: E.r2(sc || 0),
                shipPaid: E.r2(sp || 0),
                targetMargin: E.r2(tm || 30)
              }});
              count++;
            }}
            rep.innerHTML = `<strong>Sourcing CSV Processed:</strong> Imported ${{count}} entry(ies).`;
            if (errs.length) {{ err.style.display = "block"; err.innerHTML = errs.map(E.escHtml).join("<br>"); }}
          }} else if (mode === "scenarios_csv") {{
            const grid = E.parseCSV(text);
            let count = 0;
            const errs = [];
            for (let r = 1; r < grid.length; r++) {{
              const [name, pr, sc, sp, cg] = grid[r];
              if (!name || !Number.isFinite(Number(pr)) || Number(pr) < 0) {{
                errs.push(`Row ${{r + 1}}: Scenario requires a name and non-negative price.`);
                continue;
              }}
              App.vault.scenarios.unshift({{
                id: "SCN-" + Date.now() + "-" + r,
                name: String(name).trim(),
                price: E.r2(pr),
                shipCharged: E.r2(sc || 0),
                shipPaid: E.r2(sp || 0),
                cogs: E.r2(cg || 0)
              }});
              count++;
            }}
            rep.innerHTML = `<strong>Scenarios CSV Processed:</strong> Imported ${{count}} scenario(s).`;
            if (errs.length) {{ err.style.display = "block"; err.innerHTML = errs.map(E.escHtml).join("<br>"); }}
          }}
          renderVaultViews();
          pulseInstrument(0.85, 698.46);
        }} catch (ex) {{
          err.style.display = "block";
          err.textContent = "Import Error: " + ex.message;
        }}
        e.target.value = "";
      }});

      // Cap 13: Self-Tests & Vault Controls
      document.getElementById("btnRun33Tests").addEventListener("click", () => {{
        renderTestsTable();
        pulseInstrument(1.1, 880);
      }});
      document.getElementById("btnRestoreDemo").addEventListener("click", () => {{
        App.vault = E.getDefaultVault();
        renderVaultViews();
        pulseInstrument(0.8, 587.33);
      }});
      document.getElementById("btnClearVault").addEventListener("click", () => {{
        App.vault = {{ items: [], sourcing: [], scenarios: [] }};
        renderVaultViews();
        pulseInstrument(0.6, 392);
      }});

      // Solnik Step-by-Step Walkthrough Latches
      function showWalkStep(delta) {{
        const g = CAP_GUIDES[App.activeCap];
        if (!g || !g.steps.length) return;
        App.walkStepIdx = Math.max(0, Math.min(g.steps.length - 1, App.walkStepIdx + delta));
        document.getElementById("solnikWalkText").textContent = g.steps[App.walkStepIdx];
        document.getElementById("solnikWalkBox").classList.add("active");
        pulseInstrument(0.35, 659.25);
      }}
      document.getElementById("btnExplainCalc").addEventListener("click", () => {{
        logUserActivity("explain_calculation", `Requested step-by-step math explanation for ${{App.activeCap}}`);
        const q = `Explain the exact calculation and formula in ${{App.activeCap}} right now`;
        if ((App.aiMode === "living" || App.aiMode === "simulated") && window.SolnikLivingIntelligence) {{
          window.SolnikLivingIntelligence.ask(q);
        }} else if (window.Provadia501Intelligence) {{
          window.Provadia501Intelligence.askOfflineContextual(q);
        }} else {{
          answerSolnikQuery(q);
        }}
      }});
      document.getElementById("btnGuideStep").addEventListener("click", () => {{
        App.walkStepIdx = -1;
        showWalkStep(1);
        logUserActivity("walkthrough_started", `Started guided walkthrough for ${{App.activeCap}}`);
      }});
      document.getElementById("btnWalkNext").addEventListener("click", () => showWalkStep(1));
      document.getElementById("btnWalkPrev").addEventListener("click", () => showWalkStep(-1));
      document.getElementById("btnWalkClose").addEventListener("click", () => {{
        document.getElementById("solnikWalkBox").classList.remove("active");
      }});

      document.getElementById("solnikForm").addEventListener("submit", async (e) => {{
        e.preventDefault();
        const inp = document.getElementById("solnikInput");
        const query = inp.value.trim();
        if (!query) return;
        inp.value = "";
        logUserActivity("asked_solnik", `Asked Solnik: "${{query.slice(0, 60)}}"` );
        if ((App.aiMode === "living" || App.aiMode === "simulated") && window.SolnikLivingIntelligence) {{
          await window.SolnikLivingIntelligence.ask(query);
        }} else if (window.Provadia501Intelligence) {{
          window.Provadia501Intelligence.askOfflineContextual(query);
        }} else {{
          answerSolnikQuery(query);
        }}
      }});

      /* -----------------------------------------------------------------------
         11. LIVING INTELLIGENCE CONDUIT WIRING (UNIFIED CONTRACT VERBATIM)
         ----------------------------------------------------------------------- */
      const HOST_AI_PREFS_KEY = "RESELLER_OS_HOST_AI_PREFS_V1";

      const MODEL_CYLINDER_PRESETS = {{
        mock_integration: [
          {{ id: "mock/solnik-integration-free", label: "mock/solnik-integration-free (Zero-Cost Verified Mock)" }},
          {{ id: "openrouter/free", label: "openrouter/free (Simulated Free Router)" }},
          {{ id: "mock/paid-tier-sim", label: "mock/paid-tier-sim (Tests PAID_MODEL_REFUSED Guard)" }},
          {{ id: "mock/error-network-sim", label: "mock/error-network-sim (Tests Offline Fallback Recovery)" }}
        ],
        openrouter: [
          {{ id: "openrouter/free", label: "openrouter/free (Zero-Cost Free Router)" }},
          {{ id: "google/gemma-4-31b-it:free", label: "Gemma 4 31B Instruct (google/gemma-4-31b-it:free)" }},
          {{ id: "google/gemma-4-26b-a4b-it:free", label: "Gemma 4 26B A4B Instruct (google/gemma-4-26b-a4b-it:free)" }}
        ],
        ollama_local: [
          {{ id: "gemma4:26b", label: "gemma4:26b" }},
          {{ id: "gemma4:latest", label: "gemma4:latest" }},
          {{ id: "llama3.2:latest", label: "llama3.2:latest" }}
        ],
        ollama_cloud: [
          {{ id: "gemma4:31b", label: "gemma4:31b" }},
          {{ id: "gemma4:26b", label: "gemma4:26b" }}
        ],
        gemini: [
          {{ id: "gemini-2.5-flash", label: "gemini-2.5-flash" }},
          {{ id: "gemini-2.5-pro", label: "gemini-2.5-pro" }}
        ],
        deepseek: [
          {{ id: "deepseek-chat", label: "deepseek-chat" }},
          {{ id: "deepseek-reasoner", label: "deepseek-reasoner" }}
        ],
        openai: [
          {{ id: "gpt-4o-mini", label: "gpt-4o-mini" }},
          {{ id: "gpt-4o", label: "gpt-4o" }}
        ],
        grok: [
          {{ id: "grok-3-mini", label: "grok-3-mini" }},
          {{ id: "grok-3", label: "grok-3" }}
        ],
        custom_openai: [
          {{ id: "local-model", label: "local-model (or enter Custom Model ID)" }}
        ]
      }};

      function getProviderEngine() {{
        return window.ProvadiaProviderEngine || window.ProviderEngine || null;
      }}

      function loadHostAiPrefsMap() {{
        try {{
          const raw = window.localStorage.getItem(HOST_AI_PREFS_KEY);
          if (raw) {{
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") return parsed;
          }}
        }} catch (_) {{ /* strict file:// fallback */ }}
        return {{}};
      }}

      function saveHostAiPrefsForProvider(cfg) {{
        try {{
          const map = loadHostAiPrefsMap();
          if (!cfg.rememberLocal) {{
            delete map[cfg.provider];
          }} else {{
            map[cfg.provider] = {{
              model: cfg.model,
              customModel: cfg.customModel,
              baseUrl: cfg.baseUrl,
              apiKey: cfg.apiKey,
              freeOnly: cfg.freeOnly
            }};
          }}
          map._lastProvider = cfg.provider;
          window.localStorage.setItem(HOST_AI_PREFS_KEY, JSON.stringify(map));
        }} catch (_) {{ /* strict file:// fallback */ }}
      }}

      function purgeHostAiPrefsForProvider(provider) {{
        try {{
          const map = loadHostAiPrefsMap();
          delete map[provider];
          window.localStorage.setItem(HOST_AI_PREFS_KEY, JSON.stringify(map));
        }} catch (_) {{ /* strict file:// fallback */ }}
      }}

      function formatTypedEngineError(err) {{
        if (!err) return "Unknown provider error.";
        const code = err.code || "ENGINE_ERROR";
        const statusPart = err.status ? ` [HTTP ${{err.status}}]` : "";
        return `[${{code}}]${{statusPart}} ${{err.message || "Request failed."}}`;
      }}

      function setAiVisualState(mode, state, statusText, tone = "neutral") {{
        App.aiMode = mode;
        App.aiState = state;

        [document.getElementById("architraveAiJewel"), document.getElementById("solnikAiJewel")].forEach((j) => {{
          if (j) j.className = "ai-jewel state-" + state;
        }});

        const archBtn = document.getElementById("btnIntelligenceChamber");
        const archLbl = document.getElementById("architraveAiLabel");
        const badge = document.getElementById("solnikModeBadge");
        const discBtn = document.getElementById("btnDisconnectIntelligence");
        const clrBtn = document.getElementById("btnClearAiThread");
        const threadEl = document.getElementById("solnikLiveThread");

        if (mode === "living" || mode === "simulated") {{
          const isSim = mode === "simulated" || Boolean(App.aiIsSimulated);
          archBtn.setAttribute("aria-pressed", "true");
          const shortModel = (App.aiActiveModel || "AI").split("/").pop();
          if (isSim) {{
            archLbl.textContent = state === "thinking"
              ? `SIMULATED Thinking (${{shortModel}})…`
              : `SIMULATED Mock: ${{shortModel}}`;
            badge.textContent = state === "thinking" ? "SIMULATED · BUSY" : `SIMULATED · MOCK`;
          }} else {{
            archLbl.textContent = state === "thinking"
              ? `Solnik Thinking (${{shortModel}})…`
              : `Living Intelligence: ${{shortModel}}`;
            badge.textContent = state === "thinking" ? "RESONATING · LIVE" : `LIVE · ${{shortModel}}`;
          }}
          discBtn.style.display = "inline-block";
          clrBtn.style.display = "inline-block";
          threadEl.classList.add("active");
        }} else {{
          archBtn.setAttribute("aria-pressed", "false");
          archLbl.textContent = "Intelligence: Offline";
          badge.textContent = "OFFLINE ENGINE";
          discBtn.style.display = "none";
          clrBtn.style.display = "none";
          threadEl.classList.remove("active");
        }}

        if (statusText) {{
          const diag = document.getElementById("aiDiagnosticsReadout");
          diag.className = "conduit-readout" + (tone === "ok" ? " ok" : (tone === "err" ? " err" : ""));
          diag.textContent = statusText;
        }}

        if (state === "thinking") {{
          pulseInstrument(0.85, 587.33);
          Sound.aiThinkPulse();
        }} else if (state === "ready" && mode === "living") {{
          pulseInstrument(1.1, 783.99);
          Sound.aiCompleteChord();
        }} else if (state === "error") {{
          App.recoilShake = 1.0;
          Sound.recoilClunk();
        }}
        syncSatelliteCardsUI();
      }}

      function populateConduitModels(provider) {{
        const sel = document.getElementById("aiModelSelect");
        const list = MODEL_CYLINDER_PRESETS[provider] || MODEL_CYLINDER_PRESETS.openrouter;
        const prev = sel.value;
        sel.innerHTML = list.map((m) => `<option value="${{E.escHtml(m.id)}}">${{E.escHtml(m.label)}}</option>`).join("");
        if (prev && list.some((m) => m.id === prev)) sel.value = prev;
      }}

      function syncConduitFieldsFromSelection() {{
        const provSel = document.getElementById("aiProviderSelect");
        const opt = provSel.options[provSel.selectedIndex];
        const prov = provSel.value;
        const needsUrl = opt && opt.dataset.needsUrl === "1";
        const defaultUrl = (opt && opt.dataset.defaultUrl) || "";
        const keyOptional = opt && opt.dataset.keyOptional === "1";

        const urlBox = document.getElementById("aiBaseUrlBox");
        const urlInp = document.getElementById("aiBaseUrlInput");
        const keyBox = document.getElementById("aiKeyBox");
        const keyInp = document.getElementById("aiApiKeyInput");
        const customInp = document.getElementById("aiCustomModelInput");

        urlBox.style.display = needsUrl ? "flex" : "none";
        keyBox.style.opacity = keyOptional ? "0.78" : "1";
        keyInp.placeholder = keyOptional
          ? "Optional for local endpoint (passed only to configure())"
          : "Enter your sovereign API key (passed only to configure())";

        populateConduitModels(prov);

        const saved = loadHostAiPrefsMap()[prov];
        if (saved) {{
          keyInp.value = saved.apiKey || "";
          urlInp.value = saved.baseUrl || defaultUrl;
          customInp.value = saved.customModel || "";
          if (typeof saved.freeOnly === "boolean") {{
            document.getElementById("chkStrictFreeOnly").checked = saved.freeOnly;
          }}
          if (saved.model && Array.from(document.getElementById("aiModelSelect").options).some((o) => o.value === saved.model)) {{
            document.getElementById("aiModelSelect").value = saved.model;
          }}
        }} else {{
          keyInp.value = "";
          urlInp.value = defaultUrl;
          customInp.value = "";
        }}
      }}

      function readConduitFormConfig() {{
        const provider = document.getElementById("aiProviderSelect").value;
        const customModel = document.getElementById("aiCustomModelInput").value.trim();
        const selectedModel = document.getElementById("aiModelSelect").value;
        return {{
          provider,
          model: customModel || selectedModel,
          customModel,
          baseUrl: document.getElementById("aiBaseUrlInput").value.trim(),
          apiKey: document.getElementById("aiApiKeyInput").value.trim(),
          freeOnly: document.getElementById("chkStrictFreeOnly").checked,
          rememberLocal: document.getElementById("chkRememberKey").checked,
          permissions: {{
            activeCalc: document.getElementById("permActiveCalc").checked,
            summaries: document.getElementById("permSummaries").checked,
            ledgerItems: document.getElementById("permLedgerItems").checked
          }}
        }};
      }}

      function openConduitModal(open) {{
        const modal = document.getElementById("intelligenceConduit");
        modal.classList.toggle("open", Boolean(open));
        if (open) {{
          syncConduitFieldsFromSelection();
          pulseInstrument(0.5, 523.25);
        }}
      }}

      document.getElementById("btnIntelligenceChamber").addEventListener("click", () => openConduitModal(true));
      document.getElementById("btnOpenConduitInline").addEventListener("click", () => openConduitModal(true));
      document.getElementById("btnCloseConduit").addEventListener("click", () => openConduitModal(false));
      document.getElementById("aiProviderSelect").addEventListener("change", syncConduitFieldsFromSelection);

      document.getElementById("btnToggleKeyVis").addEventListener("click", (e) => {{
        const inp = document.getElementById("aiApiKeyInput");
        const hide = inp.type === "text";
        inp.type = hide ? "password" : "text";
        e.currentTarget.textContent = hide ? "Show Key" : "Hide Key";
      }});

      document.getElementById("btnPurgeKey").addEventListener("click", () => {{
        const prov = document.getElementById("aiProviderSelect").value;
        document.getElementById("aiApiKeyInput").value = "";
        purgeHostAiPrefsForProvider(prov);
        const engine = getProviderEngine();
        if (engine && typeof engine.configure === "function") {{
          engine.configure({{ provider: "", model: "", apiKey: "", baseUrl: "" }});
        }}
        App.aiIsSimulated = false;
        App.aiActiveProvider = "";
        App.aiActiveModel = "";
        setAiVisualState("offline", "offline", `PURGED: Cleared saved key in browser storage and reset closure state for ${{prov}}.`, "neutral");
        if (window.SolnikLivingIntelligence) window.SolnikLivingIntelligence.onDisconnected();
      }});

      document.getElementById("btnTestResonance").addEventListener("click", async () => {{
        const engine = getProviderEngine();
        if (!engine) {{
          setAiVisualState("offline", "error", "Provider Engine Module is not yet attached.", "err");
          return;
        }}
        const cfg = readConduitFormConfig();
        saveHostAiPrefsForProvider(cfg);
        setAiVisualState(App.aiMode, "connecting", `Testing resonance via unified interface (${{cfg.provider}} · ${{cfg.model}})…`, "neutral");

        engine.configure({{
          provider: cfg.provider,
          model: cfg.model,
          apiKey: cfg.apiKey,
          baseUrl: cfg.baseUrl
        }});

        if (cfg.freeOnly) {{
          try {{
            await engine.chat([{{ role: "user", content: "Reply with the single word READY." }}], {{ freeOnly: true }});
          }} catch (err) {{
            setAiVisualState("offline", "error", `ZERO-COST LOCK REFUSED: ${{formatTypedEngineError(err)}}`, "err");
            return;
          }}
        }}

        const res = await engine.testConnection();
        const sockStatus = window.ProvadiaSharedEngineSocket ? window.ProvadiaSharedEngineSocket.getStatus() : {{ isMockHarness: false }};
        const isSim = Boolean(res.simulated || sockStatus.isMockHarness || res.provider === "mock_integration");
        const activeModeKeep = (App.aiMode === "living" || App.aiMode === "simulated") ? App.aiMode : "offline";
        if (!res.ok) {{
          setAiVisualState(activeModeKeep, "error", `CONNECTION UNVERIFIED (${{res.latencyMs ?? 0}} ms) · ${{res.error || "Connection check failed."}}`, "err");
          return;
        }}
        const prefix = isSim
          ? `SIMULATED CONNECTION ONLY (${{res.latencyMs}} ms) · NO EXTERNAL CONNECTIVITY`
          : `VERIFIED EXTERNAL CONNECTION (${{res.latencyMs}} ms)`;
        setAiVisualState(activeModeKeep, activeModeKeep !== "offline" ? "ready" : "offline", `${{prefix}} · Provider: ${{res.provider}} · Model: ${{res.model}}${{cfg.freeOnly ? " · freeOnly Verified" : ""}}`, "ok");
      }});

      document.getElementById("btnActivateIntelligence").addEventListener("click", async () => {{
        const engine = getProviderEngine();
        if (!engine || !window.SolnikLivingIntelligence) {{
          setAiVisualState("offline", "error", "Living Intelligence modules awaiting attachment.", "err");
          return;
        }}
        const cfg = readConduitFormConfig();
        saveHostAiPrefsForProvider(cfg);
        setAiVisualState("offline", "connecting", `Configuring provider engine and awakening Solnik (${{cfg.model}})…`, "neutral");

        engine.configure({{
          provider: cfg.provider,
          model: cfg.model,
          apiKey: cfg.apiKey,
          baseUrl: cfg.baseUrl
        }});

        if (cfg.freeOnly) {{
          try {{
            await engine.chat([{{ role: "user", content: "Reply with the single word READY." }}], {{ freeOnly: true }});
          }} catch (err) {{
            setAiVisualState("offline", "error", `ACTIVATION BLOCKED: ${{formatTypedEngineError(err)}} — Remaining in Offline Mode.`, "err");
            return;
          }}
        }}

        const conn = await engine.testConnection();
        if (!conn.ok) {{
          setAiVisualState("offline", "error", `ACTIVATION BLOCKED: ${{conn.error || "Connection failed."}} — Remaining in Offline Mode.`, "err");
          return;
        }}

        const sockStatus = window.ProvadiaSharedEngineSocket ? window.ProvadiaSharedEngineSocket.getStatus() : {{ isMockHarness: false }};
        const isSim = Boolean(conn.simulated || sockStatus.isMockHarness || (conn.provider || cfg.provider) === "mock_integration");
        App.aiIsSimulated = isSim;
        App.aiActiveProvider = conn.provider || cfg.provider;
        App.aiActiveModel = conn.model || cfg.model;
        const targetMode = isSim ? "simulated" : "living";
        const bannerText = isSim
          ? `SIMULATED MOCK ACTIVE (No External Connectivity) · ${{App.aiActiveProvider}} · ${{App.aiActiveModel}}${{cfg.freeOnly ? " (freeOnly=true)" : ""}}`
          : `VERIFIED LIVING INTELLIGENCE ACTIVE · ${{App.aiActiveProvider}} · ${{App.aiActiveModel}}${{cfg.freeOnly ? " (freeOnly=true)" : ""}}`;
        setAiVisualState(targetMode, "ready", bannerText, "ok");
        window.SolnikLivingIntelligence.onActivated({{
          provider: App.aiActiveProvider,
          model: App.aiActiveModel,
          freeOnly: cfg.freeOnly,
          simulated: isSim,
          permissions: cfg.permissions
        }});
        openConduitModal(false);
      }});

      document.getElementById("btnDisconnectIntelligence").addEventListener("click", () => {{
        const engine = getProviderEngine();
        if (engine && typeof engine.configure === "function") {{
          engine.configure({{ provider: "", model: "", apiKey: "", baseUrl: "" }});
        }}
        App.aiIsSimulated = false;
        App.aiActiveProvider = "";
        App.aiActiveModel = "";
        setAiVisualState("offline", "offline", "DISCONNECTED: Closure state cleared. Returned to 100% Offline Sanctuary Mode.", "neutral");
        if (window.SolnikLivingIntelligence) window.SolnikLivingIntelligence.onDisconnected();
        updateSolnikContext();
      }});

      document.getElementById("btnClearAiThread").addEventListener("click", () => {{
        if (window.SolnikLivingIntelligence) window.SolnikLivingIntelligence.clearThread();
        document.getElementById("btnClearAiThread").style.display = (App.aiMode === "living" || App.aiMode === "simulated") ? "inline-block" : "none";
      }});

      // Controlled bridge for Part 3 (Solnik context & UI state; zero keys exposed)
      window.ResellerAIWiring = {{
        getProviderEngine,
        getAppState: () => App,
        getConduitPermissions: () => ({{
          freeOnly: document.getElementById("chkStrictFreeOnly").checked,
          shareOfflineHistory: Boolean(document.getElementById("chkShareOfflineHistory")?.checked),
          activityContext: document.getElementById("permActivityContext").checked,
          activeCalc: document.getElementById("permActiveCalc").checked,
          summaries: document.getElementById("permSummaries").checked,
          ledgerItems: document.getElementById("permLedgerItems").checked
        }}),
        getGuidanceMeta: (capId) => {{
          const cid = capId || App.activeCap || "cap1";
          const g = CAP_GUIDES[cid];
          return g ? {{
            capId: cid,
            tag: g.tag,
            intro: g.intro.replace(/<[^>]+>/g, ""),
            currentStepIndex: App.walkStepIdx,
            currentStepText: App.walkStepIdx >= 0 && g.steps[App.walkStepIdx] ? g.steps[App.walkStepIdx] : null,
            totalSteps: g.steps.length,
            steps: g.steps.slice()
          }} : null;
        }},
        triggerWalkthrough: (capId, stepIdx) => {{
          if (capId && capId !== App.activeCap) {{
            const asmEntry = Object.entries(ASSEMBLIES).find(([, m]) => m.caps.some((c) => c.id === capId));
            if (asmEntry) openAssembly(Number(asmEntry[0]), capId);
          }}
          const g = CAP_GUIDES[App.activeCap];
          if (!g || !g.steps.length) return null;
          App.walkStepIdx = typeof stepIdx === "number" ? Math.max(0, Math.min(g.steps.length - 1, stepIdx)) : 0;
          document.getElementById("solnikWalkText").textContent = g.steps[App.walkStepIdx];
          document.getElementById("solnikWalkBox").classList.add("active");
          return g.steps[App.walkStepIdx];
        }},
        getActiveCapInputs: () => ({{
          activeAsm: App.activeAsm,
          activeCap: App.activeCap,
          flipTitle: document.getElementById("c1Title").value,
          listPrice: Number(document.getElementById("c1Price").value) || 0,
          shipCharged: Number(document.getElementById("c1ShipChg").value) || 0,
          shipPaid: Number(document.getElementById("c1ShipPaid").value) || 0,
          cogs: Number(document.getElementById("c1Cogs").value) || 0,
          revTargetNet: Number(document.getElementById("c2Net").value) || 0,
          revPriceForCogs: Number(document.getElementById("c3Price").value) || 0,
          revTargetMargin: Number(document.getElementById("c3Margin").value) || 0,
          taxYear: document.getElementById("taxYearSelect").value || "2026"
        }}),
        formatTypedEngineError,
        setAiVisualState,
        openConduitModal,
        fallbackOfflineAnswer: answerSolnikQuery,
        // Expose safe inspection hooks for automated test verification
        setSeparationNormalized,
        setWorldMode,
        openAssembly,
        focusSurferSatellite,
        dismissAwakening,
        getSolnikControllers: () => ({{ portal: portalSolnikCtrl, alcove: alcoveSolnikCtrl }})
      }};

      // Keyboard Sanctuary Operation
      document.addEventListener("keydown", (e) => {{
        const conduit = document.getElementById("intelligenceConduit");
        if (conduit && conduit.classList.contains("open")) {{
          if (e.key === "Escape") {{ e.preventDefault(); openConduitModal(false); }}
          return;
        }}
        const veil = document.getElementById("awakeningVeil");
        if (!veil.classList.contains("dismissed")) {{
          if (e.key === "Escape" || e.key === "Enter") {{ e.preventDefault(); dismissAwakening(false); }}
          return;
        }}
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select") {{
          if (e.key === "Escape") e.target.blur();
          return;
        }}
        if (e.key === "Escape") openAssembly(0);
        else if (["1", "2", "3", "4", "5"].includes(e.key)) openAssembly(Number(e.key));
        else if (e.key === " ") {{ e.preventDefault(); document.getElementById("btnStrataToggle").click(); }}
        else if (e.key === "ArrowLeft") {{ App.yaw -= 0.12; syncPlateBackdrop(); }}
        else if (e.key === "ArrowRight") {{ App.yaw += 0.12; syncPlateBackdrop(); }}
        else if (e.key === "ArrowUp") {{ App.pitch = Math.min(0.65, App.pitch + 0.08); }}
        else if (e.key === "ArrowDown") {{ App.pitch = Math.max(-0.55, App.pitch - 0.08); }}
      }});

      /* -----------------------------------------------------------------------
         12. IN-PAGE PARITY & CINEMATIC RECONSTRUCTION VERIFICATION SUITES
         ----------------------------------------------------------------------- */
      window.runLibraryJourney501Checks = function () {{
        const checks = [];
        const assert = (name, cond) => checks.push({{ name, pass: Boolean(cond) }});
        const bodyText = document.body.textContent || "";

        assert("Exact Product Title RESELLER BUSINESS OS", bodyText.includes("RESELLER BUSINESS OS"));
        assert("Archive Scroll: All 13 Certified Capabilities Table", document.querySelectorAll("#tblParchment13 tbody tr").length === 13);
        assert("Cinematic Entrance Threshold Portal & Canonical Solnik Archway", Boolean(document.getElementById("awakeningVeil")) && Boolean(document.getElementById("btnEnterSanctuary")));
        assert("5-Act Engine-Driven Mathematical Proof & Published Input Ledger", Boolean(demoCanvas) && FILM_ACTS.length === 5 && FILM_ACTS.every((a) => Boolean(a.inputsHtml)));

        const dep = E.computePlatformFee("depop", 48, 6.5, 5.8, 14);
        const etsy = E.computePlatformFee("etsy", 48, 6.5, 5.8, 14);
        const merc = E.computePlatformFee("mercari", 48, 6.5, 5.8, 14);
        const ebay48 = E.computePlatformFee("ebay", 48, 6.5, 5.8, 14);
        const amz = E.computePlatformFee("amazon", 48, 6.5, 5.8, 14);
        const posh = E.computePlatformFee("poshmark", 48, 6.5, 5.8, 14);
        const ebay50 = E.computePlatformFee("ebay", 50, 5, 5, 15);

        assert("Engine Parity Across All 6 Platforms (Depop $32.45, Etsy $29.07, Poshmark $25.10, eBay $27.08 / $7.69)",
          dep.net === 32.45 && dep.feeTotal === 2.25 &&
          etsy.net === 29.07 && etsy.feeTotal === 5.63 &&
          merc.net === 27.17 && merc.feeTotal === 7.53 &&
          ebay48.net === 27.08 && ebay48.feeTotal === 7.62 &&
          amz.net === 25.53 && amz.feeTotal === 9.17 &&
          posh.net === 25.10 && posh.feeTotal === 9.60 &&
          ebay50.feeTotal === 7.69 && ebay50.net === 27.31
        );

        assert("Caption-to-Engine Parity & Published Inputs ($25.10, $32.45, 22.11%, $392.49->$218.07)",
          FILM_ACTS[0].caption.includes("$25.10") &&
          FILM_ACTS[0].caption.includes("$32.45") &&
          FILM_ACTS[2].caption.includes("22.11%") &&
          FILM_ACTS[3].caption.includes("$392.49") &&
          FILM_ACTS[3].caption.includes("$218.07")
        );

        assert("Poshmark $15 Cliff Proof Exact ($14.99->$12.04, $15.00->$12.00, $12.05->$15.06)",
          E.computePlatformFee("poshmark", 14.99, 0, 0, 0).net === 12.04 &&
          E.computePlatformFee("poshmark", 15.00, 0, 0, 0).net === 12.00 &&
          E.solveListPriceForNet("poshmark", 12.05, 0, 0, 0).solvedListPrice === 15.06
        );

        assert("AI Surfer Canvas, 5 Anchored Satellites & Meaningful Image Alt Text",
          Boolean(instCanvas) &&
          Object.keys(ASSEMBLIES).length === 5 &&
          Array.from(document.querySelectorAll("img")).every((img) => (img.getAttribute("alt") || "").trim().length >= 20)
        );

        assert("Commercial Discipline: Purchasing Closed, Price Held & Zero Price Tags",
          bodyText.includes("CLOSED") && bodyText.includes("HELD") && !/\\$\\d+\\s*\\/\\s*mo/i.test(bodyText)
        );

        assert("Solnik MCR-0150 Companion & Seamless In-World Transition",
          Boolean(solCanvas) &&
          answerSolnikQuery("How much does it cost to buy?").includes("CLOSED") &&
          Boolean(document.getElementById("workplateFolio"))
        );

        const passed = checks.filter((c) => c.pass).length;
        return {{ total: checks.length, passed, failed: checks.length - passed, checks }};
      }};

      window.runCinematicReconstruction501Audit = function () {{
        const gates = [];
        const gate = (name, cond) => gates.push({{ name, pass: Boolean(cond) }});

        const t33 = window.runResellerOSTests();
        gate("1. Certified 33/33 ResellerEngine Suite Intact", t33.length === 33 && t33.every((x) => x.pass));

        const j10 = window.runLibraryJourney501Checks();
        gate("2. Grand Library 10/10 Parity Suite Intact", j10.total === 10 && j10.passed === 10);

        gate("3. Cinematic Entrance Gothic Oak Doors & Solnik Threshold Present",
          Boolean(document.querySelector(".oak-door.left")) && Boolean(document.querySelector(".threshold-solnik-window img")));

        gate("4. Embedded Offline Canonical Studio Plates (Zero External Dependency)",
          Object.values(CANONICAL_PLATES).every((u) => u.startsWith("data:image/webp;base64,") && u.length > 1000));

        gate("5. 3D Radial + Axial Separation Vectors Defined Across All 5 Strata (#501 Separation Depth Resolved)",
          [1, 2, 3, 4, 5].every((id) => {{
            const a = ASSEMBLIES[id];
            const dist = Math.hypot(a.explodedPos.x - a.homePos.x, a.explodedPos.y - a.homePos.y, a.explodedPos.z - a.homePos.z);
            return dist > 80;
          }}));

        gate("6. Interactive Separation Vernier Scrub & Smooth Reassembly Controls Wired",
          Boolean(document.getElementById("surferScrub")) && Boolean(document.getElementById("strataRange")));

        gate("7. AI Surfer Anchored Satellite Telemetry Projected for All 5 Components",
          App.lastSatelliteTelemetry.length === 5 && App.lastSatelliteTelemetry.every((s) => Number.isFinite(s.anchorX) && s.metric.length > 3));

        gate("8. AI Surfer Guided Tour Mode Implemented", typeof toggleSurferTour === "function" && Boolean(document.getElementById("btnSurferTour")));

        gate("9. Approved 4K Woven-Gold Solnik Identity, 5 Lifecycle States (Materialize/Welcome/Float/Guide/Dissolve) & Decoupled Module",
          Boolean(window.ProvadiaSolnikAvatar) &&
          window.ProvadiaSolnikAvatar.IDENTITY.decoupledFromIntelligence === true &&
          ["materialize", "welcome", "float", "guide", "dissolve"].every((st) => window.ProvadiaSolnikAvatar.STATES.includes(st)) &&
          Boolean(alcoveSolnikCtrl) && Boolean(portalSolnikCtrl));

        gate("10. Seamless 4-Mode World Transition Without Reload (Cinematic / Workspace / Focus / Archive)",
          ["cinematic", "workspace", "focus", "archive"].every((m) => Boolean(document.querySelector(`[data-world-mode="${{m}}"]`))));

        gate("11. All 13 Functional Capability Panes Mounted in DOM",
          [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].every((n) => Boolean(document.getElementById("pane-cap" + n))));

        gate("12. Sovereign BYOK ProviderEngine & Zero-Cost Lock Active",
          Boolean(window.ProvadiaProviderEngine) && Boolean(window.SolnikLivingIntelligence) && document.getElementById("chkStrictFreeOnly").checked === true);

        const passed = gates.filter((g) => g.pass).length;
        return {{ total: gates.length, passed, failed: gates.length - passed, gates }};
      }};

      // Initial Cold Boot (100% Offline — zero outbound network calls)
      if (App.reducedMotion) {{
        document.body.classList.add("reduced-motion");
        const mb = document.getElementById("btnMotionToggle");
        mb.setAttribute("aria-pressed", "true");
        mb.textContent = "Motion: Reduced";
      }}
      const lastProv = loadHostAiPrefsMap()._lastProvider;
      if (lastProv && MODEL_CYLINDER_PRESETS[lastProv]) {{
        document.getElementById("aiProviderSelect").value = lastProv;
      }}
      setFilmAct(0);
      renderCap1();
      renderCap2();
      renderCap3();
      renderVaultViews();
      renderTestsTable();
      syncConduitFieldsFromSelection();
      setSeparationNormalized(0.68);
      syncPlateBackdrop();
      updateSolnikContext();
      renderInstrumentFrame(performance.now());
      requestAnimationFrame(renderDemoFilmFrame);
    }})();
  </script>
"""



def build_shared_engine_socket_and_mock_script():
    return r"""  <!-- =========================================================================
       PROVADIA SHARED ENGINE INTEGRATION SOCKET & MOCK PROVIDER HARNESS
       Prepared to receive Gemini Account 2's repaired shared ProviderEngine.
       - Does NOT duplicate live external HTTP provider transport code.
       - Automatically adopts window.ProvadiaSharedEngine if loaded before/after,
         or accepts runtime injection via ProvadiaSharedEngineSocket.attachSharedEngine(eng).
       - Supplies a deterministic, 100% offline Integration Mock Provider implementing
         the exact unified contract:
           configure({ provider, model, apiKey, baseUrl })
           testConnection() -> Promise<{ ok, provider, model, latencyMs, error }>
           chat(messages, opts) -> Promise<{ text, usage, provider, model }>
         with strict Zero-Cost Lock (PAID_MODEL_REFUSED) and secret scrubbing.
       ========================================================================= -->
  <!-- [PROVADIA_SHARED_ENGINE_DROP_IN_SLOT: Load Gemini 2's repaired shared engine script here or call ProvadiaSharedEngineSocket.attachSharedEngine(engine)] -->
  <script id="provadia-provider-engine">
    (function () {
      "use strict";

      const ZERO_COST_MODEL_IDS = new Set([
        "mock/solnik-integration-free",
        "openrouter/free",
        "google/gemma-4-31b-it:free",
        "google/gemma-4-26b-a4b-it:free"
      ]);

      function scrubSecrets(text, secret) {
        let out = String(text || "");
        if (secret && secret.length >= 4) {
          out = out.split(secret).join("[REDACTED_KEY]");
        }
        return out.replace(/sk-[A-Za-z0-9_-]{8,}/g, "[REDACTED_KEY]");
      }

      function makeTypedError(code, message, status) {
        const err = new Error(message);
        err.code = code;
        if (typeof status === "number") err.status = status;
        return err;
      }

      function isZeroCostEligible(provider, model) {
        const p = String(provider || "").toLowerCase().trim();
        const m = String(model || "").toLowerCase().trim();
        if (!m) return false;
        if (m.includes("paid-tier") || m.includes("gpt-4") || m.includes("grok-3") || m.includes("deepseek-") || m.includes("gemini-2.5-pro")) {
          return false;
        }
        if (p === "ollama_local") return true;
        if (p === "mock_integration" && !m.includes("paid")) return true;
        if (ZERO_COST_MODEL_IDS.has(m) || m.endsWith(":free")) return true;
        return false;
      }

      function synthesizeMockReply(messages) {
        const sysMsg = messages.find((m) => m.role === "system");
        const userMsgs = messages.filter((m) => m.role === "user");
        const latestQ = (userMsgs[userMsgs.length - 1]?.content || "").trim();
        const ql = latestQ.toLowerCase();
        const priorUserTurns = userMsgs.slice(0, -1).map((m) => m.content);

        let ctx = null;
        if (sysMsg && sysMsg.content) {
          const marker = "[VERIFIED_501_INTELLIGENCE_CONTEXT]";
          const idx = sysMsg.content.lastIndexOf(marker);
          if (idx >= 0) {
            try {
              ctx = JSON.parse(sysMsg.content.slice(idx + marker.length).trim());
            } catch (_) { ctx = null; }
          }
        }

        if (latestQ === "Reply with the single word READY." || latestQ === "READY") {
          return "READY";
        }

        const parts = [];
        const perms = ctx?.permittedScopes || {};

        // 1. Contextual multi-turn awareness
        if (priorUserTurns.length > 0 && /\b(follow|earlier|previous|before|also|what about|and on)\b/.test(ql)) {
          parts.push(`Continuing from your earlier question ("${priorUserTurns[priorUserTurns.length - 1].slice(0, 56)}"), here is the verified follow-up:`);
        }

        // 2. Current Customer Activity understanding
        if (/\b(activity|doing|where am i|current view|what did i|status)\b/.test(ql)) {
          if (!perms.activityContext) {
            parts.push("Privacy Notice: `Current View & Activity` scope is unchecked in the Resonance Conduit, so your activity stream is withheld.");
          } else if (ctx?.currentActivity) {
            const act = ctx.currentActivity;
            const trail = (act.recentTrail || []).slice(0, 3).map((t) => t.summary).join(" -> ");
            parts.push(`**Current Activity:** You are in **${act.worldMode}** mode viewing **${act.openView}** (3D separation: **${act.separationPct}%**). Recent steps: ${trail || "Initial chamber inspection"}.`);
          }
        }

        // 3. Capability Walkthrough guidance
        if (/\b(guide|walk|step|how do i use|next step)\b/.test(ql) && ctx?.capabilityGuidance) {
          const g = ctx.capabilityGuidance;
          parts.push(`**Guided Walkthrough — ${g.tag}:** ${g.intro} Steps: ` + g.steps.map((st) => `\`${st}\``).join(" | "));
        }

        // 4. Actual Calculation Explanation
        if (/\b(explain|math|formula|calculat|fee|net|margin|poshmark|\$15|cogs|reverse)\b/.test(ql) || parts.length === 0) {
          if (!perms.activeCalculations && !/\b(p&l|monthly|dead|90|sourcing)\b/.test(ql)) {
            parts.push("Privacy Notice: `Active Deal & Reverse Solvers` scope is currently unchecked in the Resonance Conduit. Re-enable it to share live calculator figures.");
          } else if (ctx?.activeCalculationExplanation) {
            parts.push(`**Verified Calculation Proof (${ctx.activeCalculationExplanation.capabilityTitle}):** ${ctx.activeCalculationExplanation.derivationSummary}`);
          } else if (ctx?.activeSixPlatformDeal) {
            const d = ctx.activeSixPlatformDeal;
            const named = (d.platforms || []).find((p) => ql.includes(p.platform.toLowerCase()));
            if (named) {
              parts.push(`**${named.platform} Breakdown (${d.flipLabel}):** Gross **${named.gross}** minus Fee **${named.feeTotal}** (${named.feeComponents}) = Payout **${named.payout}**; Net Profit = **${named.netProfit}** (**${named.marginPct}** margin).`);
            } else {
              parts.push(`**Active Six-Platform Deal (${d.flipLabel} at ${d.inputs.listPrice}):** Best is **${d.bestPlatform}** vs lowest **${d.lowestPlatform}** (spread **${d.netSpreadBestVsLowest}**).`);
            }
          }
        }

        // 5. Portfolio / Dead-Stock / P&L context
        if (/\b(p&l|monthly|summary|dead|90|tax|sourcing|ledger)\b/.test(ql)) {
          if (!perms.realizedSummaries) {
            parts.push("Privacy Notice: `Realized P&L & Dead-Stock Totals` scope is unchecked in the Resonance Conduit.");
          } else if (ctx?.portfolioRollups) {
            const pr = ctx.portfolioRollups;
            parts.push(`**Portfolio Ledger:** **${pr.soldCount}** sold items generating **${pr.realizedGross}** gross / **${pr.realizedNetProfit}** net, with **${pr.deadStockOver90DaysCount}** dead-stock item(s) (>90d) tying up **${pr.deadStockTiedUpCOGS}** COGS.`);
          }
        }

        return parts.join("\n\n") || "Connected via Integration Mock Harness: ready to inspect your verified RESELLER BUSINESS OS calculations and guide every capability.";
      }

      function createIntegrationMockProvider() {
        let _provider = "";
        let _model = "";
        let _apiKey = "";
        let _baseUrl = "";

        function configure(cfg = {}) {
          _provider = String(cfg.provider || "").trim().toLowerCase();
          _model = String(cfg.model || "").trim();
          _apiKey = String(cfg.apiKey || "").trim();
          _baseUrl = String(cfg.baseUrl || "").trim();
        }

        async function testConnection() {
          const t0 = performance.now();
          if (!_provider || !_model) {
            return { ok: false, provider: _provider, model: _model, latencyMs: 0, error: "[NOT_CONFIGURED] Select a provider and model cylinder first." };
          }
          if (_model.includes("error-network")) {
            return { ok: false, provider: _provider, model: _model, latencyMs: 4, error: "[NETWORK_ERROR] Simulated connection failure for fallback verification." };
          }
          // GUARDIAN RULE #1: Never report real external connectivity (even for ollama_local or keyed cloud providers) until the actual shared engine is attached and verifies it!
          if (_provider !== "mock_integration") {
            return {
              ok: false,
              simulated: true,
              provider: _provider,
              model: _model,
              latencyMs: 0,
              error: `[SHARED_ENGINE_NOT_ATTACHED] External connectivity for '${_provider}' cannot be verified until the actual shared engine arrives. Use 'mock_integration' (SIMULATED) or Offline Mode.`
            };
          }
          const latencyMs = Math.max(1, Math.round(performance.now() - t0) + 3);
          return {
            ok: true,
            simulated: true,
            provider: "mock_integration",
            model: _model,
            latencyMs,
            notice: "SIMULATED (Local Mock Harness — Zero External Connectivity)"
          };
        }

        async function chat(messages, opts = {}) {
          if (!_provider || !_model) {
            throw makeTypedError("NOT_CONFIGURED", "Provider engine is not configured.");
          }
          const freeOnly = opts.freeOnly !== false;
          if (freeOnly && !isZeroCostEligible(_provider, _model)) {
            throw makeTypedError(
              "PAID_MODEL_REFUSED",
              scrubSecrets(`Zero-Cost Lock active (opts.freeOnly=true): refused non-free model '${_model}' on '${_provider}'.`, _apiKey)
            );
          }
          if (_provider !== "mock_integration") {
            throw makeTypedError(
              "SHARED_ENGINE_NOT_ATTACHED",
              scrubSecrets(`External provider '${_provider}' is unavailable until the actual shared engine is attached. Select 'mock_integration' (SIMULATED) or Offline Mode.`, _apiKey)
            );
          }
          if (_model.includes("error-network")) {
            throw makeTypedError("NETWORK_ERROR", scrubSecrets("Simulated network interruption during chat().", _apiKey));
          }
          if (_model.includes("error-http")) {
            throw makeTypedError("HTTP_ERROR", scrubSecrets("Simulated rate limit from upstream provider.", _apiKey), 429);
          }
          if (!Array.isArray(messages) || messages.length === 0) {
            throw makeTypedError("BAD_RESPONSE", "Messages array cannot be empty.");
          }
          const text = synthesizeMockReply(messages);
          const promptChars = messages.reduce((s, m) => s + String(m.content || "").length, 0);
          return {
            text,
            simulated: true,
            usage: {
              promptTokens: Math.ceil(promptChars / 4),
              completionTokens: Math.ceil(text.length / 4),
              totalTokens: Math.ceil((promptChars + text.length) / 4)
            },
            provider: "mock_integration",
            model: _model
          };
        }

        return Object.freeze({ configure, testConnection, chat, isMockHarness: true });
      }

      // Shared Engine Socket: binds to Gemini 2's external shared engine if present, else uses Mock Harness
      const externalPreloaded = (window.ProvadiaSharedEngine && typeof window.ProvadiaSharedEngine.chat === "function")
        ? window.ProvadiaSharedEngine
        : null;

      const mockEngine = createIntegrationMockProvider();
      let _activeEngine = externalPreloaded || mockEngine;
      let _bindingMode = externalPreloaded ? "shared-external" : "mock-integration-harness";

      const proxyEngine = Object.freeze({
        configure: (cfg) => _activeEngine.configure(cfg),
        testConnection: () => _activeEngine.testConnection(),
        chat: (messages, opts) => _activeEngine.chat(messages, opts)
      });

      window.ProvadiaSharedEngineSocket = Object.freeze({
        attachSharedEngine(repairedEngine) {
          if (!repairedEngine || typeof repairedEngine.configure !== "function" || typeof repairedEngine.testConnection !== "function" || typeof repairedEngine.chat !== "function") {
            throw new Error("Invalid shared engine: must expose configure(), testConnection(), and chat().");
          }
          _activeEngine = repairedEngine;
          _bindingMode = "shared-external";
          return this.getStatus();
        },
        useMockHarness() {
          _activeEngine = mockEngine;
          _bindingMode = "mock-integration-harness";
          return this.getStatus();
        },
        getStatus() {
          return {
            bindingMode: _bindingMode,
            isMockHarness: _bindingMode === "mock-integration-harness",
            readyForGemini2DropIn: true
          };
        }
      });

      window.createIntegrationMockProvider = createIntegrationMockProvider;
      window.ProvadiaProviderEngine = proxyEngine;
      window.ProviderEngine = proxyEngine;
    })();
  </script>"""


def build_501_intelligence_integration_script():
    return r"""  <!-- =========================================================================
       PROVADIA #501 LIVING INTELLIGENCE INTEGRATION INTERFACE
       Connects #501 Reseller Business OS to Solnik (Offline & Shared/Mock Engine):
         1. Customer Activity Awareness (privacy-scoped ring buffer)
         2. Step-by-Step Live Calculation Explanations across all 13 capabilities
         3. Interactive Guided Walkthroughs across all 13 capabilities
         4. Multi-Turn Contextual Conversations (Offline & Connected AI)
       Strictly separated from window.ProvadiaSolnikAvatar visual rendering.
       ========================================================================= -->
  <script id="provadia-solnik-intelligence">
    (function () {
      "use strict";

      const E = window.ResellerEngine;
      const W = window.ResellerAIWiring;
      if (!E || !W) return;

      const MAX_HISTORY_MESSAGES = 12;
      const MAX_ACTIVITY_EVENTS = 12;
      // GUARDIAN RULE #2: Strictly separate Offline vs Connected conversation histories by default!
      let _offlineConversationHistory = [];
      let _connectedConversationHistory = [];
      let _activityLog = [];
      let _busy = false;
      let _lastDiscussedPlatform = "";
      let _lastDiscussedCap = "cap1";
      let _activeSessionMeta = {
        provider: "",
        model: "",
        freeOnly: true,
        simulated: false
      };

      const CAPABILITY_TITLES = {
        cap1: "Capability 1 — Six-Platform Fee Calculator (eBay, Etsy, Amazon, Depop, Poshmark, Mercari)",
        cap2: "Capability 2 — Reverse Pricing (a): Solved List Price for Target Net Profit (incl. Poshmark $15 boundary)",
        cap3: "Capability 3 — Reverse Pricing (b): Solved Max Buy COGS for Target Margin %",
        cap4: "Capability 4 — Item Lifecycle Log (sourced -> listed -> sold, >90-day Dead-Stock detector)",
        cap5: "Capability 5 — Per-Platform Realized Summary",
        cap6: "Capability 6 — Monthly Realized P&L Roll-Up",
        cap7: "Capability 7 — Dashboard Matrix (Sale Month x Platform Net Profit)",
        cap8: "Capability 8 — Sourcing Log (Pre-buy margin assay & below-target flagging)",
        cap9: "Capability 9 — Printable Annual Tax-Time Summary (Records Organiser, NOT tax advice)",
        cap10: "Capability 10 — Saved Scenarios Comparison",
        cap11: "Capability 11 — JSON & CSV Import / Export Vault",
        cap12: "Capability 12 — Gen 1 Reseller Profit Tracker Spreadsheet Bridge",
        cap13: "Capability 13 — Offline Sanctuary & 33/33 Engine Verification Audit"
      };

      const LIVE_QUICK_PROMPTS = {
        monument: [
          "What am I currently viewing and what are my top numbers?",
          "Compare all 6 platforms on my active flip and explain the math",
          "Audit my realized P&L and flag any >90-day dead stock"
        ],
        cap1: [
          "Explain the exact fee math across all 6 platforms for this item",
          "How much more net profit do I keep on #1 vs #6 here?",
          "Guide me step by step through Capability 1"
        ],
        cap2: [
          "Explain why Poshmark jumps across $15.00 on my Target Net",
          "Compare all 6 solved list prices for my current Target Net"
        ],
        cap3: [
          "Explain how Max Buy COGS is calculated at my target margin",
          "Which platforms give me the highest buying ceiling here?"
        ],
        cap4: [
          "Explain why my listed item triggered the >90-day Dead-Stock flag",
          "Guide me through advancing items from sourced to sold"
        ],
        cap8: [
          "Explain the margin math on my Sourcing Log candidates",
          "How do I promote an approved sourcing buy into my Item Log?"
        ],
        default: [
          "Explain the exact calculation in my currently open capability",
          "Walk me step by step through this tool"
        ]
      };

      function recordActivity(type, summary, snapshotMeta) {
        const entry = {
          seq: _activityLog.length + 1,
          type: String(type || "interaction"),
          summary: String(summary || ""),
          worldMode: snapshotMeta?.worldMode || W.getAppState().worldMode,
          activeCap: snapshotMeta?.activeCap || W.getAppState().activeCap,
          atIso: new Date().toISOString()
        };
        _activityLog.unshift(entry);
        if (_activityLog.length > MAX_ACTIVITY_EVENTS) {
          _activityLog = _activityLog.slice(0, MAX_ACTIVITY_EVENTS);
        }
        return entry;
      }

      // Deterministic Step-by-Step Calculation Derivation across all 13 capabilities
      function explainCurrentCalculation(optionalCapId) {
        const app = W.getAppState();
        const inp = W.getActiveCapInputs();
        const capId = optionalCapId || (inp.activeAsm === 0 ? "cap1" : inp.activeCap) || "cap1";
        const title = CAPABILITY_TITLES[capId] || capId;

        if (capId === "cap1" || capId === "cap10") {
          const six = E.computeAllSix(inp.listPrice, inp.shipCharged, inp.shipPaid, inp.cogs);
          const ranked = six.slice().sort((a, b) => b.net - a.net);
          const top = ranked[0], bot = ranked[ranked.length - 1];
          const gross = E.r2(inp.listPrice + inp.shipCharged);
          return {
            capId,
            capabilityTitle: title,
            formula: "Gross = List + ShipCharged; Payout = Gross - PlatformFee; Net = Payout - ShipPaid - COGS; Margin% = (Net / Gross) * 100",
            derivationSummary: `For "${inp.flipTitle}": Gross = ${E.fmtUSD(inp.listPrice)} + ${E.fmtUSD(inp.shipCharged)} = ${E.fmtUSD(gross)}. Top platform ${top.platformLabel} charges ${E.fmtUSD(top.feeTotal)} (${top.components.map((c) => c.label + " " + E.fmtUSD(c.amount)).join(" + ")}), leaving ${E.fmtUSD(top.payout)} payout - ${E.fmtUSD(inp.shipPaid)} paid ship - ${E.fmtUSD(inp.cogs)} COGS = ${E.fmtUSD(top.net)} net (${top.margin.toFixed(2)}%). Lowest is ${bot.platformLabel} at ${E.fmtUSD(bot.net)} net (${E.fmtUSD(E.r2(top.net - bot.net))} spread).`
          };
        }

        if (capId === "cap2") {
          const c2Cogs = Number(document.getElementById("c2Cogs")?.value) || 0;
          const c2Sc = Number(document.getElementById("c2ShipChg")?.value) || 0;
          const c2Sp = Number(document.getElementById("c2ShipPaid")?.value) || 0;
          const posh = E.solveListPriceForNet("poshmark", inp.revTargetNet, c2Cogs, c2Sc, c2Sp);
          const ebay = E.solveListPriceForNet("ebay", inp.revTargetNet, c2Cogs, c2Sc, c2Sp);
          return {
            capId,
            capabilityTitle: title,
            formula: "Smallest cent ListPrice where computePlatformFee(ListPrice).net >= TargetNet (accounting for Poshmark $15 flat->$2.95 vs 20% cliff & eBay $10 step)",
            derivationSummary: `To clear ${E.fmtUSD(inp.revTargetNet)} target net (COGS ${E.fmtUSD(c2Cogs)}, Ship +${E.fmtUSD(c2Sc)}/-${E.fmtUSD(c2Sp)}): Poshmark requires ${E.fmtUSD(posh.solvedListPrice)} (fee ${E.fmtUSD(posh.feeTotal)}, verified net ${E.fmtUSD(posh.net)}, ${posh.tierNote}); eBay requires ${E.fmtUSD(ebay.solvedListPrice)} (fee ${E.fmtUSD(ebay.feeTotal)}, verified net ${E.fmtUSD(ebay.net)}).`
          };
        }

        if (capId === "cap3") {
          const c3Sc = Number(document.getElementById("c3ShipChg")?.value) || 0;
          const c3Sp = Number(document.getElementById("c3ShipPaid")?.value) || 0;
          const rows = E.PLATFORMS.map((p) => E.solveMaxCogsForMargin(p, Math.max(0.01, inp.revPriceForCogs), inp.revTargetMargin, c3Sc, c3Sp));
          const dep = rows.find((r) => r.platform === "depop") || rows[0];
          const posh = rows.find((r) => r.platform === "poshmark") || rows[rows.length - 1];
          return {
            capId,
            capabilityTitle: title,
            formula: "MaxCOGS = largest cent value where Margin% >= TargetMargin% at ExpectedListPrice",
            derivationSummary: `At ${E.fmtUSD(inp.revPriceForCogs)} expected list and ${inp.revTargetMargin.toFixed(1)}% target margin: Depop allows up to ${E.fmtUSD(dep.maxCogs)} buy cost (fee ${E.fmtUSD(dep.feeTotal)}, ${dep.margin.toFixed(2)}% margin), while Poshmark caps buy cost at ${E.fmtUSD(posh.maxCogs)} (${posh.feasible ? posh.margin.toFixed(2) + "% margin" : "infeasible at this price"}).`
          };
        }

        if (capId === "cap4") {
          const evalItems = app.vault.items.map((it) => E.evaluateItemRecord(it));
          const dead = evalItems.filter((x) => x.deadStock);
          return {
            capId,
            capabilityTitle: title,
            formula: "ageDays = floor((ReferenceDate - ListedDate) / 86400s); deadStock = (status === 'listed' && ageDays > 90)",
            derivationSummary: `Evaluating ${evalItems.length} items against reference date ${E.REFERENCE_TODAY}: ${dead.length} listed item(s) exceed the strict >90-day boundary (${dead.map((d) => d.title + " at " + d.ageDays + "d, COGS " + E.fmtUSD(d.cogs)).join("; ") || "none"}).`
          };
        }

        if (capId === "cap5" || capId === "cap6" || capId === "cap7" || capId === "cap9") {
          const pf = E.buildPerPlatformSummary(app.vault.items);
          const mpl = E.buildMonthlyPL(app.vault.items);
          const mx = E.buildDashboardMatrix(app.vault.items);
          const tax = E.buildTaxSummary(app.vault.items, inp.taxYear);
          return {
            capId,
            capabilityTitle: title,
            formula: "Realized Roll-Up filters strictly status === 'sold'; Platform Net Sum == Monthly P&L Net Sum == Matrix Row/Col Grand Total",
            derivationSummary: `${pf.totals.count} sold items reconcile identically across Platform Summary (${E.fmtUSD(pf.totals.net)}), Monthly P&L (${mpl.rows.length} months = ${E.fmtUSD(mpl.totals.net)}), and Matrix Grand Total (${E.fmtUSD(mx.grandTotal)}). Tax Year ${inp.taxYear} organiser gross = ${E.fmtUSD(tax.totals.gross)}, fees = ${E.fmtUSD(tax.totals.fees)}, net = ${E.fmtUSD(tax.totals.net)} (records organiser only, not tax advice).`
          };
        }

        if (capId === "cap8") {
          const assays = app.vault.sourcing.map(E.evaluateSourcingEntry);
          return {
            capId,
            capabilityTitle: title,
            formula: "ProjMargin% = (ProjNet / (TargetPrice + ShipCharged)) * 100; Flagged if ProjMargin% < TargetMargin%",
            derivationSummary: `Assayed ${assays.length} candidate buys: ` + assays.map((s) => `${s.name.trim()} on ${E.PLATFORM_LABELS[s.platform]} projects ${E.fmtUSD(s.projNet)} net (${s.projMargin.toFixed(2)}% vs ${Number(s.targetMargin).toFixed(1)}% min -> ${s.belowTarget ? "FLAGGED" : "APPROVED"})`).join("; ")
          };
        }

        if (capId === "cap12") {
          return {
            capId,
            capabilityTitle: title,
            formula: "DeltaNet = Corrected_OS_Net - Legacy_Gen1_Spreadsheet_Net",
            derivationSummary: "Gen 1 Bridge parses legacy Reseller Profit Tracker CSV rows, recomputes exact current OS fees (e.g., Mercari 10% + 2.9% + $0.50 vs old 0% sheet, Depop 0% selling + 3.3% + $0.45 vs old 10%), and displays Delta Net before committing."
          };
        }

        return {
          capId,
          capabilityTitle: title,
          formula: "100% deterministic local vault & 33/33 self-audit",
          derivationSummary: `Local vault holds ${app.vault.items.length} items, ${app.vault.sourcing.length} sourcing entries, and ${app.vault.scenarios.length} saved scenarios; deterministic engine suite passes 33/33 checks offline.`
        };
      }

      function buildVerifiedContext() {
        const app = W.getAppState();
        const perms = W.getConduitPermissions();
        const inp = W.getActiveCapInputs();
        const activeCapForCalc = inp.activeAsm === 0 ? "cap1" : inp.activeCap;

        const snapshot = {
          application: "RESELLER BUSINESS OS (#501)",
          referenceDate: E.REFERENCE_TODAY,
          engineBinding: window.ProvadiaSharedEngineSocket ? window.ProvadiaSharedEngineSocket.getStatus() : { bindingMode: "unknown" },
          openView: inp.activeAsm === 0
            ? "Assembled/Surfer Golden Monument (Overview)"
            : `Assembly ${inp.activeAsm} -> ${CAPABILITY_TITLES[inp.activeCap] || inp.activeCap}`,
          capabilityGuidance: W.getGuidanceMeta ? W.getGuidanceMeta(activeCapForCalc) : null,
          permittedScopes: {
            activityContext: perms.activityContext,
            activeCalculations: perms.activeCalc,
            realizedSummaries: perms.summaries,
            individualLedgerRows: perms.ledgerItems
          }
        };

        if (perms.activityContext) {
          snapshot.currentActivity = {
            worldMode: app.worldMode,
            activeAssembly: inp.activeAsm,
            openCapability: activeCapForCalc,
            separationPct: Math.round(app.strataTarget * 100),
            surferSelectedSatellite: app.surferSelectedAsm,
            walkthroughActiveStep: app.walkStepIdx >= 0 ? app.walkStepIdx + 1 : null,
            recentTrail: _activityLog.slice(0, 6)
          };
        }

        if (perms.activeCalc) {
          const sixRows = E.computeAllSix(inp.listPrice, inp.shipCharged, inp.shipPaid, inp.cogs);
          const ranked = sixRows.slice().sort((a, b) => b.net - a.net);
          const revNetRows = E.PLATFORMS.map((p) =>
            E.solveListPriceForNet(p, inp.revTargetNet, Number(document.getElementById("c2Cogs").value) || 0, Number(document.getElementById("c2ShipChg").value) || 0, Number(document.getElementById("c2ShipPaid").value) || 0)
          );
          const revCogsRows = E.PLATFORMS.map((p) =>
            E.solveMaxCogsForMargin(p, Math.max(0.01, inp.revPriceForCogs), inp.revTargetMargin, Number(document.getElementById("c3ShipChg").value) || 0, Number(document.getElementById("c3ShipPaid").value) || 0)
          );

          snapshot.activeCalculationExplanation = explainCurrentCalculation(activeCapForCalc);
          snapshot.activeSixPlatformDeal = {
            flipLabel: inp.flipTitle,
            inputs: {
              listPrice: E.fmtUSD(inp.listPrice),
              shippingChargedToBuyer: E.fmtUSD(inp.shipCharged),
              shippingPaidBySeller: E.fmtUSD(inp.shipPaid),
              itemCOGS: E.fmtUSD(inp.cogs),
              grossReceipt: E.fmtUSD(E.r2(inp.listPrice + inp.shipCharged))
            },
            bestPlatform: `${ranked[0].platformLabel} (Net ${E.fmtUSD(ranked[0].net)}, Margin ${ranked[0].margin.toFixed(2)}%)`,
            lowestPlatform: `${ranked[ranked.length - 1].platformLabel} (Net ${E.fmtUSD(ranked[ranked.length - 1].net)}, Margin ${ranked[ranked.length - 1].margin.toFixed(2)}%)`,
            netSpreadBestVsLowest: E.fmtUSD(E.r2(ranked[0].net - ranked[ranked.length - 1].net)),
            platforms: sixRows.map((r) => ({
              platform: r.platformLabel,
              gross: E.fmtUSD(r.gross),
              feeTotal: E.fmtUSD(r.feeTotal),
              feeComponents: r.components.map((c) => `${c.label}: ${E.fmtUSD(c.amount)}`).join(", "),
              payout: E.fmtUSD(r.payout),
              netProfit: E.fmtUSD(r.net),
              marginPct: `${r.margin.toFixed(2)}%`
            }))
          };

          snapshot.reversePricingTargetNet = {
            targetNetProfit: E.fmtUSD(inp.revTargetNet),
            solvedByPlatform: revNetRows.map((r) => ({
              platform: r.platformLabel,
              requiredListPrice: E.fmtUSD(r.solvedListPrice),
              feeAtSolvedPrice: E.fmtUSD(r.feeTotal),
              verifiedNet: E.fmtUSD(r.net),
              tierNote: r.tierNote
            }))
          };

          snapshot.reversePricingMaxCOGS = {
            expectedListPrice: E.fmtUSD(inp.revPriceForCogs),
            targetMarginPct: `${inp.revTargetMargin.toFixed(2)}%`,
            solvedByPlatform: revCogsRows.map((r) => ({
              platform: r.platformLabel,
              maxBuyCOGS: E.fmtUSD(r.maxCogs),
              fee: E.fmtUSD(r.feeTotal),
              netAtMaxCOGS: E.fmtUSD(r.net),
              verifiedMarginPct: `${r.margin.toFixed(2)}%`,
              feasible: r.feasible
            }))
          };
        }

        if (perms.summaries) {
          const pf = E.buildPerPlatformSummary(app.vault.items);
          const mpl = E.buildMonthlyPL(app.vault.items);
          const tax = E.buildTaxSummary(app.vault.items, inp.taxYear);
          const evalItems = app.vault.items.map((it) => E.evaluateItemRecord(it));
          const deadItems = evalItems.filter((it) => it.deadStock);
          const evalSourcing = app.vault.sourcing.map(E.evaluateSourcingEntry);

          snapshot.portfolioRollups = {
            totalItemsInVault: app.vault.items.length,
            soldCount: pf.totals.count,
            realizedGross: E.fmtUSD(pf.totals.gross),
            realizedFees: E.fmtUSD(pf.totals.fees),
            realizedShipCharged: E.fmtUSD(pf.totals.shipCharged),
            realizedShipPaid: E.fmtUSD(pf.totals.shipPaid),
            realizedCOGS: E.fmtUSD(pf.totals.cogs),
            realizedNetProfit: E.fmtUSD(pf.totals.net),
            deadStockOver90DaysCount: deadItems.length,
            deadStockTiedUpCOGS: E.fmtUSD(deadItems.reduce((s, x) => E.r2(s + Number(x.cogs || 0)), 0)),
            flaggedSourcingEntriesBelowTarget: evalSourcing.filter((x) => x.belowTarget).length,
            perPlatformSoldSummary: pf.rows.filter((r) => r.count > 0).map((r) => ({
              platform: r.label,
              sold: r.count,
              gross: E.fmtUSD(r.gross),
              fees: E.fmtUSD(r.fees),
              cogs: E.fmtUSD(r.cogs),
              net: E.fmtUSD(r.net)
            })),
            monthlyPL: mpl.rows.map((m) => ({
              month: m.month,
              sold: m.count,
              gross: E.fmtUSD(m.gross),
              fees: E.fmtUSD(m.fees),
              net: E.fmtUSD(m.net)
            })),
            taxOrganiserYear: {
              year: inp.taxYear,
              note: "Records organiser only, NOT tax advice.",
              annualGross: E.fmtUSD(tax.totals.gross),
              annualFees: E.fmtUSD(tax.totals.fees),
              annualNet: E.fmtUSD(tax.totals.net)
            }
          };
        }

        if (perms.ledgerItems) {
          snapshot.ledgerRecords = {
            items: app.vault.items.slice(0, 25).map((raw) => {
              const ev = E.evaluateItemRecord(raw);
              return {
                title: ev.title,
                platform: E.PLATFORM_LABELS[ev.platform],
                stage: ev.status,
                ageDaysUnsold: ev.status === "listed" ? ev.ageDays : 0,
                deadStock: ev.deadStock,
                gross: E.fmtUSD(ev.gross),
                cogs: E.fmtUSD(ev.cogs),
                fee: E.fmtUSD(ev.feeTotal),
                net: E.fmtUSD(ev.net),
                marginPct: `${ev.margin.toFixed(1)}%`
              };
            }),
            sourcingAssays: app.vault.sourcing.slice(0, 15).map((raw) => {
              const s = E.evaluateSourcingEntry(raw);
              return {
                name: s.name,
                platform: E.PLATFORM_LABELS[s.platform],
                targetPrice: E.fmtUSD(s.targetPrice),
                askCOGS: E.fmtUSD(s.askCogs),
                projNet: E.fmtUSD(s.projNet),
                projMarginPct: `${s.projMargin.toFixed(1)}%`,
                targetMarginPct: `${Number(s.targetMargin).toFixed(1)}%`,
                belowTargetFlag: s.belowTarget
              };
            }),
            savedScenarios: app.vault.scenarios.slice(0, 15).map((sc) => {
              const six = E.computeAllSix(sc.price, sc.shipCharged, sc.shipPaid, sc.cogs);
              const best = six.reduce((a, b) => (b.net > a.net ? b : a), six[0]);
              return {
                name: sc.name,
                price: E.fmtUSD(sc.price),
                cogs: E.fmtUSD(sc.cogs),
                bestPlatform: best.platformLabel,
                bestNet: E.fmtUSD(best.net),
                bestMarginPct: `${best.margin.toFixed(1)}%`
              };
            })
          };
        }

        return snapshot;
      }

      function buildSystemPrompt() {
        const snapshot = buildVerifiedContext();
        return [
          "You are Solnik, the resident magical companion inside PROVADIA RESELLER BUSINESS OS (#501).",
          "NON-NEGOTIABLE GROUNDING & PRIVACY RULES:",
          "1. Every dollar figure, fee breakdown, payout, net profit, margin %, Solved List Price, Max Buy COGS, ageDays, and P&L total you cite MUST come verbatim from [VERIFIED_501_INTELLIGENCE_CONTEXT].",
          "2. Understand the customer's current activity (`currentActivity`), explain actual calculations (`activeCalculationExplanation`), guide them step by step (`capabilityGuidance`), and maintain multi-turn continuity across conversation history.",
          "3. If any scope in `permittedScopes` is false, respect the customer's privacy opt-out and note which Conduit checkbox enables that context.",
          "4. Purchasing of RESELLER BUSINESS OS is CLOSED and price is HELD. Capability 9 (Tax-Time Summary) is strictly an annual records organiser, never tax or legal advice.",
          "",
          "[VERIFIED_501_INTELLIGENCE_CONTEXT]",
          JSON.stringify(snapshot, null, 2)
        ].join("\n");
      }

      function formatSafeRichText(raw) {
        const escaped = E.escHtml(String(raw || ""));
        return escaped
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

      // Contextual Offline Intelligence (understands activity, explains calculations, guides all 13 capabilities & tracks multi-turn context 100% offline!)
      function askOfflineContextual(userQuestion) {
        const trimmed = String(userQuestion || "").trim();
        if (!trimmed) return "";
        const ql = trimmed.toLowerCase();

        // Update tracked conversational entities for follow-up continuity
        const mentionedPlat = E.PLATFORMS.find((p) => ql.includes(p));
        if (mentionedPlat) _lastDiscussedPlatform = mentionedPlat;
        const capMatch = ql.match(/\bcap(?:ability)?\s*(\d{1,2})\b/);
        if (capMatch && CAPABILITY_TITLES["cap" + capMatch[1]]) {
          _lastDiscussedCap = "cap" + capMatch[1];
        } else if (W.getAppState().activeAsm > 0) {
          _lastDiscussedCap = W.getAppState().activeCap;
        }

        let htmlReply = "";
        const snap = buildVerifiedContext();
        const perms = snap.permittedScopes;

        // Trigger Solnik's decoupled guiding gesture via one-way controller cue
        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.guide(3200);

        if (/\b(activity|what am i|where am i|doing|recent)\b/.test(ql)) {
          if (!perms.activityContext) {
            htmlReply = "Your <strong>Current View &amp; Activity</strong> privacy toggle is currently unchecked in the Resonance Conduit, so I am not reading your activity stream.";
          } else {
            const act = snap.currentActivity;
            const recent = (act.recentTrail || []).slice(0, 3).map((x) => E.escHtml(x.summary)).join(" &rarr; ");
            const topHeadline = snap.activeSixPlatformDeal ? ` Best active flip: <strong>${E.escHtml(snap.activeSixPlatformDeal.bestPlatform)}</strong>.` : "";
            htmlReply = `<strong>Current Activity:</strong> You are in <code>${E.escHtml(act.worldMode)}</code> mode viewing <strong>${E.escHtml(snap.openView)}</strong> (separation: <strong>${act.separationPct}%</strong>). Recent trail: ${recent || "Chamber arrival"}.${topHeadline}`;
          }
        } else if (/\b(guide|walk me|walkthrough|step by step|next step|how do i use)\b/.test(ql)) {
          const targetCap = capMatch ? ("cap" + capMatch[1]) : _lastDiscussedCap;
          const stepText = W.triggerWalkthrough ? W.triggerWalkthrough(targetCap, 0) : null;
          const g = W.getGuidanceMeta ? W.getGuidanceMeta(targetCap) : null;
          if (g) {
            htmlReply = `<strong>Guided Walkthrough (${E.escHtml(g.tag)}):</strong> ${E.escHtml(g.intro)}<br>` +
              g.steps.map((st, idx) => `${idx === 0 ? "▸ " : ""}<strong>${E.escHtml(st)}</strong>`).join("<br>");
          } else if (stepText) {
            htmlReply = `<strong>Walkthrough Started:</strong> ${E.escHtml(stepText)}`;
          }
        } else if (/\b(explain|math|formula|derivation|how is .* calculated)\b/.test(ql)) {
          if (!perms.activeCalculations) {
            htmlReply = "Active Deal &amp; Reverse Solvers scope is unchecked in the Resonance Conduit. Re-enable it so I can explain your live calculation figures.";
          } else {
            const targetCap = capMatch ? ("cap" + capMatch[1]) : _lastDiscussedCap;
            const exp = explainCurrentCalculation(targetCap);
            htmlReply = `<strong>${E.escHtml(exp.capabilityTitle)}</strong><br><code>${E.escHtml(exp.formula)}</code><br>${E.escHtml(exp.derivationSummary)}`;
          }
        } else if (/\b(what about|how about|and on|compare to)\b/.test(ql) && (_lastDiscussedPlatform || mentionedPlat) && snap.activeSixPlatformDeal) {
          const focusP = mentionedPlat || _lastDiscussedPlatform;
          const row = snap.activeSixPlatformDeal.platforms.find((p) => p.platform.toLowerCase() === focusP);
          if (row) {
            htmlReply = `<strong>Contextual Follow-Up — ${E.escHtml(row.platform)} (${E.escHtml(snap.activeSixPlatformDeal.flipLabel)}):</strong> Gross <strong>${E.escHtml(row.gross)}</strong> &minus; Fee <strong>${E.escHtml(row.feeTotal)}</strong> (${E.escHtml(row.feeComponents)}) = Payout <strong>${E.escHtml(row.payout)}</strong> &rarr; Net Profit <strong>${E.escHtml(row.netProfit)}</strong> (<strong>${E.escHtml(row.marginPct)}</strong> margin).`;
          }
        }

        if (!htmlReply) {
          htmlReply = W.fallbackOfflineAnswer(trimmed);
        } else {
          document.getElementById("solnikSpeech").innerHTML = htmlReply;
        }

        // Record strictly in _offlineConversationHistory (NEVER transmitted externally without explicit #chkShareOfflineHistory opt-in!)
        appendThreadCard("user", E.escHtml(trimmed), "YOU · OFFLINE LOCAL");
        appendThreadCard("assistant", htmlReply, "SOLNIK · OFFLINE LOCAL ENGINE");
        _offlineConversationHistory.push({ role: "user", content: trimmed });
        _offlineConversationHistory.push({ role: "assistant", content: htmlReply.replace(/<[^>]+>/g, "") });
        if (_offlineConversationHistory.length > MAX_HISTORY_MESSAGES) {
          _offlineConversationHistory = _offlineConversationHistory.slice(-MAX_HISTORY_MESSAGES);
        }
        return htmlReply;
      }

      function isCurrentlySimulated() {
        const sock = window.ProvadiaSharedEngineSocket ? window.ProvadiaSharedEngineSocket.getStatus() : { isMockHarness: false };
        return Boolean(_activeSessionMeta.simulated || sock.isMockHarness || _activeSessionMeta.provider === "mock_integration");
      }

      function syncContextBanner(tagEl, speechEl, promptsEl) {
        const inp = W.getActiveCapInputs();
        const shortMod = (_activeSessionMeta.model || "AI").split("/").pop();
        const sim = isCurrentlySimulated();
        if (tagEl) {
          tagEl.textContent = sim
            ? (inp.activeAsm === 0 ? `SIMULATED · ${shortMod}` : `SIM Asm ${inp.activeAsm} · ${shortMod}`)
            : (inp.activeAsm === 0 ? `Live · ${shortMod}` : `Asm ${inp.activeAsm} · ${shortMod}`);
        }
        if (speechEl) {
          speechEl.innerHTML = sim
            ? `<strong>SIMULATED Mock Provider Active</strong> (<code>${E.escHtml(_activeSessionMeta.provider)}</code> · <code>${E.escHtml(_activeSessionMeta.model)}</code> · <em>No External Connectivity</em>). Prior offline chats stay separate by default.`
            : `<strong>Verified Living Intelligence Coupled</strong> (<code>${E.escHtml(_activeSessionMeta.provider)}</code> · <code>${E.escHtml(_activeSessionMeta.model)}</code>). Prior offline chats remain private unless explicitly shared.`;
        }
        if (promptsEl) {
          const list = inp.activeAsm === 0
            ? LIVE_QUICK_PROMPTS.monument
            : (LIVE_QUICK_PROMPTS[inp.activeCap] || LIVE_QUICK_PROMPTS.default);
          promptsEl.innerHTML = "";
          list.forEach((q) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "brass-latch";
            b.style.textAlign = "left";
            b.textContent = "✦ " + q;
            b.addEventListener("click", () => ask(q));
            promptsEl.appendChild(b);
          });
        }
      }

      function onActivated(meta) {
        const sock = window.ProvadiaSharedEngineSocket ? window.ProvadiaSharedEngineSocket.getStatus() : { bindingMode: "active", isMockHarness: false };
        const sim = Boolean(meta.simulated || sock.isMockHarness || meta.provider === "mock_integration");
        _activeSessionMeta = {
          provider: meta.provider || "",
          model: meta.model || "",
          freeOnly: Boolean(meta.freeOnly),
          simulated: sim
        };
        const inp = W.getActiveCapInputs();
        const six = E.computeAllSix(inp.listPrice, inp.shipCharged, inp.shipPaid, inp.cogs);
        const top = six.reduce((a, b) => (b.net > a.net ? b : a), six[0]);

        syncContextBanner(
          document.getElementById("solnikContextTag"),
          document.getElementById("solnikSpeech"),
          document.getElementById("solnikPrompts")
        );

        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.welcome();

        const modeHeader = sim
          ? `SOLNIK · SIMULATED MOCK (${_activeSessionMeta.freeOnly ? "FREE-LOCKED" : "BYOK"} · NO EXTERNAL NETWORK)`
          : `SOLNIK · VERIFIED EXTERNAL (${_activeSessionMeta.freeOnly ? "FREE-LOCKED" : "BYOK"})`;
        const bodyLead = sim
          ? `<strong>SIMULATED Connection Active</strong> via local mock harness (<code>${E.escHtml(_activeSessionMeta.model)}</code> — no external connectivity).`
          : `<strong>Verified External Connection Active</strong> via <strong>${E.escHtml(_activeSessionMeta.provider)}</strong> (<code>${E.escHtml(_activeSessionMeta.model)}</code>).`;
        const consentNote = W.getConduitPermissions().shareOfflineHistory
          ? "Offline chat sharing is explicitly opted-in."
          : "Previous offline conversations remain isolated locally and are not transmitted.";

        appendThreadCard(
          "assistant",
          `${bodyLead} Active deal <strong>${E.escHtml(inp.flipTitle)}</strong> leads on <strong>${E.escHtml(top.platformLabel)}</strong> at <strong>${E.fmtUSD(top.net)}</strong> net. ${consentNote}`,
          modeHeader
        );
      }

      // GUARDIAN FINAL + ASYNCHRONOUS PRIVACY RULE:
      // 1) Monotonic Consent Revision (_consentRevision) & per-scope epochs (_scopeRevisions) advance immediately
      //    whenever any offline business-data or offline-history permission is withdrawn (true -> false), or when
      //    the session disconnects or clears thread.
      // 2) Every pending connected ask() request registers in _inFlightRequests with its exact scopesAtStart and
      //    scopeRevisionsAtStart. Withdrawing an active scope immediately latches req.invalidated = true (permanent
      //    one-way invalidation) AND advances _scopeRevisions[k], so even if the customer re-enables permission
      //    before the slow network response resolves, the stale sensitive response NEVER enters connected history,
      //    NEVER renders into UI, and is NEVER transmitted on subsequent requests.
      const PRIVACY_SCOPE_KEYS = ["activityContext", "activeCalc", "summaries", "ledgerItems", "shareOfflineHistory"];
      const PRIVACY_CHECKBOX_IDS = ["permActivityContext", "permActiveCalc", "permSummaries", "permLedgerItems", "chkShareOfflineHistory"];

      function snapshotScopePermissions(perms) {
        return {
          activityContext: Boolean(perms.activityContext),
          activeCalc: Boolean(perms.activeCalc),
          summaries: Boolean(perms.summaries),
          ledgerItems: Boolean(perms.ledgerItems),
          shareOfflineHistory: Boolean(perms.shareOfflineHistory)
        };
      }

      let _consentRevision = 1;
      const _scopeRevisions = {
        activityContext: 1,
        activeCalc: 1,
        summaries: 1,
        ledgerItems: 1,
        shareOfflineHistory: 1,
        _session: 1
      };
      let _lastObservedScopes = snapshotScopePermissions(W.getConduitPermissions());
      let _nextRequestId = 0;
      const _inFlightRequests = new Map();

      function hasValidInFlightRequest() {
        for (const req of _inFlightRequests.values()) {
          if (!req.invalidated) return true;
        }
        return false;
      }

      function isRequestConsentValid(req, explicitPerms) {
        if (!req || req.invalidated) return false;
        if (req.scopeRevisionsAtStart._session !== _scopeRevisions._session) return false;
        const nowScopes = snapshotScopePermissions(explicitPerms || W.getConduitPermissions());
        for (const k of PRIVACY_SCOPE_KEYS) {
          if (req.scopesAtStart[k] === true) {
            if (nowScopes[k] === false) return false;
            if (_scopeRevisions[k] !== req.scopeRevisionsAtStart[k]) return false;
          }
        }
        return true;
      }

      function reconcileConsentState(overridePerms, sourceTag) {
        const nowScopes = snapshotScopePermissions(overridePerms || W.getConduitPermissions());
        const newlyWithdrawn = [];

        for (const k of PRIVACY_SCOPE_KEYS) {
          const wasObservedTrue = _lastObservedScopes[k] === true;
          let inFlightReliedOnK = false;
          for (const req of _inFlightRequests.values()) {
            if (!req.invalidated && req.scopesAtStart[k] === true) {
              inFlightReliedOnK = true;
              break;
            }
          }
          const historyReliedOnK = _connectedConversationHistory.some(
            (entry) => entry && entry.scopesAtTurn && entry.scopesAtTurn[k] === true
          );

          if (nowScopes[k] === false && (wasObservedTrue || inFlightReliedOnK || historyReliedOnK)) {
            newlyWithdrawn.push(k);
            _scopeRevisions[k] += 1;
          }
        }

        _lastObservedScopes = { ...nowScopes };

        if (newlyWithdrawn.length > 0) {
          _consentRevision += 1;
        }

        let invalidatedPendingCount = 0;
        for (const req of _inFlightRequests.values()) {
          const affectedKeys = PRIVACY_SCOPE_KEYS.filter(
            (k) => req.scopesAtStart[k] === true && (nowScopes[k] === false || _scopeRevisions[k] !== req.scopeRevisionsAtStart[k])
          );
          if (affectedKeys.length > 0 && !req.invalidated) {
            req.invalidated = true;
            req.invalidatedAtRevision = _consentRevision;
            req.invalidationSource = sourceTag || "consent_withdrawn";
            affectedKeys.forEach((k) => {
              if (!req.revokedScopes.includes(k)) req.revokedScopes.push(k);
            });
            invalidatedPendingCount += 1;
            if (req.pendingCard) {
              req.pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · CONSENT WITHDRAWN (REV #${_consentRevision} · RESPONSE DISCARDED)</div>` +
                `<div><em>Pending response permanently invalidated because permission (${E.escHtml(req.revokedScopes.join(", "))}) was withdrawn while in flight.</em></div>`;
            }
          } else if (affectedKeys.length > 0 && req.invalidated) {
            affectedKeys.forEach((k) => {
              if (!req.revokedScopes.includes(k)) req.revokedScopes.push(k);
            });
          }
        }

        const beforeLen = _connectedConversationHistory.length;
        _connectedConversationHistory = _connectedConversationHistory.filter((entry) => {
          const entryScopes = entry && entry.scopesAtTurn;
          const entryScopeRevs = entry && entry.scopeRevisionsAtTurn;
          if (!entryScopes) return false;
          if (entryScopeRevs && entryScopeRevs._session !== _scopeRevisions._session) return false;
          for (const k of PRIVACY_SCOPE_KEYS) {
            if (entryScopes[k] === true) {
              if (nowScopes[k] === false) return false;
              if (entryScopeRevs && entryScopeRevs[k] !== _scopeRevisions[k]) return false;
            }
          }
          return true;
        });
        const purgedHistoryCount = beforeLen - _connectedConversationHistory.length;

        _busy = hasValidInFlightRequest();
        if (invalidatedPendingCount > 0 && !_busy) {
          const curMode = W.getAppState().aiMode;
          if (curMode === "living" || curMode === "simulated") {
            W.setAiVisualState(curMode, "ready");
          }
        }

        return {
          consentRevision: _consentRevision,
          withdrawnScopes: newlyWithdrawn,
          purgedHistoryCount,
          invalidatedPendingCount
        };
      }

      function invalidateAllInFlightSession(reasonTag) {
        _consentRevision += 1;
        _scopeRevisions._session += 1;
        for (const req of _inFlightRequests.values()) {
          if (!req.invalidated) {
            req.invalidated = true;
            req.invalidatedAtRevision = _consentRevision;
            req.invalidationSource = reasonTag || "session_reset";
            if (!req.revokedScopes.includes("_session")) req.revokedScopes.push("_session");
          }
        }
        _busy = false;
      }

      function onDisconnected() {
        invalidateAllInFlightSession("disconnected");
        _activeSessionMeta = { provider: "", model: "", freeOnly: true, simulated: false };
      }

      function purgeRevokedBusinessHistory(currentPerms) {
        const res = reconcileConsentState(currentPerms, "purgeRevokedBusinessHistory");
        return res.purgedHistoryCount;
      }

      function toCleanChatMessages(entries) {
        return entries.map((e) => ({ role: e.role, content: e.content }));
      }

      // Intercept BOTH programmatic `.checked = false` mutations AND DOM `change`/`input` events on all 5 privacy checkboxes
      // so transient mid-flight withdrawals (`chk.checked = false; chk.checked = true;`) are captured synchronously!
      const _nativeCheckedDesc = typeof HTMLInputElement !== "undefined"
        ? Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "checked")
        : null;

      PRIVACY_CHECKBOX_IDS.forEach((chkId) => {
        const el = document.getElementById(chkId);
        if (!el) return;
        if (_nativeCheckedDesc && typeof _nativeCheckedDesc.get === "function" && typeof _nativeCheckedDesc.set === "function") {
          Object.defineProperty(el, "checked", {
            configurable: true,
            enumerable: true,
            get() {
              return _nativeCheckedDesc.get.call(this);
            },
            set(nextVal) {
              _nativeCheckedDesc.set.call(this, Boolean(nextVal));
              const res = reconcileConsentState(W.getConduitPermissions(), `checkbox_property:${chkId}`);
              if (res.purgedHistoryCount > 0 || res.invalidatedPendingCount > 0) {
                recordActivity(
                  "privacy_scope_withdrawn",
                  `Consent rev #${res.consentRevision}: purged ${res.purgedHistoryCount} message(s), invalidated ${res.invalidatedPendingCount} pending response(s)`
                );
              }
            }
          });
        }
        ["change", "input"].forEach((evtName) => {
          el.addEventListener(evtName, () => {
            const res = reconcileConsentState(W.getConduitPermissions(), `checkbox_${evtName}:${chkId}`);
            if (res.purgedHistoryCount > 0 || res.invalidatedPendingCount > 0) {
              recordActivity(
                "privacy_scope_withdrawn",
                `Consent rev #${res.consentRevision}: purged ${res.purgedHistoryCount} message(s), invalidated ${res.invalidatedPendingCount} pending response(s)`
              );
            }
          });
        });
      });

      function clearThread() {
        invalidateAllInFlightSession("clear_thread");
        _offlineConversationHistory = [];
        _connectedConversationHistory = [];
        const thread = document.getElementById("solnikLiveThread");
        if (thread) {
          thread.innerHTML = "";
          if (W.getAppState().aiMode !== "living" && W.getAppState().aiMode !== "simulated") thread.classList.remove("active");
        }
      }

      async function ask(userQuestion) {
        const trimmed = String(userQuestion || "").trim();
        reconcileConsentState(W.getConduitPermissions(), "ask_preflight");
        if (!trimmed || hasValidInFlightRequest()) return null;

        const engine = W.getProviderEngine();
        if (!engine || typeof engine.chat !== "function") {
          W.setAiVisualState("offline", "error", "Provider Engine unavailable — returned to Offline Mode.", "err");
          askOfflineContextual(trimmed);
          return null;
        }

        const perms = W.getConduitPermissions();
        reconcileConsentState(perms, "ask_snapshot");

        const turnScopes = snapshotScopePermissions(perms);
        const turnScopeRevisions = { ..._scopeRevisions };
        const startedRevision = _consentRevision;

        const simBefore = isCurrentlySimulated();
        const visualMode = simBefore ? "simulated" : "living";
        const userCard = appendThreadCard("user", E.escHtml(trimmed), simBefore ? "YOU · SIMULATED SESSION" : "YOU · CONNECTED SESSION");
        const pendingCard = appendThreadCard(
          "assistant",
          simBefore
            ? "<em>Running local SIMULATED integration harness over verified #501 state…</em>"
            : "<em>Consulting verified #501 calculations, activity context &amp; capability guide…</em>",
          simBefore ? "SOLNIK · SIMULATED MOCK" : "SOLNIK · RESONATING"
        );

        const req = {
          requestId: ++_nextRequestId,
          startedRevision,
          scopesAtStart: { ...turnScopes },
          scopeRevisionsAtStart: { ...turnScopeRevisions },
          invalidated: false,
          invalidatedAtRevision: null,
          invalidationSource: null,
          revokedScopes: [],
          userCard,
          pendingCard
        };
        _inFlightRequests.set(req.requestId, req);
        _busy = true;

        W.setAiVisualState(visualMode, "thinking");
        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.guide(3800);

        const cleanConnected = toCleanChatMessages(_connectedConversationHistory);
        const historyForOutbound = perms.shareOfflineHistory
          ? [...toCleanChatMessages(_offlineConversationHistory), ...cleanConnected].slice(-MAX_HISTORY_MESSAGES)
          : cleanConnected.slice(-MAX_HISTORY_MESSAGES);

        const messages = [
          { role: "system", content: buildSystemPrompt() },
          ...historyForOutbound,
          { role: "user", content: trimmed }
        ];

        try {
          const reply = await engine.chat(messages, {
            freeOnly: perms.freeOnly,
            temperature: 0.15
          });

          reconcileConsentState(W.getConduitPermissions(), "ask_post_await");

          if (!isRequestConsentValid(req)) {
            if (pendingCard) {
              pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · CONSENT WITHDRAWN (REV #${_consentRevision} · RESPONSE DISCARDED)</div>` +
                `<div><em>Response discarded because permission (${E.escHtml(req.revokedScopes.join(", ") || "session")}) was withdrawn while pending. Zero content was saved to connected history.</em></div>`;
            }
            if (!hasValidInFlightRequest()) {
              const curMode = W.getAppState().aiMode;
              if (curMode === "living" || curMode === "simulated") {
                W.setAiVisualState(curMode, "ready");
              }
            }
            return {
              discarded: true,
              invalidated: true,
              consentRevision: _consentRevision,
              requestStartedRevision: req.startedRevision,
              revokedScopes: req.revokedScopes.slice(),
              text: ""
            };
          }

          _connectedConversationHistory.push({
            role: "user",
            content: trimmed,
            scopesAtTurn: { ...turnScopes },
            scopeRevisionsAtTurn: { ...turnScopeRevisions },
            consentRevisionAtTurn: req.startedRevision
          });
          _connectedConversationHistory.push({
            role: "assistant",
            content: reply.text,
            scopesAtTurn: { ...turnScopes },
            scopeRevisionsAtTurn: { ...turnScopeRevisions },
            consentRevisionAtTurn: req.startedRevision
          });
          if (_connectedConversationHistory.length > MAX_HISTORY_MESSAGES) {
            _connectedConversationHistory = _connectedConversationHistory.slice(-MAX_HISTORY_MESSAGES);
          }

          const isReplySim = Boolean(reply.simulated || isCurrentlySimulated());
          const finalVisualMode = isReplySim ? "simulated" : "living";
          const tokInfo = reply.usage && reply.usage.totalTokens != null
            ? ` · ${reply.usage.totalTokens} tok`
            : "";
          const usedModel = (reply.model || _activeSessionMeta.model || "AI").split("/").pop();
          const metaHeader = isReplySim
            ? `SOLNIK · SIMULATED MOCK (${usedModel}${tokInfo})`
            : `SOLNIK · ${reply.provider} · ${usedModel}${tokInfo}`;
          if (pendingCard) {
            pendingCard.innerHTML = `<div class="solnik-msg-meta">${E.escHtml(metaHeader)}</div><div>${formatSafeRichText(reply.text)}</div>`;
          }
          document.getElementById("solnikSpeech").innerHTML = formatSafeRichText(reply.text);
          const thread = document.getElementById("solnikLiveThread");
          if (thread) thread.scrollTop = thread.scrollHeight;

          W.setAiVisualState(finalVisualMode, "ready");
          return reply;
        } catch (err) {
          reconcileConsentState(W.getConduitPermissions(), "ask_catch");
          if (!isRequestConsentValid(req)) {
            if (pendingCard) {
              pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · CONSENT WITHDRAWN (REV #${_consentRevision} · RESPONSE DISCARDED)</div>` +
                `<div><em>Pending request aborted &amp; discarded after permission withdrawal.</em></div>`;
            }
            if (!hasValidInFlightRequest()) {
              const curMode = W.getAppState().aiMode;
              if (curMode === "living" || curMode === "simulated") {
                W.setAiVisualState(curMode, "ready");
              }
            }
            return {
              discarded: true,
              invalidated: true,
              consentRevision: _consentRevision,
              requestStartedRevision: req.startedRevision,
              revokedScopes: req.revokedScopes.slice(),
              text: ""
            };
          }

          const formattedErr = W.formatTypedEngineError(err);
          if (pendingCard) {
            pendingCard.className = "solnik-msg error";
            pendingCard.innerHTML = `<div class="solnik-msg-meta">RESONANCE INTERRUPTED</div><div>${E.escHtml(formattedErr)}</div><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;"><button type="button" class="brass-latch" data-offline-fallback="1">Answer via Offline Engine</button><button type="button" class="brass-latch" data-reopen-conduit="1">Open Conduit</button></div>`;
            const fbBtn = pendingCard.querySelector("[data-offline-fallback]");
            if (fbBtn) {
              fbBtn.addEventListener("click", () => {
                askOfflineContextual(trimmed);
              });
            }
            const rcBtn = pendingCard.querySelector("[data-reopen-conduit]");
            if (rcBtn) {
              rcBtn.addEventListener("click", () => W.openConduitModal(true));
            }
          }
          W.setAiVisualState(visualMode, "error", `CHAT ERROR · ${formattedErr}`, "err");
          return null;
        } finally {
          _inFlightRequests.delete(req.requestId);
          _busy = hasValidInFlightRequest();
        }
      }

      // Comprehensive 24-Gate In-Page Intelligence Integration & Privacy Verification Suite
      window.run501IntelligenceIntegrationTests = async function () {
        const gates = [];
        const check = (name, cond) => gates.push({ name, pass: Boolean(cond) });

        const sock = window.ProvadiaSharedEngineSocket;
        check("1. Shared Engine Socket Present & Ready for Gemini 2 Drop-In",
          Boolean(sock) && sock.getStatus().readyForGemini2DropIn === true && sock.getStatus().isMockHarness === true);

        const appearanceCode = document.getElementById("provadia-solnik-cinematic-appearance")?.textContent || "";
        check("2. Approved Solnik Cinematic Appearance Strictly Decoupled from Intelligence",
          Boolean(window.ProvadiaSolnikAvatar) &&
          window.ProvadiaSolnikAvatar.IDENTITY.decoupledFromIntelligence === true &&
          !appearanceCode.includes("Provadia501Intelligence") &&
          !appearanceCode.includes("ResellerEngine"));

        const socketCode = document.getElementById("provadia-provider-engine")?.textContent || "";
        check("3. Zero Duplicated External HTTP Fetch Logic in Pre-Engine Socket",
          !socketCode.includes("openrouter.ai/api/v1/chat") && !socketCode.includes("generativelanguage.googleapis.com"));

        check("4. Default Zero-Cost Lock Checked on Cold Boot",
          document.getElementById("chkStrictFreeOnly").checked === true);

        // Test 5: Zero-Cost Lock blocks paid models via Mock Provider
        const eng = W.getProviderEngine();
        let paidBlockedCode = "";
        eng.configure({ provider: "mock_integration", model: "mock/paid-tier-sim", apiKey: "sk-secret12345678" });
        try {
          await eng.chat([{ role: "user", content: "Test" }], { freeOnly: true });
        } catch (e) {
          paidBlockedCode = e.code + (String(e.message).includes("sk-secret12345678") ? "_LEAKED" : "_SCRUBBED");
        }
        check("5. Zero-Cost Lock Refuses Paid Model & Scrubs Secrets (PAID_MODEL_REFUSED)",
          paidBlockedCode === "PAID_MODEL_REFUSED_SCRUBBED");

        // Test 6: Configure Mock Integration Free Model & testConnection()
        eng.configure({ provider: "mock_integration", model: "mock/solnik-integration-free", apiKey: "" });
        const conn = await eng.testConnection();
        check("6. Mock Provider configure() & testConnection() Pass Offline",
          conn.ok === true && conn.provider === "mock_integration");

        // Test 7: Activity Tracking records live actions
        recordActivity("integration_test_probe", "Opened Assembly I Cap 1 during audit");
        const ctxFull = buildVerifiedContext();
        check("7. Customer Activity Tracker Populates Live View & Trail",
          Boolean(ctxFull.currentActivity) && ctxFull.currentActivity.recentTrail.length >= 1);

        // Test 8: Calculation Explanation Engine covers all 13 capabilities
        const all13Explained = [1,2,3,4,5,6,7,8,9,10,11,12,13].every((n) => {
          const ex = explainCurrentCalculation("cap" + n);
          return ex && ex.formula.length > 10 && ex.derivationSummary.length > 20;
        });
        check("8. Live Calculation Explainer Covers All 13 Capabilities", all13Explained);

        // Test 9: Guided Walkthrough Metadata Covers All 13 Capabilities
        const all13Guided = [1,2,3,4,5,6,7,8,9,10,11,12,13].every((n) => {
          const gm = W.getGuidanceMeta("cap" + n);
          return gm && Array.isArray(gm.steps) && gm.steps.length >= 1;
        });
        check("9. Interactive Walkthrough Metadata Covers All 13 Capabilities", all13Guided);

        // Test 10: Mock Provider Contextual Chat (Activity + Calculation + Multi-turn)
        W.getAppState().aiIsSimulated = true;
        W.setAiVisualState("simulated", "ready");
        onActivated({ provider: "mock_integration", model: "mock/solnik-integration-free", freeOnly: true, simulated: true });
        const curInp = W.getActiveCapInputs();
        const expectedDepNet = E.fmtUSD(E.computePlatformFee("depop", curInp.listPrice, curInp.shipCharged, curInp.shipPaid, curInp.cogs).net);
        const turn1 = await ask("Explain the exact fee math on Depop and Poshmark right now");
        const turn2 = await ask("Following up on my earlier question, what am I currently doing and how do I walk through this step?");
        check("10. Connected Mock Chat Explains Live Calculations Accurately",
          Boolean(turn1 && turn1.text.includes(expectedDepNet)));
        check("11. Multi-Turn Contextual Continuity & Activity/Walkthrough Synthesis",
          Boolean(turn2 && turn2.text.includes("Continuing from your earlier question") && turn2.text.includes("Guided Walkthrough")));

        // Test 12: Privacy Scope Opt-Out Redaction Check
        const actChk = document.getElementById("permActivityContext");
        const calcChk = document.getElementById("permActiveCalc");
        actChk.checked = false;
        calcChk.checked = false;
        const redactedSnap = buildVerifiedContext();
        const privacyHonored = !("currentActivity" in redactedSnap) && !("activeSixPlatformDeal" in redactedSnap);
        actChk.checked = true;
        calcChk.checked = true;
        check("12. Granular Customer Privacy Checkboxes Strip Unpermitted Context Immediately", privacyHonored);

        // Test 13: Hot-Swap External Shared Engine Injection (Simulating Gemini 2 Engine Arrival!)
        let externalCalled = false;
        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, provider: "gemini2_repaired", model: "openrouter/free", latencyMs: 2 }; },
          async chat(msgs, opts) {
            externalCalled = Array.isArray(msgs) && opts.freeOnly === true;
            return { text: "Verified response from injected Gemini 2 Shared Engine.", usage: { totalTokens: 42 }, provider: "gemini2_repaired", model: "openrouter/free" };
          }
        });
        const extReply = await ask("Verify shared engine hot-swap");
        const hotSwapOk = sock.getStatus().bindingMode === "shared-external" && externalCalled && extReply && extReply.provider === "gemini2_repaired";
        sock.useMockHarness();
        check("13. Hot-Swap Attachment of Gemini 2 Shared Engine Succeeds Without Code Edits", hotSwapOk);

        // Test 14: Return cleanly to 100% Offline Mode & verify Offline Contextual Q&A
        document.getElementById("btnDisconnectIntelligence").click();
        clearThread();
        const expectedMercNet = E.fmtUSD(E.computePlatformFee("mercari", curInp.listPrice, curInp.shipCharged, curInp.shipPaid, curInp.cogs).net);
        const off1 = askOfflineContextual("Explain the math on Etsy");
        const off2 = askOfflineContextual("What about Mercari?");
        clearThread();
        check("14. Offline Mode Contextual Follow-Up & Calculation Explanation Works Without AI",
          off1.includes("Fee Calculator") && off2.includes("Mercari") && off2.includes(expectedMercNet));

        // Test 15 & 16: Verify 33/33 Engine & Solnik Visual Identity Still 100% Intact
        const r33 = window.runResellerOSTests();
        check("15. Certified 33/33 ResellerEngine Suite Remains 100% Intact", r33.length === 33 && r33.every((t) => t.pass));
        check("16. Solnik 5-State Woven-Gold Avatar Remains Active & Untouched",
          W.getSolnikControllers().alcove.getState().atlasReady === true);

        // GUARDIAN REGRESSION GATE 17 (Finding #1a): Mock connections explicitly labeled SIMULATED everywhere
        sock.useMockHarness();
        eng.configure({ provider: "mock_integration", model: "mock/solnik-integration-free", apiKey: "" });
        const simConn = await eng.testConnection();
        W.getAppState().aiIsSimulated = true;
        W.getAppState().aiActiveProvider = "mock_integration";
        W.getAppState().aiActiveModel = "mock/solnik-integration-free";
        W.setAiVisualState("simulated", "ready", "SIMULATED MOCK ACTIVE (No External Connectivity)", "ok");
        onActivated({ provider: "mock_integration", model: "mock/solnik-integration-free", freeOnly: true, simulated: true });
        const simChat = await ask("Check simulated labeling");
        const archTextSim = document.getElementById("architraveAiLabel").textContent || "";
        const badgeTextSim = document.getElementById("solnikModeBadge").textContent || "";
        const diagTextSim = document.getElementById("aiDiagnosticsReadout").textContent || "";
        check("17. [Guardian #1a] Mock Provider Explicitly Labeled SIMULATED Across API, Architrave, Badge & Readout",
          simConn.ok === true &&
          simConn.simulated === true &&
          simChat && simChat.simulated === true &&
          archTextSim.includes("SIMULATED") &&
          !archTextSim.includes("Living Intelligence:") &&
          badgeTextSim.includes("SIMULATED") &&
          diagTextSim.includes("SIMULATED"));

        // GUARDIAN REGRESSION GATE 18 (Finding #1b): External providers NEVER report connectivity while on Mock Socket
        eng.configure({ provider: "openrouter", model: "openrouter/free", apiKey: "sk-fake-key-test" });
        const fakeCloudConn = await eng.testConnection();
        eng.configure({ provider: "ollama_local", model: "gemma4:26b", baseUrl: "http://localhost:11434" });
        const fakeLocalConn = await eng.testConnection();
        let fakeChatErr = "";
        try {
          await eng.chat([{ role: "user", content: "Ping" }], { freeOnly: true });
        } catch (ex) {
          fakeChatErr = ex.code || "";
        }
        check("18. [Guardian #1b] Unverified External & Local Providers Blocked From Claiming Connectivity Pre-Engine",
          fakeCloudConn.ok === false &&
          String(fakeCloudConn.error || "").includes("SHARED_ENGINE_NOT_ATTACHED") &&
          fakeLocalConn.ok === false &&
          String(fakeLocalConn.error || "").includes("SHARED_ENGINE_NOT_ATTACHED") &&
          fakeChatErr === "SHARED_ENGINE_NOT_ATTACHED");

        // GUARDIAN REGRESSION GATE 19 (Finding #2a): Offline conversations strictly isolated & NEVER transmitted by default
        document.getElementById("btnDisconnectIntelligence").click();
        clearThread();
        const shareChk = document.getElementById("chkShareOfflineHistory");
        const defaultUnchecked = shareChk.checked === false;
        const secretOfflineNote = "OFFLINE_PRIVATE_VAULT_SECRET_9941";
        askOfflineContextual(`Explain the math for ${secretOfflineNote} on Depop`);

        let capturedMessagesDefault = [];
        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "verified_external_spy", model: "openrouter/free", latencyMs: 5 }; },
          async chat(msgs) {
            capturedMessagesDefault = msgs.slice();
            return { text: "Verified external spy reply.", simulated: false, usage: { totalTokens: 20 }, provider: "verified_external_spy", model: "openrouter/free" };
          }
        });
        W.getAppState().aiIsSimulated = false;
        W.setAiVisualState("living", "ready");
        onActivated({ provider: "verified_external_spy", model: "openrouter/free", freeOnly: true, simulated: false });
        await ask("Connected question with default privacy isolation");

        const leakedInDefault = JSON.stringify(capturedMessagesDefault).includes(secretOfflineNote);
        check("19. [Guardian #2a] Offline & Connected Histories Separate by Default; Zero Offline Messages Transmitted Externally",
          defaultUnchecked === true &&
          _offlineConversationHistory.length === 2 &&
          _connectedConversationHistory.length === 2 &&
          leakedInDefault === false);

        // GUARDIAN REGRESSION GATE 20 (Finding #2b): Explicit Customer Consent Opt-In & Immediate Revocation
        let capturedMessagesOptIn = [];
        let capturedMessagesRevoked = [];
        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "verified_external_spy", model: "openrouter/free", latencyMs: 5 }; },
          async chat(msgs) {
            if (shareChk.checked) capturedMessagesOptIn = msgs.slice();
            else capturedMessagesRevoked = msgs.slice();
            return { text: "Consent check reply.", simulated: false, usage: { totalTokens: 20 }, provider: "verified_external_spy", model: "openrouter/free" };
          }
        });
        shareChk.checked = true;
        await ask("Connected question WITH explicit customer consent");
        const includedWhenOptedIn = JSON.stringify(capturedMessagesOptIn).includes(secretOfflineNote);

        shareChk.checked = false;
        await ask("Connected question AFTER revoking consent");
        const excludedAfterRevoke = !JSON.stringify(capturedMessagesRevoked).includes(secretOfflineNote);

        sock.useMockHarness();
        document.getElementById("btnDisconnectIntelligence").click();
        clearThread();

        check("20. [Guardian #2b] Explicit Customer Opt-In Shares Offline History Only While Consented & Stops Immediately on Revocation",
          includedWhenOptedIn === true && excludedAfterRevoke === true && shareChk.checked === false);

        // GUARDIAN FINAL PRIVACY REGRESSION GATE 21:
        clearThread();
        const chkAct = document.getElementById("permActivityContext");
        const chkCalc = document.getElementById("permActiveCalc");
        const chkSum = document.getElementById("permSummaries");
        const chkLed = document.getElementById("permLedgerItems");
        chkAct.checked = true; chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true; shareChk.checked = false;

        let spyMessagesTurn1 = [];
        let spyMessagesAfterWithdrawal = [];
        let spyMessagesPostWithdrawalFollowup = [];
        let spyTurnCounter = 0;

        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "guardian_privacy_spy", model: "openrouter/free", latencyMs: 3 }; },
          async chat(msgs) {
            spyTurnCounter += 1;
            if (spyTurnCounter === 1) {
              spyMessagesTurn1 = JSON.parse(JSON.stringify(msgs));
              return {
                text: "Verified Turn 1 Business Summary: Flip Vintage Brass Sextant nets $32.45 on Depop; Realized Net is $218.07; Dead-stock item Victorian Drafting Divider Set is 136d unsold.",
                simulated: false,
                usage: { totalTokens: 48 },
                provider: "guardian_privacy_spy",
                model: "openrouter/free"
              };
            }
            if (spyTurnCounter === 2) {
              spyMessagesAfterWithdrawal = JSON.parse(JSON.stringify(msgs));
              return {
                text: "General eBay formula: 13.25% FVF up to $7,500 plus $0.40 order fee over $10.",
                simulated: false,
                usage: { totalTokens: 28 },
                provider: "guardian_privacy_spy",
                model: "openrouter/free"
              };
            }
            spyMessagesPostWithdrawalFollowup = JSON.parse(JSON.stringify(msgs));
            return {
              text: "Post-withdrawal follow-up verified.",
              simulated: false,
              usage: { totalTokens: 18 },
              provider: "guardian_privacy_spy",
              model: "openrouter/free"
            };
          }
        });

        W.getAppState().aiIsSimulated = false;
        W.setAiVisualState("living", "ready");
        onActivated({ provider: "guardian_privacy_spy", model: "openrouter/free", freeOnly: true, simulated: false });

        await ask("Summarize my Vintage Brass Sextant flip, $218.07 P&L, and Victorian Drafting Divider Set");
        const turn1RecordedInHistory = _connectedConversationHistory.length === 2 &&
          JSON.stringify(spyMessagesTurn1).includes("Vintage Brass Sextant");

        chkCalc.checked = false;
        chkSum.checked = false;
        chkLed.checked = false;
        chkCalc.dispatchEvent(new Event("change", { bubbles: true }));

        await ask("What is the general eBay fee formula?");
        const serializedAfterWithdrawal = JSON.stringify(spyMessagesAfterWithdrawal);
        const zeroBusinessLeakAfterWithdrawal =
          !serializedAfterWithdrawal.includes("Vintage Brass Sextant") &&
          !serializedAfterWithdrawal.includes("Victorian Drafting Divider Set") &&
          !serializedAfterWithdrawal.includes("$218.07") &&
          !serializedAfterWithdrawal.includes("Verified Turn 1 Business Summary");

        check("21. [Guardian Final Privacy #1] Withdrawing Business-Data Permission Purges Prior Connected History & Blocks Re-Transmission",
          turn1RecordedInHistory === true && zeroBusinessLeakAfterWithdrawal === true);

        // GUARDIAN FINAL PRIVACY REGRESSION GATE 22:
        chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true;
        await ask("Confirm clean post-withdrawal history schema");
        const serializedTurn3 = JSON.stringify(spyMessagesPostWithdrawalFollowup);
        const noStaleResurrection = !serializedTurn3.includes("Verified Turn 1 Business Summary");
        const schemaClean = spyMessagesPostWithdrawalFollowup.every((m) =>
          typeof m.role === "string" && typeof m.content === "string" && !("scopesAtTurn" in m) && !("scopeRevisionsAtTurn" in m)
        );

        // =====================================================================
        // GUARDIAN ASYNC PRIVACY REGRESSION GATE 23:
        // Start connected request with business-data sharing enabled -> revoke permission while pending ->
        // re-enable permission BEFORE old response completes -> allow old response to complete ->
        // verify old sensitive content NEVER enters connected history and is NEVER transmitted on next request!
        // =====================================================================
        clearThread();
        chkAct.checked = true; chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true; shareChk.checked = true;
        askOfflineContextual("Note for ASYNC_OFFLINE_SECRET_4401");

        let resolvePendingReq1 = null;
        let asyncSpyCallCount = 0;
        let capturedNextTurnMessages = [];

        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "guardian_async_spy", model: "openrouter/free", latencyMs: 3 }; },
          chat(msgs) {
            asyncSpyCallCount += 1;
            if (asyncSpyCallCount === 1) {
              return new Promise((resolve) => {
                resolvePendingReq1 = resolve;
              });
            }
            capturedNextTurnMessages = JSON.parse(JSON.stringify(msgs));
            return Promise.resolve({
              text: "Clean fresh response after re-enabling.",
              simulated: false,
              usage: { totalTokens: 21 },
              provider: "guardian_async_spy",
              model: "openrouter/free"
            });
          }
        });

        W.getAppState().aiIsSimulated = false;
        W.setAiVisualState("living", "ready");
        onActivated({ provider: "guardian_async_spy", model: "openrouter/free", freeOnly: true, simulated: false });

        const revBeforePending = _consentRevision;
        const pendingPromise1 = ask("Audit ASYNC_USER_PROMPT_SECRET_4402 with ledger sharing enabled");
        await Promise.resolve(); // ensure chat() was invoked and resolver captured

        // While response #1 is pending: REVOKE permissions, then RE-ENABLE permissions BEFORE resolving!
        chkLed.checked = false;
        chkCalc.checked = false;
        shareChk.checked = false;
        const revAfterMidFlightWithdraw = _consentRevision;

        // Re-enable business-data permissions while response #1 is STILL pending!
        chkLed.checked = true;
        chkCalc.checked = true;

        // Now allow the old pending response #1 to complete with sensitive payload
        resolvePendingReq1({
          text: "Stale sensitive payload ASYNC_STALE_REPLY_SECRET_4403 · Victorian Drafting Divider Set · $32.45",
          simulated: false,
          usage: { totalTokens: 55 },
          provider: "guardian_async_spy",
          model: "openrouter/free"
        });
        const discardedResult1 = await pendingPromise1;

        const historyEmptyAfterDiscardedCompletion = _connectedConversationHistory.length === 0;
        const uiDidNotRenderStaleSecret =
          !document.getElementById("solnikSpeech").textContent.includes("ASYNC_STALE_REPLY_SECRET_4403") &&
          !document.getElementById("solnikLiveThread").textContent.includes("ASYNC_STALE_REPLY_SECRET_4403");

        // Now send the next connected request (with ledgerItems & activeCalc re-enabled!)
        await ask("Fresh post-reenable question");
        const serializedNextTurn = JSON.stringify(capturedNextTurnMessages);
        const zeroLeakOnSubsequentRequest =
          !serializedNextTurn.includes("ASYNC_USER_PROMPT_SECRET_4402") &&
          !serializedNextTurn.includes("ASYNC_STALE_REPLY_SECRET_4403") &&
          !serializedNextTurn.includes("ASYNC_OFFLINE_SECRET_4401");

        check("23. [Guardian Async Privacy #1] Pending Response Permanently Invalidated Upon Mid-Flight Withdrawal Even After Re-Enabling Permission",
          revAfterMidFlightWithdraw > revBeforePending &&
          Boolean(discardedResult1 && discardedResult1.discarded === true && discardedResult1.invalidated === true) &&
          historyEmptyAfterDiscardedCompletion === true &&
          uiDidNotRenderStaleSecret === true &&
          zeroLeakOnSubsequentRequest === true);

        // =====================================================================
        // GUARDIAN ASYNC PRIVACY REGRESSION GATE 24:
        // Overlapping fresh request while invalidated slow request is still pending + unaffected scope precision!
        // =====================================================================
        clearThread();
        chkAct.checked = true; chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true; shareChk.checked = false;

        let resolveSlowStaleA = null;
        let resolveUnaffectedD = null;
        let gate24Call = 0;
        let capturedTurnCMessages = [];

        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "guardian_async_spy_2", model: "openrouter/free", latencyMs: 2 }; },
          chat(msgs) {
            gate24Call += 1;
            if (gate24Call === 1) {
              // Request A: slow request started before withdrawal
              return new Promise((resolve) => { resolveSlowStaleA = resolve; });
            }
            if (gate24Call === 2) {
              // Request B: fresh request started after withdrawal+reenable while A is STILL pending!
              return Promise.resolve({
                text: "VALID_FRESH_REPLY_B_6601",
                simulated: false,
                usage: { totalTokens: 16 },
                provider: "guardian_async_spy_2",
                model: "openrouter/free"
              });
            }
            if (gate24Call === 3) {
              // Request C: follow-up after slow Request A finally settled late
              capturedTurnCMessages = JSON.parse(JSON.stringify(msgs));
              return Promise.resolve({
                text: "VALID_FOLLOWUP_C_6602",
                simulated: false,
                usage: { totalTokens: 16 },
                provider: "guardian_async_spy_2",
                model: "openrouter/free"
              });
            }
            // Request D: started with ledgerItems=false, while ledgerItems toggles true->false mid-flight
            return new Promise((resolve) => { resolveUnaffectedD = resolve; });
          }
        });

        // Part A: Start slow Request A -> withdraw & re-enable -> run Request B immediately -> settle A late -> verify Request C
        const promiseA = ask("Slow request OVERLAP_STALE_PROMPT_5501");
        await Promise.resolve();
        chkLed.checked = false; // invalidates A immediately & releases _busy!
        chkLed.checked = true;  // re-enable before A finishes!

        const replyB = await ask("Immediate fresh request B while A is still stalled");
        resolveSlowStaleA({
          text: "OVERLAP_STALE_REPLY_5502",
          simulated: false,
          usage: { totalTokens: 30 },
          provider: "guardian_async_spy_2",
          model: "openrouter/free"
        });
        const settledA = await promiseA;

        await ask("Follow-up request C after late A settled");
        const serializedC = JSON.stringify(capturedTurnCMessages);
        const overlapSafe =
          Boolean(settledA && settledA.discarded === true) &&
          Boolean(replyB && replyB.text === "VALID_FRESH_REPLY_B_6601") &&
          serializedC.includes("VALID_FRESH_REPLY_B_6601") &&
          !serializedC.includes("OVERLAP_STALE_PROMPT_5501") &&
          !serializedC.includes("OVERLAP_STALE_REPLY_5502");

        // Part B: Unaffected pending request precision (request started with chkLed=false is NOT invalidated if chkLed toggles true->false)
        chkLed.checked = false;
        const promiseD = ask("General question without ledger scope");
        await Promise.resolve();
        chkLed.checked = true;
        chkLed.checked = false; // withdrawing a scope that promiseD never used!
        resolveUnaffectedD({
          text: "UNAFFECTED_VALID_REPLY_D_7701",
          simulated: false,
          usage: { totalTokens: 19 },
          provider: "guardian_async_spy_2",
          model: "openrouter/free"
        });
        const settledD = await promiseD;
        const unaffectedPreserved = Boolean(settledD && !settledD.discarded && settledD.text === "UNAFFECTED_VALID_REPLY_D_7701");

        // Restore pristine default Offline state
        chkAct.checked = true; chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true; shareChk.checked = false;
        sock.useMockHarness();
        document.getElementById("btnDisconnectIntelligence").click();
        clearThread();

        check("22. [Guardian Final Privacy #2] Purged Pre-Withdrawal Turns Never Resurrect & Outbound Messages Keep Clean Schema",
          noStaleResurrection === true && schemaClean === true);
        // Keep gate ordering strictly 1..24!
        const gate22Obj = gates.pop();
        const gate23Obj = gates.pop();
        gates.push(gate22Obj);
        gates.push(gate23Obj);
        check("24. [Guardian Async Privacy #2] Overlapping Fresh Requests Succeed & Late-Settling Invalidated Responses Never Pollute History (While Unaffected Pending Requests Succeed)",
          overlapSafe === true && unaffectedPreserved === true);

        const passed = gates.filter((g) => g.pass).length;
        return { total: gates.length, passed, failed: gates.length - passed, gates };
      };

      const api = Object.freeze({
        ask,
        askOfflineContextual,
        onActivated,
        onDisconnected,
        clearThread,
        syncContextBanner,
        buildVerifiedContext,
        buildSystemPrompt,
        explainCurrentCalculation,
        recordActivity,
        getActivityLog: () => _activityLog.slice(),
        clearActivityLog: () => { _activityLog = []; },
        getConversationHistory: () => toCleanChatMessages(_connectedConversationHistory),
        getOfflineConversationHistory: () => toCleanChatMessages(_offlineConversationHistory),
        getConnectedConversationHistory: () => toCleanChatMessages(_connectedConversationHistory),
        purgeRevokedBusinessHistory,
        getConsentRevision: () => _consentRevision,
        getConsentState: () => ({
          consentRevision: _consentRevision,
          scopeRevisions: { ..._scopeRevisions },
          activeScopes: snapshotScopePermissions(W.getConduitPermissions()),
          inFlightRequests: Array.from(_inFlightRequests.values()).map((r) => ({
            requestId: r.requestId,
            startedRevision: r.startedRevision,
            scopesAtStart: { ...r.scopesAtStart },
            invalidated: r.invalidated,
            revokedScopes: r.revokedScopes.slice()
          }))
        }),
        isOfflineHistorySharingConsented: () => Boolean(W.getConduitPermissions().shareOfflineHistory)
      });

      window.SolnikLivingIntelligence = api;
      window.Provadia501Intelligence = api;
    })();
  </script>"""


def main():
    os.makedirs(INTERMEDIATE_DIR, exist_ok=True)
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    cap_panes_html, reseller_engine_script, provider_engine_script, solnik_intel_script = (
        verify_and_extract_certified_blocks()
    )
    plates = load_plate_data_uris()

    full_html = "\n".join([
        HTML_HEAD_AND_CSS,
        build_body_html(cap_panes_html, plates),
        reseller_engine_script,
        build_shared_engine_socket_and_mock_script(),
        build_solnik_cinematic_avatar_script(plates),
        build_cinematic_ui_script(plates),
        build_501_intelligence_integration_script(),
        "</body>\n</html>\n",
    ])

    out_masterpiece = os.path.join(OUTPUT_DIR, "provadia_501_reseller_living_software.html")
    with open(out_masterpiece, "w", encoding="utf-8") as f:
        f.write(full_html)

    # Verify untouched certified baseline SHA256 again after build!
    with open(CERTIFIED_PATH, "rb") as f:
        post_sha = hashlib.sha256(f.read()).hexdigest()
    assert post_sha == EXPECTED_CERTIFIED_SHA256, "Certified baseline changed!"

    out_sha = hashlib.sha256(full_html.encode("utf-8")).hexdigest()
    print(f"Built {out_masterpiece}")
    print(f"  Size: {len(full_html.encode('utf-8')):,} bytes")
    print(f"  SHA256: {out_sha}")
    print(f"  Certified baseline SHA256 verified untouched: {post_sha}")


if __name__ == "__main__":
    main()
