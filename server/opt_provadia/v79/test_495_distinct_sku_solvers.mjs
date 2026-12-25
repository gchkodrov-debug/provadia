#!/usr/bin/env node
// PROVADIA v80 — Comprehensive 495 Distinct Per-SKU Solver & Live :4575 Hotbus Test Suite
// File: /opt/provadia/v79/test_495_distinct_sku_solvers.mjs
// Verifies:
//  0) v80: every solver validates its input payload — malformed / missing / non-finite fields return ok:false
//     (never throw), each SKU's own form-default vector (SKU_META.exampleInputs[0]) returns ok:true + domainVerified.
//  1) 495/495 .mjs solver modules exist, load cleanly, pass the upgraded source scan, and return distinct outputs.
//  2) 0 dead lanes (LANE_03_APOLLO_BROADCAST active via AP-01..20).
//  3) Misroute fixes: AP-01..20 -> LANE_03, SW-315 -> LANE_27, WA06-QUOTE-GROWTH -> LANE_28, #517/SW-517/517 -> RFC 6962 Merkle,
//     BUNDLE-CROWN-334-335 -> executes BOTH SW-334 7-DOF IK AND SW-335 1M-row OLAP, #333 -> real JS AST + node --check + --selftest,
//     HA-E01 -> 17 stations, WA03 -> checkoutGate:'LIVE', signAllowed:true, $245/$196, #501-X -> GF(256) Shamir, #501-V2 & #502.
//  4) F1-F9 checks: F6 fail-closed throws CRITICAL_LOCK_FILE_MISSING when lock path is missing; F9 ERP margin varies with inputs;
//     F9 AMM varies with pool/swap inputs.
//  5) Live :4575 hotbus verification across all 495 SKUs (0 errors, $0.00 citizen access) + typed /softwares/app/*.html checks.
// A PROVADIA Production.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  SOLVER_495_REGISTRY,
  executeGenuine495Solver,
  classifySkuInto31Lane,
  routeExplicitDomainSku,
  buildStrictReceiptSystemHeader,
  verifyStrictDiskMerkle,
  computeCan20bCrc15,
  executeRealShamirGf256,
  compileRealBinaryGlbBoxEnsemble
} from '/opt/provadia/v79/genuine_495_sku_registry_and_zero_fake_solvers_v79.mjs';
import { assertZeroFakeReceiptsInSource } from '/opt/provadia/v79/assertZeroFakeReceiptsInSource.mjs';

const HOTBUS_BASE = process.env.PROVADIA_HOTBUS_URL || 'http://127.0.0.1:4575';

function normalizeSolveBodyAst(codeText) {
  const m = codeText.match(/export function solve\(input = \{\}\) \{([\s\S]*)\}\s*$/);
  const src = m ? m[1] : codeText;
  const stripped = src.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const KEYWORDS = new Set([
    'const','let','var','function','return','if','else','for','while','do','switch','case','break','continue',
    'try','catch','finally','throw','new','typeof','instanceof','in','of','true','false','null','undefined',
    'Math','BigInt','Number','String','Boolean','Array','Object','JSON','Buffer','Set','Map','Date','Error',
    'crypto','fs','os','path','performance','spawnSync','Infinity','NaN','console','process','Uint16Array','Float32Array','Int32Array'
  ]);
  const tokens = [];
  const re = /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|0x[0-9a-fA-F]+n?|\d+(?:\.\d+)?(?:e[+-]?\d+)?n?|[A-Za-z_$][A-Za-z0-9_$]*|===|!==|=>|<=|>=|&&|\|\||\?\?|\*\*|<<|>>|[{}()[\];.,:+\-*/%&|^~!<>?=]/g;
  let tok;
  while ((tok = re.exec(stripped)) !== null) {
    const t = tok[0];
    if (t.startsWith("'") || t.startsWith('"') || t.startsWith('`')) tokens.push('S');
    else if (/^(0x|\d)/.test(t)) tokens.push('N');
    else if (/^[A-Za-z_$]/.test(t)) tokens.push(KEYWORDS.has(t) ? t : 'V');
    else tokens.push(t);
  }
  return tokens.join(' ');
}

async function runSuite() {
  // 1. Registry completeness, structural AST uniqueness & 495 distinct .mjs files
  // v80: expected count is data-driven = solver modules on disk (495 legacy + SW-336 SKU #496 = 496)
  const EXPECTED_SKUS = fs.readdirSync('/opt/provadia/v79/solvers_495').filter((f) => f.endsWith('.mjs')).length;
  assert.ok(EXPECTED_SKUS >= 495, `Expected >= 495 solver modules on disk, got ${EXPECTED_SKUS}`);
  assert.equal(SOLVER_495_REGISTRY.size, EXPECTED_SKUS, `Expected ${EXPECTED_SKUS} per-SKU solver modules loaded`);
  const laneCounts = {};
  const identicalInputFingerprints = new Map();
  const normalizedAsts = new Map();
  const IDENTITY_FIELDS = ['ok', 'sku', 'lane', 'domainAlgorithm', 'measuredLatencyMs', 'inputsUsed', 'solverModulePath', 'solverModuleSha256', 'coldLoadMs'];
  const stripIdentity = (o) => { const c = { ...o }; for (const k of IDENTITY_FIELDS) delete c[k]; return c; };
  let rejectedBadPayloads = 0;

  for (const rec of SOLVER_495_REGISTRY.values()) {
    const src = fs.readFileSync(rec.solverPath, 'utf8');
    assertZeroFakeReceiptsInSource(src, rec.solverPath);
    const astSig = normalizeSolveBodyAst(src);
    if (!normalizedAsts.has(astSig)) normalizedAsts.set(astSig, []);
    normalizedAsts.get(astSig).push(rec.skuId);

    const k1 = rec.meta.inputSchema[0]?.k || 'value';
    const k2 = rec.meta.inputSchema[1]?.k || 'secondary';
    const isText = (rec.meta.inputConstraints || []).some((c) => c.type === 'text');
    const mustReject = [Infinity, null, 'NaN_STR'];
    for (const bv of [0, -1, -999999, 1e12, Infinity, null, 'NaN_STR']) {
      for (const badPayload of [{ value: bv }, { [k1]: bv, [k2]: bv }]) {
        const badOut = executeGenuine495Solver(rec.skuId, badPayload);
        assert.ok(badOut && typeof badOut === 'object', `Boundary payload threw/invalid on ${rec.skuId}`);
        const definitelyBad = !(k1 in badPayload) || (mustReject.includes(bv) && !(isText && bv === 'NaN_STR'));
        if (definitelyBad) {
          assert.equal(badOut.ok, false, `Malformed payload ${JSON.stringify(badPayload)} accepted by ${rec.skuId}`);
          assert.ok(['INPUT_VALIDATION_FAILED', 'DOMAIN_INFEASIBLE_INPUT'].includes(badOut.errorCode), `Bad errorCode on ${rec.skuId}`);
          rejectedBadPayloads++;
        }
      }
    }
    for (const badPayload of [null, [], 'string-payload', {}]) {
      const badOut = executeGenuine495Solver(rec.skuId, badPayload ?? null);
      assert.equal(badOut.ok, false, `Non-object/empty payload accepted by ${rec.skuId}`);
      rejectedBadPayloads++;
    }

    laneCounts[rec.meta.lane] = (laneCounts[rec.meta.lane] || 0) + 1;
    assert.equal(rec.meta.exampleInputs?.length, 3, `exampleInputs missing on ${rec.skuId}`);
    const out = executeGenuine495Solver(rec.skuId, rec.meta.exampleInputs[0]);
    assert.equal(out.ok, true, `default vector rejected for ${rec.skuId}: ${JSON.stringify(out.validationErrors)}`);
    assert.equal(out.domainVerified, true, `domainVerified false for ${rec.skuId}`);
    const fp = JSON.stringify(stripIdentity(out));
    if (!identicalInputFingerprints.has(fp)) identicalInputFingerprints.set(fp, []);
    identicalInputFingerprints.get(fp).push(rec.skuId);
  }
  assert.equal(normalizedAsts.size, EXPECTED_SKUS, `Expected ${EXPECTED_SKUS} unique normalized computation ASTs, got ${normalizedAsts.size}`);
  assert.equal(identicalInputFingerprints.size, EXPECTED_SKUS, `Expected ${EXPECTED_SKUS} distinct default-vector outputs, got ${identicalInputFingerprints.size}`);
  assert.ok((laneCounts.LANE_03_APOLLO_BROADCAST || 0) >= 20, 'LANE_03_APOLLO_BROADCAST must be active (>=20 SKUs)');

  // 1b. Router & strict receipt header alignment
  assert.equal(routeExplicitDomainSku('Run @LiquidHealer audit')?.executeSku, 'SW-327');
  const furnRoute = routeExplicitDomainSku('Build me a 3d marble table');
  assert.equal(furnRoute?.executeSku, 'SW-267');
  assert.equal(furnRoute?.freeFurniturePreset, true);
  assert.ok(buildStrictReceiptSystemHeader(null, null, 'Run #99999').includes('UNKNOWN_SKU_FACT'));

  // 2. Classifier misroutes & special SKUs
  for (let i = 1; i <= 20; i++) {
    const id = `AP-${String(i).padStart(2, '0')}`;
    assert.equal(classifySkuInto31Lane(id, `${id} — Apex Studio Automation & Media Blade`), 'LANE_03_APOLLO_BROADCAST', `${id} misrouted`);
  }
  assert.equal(classifySkuInto31Lane('SW-315', 'Enterprise ASC X12N 837/835'), 'LANE_27_CLINICAL_TAX_WATERFALL');
  assert.equal(classifySkuInto31Lane('WA06-QUOTE-GROWTH', 'Enterprise Department Build'), 'LANE_28_AI_AST_FOUNDRY');
  assert.equal(classifySkuInto31Lane('SW-240', 'Offshore Wind Aerodynamics'), 'LANE_17_CLEAN_ENERGY_OPF');
  assert.equal(classifySkuInto31Lane('SW-241', 'Biotech Seq'), 'LANE_18_BIOTECH_KINETICS');
  assert.equal(classifySkuInto31Lane('SW-246', 'Maritime Hydro'), 'LANE_19_MARITIME_HYDROSTATICS');
  assert.equal(classifySkuInto31Lane('SW-251', 'Quantum PQC'), 'LANE_24_POST_QUANTUM_QEC');
  assert.equal(classifySkuInto31Lane('SW-291', 'Insurance Cat'), 'LANE_26_AGRI_GEO_ACTUARIAL');

  // #517 RFC 6962 Merkle Notary
  for (const k of ['#517', 'SW-517', '517']) {
    const m517 = executeGenuine495Solver(k, { documentId: 517, batchSize: 16 });
    assert.equal(m517.ok, true);
    assert.equal(m517.sku, '#517');
    assert.equal(m517.domainVerified, true);
    assert.equal(m517.notaryLeafCount, 16);
    assert.equal(m517.auditPathDepth, 4);
    assert.match(m517.rfc6962RootSha256, /^[0-9a-f]{64}$/);
  }

  // BUNDLE-CROWN-334-335 executes BOTH 334 and 335
  const crown = executeGenuine495Solver('BUNDLE-CROWN-334-335', { targetX: 0.65, targetZ: 0.5, rowLimit: 200000 });
  assert.equal(crown.ok, true);
  assert.ok(crown.sw334Robotics.trackingErrorMm < 1.0);
  assert.equal(crown.sw334Robotics.jointAnglesDeg.length, 7);
  assert.equal(crown.sw335Ledger.rowsScanned, 200000);
  assert.equal(crown.domainVerified, true);

  // #333 executes real JS AST + node --check + --selftest
  for (const k of ['EVO-BUILDER-333', 'EVO-STUDIO-333', 'EVO-SOVEREIGN-333']) {
    const evo = executeGenuine495Solver(k, { qty1: 6, price1: 120 });
    assert.equal(evo.nodeCheckExitCode, 0, `${k} node --check failed`);
    assert.equal(evo.selftestExitCode, 0, `${k} --selftest failed`);
    assert.ok(evo.astTokenCount > 20);
  }

  // HA-E01 17 stations, WA03 LIVE $245/$196, #501-X Shamir, #501-V2 & #502
  const ha = executeGenuine495Solver('HA-E01', { heightM: 2.1, widthM: 0.9 });
  assert.equal(ha.ok, true);
  assert.equal(ha.stationModes17Hz.length, 17);
  assert.equal(executeGenuine495Solver('HA-E01', {}).ok, false);

  const wa03 = executeGenuine495Solver('WA03', { deedCount: 1, fiatPriceUsd: 245 });
  assert.equal(wa03.fiatGrossTotalUsd, 245);
  assert.equal(wa03.coinDiscountedTotalUsd, 196);
  assert.equal(executeGenuine495Solver('WA03', {}).errorCode, 'INPUT_VALIDATION_FAILED');

  const s501x = executeGenuine495Solver('#501-X', { netPoolUsd: 35291.77, quorumT: 3 });
  assert.equal(s501x.ok, true);
  assert.equal(s501x.domainVerified, true);
  assert.ok(Math.abs(s501x.creatorShareUsd + s501x.treasuryShareUsd - 35291.77) < 0.005);
  assert.notEqual(executeGenuine495Solver('#501-V2', { driverTeeth: 223, drivenTeeth: 19 }).domainAlgorithm, executeGenuine495Solver('#502', { driverTeeth: 60, drivenTeeth: 15 }).domainAlgorithm);

  // 3. F1-F9 behavioral checks: F6 fail-closed & F9 dynamic variation
  const realLock = verifyStrictDiskMerkle('/root/provadia-forge/BLUEPRINT_LOCK.json');
  assert.equal(realLock.verified, true);
  assert.equal(realLock.leavesHashedFromDisk, 17);
  assert.throws(() => verifyStrictDiskMerkle('/tmp/nonexistent_blueprint_lock_12345.json'), /CRITICAL_LOCK_FILE_MISSING/);

  const erpA = executeGenuine495Solver('SW-284', { revenueUsd: 1000000, cogsPct: 30, varOpexPct: 20, fixedOpexUsd: 0 });
  const erpB = executeGenuine495Solver('SW-284', { revenueUsd: 1000000, cogsPct: 45, varOpexPct: 35, fixedOpexUsd: 0 });
  assert.equal(erpA.ebitdaMarginPct, 50);
  assert.equal(erpB.ebitdaMarginPct, 20);

  const ammA = executeGenuine495Solver('W3-01', { poolX: 1000000, poolY: 1000000, dx: 5000 });
  const ammB = executeGenuine495Solver('W3-01', { poolX: 250000, poolY: 500000, dx: 20000 });
  assert.notEqual(ammA.swapOutputY, ammB.swapOutputY);

  assert.equal(computeCan20bCrc15('TEST').bytesHashed, 4);
  assert.equal(executeRealShamirGf256('SECRET', 3, 5).reconstructedExactMatch, true);
  assert.equal(compileRealBinaryGlbBoxEnsemble().hasBinaryGeometryChunk, true);

  // 4. Live :4575 Hotbus Sweep across ALL 495 SKUs
  const health = await fetch(`${HOTBUS_BASE}/health`).then((r) => r.json());
  assert.equal(health.ok, true);
  assert.equal(health.totalActivePurchasableSkus, EXPECTED_SKUS);

  const skusResp = await fetch(`${HOTBUS_BASE}/skus`).then((r) => r.json());
  const skus = skusResp.skus || skusResp.items || [];
  assert.equal(skus.length, EXPECTED_SKUS);

  const liveFingerprints = new Map();
  let liveRejected400 = 0;
  for (const s of skus) {
    const res = await fetch(`${HOTBUS_BASE}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skuId: s.skuId, input: SOLVER_495_REGISTRY.get(s.skuId.toUpperCase())?.meta?.exampleInputs?.[0] || {} })
    }).then((r) => r.json());
    assert.equal(res.ok, true, `Live execute failed for ${s.skuId}`);
    const badRes = await fetch(`${HOTBUS_BASE}/execute`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ skuId: s.skuId, input: {} }) });
    assert.equal(badRes.status, 400, `Missing-field payload not rejected with HTTP 400 for ${s.skuId}`);
    liveRejected400++;
    assert.equal(res.citizenAccessPriceUsd, 0);
    assert.equal(res.paywallRequired, false);
    assert.ok(typeof res.coldLoadMs === 'number' && res.coldLoadMs > 0, `coldLoadMs must be measured > 0 on ${s.skuId}`);
    const { sku: _s, lane: _l, domainAlgorithm: _a, measuredLatencyMs: _m, inputsUsed: _i, solverModulePath: _p, solverModuleSha256: _h, coldLoadMs: _c, citizenAccessPriceUsd: _f1, freeCitizenAccess: _f2, unlockedForAllCitizens: _f3, paywallRequired: _f4, ...dom } = res.deterministicOutput;
    const key = JSON.stringify(dom);
    if (!liveFingerprints.has(key)) liveFingerprints.set(key, []);
    liveFingerprints.get(key).push(s.skuId);

    // Verify typed HTML page on disk in both forge and webroot
    const safeFile = `${s.skuId.replace(/[^a-zA-Z0-9_-]/g, '_')}.html`;
    const forgeHtmlPath = path.join('/root/provadia-forge/softwares/app', safeFile);
    const webHtmlPath = path.join('/var/www/provadiacoin/softwares/app', safeFile);
    assert.ok(fs.existsSync(forgeHtmlPath), `Missing forge HTML: ${forgeHtmlPath}`);
    assert.ok(fs.existsSync(webHtmlPath), `Missing web HTML: ${webHtmlPath}`);
    const html = fs.readFileSync(forgeHtmlPath, 'utf8');
    const webHtml = fs.readFileSync(webHtmlPath, 'utf8');
    assert.equal(html, webHtml, `Repo/webroot HTML mismatch for ${safeFile}`);
    const rec = SOLVER_495_REGISTRY.get(s.skuId.toUpperCase());
    if (rec?.meta?.inputSchema) {
      const htmlKeys = [...html.matchAll(/data-key="([^"]+)"/g)].map((m) => m[1]);
      const expectedKeys = rec.meta.inputSchema.map((x) => x.k);
      assert.deepEqual(htmlKeys, expectedKeys, `HTML data-key mismatch for ${s.skuId}`);
    }
    const bannedSeal = ['REHEARSAL ZERO-', 'CHARGE SEAL'].join('');
    assert.ok(!html.includes(bannedSeal), `Banned seal in ${safeFile}`);
    assert.ok(!html.includes('OneJobKitsBot'), `Banned OneJobKitsBot in ${safeFile}`);
    // Support entry point: the direct Telegram link, or (v80 HTML pass) the support-desk panel whose badge resolves
    // the official bot URL from the live support-bot status endpoint.
    assert.ok(html.includes('https://t.me/ProvadiaSupportBot') || (html.includes('support_panel.html') && html.includes('ProvadiaSupportBot')), `Missing support entry point in ${safeFile}`);
  }
  assert.equal(liveFingerprints.size, EXPECTED_SKUS, `Expected ${EXPECTED_SKUS} distinct live outputs, got ${liveFingerprints.size}`);

  // Verify live WA03 envelope
  const wa03Live = await fetch(`${HOTBUS_BASE}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skuId: 'WA03', input: { deedCount: 1, fiatPriceUsd: 245 } })
  }).then((r) => r.json());
  assert.equal(wa03Live.checkoutGate, 'LIVE');
  assert.equal(wa03Live.signAllowed, true);
  assert.equal(wa03Live.deterministicOutput.checkoutGate, 'LIVE');
  assert.equal(wa03Live.deterministicOutput.signAllowed, true);

  console.log(JSON.stringify({
    ok: true,
    solversLoaded: SOLVER_495_REGISTRY.size,
    uniqueNormalizedAsts: normalizedAsts.size,
    activeLanes: Object.keys(laneCounts).length,
    distinctIdenticalInputOutputs: identicalInputFingerprints.size,
    live4575DistinctOutputs: liveFingerprints.size,
    live4575MissingFieldRejectedHttp400: liveRejected400,
    inProcessMalformedPayloadsRejected: rejectedBadPayloads,
    blueprintLeavesVerified: realLock.leavesHashedFromDisk,
    f6FailClosedVerified: true,
    ap01Lane: classifySkuInto31Lane('AP-01', 'Apex Studio Automation & Media Blade #01'),
    sw315Lane: classifySkuInto31Lane('SW-315', 'Enterprise ASC X12N'),
    wa03LiveGate: wa03Live.deterministicOutput.checkoutGate
  }, null, 2));
}

runSuite().catch((err) => {
  console.error(err);
  process.exit(1);
});
