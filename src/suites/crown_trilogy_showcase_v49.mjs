/**
 * PROVADIA v49.0.0 — FLAGSHIP CROWN HOLOGRAM SHOWCASE (`provadiacoin.com` & `/suites/`)
 * ====================================================================================
 * Mounts the interactive "PROVADIA 20-IN-1 LIVING HOLOGRAM TRILOGY" above the
 * 25 Standalone Living Softwares and 10 OneJobKits Living Instrument PDFs.
 *
 * Features:
 *   - ZERO sign-up wall blocking exploration / testing any of the 60 blades
 *   - Clear Total Product Counter HUD (3 Super-Suites/60 Blades · 25 Softwares · 10 PDFs)
 *   - 3-Generation Switcher Tabs (Ages 13-18 $99/$89.10, 18-25 $249/$224.10, 25-60 $499/$449.10)
 *   - Optional All-3 Dynasty Bundle ($749/$674.10) & Enterprise 10-Seat ($1,499/$1,349.10)
 *   - Live 3-Year Subscription Savings Meter ($3,420 / $6,480 / $10,500+)
 *   - 25 Standalone Living Softwares & 10 OneJobKits Instrument PDFs (+ onejobkits.com)
 */

import { i18nFx } from './engine/i18n_fx_engine.mjs';
import { mountEvolution20BladeDock } from './engine/evolution_20blade_hologram_dock.mjs';
import { SUPER_SUITES_3, EXTRA_TRILOGY_SKUS, getSuiteById } from './trilogy_registry_v49.mjs';
import { CERTIFIED_LIVING_SOFTWARES_25, ONEJOBKITS_10_LIVING_PDFS } from '../../js/provadia_v48_living_catalog.mjs';
import { openCheckout4RailV49Modal } from '../../js/provadia_checkout_4rail_v49.mjs';
import { mountProvadiaYouTubeTheater, openYouTubeWalkthroughModal } from '/js/provadia_youtube_theater_v50.mjs';
import { openMuseSupportDrawer } from '/js/provadia_muse_support_orb_v50.mjs';
import { mountFollow10ChannelsBar } from '/js/provadia_follow_10channels_v50.mjs';
import { mountCitizenWorldForge } from '/src/worlds/forge/CitizenWorldForge.mjs';
import { openFinderAndArenaModal } from '/js/provadia_semantic_finder_fp16_v51.mjs';
import { openWhisperVoiceModal } from '/src/voice/local_whisper_ptt.mjs';
import { openChroniclesClueOracleModal } from '/src/worlds/clues/ChroniclesClueOracle.mjs';
import { openDeedAndTaxModal } from '/js/provadia_offline_deed_shield_v51.mjs';

export function renderCrownShowcaseContent(containerEl, { initialSuiteId = 'hypernova_youth_20in1', onClose } = {}) {
  if (!containerEl) return null;
  let activeSuiteId = initialSuiteId;
  let dockController = null;

  containerEl.innerHTML = '';
  const root = document.createElement('div');
  root.id = 'provadia-v49-crown-showcase';
  root.style.cssText = 'display:flex;flex-direction:column;gap:14px;max-width:1280px;margin:0 auto;padding:16px;color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;';

  // 1. Showroom Header + Total Product Counter HUD
  const header = document.createElement('header');
  header.id = 'v49-crown-counter-hud';
  header.style.cssText = 'padding:16px;border-radius:16px;background:linear-gradient(135deg,#070b14,#0d1b31);border:1px solid #f5c85b;display:flex;flex-direction:column;gap:10px;';

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;';
  const titleSide = document.createElement('div');
  const syncTitle = () => {
    titleSide.innerHTML = `
      <div style="font-size:11px;letter-spacing:0.14em;color:#00e5ff;font-weight:800;">PROVADIA v52.0.0 // OPERATION DIAMOND FORGE SHOWROOM</div>
      <h1 style="margin:4px 0;font-size:22px;font-weight:900;color:#f5c85b;">${i18nFx.t('crownTitle')}</h1>
      <div style="font-size:12px;color:#cfe7ff;">${i18nFx.t('crownSubtitle')}</div>
    `;
  };
  syncTitle();

  const headerActions = document.createElement('div');
  headerActions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;';
  const supportTopBtn = document.createElement('button');
  supportTopBtn.type = 'button';
  supportTopBtn.id = 'v50-crown-support-btn';
  supportTopBtn.textContent = '🛟 24/7 Muse Support';
  supportTopBtn.style.cssText = 'min-height:38px;padding:6px 14px;border-radius:10px;border:1px solid #f5c85b;background:rgba(245,200,91,0.16);color:#ffe7a3;font-weight:800;cursor:pointer;';
  supportTopBtn.onclick = () => openMuseSupportDrawer({ door: 'web_suite', suiteId: activeSuiteId, appVersion: '52.0.0' });

  const mkTopTool = (id, label, border, bg, color, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.textContent = label;
    b.style.cssText = `min-height:38px;padding:6px 12px;border-radius:10px;border:1px solid ${border};background:${bg};color:${color};font-weight:800;font-size:11px;cursor:pointer;`;
    b.onclick = fn;
    return b;
  };
  const btnDiamondHub = mkTopTool('v52-crown-diamond-btn', '💎 44-Diamond Forge & SBOM', '#00e5ff', 'rgba(0,229,255,0.2)', '#ffffff', async () => {
    const m = await import('/js/provadia_diamond_forge_hub_v52.mjs');
    m.openDiamondForgeModal();
  });
  const btnFinder = mkTopTool('v51-crown-finder-btn', '🔍 FP16 Search & AI Arena', '#00e5ff', 'rgba(0,229,255,0.14)', '#aef7ff', openFinderAndArenaModal);
  const btnVoice = mkTopTool('v51-crown-voice-btn', '🎙️ Offline Voice (0B)', '#5ceab8', 'rgba(92,234,184,0.14)', '#b8ffe5', openWhisperVoiceModal);
  const btnClue = mkTopTool('v51-crown-clue-btn', '🗝️ Clue Vaults', '#f5c85b', 'rgba(245,200,91,0.14)', '#ffe7a3', openChroniclesClueOracleModal);
  const btnDeed = mkTopTool('v51-crown-deed-btn', '🛡️ 3-Device Deed & Tax', '#a78bfa', 'rgba(167,139,250,0.16)', '#e9ddff', () => openDeedAndTaxModal(getSuiteById(activeSuiteId)));

  headerActions.append(supportTopBtn, btnDiamondHub, btnFinder, btnVoice, btnClue, btnDeed);

  if (typeof onClose === 'function') {
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.id = 'v49-crown-close-btn';
    closeBtn.textContent = '✕ Back to Front Gate';
    closeBtn.style.cssText = 'min-height:38px;padding:6px 14px;border-radius:10px;border:1px solid #00e5ff;background:#0a182d;color:#aef7ff;font-weight:800;cursor:pointer;';
    closeBtn.onclick = onClose;
    headerActions.appendChild(closeBtn);
  }
  topRow.append(titleSide, headerActions);

  const counterHud = document.createElement('div');
  counterHud.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;';
  const syncCounterHud = () => {
    counterHud.innerHTML = `
      <div style="padding:10px 12px;border-radius:10px;background:rgba(245,200,91,0.1);border:1px solid rgba(245,200,91,0.5);">
        <div style="font-size:10px;color:#f5c85b;font-weight:800;">UNIFIED CATALOG · TRILOGY</div>
        <div style="font-size:13px;font-weight:800;color:#ffffff;">${i18nFx.t('counterSuites')}</div>
      </div>
      <div style="padding:10px 12px;border-radius:10px;background:rgba(0,229,255,0.09);border:1px solid rgba(0,229,255,0.45);">
        <div style="font-size:10px;color:#00e5ff;font-weight:800;">SPECIALIZED INSTRUMENTS</div>
        <div style="font-size:13px;font-weight:800;color:#ffffff;">${i18nFx.t('counterStandalone')}</div>
      </div>
      <div style="padding:10px 12px;border-radius:10px;background:rgba(92,234,184,0.09);border:1px solid rgba(92,234,184,0.45);">
        <div style="font-size:10px;color:#5ceab8;font-weight:800;">ONEJOBKITS PORTAL</div>
        <div style="font-size:13px;font-weight:800;color:#ffffff;">${i18nFx.t('counterPdfs')} · <a href="https://onejobkits.com" target="_blank" rel="noopener" style="color:#f5c85b;">onejobkits.com ↗</a></div>
      </div>
    `;
  };
  syncCounterHud();
  header.append(topRow, counterHud);
  root.appendChild(header);

  // 2. Interactive 3-Generation Switcher Tabs + Dynasty & 10-Seat Bundles + 3-Year Savings Meter
  const tabsRow = document.createElement('div');
  tabsRow.id = 'v49-generation-tabs';
  tabsRow.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;';

  const tabBtns = new Map();
  SUPER_SUITES_3.forEach((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-gen-tab', s.id);
    b.style.cssText = 'text-align:left;padding:12px 14px;border-radius:12px;border:1px solid rgba(0,229,255,0.35);background:#091426;color:#eef6ff;cursor:pointer;display:flex;flex-direction:column;gap:4px;';
    b.onclick = () => selectSuite(s.id);
    tabsRow.appendChild(b);
    tabBtns.set(s.id, b);
  });

  const savingsMeter = document.createElement('div');
  savingsMeter.id = 'v49-savings-meter';
  savingsMeter.style.cssText = 'padding:12px 14px;border-radius:12px;border:1px solid rgba(92,234,184,0.45);background:rgba(92,234,184,0.08);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;';

  const dockHost = document.createElement('div');
  dockHost.id = 'v49-crown-dock-host';

  function syncTabsAndMeter() {
    for (const s of SUPER_SUITES_3) {
      const b = tabBtns.get(s.id);
      const act = s.id === activeSuiteId;
      b.style.borderColor = act ? '#f5c85b' : 'rgba(0,229,255,0.35)';
      b.style.background = act ? 'rgba(245,200,91,0.14)' : '#091426';
      b.innerHTML = `
        <div style="font-size:10px;font-weight:800;color:#00e5ff;">${s.ageBracket}</div>
        <div style="font-size:14px;font-weight:900;color:#f5c85b;">${s.shortLabel}</div>
        <div style="font-size:11.5px;color:#ffffff;">${i18nFx.formatCurrency(s.usdPrice)} | <span style="color:#5ceab8;">${i18nFx.formatCurrency(s.coinUsdPrice)} Coin/Contract (-10%)</span></div>
      `;
    }
    const cur = getSuiteById(activeSuiteId);
    const netSaved3Yr = cur.threeYearSaasDrainUsd - cur.coinUsdPrice;
    savingsMeter.innerHTML = `
      <div>
        <div style="font-size:10px;font-weight:800;color:#5ceab8;letter-spacing:0.1em;">LIVE 3-YEAR SUBSCRIPTION SAVINGS METER (${cur.shortLabel})</div>
        <div style="font-size:15px;font-weight:900;color:#ffffff;">
          SaaS 3-Yr Drain: <span style="color:#ff8b96;text-decoration:line-through;">${i18nFx.formatCurrency(cur.threeYearSaasDrainUsd)}</span>
          → 1-Time Coin/Contract: <span style="color:#5ceab8;">${i18nFx.formatCurrency(cur.coinUsdPrice)}</span>
          (Net 3-Yr Saved: <b style="color:#f5c85b;">${i18nFx.formatCurrency(netSaved3Yr)}</b>)
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" data-extra-sku="all3_dynasty_pack" style="min-height:34px;padding:5px 12px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.18);color:#ffe7a3;font-size:11px;font-weight:800;cursor:pointer;">
          Buy All-3 Dynasty Pack (${i18nFx.formatCurrency(749)} | ${i18nFx.formatCurrency(674.10)} Coin)
        </button>
        <button type="button" data-extra-sku="sovereign_empire_team10" style="min-height:34px;padding:5px 12px;border-radius:8px;border:1px solid #00e5ff;background:rgba(0,229,255,0.14);color:#aef7ff;font-size:11px;font-weight:800;cursor:pointer;">
          Enterprise 10-Seat (${i18nFx.formatCurrency(1499)} | ${i18nFx.formatCurrency(1349.10)} Coin)
        </button>
      </div>
    `;
    savingsMeter.querySelectorAll('[data-extra-sku]').forEach((btn) => {
      btn.onclick = () => {
        const sku = EXTRA_TRILOGY_SKUS.find((x) => x.id === btn.getAttribute('data-extra-sku'));
        if (sku) openCheckout4RailV49Modal({ ...sku, kind: 'certified_software' });
      };
    });
  }

  function selectSuite(suiteId) {
    activeSuiteId = suiteId;
    const suite = getSuiteById(suiteId);
    if (dockController) dockController.dispose();
    dockController = mountEvolution20BladeDock(dockHost, {
      suite,
      initialStage: 'SEPARATE',
      onBuySuite: (s) => openCheckout4RailV49Modal({
        id: s.id,
        title: s.title,
        kind: 'super_suite_20in1',
        usdPrice: s.usdPrice,
      }),
    });
    syncTabsAndMeter();
  }

  root.append(tabsRow, savingsMeter, dockHost);

  // 3. 25 Standalone Living Softwares (Directly Below Crown Trilogy Showcase)
  const standaloneSection = document.createElement('section');
  standaloneSection.id = 'v49-standalone-25-section';
  standaloneSection.style.cssText = 'padding:14px;border-radius:14px;background:rgba(7,12,24,0.92);border:1px solid rgba(0,229,255,0.34);display:flex;flex-direction:column;gap:10px;';
  standaloneSection.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <div style="font-size:14px;font-weight:900;color:#00e5ff;">25 STANDALONE LIVING SOFTWARES (v48.0.0 Preserved · 4-Rail -10% Coin/Contract Checkout)</div>
      <span style="font-size:11px;color:#9ed4ff;">For customers who want one specialized standalone instrument</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;">
      ${CERTIFIED_LIVING_SOFTWARES_25.map((sw) => `
        <div style="padding:10px;border-radius:10px;background:#091426;border:1px solid rgba(0,229,255,0.25);display:flex;flex-direction:column;gap:4px;">
          <div style="font-size:10px;font-weight:800;color:#f5c85b;">#${sw.id} · ${sw.world}</div>
          <div style="font-size:12px;font-weight:700;color:#fff;">${sw.title}</div>
          <div style="font-size:11px;color:#5ceab8;">$${sw.usd}.00 USD · $${(sw.usd * 0.90).toFixed(2)} Coin (-10%)</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px;">
            <button type="button" data-buy-sw25="${sw.id}" style="flex:1;min-height:30px;padding:4px 8px;border-radius:7px;border:1px solid #5ceab8;background:rgba(92,234,184,0.14);color:#b8ffe5;font-size:10px;font-weight:700;cursor:pointer;">4-Rail Checkout (-10% Coin)</button>
            <button type="button" data-yt-sw25="${sw.id}" style="min-height:30px;padding:4px 8px;border-radius:7px;border:1px solid #ff3b4e;background:rgba(255,59,78,0.14);color:#ffd6da;font-size:10px;font-weight:700;cursor:pointer;">▶ 60s YT</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  standaloneSection.querySelectorAll('[data-buy-sw25]').forEach((b) => {
    b.onclick = () => {
      const sw = CERTIFIED_LIVING_SOFTWARES_25.find((x) => x.id === b.getAttribute('data-buy-sw25'));
      if (sw) openCheckout4RailV49Modal({ id: sw.id, title: sw.title, kind: 'living_software', usdPrice: sw.usd });
    };
  });
  standaloneSection.querySelectorAll('[data-yt-sw25]').forEach((b) => {
    b.onclick = () => {
      const sw = CERTIFIED_LIVING_SOFTWARES_25.find((x) => x.id === b.getAttribute('data-yt-sw25'));
      if (sw) openYouTubeWalkthroughModal(sw.id, sw.title);
    };
  });
  root.appendChild(standaloneSection);

  // 3b. Official YouTube #1 Flagship Cinema & 5 SEO Playlists (Zero Autoplay)
  const ytTheaterHost = document.createElement('div');
  ytTheaterHost.id = 'v50-crown-youtube-theater';
  root.appendChild(ytTheaterHost);
  mountProvadiaYouTubeTheater(ytTheaterHost, { compact: false });

  // 4. 10 OneJobKits Living Instrument PDFs + onejobkits.com Link
  const pdfSection = document.createElement('section');
  pdfSection.id = 'v49-onejobkits-10-section';
  pdfSection.style.cssText = 'padding:14px;border-radius:14px;background:rgba(7,12,24,0.92);border:1px solid rgba(245,200,91,0.34);display:flex;flex-direction:column;gap:10px;';
  pdfSection.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <div style="font-size:14px;font-weight:900;color:#f5c85b;">10 ONEJOBKITS LIVING INSTRUMENT PDFs (%PDF-1.7 /AcroForm /JS + .prv.html)</div>
      <a href="https://onejobkits.com" target="_blank" rel="noopener" style="padding:6px 12px;border-radius:8px;border:1px solid #f5c85b;color:#ffe7a3;font-size:11px;font-weight:800;text-decoration:none;">Visit OneJobKits Portal (onejobkits.com) ↗</a>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;">
      ${ONEJOBKITS_10_LIVING_PDFS.map((p) => `
        <div style="padding:10px;border-radius:10px;background:#091426;border:1px solid rgba(245,200,91,0.28);display:flex;flex-direction:column;gap:4px;">
          <div style="font-size:10px;font-weight:800;color:#00e5ff;">${p.id} · ${p.domain}</div>
          <div style="font-size:12px;font-weight:700;color:#fff;">${p.title}</div>
          <div style="font-size:11px;color:#5ceab8;">$${p.usd}.00 USD · $${(p.usd * 0.90).toFixed(2)} Coin (-10%)</div>
          <button type="button" data-buy-pdf10="${p.id}" style="margin-top:4px;min-height:30px;padding:4px 8px;border-radius:7px;border:1px solid #f5c85b;background:rgba(245,200,91,0.14);color:#ffe7a3;font-size:10px;font-weight:700;cursor:pointer;">4-Rail Buy Instrument PDF</button>
        </div>
      `).join('')}
    </div>
  `;
  pdfSection.querySelectorAll('[data-buy-pdf10]').forEach((b) => {
    b.onclick = () => {
      const pdf = ONEJOBKITS_10_LIVING_PDFS.find((x) => x.id === b.getAttribute('data-buy-pdf10'));
      if (pdf) openCheckout4RailV49Modal({ id: pdf.id, title: pdf.title, kind: 'onejobkits_pdf', usdPrice: pdf.usd });
    };
  });
  root.appendChild(pdfSection);

  // 5. Follow PROVADIA Everywhere 10-Channel Official Social Bar (#1 YouTube)
  const followHost = document.createElement('div');
  followHost.id = 'v50-crown-10channels';
  root.appendChild(followHost);
  mountFollow10ChannelsBar(followHost);

  // 6. Pillar 1 Citizen World Forge & 70/30 Creator Bazar
  const forgeHost = document.createElement('div');
  forgeHost.id = 'v51-crown-citizen-forge';
  root.appendChild(forgeHost);
  mountCitizenWorldForge(forgeHost, { worldCode: 'WA13', parcelId: 'WA13_CROWN_SHOWROOM' });

  containerEl.appendChild(root);
  selectSuite(initialSuiteId);

  const unsub = i18nFx.subscribe(() => {
    syncTitle();
    syncCounterHud();
    syncTabsAndMeter();
  });

  return {
    selectSuite,
    openBlade: (bladeId) => {
      const up = String(bladeId || '').toUpperCase();
      const targetSuite = up.startsWith('HY-') ? 'hypernova_youth_20in1' : (up.startsWith('AP-') ? 'apex_creator_20in1' : 'sovereign_empire_20in1');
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

export function openCrownTrilogyOverlay(initialSuiteId = 'hypernova_youth_20in1') {
  if (typeof document === 'undefined') return null;
  if (!overlayModal) {
    overlayModal = document.createElement('div');
    overlayModal.id = 'provadia-v49-crown-modal';
    overlayModal.style.cssText = 'position:fixed;inset:0;z-index:99940;overflow-y:auto;background:rgba(3,6,14,0.96);backdrop-filter:blur(16px);padding:12px;';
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
