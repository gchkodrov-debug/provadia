/**
 * PROVADIA v19.0 (FILE 254 — 3-SECOND SOLNIK LIVE DEMO WORKER)
 * ----------------------------------------------------------------------------
 * Reusable offline-first Solnik (MCR-0150) domain computation engine.
 * Computes real domain math in < 50ms at $0.00 cost with zero external CDN
 * or API dependency (optional ephemeral BYOK wake supported, never persisted).
 *
 * Domains:
 *   - contractor : Contractor Job-Costing & Bid Margin Analyzer
 *   - home_care  : Home Care Shift & Compliance Audit
 *   - hoa        : HOA Reserve Fund Health Analyzer
 *   - childcare  : Childcare Licensing Staff-to-Child Ratio Check
 *   - executor   : Executor Estate & Probate Readiness Checklist
 *
 * Exports:
 *   - SOLNIK_DEMO_DOMAINS
 *   - runSolnikDemo(domain, input)
 *   - mountSolnikDemoWidget(container, defaultDomain, opts)
 */

export const SOLNIK_DEMO_DOMAINS = Object.freeze({
  contractor: {
    id: 'contractor',
    label: 'Contractor Job-Costing',
    cartridgeUrl: '/cartridges/contractor_job_costing.prv.html',
    cartridgePriceUsd: 49,
    toolUrl: '/tools/contractor-bid-check.html',
    summary: 'Compute true bid price, gross margin, break-even floor, and 15% PROVADIA Mint Discount in 3 seconds.',
    fields: [
      { key: 'materialsUsd', label: 'Materials ($)', type: 'number', defaultValue: 4800, min: 0, step: 100 },
      { key: 'laborHours', label: 'Labor Hours', type: 'number', defaultValue: 42, min: 0, step: 1 },
      { key: 'laborRateUsd', label: 'Labor Rate ($/hr)', type: 'number', defaultValue: 75, min: 0, step: 5 },
      { key: 'overheadPct', label: 'Overhead (%)', type: 'number', defaultValue: 14, min: 0, max: 60, step: 1 },
      { key: 'targetMarginPct', label: 'Target Margin (%)', type: 'number', defaultValue: 28, min: 5, max: 70, step: 1 },
    ],
  },
  home_care: {
    id: 'home_care',
    label: 'Home Care Compliance',
    cartridgeUrl: '/cartridges/home_care_compliance_os.prv.html',
    cartridgePriceUsd: 59,
    toolUrl: '/tools/home-care-shift-audit.html',
    summary: 'Audit caregiver shift hours, overtime exposure, client-to-aide ratio, and documentation readiness.',
    fields: [
      { key: 'weeklyHours', label: 'Caregiver Weekly Hrs', type: 'number', defaultValue: 46, min: 0, step: 1 },
      { key: 'baseWageUsd', label: 'Base Wage ($/hr)', type: 'number', defaultValue: 22, min: 0, step: 1 },
      { key: 'activeClients', label: 'Active Clients', type: 'number', defaultValue: 18, min: 1, step: 1 },
      { key: 'certifiedAides', label: 'Certified Aides', type: 'number', defaultValue: 6, min: 1, step: 1 },
      { key: 'missingLogs', label: 'Unsigned Shift Logs', type: 'number', defaultValue: 1, min: 0, step: 1 },
    ],
  },
  hoa: {
    id: 'hoa',
    label: 'HOA Reserve Health',
    cartridgeUrl: '/cartridges/hoa_board_os.prv.html',
    cartridgePriceUsd: 59,
    toolUrl: '/tools/hoa-reserve-check.html',
    summary: 'Measure Percent Funded reserve health, special-assessment risk, and per-unit monthly gap.',
    fields: [
      { key: 'reserveBalanceUsd', label: 'Current Reserve ($)', type: 'number', defaultValue: 185000, min: 0, step: 5000 },
      { key: 'fullyFundedUsd', label: 'Fully Funded Target ($)', type: 'number', defaultValue: 320000, min: 1000, step: 5000 },
      { key: 'unitsCount', label: 'Total Units', type: 'number', defaultValue: 48, min: 1, step: 1 },
      { key: 'monthlyReserveContribUsd', label: 'Monthly Reserve Inflow ($)', type: 'number', defaultValue: 3200, min: 0, step: 100 },
    ],
  },
  childcare: {
    id: 'childcare',
    label: 'Childcare Licensing Ratios',
    cartridgeUrl: '/cartridges/childcare_licensing_os.prv.html',
    cartridgePriceUsd: 59,
    toolUrl: '/tools/childcare-ratio-check.html',
    summary: 'Verify staff-to-child licensing ratios across infant, toddler, preschool, and school-age rooms.',
    fields: [
      { key: 'ageGroup', label: 'Room Age Group', type: 'select', defaultValue: 'toddler', options: ['infant', 'toddler', 'preschool', 'school_age'] },
      { key: 'childrenPresent', label: 'Children Present', type: 'number', defaultValue: 14, min: 0, step: 1 },
      { key: 'staffOnFloor', label: 'Qualified Staff On Floor', type: 'number', defaultValue: 2, min: 0, step: 1 },
    ],
  },
  executor: {
    id: 'executor',
    label: 'Executor Estate Checklist',
    cartridgeUrl: '/cartridges/executor_binder_os.prv.html',
    cartridgePriceUsd: 49,
    toolUrl: '/tools/executor-estate-checklist.html',
    summary: 'Score probate readiness, inventory completeness, and immediate statutory executor milestones.',
    fields: [
      { key: 'assetsInventoriedPct', label: 'Assets Inventoried (%)', type: 'number', defaultValue: 65, min: 0, max: 100, step: 5 },
      { key: 'hasCertifiedDeathCerts', label: 'Certified Death Certs Count', type: 'number', defaultValue: 6, min: 0, step: 1 },
      { key: 'creditorNoticeDaysLeft', label: 'Creditor Notice Days Left', type: 'number', defaultValue: 45, min: 0, step: 5 },
      { key: 'openAccountsCount', label: 'Open Financial Accounts', type: 'number', defaultValue: 7, min: 0, step: 1 },
    ],
  },
});

const CHILDCARE_RATIO_STANDARDS = Object.freeze({
  infant: { label: 'Infant (0-12 mo)', maxPerStaff: 4, maxGroup: 8 },
  toddler: { label: 'Toddler (1-2 yr)', maxPerStaff: 6, maxGroup: 12 },
  preschool: { label: 'Preschool (3-4 yr)', maxPerStaff: 10, maxGroup: 20 },
  school_age: { label: 'School Age (5+ yr)', maxPerStaff: 15, maxGroup: 30 },
});

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function money(v) {
  return '$' + Math.round(num(v, 0) * 100 / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function runSolnikDemo(domainId = 'contractor', rawInput = {}) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const key = String(domainId || 'contractor').toLowerCase();
  const cfg = SOLNIK_DEMO_DOMAINS[key] || SOLNIK_DEMO_DOMAINS.contractor;
  const input = {};
  cfg.fields.forEach((f) => {
    input[f.key] = rawInput[f.key] !== undefined && rawInput[f.key] !== '' ? rawInput[f.key] : f.defaultValue;
  });

  let headline = '';
  let status = 'OK';
  let metrics = [];
  let solnikAdvice = '';

  if (cfg.id === 'contractor') {
    const materials = Math.max(0, num(input.materialsUsd, 4800));
    const labor = Math.max(0, num(input.laborHours, 42)) * Math.max(0, num(input.laborRateUsd, 75));
    const directCost = materials + labor;
    const overhead = directCost * (Math.max(0, num(input.overheadPct, 14)) / 100);
    const breakEven = directCost + overhead;
    const marginFrac = Math.min(0.85, Math.max(0.05, num(input.targetMarginPct, 28) / 100));
    const recommendedBid = breakEven / (1 - marginFrac);
    const grossProfit = recommendedBid - breakEven;
    const mintDiscountPrice = cfg.cartridgePriceUsd * 0.85;
    status = marginFrac >= 0.22 ? 'HEALTHY_MARGIN' : 'THIN_MARGIN_CAUTION';
    headline = `Recommended Bid: ${money(recommendedBid)} (Net Profit ${money(grossProfit)})`;
    metrics = [
      { label: 'Direct Cost (Mat + Labor)', value: money(directCost) },
      { label: 'Break-Even Floor', value: money(breakEven) },
      { label: 'Recommended Bid', value: money(recommendedBid) },
      { label: 'Net Margin / Profit', value: `${Math.round(marginFrac * 100)}% (${money(grossProfit)})` },
      { label: 'Full Cartridge (15% Mint Discount)', value: `${money(mintDiscountPrice)} vs ${money(cfg.cartridgePriceUsd)}` },
    ];
    solnikAdvice =
      marginFrac < 0.22
        ? `Solnik MCR-0150: Your ${Math.round(marginFrac * 100)}% target margin leaves narrow buffer for material slippage. Hold your break-even floor at ${money(breakEven)} and add a 5% change-order clause.`
        : `Solnik MCR-0150: Solid job structure. Bidding ${money(recommendedBid)} protects ${money(overhead)} in overhead and delivers ${money(grossProfit)} net profit.`;
  } else if (cfg.id === 'home_care') {
    const hrs = Math.max(0, num(input.weeklyHours, 46));
    const wage = Math.max(0, num(input.baseWageUsd, 22));
    const clients = Math.max(1, num(input.activeClients, 18));
    const aides = Math.max(1, num(input.certifiedAides, 6));
    const unsigned = Math.max(0, num(input.missingLogs, 1));
    const otHours = Math.max(0, hrs - 40);
    const regularPay = Math.min(40, hrs) * wage;
    const otPay = otHours * wage * 1.5;
    const clientRatio = (clients / aides).toFixed(1);
    status = unsigned > 0 || otHours > 8 ? 'ACTION_REQUIRED' : 'AUDIT_READY';
    headline = `${status === 'AUDIT_READY' ? 'Audit Ready' : 'Compliance Action Needed'} · Weekly Payroll ${money(regularPay + otPay)}`;
    metrics = [
      { label: 'Overtime Hours (>40h)', value: `${otHours.toFixed(1)} hrs (${money(otPay)})` },
      { label: 'Total Weekly Shift Cost', value: money(regularPay + otPay) },
      { label: 'Client-to-Aide Ratio', value: `${clientRatio} : 1` },
      { label: 'Unsigned Shift Logs', value: `${unsigned} ${unsigned === 0 ? '(Clean)' : '(Fix Before Audit)'}` },
    ];
    solnikAdvice =
      unsigned > 0
        ? `Solnik MCR-0150: Close the ${unsigned} unsigned shift log(s) immediately — missing EVV/shift signatures are the #1 home-care audit finding. Redistributing ${otHours.toFixed(1)} OT hrs saves ${money(otHours * wage * 0.5)}/wk.`
        : `Solnik MCR-0150: Zero unsigned logs and balanced ${clientRatio}:1 client ratio. Watch ${otHours.toFixed(1)} weekly overtime hours to keep payroll predictable.`;
  } else if (cfg.id === 'hoa') {
    const bal = Math.max(0, num(input.reserveBalanceUsd, 185000));
    const target = Math.max(1, num(input.fullyFundedUsd, 320000));
    const units = Math.max(1, num(input.unitsCount, 48));
    const inflow = Math.max(0, num(input.monthlyReserveContribUsd, 3200));
    const pctFunded = (bal / target) * 100;
    const shortfall = Math.max(0, target - bal);
    const perUnitShortfall = shortfall / units;
    const tier = pctFunded >= 70 ? 'STRONG (70%+)' : pctFunded >= 30 ? 'FAIR (30-69%)' : 'WEAK (<30% HIGH RISK)';
    status = pctFunded >= 70 ? 'STRONG' : pctFunded >= 30 ? 'FAIR' : 'WEAK_ALERT';
    headline = `Reserve Funded: ${pctFunded.toFixed(1)}% · Tier: ${tier}`;
    metrics = [
      { label: 'Percent Funded', value: `${pctFunded.toFixed(1)}% (${tier})` },
      { label: 'Reserve Shortfall', value: money(shortfall) },
      { label: 'Implied Per-Unit Gap', value: `${money(perUnitShortfall)} / unit` },
      { label: 'Months to Close at Current Inflow', value: inflow > 0 ? `${Math.ceil(shortfall / inflow)} mos` : 'Paused' },
    ];
    solnikAdvice =
      pctFunded < 70
        ? `Solnik MCR-0150: At ${pctFunded.toFixed(1)}% funded, special-assessment risk rises on roof/paving cycles. Adding ${money(Math.max(15, perUnitShortfall / 36))}/unit/mo builds toward 70% over 36 months.`
        : `Solnik MCR-0150: Reserve health is strong at ${pctFunded.toFixed(1)}%. Keep annual reserve study updates logged in your HOA Board OS.`;
  } else if (cfg.id === 'childcare') {
    const grpKey = String(input.ageGroup || 'toddler');
    const std = CHILDCARE_RATIO_STANDARDS[grpKey] || CHILDCARE_RATIO_STANDARDS.toddler;
    const kids = Math.max(0, num(input.childrenPresent, 14));
    const staff = Math.max(0, num(input.staffOnFloor, 2));
    const requiredStaff = kids === 0 ? 0 : Math.ceil(kids / std.maxPerStaff);
    const deficit = Math.max(0, requiredStaff - staff);
    const groupExceeded = kids > std.maxGroup;
    status = deficit === 0 && !groupExceeded ? 'COMPLIANT' : 'RATIO_BREACH';
    headline =
      deficit > 0
        ? `RATIO BREACH: Need +${deficit} Qualified Staff (${std.label})`
        : groupExceeded
          ? `GROUP SIZE CAP EXCEEDED: ${kids} > ${std.maxGroup} (${std.label})`
          : `COMPLIANT: ${staff} Staff for ${kids} Children (${std.label})`;
    metrics = [
      { label: 'Room Standard', value: `1 : ${std.maxPerStaff} (Max Group ${std.maxGroup})` },
      { label: 'Required Qualified Staff', value: `${requiredStaff} staff` },
      { label: 'Current Floor Staff', value: `${staff} staff` },
      { label: 'Compliance Verdict', value: status },
    ];
    solnikAdvice =
      deficit > 0
        ? `Solnik MCR-0150: Immediate floor adjustment required — call in +${deficit} qualified floater(s) now to restore 1:${std.maxPerStaff} licensing compliance.`
        : groupExceeded
          ? `Solnik MCR-0150: Staff ratio passes, but ${kids} children exceeds the ${std.maxGroup}-child maximum group size. Split into two rooms.`
          : `Solnik MCR-0150: Room is fully compliant at 1:${std.maxPerStaff} with capacity for ${Math.max(0, Math.min(staff * std.maxPerStaff, std.maxGroup) - kids)} additional child(ren).`;
  } else {
    const invPct = Math.min(100, Math.max(0, num(input.assetsInventoriedPct, 65)));
    const certs = Math.max(0, num(input.hasCertifiedDeathCerts, 6));
    const noticeDays = Math.max(0, num(input.creditorNoticeDaysLeft, 45));
    const openAccts = Math.max(0, num(input.openAccountsCount, 7));
    const certScore = Math.min(100, (certs / 10) * 100);
    const readiness = Math.round(invPct * 0.55 + certScore * 0.25 + (noticeDays === 0 ? 20 : 10));
    status = readiness >= 80 ? 'PROBATE_ON_TRACK' : 'BINDER_IN_PROGRESS';
    headline = `Estate Readiness Score: ${readiness}% · ${openAccts} Open Account(s)`;
    metrics = [
      { label: 'Readiness Score', value: `${readiness}%` },
      { label: 'Asset Inventory Complete', value: `${invPct}%` },
      { label: 'Certified Death Certificates', value: `${certs} (Target 10+)` },
      { label: 'Creditor Notice Window', value: noticeDays > 0 ? `${noticeDays} days remaining` : 'Window Closed' },
    ];
    solnikAdvice = `Solnik MCR-0150: Priority sequence — (1) finish the remaining ${100 - invPct}% asset inventory, (2) keep ${Math.max(0, 10 - certs)} extra certified death certificate(s) on hand for ${openAccts} institutions, and (3) hold final distribution until the ${noticeDays}-day creditor period closes.`;
  }

  const elapsedMs = Math.max(1, Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0));

  return {
    ok: true,
    domain: cfg.id,
    domainLabel: cfg.label,
    persona: 'SOLNIK (MCR-0150)',
    mode: 'OFFLINE_DETERMINISTIC',
    costUsd: 0,
    elapsedMs,
    status,
    headline,
    metrics,
    solnikAdvice,
    input,
    cartridgeUrl: cfg.cartridgeUrl,
    toolUrl: cfg.toolUrl,
    computedAtUtc: new Date().toISOString(),
  };
}

export function mountSolnikDemoWidget(containerEl, defaultDomain = 'contractor', opts = {}) {
  if (!containerEl || typeof document === 'undefined') return null;
  let activeDomain = SOLNIK_DEMO_DOMAINS[defaultDomain] ? defaultDomain : 'contractor';
  let lastResult = runSolnikDemo(activeDomain, {});

  const root = document.createElement('div');
  root.className = 'solnik-demo-v19';
  root.style.cssText = [
    'display:flex',
    'flex-direction:column',
    'gap:10px',
    'padding:14px',
    'border-radius:14px',
    'background:rgba(6,13,26,0.92)',
    'border:1px solid rgba(84,232,255,0.38)',
    'color:#eef6ff',
    "font-family:'Inter',system-ui,sans-serif",
  ].join(';');

  function render() {
    const cfg = SOLNIK_DEMO_DOMAINS[activeDomain];
    root.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <div>
          <div style="font-size:10px;font-weight:800;letter-spacing:0.12em;color:#54e8ff;text-transform:uppercase;">
            SOLNIK MCR-0150 · 3-SECOND LIVE DEMO WORKER
          </div>
          <div style="font-size:14px;font-weight:800;color:#fff;">${esc(cfg.label)}</div>
        </div>
        <span style="font-size:10px;font-family:ui-monospace,Consolas,monospace;padding:3px 9px;border-radius:999px;border:1px solid rgba(76,240,180,0.48);color:#4cf0b4;background:rgba(76,240,180,0.10);">
          OFFLINE · ${lastResult.elapsedMs}ms · $0.00
        </span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        ${Object.values(SOLNIK_DEMO_DOMAINS)
          .map(
            (d) => `<button type="button" data-sd-domain="${esc(d.id)}" style="padding:5px 9px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid ${d.id === activeDomain ? '#ecc46a' : 'rgba(84,232,255,0.28)'};background:${d.id === activeDomain ? 'rgba(236,196,106,0.24)' : 'rgba(10,20,38,0.82)'};color:${d.id === activeDomain ? '#fff7dc' : '#cfe5ff'};">${esc(d.label)}</button>`
          )
          .join('')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;">
        ${cfg.fields
          .map((f) => {
            const val = lastResult.input[f.key];
            if (f.type === 'select') {
              return `<label style="display:flex;flex-direction:column;gap:4px;font-size:10.5px;color:#9ab4d2;">
                <span>${esc(f.label)}</span>
                <select data-sd-field="${esc(f.key)}" style="padding:6px 8px;border-radius:8px;border:1px solid rgba(84,232,255,0.34);background:#040b16;color:#fff;font-size:12px;">
                  ${f.options.map((o) => `<option value="${esc(o)}" ${val === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
                </select>
              </label>`;
            }
            return `<label style="display:flex;flex-direction:column;gap:4px;font-size:10.5px;color:#9ab4d2;">
              <span>${esc(f.label)}</span>
              <input type="number" data-sd-field="${esc(f.key)}" value="${esc(val)}" min="${f.min ?? ''}" max="${f.max ?? ''}" step="${f.step ?? 'any'}" style="padding:6px 8px;border-radius:8px;border:1px solid rgba(84,232,255,0.34);background:#040b16;color:#fff;font-size:12px;" />
            </label>`;
          })
          .join('')}
      </div>
      <div style="padding:10px 12px;border-radius:11px;background:rgba(4,12,24,0.92);border:1px solid rgba(236,196,106,0.40);display:flex;flex-direction:column;gap:7px;">
        <div style="font-size:13px;font-weight:800;color:#ecc46a;">${esc(lastResult.headline)}</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;">
          ${lastResult.metrics
            .map(
              (m) => `<div style="padding:6px 8px;border-radius:8px;background:rgba(10,20,36,0.82);border:1px solid rgba(84,232,255,0.18);">
                <div style="font-size:9.5px;color:#8faac8;text-transform:uppercase;">${esc(m.label)}</div>
                <div style="font-size:12px;font-weight:700;color:#fff;margin-top:2px;">${esc(m.value)}</div>
              </div>`
            )
            .join('')}
        </div>
        <div style="font-size:11.5px;line-height:1.45;color:#d6ebff;">${esc(lastResult.solnikAdvice)}</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <button type="button" data-sd-compute style="padding:7px 12px;border-radius:9px;font-size:11.5px;font-weight:800;cursor:pointer;border:1px solid #ecc46a;background:linear-gradient(135deg,rgba(236,196,106,0.28),rgba(18,38,68,0.92));color:#fff7dc;">
          Compute Now (3s Offline)
        </button>
        <a href="${esc(cfg.cartridgeUrl)}" style="text-decoration:none;padding:7px 11px;border-radius:9px;font-size:11px;font-weight:700;border:1px solid rgba(84,232,255,0.42);background:rgba(10,24,44,0.88);color:#54e8ff;">
          Open Sovereign Cartridge (.prv.html)
        </a>
        <a href="${esc(cfg.toolUrl)}" style="text-decoration:none;padding:7px 11px;border-radius:9px;font-size:11px;font-weight:700;border:1px solid rgba(76,240,180,0.42);background:rgba(10,28,36,0.88);color:#4cf0b4;">
          Full Free Tool
        </a>
      </div>
    `;

    function collectAndRun() {
      const vals = {};
      root.querySelectorAll('[data-sd-field]').forEach((el) => {
        vals[el.getAttribute('data-sd-field')] = el.value;
      });
      lastResult = runSolnikDemo(activeDomain, vals);
      if (typeof opts.onCompute === 'function') opts.onCompute(lastResult);
      render();
    }

    root.querySelectorAll('[data-sd-domain]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDomain = btn.getAttribute('data-sd-domain');
        lastResult = runSolnikDemo(activeDomain, {});
        render();
      });
    });
    root.querySelector('[data-sd-compute]')?.addEventListener('click', collectAndRun);
    root.querySelectorAll('[data-sd-field]').forEach((el) => {
      el.addEventListener('change', collectAndRun);
    });
  }

  containerEl.innerHTML = '';
  containerEl.appendChild(root);
  render();
  return {
    getLastResult: () => lastResult,
    setDomain: (d) => {
      if (SOLNIK_DEMO_DOMAINS[d]) {
        activeDomain = d;
        lastResult = runSolnikDemo(activeDomain, {});
        render();
      }
    },
  };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_SOLNIK_DEMO_V19 = {
    SOLNIK_DEMO_DOMAINS,
    runSolnikDemo,
    mountSolnikDemoWidget,
  };
}
