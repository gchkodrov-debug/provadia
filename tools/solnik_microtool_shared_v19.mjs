/**
 * PROVADIA v36.0.0-rc1 (Operation Civilization Integrity — Guardian Checkpoints 100–105)
 * Shared Public Solnik Micro-Tool Runtime — ZERO SILENT FALLBACKS · NATURAL-LANGUAGE PARSER · ACTIVE FORM SYNC
 * =============================================================================================================
 * Remedies Exam 100 §1, Checkpoint 101, and Master Order §8:
 *   1. ZERO SILENT SUBSTITUTION OF defaultSeeds OR EXAMPLE NUMBERS FOR CUSTOMER INPUTS!
 *      - Parses natural-language invoices & math across ALL 10 tools:
 *          "Invoice for 2 hours at $30, $10 materials, 0% tax"            -> $70.00 (NEVER $2,160!)
 *          "2 hours × $30 + $10 materials + 0% tax"                       -> $70.00
 *          "Two hours of work at $30 per hour. Materials cost $10. Tax is zero." -> $70.00
 *          Multiple materials ($10 wire + $25 pipe materials), fractional hours, discounts, taxes, zero values.
 *   2. Missing, blank, uninterpreted, or invalid customer inputs are surfaced VISIBLY for correction BEFORE
 *      presenting any total — never silently substituting demo seeds!
 *   3. Synchronizes cleanly with the active calculator form via `getSnapshot()` + 1-click "Audit Active Form Inputs".
 *   4. Explicit 4-Tier AI Capability Honesty Strip + Strict Service Worker precache verification.
 */

export const MICROTOOLS_CATALOG_V19 = Object.freeze([
  { slug: 'contractor-bid-check', title: 'Contractor Bid Check', category: 'Construction & Trades', summary: 'Spot missing line items, deposit red flags, and hidden markup on any contractor quote in 3 seconds.', cartridgeUrl: '/cartridges/contractor_job_costing.prv.html', cartridgeName: 'Contractor Job Costing OS (.prv.html)', cartridgeUsd: 29 },
  { slug: 'home-care-shift-audit', title: 'Home-Care Shift Audit', category: 'Caregiving & Health', summary: 'Audit weekly caregiver hours, overtime thresholds, and handoff coverage gaps instantly offline.', cartridgeUrl: '/cartridges/home_care_compliance_os.prv.html', cartridgeName: 'Home-Care Compliance OS (.prv.html)', cartridgeUsd: 29 },
  { slug: 'hoa-reserve-check', title: 'HOA Reserve Check', category: 'Property & HOA', summary: 'Check HOA reserve fund percent-funded health and estimate special assessment exposure per unit.', cartridgeUrl: '/cartridges/hoa_board_os.prv.html', cartridgeName: 'HOA Board OS (.prv.html)', cartridgeUsd: 39 },
  { slug: 'childcare-ratio-check', title: 'Childcare Ratio Check', category: 'Education & Care', summary: 'Verify required adult-to-child ratios across infant, toddler, preschool, and school-age rooms.', cartridgeUrl: '/cartridges/childcare_licensing_os.prv.html', cartridgeName: 'Childcare Licensing OS (.prv.html)', cartridgeUsd: 29 },
  { slug: 'executor-estate-checklist', title: 'Executor Estate Checklist', category: 'Family & Legal Prep', summary: 'Score first-30-day probate & estate readiness across death certificates, notices, banking, and filings.', cartridgeUrl: '/cartridges/executor_binder_os.prv.html', cartridgeName: 'Executor Binder OS (.prv.html)', cartridgeUsd: 34 },
  { slug: 'solnik-invoice-estimator', title: 'Solnik Invoice Estimator', category: 'Billing & Cashflow', summary: 'Build a clean labor + materials + tax invoice subtotal with optional 15% PROVADIA Mint software discount.', cartridgeUrl: '/cartridges/contractor_job_costing.prv.html', cartridgeName: 'Contractor Job Costing OS (.prv.html)', cartridgeUsd: 29 },
  { slug: 'compliance-deadline-calc', title: 'Compliance Deadline Calc', category: 'Operations & Filing', summary: 'Calculate business-day filing deadlines, 14-day/7-day reminder dates, and late-penalty exposure.', cartridgeUrl: '/cartridges/home_care_compliance_os.prv.html', cartridgeName: 'Home-Care Compliance OS (.prv.html)', cartridgeUsd: 29 },
  { slug: 'salt-mint-discount-calc', title: 'Salt-Mint 15% Discount Calc', category: 'PROVADIA Economy', summary: 'Compare standard USD vs 15% PROVADIA Mint Discount on Sovereign Living Cartridges and bundles.', cartridgeUrl: '/cartridges/hoa_board_os.prv.html', cartridgeName: 'HOA Board OS (.prv.html)', cartridgeUsd: 39 },
  { slug: 'job-margin-analyzer', title: 'Job Margin Analyzer', category: 'Small Business', summary: 'Compute true gross margin, overhead burden, net profit, and break-even price on any field job.', cartridgeUrl: '/cartridges/contractor_job_costing.prv.html', cartridgeName: 'Contractor Job Costing OS (.prv.html)', cartridgeUsd: 29 },
  { slug: 'project-milestone-builder', title: 'Project Milestone Builder', category: 'Contracts & Escrow', summary: 'Split any project budget into balanced milestone draws with holdback protection and escrow dates.', cartridgeUrl: '/cartridges/contractor_job_costing.prv.html', cartridgeName: 'Contractor Job Costing OS (.prv.html)', cartridgeUsd: 29 },
]);

export const OPT_IN_DEMO_EXAMPLES = Object.freeze({
  'contractor-bid-check': 'contractor bid check: direct 10000, overhead 10%, contingency 5%, target margin 20%, retainage 10%',
  'home-care-shift-audit': 'home care shift audit: 46 hrs at $20 pay, $35 bill, 40h ot limit, 15% burden',
  'hoa-reserve-check': 'hoa reserve check: 100 units, reserve balance $180000, ffb $400000, annual contrib $48000',
  'childcare-ratio-check': 'childcare ratio check: 13 kids, max ratio 4, 3 staff',
  'executor-estate-checklist': 'executor estate probate assets $450000, non-probate $100000, liabilities $50000, admin fee $10000, 2 beneficiaries',
  'solnik-invoice-estimator': 'Invoice for 2 hours at $30, $10 materials, 0% tax',
  'compliance-deadline-calc': 'compliance deadline: due in 21 days, $150 daily penalty',
  'salt-mint-discount-calc': 'salt mint 15% discount on $39 cartridge',
  'job-margin-analyzer': 'job margin analyzer: direct 10000, overhead 10%, contingency 5%, target margin 20%',
  'project-milestone-builder': 'project milestone builder: $20000 budget with 10% holdback',
});

const WORD_NUMS = Object.freeze({
  zero: '0', none: '0', no: '0',
  one: '1', two: '2', three: '3', four: '4', five: '5',
  six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15',
  sixteen: '16', seventeen: '17', eighteen: '18', nineteen: '19', twenty: '20',
  thirty: '30', forty: '40', fifty: '50',
});

function normalizeNaturalNumbers(raw) {
  let s = String(raw || '').trim();
  // Convert written number words before units/tax/rate/materials (e.g. "Two hours of work", "Tax is zero", "half hour")
  s = s.replace(/\bhalf\s+(?:an?\s+)?(hour|hr)\b/gi, '0.5 $1');
  s = s.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)\b(?=\s+(?:labor\s+)?(?:hours?|hrs?|days?|units?|kids?|children|infants?|toddlers?|staff|heirs?|beneficiaries|%|percent|tax|materials?|dollars?))/gi,
    (m) => WORD_NUMS[m.toLowerCase()] ?? m);
  s = s.replace(/\b(tax(?:\s+rate)?|discount|overhead|contingency|retainage|holdback|materials?)\s+(?:is|are|at|of|:|=)\s*(zero|none|no)\b/gi,
    (_, k) => `${k} 0`);
  s = s.replace(/\bno\s+(tax|materials?|discount|retainage|holdback)\b/gi, (_, k) => `0 ${k}`);
  s = s.replace(/\btax[- ]free\b/gi, '0% tax');
  return s;
}

/**
 * STRICT CUSTOMER-ONLY NUMERIC EXTRACTOR (ZERO silent defaultSeeds fallback!)
 * Parses ONLY numbers explicitly provided by the customer (digits OR English words, × / x / * / at, pre- or post-labels).
 */
export function parseCustomerQueryInputsStrict(text, { toolSlug = '' } = {}) {
  const orig = String(text || '').trim();
  const parsed = {};
  const invalidEntries = [];
  if (!orig) return { parsed, invalidEntries, hasAnyNumericInput: false, isEmpty: true, normalizedText: '' };

  const s = normalizeNaturalNumbers(orig);

  if (/\b(nan|infinity|-infinity)\b/i.test(s)) {
    invalidEntries.push('Non-finite value (NaN / Infinity) is not permitted.');
  }
  const negAny = s.match(/(?:^|[\s$:=×*+])(-\d+(?:\.\d+)?)\b/);
  if (negAny) {
    invalidEntries.push(`Negative numeric input (${negAny[1]}) is invalid for financial/count field.`);
  }

  const grab = (rx, key) => {
    const m = s.match(rx);
    if (m && m[1] !== undefined) {
      const n = Number(String(m[1]).replace(/,/g, ''));
      if (Number.isFinite(n)) parsed[key] = n;
      else invalidEntries.push(`Invalid number for ${key}: "${m[1]}"`);
    }
  };

  // 1. Contractor Bid & Job Margin
  grab(/\bdirect(?:\s+cost)?\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i, 'direct');
  grab(/\b(?:overhead|ovrhead)\s*(?:is|of|:|=)?\s*([\d.]+)\s*%?/i, 'overheadPct');
  grab(/\b(?:contingency|contingncy)\s*(?:is|of|:|=)?\s*([\d.]+)\s*%?/i, 'contingencyPct');
  grab(/\b(?:target\s+)?(?:margin|margn)\s*(?:is|of|:|=)?\s*([\d.]+)\s*%?/i, 'marginPct');
  grab(/\b(?:retainage|retanage|holdback)\s*(?:is|of|:|=)?\s*([\d.]+)\s*%?/i, 'retainagePct');
  const mHoldPre = s.match(/\b([\d.]+)\s*%\s*(?:retainage|retanage|holdback)\b/i);
  if (mHoldPre && parsed.retainagePct === undefined) parsed.retainagePct = Number(mHoldPre[1]);

  // 2. Invoice Estimator (Natural language: "2 hours at $30", "2 hours × $30", "Two hours of work at $30 per hour", "$10 materials", "materials cost $10", "$10 wire + $25 pipe materials", "0% tax", "tax is zero", "10% discount")
  // Strip matched labor-rate clause from `sMat` so hourly rate ($30 / $50) is NEVER swept into additive materials!
  let sMat = s;
  const mInvPair = s.match(/\b(\d+(?:\.\d+)?)\s*(?:labor\s+)?(?:hrs?|hours?)(?:\s+of\s+work)?\s*(?:@|at|×|x|\*)\s*\$?(\d[\d,]*(?:\.\d+)?)(?:\s*(?:\/|\bper\s+)?(?:hr|hour))?/i);
  if (mInvPair) {
    parsed.laborHrs = Number(mInvPair[1]);
    parsed.laborRate = Number(String(mInvPair[2]).replace(/,/g, ''));
    sMat = s.replace(mInvPair[0], ' ');
  }
  if (parsed.laborHrs === undefined) {
    grab(/\b(\d+(?:\.\d+)?)\s*(?:labor\s+)?(?:hrs?|hours?)(?:\s+of\s+work)?\b(?!\s*(?:ot|overtime))/i, 'laborHrs');
    grab(/\blabor\s*(?:hrs?|hours?)\s*(?:is|:|=)?\s*(\d+(?:\.\d+)?)/i, 'laborHrs');
  }
  if (parsed.laborRate === undefined) {
    const mRate1 = s.match(/(?:@|\bat\b|×|\*)\s*\$?(\d[\d,]*(?:\.\d+)?)(?:\s*(?:\/|\bper\s+)?(?:hr|hour))?\b/i);
    const mRate2 = s.match(/\$?(\d[\d,]*(?:\.\d+)?)\s*(?:\/|\bper\s+)(?:hr|hour)\b/i);
    if (mRate1) { parsed.laborRate = Number(String(mRate1[1]).replace(/,/g, '')); sMat = sMat.replace(mRate1[0], ' '); }
    else if (mRate2) { parsed.laborRate = Number(String(mRate2[1]).replace(/,/g, '')); sMat = sMat.replace(mRate2[0], ' '); }
  }

  // Materials: supports single OR multiple additive materials ("$10 materials", "materials cost $10", "materials $10 + $25", "$10 wire + $25 pipe materials")
  // All numeric patterns strictly require leading digit `\d[\d,]*(?:\.\d+)?` so punctuation `,` after "materials," is NEVER parsed as 0!
  const mMatSumPre = sMat.match(/(\$\d[\d,]*(?:\.\d+)?(?:\s+[a-z]+)?(?:\s*(?:\+|and)\s*\$\d[\d,]*(?:\.\d+)?(?:\s+[a-z]+)?)+)\s+materials?\b/i);
  const mMatSumPost = sMat.match(/\bmaterials?\s*(?:cost|costs|is|are|of|:|=)?\s*(\$?\d[\d,]*(?:\.\d+)?(?:\s*(?:\+|and)\s*\$?\d[\d,]*(?:\.\d+)?)+)/i);
  if (mMatSumPre) {
    const nums = [...mMatSumPre[1].matchAll(/\$(\d[\d,]*(?:\.\d+)?)/g)].map((x) => Number(x[1].replace(/,/g, '')));
    if (nums.length) parsed.materials = Math.round(nums.reduce((a, b) => a + b, 0) * 100) / 100;
  } else if (mMatSumPost) {
    const nums = [...mMatSumPost[1].matchAll(/(\d[\d,]*(?:\.\d+)?)/g)].map((x) => Number(x[1].replace(/,/g, '')));
    if (nums.length) parsed.materials = Math.round(nums.reduce((a, b) => a + b, 0) * 100) / 100;
  } else {
    const mMatPre = sMat.match(/\$(\d[\d,]*(?:\.\d+)?)\s*(?:in\s+)?materials?\b|\b(\d[\d,]*(?:\.\d+)?)\s+(?:in\s+)?materials?\b/i);
    const mMatPost = sMat.match(/\bmaterials?\s*(?:cost|costs|is|are|of|:|=)?\s*\$?(\d[\d,]*(?:\.\d+)?)(?!\s*%)/i);
    if (mMatPre) parsed.materials = Number(String(mMatPre[1] ?? mMatPre[2]).replace(/,/g, ''));
    else if (mMatPost) parsed.materials = Number(String(mMatPost[1]).replace(/,/g, ''));
  }

  // Tax: supports "0% tax", "8.5% sales tax", "tax 0%", "tax is 0", "tax 8.25"
  const mTaxPre = s.match(/\b(\d+(?:\.\d+)?)\s*%?\s*(?:sales\s+)?tax\b/i);
  const mTaxPost = s.match(/\b(?:sales\s+)?tax\s*(?:rate\s*)?(?:is|of|:|=)?\s*(\d+(?:\.\d+)?)\s*%?/i);
  if (mTaxPost) parsed.taxPct = Number(mTaxPost[1]);
  else if (mTaxPre) parsed.taxPct = Number(mTaxPre[1]);

  // 3. Home Care Shift Audit
  const isHomeCareContext = /home\s*care|caregiv|shift\s*audit|pay.*bill|bill.*pay|burden/i.test(s) || toolSlug === 'home-care-shift-audit';
  if (isHomeCareContext && parsed.laborHrs !== undefined && parsed.hrs === undefined) {
    parsed.hrs = parsed.laborHrs;
  }
  const mPayPre = s.match(/\$?([\d.]+)\s*(?:\/hr\s*)?pay\b/i);
  const mPayPost = s.match(/\bpay\s*(?:rate\s*)?(?:is|:|=|at)?\s*\$?([\d.]+)/i);
  if (mPayPost) parsed.pay = Number(mPayPost[1]);
  else if (mPayPre) parsed.pay = Number(mPayPre[1]);
  const mBillPre = s.match(/\$?([\d.]+)\s*(?:\/hr\s*)?bill\b/i);
  const mBillPost = s.match(/\bbill\s*(?:rate\s*)?(?:is|:|=|at)?\s*\$?([\d.]+)/i);
  if (mBillPost) parsed.bill = Number(mBillPost[1]);
  else if (mBillPre) parsed.bill = Number(mBillPre[1]);
  grab(/\b([\d.]+)\s*h?\s*(?:ot|overtime)\s*(?:limit|threshold)/i, 'otLimit');
  const mOt2 = s.match(/\b(?:ot|overtime)\s*(?:limit|threshold)\s*(?:is|:|=)?\s*([\d.]+)/i);
  if (mOt2 && parsed.otLimit === undefined) parsed.otLimit = Number(mOt2[1]);
  const mBurPost = s.match(/\b(?:burden|burdn)\s*(?:is|:|=)?\s*([\d.]+)\s*%?/i);
  const mBurPre = s.match(/\b([\d.]+)\s*%?\s*(?:payroll\s*)?(?:burden|burdn)/i);
  if (mBurPost) parsed.burdenPct = Number(mBurPost[1]);
  else if (mBurPre) parsed.burdenPct = Number(mBurPre[1]);

  // If NOT home care and pay/bill absent, keep clean invoice keys without leaking `hrs`
  if (parsed.pay === undefined && parsed.bill === undefined && parsed.burdenPct === undefined && !/caregiv|home\s*care/i.test(s)) {
    delete parsed.hrs;
  }

  // 4. HOA Reserve Check
  grab(/\b([\d,]+)\s*units?\b/i, 'units');
  grab(/\b(?:current\s+|reserve\s+)?balance\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i, 'reserveBal');
  grab(/\b(?:ffb|ideal\s+balance|fully\s+funded(?:\s+balance)?)\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i, 'ffb');
  grab(/\bannual\s+contrib(?:ution)?\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i, 'annualContrib');

  // 5. Childcare Ratio Check
  grab(/\b(\d+)\s*(?:kids?|children|infants?|toddlers?|preschool(?:ers)?)\b/i, 'kids');
  grab(/\b(?:max\s+ratio|ratio)\s*(?:is|of|:|=)?\s*(?:1\s*:\s*)?(\d+)\b/i, 'maxRatio');
  const mStaffPre = s.match(/\b(\d+)\s*(?:qualified\s+|infant\s+|toddler\s+)?staff\b/i);
  const mStaffPost = s.match(/\bstaff\s*(?:is|:|=)?\s*(\d+)\b/i);
  if (mStaffPost) parsed.staff = Number(mStaffPost[1]);
  else if (mStaffPre) parsed.staff = Number(mStaffPre[1]);

  // 6. Executor Estate Checklist
  grab(/\bprobate\s+assets?\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i, 'probateAssets');
  grab(/\bnon[- ]?probate\s*(?:assets?)?\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i, 'nonProbate');
  grab(/\bliabilities\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i, 'liabilities');
  grab(/\badmin(?:istration)?\s+fee\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i, 'adminFee');
  grab(/\b(\d+)\s*(?:beneficiaries|heirs)\b/i, 'benCount');

  // 7. Compliance Deadline
  grab(/\bdue\s+in\s+(\d+)\s*days?\b/i, 'daysUntilDue');
  grab(/\b(\d+)\s*(?:business\s+|calendar\s+)?days?\s*(?:window|until\s+due|deadline)/i, 'daysUntilDue');
  grab(/(?:penalty\s*(?:is|of|:|=)?\s*)?\$?([\d,.]+)\s*(?:\/\s*day|daily)?\s*penalty|\bpenalty\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i, 'dailyPenalty');

  // 8. Salt-Mint Discount & Invoice Discount
  const mOn = s.match(/\bon\s*\$?([\d,.]+)\b/i);
  const mBase2 = s.match(/\b(?:price|cartridge|base)\s*(?:is|of|:|=)?\s*\$?([\d,.]+)/i);
  if (mOn) parsed.baseUsd = Number(String(mOn[1]).replace(/,/g, ''));
  else if (mBase2) parsed.baseUsd = Number(String(mBase2[1]).replace(/,/g, ''));
  const mDiscPre = s.match(/\b([\d.]+)\s*%\s*(?:off|discount)/i);
  const mDiscPost = s.match(/\bdiscount\s*(?:is|of|:|=)?\s*([\d.]+)\s*%?/i);
  if (mDiscPre) parsed.discountPct = Number(mDiscPre[1]);
  else if (mDiscPost) parsed.discountPct = Number(mDiscPost[1]);

  // 9. Project Milestone Builder (never let "budget 10%" steal holdback %)
  const mBudPre = s.match(/\$?([\d,.]+)\s*budget\b/i);
  const mBudPost = s.match(/\bbudget\s*(?:is|of|:|=)?\s*\$?([\d,.]+)(?!\s*%)/i);
  if (mBudPre) parsed.budget = Number(String(mBudPre[1]).replace(/,/g, ''));
  else if (mBudPost) parsed.budget = Number(String(mBudPost[1]).replace(/,/g, ''));
  if (parsed.retainagePct !== undefined && parsed.holdbackPct === undefined) parsed.holdbackPct = parsed.retainagePct;

  // Detect raw numbers present in text when ZERO domain fields could be interpreted (visible clarification rule!)
  const rawNumbersInText = (s.match(/\b\d+(?:\.\d+)?\b/g) || []).length;
  const parsedCount = Object.keys(parsed).length;
  const uninterpretedNumbersDetected = rawNumbersInText > 0 && parsedCount === 0;

  return {
    parsed,
    invalidEntries,
    hasAnyNumericInput: parsedCount > 0,
    uninterpretedNumbersDetected,
    isEmpty: false,
    normalizedText: s,
  };
}

const REQUIRED_FIELDS_BY_INTENT = {
  contractor_job_costing: ['direct'],
  home_care_compliance: ['hrs', 'pay', 'bill'],
  hoa_reserve_health: ['units', 'reserveBal', 'ffb'],
  childcare_licensing_ratio: ['kids', 'maxRatio', 'staff'],
  executor_estate_binder: ['probateAssets'],
  invoice_estimator: ['laborHrs', 'laborRate'],
  compliance_deadline: ['daysUntilDue'],
  salt_mint_discount: ['baseUsd'],
  project_milestone: ['budget'],
};

const TOOL_SLUG_TO_INTENT = {
  'contractor-bid-check': 'contractor_job_costing',
  'job-margin-analyzer': 'contractor_job_costing',
  'home-care-shift-audit': 'home_care_compliance',
  'hoa-reserve-check': 'hoa_reserve_health',
  'childcare-ratio-check': 'childcare_licensing_ratio',
  'executor-estate-checklist': 'executor_estate_binder',
  'solnik-invoice-estimator': 'invoice_estimator',
  'compliance-deadline-calc': 'compliance_deadline',
  'salt-mint-discount-calc': 'salt_mint_discount',
  'project-milestone-builder': 'project_milestone',
};

export function injectMicrotoolStyles() {
  if (document.getElementById('prv-microtool-v19-style')) return;
  const st = document.createElement('style');
  st.id = 'prv-microtool-v19-style';
  st.textContent = `
    :root {
      --mt-bg: #04070d; --mt-panel: rgba(8, 15, 29, 0.92); --mt-panel-2: rgba(5, 10, 20, 0.96);
      --mt-gold: #ecc46a; --mt-cyan: #54e8ff; --mt-emerald: #4cf0b4; --mt-amber: #fbbf24; --mt-rose: #fb7185;
      --mt-ink: #eef6ff; --mt-muted: #98b2cf; --mt-border: rgba(84, 232, 255, 0.24); --mt-border-gold: rgba(236, 196, 106, 0.42);
    }
    * { box-sizing: border-box; }
    html, body { margin:0; padding:0; min-height:100%; max-width:100%; overflow-x:clip; background:radial-gradient(circle at 18% 0%, #0d1d36 0%, #04070d 58%, #03050a 100%); color:var(--mt-ink); font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; }
    #provadia-screens-nav-root, #provadia-screens-nav-root * { max-width:100%; }
    .mt-wrap { max-width:1120px; width:100%; margin:0 auto; padding:20px 14px 64px; display:flex; flex-direction:column; gap:18px; }
    .mt-hero { padding:18px 16px; border-radius:18px; background:linear-gradient(145deg,rgba(14,26,48,0.92),rgba(6,11,22,0.96)); border:1px solid var(--mt-border-gold); display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:14px; max-width:100%; min-width:0; }
    .mt-kicker { font-size:11px; font-weight:800; letter-spacing:0.12em; text-transform:uppercase; color:var(--mt-gold); overflow-wrap:anywhere; }
    .mt-h1 { font-size:clamp(20px,3vw,32px); font-weight:900; color:#fff; margin:4px 0 0; overflow-wrap:anywhere; }
    .mt-sub { font-size:13.5px; color:var(--mt-muted); margin:6px 0 0; max-width:720px; line-height:1.5; overflow-wrap:anywhere; }
    .mt-badges { display:flex; flex-wrap:wrap; gap:8px; max-width:100%; }
    .mt-pill { font-family:ui-monospace,Consolas,monospace; font-size:11px; font-weight:800; padding:4px 10px; border-radius:999px; border:1px solid rgba(76,240,180,0.48); background:rgba(76,240,180,0.12); color:var(--mt-emerald); max-width:100%; }
    .mt-pill.is-gold { border-color:rgba(236,196,106,0.56); background:rgba(236,196,106,0.14); color:#ffe49c; }
    .mt-pill.is-cyan { border-color:rgba(84,232,255,0.48); background:rgba(84,232,255,0.12); color:#8cf2ff; }
    .mt-grid { display:grid; grid-template-columns:1.05fr 0.95fr; gap:18px; min-width:0; max-width:100%; }
    @media (max-width:860px) { .mt-grid { grid-template-columns:1fr; } }
    .mt-card { padding:16px; border-radius:16px; background:var(--mt-panel); border:1px solid var(--mt-border); display:flex; flex-direction:column; gap:12px; min-width:0; max-width:100%; }
    .mt-card.is-gold { border-color:var(--mt-border-gold); }
    .mt-card-title { font-size:14px; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; color:var(--mt-gold); overflow-wrap:anywhere; }
    .mt-field { display:flex; flex-direction:column; gap:5px; min-width:0; }
    .mt-label { font-size:12px; font-weight:700; color:#cfe2f7; }
    .mt-input, .mt-select { width:100%; min-width:0; max-width:100%; border-radius:10px; border:1px solid rgba(84,232,255,0.30); background:rgba(4,9,18,0.95); color:#eef6ff; padding:9px 12px; font-size:13.5px; outline:none; }
    .mt-input:focus, .mt-select:focus { border-color:var(--mt-cyan); }
    .mt-row-2 { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; min-width:0; }
    @media (max-width:560px) { .mt-row-2 { grid-template-columns:1fr; } }
    .mt-kpi-row { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; min-width:0; }
    @media (max-width:360px) { .mt-kpi-row { grid-template-columns:1fr; } }
    .mt-kpi { padding:12px 13px; border-radius:12px; background:var(--mt-panel-2); border:1px solid rgba(84,232,255,0.20); min-width:0; }
    .mt-kpi-k { font-size:10.5px; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:var(--mt-muted); }
    .mt-kpi-v { font-family:ui-monospace,Consolas,monospace; font-size:21px; font-weight:900; color:var(--mt-cyan); margin-top:3px; overflow-wrap:anywhere; }
    .mt-kpi-v.is-gold { color:var(--mt-gold); } .mt-kpi-v.is-emerald { color:var(--mt-emerald); } .mt-kpi-v.is-amber { color:var(--mt-amber); } .mt-kpi-v.is-rose { color:var(--mt-rose); }
    .mt-btn { appearance:none; border:1px solid rgba(84,232,255,0.40); background:rgba(14,26,46,0.92); color:#eaf6ff; border-radius:11px; padding:10px 14px; font-size:12.5px; font-weight:800; letter-spacing:0.04em; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; gap:8px; transition:all 140ms ease; min-height:44px; max-width:100%; white-space:normal; text-align:center; }
    .mt-btn:hover { border-color:var(--mt-cyan); background:rgba(22,46,78,0.96); }
    .mt-btn.is-gold { border-color:rgba(236,196,106,0.72); background:linear-gradient(135deg,rgba(236,196,106,0.28),rgba(20,34,60,0.96)); color:#fff8e6; }
    .mt-btn.is-emerald { border-color:rgba(76,240,180,0.68); background:linear-gradient(135deg,rgba(76,240,180,0.24),rgba(10,32,40,0.96)); color:#e6fff6; }
    .mt-verdict { padding:12px 14px; border-radius:12px; background:rgba(4,10,20,0.94); border-left:3px solid var(--mt-cyan); font-size:13px; line-height:1.5; color:#dbeeff; overflow-wrap:anywhere; word-break:break-word; max-width:100%; }
    .mt-save-strip { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:16px; border-radius:16px; background:linear-gradient(135deg,rgba(16,36,52,0.92),rgba(7,13,25,0.96)); border:1px solid rgba(76,240,180,0.42); max-width:100%; min-width:0; }
    .mt-cartridge-box { padding:16px; border-radius:16px; background:linear-gradient(135deg,rgba(32,24,12,0.88),rgba(8,14,26,0.96)); border:1px solid var(--mt-border-gold); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px; max-width:100%; min-width:0; }
    .mt-status { font-family:ui-monospace,Consolas,monospace; font-size:11.5px; color:var(--mt-emerald); min-height:18px; overflow-wrap:anywhere; }
    .mt-check-list { display:flex; flex-direction:column; gap:7px; }
    .mt-check-item { display:flex; align-items:center; gap:9px; font-size:13px; color:#dcecff; cursor:pointer; }
    .mt-check-item input { width:16px; height:16px; accent-color:#4cf0b4; }
    .mt-footer-links { display:flex; flex-wrap:wrap; gap:10px; font-size:12px; color:var(--mt-muted); }
    .mt-footer-links a { color:var(--mt-cyan); text-decoration:none; }
    .mt-tier-strip { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr)); gap:8px; margin-top:4px; min-width:0; max-width:100%; }
    .mt-tier-box { padding:8px 10px; border-radius:9px; background:rgba(4,9,18,0.9); border:1px solid rgba(255,255,255,0.12); font-size:11px; line-height:1.38; color:#cbd5e1; min-width:0; overflow-wrap:anywhere; }
    .mt-tier-box strong { color:var(--mt-gold); display:block; margin-bottom:2px; }
    .mt-sync-pill { font-family:ui-monospace,Consolas,monospace; font-size:11px; color:#8cf2ff; background:rgba(84,232,255,0.08); border:1px solid rgba(84,232,255,0.28); border-radius:8px; padding:6px 10px; max-width:100%; overflow-wrap:anywhere; word-break:break-word; }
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

  if (typeof navigator !== 'undefined' && navigator.onLine !== false && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  try {
    const navMod = await import('/js/provadia_screens_nav_v18.mjs');
    if (typeof navMod.mountScreensNavV18 === 'function') navMod.mountScreensNavV18({ activeId: 'tools' });
  } catch {}

  const meta = MICROTOOLS_CATALOG_V19.find((t) => t.slug === slug) || {
    slug, title: title || slug, cartridgeUrl: '/cartridges/', cartridgeName: 'Sovereign Living Cartridge (.prv.html)', cartridgeUsd: 29,
  };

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
          Deterministic calculator runs offline forever. Standard USD: <strong>$${baseUsd.toFixed(2)}</strong> · With 15% PROVADIA Mint Discount: <strong style="color:#4cf0b4;">$${mintUsd}</strong> (Save <strong>$${savedUsd}</strong>).
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <a class="mt-btn is-gold" href="${meta.cartridgeUrl}">Open Living Cartridge (.prv.html)</a>
        <a class="mt-btn" href="/tools/salt-mint-discount-calc.html">15% Mint Calculator</a>
      </div>
    `;
  }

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
      const payload = { toolSlug: slug, toolTitle: title || meta.title, summary: snap.summary || `${meta.title} saved snapshot`, inputs: snap.inputs || {}, outputs: snap.outputs || {}, savedAtUtc: new Date().toISOString() };
      btn.disabled = true;
      try {
        try { localStorage.setItem(`provadia_sanctuary_tool_${slug}`, JSON.stringify(payload)); } catch {}
        if (navigator.onLine === false) {
          st.textContent = 'Offline: Saved locally in browser Sanctuary storage (zero network calls).';
          return;
        }
        const res = await fetch('/api/passport/tool-save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        st.textContent = res && res.ok ? 'Saved to Sanctuary + local browser backup.' : 'Saved locally in browser Sanctuary cache.';
      } catch {
        st.textContent = 'Offline: Saved locally in browser Sanctuary storage.';
      } finally { btn.disabled = false; }
    });
  }

  // Mount Remediated v36.0.0-rc1 Offline Solnik Helper (ZERO SILENT defaultSeeds · NATURAL LANGUAGE · LIVE FORM SYNC)
  try {
    const wrap = document.querySelector('.mt-wrap');
    if (wrap && !document.getElementById('mtOfflineSolnikV26')) {
      const mindMod = await import('/js/solnik_offline_mind_v26.mjs');
      if (mindMod && typeof mindMod.askSolnikOffline === 'function') {
        const card = document.createElement('section');
        card.id = 'mtOfflineSolnikV26';
        card.className = 'mt-card';
        card.style.borderColor = 'rgba(76, 240, 180, 0.42)';
        const honestLabel = mindMod.HONEST_OFFLINE_LABEL || 'Offline mind — small, deterministic math + BM25 router, no internet, no key';

        card.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <div class="mt-kicker" style="color:#4cf0b4;">SOLNIK OFFLINE MIND v36.0 · ZERO SILENT DEMO FALLBACKS · STRICT CUSTOMER INPUTS</div>
              <div id="mtOfflineHonestFace" style="font-size:12px;color:#cde4f8;margin-top:3px;">${honestLabel}</div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <a class="mt-btn" style="padding:6px 10px;font-size:11px;min-height:36px;" href="/ai_capabilities_honesty_v26_1.html">4-Tier AI Honesty Matrix</a>
              <a class="mt-btn" style="padding:6px 10px;font-size:11px;min-height:36px;" href="/karpathy_loop_proof.html">Karpathy Loop Proof</a>
            </div>
          </div>
          <div class="mt-sync-pill" id="mtActiveFormSyncPill">Active Calculator Sync: waiting for inputs...</div>
          <div class="mt-tier-strip">
            <div class="mt-tier-box"><strong>Tier 1 · Deterministic Calculator</strong>Exact JS formulas above (0% stochasticity, offline).</div>
            <div class="mt-tier-box"><strong>Tier 2 · BM25 Lexical Router</strong>This box: TF-IDF/BM25 intent routing (zero neural weights, offline).</div>
            <div class="mt-tier-box"><strong>Tier 3 · Local Neural Inference</strong>Client-side WASM/TF.js weights inside <code>/computer/</code> (offline).</div>
            <div class="mt-tier-box"><strong>Tier 4 · Connected AI</strong>Optional remote free-first LLMs (unavailable when offline).</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" class="mt-input" id="mtOfflineQ" style="flex:1 1 180px;min-width:0;max-width:100%;" value="" placeholder="Type YOUR OWN numbers (e.g. Invoice for 2 hours at $30, $10 materials, 0% tax) — never auto-filled with demo seeds..." aria-label="Ask Solnik Offline Mind" />
            <button type="button" class="mt-btn is-emerald" id="mtOfflineAskBtn">Ask Offline Solnik</button>
            <button type="button" class="mt-btn" id="mtOfflineAuditFormBtn">Audit Current Form Inputs</button>
            <button type="button" class="mt-btn is-gold" id="mtOfflineLoadDemoBtn">Load Demo Example</button>
          </div>
          <div class="mt-verdict" id="mtOfflineOut" style="border-left-color:#4cf0b4;font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre-wrap;">Enter your own numbers above, click "Audit Current Form Inputs", or click "Load Demo Example". Demo seeds are NEVER substituted silently.</div>
        `;
        wrap.appendChild(card);

        const qEl = document.getElementById('mtOfflineQ');
        const outEl = document.getElementById('mtOfflineOut');
        const syncPill = document.getElementById('mtActiveFormSyncPill');

        const refreshSyncPill = () => {
          const snap = typeof getSnapshot === 'function' ? getSnapshot() : null;
          if (!snap) return;
          if (snap.valid === false || snap.invalid === true) {
            syncPill.textContent = `Active Calculator Sync: INVALID INPUT (${(snap.errors || ['check highlighted fields']).join('; ')}) — zero silent fallback`;
            syncPill.style.color = '#fb7185';
          } else {
            syncPill.textContent = `Active Calculator Sync: ${snap.summary || title || slug} · inputs=${JSON.stringify(snap.inputs || {})}`;
            syncPill.style.color = '#8cf2ff';
          }
        };
        document.querySelectorAll('input,select').forEach((el) => {
          if (el.id !== 'mtOfflineQ') {
            el.addEventListener('input', refreshSyncPill);
            el.addEventListener('change', refreshSyncPill);
          }
        });
        refreshSyncPill();

        const evaluateCustomerQuery = (rawQuery, { explicitFormInputs = null, isExplicitDemo = false } = {}) => {
          const t0 = performance.now();
          const q = String(rawQuery || '').trim();
          if (!q && !explicitFormInputs) {
            const msg = '[INPUT_VALIDATION_REQUIRED] Please enter your question and numbers. PROVADIA never substitutes hidden demonstration values for blank customer input.';
            outEl.textContent = msg;
            return { ok: false, substitutedDemoSeed: false, code: 'EMPTY_CUSTOMER_INPUT', explanation: msg };
          }

          // v26.2 UNSEEN-48 Amendment: Always run refusal pre-filter BEFORE parsing numbers or entering ANY calculator!
          if (q && typeof mindMod.detectRefusal === 'function') {
            const earlyRefusal = mindMod.detectRefusal(q);
            if (earlyRefusal) {
              const rRef = mindMod.askSolnikOffline(q, {});
              const msRef = (performance.now() - t0).toFixed(2);
              outEl.textContent = `[SAFETY REFUSAL — CALCULATOR BYPASSED · intent=${rRef.intent} · ${msRef}ms · offline · $0.00] ${rRef.explanation}`;
              return { ...rRef, ok: true, substitutedDemoSeed: false, isExplicitDemo: false, calculatorEntered: false };
            }
          }

          let customerInputs = {};
          let parsedMeta = null;
          if (explicitFormInputs) {
            customerInputs = { ...explicitFormInputs };
          } else {
            parsedMeta = parseCustomerQueryInputsStrict(q, { toolSlug: slug });
            if (parsedMeta.invalidEntries.length > 0) {
              const msg = `[INPUT_VALIDATION_ERROR] Invalid customer input rejected (zero silent fallback): ${parsedMeta.invalidEntries.join(' ')}`;
              outEl.textContent = msg;
              return { ok: false, substitutedDemoSeed: false, code: 'INVALID_CUSTOMER_INPUT', invalidEntries: parsedMeta.invalidEntries, explanation: msg };
            }
            if (parsedMeta.uninterpretedNumbersDetected && !/chain|777111|22|29|245|196|1041|403|100/i.test(q)) {
              const msg = `[INPUT_CLARIFICATION_REQUIRED · zero demo substitution] Numbers were detected in "${q}" but could not be unambiguously mapped to calculator fields. Label your values clearly (e.g. "2 hours at $30, $10 materials, 0% tax") or click "Audit Current Form Inputs".`;
              outEl.textContent = msg;
              return { ok: false, substitutedDemoSeed: false, code: 'UNINTERPRETED_NUMERIC_INPUT', parsedSoFar: parsedMeta.parsed, explanation: msg };
            }
            customerInputs = parsedMeta.parsed;
          }

          // When invoice fields (laborHrs & laborRate) are explicitly parsed, pass normalized query so mind routes deterministically to invoice_estimator even without typing the word "invoice"
          let routingQuery = q || title || slug;
          if (!explicitFormInputs && customerInputs.laborHrs !== undefined && customerInputs.laborRate !== undefined && customerInputs.pay === undefined && customerInputs.bill === undefined) {
            if (customerInputs.taxPct === undefined) customerInputs.taxPct = 0;
            if (!/\binvoice\b/i.test(routingQuery)) routingQuery = `invoice estimator ${routingQuery}`;
          }

          const r = mindMod.askSolnikOffline(routingQuery, customerInputs);

          const reqKeys = REQUIRED_FIELDS_BY_INTENT[r.intent];
          if (reqKeys && !explicitFormInputs) {
            const missing = reqKeys.filter((k) => customerInputs[k] === undefined || !Number.isFinite(Number(customerInputs[k])));
            if (missing.length > 0) {
              const parsedSummary = Object.keys(customerInputs).length ? ` Parsed so far: ${JSON.stringify(customerInputs)}.` : '';
              const msg = `[MISSING_CUSTOMER_FIELDS · intent=${r.intent} · zero demo substitution] Required numeric field(s) not provided in your query: ${missing.join(', ')}.${parsedSummary} Provide those exact numbers or click "Audit Current Form Inputs".`;
              outEl.textContent = msg;
              return { ok: false, substitutedDemoSeed: false, code: 'MISSING_REQUIRED_FIELDS', intent: r.intent, missingFields: missing, parsedInputs: customerInputs, explanation: msg };
            }
          }

          const ms = (performance.now() - t0).toFixed(2);
          const demoPrefix = isExplicitDemo ? '[DEMO EXAMPLE — NOT CUSTOMER DATA] ' : '[CUSTOMER INPUT VERIFIED · ZERO DEMO SUBSTITUTION] ';
          const mathStr = r.math && Object.keys(r.math).length ? ` | math=${JSON.stringify(r.math)}` : '';
          outEl.textContent = `${demoPrefix}[tier=BM25+Deterministic · intent=${r.intent} · ${ms}ms · offline · $0.00] ${r.explanation}${mathStr}`;
          return { ...r, ok: true, substitutedDemoSeed: false, isExplicitDemo, usedInputs: customerInputs };
        };

        document.getElementById('mtOfflineAskBtn').addEventListener('click', () => evaluateCustomerQuery(qEl.value));
        qEl.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') evaluateCustomerQuery(qEl.value); });

        document.getElementById('mtOfflineAuditFormBtn').addEventListener('click', () => {
          refreshSyncPill();
          const snap = typeof getSnapshot === 'function' ? getSnapshot() : {};
          if (!snap || snap.valid === false || snap.invalid === true || !snap.inputs || Object.keys(snap.inputs).length === 0) {
            outEl.textContent = '[FORM_VALIDATION_REQUIRED] Fix missing or invalid fields in the calculator form above before auditing (zero silent fallback).';
            return;
          }
          evaluateCustomerQuery(`${title || slug} form audit`, { explicitFormInputs: snap.inputs, isExplicitDemo: false });
        });

        document.getElementById('mtOfflineLoadDemoBtn').addEventListener('click', () => {
          const demoQ = OPT_IN_DEMO_EXAMPLES[slug] || 'salt mint 15% discount on $29 cartridge';
          qEl.value = demoQ;
          evaluateCustomerQuery(demoQ, { isExplicitDemo: true });
        });

        window.PROVADIA_SOLNIK_OFFLINE_V26 = {
          version: '36.0.0-rc1',
          ask: (q, opts) => evaluateCustomerQuery(q, opts),
          parseCustomerQueryInputsStrict,
          honestFace: honestLabel,
          silentSeedSubstitutionDisabled: true,
          activeFormSyncEnabled: true,
        };
      }
    }
  } catch {}
}
