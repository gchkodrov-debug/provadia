/**
 * PROVADIA v55.0.0 — HOROLOGICAL SOFTWARE QUARTET SHOWROOM (`provadiacoin.com/suites/`)
 * ====================================================================================
 * Mounts all 4x 20-in-1 Super-Suites (80 Live Blades: HYPERNOVA, APEX, SOVEREIGN EMPIRE,
 * WEB3 SOVEREIGN VAULT) + 26 Standalone Flagships + 10 OneJobKits PDFs = 116 Living Softwares
 * inside <ProvadiaSurferCanvas240 /> on pure #050505 (0 exposed SaaS form grids at Frame 001).
 */

import { i18nFx } from './engine/i18n_fx_engine.mjs';
import { mountEvolution20BladeDock } from './engine/evolution_20blade_hologram_dock.mjs';
import { SUPER_SUITES_5, EXTRA_TRILOGY_SKUS, getSuiteById, resolveSuiteByQuery } from './trilogy_registry_v49.mjs';
import { CERTIFIED_LIVING_SOFTWARES_25, ONEJOBKITS_10_LIVING_PDFS } from '../../js/provadia_v48_living_catalog.mjs';
import { openCheckout4RailV49Modal } from '../../js/provadia_checkout_4rail_v49.mjs';

export function renderCrownShowcaseContent(containerEl, { initialSuiteId = 'web3_sovereign_20in1', onClose } = {}) {
  if (!containerEl) return null;
  let activeSuiteId = resolveSuiteByQuery(initialSuiteId);
  let dockController = null;
  let flagshipsOpen = false;

  containerEl.innerHTML = '';
  const root = document.createElement('div');
  root.id = 'provadia-v49-crown-showcase';
  root.style.cssText = 'display:flex;flex-direction:column;gap:0;width:100%;margin:0;padding:0;background:#050505;color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;';

  // Sleek #050505 Header Bar + 4-Suite Switcher Tabs (compact single crown strip, 0 SaaS form clutter at Frame 001)
  const header = document.createElement('header');
  header.id = 'v49-crown-counter-hud';
  header.style.cssText = 'padding:10px 18px;background:#050505;border-bottom:1px solid rgba(245,200,76,0.32);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;';

  const titleSide = document.createElement('div');
  const syncTitle = () => {
    titleSide.innerHTML = `
      <div style="font-size:10px;letter-spacing:0.14em;color:#00e5ff;font-weight:800;">PROVADIA v58.0.0 // 136 LIVING SOFTWARES (100 SUITE BLADES + 36 WORLD FLAGSHIPS)</div>
      <h1 style="margin:2px 0 0;font-size:18px;font-weight:900;color:#f5c85b;">${i18nFx.t('crownTitle')}</h1>
    `;
  };
  syncTitle();

  const headerActions = document.createElement('div');
  headerActions.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;';

  const tabsRow = document.createElement('div');
  tabsRow.id = 'v49-generation-tabs';
  tabsRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;';

  const tabBtns = new Map();
  SUPER_SUITES_5.forEach((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-gen-tab', s.id);
    b.style.cssText = 'height:36px;padding:0 12px;border-radius:8px;border:1px solid rgba(245,200,76,0.52);background:#070b14;color:#f5c85b;cursor:pointer;font-size:11px;font-weight:800;white-space:nowrap;';
    b.onclick = () => selectSuite(s.id);
    tabsRow.appendChild(b);
    tabBtns.set(s.id, b);
  });

  const btnFlagships = document.createElement('button');
  btnFlagships.type = 'button';
  btnFlagships.id = 'v55-toggle-flagships-btn';
  btnFlagships.textContent = '36 WORLD FLAGSHIPS & PDFs ▾';
  btnFlagships.style.cssText = 'height:36px;padding:0 12px;border-radius:8px;border:1px solid #00e5ff;background:#070b14;color:#aef7ff;font-size:11px;font-weight:800;cursor:pointer;';
  btnFlagships.onclick = () => {
    flagshipsOpen = !flagshipsOpen;
    flagshipDrawer.style.display = flagshipsOpen ? 'flex' : 'none';
    if (flagshipsOpen) flagshipDrawer.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  headerActions.append(tabsRow, btnFlagships);

  if (typeof onClose === 'function') {
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.id = 'v49-crown-close-btn';
    closeBtn.textContent = '✕ Close';
    closeBtn.style.cssText = 'height:36px;padding:0 12px;border-radius:8px;border:1px solid #f5c85b;background:#070b14;color:#f5c85b;font-weight:800;cursor:pointer;';
    closeBtn.onclick = onClose;
    headerActions.appendChild(closeBtn);
  }
  header.append(titleSide, headerActions);

  const dockHost = document.createElement('div');
  dockHost.id = 'v49-crown-dock-host';

  function syncTabs() {
    for (const s of SUPER_SUITES_5) {
      const b = tabBtns.get(s.id);
      const act = s.id === activeSuiteId;
      b.style.borderColor = act ? '#00e5ff' : 'rgba(245,200,76,0.52)';
      b.style.background = act ? 'rgba(0,229,255,0.16)' : '#070b14';
      b.style.color = act ? '#ffffff' : '#f5c85b';
      const label = s.shortLabel.replace(' 20-IN-1', '').replace(' CREATOR & CAREER', ' CREATOR');
      b.textContent = `${label} · $${s.usdPrice} ($${s.coinUsdPrice.toFixed(0)} Coin)`;
    }
  }

  function selectSuite(suiteId) {
    activeSuiteId = resolveSuiteByQuery(suiteId);
    const suite = getSuiteById(activeSuiteId);
    if (dockController) dockController.dispose();
    dockController = mountEvolution20BladeDock(dockHost, {
      suite,
      initialStage: 'PRESENT',
      onBuySuite: (s) => openCheckout4RailV49Modal({
        id: s.id,
        title: s.title,
        kind: 'super_suite_20in1',
        usdPrice: s.usdPrice,
      }),
    });
    syncTabs();
  }

  // Collapsible 36 World Flagships + Bundles Vault Drawer (hidden by default so Frame 001 PRESENT is 100% pure!)
  const flagshipDrawer = document.createElement('section');
  flagshipDrawer.id = 'v55-flagships-drawer';
  flagshipDrawer.style.cssText = 'display:none;flex-direction:column;gap:14px;padding:20px 18px;background:#050505;border-top:1px solid rgba(245,200,76,0.34);';
  flagshipDrawer.innerHTML = `
    <div style="padding:14px;border-radius:14px;background:rgba(10,12,18,0.86);border:1px solid rgba(92,234,184,0.45);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
      <div>
        <div style="font-size:10px;font-weight:800;color:#5ceab8;letter-spacing:0.12em;">ALL-4 DYNASTY & ENTERPRISE BUNDLES (80 LIVE BLADES)</div>
        <div style="font-size:14px;font-weight:800;color:#ffffff;">Own all 80 Super-Suite Blades or Enterprise 10-Seat License perpetually (-10% Coin / Chain 777111)</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${EXTRA_TRILOGY_SKUS.map((sku) => `
          <button type="button" data-extra-sku="${sku.id}" style="height:36px;padding:0 12px;border-radius:8px;border:1px solid #f5c85b;background:#070b14;color:#ffe184;font-size:11px;font-weight:800;cursor:pointer;">
            ${sku.badge} ($${sku.usdPrice} | $${sku.coinUsdPrice.toFixed(2)} Coin)
          </button>
        `).join('')}
      </div>
    </div>

    <div id="v49-standalone-25-section" style="padding:14px;border-radius:14px;background:rgba(10,12,18,0.84);border:1px solid rgba(0,229,255,0.34);display:flex;flex-direction:column;gap:10px;">
      <div style="font-size:14px;font-weight:900;color:#00e5ff;">26 STANDALONE WORLD FLAGSHIP SOFTWARES (4-Rail -10% Coin / Chain 777111 Checkout)</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;">
        ${CERTIFIED_LIVING_SOFTWARES_25.map((sw) => `
          <div style="padding:10px;border-radius:10px;background:#070b14;border:1px solid rgba(245,200,76,0.28);display:flex;flex-direction:column;gap:4px;">
            <div style="font-size:10px;font-weight:800;color:#f5c85b;">${sw.code} · ${(sw.worlds || ['W01']).join('/')}</div>
            <div style="font-size:12px;font-weight:700;color:#fff;">${sw.title}</div>
            <div style="font-size:11px;color:#5ceab8;">$${sw.usd}.00 USD · $${(sw.usd * 0.90).toFixed(2)} Coin (-10%)</div>
            <button type="button" data-buy-sw25="${sw.id}" style="margin-top:4px;height:36px;padding:0 8px;border-radius:7px;border:1px solid #f5c85b;background:#070b14;color:#ffe184;font-size:10.5px;font-weight:800;cursor:pointer;">4-Rail Checkout (-10% Coin)</button>
          </div>
        `).join('')}
      </div>
    </div>

    <div id="v49-onejobkits-10-section" style="padding:14px;border-radius:14px;background:rgba(10,12,18,0.84);border:1px solid rgba(245,200,76,0.34);display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div style="font-size:14px;font-weight:900;color:#f5c85b;">10 ONEJOBKITS LIVING INSTRUMENT PDFs (%PDF-1.7 /AcroForm /JS)</div>
        <a href="https://onejobkits.com" target="_blank" rel="noopener" style="padding:6px 12px;border-radius:8px;border:1px solid #f5c85b;color:#ffe184;font-size:11px;font-weight:800;text-decoration:none;">Visit OneJobKits Portal ↗</a>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;">
        ${ONEJOBKITS_10_LIVING_PDFS.map((p) => `
          <div style="padding:10px;border-radius:10px;background:#070b14;border:1px solid rgba(245,200,76,0.28);display:flex;flex-direction:column;gap:4px;">
            <div style="font-size:10px;font-weight:800;color:#00e5ff;">${p.code || p.id} · ${(p.worlds && p.worlds.join('/')) || 'W01 Library'}</div>
            <div style="font-size:12px;font-weight:700;color:#fff;">${p.title}</div>
            <div style="font-size:11px;color:#5ceab8;">$${p.usd}.00 USD · $${(p.usd * 0.90).toFixed(2)} Coin (-10%)</div>
            <button type="button" data-buy-pdf10="${p.id}" style="margin-top:4px;height:36px;padding:0 8px;border-radius:7px;border:1px solid #f5c85b;background:#070b14;color:#ffe184;font-size:10.5px;font-weight:800;cursor:pointer;">4-Rail Buy Instrument PDF</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  flagshipDrawer.querySelectorAll('[data-extra-sku]').forEach((btn) => {
    btn.onclick = () => {
      const sku = EXTRA_TRILOGY_SKUS.find((x) => x.id === btn.getAttribute('data-extra-sku'));
      if (sku) openCheckout4RailV49Modal({ ...sku, kind: 'certified_software' });
    };
  });
  flagshipDrawer.querySelectorAll('[data-buy-sw25]').forEach((b) => {
    b.onclick = () => {
      const sw = CERTIFIED_LIVING_SOFTWARES_25.find((x) => x.id === b.getAttribute('data-buy-sw25'));
      if (sw) openCheckout4RailV49Modal({ id: sw.id, title: sw.title, kind: 'living_software', usdPrice: sw.usd });
    };
  });
  flagshipDrawer.querySelectorAll('[data-buy-pdf10]').forEach((b) => {
    b.onclick = () => {
      const pdf = ONEJOBKITS_10_LIVING_PDFS.find((x) => x.id === b.getAttribute('data-buy-pdf10'));
      if (pdf) openCheckout4RailV49Modal({ id: pdf.id, title: pdf.title, kind: 'onejobkits_pdf', usdPrice: pdf.usd });
    };
  });

  root.append(header, dockHost, flagshipDrawer);
  containerEl.appendChild(root);
  selectSuite(activeSuiteId);

  const unsub = i18nFx.subscribe(() => {
    syncTitle();
    syncTabs();
  });

  return {
    selectSuite,
    openBlade: (bladeId) => {
      const up = String(bladeId || '').toUpperCase();
      const targetSuite = up.startsWith('SP-')
        ? 'spatial_empire_20in1'
        : (up.startsWith('W3-')
          ? 'web3_sovereign_20in1'
          : (up.startsWith('HY-') ? 'hypernova_youth_20in1' : (up.startsWith('AP-') ? 'apex_creator_20in1' : 'sovereign_empire_20in1')));
      if (targetSuite !== activeSuiteId) selectSuite(targetSuite);
      return dockController?.openBladeWorkstation(up);
    },
    getDock: () => dockController,
    destroy: () => {
      unsub();
      if (dockController) dockController.dispose();
      root.remove();
    },
  };
}

let overlayInstance = null;
let overlayModal = null;

export function openCrownTrilogyOverlay(initialSuiteId = 'web3_sovereign_20in1') {
  if (typeof document === 'undefined') return null;
  if (!overlayModal) {
    overlayModal = document.createElement('div');
    overlayModal.id = 'provadia-v49-crown-modal';
    overlayModal.style.cssText = 'position:fixed;inset:0;z-index:99940;overflow-y:auto;background:#050505;padding:0;';
    document.body.appendChild(overlayModal);
  }
  overlayModal.style.display = 'block';
  if (overlayInstance) overlayInstance.destroy();
  overlayInstance = renderCrownShowcaseContent(overlayModal, {
    initialSuiteId,
    onClose: () => {
      overlayModal.style.display = 'none';
    },
  });
  if (typeof window !== 'undefined') window.PROVADIA_V49_CROWN = overlayInstance;
  return overlayInstance;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_V49_CROWN_API = { openCrownTrilogyOverlay, renderCrownShowcaseContent };
}
