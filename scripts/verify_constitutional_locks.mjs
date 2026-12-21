#!/usr/bin/env node
// Verify Pillar 7 Immutable Constitutional Locks + BLUEPRINT_LOCK.json 17/17 hashes
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CONSTITUTIONAL_LOCKS } from '../v72_organism/constitution/constitutional_locks.mjs';
import { quoteTwoRegimeCheckout } from '../v72_organism/commerce/connected_empire_v63.mjs';

const ROOT = '/root/provadia-forge';
const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'BLUEPRINT_LOCK.json'), 'utf8'));

let frozenOk = 0;
let frozenTotal = 0;
const broken = [];
for (const [rel, meta] of Object.entries(lock.frozen3dBackgroundFiles || {})) {
  frozenTotal++;
  const fp = path.join(ROOT, rel);
  if (!fs.existsSync(fp)) { broken.push(rel); continue; }
  const h = crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
  if (h === meta.sha256) frozenOk++;
  else broken.push(rel);
}

// Verify Two-Regime checkout enforcement
const qCore = quoteTwoRegimeCheckout({ assetType: 'SOFTWARE_CORE', retailUsdCents: 100000n, rail: 'PROVADIA_COIN' });
const qSuite = quoteTwoRegimeCheckout({ assetType: 'SOFTWARE_SUITE', retailUsdCents: 4009900n, rail: 'PROVADIA_COIN' });
let regimeBBlocksCard = false;
try { quoteTwoRegimeCheckout({ assetType: 'NFT', retailUsdCents: 500000n, rail: 'CARD' }); } catch { regimeBBlocksCard = true; }

// Verify anonymous GATE-00 HTML (0 ?enter=1 bypass)
const gateHtml = fs.readFileSync(path.join(ROOT, 'gate00_supreme.html'), 'utf8');
const hasEnterBypass = /\?enter=1/.test(gateHtml);
const hasSoleCredit = gateHtml.includes('A PROVADIA Production.');

const checks = {
  frozen17of17Intact: frozenOk === 17 && frozenTotal === 17 && broken.length === 0,
  checkoutGateRehearsal: CONSTITUTIONAL_LOCKS.checkoutGate === 'REHEARSAL' && CONSTITUTIONAL_LOCKS.signAllowed === false,
  airGapIntact: CONSTITUTIONAL_LOCKS.airGapEnforced === true && CONSTITUTIONAL_LOCKS.sovereignEvmChain777111.customBridgeFrozen === true,
  coreDiscount20Pct: qCore.netUsdCents === '80000',
  suiteDiscount10Pct: qSuite.netUsdCents === '3608910',
  regimeBBlocksFiatCard: regimeBBlocksCard,
  noEnter1BypassOnGate00: !hasEnterBypass,
  soleVideoCreditOnGate00: hasSoleCredit,
  anonymousPublicUi: CONSTITUTIONAL_LOCKS.personalNamesOnPublicUi === 0,
};

const ok = Object.values(checks).every(Boolean);
console.log(JSON.stringify({ gate: 'verify_constitutional_locks', status: ok ? 'PASS' : 'FAIL', frozenOk, frozenTotal, broken, checks }, null, 2));
if (!ok) process.exit(1);
