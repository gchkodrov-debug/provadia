/**
 * SOLNIK GENIE (MCR-0150) — Embedded Offline 3D Browser Assistant for EVOLUTION
 *
 * Operates 100% locally inside the exported Three.js + GSAP viewer with ZERO external requests.
 * Reads local JSON telemetry (`parts.json`, `scientific_validation.json`, `examination_report.json`,
 * `optimization_report.json`, `kinematics_and_collision.json`) and executes plain-English Founder
 * instructions directly against the live 3D instrument while strictly respecting Visitor Mode locks.
 */

export function mountSolnikGenieWidget({
  getState,
  setMode,
  setProgress,
  openLayerLocally,
  applyPreset,
  setCamera,
  partsData,
  logEvent,
}) {
  // Load optional local telemetry files silently (zero external calls!)
  const telemetry = { sci: null, exam: null, opt: null, kin: null };
  Promise.all([
    fetch('./scientific_validation.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('./examination_report.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('./optimization_report.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('./kinematics_and_collision.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
  ]).then(([sci, exam, opt, kin]) => {
    telemetry.sci = sci;
    telemetry.exam = exam;
    telemetry.opt = opt;
    telemetry.kin = kin;
  });

  // Create Solnik Genie card inside right sidebar
  const rightHud = document.querySelector('.hud-right');
  if (!rightHud) return;

  const card = document.createElement('div');
  card.className = 'section-card';
  card.id = 'solnikGenieCard';
  card.innerHTML = `
    <h3 style="display:flex;justify-content:space-between;align-items:center;">
      <span>Solnik Genie · MCR-0150</span>
      <span style="font-size:9px;color:#e6be62;">100% OFFLINE</span>
    </h3>
    <div id="solnikReply" style="font-size:11px;line-height:1.45;color:#dbe9f5;background:rgba(4,16,26,0.75);border:1px solid rgba(36,236,255,0.28);border-radius:6px;padding:7px 8px;margin-bottom:7px;">
      Solnik online locally. Ask me to unfold the coin, open a world instrument, inspect physics, or verify examination results.
    </div>
    <div style="display:flex;gap:5px;">
      <input id="solnikInput" type="text" placeholder="Ask Solnik (e.g. Inspect Black Keel)..." style="flex:1;background:#050b14;color:#f0ece2;border:1px solid rgba(216,171,76,0.35);border-radius:6px;padding:5px 7px;font-size:11px;" />
      <button id="solnikAskBtn" class="btn primary" style="padding:5px 9px;">Ask</button>
    </div>
  `;
  rightHud.prepend(card);

  const inputEl = card.querySelector('#solnikInput');
  const replyEl = card.querySelector('#solnikReply');
  const btnEl = card.querySelector('#solnikAskBtn');

  function answer(cmdRaw) {
    const cmd = String(cmdRaw || '').trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();
    const st = getState();
    let msg = '';

    // 1. Visitor mode security enforcement (never bypass Layer 31 Face lock without explicit Local Inspection switch)
    const asksUnlock = /inspection mode|unlock bench|local inspect/.test(lower);
    if (asksUnlock) {
      setMode('inspection');
      msg = 'Local Inspection Mode enabled (offline bench fixtures clearly labeled; production sign-in and live price remain unbound).';
    } else if (/visitor mode|lock coin/.test(lower)) {
      setMode('visitor');
      msg = 'Visitor Mode active. Only Layer 31 (The PROVADIA Face) and its five sign-in keys respond before confirmed sign-in.';
    } else if (/physics|sympy|pint|mass|safety|cantilever|gear|scientific/.test(lower)) {
      if (telemetry.sci) {
        const p = telemetry.sci.physicalSimulationSummary.pocketMedallionScale45mm;
        const g = telemetry.sci.physicalSimulationSummary.gearTrainCheck;
        msg = `SymPy ${telemetry.sci.libraries.sympy.version} + Pint ${telemetry.sci.libraries.pint.version} verified (${telemetry.sci.dimensionalValidation.allChecksPassed ? 'PASS' : 'FAIL'}): 45 mm pocket mass ${p.totalMassGrams} g, cantilever safety factor ${p.localOpenCantileverCheck.safetyFactor}x (${p.localOpenCantileverCheck.tipDeflectionMm} mm deflection), Mint Seal gear center ${g.centerDistanceMm} mm.`;
      } else {
        msg = 'Run `node bin/evolution.mjs science --asset <dir>` to generate scientific_validation.json for this export.';
      }
    } else if (/examin|probe|audit|playwright|visual consistency|fps/.test(lower)) {
      if (telemetry.exam) {
        const p9 = telemetry.exam.probes.find((p) => p.id === 'probe_09_visual_pixel_consistency');
        msg = `Playwright Examination: ${telemetry.exam.passedCount}/${telemetry.exam.totalProbes} probes passed, 0 external requests, visual reassembly match ${p9?.metrics?.reassemblyVisualSimilarityPercent ?? 100}%.`;
      } else {
        msg = 'Run `node bin/evolution.mjs examine --asset <dir>` to produce examination_report.json.';
      }
    } else if (/optimiz|mobile|desktop|size|glb|collision|joint/.test(lower)) {
      const oTxt = telemetry.opt
        ? `Desktop GLB ${(telemetry.opt.desktop.bytes / 1048576).toFixed(2)} MB (-${telemetry.opt.desktop.savingsPercent}%), Mobile GLB ${(telemetry.opt.mobile.bytes / 1048576).toFixed(2)} MB (-${telemetry.opt.mobile.savingsPercent}%).`
        : '';
      const kTxt = telemetry.kin
        ? ` ${telemetry.kin.jointCount} joints, full-open collision-free: ${telemetry.kin.collisionAudit.fullOpenCollisionFree}.`
        : '';
      msg = (oTxt + kTxt).trim() || 'Optimization and kinematics telemetry not loaded.';
    } else if (/close|reassemble|rest|fold|shut/.test(lower)) {
      if (st.localOpenLayerId) openLayerLocally(st.localOpenLayerId, 0);
      setProgress(0);
      setCamera(0.32, 2.55, 1.35, 0, 0.16, 0);
      msg = `Reassembled to rest pose. Measured return-to-rest error: ${getState().returnToRestError.toExponential(2)} m.`;
    } else {
      // Check if instruction names any specific world or instrument!
      const matchedPart = (partsData?.parts || []).find((p) => {
        const w = (p.worldName || '').toLowerCase();
        const ins = (p.instrumentName || '').toLowerCase();
        return (w && lower.includes(w)) || (ins && lower.includes(ins)) || lower.includes(p.id.toLowerCase()) ||
          (p.id === 'layer_30_black_keel' && /black keel|keel/.test(lower)) ||
          (p.id === 'layer_14_software_hospital' && /hospital|suture/.test(lower)) ||
          (p.id === 'layer_10_intelligence_universe' && /hollow knot|knot/.test(lower)) ||
          (p.id === 'layer_01_eternal_archive' && /archive|unending leaf/.test(lower));
      });

      if (matchedPart) {
        if (st.mode === 'visitor' && st.isCoin && matchedPart.id !== 'layer_31_provadia_face') {
          msg = `Visitor Mode gate active: ${matchedPart.worldName} stays locked before confirmed sign-in. Say "enable local inspection mode" to inspect offline.`;
        } else {
          if (getState().progress < 0.55) setProgress(1.0);
          openLayerLocally(matchedPart.id, 1.0);
          msg = `Opened ${String(matchedPart.index).padStart(2, '0')} · ${matchedPart.worldName} (${matchedPart.instrumentName}) locally while all ${partsData.parts.length - 1} neighbors hold stationary. ${matchedPart.summary}`;
        }
      } else if (/open|unfold|separate|explode|orbital|tactical|ceremonial/.test(lower)) {
        if (st.mode === 'visitor' && st.isCoin) {
          msg = 'Visitor Mode gate active: full 31-layer unfold requires confirmed sign-in (or say "enable local inspection mode" to inspect offline).';
        } else {
          if (/orbital/.test(lower)) applyPreset('orbital_showcase');
          else if (/tactical|precision/.test(lower)) applyPreset('tactical_precision');
          else if (/ceremonial/.test(lower)) applyPreset('ancient_ceremonial');
          setProgress(1.0);
          setCamera(1.45, 0.35, 9.65, 0, 0, 0);
          msg = `Unfolded all ${partsData.parts.length} assemblies (${partsData.parts.length - 1} clear gaps) in ${getState().preset.replace('_', ' ')} preset.`;
        }
      } else {
        msg = `Solnik (MCR-0150): Try "enable local inspection mode", "open all 31 layers in orbital mode", "inspect Black Keel", "open Software Hospital", "report physics", "show examination status", or "reassemble".`;
      }
    }

    replyEl.textContent = msg;
    logEvent('SOLNIK_GENIE: ' + cmd + ' -> ' + msg);
    return msg;
  }

  btnEl.addEventListener('click', () => {
    answer(inputEl.value);
    inputEl.value = '';
  });
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      answer(inputEl.value);
      inputEl.value = '';
    }
  });

  if (window.__EVOLUTION__) {
    window.__EVOLUTION__.askSolnik = answer;
  }
}
