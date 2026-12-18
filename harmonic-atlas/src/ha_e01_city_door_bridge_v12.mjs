/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 (v12.0.0-rc1)
 * Unified In-City & 5 Native Doors Launcher Bridge
 * Replaces legacy mini drawer popups with full 17-Station v12.0.0-rc1 launcher.
 * Enforces CERTIFIED_RETAIL_PRICE = null (Section G fence: zero uncertified retail price or discount strings).
 */

export const HA_E01_RELEASE_VERSION = 'v12.0.0-rc1';
export const HA_E01_PRODUCT_ID = 'HA-E01';
export const HA_E01_CANONICAL_NAME = 'PROVADIA — HARMONIC ATLAS — HA-E01';
export const CERTIFIED_RETAIL_PRICE = null;
export const RETAIL_PRICE_STATUS = 'UNCERTIFIED_PENDING_FOUNDER_AUTHORIZATION';

export const SUPPORTED_DOOR_SURFACES = Object.freeze([
  'IN_CITY_WORLD_HUB',
  'DOOR_01_WEB_PWA',
  'DOOR_02_WINDOWS_DESKTOP',
  'DOOR_03_MACOS_DESKTOP',
  'DOOR_04_ANDROID_APK',
  'DOOR_05_IOS_CAPACITOR'
]);

const LEGACY_DRAWER_SELECTORS = [
  '[data-legacy-ha-e01]',
  '[data-tool-id="HA-E01-v2"]',
  '.ha-e01-mini-drawer',
  '#ha-e01-v2-popup-drawer'
];

export function getHaE01CatalogDescriptor() {
  return Object.freeze({
    productId: HA_E01_PRODUCT_ID,
    canonicalName: HA_E01_CANONICAL_NAME,
    version: HA_E01_RELEASE_VERSION,
    stationCount: 17,
    certifiedRetailPrice: CERTIFIED_RETAIL_PRICE,
    priceDisplayBadge: 'PUBLIC DEMO · PRICE UNCERTIFIED',
    commercialCheckoutEnabled: false,
    coinFinanceStatus: 'DISABLED_MOCK',
    cityLoginStatus: 'MOCK',
    offlineStandaloneReady: true,
    supportedDoors: SUPPORTED_DOOR_SURFACES
  });
}

/**
 * Purges any legacy mini HA-E01 drawer or uncertified retail price chip inside a host container
 * and mounts the unified 17-Station HA-E01 v12.0.0-rc1 instrument launcher/embed.
 */
export function upgradeLegacyHaE01Surfaces(rootDoc = globalThis.document, options = {}) {
  const entrypointUrl = options.entrypointUrl || './index.html';
  const doorSurface = SUPPORTED_DOOR_SURFACES.includes(options.doorSurface)
    ? options.doorSurface
    : 'IN_CITY_WORLD_HUB';

  const report = {
    version: HA_E01_RELEASE_VERSION,
    doorSurface,
    certifiedRetailPrice: CERTIFIED_RETAIL_PRICE,
    legacyNodesReplaced: 0,
    mountedLaunchers: 0
  };

  if (!rootDoc || typeof rootDoc.querySelectorAll !== 'function') {
    return report;
  }

  for (const sel of LEGACY_DRAWER_SELECTORS) {
    const found = Array.from(rootDoc.querySelectorAll(sel));
    for (const legacyEl of found) {
      const doc = rootDoc.ownerDocument || rootDoc;
      const card = buildUnifiedLauncherCard(doc, { entrypointUrl, doorSurface, onLaunch: options.onLaunch });
      legacyEl.replaceWith(card);
      report.legacyNodesReplaced += 1;
      report.mountedLaunchers += 1;
    }
  }
  return report;
}

export function buildUnifiedLauncherCard(doc, { entrypointUrl = './index.html', doorSurface = 'IN_CITY_WORLD_HUB', onLaunch = null } = {}) {
  const wrap = doc.createElement('section');
  wrap.className = 'ha-e01-v12-unified-door-card';
  wrap.setAttribute('data-ha-e01-version', HA_E01_RELEASE_VERSION);
  wrap.setAttribute('data-door-surface', doorSurface);
  wrap.style.cssText = 'background:#090c12;border:1px solid rgba(56,226,255,0.38);border-radius:12px;padding:16px;color:#eef4fa;font-family:system-ui,-apple-system,sans-serif;';

  const title = doc.createElement('div');
  title.style.cssText = 'font-size:14px;font-weight:700;letter-spacing:0.08em;color:#e5b85c;text-transform:uppercase;';
  title.textContent = `${HA_E01_CANONICAL_NAME} (${HA_E01_RELEASE_VERSION})`;

  const meta = doc.createElement('div');
  meta.style.cssText = 'margin-top:6px;font-size:12px;color:#9db4c8;';
  meta.textContent = `17 Physical Stations · Offline WebGL2 & WebAudio Observatory · Surface: ${doorSurface} · Retail Price: UNCERTIFIED`;

  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'ha-e01-v12-launch-btn';
  btn.style.cssText = 'margin-top:12px;padding:9px 16px;border-radius:8px;border:1px solid #38e2ff;background:rgba(56,226,255,0.14);color:#7ef0ff;font-weight:600;cursor:pointer;';
  btn.textContent = 'Launch Full 17-Station HA-E01 Instrument';
  btn.addEventListener('click', () => {
    if (typeof onLaunch === 'function') {
      onLaunch({ entrypointUrl, version: HA_E01_RELEASE_VERSION, certifiedRetailPrice: CERTIFIED_RETAIL_PRICE });
    } else if (doc.defaultView) {
      doc.defaultView.location.assign(entrypointUrl);
    }
  });

  wrap.appendChild(title);
  wrap.appendChild(meta);
  wrap.appendChild(btn);
  return wrap;
}

export function mountFullInstrumentIframe(containerEl, { entrypointUrl = './index.html', title = HA_E01_CANONICAL_NAME } = {}) {
  if (!containerEl || !containerEl.ownerDocument) return null;
  containerEl.innerHTML = '';
  const iframe = containerEl.ownerDocument.createElement('iframe');
  iframe.src = entrypointUrl;
  iframe.title = `${title} (${HA_E01_RELEASE_VERSION})`;
  iframe.setAttribute('allow', 'microphone; midi; fullscreen');
  iframe.style.cssText = 'width:100%;height:100%;min-height:640px;border:0;background:#050608;';
  containerEl.appendChild(iframe);
  return iframe;
}

export function runCityDoorBridgeSelfTest() {
  const desc = getHaE01CatalogDescriptor();
  const serialized = JSON.stringify(desc);
  const forbiddenHit = serialized.includes('$' + '39') || serialized.includes('-20' + '%');
  return {
    ok: desc.certifiedRetailPrice === null && desc.stationCount === 17 && !forbiddenHit && desc.supportedDoors.length === 6,
    certifiedRetailPrice: desc.certifiedRetailPrice,
    stationCount: desc.stationCount,
    doorCount: desc.supportedDoors.length,
    zeroForbiddenPriceStrings: !forbiddenHit
  };
}
