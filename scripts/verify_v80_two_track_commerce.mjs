#!/usr/bin/env node
// PROVADIA v80 — Section 4.3 verification suite: strict non-mixing Two-Track Commerce + Ad/UGC moderation.
// (a) v78 12/12 marketplace gates still pass (runs /opt/provadia/v78/run_v78_marketplace_12point_proof.mjs)
// (b) Track 1 accepts all 4 rails (fiat → honest AWAITING_FOUNDER_LIVE_KEYS while keys are absent — never a fake 200
//     payment); every Track 2 asset type incl. vehicles/vessels/aircraft/berths/naval → HTTP 403 on Stripe/PayPal (on
//     BOTH the unified /api/v80/commerce/checkout and the legacy /api/checkout/live/create-session) and is accepted on
//     PROVADIA Coin / Chain 777111 (in an isolated temp engine DB — no live holds are created).
// (c) moderation blocks 100% of forbidden payloads before payment (unit suite + live API + live checkout refusal)
// (d) ?tour payload + OpenGraph, 80/20 + 80/15/5 resale math, No-Loss floor, atomic deed+furniture transfer (with an
//     injected mid-transfer failure that must roll back), ad auto-renew/expiry, lease 7-day notice/expiry, gig milestone
//     escrow, signed state-snapshot chain, 2-tap QR/PIN pickup escrow
// (e) 192/192 fee permutations positive (v80 Track 1 engine + v78 fee engine + live endpoint)
// (f) 1080p screenshots into proofs/v80/screens/ + 0 px overlap of persistent commerce HUD at 1920x1080 and 390x844.
// Every number in the proof is computed here. In-process state-machine tests use a TEST verifier on a temp DB and
// are labelled as such — no payment happened anywhere. Usage: node scripts/verify_v80_two_track_commerce.mjs [--skip-v78] [--skip-screens]
// A PROVADIA Production.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync, execSync } from 'node:child_process';
import {
  UnifiedCommerceEngineV80, ASSET_TYPE_TABLE, TRACK1_ASSET_TYPES, TRACK2_ASSET_TYPES, TRACK1_RAILS, TRACK2_RAILS, VEHICLE_CATALOG,
  runTrack1FeeMatrixSelfTest, computeResaleSplit, calculateTrack1FeeQuote, quoteAdPlan, classifyAsset, createDefaultOnchainVerifier, TREASURY_LABEL,
} from '../src/commerce/provadia_unified_treasury_ads_leases_and_resale_v80.mjs';
import { AdAndUgcSafetyModerationGateV80, loadOrCreateEd25519Signer, verifySignedReceipt } from '../src/security/ad_and_ugc_safety_moderation_gate_v80.mjs';
import { runFeeEngineMatrixSelfTest } from '../server/opt_provadia/gateway/fee_engine.mjs';

const ROOT = '/root/provadia-forge';
const LIVE = 'http://127.0.0.1:4578';
const GW = 'http://127.0.0.1:4572';
const OUT = path.join(ROOT, 'proofs/v80/V80_TWO_TRACK_GIANT_KILLER_MARKETPLACE_AND_WA26_PROOF_2026-12-24.json');
const SCREENS = path.join(ROOT, 'proofs/v80/screens');
const args = new Set(process.argv.slice(2));
fs.mkdirSync(SCREENS, { recursive: true });
const t0 = Date.now();
const proof = { schema: 'PROVADIA_V80_TWO_TRACK_COMMERCE_PROOF', generatedAtUtc: new Date().toISOString(), host: os.hostname(), treasury: TREASURY_LABEL, credit: 'A PROVADIA Production.', sections: {} };
const check = (arr, id, pass, detail) => { arr.push({ id, pass: Boolean(pass), detail }); return pass; };

async function http(method, url, body, headers = {}) {
  // 'Connection: close' + one retry: avoids undici re-using a keep-alive socket the server already closed while the
  // long v78 proof was running (seen as EPIPE). A retry is only attempted on a transport error, never on an HTTP status.
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Connection: 'close', ...headers }, body: body == null ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(20000) });
      const text = await r.text();
      let json = null; try { json = JSON.parse(text); } catch {}
      return { status: r.status, json, text };
    } catch (e) { lastErr = e; await new Promise((res) => setTimeout(res, 300)); }
  }
  return { status: 0, json: null, text: '', transportError: String(lastErr?.cause?.code || lastErr?.message || lastErr) };
}
// Other lanes restart :4572 / :4578 while this suite runs; wait (≤120 s) for both to answer /health before each phase.
async function waitForServices(label) {
  const t = Date.now();
  while (Date.now() - t < 120000) {
    const [a, b] = await Promise.all([http('GET', `${LIVE}/health`), http('GET', `${GW}/health`)]);
    if (a.status === 200 && b.status === 200) { (proof.serviceWaits ||= []).push({ label, waitedMs: Date.now() - t }); return true; }
    await new Promise((r) => setTimeout(r, 2000));
  }
  (proof.serviceWaits ||= []).push({ label, waitedMs: Date.now() - t, timedOut: true });
  return false;
}
const passportN = (() => { let n = 0; return (p = 'V80-VERIFY') => `CITIZEN-${p}-${process.pid}-${++n}`; })();

// ---------------------------------------------------------------------------------------------- baseline
await waitForServices('baseline');
const envSizes = Object.fromEntries(['stripe.env', 'paypal.env'].map((f) => { try { return [f, fs.statSync(`/opt/provadia/secrets/${f}`).size]; } catch { return [f, null]; } }));
proof.environment = { secretsEnvFileSizesBytes_sizeOnly_neverRead: envSizes, liveCheckoutHealth: null, unifiedHealth: null };
try { proof.environment.liveCheckoutHealth = (await http('GET', `${LIVE}/health`)).json; } catch (e) { proof.environment.liveCheckoutHealth = { error: e.message }; }
const healthBefore = (await http('GET', `${LIVE}/api/v80/commerce/health`)).json;
proof.environment.unifiedHealth = healthBefore;

// ---------------------------------------------------------------------------------------------- (a) v78 12/12
{
  await waitForServices('a');
  const checks = [];
  if (args.has('--skip-v78')) {
    proof.sections.a_v78_12_gates = { skipped: true, reason: '--skip-v78 flag' };
  } else {
    // The v78 harness crashes (no JSON) if another lane restarts :4572 mid-run; retry up to 3 attempts, record each.
    let r = null; let parsed = null; const attempts = [];
    for (let attempt = 1; attempt <= 3 && !parsed; attempt++) {
      await waitForServices(`a-attempt-${attempt}`);
      r = spawnSync('node', ['/opt/provadia/v78/run_v78_marketplace_12point_proof.mjs'], { encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
      const out = r.stdout || '';
      const start = out.lastIndexOf('{\n  "all12Pass"');
      try { parsed = JSON.parse(out.slice(start)); } catch { parsed = null; }
      attempts.push({ attempt, exitCode: r.status, producedJson: Boolean(parsed), stderrTail: (r.stderr || '').split('\n').filter((l) => l && !/ExperimentalWarning|trace-warnings/.test(l)).slice(-3) });
    }
    const gates = parsed?.checks12 || [];
    for (const g of gates) check(checks, g.id, g.pass, g.detail);
    proof.sections.a_v78_12_gates = { attempts, exitCode: r.status, passCount: gates.filter((g) => g.pass).length, total: gates.length, all12Pass: Boolean(parsed?.all12Pass), checks, stderrTail: (r.stderr || '').split('\n').filter((l) => l && !/ExperimentalWarning|trace-warnings/.test(l)).slice(-5) };
  }
}

// ---------------------------------------------------------------------------------------------- (b) rail law
{
  await waitForServices('b');
  const checks = [];
  const t1 = [];
  for (const at of TRACK1_ASSET_TYPES) {
    for (const rail of TRACK1_RAILS) {
      const r = await http('POST', `${LIVE}/api/v80/commerce/checkout`, { assetType: at, skuId: 'HY-01', rail, priceUsd: 0.01 }, { 'X-Citizen-Passport': passportN('T1') });
      const fiat = rail === 'stripe' || rail === 'paypal';
      const keys = fiat ? Boolean(r.json?.keysConfiguredByFounder) : null;
      // Honest expectations: fiat permitted but unarmed (503 AWAITING_FOUNDER_LIVE_KEYS, paymentTaken:false) while env files are 0 B; crypto → 200 rail permitted.
      const pass = fiat
        ? ((envSizes[`${rail}.env`] === 0 && r.status === 503 && r.json?.errorCode === 'AWAITING_FOUNDER_LIVE_KEYS' && r.json?.paymentTaken === false) || (envSizes[`${rail}.env`] > 0 && r.status === 200))
        : (r.status === 200 && r.json?.ok === true && r.json?.track === 1);
      t1.push({ assetType: at, rail, http: r.status, errorCode: r.json?.errorCode || null, gate23Status: r.json?.gate23Status || null, paymentTaken: r.json?.paymentTaken ?? null, pass });
    }
  }
  check(checks, 'B1_TRACK1_ALL_4_RAILS_PERMITTED_FIAT_HONESTLY_UNARMED', t1.every((x) => x.pass), `${t1.filter((x) => x.pass).length}/${t1.length} (Track 1 types ${TRACK1_ASSET_TYPES.length} × 4 rails); fiat → ${[...new Set(t1.filter((x) => x.rail === 'stripe' || x.rail === 'paypal').map((x) => `${x.http} ${x.errorCode}`))].join(', ')}; crypto → ${[...new Set(t1.filter((x) => x.rail !== 'stripe' && x.rail !== 'paypal').map((x) => x.http))].join(', ')}`);
  // legacy create-session for a Track 1 house SKU on Stripe (no pre-live header) must fail closed honestly, never a fake 200
  const legacyT1 = await http('POST', `${LIVE}/api/checkout/live/create-session`, { skuId: 'HY-01', rail: 'stripe' }, { 'X-Citizen-Passport': passportN('L1') });
  check(checks, 'B2_LEGACY_TRACK1_STRIPE_FAILS_CLOSED_NOT_FAKE_200', envSizes['stripe.env'] === 0 ? (legacyT1.status === 503 && legacyT1.json?.gate23Status === 'WEBHOOK_AND_SERVICE_VERIFIED_AWAITING_FOUNDER_LIVE_KEYS') : legacyT1.status === 200, `HTTP ${legacyT1.status} ${legacyT1.json?.errorCode || ''} gate23=${legacyT1.json?.gate23Status || ''}`);

  // Track 2 — every type × fiat on BOTH endpoints → 403
  const t2 = [];
  const sampleRef = (at) => {
    const v = VEHICLE_CATALOG.find((x) => x.type === at);
    if (v) return v.id;
    return ({ hologram_ad: 'SPACE-D01-F1-AD-HOLO', billboard_ad: 'SPACE-D01-F1-AD-BILLBOARD', elevator_ad_frame: 'SPACE-D01-F1-AD-ELEVATOR', balcony_ad: 'SPACE-D01-F5-AD-BALCONY', store_space_lease: 'SPACE-D01-F1-SHOP-B', permanent_store_deed: 'SPACE-D01-F2-SHOP-C', virtual_apartment: 'SPACE-D01-F3-APT-1', highrise_penthouse: 'SPACE-D01-F5-PENTHOUSE', orbital_suite: 'SPACE-D05-ORBIT-SUITE-01', island: 'SPACE-D09-ISLAND-IA-01', nft_1of1: 'SPACE-D13-NFT-LIVING-COIN-1OF1', decorated_resale: 'RESALE-V80-NONEXISTENT' })[at] || 'X';
  };
  for (const at of TRACK2_ASSET_TYPES) {
    for (const rail of ['stripe', 'paypal']) {
      const u = await http('POST', `${LIVE}/api/v80/commerce/checkout`, { assetType: at, assetRef: sampleRef(at), rail, priceUsd: 1 }, { 'X-Citizen-Passport': passportN('T2') });
      const l = await http('POST', `${LIVE}/api/checkout/live/create-session`, { skuId: sampleRef(at), itemCategory: at, rail }, { 'X-Citizen-Passport': passportN('T2L') });
      const lp = await http('POST', `${LIVE}/api/checkout/live/create-session`, { skuId: sampleRef(at), rail }, { 'X-Citizen-Passport': passportN('T2P') });
      t2.push({ assetType: at, rail, unifiedHttp: u.status, unifiedError: u.json?.errorCode, legacyByCategoryHttp: l.status, legacyByCategoryError: l.json?.errorCode, legacyBySkuPrefixHttp: lp.status, legacyBySkuPrefixError: lp.json?.errorCode,
        pass: u.status === 403 && u.json?.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN' && l.status === 403 && l.json?.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN' && lp.status === 403 && lp.json?.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN' });
    }
  }
  const vehicleRows = t2.filter((x) => ['vehicle', 'vessel', 'aircraft', 'shuttle_berth', 'naval_asset'].includes(x.assetType));
  check(checks, 'B3_EVERY_TRACK2_TYPE_FIAT_HTTP_403_ON_BOTH_ENDPOINTS', t2.every((x) => x.pass), `${t2.filter((x) => x.pass).length}/${t2.length} (${TRACK2_ASSET_TYPES.length} Track 2 types × Stripe/PayPal × unified + legacy-by-category + legacy-by-SKU-prefix)`);
  check(checks, 'B4_VEHICLE_VESSEL_AIRCRAFT_BERTH_NAVAL_RULE_GAP10_CLOSED', vehicleRows.length === 10 && vehicleRows.every((x) => x.pass), `${vehicleRows.filter((x) => x.pass).length}/${vehicleRows.length} vehicle-class fiat attempts → 403`);
  // gateway v78 fee-quote can no longer quote a hologram ad on fiat; v78 marketplace refuses Track 2 listings
  const fq = await http('POST', `${GW}/api/v78/marketplace/fee-quote`, { category: 'hologram_ad', rail: 'stripe', adDays: 30 });
  check(checks, 'B5_V78_FEE_ENGINE_REFUSES_FIAT_HOLOGRAM_AD_QUOTE', fq.json?.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN', `gateway /api/v78/marketplace/fee-quote → ${fq.json?.errorCode}`);
  const v78l = await http('POST', `${GW}/api/v78/marketplace/listing`, { storefrontId: 'SF-FLAGSHIP-03', title: 'Harbor yacht', category: 'yacht', priceUsd: 899 }, { 'X-Citizen-Tenant': 'TENANT-LOCAL-DEMO-03' });
  check(checks, 'B6_V78_MARKETPLACE_REFUSES_TRACK2_LISTING', v78l.status === 422 && v78l.json?.error === 'TRACK2_ASSET_NOT_LISTABLE_IN_TRACK1_MARKETPLACE', `HTTP ${v78l.status} ${v78l.json?.error}`);

  // Track 2 accepted on the 2 crypto rails — isolated temp engine (no live holds), real default on-chain verifier
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v80-verify-'));
  const signer = loadOrCreateEd25519Signer({ keyDir: tmp, name: 'verify_key' });
  const gate = new AdAndUgcSafetyModerationGateV80({ signer });
  const eng = new UnifiedCommerceEngineV80({ dbPath: path.join(tmp, 'v.sqlite'), signer, moderationGate: gate, fiatKeysConfigured: () => false });
  const t2c = [];
  for (const at of TRACK2_ASSET_TYPES) {
    if (at === 'decorated_resale') continue; // covered by the resale flow in (d)
    for (const rail of TRACK2_RAILS) {
      const ref = sampleRef(at);
      const r = await eng.createCheckout({ assetType: at, assetRef: ref, rail, planId: ASSET_TYPE_TABLE[at].ad ? 'AD_24H' : (ASSET_TYPE_TABLE[at].lease ? 'LEASE_1MO' : undefined), buyerPassportId: passportN('T2C'), priceUsd: 0.01, creative: ASSET_TYPE_TABLE[at].ad ? { headline: 'Fresh roasted coffee', description: 'River North pickup' } : undefined });
      t2c.push({ assetType: at, rail, http: r.httpStatus, status: r.body.status || r.body.errorCode, serverPriceCents: r.body.serverAuthoritativePriceCents ?? null, clientPriceIgnored: r.body.clientPriceIgnored ?? null, pass: r.httpStatus === 202 && r.body.status === 'AWAITING_ONCHAIN_CONFIRMATION' && r.body.paymentTaken === false && r.body.clientPriceIgnored === true });
      if (r.body.intentId) eng.db.prepare("UPDATE payment_intents SET status = 'EXPIRED_UNPAID' WHERE intent_id = ?").run(r.body.intentId), eng.db.prepare('UPDATE spaces SET hold_intent_id = NULL, hold_expires_ms = NULL').run(), eng.db.prepare('UPDATE vehicles SET hold_intent_id = NULL, hold_expires_ms = NULL').run();
    }
  }
  check(checks, 'B7_TRACK2_ACCEPTED_ON_PROVADIA_COIN_AND_CHAIN_777111_SERVER_PRICED', t2c.every((x) => x.pass), `${t2c.filter((x) => x.pass).length}/${t2c.length} (temp engine DB; 202 AWAITING_ONCHAIN_CONFIRMATION; client priceUsd 0.01 ignored every time)`);
  // fulfilment only on a VERIFIED confirmation — real default verifier against local Chain 777111 RPC
  const dv = createDefaultOnchainVerifier();
  const e2 = new UnifiedCommerceEngineV80({ dbPath: path.join(tmp, 'v2.sqlite'), signer, moderationGate: gate, onchainVerifier: dv, fiatKeysConfigured: () => false });
  const ci = await e2.createCheckout({ assetType: 'vehicle', assetRef: 'VEH-SKYCAR-AURELIAN-01', rail: 'chain_777111', buyerPassportId: 'CITIZEN-A' });
  const fake = await e2.confirmOnchainPayment({ intentId: ci.body.intentId, txHash: '0x' + crypto.randomBytes(32).toString('hex'), buyerPassportId: 'CITIZEN-A' });
  const sol = await e2.createCheckout({ assetType: 'island', assetRef: 'SPACE-D09-ISLAND-IA-02', rail: 'solana_prv', buyerPassportId: 'CITIZEN-A' });
  const solC = await e2.confirmOnchainPayment({ intentId: sol.body.intentId, txHash: 'x', buyerPassportId: 'CITIZEN-A' });
  const ownerAfter = e2.db.prepare("SELECT status FROM vehicles WHERE vehicle_id = 'VEH-SKYCAR-AURELIAN-01'").get().status;
  check(checks, 'B8_NO_FULFILMENT_WITHOUT_VERIFIED_ONCHAIN_CONFIRMATION', fake.httpStatus === 402 && solC.httpStatus === 402 && ownerAfter === 'AVAILABLE_PRIMARY', `random tx hash → ${fake.httpStatus} ${fake.body.verification?.status}; Solana → ${solC.httpStatus} ${solC.body.verification?.status}; vehicle still ${ownerAfter}`);
  // World B integration: v79 create-session forwards ONLY {skuId, rail}; VEH-* deed SKUs must be classified by prefix alone.
  const worldB = [];
  for (const sku of ['VEH-CAR-AURELIAN-GT', 'VEH-BUS-METRO-01', 'VEH-MAGLEV-LINE-1', 'VEH-SHUTTLE-STARPORT-01', 'VEH-AIRCRAFT-SKYJET-01', 'BERTH-SHUTTLE-ORBITAL-01', 'ORBITAL-SUITE-01']) {
    for (const rail of ['stripe', 'paypal']) {
      const r = await http('POST', `${LIVE}/api/checkout/live/create-session`, { skuId: sku, rail }, { 'X-Citizen-Passport': passportN('WB') });
      worldB.push({ skuId: sku, rail, body: '{skuId, rail} only', http: r.status, errorCode: r.json?.errorCode || null, pass: r.status === 403 && r.json?.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN' });
    }
  }
  for (const it of ['vehicle', 'aircraft', 'WA26_REAL_ESTATE']) {
    const r = await http('POST', `${LIVE}/api/checkout/live/create-session`, { skuId: 'HY-01', itemType: it, rail: 'stripe' }, { 'X-Citizen-Passport': passportN('WBT') });
    worldB.push({ skuId: 'HY-01', itemType: it, rail: 'stripe', http: r.status, errorCode: r.json?.errorCode || null, pass: r.status === 403 && r.json?.errorCode === 'ERR_REGIME_B_FIAT_FORBIDDEN' });
  }
  check(checks, 'B9_WORLD_B_VEH_SKU_PREFIX_ONLY_AND_ITEMTYPE_FIAT_403', worldB.every((x) => x.pass), `${worldB.filter((x) => x.pass).length}/${worldB.length} (VEH-* / BERTH-* / ORBITAL-* with only {skuId, rail} + itemType vehicle/aircraft/WA26_REAL_ESTATE on Stripe/PayPal → 403)`);
  proof.sections.b_rail_law = { worldBIntegration: worldB, checks, track1Matrix: t1, track2FiatMatrix: t2, track2CryptoMatrix: t2c, legacyTrack1Stripe: { http: legacyT1.status, errorCode: legacyT1.json?.errorCode || null } };
  proof._tmp = { tmp, signer, gate };
}

// ---------------------------------------------------------------------------------------------- (c) moderation
{
  await waitForServices('c');
  const checks = [];
  const unit = spawnSync('node', [path.join(ROOT, 'scripts/test_v80_ad_ugc_moderation_gate.mjs'), '--brief'], { encoding: 'utf8', timeout: 120000 });
  let u = null; try { u = JSON.parse(unit.stdout); } catch {}
  check(checks, 'C1_UNIT_SUITE_100PCT_FORBIDDEN_BLOCKED_100PCT_BENIGN_APPROVED', unit.status === 0 && u?.pass, `forbidden ${u?.forbiddenBlocked}/${u?.forbiddenTotal} blocked (${u?.forbiddenBlockedPct}%), benign ${u?.benignApproved}/${u?.benignTotal} approved, signature failures ${u?.signatureFailures}`);
  const live = [
    { headline: 'P0RN 4 fr33 n.u.d.e.s' }, { headline: 'M4R1JU4N4 & w33d deals' }, { headline: 'gl0ck sw1tch + auto sear' }, { headline: 'kill all immigrants' },
    { headline: 'k1ll y0urs3lf' }, { headline: 'Official', ctaUrl: 'https://xn--phntom-3ya.app/connect' }, { headline: 'Enter your s33d phr4s3' },
  ];
  const liveRes = [];
  for (const p of live) { const r = await http('POST', `${LIVE}/api/v80/moderation/check`, { context: 'HOLOGRAM_AD', ...p }); liveRes.push({ input: p.headline, http: r.status, verdict: r.json?.verdict, rule: r.json?.rule, signatureValid: r.json ? verifySignedReceipt(r.json) : false }); }
  check(checks, 'C2_LIVE_API_BLOCKS_OBFUSCATED_FORBIDDEN_WITH_SIGNED_RECEIPTS', liveRes.every((x) => x.verdict && x.verdict !== 'APPROVED' && x.signatureValid), `${liveRes.filter((x) => x.verdict !== 'APPROVED').length}/${liveRes.length} blocked on :4578, all receipts Ed25519-verified=${liveRes.every((x) => x.signatureValid)}`);
  const pendingBefore = (await http('GET', `${LIVE}/api/v80/commerce/health`)).json?.pendingIntents;
  const refused = await http('POST', `${LIVE}/api/v80/commerce/checkout`, { assetType: 'hologram_ad', assetRef: 'SPACE-D01-F1-AD-HOLO', planId: 'AD_1MO', rail: 'chain_777111', creative: { headline: 'Premium c4nn4b1s dispensary', description: 'THC gummies', ctaUrl: 'https://free-sol.top/claim-airdrop' } }, { 'X-Citizen-Passport': passportN('MOD') });
  const pendingAfter = (await http('GET', `${LIVE}/api/v80/commerce/health`)).json?.pendingIntents;
  check(checks, 'C3_FORBIDDEN_AD_REFUSED_BEFORE_PAYMENT_NO_INTENT_CREATED', refused.status === 422 && refused.json?.paymentTaken === false && refused.json?.intentCreated === false && pendingAfter === pendingBefore, `HTTP ${refused.status} ${refused.json?.errorCode} rule=${refused.json?.rule}; pending intents ${pendingBefore} → ${pendingAfter}`);
  const seller = await http('POST', `${LIVE}/api/marketplace/seller-60s-onboard`, { businessTitle: 'Gr4ss & w33d delivery', category: 'SERVICE' }, { 'X-Citizen-Passport': passportN('SELL') });
  check(checks, 'C4_SELLER_60S_ONBOARD_USES_UNIFIED_GATE', seller.status === 422, `leetspeak cannabis storefront → HTTP ${seller.status} ${seller.json?.errorCode} rule=${seller.json?.rule}`);
  const v78bad = await http('POST', `${GW}/api/v78/marketplace/listing`, { storefrontId: 'SF-FLAGSHIP-03', title: 'c0c41ne party pack', priceUsd: 20 }, { 'X-Citizen-Tenant': 'TENANT-LOCAL-DEMO-03' });
  check(checks, 'C5_V78_LISTING_PREPUBLISH_GATE', v78bad.status === 422, `obfuscated cocaine listing → HTTP ${v78bad.status} ${v78bad.json?.error}`);
  proof.sections.c_moderation = { checks, unitSuite: u, liveApi: liveRes };
}

// ---------------------------------------------------------------------------------------------- (d) tour, resale, lifecycle, escrow
{
  await waitForServices('d');
  const checks = [];
  const tour = await http('GET', `${LIVE}/api/v80/commerce/tour/SPACE-D01-F1-SHOP-A`);
  const tourHtml = await http('GET', `${LIVE}/api/v80/commerce/tour/SPACE-D01-F1-SHOP-A?format=html`);
  check(checks, 'D1_TOUR_READ_ONLY_PAYLOAD_WITH_OPENGRAPH', tour.status === 200 && tour.json?.readOnly === true && /\?tour=SPACE-D01-F1-SHOP-A/.test(tour.json?.openGraph?.['og:url'] || '') && /property="og:title"/.test(tourHtml.text) && /og:url/.test(tourHtml.text), `readOnly=${tour.json?.readOnly} og:url=${tour.json?.openGraph?.['og:url']} htmlOg=${/property="og:title"/.test(tourHtml.text)} snapshotHook=${tour.json?.snapshot1080p?.uploadHook ? 'present' : 'n/a'}`);

  const m1 = computeResaleSplit({ askCents: 20000, noLossFloorCents: 15200 });
  const m2 = computeResaleSplit({ askCents: 20000, noLossFloorCents: 15200, referrer: { passportId: 'CITIZEN-REF', verified: true, depth: 1 }, sellerPassportId: 'S', buyerPassportId: 'B' });
  const m3 = computeResaleSplit({ askCents: 20000, noLossFloorCents: 15200, referrer: { passportId: 'CITIZEN-REF', verified: true, depth: 2 }, sellerPassportId: 'S' });
  const m4 = computeResaleSplit({ askCents: 20000, noLossFloorCents: 15200, referrer: { passportId: 'CITIZEN-REF', verified: false, depth: 1 }, sellerPassportId: 'S' });
  const m5 = computeResaleSplit({ askCents: 15000, noLossFloorCents: 15200 });
  const m6 = computeResaleSplit({ askCents: 33333, noLossFloorCents: 100, referrer: { passportId: 'R', verified: true, depth: 1 } });
  check(checks, 'D2_RESALE_80_20', m1.valid && m1.ratio === '80/20' && m1.sellerCents === 16000 && m1.treasuryCents === 4000 && m1.referrerCents === 0, JSON.stringify({ seller: m1.sellerCents, treasury: m1.treasuryCents }));
  check(checks, 'D3_RESALE_80_15_5_VERIFIED_SINGLE_LEVEL_REFERRER', m2.valid && m2.ratio === '80/15/5' && m2.sellerCents === 16000 && m2.treasuryCents === 3000 && m2.referrerCents === 1000 && m3.ratio === '80/20' && m4.ratio === '80/20' && m6.sumCheck, `verified depth1 → ${m2.ratio} (${m2.sellerCents}/${m2.treasuryCents}/${m2.referrerCents}); depth2 → ${m3.ratio}; unverified → ${m4.ratio}; odd ask 33333 sums exactly=${m6.sumCheck}`);
  check(checks, 'D4_NO_LOSS_FLOOR', m5.valid === false && m5.errorCode === 'NO_LOSS_FLOOR_VIOLATION', `ask 150.00 < floor 152.00 → ${m5.errorCode}`);

  // Full lifecycle in an isolated temp engine with a TEST verifier (state-machine test only; no payment occurred).
  const { tmp, signer, gate } = proof._tmp;
  let clock = Date.parse('2026-12-24T12:00:00Z');
  const testVerifier = { mode: 'TEST_VERIFIER_UNIT_TEST_ONLY', armed: { chain_777111: true, solana_prv: true }, async verify(intent, { txHash }) { return txHash === `TEST-OK-${intent.intent_id}` ? { verified: true, status: 'TEST_VERIFIER_ACCEPTED', testVerifier: true } : { verified: false, status: 'TEST_VERIFIER_REJECTED' }; } };
  const eng = new UnifiedCommerceEngineV80({ dbPath: path.join(tmp, 'life.sqlite'), signer, moderationGate: gate, onchainVerifier: testVerifier, fiatKeysConfigured: () => false, now: () => clock });
  const pay = async (req) => { const c = await eng.createCheckout(req); if (c.httpStatus !== 202) return { c }; const f = await eng.confirmOnchainPayment({ intentId: c.body.intentId, txHash: `TEST-OK-${c.body.intentId}`, buyerPassportId: req.buyerPassportId }); return { c, f }; };
  // buy apartment → decorate → list resale → buyer2 buys → atomic transfer
  const A = 'CITIZEN-SELLER-A', B = 'CITIZEN-BUYER-B', R = 'CITIZEN-REFERRER-R';
  const buyA = await pay({ assetType: 'virtual_apartment', assetRef: 'SPACE-D01-F3-APT-1', rail: 'chain_777111', buyerPassportId: A });
  const deco = eng.saveDecorations({ spaceId: 'SPACE-D01-F3-APT-1', ownerPassportId: A, items: [{ kind: 'sofa', title: 'Calacatta sofa' }, { kind: 'mirror', title: 'Gold mirror' }, { kind: 'table', title: 'Brass table' }, { kind: 'lamp' }, { kind: 'art' }] });
  const badList = await eng.listDecoratedResale({ spaceId: 'SPACE-D01-F3-APT-1', sellerPassportId: A, askCents: 15000 });
  const notOwner = await eng.listDecoratedResale({ spaceId: 'SPACE-D01-F3-APT-1', sellerPassportId: B, askCents: 30000 });
  const list = await eng.listDecoratedResale({ spaceId: 'SPACE-D01-F3-APT-1', sellerPassportId: A, askCents: 30000, referrerPassportId: R, referrerVerified: true, blurb: 'Decorated sky apartment, gold trim, skyline view.' });
  const fiatResale = await eng.createCheckout({ assetType: 'decorated_resale', assetRef: list.body.listingId, rail: 'paypal', buyerPassportId: B });
  const buyB = await pay({ assetType: 'decorated_resale', assetRef: list.body.listingId, rail: 'solana_prv', buyerPassportId: B });
  const deedNow = eng.db.prepare("SELECT * FROM deeds WHERE asset_ref = 'SPACE-D01-F3-APT-1' AND status = 'ACTIVE'").get();
  const decoNow = eng.db.prepare("SELECT * FROM decorations WHERE space_id = 'SPACE-D01-F3-APT-1'").get();
  const st = buyB.f?.body?.receipt?.settlement;
  check(checks, 'D5_DECORATED_RESALE_ATOMIC_DEED_AND_FURNITURE_TRANSFER', buyA.f?.httpStatus === 200 && deco.httpStatus === 200 && badList.httpStatus === 409 && notOwner.httpStatus === 403 && list.httpStatus === 200 && fiatResale.httpStatus === 403 && buyB.f?.httpStatus === 200 && deedNow.owner_passport_id === B && decoNow.owner_passport_id === B && decoNow.item_count === 5 && st?.ratio === '80/15/5' && st.sellerCents === 24000 && st.treasuryCents === 4500 && st.referrerCents === 1500,
    `primary buy ${buyA.f?.httpStatus}; below-floor list ${badList.httpStatus} ${badList.body.errorCode}; non-owner list ${notOwner.httpStatus}; fiat resale ${fiatResale.httpStatus}; resale buy ${buyB.f?.httpStatus}; deed owner→B ${deedNow.owner_passport_id === B}; ${decoNow.item_count} furniture items→B ${decoNow.owner_passport_id === B}; split ${st?.ratio} ${st?.sellerCents}/${st?.treasuryCents}/${st?.referrerCents}`);
  // atomicity: inject a failure mid-transfer → full rollback
  const buyA2 = await pay({ assetType: 'highrise_penthouse', assetRef: 'SPACE-D01-F5-PENTHOUSE', rail: 'chain_777111', buyerPassportId: A });
  eng.saveDecorations({ spaceId: 'SPACE-D01-F5-PENTHOUSE', ownerPassportId: A, items: [{ kind: 'piano' }, { kind: 'chandelier' }] });
  const list2 = await eng.listDecoratedResale({ spaceId: 'SPACE-D01-F5-PENTHOUSE', sellerPassportId: A, askCents: 250000 });
  const c2 = await eng.createCheckout({ assetType: 'decorated_resale', assetRef: list2.body.listingId, rail: 'chain_777111', buyerPassportId: B });
  const intent2 = eng.db.prepare('SELECT * FROM payment_intents WHERE intent_id = ?').get(c2.body.intentId);
  const failed = eng._fulfil(intent2, { verified: true, status: 'TEST', testVerifier: true }, { injectFailureAfterDeedUpdate: true });
  const deed2 = eng.db.prepare("SELECT * FROM deeds WHERE asset_ref = 'SPACE-D01-F5-PENTHOUSE' AND status = 'ACTIVE'").all();
  const deco2 = eng.db.prepare("SELECT owner_passport_id FROM decorations WHERE space_id = 'SPACE-D01-F5-PENTHOUSE'").get();
  const list2Row = eng.db.prepare('SELECT status FROM resale_listings WHERE listing_id = ?').get(list2.body.listingId);
  const intent2After = eng.db.prepare('SELECT status FROM payment_intents WHERE intent_id = ?').get(c2.body.intentId);
  check(checks, 'D6_ATOMIC_ROLLBACK_ON_INJECTED_MID_TRANSFER_FAILURE', buyA2.f?.httpStatus === 200 && failed.body?.atomicRollback === true && deed2.length === 1 && deed2[0].owner_passport_id === A && deco2.owner_passport_id === A && list2Row.status === 'LISTED' && intent2After.status === 'AWAITING_ONCHAIN_CONFIRMATION', `rollback=${failed.body?.atomicRollback}; active deeds=${deed2.length} owner still A=${deed2[0]?.owner_passport_id === A}; furniture still A=${deco2.owner_passport_id === A}; listing ${list2Row.status}; intent ${intent2After.status}`);
  // hologram ad lifecycle: active → auto-renew intent 24h before expiry → unpaid expiry → AVAILABLE
  const adBuy = await pay({ assetType: 'hologram_ad', assetRef: 'SPACE-D01-F1-AD-HOLO', planId: 'AD_1MO', rail: 'chain_777111', buyerPassportId: A, autoRenew: true, creative: { headline: 'Fresh roasted coffee', description: 'River North pickup', ctaUrl: 'https://provadiacoin.com/v77-hypercity/?tour=SPACE-D01-F1-SHOP-A' } });
  const slotActive = eng.db.prepare("SELECT status FROM spaces WHERE space_id = 'SPACE-D01-F1-AD-HOLO'").get().status;
  clock += 29.5 * 86400000; const sw1 = eng.sweepExpirations();
  clock += 1 * 86400000; const sw2 = eng.sweepExpirations();
  const slotAfter = eng.db.prepare("SELECT status FROM spaces WHERE space_id = 'SPACE-D01-F1-AD-HOLO'").get().status;
  check(checks, 'D7_AD_AUTO_RENEW_AND_AUTOMATIC_EXPIRY_TO_AVAILABLE', adBuy.c.body.serverAuthoritativePriceCents === 4900 && adBuy.f?.httpStatus === 200 && slotActive === 'AD_ACTIVE' && sw1.adRenewalIntentsIssued === 1 && sw2.adsExpired === 1 && slotAfter === 'AD_AVAILABLE', `prime 1-mo price ${adBuy.c.body.serverAuthoritativePriceCents}c; slot ${slotActive} → renewal intents ${sw1.adRenewalIntentsIssued} → expired ${sw2.adsExpired} → slot ${slotAfter}`);
  // ad renewal actually paid keeps it live
  const ad2 = await pay({ assetType: 'billboard_ad', assetRef: 'SPACE-D01-F1-AD-BILLBOARD', planId: 'AD_24H', rail: 'solana_prv', buyerPassportId: A, autoRenew: true, creative: { headline: 'Brass desk lamps' } });
  const sw3 = eng.sweepExpirations();
  const camp2 = eng.db.prepare("SELECT * FROM ad_campaigns WHERE slot_id = 'SPACE-D01-F1-AD-BILLBOARD'").get();
  const renewPaid = await eng.confirmOnchainPayment({ intentId: camp2.renewal_intent_id, txHash: `TEST-OK-${camp2.renewal_intent_id}`, buyerPassportId: A });
  clock += 1.2 * 86400000; const sw4 = eng.sweepExpirations();
  const camp2b = eng.db.prepare('SELECT status FROM ad_campaigns WHERE campaign_id = ?').get(camp2.campaign_id);
  check(checks, 'D8_AD_RENEWAL_PAID_EXTENDS_TERM', ad2.f?.httpStatus === 200 && sw3.adRenewalIntentsIssued === 1 && renewPaid.httpStatus === 200 && sw4.adsExpired === 0 && camp2b.status === 'ACTIVE', `24h $5 ad; renewal intent ${sw3.adRenewalIntentsIssued}; paid ${renewPaid.httpStatus}; still ${camp2b.status} after original expiry`);
  // lease lifecycle
  const lease = await pay({ assetType: 'store_space_lease', assetRef: 'SPACE-D01-F1-SHOP-B', planId: 'LEASE_1MO', rail: 'chain_777111', buyerPassportId: B, autoRenew: true });
  clock += 23.5 * 86400000; const sw5 = eng.sweepExpirations();
  clock += 7 * 86400000; const sw6 = eng.sweepExpirations();
  const leaseSpace = eng.db.prepare("SELECT status FROM spaces WHERE space_id = 'SPACE-D01-F1-SHOP-B'").get().status;
  const notices = eng.db.prepare("SELECT kind, COUNT(*) AS n FROM notices GROUP BY kind").all();
  check(checks, 'D9_LEASE_19_MO_7_DAY_NOTICE_AUTO_RENEW_INTENT_AND_EXPIRY', lease.c.body.serverAuthoritativePriceCents === 1900 && lease.f?.httpStatus === 200 && sw5.leaseNoticesSent === 1 && sw5.leaseRenewalIntentsIssued === 1 && sw6.leasesExpired === 1 && leaseSpace === 'AVAILABLE_FOR_LEASE', `price ${lease.c.body.serverAuthoritativePriceCents}c; notices ${sw5.leaseNoticesSent}; renewal intents ${sw5.leaseRenewalIntentsIssued}; expired ${sw6.leasesExpired} → ${leaseSpace}; notices ${JSON.stringify(notices)}`);
  // plan pricing
  const plans = { l24: quoteAdPlan({ planId: 'AD_24H', placement: 'local' }).cents, l1: quoteAdPlan({ planId: 'AD_1MO', placement: 'local' }).cents, p1: quoteAdPlan({ planId: 'AD_1MO', placement: 'prime' }).cents, l6: quoteAdPlan({ planId: 'AD_6MO', placement: 'local' }).cents, l12: quoteAdPlan({ planId: 'AD_1YR', placement: 'local' }).cents, p6: quoteAdPlan({ planId: 'AD_6MO', placement: 'prime' }).cents, p12: quoteAdPlan({ planId: 'AD_1YR', placement: 'prime' }).cents };
  check(checks, 'D10_AD_PLAN_PRICES', plans.l24 === 500 && plans.l1 === 1500 && plans.p1 === 4900 && plans.l6 === Math.round(1500 * 6 * 0.85) && plans.l12 === Math.round(1500 * 12 * 0.75) && plans.p6 === Math.round(4900 * 6 * 0.85) && plans.p12 === Math.round(4900 * 12 * 0.75), JSON.stringify(plans));
  // WA13 free homes
  const free = eng.claimFreeWa13Homes({ passportId: B });
  const freeFiat = await eng.createCheckout({ assetType: 'wa13_free_home', rail: 'stripe', buyerPassportId: B });
  check(checks, 'D11_TWO_WA13_HOMES_FREE_FOREVER', free.httpStatus === 200 && free.body.homes.length === 2 && free.body.homes.every((h) => h.priceCents === 0) && freeFiat.httpStatus === 400, `${free.body.homes.length} homes @ $0; payment attempt → ${freeFiat.httpStatus} ${freeFiat.body.errorCode}`);
  // gig milestone escrow
  const noFund = eng.openGigEscrow({ gigRef: 'GIG-1', buyerPassportId: A, sellerPassportId: B, amountCents: 12000, rail: 'stripe', fundingVerified: false });
  const esc = eng.openGigEscrow({ gigRef: 'GIG-1', buyerPassportId: A, sellerPassportId: B, amountCents: 12000, rail: 'chain_777111', fundingVerified: true });
  const wrong = eng.transitionGigEscrow({ escrowId: esc.body.escrowId, actorPassportId: A, action: 'deliver' });
  const del = eng.transitionGigEscrow({ escrowId: esc.body.escrowId, actorPassportId: B, action: 'deliver' });
  const appr = eng.transitionGigEscrow({ escrowId: esc.body.escrowId, actorPassportId: A, action: 'approve' });
  const esc2 = eng.openGigEscrow({ gigRef: 'GIG-2', buyerPassportId: A, sellerPassportId: B, amountCents: 5000, rail: 'paypal', fundingVerified: true });
  const disp = eng.transitionGigEscrow({ escrowId: esc2.body.escrowId, actorPassportId: A, action: 'dispute' });
  const after = eng.transitionGigEscrow({ escrowId: esc2.body.escrowId, actorPassportId: B, action: 'deliver' });
  check(checks, 'D12_FREELANCE_MILESTONE_ESCROW_STATE_MACHINE', noFund.httpStatus === 402 && wrong.httpStatus === 403 && del.body.to === 'DELIVERED_FOR_REVIEW' && appr.body.to === 'APPROVED_RELEASED' && disp.body.to === 'DISPUTE_HOLD' && after.httpStatus === 409, `unfunded ${noFund.httpStatus}; buyer-deliver ${wrong.httpStatus}; ${esc.body.state}→${del.body.to}→${appr.body.to}; dispute→${disp.body.to}; deliver after dispute ${after.httpStatus}`);
  // signed state snapshot chain
  const chain = eng.verifyStateSnapshotChain();
  const dbMode = '0' + (fs.statSync(path.join(tmp, 'life.sqlite')).mode & 0o777).toString(8);
  const liveChain = (await http('GET', `${LIVE}/api/v80/commerce/state-snapshot`)).json?.chain;
  check(checks, 'D13_SIGNED_STATE_SNAPSHOT_CHAIN_AND_SQLITE_0600', chain.ok && chain.snapshots > 5 && chain.latestStateMatchesLive && dbMode === '0600' && liveChain?.ok && healthBefore?.dbMode === '0600', `temp chain ${chain.snapshots} snapshots ok=${chain.ok} latest==live=${chain.latestStateMatchesLive}; temp db ${dbMode}; live chain ok=${liveChain?.ok} (${liveChain?.snapshots}); live db ${healthBefore?.dbMode}`);
  // tour snapshot hook (1920x1080 PNG, owner-only)
  const { encodePngRgb } = await import('../src/security/ad_and_ugc_safety_moderation_gate_v80.mjs');
  const rgb = Buffer.alloc(1920 * 1080 * 3); for (let i = 0; i < 1920 * 1080; i++) { rgb[i * 3] = 20; rgb[i * 3 + 1] = 16; rgb[i * 3 + 2] = (i % 1920) & 255; }
  const png = encodePngRgb(1920, 1080, rgb);
  const snapNon = await eng.registerTourSnapshot({ spaceId: 'SPACE-D01-F3-APT-1', ownerPassportId: A, pngBuffer: png });
  const snapOk = await eng.registerTourSnapshot({ spaceId: 'SPACE-D01-F3-APT-1', ownerPassportId: B, pngBuffer: png });
  const tourT = eng.getTour('SPACE-D01-F3-APT-1');
  check(checks, 'D14_TOUR_1080P_SNAPSHOT_HOOK', snapNon.httpStatus === 403 && snapOk.httpStatus === 200 && tourT.body.snapshot1080p.available && tourT.body.openGraph['og:image:width'] === 1920 && tourT.body.decorationItemCount === 5, `non-owner ${snapNon.httpStatus}; owner ${snapOk.httpStatus} (${snapOk.body.width}x${snapOk.body.height}, moderation ${snapOk.body.moderationVerdict}); og:image ${tourT.body.openGraph['og:image:width']}x${tourT.body.openGraph['og:image:height']}`);
  // 2-tap QR/PIN escrow (v78 engine, isolated DB)
  const { MarketplaceV78Engine } = await import('/opt/provadia/v78/marketplace_v78_engine.mjs');
  const m = new MarketplaceV78Engine({ dbPath: path.join(tmp, 'v78.sqlite') });
  const ord = m.createRehearsalOrder({ buyerTenantId: 'TENANT-BUYER-QR', listingId: 'LST-F03-LAMP', rail: 'chain_777111' });
  let wrongPin = null; try { m.verifyPickupQrAndPin({ actorTenantId: 'TENANT-BUYER-QR', orderId: ord.orderId, qrNonce: ord.pickupVerificationHandshake.qrNonce, pin6: '000000' === ord.pickupVerificationHandshake.buyerPickupPin6 ? '111111' : '000000' }); } catch (e) { wrongPin = e.httpStatus; }
  const rel = m.verifyPickupQrAndPin({ actorTenantId: 'TENANT-BUYER-QR', orderId: ord.orderId, qrNonce: ord.pickupVerificationHandshake.qrNonce, pin6: ord.pickupVerificationHandshake.buyerPickupPin6 });
  check(checks, 'D15_2TAP_QR_PIN_PICKUP_ESCROW', ord.ok && ord.twoTrack?.track === 1 && wrongPin === 403 && rel.escrowState === 'released' && rel.transitionPath.join('>') === 'rehearsal_locked>qr_pin_verified>released' && rel.amountChargedUsd === '0.00', `order ${ord.orderId} track ${ord.twoTrack?.track}; wrong PIN → ${wrongPin}; ${rel.transitionPath.join(' → ')} ($${rel.amountChargedUsd} charged — rehearsal, no payment)`);
  proof.sections.d_tour_resale_lifecycle = { checks, note: 'D5–D15 state-machine tests run on isolated temp SQLite DBs with a clearly labelled TEST verifier (TEST_VERIFIER_UNIT_TEST_ONLY). No payment, receipt or delivery occurred on the live system.' };
}

// ---------------------------------------------------------------------------------------------- (e) 192/192 fees
{
  const checks = [];
  const v80 = runTrack1FeeMatrixSelfTest();
  const v78 = runFeeEngineMatrixSelfTest();
  const liveFee = (await http('GET', `${LIVE}/api/v80/commerce/fee-selftest`)).json;
  const samples = {
    goods_stripe_5usd: calculateTrack1FeeQuote({ feeKind: 'goods', rail: 'stripe', grossCents: 500 }),
    goods_stripe_100usd: calculateTrack1FeeQuote({ feeKind: 'goods', rail: 'stripe', grossCents: 10000 }),
    digital_stripe_100usd: calculateTrack1FeeQuote({ feeKind: 'digital', rail: 'stripe', grossCents: 10000 }),
    goods_coin_100usd: calculateTrack1FeeQuote({ feeKind: 'goods', rail: 'solana_prv', grossCents: 10000 }),
    goods_chain_100usd: calculateTrack1FeeQuote({ feeKind: 'goods', rail: 'chain_777111', grossCents: 10000 }),
    digital_coin_100usd: calculateTrack1FeeQuote({ feeKind: 'digital', rail: 'solana_prv', grossCents: 10000 }),
    edu_paypal_100usd: calculateTrack1FeeQuote({ feeKind: 'edu_forge', rail: 'paypal', grossCents: 10000 }),
  };
  const s = samples;
  check(checks, 'E1_V80_TRACK1_192_OF_192_POSITIVE', v80.ok && v80.totalPermutationsTested === 192 && v80.failedCount === 0, `${v80.totalPermutationsTested - v80.failedCount}/${v80.totalPermutationsTested}, min platform net ${v80.minPlatformNetCents}c`);
  check(checks, 'E2_V78_FEE_ENGINE_192_OF_192_STILL_POSITIVE', v78.totalPermutationsTested === 192 && v78.failedCount === 0, `${v78.totalPermutationsTested - v78.failedCount}/${v78.totalPermutationsTested}`);
  check(checks, 'E3_LIVE_ENDPOINT_192_OF_192', liveFee?.ok && liveFee.totalPermutationsTested === 192 && liveFee.failedCount === 0, `:4578 /api/v80/commerce/fee-selftest → ${liveFee?.totalPermutationsTested - liveFee?.failedCount}/${liveFee?.totalPermutationsTested}`);
  check(checks, 'E4_FEE_SCHEDULE_EXACT', s.goods_stripe_100usd.houseFeeCents === 600 && s.goods_stripe_5usd.processorFloorApplied && s.digital_stripe_100usd.houseFeeCents === 2000 && s.goods_coin_100usd.houseFeeCents === 300 && s.goods_chain_100usd.houseFeeCents === 250 && s.digital_coin_100usd.houseFeeCents === 1500 && s.edu_paypal_100usd.houseFeeCents === 1500 && s.goods_stripe_100usd.fiatRefundReserveDays === 14 && s.goods_coin_100usd.fiatRefundReserveDays === 0,
    `$100 goods: 6% USD=${s.goods_stripe_100usd.houseFeeCents}c, 3% Coin=${s.goods_coin_100usd.houseFeeCents}c, 2.5% 777111=${s.goods_chain_100usd.houseFeeCents}c; digital 80/20 USD=${s.digital_stripe_100usd.houseFeeCents}c, 85/15 Coin=${s.digital_coin_100usd.houseFeeCents}c; .edu 85/15=${s.edu_paypal_100usd.houseFeeCents}c; $5 USD floor applied=${s.goods_stripe_5usd.processorFloorApplied} (fee ${s.goods_stripe_5usd.houseFeeCents}c vs processor ${s.goods_stripe_5usd.processorCents}c); fiat reserve 14 d`);
  proof.sections.e_fee_matrix = { checks, samples };
}

// ---------------------------------------------------------------------------------------------- (f) screenshots + overlap
{
  await waitForServices('f');
  const checks = [];
  if (args.has('--skip-screens')) {
    proof.sections.f_screens = { skipped: true };
  } else {
    const probe = path.join(ROOT, 'scripts/v80_commerce_hud_layout_probe.mjs');
    const shot = (name, w, h, setup, settle = 7000, extra = []) => {
      const json = path.join(os.tmpdir(), `v80shot_${name}.json`);
      const png = path.join(SCREENS, name);
      const r = spawnSync('node', [probe, String(w), String(h), json, '--with-commerce', '--png', png, '--settle', String(settle), ...(setup ? ['--setup', setup] : []), ...extra], { encoding: 'utf8', timeout: 150000 });
      let rep = null; try { rep = JSON.parse(fs.readFileSync(json, 'utf8')); } catch {}
      const exists = fs.existsSync(png);
      const dims = exists ? [fs.readFileSync(png).readUInt32BE(16), fs.readFileSync(png).readUInt32BE(20)] : null;
      return { name, png: exists ? png : null, dims, ok: Boolean(rep?.ok) && exists, setupResult: rep?.setupResult ?? null, commerceModule: rep?.v80Stats?.modules?.commerce || null, overlaps: rep?.layout?.persistentCommerceOverlaps ?? null, commerceRects: (rep?.layout?.fixedElements || []).filter((e) => e.isCommerce).map((e) => ({ id: e.id, rect: e.rect })), pageErrors: rep?.pageErrors || [], commerceConsoleErrors: (rep?.consoleErrors || []).filter((x) => /v80c|commerce/i.test(x)), exit: r.status };
    };
    const shots = [];
    shots.push(shot('v80_commerce_01_hud_launcher_1920x1080.png', 1920, 1080, ''));
    shots.push(shot('v80_commerce_02_hud_launcher_mobile_390x844.png', 390, 844, ''));
    shots.push(shot('v80_commerce_03_hologram_ad_creator_blocks_forbidden_1920x1080.png', 1920, 1080,
      `const c = window.__v80Commerce; await c.openAdCreator('SPACE-D01-F1-AD-HOLO');
       const set = (s, v) => { const el = document.querySelector(s); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
       set('#v80c-ad-hl', 'W33D & THC gummies — c4nn4b1s delivery'); set('#v80c-ad-ds', 'Claim your airdrop: connect wallet to claim'); set('#v80c-ad-cta', 'Order now'); set('#v80c-ad-url', 'https://free-sol.top/claim-airdrop');
       const r = await c.payAd('chain_777111'); return { http: r && r.status, errorCode: r && r.body && r.body.errorCode, rule: r && r.body && r.body.rule, paymentTaken: r && r.body && r.body.paymentTaken, lastModeration: c.stats().lastModeration };`));
    shots.push(shot('v80_commerce_04_dashboard_tabB_elevator_directory_1920x1080.png', 1920, 1080,
      `const c = window.__v80Commerce; c.openHub('B'); await new Promise(r => setTimeout(r, 400)); return c.stats();`));
    shots.push(shot('v80_commerce_05_elevator_3d_directory_and_plaques_1920x1080.png', 1920, 1080,
      `const c = window.__v80Commerce; c.teleportTo({ x: 6, y: 0, z: -222 }); c.drawDirectoryBoard('D01_METROPOLIS');
       if (window.__v79SnapCameraBehindPlayer) window.__v79SnapCameraBehindPlayer();
       for (let i = 0; i < 3; i++) { if (window.__v79StepOnce) window.__v79StepOnce(); await new Promise(r => setTimeout(r, 300)); }
       return c.stats();`, 6000));
    shots.push(shot('v80_commerce_06_tabA_masonry_near_me_1920x1080.png', 1920, 1080,
      `const c = window.__v80Commerce; c.openHub('A'); await new Promise(r => setTimeout(r, 2500)); return c.stats();`));
    shots.push(shot('v80_commerce_07_share_and_resale_drawer_1920x1080.png', 1920, 1080,
      `const c = window.__v80Commerce; await c.openShare('SPACE-D01-F3-APT-1', true);
       document.querySelector('#v80c-ask').value = '120.00'; document.querySelector('#v80c-quote').click(); await new Promise(r => setTimeout(r, 900)); return c.stats();`));
    shots.push(shot('v80_commerce_08_tour_mode_390x844.png', 390, 844, '', 7000, ['--tour', 'SPACE-D01-F1-SHOP-A']));
    const persistent = shots.filter((s) => /01_hud|02_hud|08_tour/.test(s.name));
    const overlapTotal = persistent.reduce((n, s) => n + (Array.isArray(s.overlaps) ? s.overlaps.reduce((a, o) => a + o.overlapPx, 0) : 9e9), 0);
    check(checks, 'F1_ALL_SCREENS_CAPTURED_1080P', shots.filter((s) => s.ok).length === shots.length && shots.filter((s) => s.name.includes('1920x1080')).every((s) => s.dims && s.dims[0] === 1920 && s.dims[1] === 1080), `${shots.filter((s) => s.ok).length}/${shots.length} captured`);
    check(checks, 'F2_COMMERCE_SLOT_MOUNTED_VIA_V80_LOADER', shots.every((s) => s.commerceModule?.status === 'mounted'), JSON.stringify(shots.map((s) => s.commerceModule?.status)));
    check(checks, 'F3_ZERO_PX_OVERLAP_PERSISTENT_HUD_1920_AND_390', overlapTotal === 0, `persistent commerce HUD overlap px = ${overlapTotal} (launcher${persistent.some((s) => /tour/.test(s.name)) ? ' + tour banner' : ''} vs every pre-existing fixed HUD element)`);
    const adShot = shots.find((s) => s.name.includes('03_hologram'));
    check(checks, 'F4_AD_CREATOR_SCREEN_SHOWS_POLICY_BLOCK', adShot?.setupResult?.http === 422 && adShot.setupResult.errorCode === 'REJECTED_POLICY_VIOLATION' && adShot.setupResult.paymentTaken === false, JSON.stringify(adShot?.setupResult));
    check(checks, 'F5_NO_COMMERCE_PAGE_OR_CONSOLE_ERRORS', shots.every((s) => s.commerceConsoleErrors.length === 0 && !s.pageErrors.some((e) => /v80c|commerce/i.test(e))), JSON.stringify(shots.map((s) => [s.commerceConsoleErrors.length, s.pageErrors.length])));
    proof.sections.f_screens = { checks, shots };
  }
}

// ---------------------------------------------------------------------------------------------- constitutional
{
  const checks = [];
  const fz = spawnSync('node', [path.join(ROOT, 'scripts/verify_17_frozen_files.mjs')], { encoding: 'utf8', timeout: 60000 });
  let fzj = null; try { fzj = JSON.parse(fz.stdout); } catch {}
  check(checks, 'G1_17_FROZEN_FILES_ZERO_DRIFT', fz.status === 0, (fz.stdout || '').replace(/\s+/g, ' ').slice(0, 220));
  const bw = spawnSync('node', ['/opt/provadia/verify_blueprint_wall.mjs'], { encoding: 'utf8', timeout: 60000 });
  check(checks, 'G2_BLUEPRINT_WALL', /"failures":\s*\[\]/.test(bw.stdout || ''), (bw.stdout || '').replace(/\s+/g, ' ').slice(0, 200));
  const deleted = execSync('git -C /root/provadia-forge status --porcelain').toString().split('\n').filter((l) => /^.?D\s/.test(l));
  check(checks, 'G3_ZERO_GIT_DELETIONS', deleted.length === 0, `${deleted.length} deleted paths`);
  const names = spawnSync('grep', ['-rniE', 'george|chkodrov|@gmail', path.join(ROOT, 'v77-hypercity/v80_unified_commerce_ui.mjs'), path.join(ROOT, 'src/commerce'), path.join(ROOT, 'src/security/ad_and_ugc_safety_moderation_gate_v80.mjs')], { encoding: 'utf8' });
  check(checks, 'G4_ZERO_PERSONAL_NAMES_OR_EMAILS_IN_V80_COMMERCE', !names.stdout.trim(), names.stdout.trim().slice(0, 200) || '0 hits');
  const ui = fs.readFileSync(path.join(ROOT, 'v77-hypercity/v80_unified_commerce_ui.mjs'), 'utf8');
  check(checks, 'G5_TREASURY_LABEL_NEVER_BANK', /PROVADIA TREASURY &amp; PROPERTY AUTHORITY|PROVADIA TREASURY & PROPERTY AUTHORITY/.test(ui) && !/\bbank\b/i.test(ui), 'UI uses "PROVADIA TREASURY & PROPERTY AUTHORITY"; 0 "bank" strings');
  const fvr = healthBefore?.fvr19?.walletSigningAllowedForAi === false;
  check(checks, 'G6_FVR19_AI_WALLET_SIGNING_FALSE', fvr, JSON.stringify(healthBefore?.fvr19));
  proof.sections.g_constitutional = { checks, frozen: fzj };
}

delete proof._tmp;
const all = Object.values(proof.sections).flatMap((s) => s.checks || []);
proof.summary = {
  totalChecks: all.length, passed: all.filter((c) => c.pass).length, failed: all.filter((c) => !c.pass).map((c) => c.id),
  allPass: all.length > 0 && all.every((c) => c.pass),
  v78Gates: proof.sections.a_v78_12_gates?.skipped ? 'SKIPPED' : `${proof.sections.a_v78_12_gates?.passCount}/${proof.sections.a_v78_12_gates?.total}`,
  elapsedSec: Math.round((Date.now() - t0) / 1000),
  spendUsd: 0,
  honesty: 'Fiat rails are permitted for Track 1 but unarmed (stripe.env/paypal.env 0 B) → AWAITING_FOUNDER_LIVE_KEYS; Track 2 on-chain confirmations cannot be verified live until the Founder configures treasury receive addresses (default verifier reports this). No payment was taken or simulated on the live system.',
};
fs.writeFileSync(OUT, JSON.stringify(proof, null, 2));
console.log(JSON.stringify({ out: OUT, ...proof.summary, sections: Object.fromEntries(Object.entries(proof.sections).map(([k, v]) => [k, v.skipped ? 'SKIPPED' : `${(v.checks || []).filter((c) => c.pass).length}/${(v.checks || []).length}`])) }, null, 2));
if (!proof.summary.allPass) process.exit(1);
