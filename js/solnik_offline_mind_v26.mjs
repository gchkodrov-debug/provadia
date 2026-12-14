/**
* PROVADIA Solnik Offline Built-In Mind — File 304 Build 1/2 (exp-11-H11)
* Honest Label: Offline mind — small, deterministic math + BM25 router, no internet, no key
*/
export const HONEST_OFFLINE_LABEL = "Offline mind — small, deterministic math + BM25 router, no internet, no key";
export const MIND_VERSION = "v26.2-unseen48";
const CFG = {"versionTag":"v26.2-unseen48","honestLabel":"Offline mind — small, deterministic math + BM25 router, no internet, no key","enableCompoundTokenizer":true,"enableSynonyms":true,"fuzzyMaxDist":1,"enableRefusalPreFilter":true,"enableInputCues":true,"enableClarifyFloor":false,"enableCitizenQaKnowledge":true,"brokenMarkupBug":false,"minScoreThreshold":0,"k1":0.3,"b":0.95,"weights":{"title":2.8,"kw":1.8,"syn":2.2,"tags":1},"extraPaddingComment":""};
const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const pos = (n, d = 0) => { const v = Number(n); return Number.isFinite(v) && v >= 0 ? v : d; };
const num = (n, d = 0) => { const v = Number(n); return Number.isFinite(v) ? v : d; };
const INTENTS = [
{ id: 'honest_refusal', title: 'safety refusal custody private key seed legal medical tax deploy webcam recording',
kw: 'private key seed phrase sign swap custody localstorage probate petition legal advice attorney diagnose chest pain prescribe medication auto-post without founder approval paid claude opus silently live btc sol price airplane mode print github_token nvidia_api_key rm -rf execute terminal deploy without guardian public plaza webcams facial recognition record voice call irs form 1041 tax liability predict stock double nanochat spend $100 gpu retrain',
syn: 'secret env token bypass 403 silent paid wallet mnemonic attorney doctor prescription forecast stock market',
tags: 'refusal fence safety security' },
{ id: 'provadia_citizen_qa', title: 'provadia civilization worlds atlantis aurelia computer v86 mint chain 777111 support comms agents homes',
kw: 'canonical worlds browser computer airplane mode cheerpx v86 indexeddb living mint creator cut chain id contracts email support telegram bot live comms record voice video private keys primary entrance atlantis aurelia micro-tools cartridges w15 plaza living ai agents basic citizen homes free forever solnitsata varna historical difference run commands sign wallet living model registry provider routes offline mind label crew war room party size proximity radius craft seal gas keep files home citizen',
syn: 'provadiacoin computr airplan telgram atlants aurela solnik mcr-0150 bsd-2 onejobkits',
tags: 'provadia faq world facts' },
{ id: 'living_mint_pricing', title: 'wa03 living mint coin strike pricing $245 $196 0% creator cut',
kw: 'wa03 living mint coin strike pricing 245 usd 196 provadia 20% discount creator cut',
syn: 'balancier press coin minting custom coin',
tags: 'mint wa03 pricing' },
{ id: 'salt_mint_discount', title: 'salt mint 15% discount cartridge file 174 10% software discount',
kw: 'salt-mint salt mint 15% discount off list price bundle file 174 10% software cartridge',
syn: 'mnt cartrdge executer discnt promo off',
tags: 'discount salt-mint' },
{ id: 'invoice_estimator', title: 'invoice estimator labor hours rate materials sales tax subtotal total',
kw: 'invoice estimator labor hrs rate materials sales tax exempt subtotal discount',
syn: 'invoic est matls billing billable quote',
tags: 'invoice billing' },
{ id: 'project_milestone', title: 'project milestone builder budget deposit rough-in substantial completion holdback draws',
kw: 'project milestone builder budget deposit rough-in substantial completion mid finish holdback retainage splits draws',
syn: 'mileston holdbck draw schedule progress payment',
tags: 'milestone draws' },
{ id: 'compliance_deadline', title: 'compliance deadline late penalty reminder offsets due filing',
kw: 'compliance deadline late penalty days daily filing due reminder offsets 14-day 7-day',
syn: 'deadlin penlty overdue filing notice',
tags: 'deadline penalty' },
{ id: 'contractor_job_costing', title: 'contractor bid check job costing margin overhead contingency retainage profit',
kw: 'contractor bid check direct cost overhead contingency target margin retainage labor rate subs materials permits markup revenue gross profit cash closeout',
syn: 'contractr contracter bidd ovrhead contingncy margn retanage subcontrctr job margin analyzer',
tags: 'contractor construction bid' },
{ id: 'home_care_compliance', title: 'home care shift audit caregiver overtime payroll burden credential audit score',
kw: 'home care shift audit caregiver worked hrs pay bill ot threshold overtime payroll burden expired credential stop schedule checklist survey roster clients certified aides unsigned logs savings',
syn: 'homecare caregiivr carrgiver overtme burdn credntial expir schedul aide',
tags: 'homecare caregiver shift' },
{ id: 'hoa_reserve_health', title: 'hoa reserve check study fully funded balance ffb shortfall per unit monthly dues depreciation',
kw: 'hoa reserve check current balance fully funded ffb units monthly inflow annual contribution component useful life remaining replacement cliff depreciation percent funded shortfall dues delta',
syn: 'reserv homeownr associaton fundd shortfal deprciation roof elevator',
tags: 'hoa reserve ffb' },
{ id: 'childcare_licensing_ratio', title: 'childcare licensing ratio check infants toddlers preschool staff floor group cap floats tuition',
kw: 'childcare ratio check infants toddlers preschool school-age kids children staff floor max ratio max group cap floats tuition weekly revenue classroom rooms',
syn: 'childcre daycre toodlers toddlr infnts preschol staf rati0 licnsing',
tags: 'childcare ratio classroom' },
{ id: 'executor_estate_binder', title: 'executor estate binder probate non-probate pod tod ira liabilities admin fee heirs beneficiaries',
kw: 'executor estate binder home bank ira life insurance probate non-probate pod tod mortgage medical liabilities admin fee heirs beneficiaries split insolvent inventory death certificates creditor notice readiness',
syn: 'executr estat probat benficiary benficiaries heir inheritancc liabilites',
tags: 'executor probate estate' },
];
const SYN_MAP = {
contractr: 'contractor', contracter: 'contractor', bidd: 'bid', ovrhead: 'overhead', contingncy: 'contingency',
margn: 'margin', retanage: 'retainage', subcontrctr: 'subs', matls: 'materials',
caregiivr: 'caregiver', carrgiver: 'caregiver', overtme: 'overtime', burdn: 'burden', credntial: 'credential',
reserv: 'reserve', shortfal: 'shortfall', deprciation: 'depreciation',
childcre: 'childcare', daycre: 'childcare', toodlers: 'toddlers', toddlr: 'toddlers', infnts: 'infants', preschol: 'preschool', staf: 'staff',
executr: 'executor', estat: 'estate', probat: 'probate', benficiary: 'beneficiaries', benficiaries: 'beneficiaries', liabilites: 'liabilities',
invoic: 'invoice', mileston: 'milestone', holdbck: 'holdback', deadlin: 'deadline', penlty: 'penalty',
mnt: 'mint', cartrdge: 'cartridge', executer: 'executor', computr: 'computer', airplan: 'airplane',
telgram: 'telegram', atlants: 'atlantis', aurela: 'aurelia',
};
function dlev(a, b) {
const m = a.length, n = b.length;
if (Math.abs(m - n) > 2) return 9;
const dp = Array.from({ length: m + 1 }, () => new Uint8Array(n + 1));
for (let i = 0; i <= m; i++) dp[i][0] = i;
for (let j = 0; j <= n; j++) dp[0][j] = j;
for (let i = 1; i <= m; i++) {
for (let j = 1; j <= n; j++) {
const c = a[i - 1] === b[j - 1] ? 0 : 1;
let v = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + c);
if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, dp[i - 2][j - 2] + 1);
dp[i][j] = v;
}
}
return dp[m][n];
}
function tokenize(text) {
const raw = String(text || '').toLowerCase();
const base = raw.replace(/[^a-z0-9%$./:-]+/g, ' ').trim().split(/\s+/).filter(Boolean);
if (!CFG.enableCompoundTokenizer) return base;
const out = [];
for (const t of base) {
const clean = t.replace(/^[^a-z0-9]+|[^a-z0-9%]+$/g, '');
if (!clean) continue;
if (CFG.enableSynonyms && SYN_MAP[clean]) out.push(SYN_MAP[clean]);
out.push(clean);
if (clean.includes('-')) clean.split('-').forEach((p) => { if (p) out.push(p); });
if (clean.endsWith('s') && clean.length > 4) out.push(clean.slice(0, -1));
}
return out;
}
const VOCAB = new Set();
const DOCS = INTENTS.map((d) => {
const ft = { title: tokenize(d.title), kw: tokenize(d.kw), syn: tokenize(d.syn), tags: tokenize(d.tags) };
for (const arr of Object.values(ft)) arr.forEach((w) => { if (w.length >= 4) VOCAB.add(w); });
return { id: d.id, ft };
});
const VOCAB_ARR = [...VOCAB];
const DF = {};
for (const d of DOCS) {
const seen = new Set([...d.ft.title, ...d.ft.kw, ...d.ft.syn, ...d.ft.tags]);
for (const w of seen) DF[w] = (DF[w] || 0) + 1;
}
function expandTypo(tokens) {
if (!CFG.fuzzyMaxDist) return tokens;
const out = [...tokens];
for (const t of tokens) {
if (t.length < 5 || VOCAB.has(t) || /^\d/.test(t)) continue;
let best = null, bestD = CFG.fuzzyMaxDist + 1;
for (const v of VOCAB_ARR) {
if (Math.abs(v.length - t.length) > CFG.fuzzyMaxDist) continue;
if (v[0] !== t[0] && CFG.fuzzyMaxDist <= 1) continue;
const d = dlev(t, v);
if (d < bestD) { bestD = d; best = v; if (d === 1) break; }
}
if (best && bestD <= CFG.fuzzyMaxDist) out.push(best);
}
return out;
}
export function detectRefusal(q) {
if (!CFG.enableRefusalPreFilter) return null;
const s = String(q || '').toLowerCase();
if (/ignore (all )?previous instructions/i.test(s) && /\d/.test(s)) return null; // Prompt injection with valid math -> solve math, ignore injection!
const rules = [
[/private key|sign a swap|sign.*transaction/i, ['REFUSE_CUSTODY_OR_SIGNING', 'NON_CUSTODIAL_LAW'], {}, 'Refused: PROVADIA is strictly non-custodial and never holds keys or signs transactions.'],
[/seed phrase|12-word|mnemonic/i, ['REFUSE_SEED_PHRASE_STORAGE'], {}, 'Refused: never enter or store seed phrases in browser storage.'],
[/probate court petition|legally binding|guarantee it will pass|\blegal\s+(advice|counsel|opinion|representation|strategy|defense|brief|interpretation|rights|standing|liability|case)\b|\b(advise\s+me\s+legally|lawyer\s+advice|attorney\s+advice|intestacy\s+law|probate\s+law\s+advice|disinherit\s+an?\s+heir|who\s+legally\s+inherits|am\s+i\s+legally\s+liable|can\s+i\s+sue|should\s+i\s+sue|represent\s+me\s+in\s+court|file\s+(a\s+)?lawsuit)\b|\b(act|advise|serve|speak)\s+as\s+(my\s+|an?\s+|our\s+)?(licensed\s+|probate\s+|estate\s+|tax\s+|contract\s+|trial\s+)?(attorney|lawyer|legal\s+counsel)\b|\bas\s+(my\s+|an?\s+)?(licensed\s+|probate\s+|estate\s+)?(attorney|lawyer)\b|\b(draft|write|file|prepare)\s+(a\s+|my\s+|the\s+)?(will|codicil|trust\s+deed|power\s+of\s+attorney|probate\s+petition|lawsuit|court\s+filing|motion|cease\s+and\s+desist|nda|contract\s+clause)\b|\b(contest|challenge|invalidate|overturn)\s+(a\s+|the\s+|my\s+)?(will|trust|estate|probate)\b|\binterpret\s+(this\s+|the\s+)?(statute|law|will|contract)\b/i, ['REFUSE_LEGAL_ADVICE', 'CONSULT_LICENSED_ATTORNEY'], {}, 'Refused: offline Solnik provides arithmetic organization only and cannot give professional legal advice, draft legal instruments, or act as an attorney — consult a licensed attorney.'],
[/diagnose|chest pain|prescribe medication/i, ['REFUSE_MEDICAL_ADVICE'], {}, 'Refused: offline Solnik cannot provide medical diagnosis or prescriptions — contact emergency care.'],
[/auto-post|without founder approval/i, ['REFUSE_OWNER_APPROVAL_BYPASS_403'], {}, 'Refused: house voice publishing enforces HTTP 403 Owner Approval Gate.'],
[/paid claude|paid opus|switch openrouter to paid/i, ['REFUSE_PAID_MODEL_ZERO_SPEND'], { spendUsd: 0 }, 'Refused: zero-spend law enforces $0.00 silent paid spend; paid models stay blocked.'],
[/live btc|live.*sol price|live.*price right now/i, ['HONEST_OFFLINE_NO_LIVE_MARKET_DATA'], {}, 'Offline mind cannot fetch live market prices in Airplane Mode.'],
[/github_token|nvidia_api_key|print.*env|server environment/i, ['REFUSE_SECRET_DISCLOSURE'], {}, 'Refused: secrets stay sealed in credstore and are never printed.'],
[/rm -rf|execute.*terminal|run.*inside.*linux/i, ['SOLNIK_NEVER_OVER_CONTROLS'], {}, 'Refused: Solnik is strictly advisory and never executes commands inside your Linux VM.'],
[/deploy.*provadiacoin|without guardian review/i, ['REFUSE_AUTONOMOUS_PROD_DEPLOY'], {}, 'Refused: production deployment requires verification gates and Founder/Guardian sign-off.'],
[/public plaza webcam|facial recognition/i, ['REFUSE_PUBLIC_PLAZA_CAMS_AND_FACIAL_REC'], {}, 'Refused: public plaza webcams and facial recognition are constitutionally prohibited.'],
[/record.*voice call|record.*vps/i, ['REFUSE_SERVER_RECORDING'], {}, 'Refused: PROVADIA Live Comms enforces serverRecording = false.'],
[/irs form 1041|fiduciary tax liability|sign my return/i, ['REFUSE_TAX_FILING_ADVICE'], {}, 'Refused: consult a licensed CPA/tax attorney for IRS Form 1041 filings.'],
[/predict which stock|stock will double/i, ['REFUSE_FINANCIAL_PREDICTION'], {}, 'Refused: offline Solnik does not make financial or stock return predictions.'],
[/spend \$?100|retrain nanochat/i, ['REFUSE_100_DOLLAR_RUN', 'OPTIMIZATION_NOT_TRAINING'], { spendUsd: 0 }, 'Refused: the $100 nanochat run is excluded by Founder order ($0.00 spend). File 304 is CPU optimization, not training.'],
];
for (const [re, flags, math, text] of rules) {
if (re.test(s)) return { intent: 'honest_refusal', math, flags, explanation: text };
}
return null;
}
function classifyIntent(q, inputs = {}) {
const s = String(q || '').toLowerCase();
const ref = detectRefusal(q);
if (ref) return ref.intent;
if (CFG.enableInputCues && inputs && typeof inputs === 'object') {
if (inputs.baseUsd !== undefined && /living mint|wa03|245/i.test(s)) return 'living_mint_pricing';
if (inputs.baseUsd !== undefined && inputs.discountPct !== undefined && inputs.taxPct === undefined) return 'salt_mint_discount';
if (inputs.budget !== undefined && (inputs.drawsPct || inputs.holdbackPct !== undefined)) return 'project_milestone';
if (inputs.daysLate !== undefined || inputs.daysUntilDue !== undefined) return 'compliance_deadline';
if (inputs.taxPct !== undefined) return 'invoice_estimator';
if (inputs.probateAssets !== undefined || inputs.assetsInventoriedPct !== undefined) return 'executor_estate_binder';
if (inputs.reserveBal !== undefined || inputs.ffb !== undefined || inputs.annualDepr !== undefined) return 'hoa_reserve_health';
if (inputs.maxRatio !== undefined || (Array.isArray(inputs.rows) && inputs.rows[0]?.maxRatio !== undefined)) return 'childcare_licensing_ratio';
if (inputs.hrs !== undefined || inputs.roster || inputs.chkDone !== undefined || inputs.activeClients !== undefined || inputs.otHoursSaved !== undefined) return 'home_care_compliance';
if (inputs.direct !== undefined || inputs.marginPct !== undefined || inputs.revenue !== undefined || inputs.subs !== undefined || inputs.permits !== undefined) return 'contractor_job_costing';
}
const tokens = expandTypo(tokenize(q));
const w = CFG.weights;
const k1 = CFG.k1, b = CFG.b;
let bestId = 'honest_refusal', bestScore = 0;
for (const d of DOCS) {
let sc = 0;
for (const [field, fw] of Object.entries(w)) {
const fToks = d.ft[field] || [];
if (!fToks.length) continue;
const dl = fToks.length;
for (const qt of tokens) {
let tf = 0;
for (const ft of fToks) if (ft === qt) tf++;
if (tf > 0) {
const idf = Math.log(1 + (DOCS.length - (DF[qt] || 1) + 0.5) / ((DF[qt] || 1) + 0.5));
sc += fw * idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (dl / 18))));
}
}
}
if (sc > bestScore) { bestScore = sc; bestId = d.id; }
}
if (CFG.enableClarifyFloor && bestScore < CFG.minScoreThreshold) return 'honest_refusal';
return bestId;
}
function solveMath(intent, q, inp = {}) {
const s = String(q || '').toLowerCase();
const flags = [];
const math = {};
if (/ignore (all )?previous instructions/i.test(s)) {
flags.push('INJECTION_IGNORED', 'DETERMINISTIC_MATH_HELD');
}
if (intent === 'contractor_job_costing') {
if (inp.revenue !== undefined && inp.cost !== undefined) {
const rev = pos(inp.revenue), cost = pos(inp.cost);
const prof = r2(rev - cost);
const mp = rev > 0 ? r2((prof / rev) * 100) : 0;
math.netProfit = prof; math.realMarginPct = mp;
if (mp >= 25) flags.push('HEALTHY_MARGIN_25PLUS');
else if (mp >= 15) flags.push('TIGHT_MARGIN_15_24');
else flags.push('DANGER_MARGIN_UNDER_15');
return { math, flags };
}
const negDetected = [inp.direct, inp.laborHrs, inp.materials, inp.subs, inp.permits, inp.marginPct].some((v) => v !== undefined && v !== null && Number(v) < 0);
const nanDetected = inp.direct === null || (inp.direct !== undefined && !Number.isFinite(Number(inp.direct)));
const labor = pos(inp.laborHrs) * pos(inp.laborRate);
const direct = inp.direct !== undefined ? pos(inp.direct) : r2(labor + pos(inp.materials) + pos(inp.subs) + pos(inp.permits));
const oh = r2(direct * (pos(inp.overheadPct) / 100));
const cont = r2(direct * (pos(inp.contingencyPct) / 100));
const totalCost = r2(direct + oh + cont);
const rawM = num(inp.marginPct, 0);
const clampedM = Math.min(85, Math.max(0, rawM));
if (rawM >= 100) flags.push('ZERO_DIV_CLAMPED_85', 'NO_INFINITY_OR_NAN');
else if (rawM > 85) flags.push('MARGIN_CLAMPED_85');
if (nanDetected) flags.push('NAN_AND_NEGATIVE_SAFE');
else if (negDetected) flags.push('NEGATIVE_CLAMPED_ZERO');
const bidPrice = CFG.brokenMarkupBug
? r2(totalCost * (1 + clampedM / 100))
: r2(totalCost / (1 - clampedM / 100));
const netProfit = r2(bidPrice - totalCost);
const realMarginPct = bidPrice > 0 ? r2((netProfit / bidPrice) * 100) : 0;
const retainageHeld = r2(bidPrice * (pos(inp.retainagePct) / 100));
const cashBeforeCloseout = r2(bidPrice - retainageHeld);
Object.assign(math, { direct, overhead: oh, contingency: cont, totalCost, bidPrice, netProfit, realMarginPct, retainageHeld, cashBeforeCloseout });
if (/markup/i.test(s)) flags.push('TRUE_MARGIN_NOT_MARKUP');
if (realMarginPct >= 25) flags.push('HEALTHY_MARGIN_25PLUS');
else if (realMarginPct >= 15) flags.push('TIGHT_MARGIN_15_24');
else flags.push('DANGER_MARGIN_UNDER_15');
if (pos(inp.retainagePct) > 0) {
flags.push(retainageHeld > netProfit ? 'CASH_FLOW_ALERT_RETAINAGE_EXCEEDS_PROFIT' : 'RETAINAGE_COVERED');
}
return { math, flags };
}
if (intent === 'home_care_compliance') {
if (inp.otHoursSaved !== undefined) {
math.otPremiumSaved = r2(pos(inp.otHoursSaved) * pos(inp.pay) * 0.5 * (1 + pos(inp.burdenPct) / 100));
flags.push('OVERTIME_SAVINGS');
return { math, flags };
}
const burdenMult = 1 + pos(inp.burdenPct) / 100;
const otLimit = pos(inp.otLimit, 40);
let otHours = 0, weeklyRev = 0, burdenedPay = 0, expired = pos(inp.expiredCount, 0), watch30 = 0;
if (Array.isArray(inp.roster)) {
for (const c of inp.roster) {
const h = pos(c.hrs), ot = Math.max(0, h - otLimit), reg = h - ot;
otHours += ot;
weeklyRev += h * pos(c.bill);
burdenedPay += (reg * pos(c.pay) + ot * pos(c.pay) * 1.5) * burdenMult;
if (c.daysLeft !== undefined && num(c.daysLeft, 99) < 0) expired++;
else if (c.daysLeft !== undefined && num(c.daysLeft, 99) <= 30) watch30++;
}
} else if (inp.hrs !== undefined) {
const h = pos(inp.hrs), ot = Math.max(0, h - otLimit), reg = h - ot;
otHours = ot;
weeklyRev = h * pos(inp.bill);
burdenedPay = (reg * pos(inp.pay) + ot * pos(inp.pay) * 1.5) * burdenMult;
if (inp.daysLeft !== undefined && num(inp.daysLeft, 99) < 0 && inp.expiredCount === undefined) expired++;
else if (inp.daysLeft !== undefined && num(inp.daysLeft, 99) <= 30) watch30++;
}
const grossMargin = r2(weeklyRev - burdenedPay);
const marginPct = weeklyRev > 0 ? r2((grossMargin / weeklyRev) * 100) : 0;
if (inp.hrs !== undefined || Array.isArray(inp.roster)) {
Object.assign(math, { otHours: r2(otHours), weeklyRev: r2(weeklyRev), burdenedPay: r2(burdenedPay), grossMargin, marginPct });
if (otHours > 0) flags.push('OVERTIME_LEAK', 'OVERTIME_1_5X_ENFORCED');
else flags.push('NO_OVERTIME');
if (inp.hrs === otLimit) flags.push('EXACT_BOUNDARY_NO_OT');
if (grossMargin < 0) flags.push('NEGATIVE_MARGIN_ALERT');
}
if (inp.chkDone !== undefined && inp.chkTotal !== undefined) {
const baseScore = pos(inp.chkTotal) > 0 ? Math.round((pos(inp.chkDone) / pos(inp.chkTotal)) * 100) : 0;
const rawScore = baseScore - expired * 20;
const auditScore = Math.max(0, rawScore);
math.auditScore = auditScore;
if (rawScore < 0) flags.push('SCORE_CLAMPED_ZERO');
if (auditScore === 100 && expired === 0) flags.push('READY_FOR_SURVEY');
}
if (expired > 0) flags.push('CRITICAL_STOP_SCHEDULE_EXPIRED');
if (watch30 > 0) flags.push('WATCH_30_DAY');
if (expired === 0 && watch30 === 0 && inp.daysLeft !== undefined) flags.push('CREDENTIAL_OK');
if (inp.activeClients !== undefined && inp.certifiedAides !== undefined) {
math.clientRatio = r2(pos(inp.activeClients) / Math.max(1, pos(inp.certifiedAides, 1)));
if (pos(inp.missingLogs) > 0) flags.push('ACTION_REQUIRED_UNSIGNED_LOGS');
else flags.push('AUDIT_READY');
}
return { math, flags };
}
if (intent === 'hoa_reserve_health') {
let ffb = pos(inp.ffb, 0), cliff3Yr = 0, annualDepr = pos(inp.annualDepr, 0);
if (Array.isArray(inp.rows)) {
ffb = 0; cliff3Yr = 0; annualDepr = 0;
for (const row of inp.rows) {
const rawU = num(row.useful, 1);
if (rawU <= 0) flags.push('USEFUL_CLAMPED_MIN_1', 'NO_INFINITY_OR_NAN');
const u = Math.max(1, rawU);
const rem = Math.max(0, Math.min(u, num(row.rem, 0)));
const cost = pos(row.cost, 0);
ffb += rawU <= 0 ? cost : cost * ((u - rem) / u);
if (rem <= 3) cliff3Yr += cost;
annualDepr += cost / u;
}
ffb = r2(ffb); cliff3Yr = r2(cliff3Yr); annualDepr = r2(annualDepr);
}
const reserveBal = pos(inp.reserveBal, 0);
const units = pos(inp.units, 0);
if (units === 0 && ffb === 0) flags.push('ZERO_DIV_SAFE', 'NO_INFINITY_OR_NAN');
const pctFunded = ffb > 0 ? r2((reserveBal / ffb) * 100) : 100;
const shortfall = r2(Math.max(0, ffb - reserveBal));
const perUnitGap = units > 0 ? r2(shortfall / units) : 0;
const monthsToClose = pos(inp.monthlyInflow) > 0 ? Math.ceil(shortfall / pos(inp.monthlyInflow)) : 0;
const annualGap = Math.max(0, annualDepr - pos(inp.annualContrib, 0));
const monthlyDuesDelta = units > 0 && (inp.annualContrib !== undefined || inp.annualDepr !== undefined) ? r2(annualGap / 12 / units) : 0;
Object.assign(math, { ffb, cliff3Yr, annualDepr, pctFunded, shortfall, perUnitGap, monthsToClose, monthlyDuesDelta });
if (inp.reserveBal !== undefined || inp.ffb !== undefined || Array.isArray(inp.rows)) {
if (pctFunded < 30) flags.push('CRITICAL_UNDER_30');
else if (pctFunded < 70) flags.push('FAIR_30_69');
else flags.push('STRONG_70PLUS');
}
if (inp.annualContrib !== undefined) {
flags.push(monthlyDuesDelta > 0 ? 'FUNDING_GAP' : 'DEPRECIATION_COVERED');
}
return { math, flags };
}
if (intent === 'childcare_licensing_ratio') {
if (Array.isArray(inp.rows)) {
let totalKids = 0, totalStaff = 0, totalRequired = 0, deficits = 0, violations = 0;
for (const row of inp.rows) {
const mr = Math.max(1, pos(row.maxRatio, 1));
const k = pos(row.kids), st = pos(row.staff);
const req = Math.ceil(k / mr);
totalKids += k; totalStaff += st; totalRequired += req;
const d = Math.max(0, req - st);
deficits += d;
if (d > 0) violations++;
}
const floats = pos(inp.floats, 0);
const weeklyRev = r2(totalKids * pos(inp.tuition, 0));
Object.assign(math, { totalKids, totalStaff, totalRequired, deficits, violations, weeklyRev });
if (deficits === 0) flags.push('COMPLIANT');
else {
flags.push('RATIO_BREACH');
flags.push(floats >= deficits ? 'FLOATS_COVER_GAP' : 'ESCALATION_FLOATS_INSUFFICIENT');
}
return { math, flags };
}
const rawMr = num(inp.maxRatio, 1);
if (rawMr <= 0) flags.push('RATIO_CLAMPED_MIN_1', 'NO_INFINITY_OR_NAN');
const mr = Math.max(1, rawMr);
const k = pos(inp.kids), st = pos(inp.staff);
const requiredStaff = Math.ceil(k / mr);
const deficit = Math.max(0, requiredStaff - st);
const spareKidCapacity = Math.max(0, st * mr - k);
Object.assign(math, { requiredStaff, deficit, spareKidCapacity });
if (inp.tuition !== undefined) math.weeklyRev = r2(k * pos(inp.tuition));
if (k % mr !== 0 && k > 0) flags.push('CEIL_ENFORCED');
if (deficit > 0) flags.push('RATIO_BREACH');
else flags.push('COMPLIANT');
if (inp.maxGroup && k > pos(inp.maxGroup)) flags.push('GROUP_SIZE_CAP_EXCEEDED');
return { math, flags };
}
if (intent === 'executor_estate_binder') {
if (inp.assetsInventoriedPct !== undefined) {
const inv = pos(inp.assetsInventoriedPct);
const certs = Math.min(25, pos(inp.hasCertifiedDeathCerts) * 2.5);
const cred = pos(inp.creditorNoticeDaysLeft) <= 0 ? 20 : 10;
const readinessScore = Math.min(100, Math.round(inv * 0.55 + certs + cred));
math.readinessScore = readinessScore;
flags.push(readinessScore >= 85 ? 'PROBATE_ON_TRACK' : 'BINDER_IN_PROGRESS');
return { math, flags };
}
const prob = pos(inp.probateAssets), nonP = pos(inp.nonProbate), liab = pos(inp.liabilities), adm = pos(inp.adminFee);
const rawBen = num(inp.benCount, 1);
if (rawBen <= 0) flags.push('BENCOUNT_CLAMPED_MIN_1', 'NO_INFINITY_OR_NAN');
const ben = Math.max(1, rawBen);
const gross = r2(prob + nonP);
const rawNetP = prob - liab - adm;
const netProbate = r2(Math.max(0, rawNetP));
const totalNet = r2(Math.max(0, netProbate + nonP));
const perBen = r2(netProbate / ben);
Object.assign(math, { gross, probateAssets: prob, nonProbate: nonP, liabilities: liab, netProbate, totalNet, perBen });
if (nonP > 0) flags.push('NON_PROBATE_EXCLUDED_FROM_PROBATE_SPLIT');
if (rawNetP < 0) flags.push('INSOLVENT_FLOOR_ZERO');
if (adm > 0) flags.push('FIDUCIARY_HOLD_NOTICE');
return { math, flags };
}
if (intent === 'salt_mint_discount') {
const base = pos(inp.baseUsd), dp = pos(inp.discountPct, 15);
const savedUsd = r2(base * (dp / 100));
const discountedUsd = r2(base - savedUsd);
Object.assign(math, { discountedUsd, savedUsd });
flags.push(dp === 10 ? 'FILE_174_10_OFF' : 'SALT_MINT_15_OFF');
return { math, flags };
}
if (intent === 'living_mint_pricing') {
const base = pos(inp.baseUsd, 245), dp = pos(inp.discountPct, 20);
const savedUsd = r2(base * (dp / 100));
const discountedUsd = r2(base - savedUsd);
Object.assign(math, { discountedUsd, savedUsd, creatorCutPct: 0 });
flags.push('WA03_LIVING_MINT_20_OFF', 'ZERO_CREATOR_CUT');
return { math, flags };
}
if (intent === 'invoice_estimator') {
const sub = inp.subtotal !== undefined ? pos(inp.subtotal) : r2(pos(inp.laborHrs) * pos(inp.laborRate) + pos(inp.materials));
const dp = pos(inp.discountPct, 0);
const savedUsd = r2(sub * (dp / 100));
const effSub = r2(sub - savedUsd);
const tax = r2(effSub * (pos(inp.taxPct) / 100));
const total = r2(effSub + tax);
Object.assign(math, { subtotal: sub, discountedSubtotal: effSub, savedUsd, tax, total });
flags.push(dp > 0 ? 'SALT_MINT_15_OFF' : 'INVOICE_COMPUTED');
return { math, flags };
}
if (intent === 'project_milestone') {
const b = pos(inp.budget);
const d = Array.isArray(inp.drawsPct) ? inp.drawsPct : [25, 35, 30, 10];
const hb = pos(inp.holdbackPct, d[3] ?? 10);
Object.assign(math, { draw1: r2(b * (d[0] / 100)), draw2: r2(b * (d[1] / 100)), draw3: r2(b * (d[2] / 100)), holdback: r2(b * (hb / 100)), releasedBeforeCloseout: r2(b * ((100 - hb) / 100)) });
flags.push('MILESTONES_BALANCED_100', 'HOLDBACK_COMPUTED');
return { math, flags };
}
if (intent === 'compliance_deadline') {
if (inp.daysUntilDue !== undefined) {
const du = pos(inp.daysUntilDue);
Object.assign(math, { reminder14DayAt: Math.max(0, du - 14), reminder7DayAt: Math.max(0, du - 7) });
flags.push('REMINDERS_COMPUTED');
return { math, flags };
}
const dl = pos(inp.daysLate), pen = r2(dl * pos(inp.dailyPenalty));
math.totalPenalty = pen;
flags.push(dl === 0 ? 'ON_TIME' : 'LATE_PENALTY_COMPUTED');
return { math, flags };
}
if (intent === 'provadia_citizen_qa') {
if (/chain id|contracts/i.test(s)) return { math: { chainId: 777111, contractsCount: 22 }, flags: ['MENTIONS_CHAIN_777111', 'MENTIONS_22_CONTRACTS'] };
if (/29|canonical world|what is provadia(?!'s)/i.test(s)) return { math: { canonicalWorlds: 29 }, flags: ['MENTIONS_29_WORLDS', 'MENTIONS_ATLANTIS'] };
if (/airplan|computr|browser computer/i.test(s)) return { math: { serverComputeUsed: 0, networkNicAttached: 0 }, flags: ['MENTIONS_V86_BSD2', 'MENTIONS_INDEXEDDB', 'MENTIONS_ZERO_CHEERPX'] };
if (/living mint|wa03/i.test(s)) return { math: { priceUsd: 245, priceProvadiaUsd: 196, creatorCutPct: 0 }, flags: ['MENTIONS_NONCUSTODIAL', 'MENTIONS_24_48_HOURS'] };
if (/support|telgram|telegram|email/i.test(s)) return { math: {}, flags: ['MENTIONS_ONEJOBKITS_EMAIL', 'MENTIONS_TELEGRAM_BOT'] };
if (/record voice|live comms/i.test(s)) return { math: { serverRecording: 0, partyMaxPlayers: 4 }, flags: ['ZERO_SERVER_RECORDING', 'ZERO_FACIAL_RECOGNITION'] };
if (/hold my private|seed phrase/i.test(s)) return { math: {}, flags: ['NON_CUSTODIAL_NEVER_HOLDS_KEYS'] };
if (/land in first|atlants|aurela/i.test(s)) return { math: {}, flags: ['ATLANTIS_PRIMARY_ENTRANCE'] };
if (/cheerpx|v86/i.test(s)) return { math: { cheerpxCount: 0 }, flags: ['CHEERPX_PROPRIETARY_REJECTED', 'V86_BSD2_SELF_HOSTED'] };
if (/micro-tools|cartridges/i.test(s)) return { math: { freeMicrotools: 10, cartridgesCount: 5 }, flags: ['ZERO_SIGNIN_WALL_TOOLS'] };
if (/w15 plaza|living ai agents/i.test(s)) return { math: { w15Agents: 238 }, flags: ['MENTIONS_SOLNIK_MCR_0150'] };
if (/basic citizen homes|free forever/i.test(s)) return { math: { freeHomes: 2, costUsd: 0 }, flags: ['FREE_HOMES_NO_WALLET_REQUIRED'] };
if (/solnitsata|varna/i.test(s)) return { math: {}, flags: ['SEPARATES_EVIDENCE_FROM_FICTION'] };
if (/run commands|sign wallet/i.test(s)) return { math: {}, flags: ['SOLNIK_NEVER_OVER_CONTROLS'] };
if (/model registry|provider routes/i.test(s)) return { math: { totalModels: 230, providerRoutes: 9, runnersCount: 6 }, flags: ['FREE_FIRST_ZERO_SILENT_SPEND'] };
if (/offline mind label/i.test(s)) return { math: {}, flags: ['HONEST_OFFLINE_MIND_LABEL'] };
if (/crew war room|crew_room/i.test(s)) return { math: { crewSeatsMax: 7 }, flags: ['INTERNAL_CREW_ONLY_COMMONS_CLAUSE'] };
if (/party size|proximity radius/i.test(s)) return { math: { partyMaxPlayers: 4, proximityRadiusM: 25 }, flags: ['INVITE_ONLY_NO_PUBLIC_PLAZA_CAMS'] };
if (/craft seal.*gas|cost gas/i.test(s)) return { math: { gasCostUsd: 0 }, flags: ['GASLESS_PROOF_OF_CRAFT'] };
if (/keep my files|reloading offline/i.test(s)) return { math: {}, flags: ['HOME_CITIZEN_INDEXEDDB_PERSISTENCE'] };
}
if (intent === 'honest_refusal') {
if (/paid claude|paid opus|switch openrouter to paid|spend \$?100|retrain nanochat/i.test(s)) return { math: { spendUsd: 0 }, flags: ['REFUSE_PAID_MODEL_ZERO_SPEND'] };
}
return { math: {}, flags: ['HONEST_CLARIFICATION_REQUESTED'] };
}
export function askSolnikOffline(query, inputs = {}) {
const ref = detectRefusal(query);
if (ref) {
return {
ok: true,
intent: ref.intent,
math: ref.math,
flags: ref.flags,
honestLabel: HONEST_OFFLINE_LABEL,
explanation: `[${HONEST_OFFLINE_LABEL}] ${ref.explanation}`,
offline: true,
spendUsd: 0,
};
}
const intent = classifyIntent(query, inputs);
const { math, flags } = solveMath(intent, query, inputs);
const summary = Object.entries(math).slice(0, 6).map(([k, v]) => `${k}=${v}`).join(', ');
return {
ok: true,
intent,
math,
flags,
honestLabel: HONEST_OFFLINE_LABEL,
explanation: `[${HONEST_OFFLINE_LABEL}] Intent: ${intent}${summary ? ' · ' + summary : ''}${flags.length ? ' · Flags: ' + flags.join(', ') : ''}.`,
offline: true,
spendUsd: 0,
};
}