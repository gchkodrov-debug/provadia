/**
 * PROVADIA v19.0 — Shared Public Solnik Micro-Tool Runtime
 * Zero sign-in wall · Instant offline math · 15% PROVADIA Mint Discount Calculator ·
 * "Save Your Work Free Inside Your Personal PROVADIA Sanctuary" -> POST /api/passport/tool-save -> /my_home.html
 */

export const MICROTOOLS_CATALOG_V19 = Object.freeze([
  {
    slug: 'contractor-bid-check',
    title: 'Contractor Bid Check',
    category: 'Construction & Trades',
    summary: 'Spot missing line items, deposit red flags, and hidden markup on any contractor quote in 3 seconds.',
    cartridgeUrl: '/cartridges/contractor_job_costing.prv.html',
    cartridgeName: 'Contractor Job Costing OS (.prv.html)',
    cartridgeUsd: 29,
  },
  {
    slug: 'home-care-shift-audit',
    title: 'Home-Care Shift Audit',
    category: 'Caregiving & Health',
    summary: 'Audit weekly caregiver hours, overtime thresholds, and handoff coverage gaps instantly offline.',
    cartridgeUrl: '/cartridges/home_care_compliance_os.prv.html',
    cartridgeName: 'Home-Care Compliance OS (.prv.html)',
    cartridgeUsd: 29,
  },
  {
    slug: 'hoa-reserve-check',
    title: 'HOA Reserve Check',
    category: 'Property & HOA',
    summary: 'Check HOA reserve fund percent-funded health and estimate special assessment exposure per unit.',
    cartridgeUrl: '/cartridges/hoa_board_os.prv.html',
    cartridgeName: 'HOA Board OS (.prv.html)',
    cartridgeUsd: 39,
  },
  {
    slug: 'childcare-ratio-check',
    title: 'Childcare Ratio Check',
    category: 'Education & Care',
    summary: 'Verify required adult-to-child ratios across infant, toddler, preschool, and school-age rooms.',
    cartridgeUrl: '/cartridges/childcare_licensing_os.prv.html',
    cartridgeName: 'Childcare Licensing OS (.prv.html)',
    cartridgeUsd: 29,
  },
  {
    slug: 'executor-estate-checklist',
    title: 'Executor Estate Checklist',
    category: 'Family & Legal Prep',
    summary: 'Score first-30-day probate & estate readiness across death certificates, notices, banking, and filings.',
    cartridgeUrl: '/cartridges/executor_binder_os.prv.html',
    cartridgeName: 'Executor Binder OS (.prv.html)',
    cartridgeUsd: 34,
  },
  {
    slug: 'solnik-invoice-estimator',
    title: 'Solnik Invoice Estimator',
    category: 'Billing & Cashflow',
    summary: 'Build a clean labor + materials + tax invoice subtotal with optional 15% PROVADIA Mint software discount.',
    cartridgeUrl: '/cartridges/contractor_job_costing.prv.html',
    cartridgeName: 'Contractor Job Costing OS (.prv.html)',
    cartridgeUsd: 29,
  },
  {
    slug: 'compliance-deadline-calc',
    title: 'Compliance Deadline Calc',
    category: 'Operations & Filing',
    summary: 'Calculate business-day filing deadlines, 14-day/7-day reminder dates, and late-penalty exposure.',
    cartridgeUrl: '/cartridges/home_care_compliance_os.prv.html',
    cartridgeName: 'Home-Care Compliance OS (.prv.html)',
    cartridgeUsd: 29,
  },
  {
    slug: 'salt-mint-discount-calc',
    title: 'Salt-Mint 15% Discount Calc',
    category: 'PROVADIA Economy',
    summary: 'Compare standard USD vs 15% PROVADIA Mint Discount on Sovereign Living Cartridges and bundles.',
    cartridgeUrl: '/cartridges/hoa_board_os.prv.html',
    cartridgeName: 'HOA Board OS (.prv.html)',
    cartridgeUsd: 39,
  },
  {
    slug: 'job-margin-analyzer',
    title: 'Job Margin Analyzer',
    category: 'Small Business',
    summary: 'Compute true gross margin, overhead burden, net profit, and break-even price on any field job.',
    cartridgeUrl: '/cartridges/contractor_job_costing.prv.html',
    cartridgeName: 'Contractor Job Costing OS (.prv.html)',
    cartridgeUsd: 29,
  },
  {
    slug: 'project-milestone-builder',
    title: 'Project Milestone Builder',
    category: 'Contracts & Escrow',
    summary: 'Split any project budget into balanced milestone draws with holdback protection and escrow dates.',
    cartridgeUrl: '/cartridges/contractor_job_costing.prv.html',
    cartridgeName: 'Contractor Job Costing OS (.prv.html)',
    cartridgeUsd: 29,
  },
]);

export function injectMicrotoolStyles() {
  if (document.getElementById('prv-microtool-v19-style')) return;
  const st = document.createElement('style');
  st.id = 'prv-microtool-v19-style';
  st.textContent = `
    :root {
      --mt-bg: #04070d;
      --mt-panel: rgba(8, 15, 29, 0.92);
      --mt-panel-2: rgba(5, 10, 20, 0.96);
      --mt-gold: #ecc46a;
      --mt-cyan: #54e8ff;
      --mt-emerald: #4cf0b4;
      --mt-amber: #fbbf24;
      --mt-rose: #fb7185;
      --mt-ink: #eef6ff;
      --mt-muted: #98b2cf;
      --mt-border: rgba(84, 232, 255, 0.24);
      --mt-border-gold: rgba(236, 196, 106, 0.42);
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; min-height: 100%;
      background: radial-gradient(circle at 18% 0%, #0d1d36 0%, #04070d 58%, #03050a 100%);
      color: var(--mt-ink);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .mt-wrap {
      max-width: 1120px;
      margin: 0 auto;
      padding: 20px 18px 64px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .mt-hero {
      padding: 20px 22px;
      border-radius: 18px;
      background: linear-gradient(145deg, rgba(14, 26, 48, 0.92), rgba(6, 11, 22, 0.96));
      border: 1px solid var(--mt-border-gold);
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 14px;
    }
    .mt-kicker {
      font-size: 11px; font-weight: 800; letter-spacing: 0.14em;
      text-transform: uppercase; color: var(--mt-gold);
    }
    .mt-h1 {
      font-size: clamp(22px, 3vw, 32px); font-weight: 900; color: #fff; margin: 4px 0 0;
    }
    .mt-sub {
      font-size: 13.5px; color: var(--mt-muted); margin: 6px 0 0; max-width: 720px; line-height: 1.5;
    }
    .mt-badges { display: flex; flex-wrap: wrap; gap: 8px; }
    .mt-pill {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px;
      border: 1px solid rgba(76, 240, 180, 0.48); background: rgba(76, 240, 180, 0.12); color: var(--mt-emerald);
    }
    .mt-pill.is-gold {
      border-color: rgba(236, 196, 106, 0.56); background: rgba(236, 196, 106, 0.14); color: #ffe49c;
    }
    .mt-pill.is-cyan {
      border-color: rgba(84, 232, 255, 0.48); background: rgba(84, 232, 255, 0.12); color: #8cf2ff;
    }
    .mt-grid {
      display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 18px;
    }
    @media (max-width: 860px) { .mt-grid { grid-template-columns: 1fr; } }
    .mt-card {
      padding: 18px 20px; border-radius: 16px;
      background: var(--mt-panel); border: 1px solid var(--mt-border);
      display: flex; flex-direction: column; gap: 12px;
    }
    .mt-card.is-gold { border-color: var(--mt-border-gold); }
    .mt-card-title {
      font-size: 14px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--mt-gold);
    }
    .mt-field { display: flex; flex-direction: column; gap: 5px; }
    .mt-label { font-size: 12px; font-weight: 700; color: #cfe2f7; }
    .mt-input, .mt-select {
      width: 100%; border-radius: 10px; border: 1px solid rgba(84, 232, 255, 0.30);
      background: rgba(4, 9, 18, 0.95); color: #eef6ff; padding: 9px 12px; font-size: 13.5px; outline: none;
    }
    .mt-input:focus, .mt-select:focus { border-color: var(--mt-cyan); }
    .mt-row-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    @media (max-width: 560px) { .mt-row-2 { grid-template-columns: 1fr; } }
    .mt-kpi-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .mt-kpi {
      padding: 12px 13px; border-radius: 12px; background: var(--mt-panel-2); border: 1px solid rgba(84, 232, 255, 0.20);
    }
    .mt-kpi-k { font-size: 10.5px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--mt-muted); }
    .mt-kpi-v { font-family: ui-monospace, Consolas, monospace; font-size: 21px; font-weight: 900; color: var(--mt-cyan); margin-top: 3px; }
    .mt-kpi-v.is-gold { color: var(--mt-gold); }
    .mt-kpi-v.is-emerald { color: var(--mt-emerald); }
    .mt-kpi-v.is-amber { color: var(--mt-amber); }
    .mt-kpi-v.is-rose { color: var(--mt-rose); }
    .mt-btn {
      appearance: none; border: 1px solid rgba(84, 232, 255, 0.40);
      background: rgba(14, 26, 46, 0.92); color: #eaf6ff;
      border-radius: 11px; padding: 10px 15px; font-size: 12.5px; font-weight: 800;
      letter-spacing: 0.04em; cursor: pointer; text-decoration: none; display: inline-flex;
      align-items: center; justify-content: center; gap: 8px; transition: all 140ms ease;
    }
    .mt-btn:hover { border-color: var(--mt-cyan); background: rgba(22, 46, 78, 0.96); }
    .mt-btn.is-gold {
      border-color: rgba(236, 196, 106, 0.72);
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.28), rgba(20, 34, 60, 0.96));
      color: #fff8e6;
    }
    .mt-btn.is-emerald {
      border-color: rgba(76, 240, 180, 0.68);
      background: linear-gradient(135deg, rgba(76, 240, 180, 0.24), rgba(10, 32, 40, 0.96));
      color: #e6fff6;
    }
    .mt-verdict {
      padding: 12px 14px; border-radius: 12px; background: rgba(4, 10, 20, 0.94);
      border-left: 3px solid var(--mt-cyan); font-size: 13px; line-height: 1.5; color: #dbeeff;
    }
    .mt-save-strip {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
      padding: 16px 18px; border-radius: 16px;
      background: linear-gradient(135deg, rgba(16, 36, 52, 0.92), rgba(7, 13, 25, 0.96));
      border: 1px solid rgba(76, 240, 180, 0.42);
    }
    .mt-cartridge-box {
      padding: 16px 18px; border-radius: 16px;
      background: linear-gradient(135deg, rgba(32, 24, 12, 0.88), rgba(8, 14, 26, 0.96));
      border: 1px solid var(--mt-border-gold);
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px;
    }
    .mt-status { font-family: ui-monospace, Consolas, monospace; font-size: 11.5px; color: var(--mt-emerald); min-height: 18px; }
    .mt-check-list { display: flex; flex-direction: column; gap: 7px; }
    .mt-check-item { display: flex; align-items: center; gap: 9px; font-size: 13px; color: #dcecff; cursor: pointer; }
    .mt-check-item input { width: 16px; height: 16px; accent-color: #4cf0b4; }
    .mt-footer-links { display: flex; flex-wrap: wrap; gap: 10px; font-size: 12px; color: var(--mt-muted); }
    .mt-footer-links a { color: var(--mt-cyan); text-decoration: none; }
    .mt-footer-links a:hover { text-decoration: underline; }
  `;
  document.head.appendChild(st);
}

export async function mountMicrotoolShell({
  slug,
  title,
  getSnapshot,
  saveRootId = 'mtSanctuaryStrip',
  cartridgeRootId = 'mtCartridgeBox',
} = {}) {
  injectMicrotoolStyles();

  // Mount Organization Law unified nav cleanly without blocking instant tool load
  try {
    const navMod = await import('/js/provadia_screens_nav_v18.mjs');
    if (typeof navMod.mountScreensNavV18 === 'function') {
      navMod.mountScreensNavV18({ activeId: 'tools' });
    }
  } catch { /* graceful fallback if nav module not loaded */ }

  const meta = MICROTOOLS_CATALOG_V19.find((t) => t.slug === slug) || {
    slug,
    title: title || slug,
    cartridgeUrl: '/cartridges/',
    cartridgeName: 'Sovereign Living Cartridge (.prv.html)',
    cartridgeUsd: 29,
  };

  // Render 15% PROVADIA Mint Discount + Sovereign Living Cartridge box
  const cartEl = document.getElementById(cartridgeRootId);
  if (cartEl) {
    const baseUsd = Number(meta.cartridgeUsd) || 29;
    const mintUsd = (baseUsd * 0.85).toFixed(2);
    const savedUsd = (baseUsd * 0.15).toFixed(2);
    cartEl.className = 'mt-cartridge-box';
    cartEl.innerHTML = `
      <div>
        <div class="mt-kicker">SOVEREIGN LIVING CARTRIDGE · 15% PROVADIA MINT DISCOUNT</div>
        <div style="font-size:16px;font-weight:800;color:#fff;margin-top:4px;">${meta.cartridgeName}</div>
        <div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;">
          This free micro-tool solves 20% of the job in 3 seconds. The full downloadable <code>.prv.html</code> cartridge runs offline forever with embedded Solnik Inside, JSON ledger export, and Chain 777111 Craft Seal.<br/>
          Standard USD: <strong>$${baseUsd.toFixed(2)}</strong> · With 15% PROVADIA Mint Discount: <strong style="color:#4cf0b4;">$${mintUsd}</strong> (Save <strong>$${savedUsd}</strong>)
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <a class="mt-btn is-gold" href="${meta.cartridgeUrl}">Open Living Cartridge (.prv.html)</a>
        <a class="mt-btn" href="/tools/salt-mint-discount-calc.html">15% Mint Calculator</a>
      </div>
    `;
  }

  // Render exact Sanctuary Save strip
  const saveEl = document.getElementById(saveRootId);
  if (saveEl) {
    saveEl.className = 'mt-save-strip';
    saveEl.innerHTML = `
      <div>
        <div class="mt-kicker" style="color:#4cf0b4;">ZERO SIGN-IN WALL · OPTIONAL SANCTUARY SAVE</div>
        <div style="font-size:13px;color:#dcecff;margin-top:4px;">Keep this calculation on your personal 3D Study Shelf inside MY PROVADIA (free, private, non-custodial).</div>
        <div class="mt-status" id="mtSaveStatus"></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <button type="button" class="mt-btn is-emerald" id="btnSaveToSanctuary">Save Your Work Free Inside Your Personal PROVADIA Sanctuary</button>
        <a class="mt-btn" href="/my_home.html">Open MY PROVADIA Home</a>
      </div>
    `;

    const btn = document.getElementById('btnSaveToSanctuary');
    const st = document.getElementById('mtSaveStatus');
    btn.addEventListener('click', async () => {
      const snap = typeof getSnapshot === 'function' ? getSnapshot() : {};
      const payload = {
        toolSlug: slug,
        toolTitle: title || meta.title,
        summary: snap.summary || `${meta.title} saved snapshot`,
        inputs: snap.inputs || {},
        outputs: snap.outputs || {},
        savedAtUtc: new Date().toISOString(),
      };
      btn.disabled = true;
      st.textContent = 'Saving snapshot to your Personal PROVADIA Sanctuary...';
      try {
        // Persist locally as instant backup too
        const key = `provadia_sanctuary_tool_${slug}`;
        try { localStorage.setItem(key, JSON.stringify(payload)); } catch { /* ignore */ }

        const res = await fetch('/api/passport/tool-save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res && res.ok) {
          const j = await res.json().catch(() => ({}));
          st.innerHTML = `Saved to Sanctuary (${j.saveId || 'passport-shelf'}). <a href="/my_home.html" style="color:#54e8ff;font-weight:800;">Open MY PROVADIA Sanctuary →</a>`;
        } else {
          st.innerHTML = `Saved locally in browser Sanctuary cache (API status ${res?.status || 'offline'}). <a href="/my_home.html" style="color:#54e8ff;font-weight:800;">Open MY PROVADIA Home →</a>`;
        }
      } catch {
        st.innerHTML = `Saved locally in browser Sanctuary cache. <a href="/my_home.html" style="color:#54e8ff;font-weight:800;">Open MY PROVADIA Home →</a>`;
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Mount File 304 Build 2 — Honest Offline Solnik Mind Helper inside every Free Solnik Tool
  try {
    const wrap = document.querySelector('.mt-wrap');
    if (wrap && !document.getElementById('mtOfflineSolnikV26')) {
      const mindMod = await import('/js/solnik_offline_mind_v26.mjs');
      if (mindMod && typeof mindMod.askSolnikOffline === 'function') {
        const card = document.createElement('section');
        card.id = 'mtOfflineSolnikV26';
        card.className = 'mt-card';
        card.style.borderColor = 'rgba(76, 240, 180, 0.42)';
        const defaultSeeds = {
          'contractor-bid-check': { q: 'contractr bidd check: direct 10000, ovrhead 10%, contingncy 5%, target margn 20%, retanage 10%', inp: { direct: 10000, overheadPct: 10, contingencyPct: 5, marginPct: 20, retainagePct: 10 } },
          'home-care-shift-audit': { q: 'caregiivr overtme audit: 46 hrs at $20 pay, $35 bill, 40h ot limit, 15% burdn', inp: { hrs: 46, pay: 20, bill: 35, otLimit: 40, burdenPct: 15, daysLeft: 14, chkDone: 5, chkTotal: 5, expiredCount: 0 } },
          'hoa-reserve-check': { q: 'hoa reserve check: 100 units, current balance $180000, ideal balance $400000', inp: { units: 100, reserveBal: 180000, idealBal: 400000, annualContrib: 48000, projectCost: 220000 } },
          'childcare-ratio-check': { q: 'childcare ratio check: 8 infants and 12 toddlers', inp: { infants: 8, toddlers: 12, staffInfants: 2, staffToddlers: 2 } },
          'executor-estate-checklist': { q: 'executor estate probate assets $450000, liabilities $50000, 2 beneficiaries', inp: { probateAssets: 450000, nonProbate: 100000, liabilities: 50000, adminFee: 10000, benCount: 2 } },
          'solnik-invoice-estimator': { q: 'invoice estimator: 10 labor hrs at $120, materials $800, 8% tax', inp: { laborHrs: 10, laborRate: 120, materials: 800, taxPct: 8, discountPct: 0 } },
          'compliance-deadline-calc': { q: 'compliance deadline: due in 21 days', inp: { daysUntilDue: 21 } },
          'salt-mint-discount-calc': { q: 'salt mint 15% discount on $39 cartridge', inp: { baseUsd: 39, discountPct: 15 } },
          'job-margin-analyzer': { q: 'job margin analyzer: direct 10000, overhead 10%, contingency 5%, target margin 20%', inp: { direct: 10000, overheadPct: 10, contingencyPct: 5, marginPct: 20, retainagePct: 0 } },
          'project-milestone-builder': { q: 'project milestone builder: $20000 budget with 10% holdback', inp: { budget: 20000, drawsPct: [25, 35, 30, 10], holdbackPct: 10 } },
        };
        const seed = defaultSeeds[slug] || { q: 'What is the PROVADIA 15% Mint Discount?', inp: { baseUsd: 29, discountPct: 15 } };
        const honestLabel = mindMod.HONEST_OFFLINE_LABEL || 'Offline mind — small, deterministic math + BM25 router, no internet, no key';
        card.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <div class="mt-kicker" style="color:#4cf0b4;">SOLNIK OFFLINE MIND v26.0 · KARPATHY LOOP TUNED (99.011 / 100 · &lt; 32 KB)</div>
              <div id="mtOfflineHonestFace" style="font-size:12px;color:#cde4f8;margin-top:3px;">${honestLabel}</div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <a class="mt-btn" style="padding:6px 10px;font-size:11px;" href="/karpathy_loop_proof.html">Karpathy Loop Proof</a>
              <a class="mt-btn" style="padding:6px 10px;font-size:11px;" href="/crew_university.html">Crew University</a>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" class="mt-input" id="mtOfflineQ" style="flex:1;min-width:220px;" value="${seed.q.replace(/"/g, '&quot;')}" aria-label="Ask Solnik Offline Mind" />
            <button type="button" class="mt-btn is-emerald" id="mtOfflineAskBtn">Ask Offline Solnik</button>
          </div>
          <div class="mt-verdict" id="mtOfflineOut" style="border-left-color:#4cf0b4;font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre-wrap;"></div>
        `;
        wrap.appendChild(card);
        const qEl = document.getElementById('mtOfflineQ');
        const outEl = document.getElementById('mtOfflineOut');
        const extractNumericHints = (text, fallbackInp) => {
          const merged = { ...(fallbackInp || {}) };
          const mDir = text.match(/direct\s*[:=]?\s*\$?([\d,.]+)/i);
          if (mDir) merged.direct = Number(mDir[1].replace(/,/g, ''));
          const mOh = text.match(/(?:overhead|ovrhead)\s*[:=]?\s*([\d.]+)/i);
          if (mOh) merged.overheadPct = Number(mOh[1]);
          const mCo = text.match(/(?:contingency|contingncy)\s*[:=]?\s*([\d.]+)/i);
          if (mCo) merged.contingencyPct = Number(mCo[1]);
          const mMa = text.match(/(?:margin|margn)\s*[:=]?\s*([\d.]+)/i);
          if (mMa) merged.marginPct = Number(mMa[1]);
          const mRe = text.match(/(?:retainage|retanage|holdback)\s*[:=]?\s*([\d.]+)/i);
          if (mRe) merged.retainagePct = Number(mRe[1]);
          return merged;
        };
        const renderOff = (q) => {
          const t0 = performance.now();
          const inp = extractNumericHints(q, seed.inp);
          const r = mindMod.askSolnikOffline(q, inp);
          const ms = (performance.now() - t0).toFixed(2);
          const mathStr = r.math && Object.keys(r.math).length ? ` | math=${JSON.stringify(r.math)}` : '';
          outEl.textContent = `[intent=${r.intent} · ${ms}ms · offline · $0.00] ${r.explanation}${mathStr}`;
          return r;
        };
        renderOff(seed.q);
        document.getElementById('mtOfflineAskBtn').addEventListener('click', () => renderOff(qEl.value));
        qEl.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') renderOff(qEl.value); });
        window.PROVADIA_SOLNIK_OFFLINE_V26 = { ask: renderOff, honestFace: honestLabel };
      }
    }
  } catch { /* graceful offline fallback */ }
}
