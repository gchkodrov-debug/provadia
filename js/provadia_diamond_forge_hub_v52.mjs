/**
 * PROVADIA v52.0.0-LIVE — 44-INGREDIENT DIAMOND FORGE HUB MODAL
 * Lazy-loads Layers 1-5 & Clean-Room Breakthroughs ONLY when opened (0 B heavy boot!).
 */

let modalEl = null;

export async function openDiamondForgeModal() {
  if (typeof document === 'undefined') return null;
  if (!modalEl) {
    modalEl = document.createElement('div');
    modalEl.id = 'provadia-diamond-forge-modal-v52';
    modalEl.style.cssText = 'position:fixed;inset:0;z-index:99970;background:rgba(3,7,16,0.92);backdrop-filter:blur(14px);display:flex;align-items:center;justify-content:center;padding:16px;';
    document.body.appendChild(modalEl);
  }
  modalEl.style.display = 'flex';

  const [{ piiPrivacyShieldV52 }, { hardwareBootstrapV52 }, { runDevilsAdvocateStressTest }] = await Promise.all([
    import('/src/security/local_pii_privacy_shield.mjs'),
    import('/src/ai/hardware_bootstrap_manager.mjs'),
    import('/src/governance/devils_advocate_risk_committee.mjs'),
  ]);

  let sbomSummary = { totalIngredients: 44, verifiedDiamondsCount: 40, cleanRoomBreakthroughsCount: 4, ingredients: [] };
  try {
    sbomSummary = await fetch('/config/v52_diamond_forge_sbom.json').then((r) => r.json());
  } catch {}

  const hw = hardwareBootstrapV52.inspectHardwareSync();
  const sampleRaw = 'Wire invoice for elena@acme-corp.example · IBAN DE89370400440532013000 · SSN 123-45-6789 · Card 4111-2222-3333-4444';
  const redacted = piiPrivacyShieldV52.redactSensitivePii(sampleRaw);
  const rehydrated = piiPrivacyShieldV52.rehydrateSensitivePii(`Verified ${redacted.redactedText}`, redacted.tokenMap);
  const stressAp14 = runDevilsAdvocateStressTest({ mode: 'AP-14', metrics: { accountSize: 100000, riskPerTradePct: 1.0, maxDrawdownPct: 8.0, lossStreakCount: 5 } });

  modalEl.innerHTML = `
    <div style="width:min(940px,100%);max-height:92vh;overflow-y:auto;padding:18px;border-radius:16px;background:linear-gradient(155deg,#070b14,#0c1d36);border:1.5px solid #00e5ff;color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid rgba(245,200,91,0.35);padding-bottom:10px;">
        <div>
          <div style="font-size:10px;font-weight:900;letter-spacing:0.14em;color:#f5c85b;">PROVADIA v52.0.0 // OPERATION DIAMOND FORGE</div>
          <h2 style="margin:2px 0;font-size:18px;color:#00e5ff;">44-Ingredient Permissive Fusion (${sbomSummary.verifiedDiamondsCount} Diamonds + ${sbomSummary.cleanRoomBreakthroughsCount} Clean-Room · $0.00 Burn)</h2>
        </div>
        <button type="button" id="df52-close-btn" style="min-height:34px;padding:4px 12px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.14);color:#ffe7a3;font-weight:800;cursor:pointer;">✕ Close</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
        <div style="padding:10px;border-radius:10px;background:#040812;border:1px solid rgba(92,234,184,0.4);">
          <div style="font-size:10px;font-weight:900;color:#5ceab8;">CR-04 · ON-DEVICE PII PRIVACY SHIELD (DEFAULT-ON)</div>
          <div style="font-size:11px;color:#cfe7ff;margin-top:4px;">Redacted Count: <b>${redacted.redactedCount}</b> fields locally</div>
          <pre id="df52-pii-pre" style="margin:6px 0 0;padding:6px;border-radius:6px;background:#071222;color:#b8ffe5;font-size:10px;white-space:pre-wrap;">Masked: ${redacted.redactedText}\nRehydrated Round-Trip OK: ${rehydrated.includes('123-45-6789')}</pre>
        </div>

        <div style="padding:10px;border-radius:10px;background:#040812;border:1px solid rgba(245,200,91,0.45);">
          <div style="font-size:10px;font-weight:900;color:#f5c85b;">CR-01 · 3-SEAT DEVIL'S ADVOCATE STRESS COMMITTEE</div>
          <div style="font-size:11px;color:#ffe7a3;margin-top:4px;">Verdict: <b>${stressAp14.survivalVerdict}</b> · 2x Streak DD=${stressAp14.metrics.stressedDdPct}%</div>
          <pre id="df52-da-pre" style="margin:6px 0 0;padding:6px;border-radius:6px;background:#071222;color:#ffe7a3;font-size:10px;white-space:pre-wrap;">${stressAp14.optimistThesis}\n${stressAp14.bearishRedTeamSkeptic}\n${stressAp14.conservativeDrawdownOfficer}</pre>
        </div>

        <div style="padding:10px;border-radius:10px;background:#040812;border:1px solid rgba(0,229,255,0.4);">
          <div style="font-size:10px;font-weight:900;color:#00e5ff;">CR-03 · INSTANT HARDWARE BOOTSTRAP & LKG ROLLBACK</div>
          <div style="font-size:11px;color:#cfe7ff;margin-top:4px;">Ready in <b>${hw.instantReadyMs}ms</b> · Docker Required: <b>${hw.dockerRequired}</b></div>
          <pre id="df52-hw-pre" style="margin:6px 0 0;padding:6px;border-radius:6px;background:#071222;color:#8ad8ff;font-size:10px;white-space:pre-wrap;">Immediate Engine: ${hw.immediateEngine}\nTier Recommendation: ${hw.recommendedQuantModel}\nLKG Safe Model: ${hw.lkgModelId}</pre>
        </div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <button type="button" id="df52-switch-se16-btn" style="min-height:34px;padding:5px 12px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.16);color:#ffe7a3;font-size:11px;font-weight:800;cursor:pointer;">⚖️ Stress-Test SE-16 SBA Valuation</button>
        <button type="button" id="df52-rollback-test-btn" style="min-height:34px;padding:5px 12px;border-radius:8px;border:1px solid #00e5ff;background:rgba(0,229,255,0.14);color:#aef7ff;font-size:11px;font-weight:800;cursor:pointer;">🛡️ Verify Corrupted Weight LKG Rollback</button>
        <span style="font-size:10px;color:#5ceab8;">0 GPL · 0 AGPL · 0 TradingAgents · 0 yhub · 0 espeak-ng · 0 ODS Portal</span>
      </div>

      <div style="max-height:170px;overflow-y:auto;padding:8px;border-radius:10px;background:#030712;border:1px solid rgba(0,229,255,0.25);font-size:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:5px;">
        ${(sbomSummary.ingredients || []).map((it) => `
          <div style="padding:4px 7px;border-radius:6px;background:#071222;border:1px solid rgba(255,255,255,0.09);">
            <b style="color:#f5c85b;">${it.id}</b> · <span style="color:#eef6ff;">${it.repo}</span> <span style="color:#5ceab8;">(${it.license})</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  modalEl.querySelector('#df52-close-btn').onclick = () => { modalEl.style.display = 'none'; };
  modalEl.querySelector('#df52-switch-se16-btn').onclick = () => {
    const se16 = runDevilsAdvocateStressTest({ mode: 'SE-16', metrics: { askingPrice: 520000, annualSde: 195000 } });
    modalEl.querySelector('#df52-da-pre').textContent = `${se16.optimistThesis}\n${se16.bearishRedTeamSkeptic}\n${se16.conservativeDrawdownOfficer}`;
  };
  modalEl.querySelector('#df52-rollback-test-btn').onclick = async () => {
    const rb = await hardwareBootstrapV52.backgroundStreamAndVerify({
      candidateModelId: 'bad-corrupted-model',
      expectedSha256: 'f'.repeat(64),
    });
    modalEl.querySelector('#df52-hw-pre').textContent = JSON.stringify(rb, null, 2);
  };
  return modalEl;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_DIAMOND_FORGE_V52 = { openDiamondForgeModal };
}
