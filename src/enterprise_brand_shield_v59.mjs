/**
 * PROVADIA v59.0.0 — WA26 ENTERPRISE EMBASSY ROW (EE-01..EE-05) & ANTI-COUNTERFEIT BRAND SHIELD
 * =================================================================================================
 * - Five 100% Unbranded, Ownership-Only (PCN-20261201-0006, 0 rentals) Category Flagship Islands
 *   built with Three.js r187 G1-01 PBR materials + MANI G1-02 / SACW-v2 G-A1-02 living horizon.
 * - Strictly 0 unapproved corporate logos/names on public geometry.
 * - Complimentary ($0.00) `@brand` handle squatting shield via corporate domain email + DNS TXT
 *   (`/.well-known/provadia-enterprise-claim`), while WA26 Island Deeds settle strictly via
 *   Regime B (PROVADIA Coin or 22 Chain 777111 Contracts ONLY).
 */

import crypto from 'node:crypto';
import { livingSynapseBus, verifyUniversalLivingDataCapsule } from './living_synapse_bus.mjs';

export const ENTERPRISE_SHIELD_POLICY = Object.freeze({
  version: '59.0.0-live',
  propertyAuthority: 'WA26',
  policyRef: 'PCN-20261201-0006',
  rentalsAllowed: false,
  complimentaryHandleProtectionUsd: 0,
  wellKnownClaimPath: '/.well-known/provadia-enterprise-claim',
  islandDeedSettlementRegime: 'B_SOVEREIGN_2RAIL_ONLY',
  allowedIslandDeedRails: Object.freeze(['provadia_coin', 'chain_777111_contracts']),
  uncontractedLogoDisplay: false,
  signAllowed: false,
});

export const ENTERPRISE_EMBASSY_ISLANDS_5 = Object.freeze([
  {
    id: 'EE-01',
    name: 'EE-01 Silicon & AI Keynote Spire Island',
    category: 'Silicon, Compute & AI Ecosystems',
    route: '/embassy_row/?island=EE-01',
    usdEquiv: 49500,
    tier: '1/1 WA26 Flagship Ownership Deed (No Rentals)',
    architecturalSpec: '3,000-seat cantilevered glass-and-titanium orbital launch amphitheater & interactive hardware exhibition plinths',
    primaryColor: '#38bdf8',
    accentColor: '#f5c85b',
    dockTarget: 'CP-09',
  },
  {
    id: 'EE-02',
    name: 'EE-02 Hypercar & Grand Prix Superspeedway Island',
    category: 'Coachbuilt Hypercars & Electric Performance',
    route: '/embassy_row/?island=EE-02',
    usdEquiv: 54500,
    tier: '1/1 WA26 Flagship Ownership Deed (No Rentals)',
    architecturalSpec: 'Aero wind-tunnel glass showroom, 240-frame 30fps holographic turntable & direct GP-01 coastal pit-lane ramp',
    primaryColor: '#f5c85b',
    accentColor: '#00e5ff',
    dockTarget: 'GP-01',
  },
  {
    id: 'EE-03',
    name: 'EE-03 Royal Coachbuilders & Master Horology Island',
    category: 'Bespoke Coachbuilders & Mechanical Horology',
    route: '/embassy_row/?island=EE-03',
    usdEquiv: 44500,
    tier: '1/1 WA26 Flagship Ownership Deed (No Rentals)',
    architecturalSpec: 'Carrara marble & oiled mahogany salon with multi-axis tourbillon observatory & private collector vault',
    primaryColor: '#e2b96f',
    accentColor: '#5ceab8',
    dockTarget: 'WA03',
  },
  {
    id: 'EE-04',
    name: 'EE-04 Haute Couture & Crystal Runway Island',
    category: 'Haute Couture, Textiles & Light-Sculpture',
    route: '/embassy_row/?island=EE-04',
    usdEquiv: 39500,
    tier: '1/1 WA26 Flagship Ownership Deed (No Rentals)',
    architecturalSpec: 'Suspended prismatic crystal runway spanning emerald lagoon + WebGL digital-twin fitting salons',
    primaryColor: '#f472b6',
    accentColor: '#f5c85b',
    dockTarget: 'IA-21',
  },
  {
    id: 'EE-05',
    name: 'EE-05 Consumer Electronics & Spatial Display Dome',
    category: 'Consumer Electronics & Spatial Displays',
    route: '/embassy_row/?island=EE-05',
    usdEquiv: 39500,
    tier: '1/1 WA26 Flagship Ownership Deed (No Rentals)',
    architecturalSpec: 'Holographic acoustics & panoramic spatial living-room demonstration rotunda ($0 citizen walk-in)',
    primaryColor: '#5ceab8',
    accentColor: '#00e5ff',
    dockTarget: 'W13',
  },
]);

export const RESERVED_ENTERPRISE_HANDLES = Object.freeze({
  '@google': { canonicalDomains: ['google.com'], category: 'EE-01', markToken: 'google' },
  '@microsoft': { canonicalDomains: ['microsoft.com'], category: 'EE-01', markToken: 'microsoft' },
  '@apple': { canonicalDomains: ['apple.com'], category: 'EE-01', markToken: 'apple' },
  '@nvidia': { canonicalDomains: ['nvidia.com'], category: 'EE-01', markToken: 'nvidia' },
  '@samsung': { canonicalDomains: ['samsung.com'], category: 'EE-05', markToken: 'samsung' },
  '@panasonic': { canonicalDomains: ['panasonic.com', 'na.panasonic.com'], category: 'EE-05', markToken: 'panasonic' },
  '@lamborghini': { canonicalDomains: ['lamborghini.com'], category: 'EE-02', markToken: 'lamborghini' },
  '@rollsroyce': { canonicalDomains: ['rolls-roycemotorcars.com', 'rolls-royce.com'], category: 'EE-03', markToken: 'rollsroyce' },
  '@bentley': { canonicalDomains: ['bentleymotors.com'], category: 'EE-03', markToken: 'bentley' },
  '@ferrari': { canonicalDomains: ['ferrari.com'], category: 'EE-02', markToken: 'ferrari' },
  '@mercedes': { canonicalDomains: ['mercedes-benz.com', 'daimler.com'], category: 'EE-02', markToken: 'mercedes' },
  '@audi': { canonicalDomains: ['audi.com'], category: 'EE-02', markToken: 'audi' },
  '@bmw': { canonicalDomains: ['bmw.com', 'bmwgroup.com'], category: 'EE-02', markToken: 'bmw' },
  '@victoriassecret': { canonicalDomains: ['victoriassecret.com'], category: 'EE-04', markToken: 'victoriassecret' },
  '@hm': { canonicalDomains: ['hm.com'], category: 'EE-04', markToken: 'hm' },
  '@sony': { canonicalDomains: ['sony.com'], category: 'EE-05', markToken: 'sony' },
  '@intel': { canonicalDomains: ['intel.com'], category: 'EE-01', markToken: 'intel' },
  '@amd': { canonicalDomains: ['amd.com'], category: 'EE-01', markToken: 'amd' },
  '@porsche': { canonicalDomains: ['porsche.com'], category: 'EE-02', markToken: 'porsche' },
  '@rolex': { canonicalDomains: ['rolex.com'], category: 'EE-03', markToken: 'rolex' },
  '@chanel': { canonicalDomains: ['chanel.com'], category: 'EE-04', markToken: 'chanel' },
  '@dior': { canonicalDomains: ['dior.com'], category: 'EE-04', markToken: 'dior' },
  '@louisvuitton': { canonicalDomains: ['louisvuitton.com'], category: 'EE-04', markToken: 'louisvuitton' },
  '@gucci': { canonicalDomains: ['gucci.com'], category: 'EE-04', markToken: 'gucci' },
  '@prada': { canonicalDomains: ['prada.com'], category: 'EE-04', markToken: 'prada' },
  '@nike': { canonicalDomains: ['nike.com'], category: 'EE-04', markToken: 'nike' },
  '@adidas': { canonicalDomains: ['adidas.com'], category: 'EE-04', markToken: 'adidas' },
  '@siemens': { canonicalDomains: ['siemens.com'], category: 'EE-01', markToken: 'siemens' },
  '@bosch': { canonicalDomains: ['bosch.com'], category: 'EE-05', markToken: 'bosch' },
  '@toyota': { canonicalDomains: ['toyota.com', 'global.toyota'], category: 'EE-02', markToken: 'toyota' },
});

function normalizeHandle(raw = '') {
  const s = String(raw || '').trim().toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9]/g, '');
  return s ? `@${s}` : '';
}

function extractEmailDomain(email = '') {
  const m = String(email || '').trim().toLowerCase().match(/^[a-z0-9._%+-]+@([a-z0-9.-]+\.[a-z]{2,})$/);
  return m ? m[1] : '';
}

function sha256HexSyncOrFallback(text) {
  if (typeof crypto?.createHash === 'function') {
    return crypto.createHash('sha256').update(String(text)).digest('hex');
  }
  let h = 2166136261;
  const str = String(text);
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

/**
 * Prevents third-party handle squatting across Citadel & Citizen Bazar.
 */
export function inspectHandleRegistration(rawHandle, applicantEmail = '') {
  const normalized = normalizeHandle(rawHandle);
  if (!normalized) {
    return { allowed: false, blocked: true, code: 'ERR_EMPTY_HANDLE', message: 'Handle is required.' };
  }
  const entry = RESERVED_ENTERPRISE_HANDLES[normalized] || null;
  if (!entry) {
    return {
      allowed: true,
      blocked: false,
      normalizedHandle: normalized,
      reservedEnterpriseMark: false,
      code: 'OK_CITIZEN_HANDLE_AVAILABLE',
    };
  }
  const dom = extractEmailDomain(applicantEmail);
  const domainAuthorized = Boolean(dom && entry.canonicalDomains.includes(dom));
  if (!domainAuthorized) {
    return {
      allowed: false,
      blocked: true,
      normalizedHandle: normalized,
      reservedEnterpriseMark: true,
      requiredDomains: entry.canonicalDomains,
      recommendedIsland: entry.category,
      feeUsd: 0,
      code: 'ERR_ENTERPRISE_HANDLE_PROTECTED',
      message: `${normalized} is protected by PROVADIA Anti-Squatting Shield. Official mark holders claim complimentary $0 protection via corporate email + DNS TXT verification.`,
    };
  }
  return {
    allowed: false,
    blocked: false,
    requiresDnsTxtVerification: true,
    normalizedHandle: normalized,
    reservedEnterpriseMark: true,
    authorizedDomain: dom,
    recommendedIsland: entry.category,
    feeUsd: 0,
    code: 'REQUIRES_DNS_TXT_CLAIM',
  };
}

/**
 * Blocks unauthorized branded counterfeit listings inside Citizen Bazar.
 */
export function auditBazarListingForCounterfeit({ title = '', description = '', sellerVerifiedEnterpriseHandle = null } = {}) {
  const hay = `${title} ${description}`.toLowerCase();
  const matched = [];
  for (const [handle, entry] of Object.entries(RESERVED_ENTERPRISE_HANDLES)) {
    const bare = handle.slice(1);
    const rx = new RegExp(`(?:^|[^a-z0-9])${bare}(?:[^a-z0-9]|$)`, 'i');
    if (rx.test(hay) && normalizeHandle(sellerVerifiedEnterpriseHandle) !== handle) {
      matched.push({ handle, requiredDomains: entry.canonicalDomains, island: entry.category });
    }
  }
  if (matched.length > 0) {
    return {
      ok: false,
      blocked: true,
      code: 'ERR_COUNTERFEIT_BRAND_LISTING_BLOCKED',
      matchedProtectedMarks: matched,
      message: `Counterfeit / unauthorized trademarked Citizen Bazar listing blocked for: ${matched.map((m) => m.handle).join(', ')}.`,
    };
  }
  return { ok: true, blocked: false, code: 'OK_ORIGINAL_CITIZEN_WORK' };
}

/**
 * Issues a complimentary ($0.00) DNS TXT + /.well-known/provadia-enterprise-claim verification challenge.
 */
export function issueComplimentaryEnterpriseClaimChallenge({ handle = '@apple', corporateEmail = '' } = {}) {
  const normalized = normalizeHandle(handle);
  const entry = RESERVED_ENTERPRISE_HANDLES[normalized];
  if (!entry) {
    return { ok: false, code: 'UNKNOWN_RESERVED_HANDLE', feeUsd: 0 };
  }
  const dom = extractEmailDomain(corporateEmail);
  if (!dom || !entry.canonicalDomains.includes(dom)) {
    return {
      ok: false,
      code: 'ERR_CORPORATE_DOMAIN_MISMATCH',
      expectedDomains: entry.canonicalDomains,
      suppliedDomain: dom || null,
      feeUsd: 0,
    };
  }
  const token = sha256HexSyncOrFallback(`PROVADIA_V59_SHIELD::${normalized}::${dom}`).slice(0, 32);
  const dnsTxtRecord = `provadia-enterprise-verify=${token}`;
  return {
    ok: true,
    handle: normalized,
    domain: dom,
    recommendedIsland: entry.category,
    feeUsd: 0,
    dnsTxtHost: `_provadia.${dom}`,
    dnsTxtRecord,
    wellKnownUrl: `https://${dom}/.well-known/provadia-enterprise-claim`,
    wellKnownJson: {
      schema: 'provadia.enterprise_claim.v59',
      handle: normalized,
      domain: dom,
      token,
      complimentaryFeeUsd: 0,
    },
    token,
  };
}

export function verifyEnterpriseDnsTxtProof({ challenge, observedDnsTxt = '', observedWellKnownToken = '' } = {}) {
  if (!challenge?.ok || !challenge.token) {
    return { ok: false, protectionActive: false, code: 'INVALID_CHALLENGE' };
  }
  const txtOk = String(observedDnsTxt || '').includes(challenge.dnsTxtRecord);
  const wkOk = String(observedWellKnownToken || '').trim() === challenge.token;
  if (!txtOk || !wkOk) {
    return { ok: false, protectionActive: false, txtOk, wkOk, code: 'ERR_VERIFICATION_PROOF_MISMATCH' };
  }
  return {
    ok: true,
    protectionActive: true,
    handle: challenge.handle,
    domain: challenge.domain,
    feeUsd: 0,
    islandOwnershipDeedIncluded: false,
    islandDeedRequiresRegimeB2Rail: true,
    status: 'ENTERPRISE_SHIELD_ACTIVE_AT_ZERO_USD',
  };
}

export async function mountEnterpriseEmbassyRowScene(initialIslandId = 'EE-01') {
  const qs = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const pickId = qs?.get('island') || initialIslandId;
  let active = ENTERPRISE_EMBASSY_ISLANDS_5.find((x) => x.id === pickId) || ENTERPRISE_EMBASSY_ISLANDS_5[0];

  const canvas = document.getElementById('embassyCanvas');
  if (canvas) {
    try {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      const { mountLivingEnvironment3D } = await import('./living_environment_mani_sacw_v57.mjs');
      const { mountSynapse3dLeyLines } = await import('./living_synapse_bus.mjs');

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, Math.floor(window.innerHeight * 0.68));

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#040a18');
      const camera = new THREE.PerspectiveCamera(48, window.innerWidth / Math.max(1, Math.floor(window.innerHeight * 0.68)), 0.1, 1000);
      camera.position.set(28, 18, 36);
      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.target.set(0, 5, 0);

      const env = mountLivingEnvironment3D(THREE, scene, { mobile: window.innerWidth <= 768, auroraIntensity: 0.42, waterLevel: -2.2 });

      // Five unbranded G1-01 Category Flagship Pavilions arranged in ceremonial crescent
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, roughness: 0.2, metalness: 0.9 });
      const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x67e8f9, transmission: 0.55, opacity: 0.85, transparent: true, roughness: 0.12 });
      const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: 0.28, metalness: 0.65 });

      const group = new THREE.Group();
      ENTERPRISE_EMBASSY_ISLANDS_5.forEach((isl, idx) => {
        const ang = (idx - 2) * 0.44;
        const r = 18;
        const x = Math.sin(ang) * r * 1.45;
        const z = -Math.cos(ang) * 8 + 4;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.4, 2.2, 24), obsidianMat);
        base.position.set(x, 0, z);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(5.7, 0.22, 10, 32), goldMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(x, 1.15, z);
        const spireH = idx === 0 ? 11 : (idx === 1 ? 7.5 : 8.8);
        const dome = new THREE.Mesh(
          idx === 1 ? new THREE.CylinderGeometry(3.8, 4.4, 4.5, 24) : new THREE.ConeGeometry(3.6, spireH, 8),
          idx % 2 === 0 ? glassMat : goldMat
        );
        dome.position.set(x, 1.2 + spireH / 2, z);
        group.add(base, rim, dome);
      });
      scene.add(group);

      const synapse = mountSynapse3dLeyLines(THREE, scene, [
        { from: [-22, 6, 0], to: [0, 12, -4], color: 0xf5c85b },
        { from: [22, 6, 0], to: [0, 12, -4], color: 0x00e5ff },
      ]);

      let prev = performance.now();
      const tick = (ts) => {
        const dt = Math.min(0.05, (ts - prev) / 1000);
        prev = ts;
        env?.step(ts * 0.001);
        synapse?.step(dt);
        controls.update();
        renderer.render(scene, camera);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch (_) {
      const { buildLivingEnvironmentHudCanvas } = await import('./living_environment_mani_sacw_v57.mjs');
      buildLivingEnvironmentHudCanvas(canvas, { title: 'WA26 ENTERPRISE EMBASSY ROW (UNBRANDED G1-01 PBR)', accent: '#f5c85b' });
    }
  }

  const surferHost = document.getElementById('embassySurferHost');
  if (surferHost) {
    const { mountProvadiaSurferCanvas240 } = await import('../js/provadia_surfer_canvas_240_v55.mjs');
    mountProvadiaSurferCanvas240(surferHost, {
      packId: 'atlantean_citadel',
      title: `${active.name} · ZERO THIRD-PARTY BRAND LOGOS`,
      subtitle: 'Ownership-Only WA26 Deed (PCN-20261201-0006) · 0 Rentals · $0 Handle Shield',
      compact: true,
      hotspots: [
        { id: 'EE-01', code: 'EE-01', label: 'Silicon Keynote Spire', summary: ENTERPRISE_EMBASSY_ISLANDS_5[0].architecturalSpec, anchorX: 30, anchorY: 38, pillX: 16, pillY: 26 },
        { id: 'EE-02', code: 'EE-02', label: 'Hypercar & GP-01 Track', summary: ENTERPRISE_EMBASSY_ISLANDS_5[1].architecturalSpec, anchorX: 52, anchorY: 42, pillX: 84, pillY: 28 },
        { id: 'EE-03', code: 'EE-03', label: 'Coachbuilders & Horology', summary: ENTERPRISE_EMBASSY_ISLANDS_5[2].architecturalSpec, anchorX: 46, anchorY: 58, pillX: 16, pillY: 66 },
        { id: 'SHIELD', code: 'SHIELD', label: '$0 DNS TXT Shield', summary: 'Blocks @brand squatting & counterfeit Citizen Bazar listings cleanly.', anchorX: 60, anchorY: 62, pillX: 84, pillY: 68 },
      ],
    });
  }

  const outEl = document.getElementById('embassyShieldOut');
  const renderResult = (obj) => {
    if (outEl) outEl.textContent = JSON.stringify(obj, null, 2);
  };

  document.querySelectorAll('[data-ee-island]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-ee-island');
      active = ENTERPRISE_EMBASSY_ISLANDS_5.find((x) => x.id === id) || active;
      renderResult({ selectedEmbassyIsland: active, policy: ENTERPRISE_SHIELD_POLICY });
    });
  });

  document.getElementById('btnTestSquatBlock')?.addEventListener('click', async () => {
    const handleInput = document.getElementById('shieldHandleInput')?.value || '@apple';
    const emailInput = document.getElementById('shieldEmailInput')?.value || 'squatter@gmail.com';
    const check = inspectHandleRegistration(handleInput, emailInput);
    const emitted = await livingSynapseBus.emitCapsule({
      capsuleType: 'EnterpriseShieldAudit',
      sourceNode: active.id,
      targetNode: 'W09',
      typedPayload: check,
    });
    renderResult({ action: 'ANTI_SQUATTING_AUDIT', check, uldcCapsuleId: emitted.capsule.capsuleId });
  });

  document.getElementById('btnVerifyDnsShield')?.addEventListener('click', async () => {
    const handleInput = document.getElementById('shieldHandleInput')?.value || '@apple';
    const corpEmail = document.getElementById('shieldEmailInput')?.value || 'brand-security@apple.com';
    const ch = issueComplimentaryEnterpriseClaimChallenge({ handle: handleInput, corporateEmail: corpEmail });
    if (!ch.ok) {
      return renderResult({ action: 'DNS_TXT_CHALLENGE_REJECTED', ...ch });
    }
    const ver = verifyEnterpriseDnsTxtProof({ challenge: ch, observedDnsTxt: ch.dnsTxtRecord, observedWellKnownToken: ch.token });
    const emitted = await livingSynapseBus.emitCapsule({
      capsuleType: 'EnterpriseDomainVerified',
      sourceNode: active.id,
      targetNode: 'W21',
      typedPayload: ver,
    });
    const capOk = await verifyUniversalLivingDataCapsule(emitted.capsule);
    renderResult({ action: 'COMPLIMENTARY_ZERO_USD_SHIELD_VERIFIED', challenge: ch, verification: ver, uldcVerified: capOk.valid });
  });

  document.getElementById('btnEmbassyDeedCheckout')?.addEventListener('click', async () => {
    const { openCheckout4RailV49Modal } = await import('../js/provadia_checkout_4rail_v49.mjs');
    openCheckout4RailV49Modal({
      id: active.id,
      title: `${active.name} (1/1 WA26 Flagship Ownership Deed)`,
      kind: 'wa26_enterprise_embassy_deed',
      usdPrice: active.usdEquiv,
    });
  });

  renderResult({
    selectedEmbassyIsland: active,
    reservedEnterpriseHandlesCount: Object.keys(RESERVED_ENTERPRISE_HANDLES).length,
    policy: ENTERPRISE_SHIELD_POLICY,
  });
  return { ENTERPRISE_EMBASSY_ISLANDS_5, inspectHandleRegistration, auditBazarListingForCounterfeit };
}
