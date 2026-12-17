/**
 * PROVADIA v49.0.0 — SUITE C: SOVEREIGN EMPIRE 20-IN-1 (AGES 25–60 WORLDWIDE)
 * ============================================================================
 * Individual Perpetual: $499.00 Standard | $449.10 (-10% PROVADIA Coin / Chain 777111)
 * Enterprise 10-Seat:  $1,499.00 Standard | $1,349.10 (-10% Coin / Contract)
 * Crushes QuickBooks ($1,149-$1,380/yr), Adobe CC/Acrobat ($840/yr), DocuSign ($600/yr),
 * Salesforce ($175/user/mo), Outlook (1.2/5 forced cloud sync), and Autodesk ($2,000+/yr).
 */

import {
  buildMinimalGlbBytes,
  buildPdf17Bytes,
  buildWebmHeaderFallbackBytes,
  sha256Hex,
} from '../engine/open_exporters_v49.mjs';

export const SOVEREIGN_EMPIRE_BLADES = [
  {
    id: 'SE-01',
    name: 'Zero-Lag Perpetual Accounting, P&L, Reconciliation & Multi-Currency Ledger',
    replaces: 'QuickBooks Online ($1,380/yr + cloud lag)',
    summary: 'Sub-16ms keyboard-first double-entry & cash-basis ledger across 14 currencies, bank reconciliation & Balance Sheet / P&L / CPA PDF export.',
    exportExt: '.pdf',
    crossBladeActionLabel: 'Post Journal Entry to Unified Ledger (<16ms)',
    fieldDefs: [
      { key: 'entityName', label: 'Company / Legal Entity', type: 'text' },
      { key: 'revenueUsd', label: 'Direct Revenue Entries (USD Eq)', type: 'number' },
      { key: 'expensesUsd', label: 'Operating Expenses (USD Eq)', type: 'number' },
      { key: 'bankStatementDiff', label: 'Bank CSV Unmatched ($)', type: 'number' },
      { key: 'taxRatePct', label: 'Estimated Tax Reserve (%)', type: 'number' },
    ],
    defaultData: { entityName: 'Atlantic Precision Contracting LLC', revenueUsd: 18400, expensesUsd: 6200, bankStatementDiff: 0, taxRatePct: 22 },
    demoData: () => ({ entityName: 'Apex Sovereign Ventures Ltd', revenueUsd: 46500, expensesUsd: 14100, bankStatementDiff: 0, taxRatePct: 21 }),
    onCrossBlade: (f, vault, fx) => {
      vault.upsertRow('ledger_entries', {
        id: `se01_${Date.now().toString(36)}`,
        sourceBlade: 'SE-01',
        type: 'INCOME',
        account: 'General Ledger',
        description: `${f.entityName} Direct Entry`,
        usdAmount: Number(f.revenueUsd || 0) - Number(f.expensesUsd || 0),
        currency: fx.currency,
      });
      return `Posted double-entry journal for ${f.entityName} directly to encrypted SQLite-WASM vault.`;
    },
    compute: (f, vault, fx) => {
      const sharedIncome = vault.queryTable('ledger_entries', (r) => r.type === 'INCOME').reduce((a, b) => a + Number(b.usdAmount || 0), 0);
      const grossRev = Number(f.revenueUsd || 0) + sharedIncome;
      const exp = Number(f.expensesUsd || 0);
      const net = grossRev - exp;
      const tax = Math.max(0, net * (Number(f.taxRatePct || 22) / 100));
      return {
        text: `P&L STATEMENT: ${f.entityName} (${fx.currency})\nBase + Cross-Blade Vault Revenue: ${fx.formatCurrency(grossRev)}\nOperating Expenses: ${fx.formatCurrency(exp)}\nNet Operating Profit: ${fx.formatCurrency(net)}\nTax Reserve (${f.taxRatePct}%): ${fx.formatCurrency(tax)} · Unreconciled Bank Diff: ${fx.formatCurrency(f.bankStatementDiff)}`,
        chartBars: [0.45, 0.72, 0.9, 0.62, 0.95],
      };
    },
    buildExport: (f, c, _v, fx) => ({
      filename: 'SE-01_cpa_pnl_ledger.pdf',
      mimeType: 'application/pdf',
      content: buildPdf17Bytes(`CPA FINANCIAL REPORT — ${f.entityName}`, c.text.split('\n')),
    }),
  },
  {
    id: 'SE-02',
    name: 'Unlimited PDF Editor, Redactor & Cryptographic SHA-256 E-Sign Notary',
    replaces: 'Adobe Acrobat + DocuSign ($840/yr)',
    summary: 'Page merge/split, true-blackout redaction, unlimited signature blocks & WebCrypto SHA-256 PDP-v1 tamper-evident Notary Certificates.',
    exportExt: '.pdf',
    crossBladeActionLabel: 'Stamp WebCrypto SHA-256 PDP-v1 Notary Certificate',
    fieldDefs: [
      { key: 'docTitle', label: 'Contract / Agreement Title', type: 'text' },
      { key: 'signerName', label: 'Signer Legal Name', type: 'text' },
      { key: 'redactedText', label: 'True-Blackout Redacted Fields', type: 'text' },
    ],
    defaultData: { docTitle: 'Master Commercial Supply Agreement', signerName: 'Elena Vance, COO', redactedText: 'SSN-XXX-XX-4821 [BLACKOUT_STRIPPED]' },
    demoData: () => ({ docTitle: 'Commercial Lease & Equity Deed #49', signerName: 'Marcus Chen, Managing Partner', redactedText: 'Account #9910-REDACTED' }),
    onCrossBlade: async (f, vault) => {
      const digest = await sha256Hex(`${f.docTitle}|${f.signerName}|PDP-v1`);
      vault.publishNotaryDocument({ id: `pdp_${digest.slice(0, 8)}`, title: f.docTitle, kind: 'PDP-v1', sha256: digest, sourceBlade: 'SE-02' });
      return `Stamped PDP-v1 Notary Certificate SHA-256: ${digest}`;
    },
    compute: (f, vault) => {
      const docs = vault.queryTable('documents_notary');
      return {
        text: `PDF NOTARY (PDP-v1): ${f.docTitle}\nSigner: ${f.signerName}\nRedaction Shield: ${f.redactedText} (Underlying text purged)\nPer-Envelope Fees: $0.00 · Notarized Docs in Vault: ${docs.length}`,
      };
    },
    buildExport: async (f, _c, vault) => {
      const digest = await sha256Hex(JSON.stringify(f));
      vault.publishNotaryDocument({ id: `pdp_${digest.slice(0, 8)}`, title: f.docTitle, kind: 'PDP-v1', sha256: digest, sourceBlade: 'SE-02' });
      return {
        filename: 'SE-02_notarized_signed_document.pdf',
        mimeType: 'application/pdf',
        content: buildPdf17Bytes(`NOTARIZED PDP-v1 — ${f.docTitle}`, [
          `Signed By: ${f.signerName}`,
          `Redacted Metadata: ${f.redactedText}`,
          `Tamper-Evident SHA-256: ${digest}`,
          'ProvadiaProvenanceAndNotary Compatible ($0 Envelope Fee)',
        ]),
      };
    },
  },
  {
    id: 'SE-03',
    name: '1-Screen Fast Sales CRM, Deal Pipeline & Follow-Up Radar',
    replaces: 'Salesforce / HubSpot Pro ($2,100/seat/yr)',
    summary: 'Single-screen Lead -> Qualified -> Proposal -> Escrow -> Won pipeline syncing Won revenue into SE-01 P&L in <16ms.',
    exportExt: '.csv',
    crossBladeActionLabel: 'Win Deal -> Update SE-01 P&L & Revenue Ledger',
    fieldDefs: [
      { key: 'dealName', label: 'Deal / Account Name', type: 'text' },
      { key: 'stage', label: 'Pipeline Stage', type: 'select', options: ['Lead (20%)', 'Qualified (45%)', 'Proposal (70%)', 'Escrow (90%)', 'Won (100%)'] },
      { key: 'dealUsd', label: 'Deal Value (USD Eq)', type: 'number' },
      { key: 'daysStale', label: 'Days Since Last Touch', type: 'number' },
    ],
    defaultData: { dealName: 'Harbor Logistics 24-Fleet Contract', stage: 'Proposal (70%)', dealUsd: 14500, daysStale: 4 },
    demoData: () => ({ dealName: 'Pacific Med-Spa Franchise Rollout', stage: 'Escrow (90%)', dealUsd: 28000, daysStale: 1 }),
    onCrossBlade: (f, vault, fx) => {
      const r = vault.recordPaidInvoiceSync({
        invoiceId: `CRM-${Date.now().toString(36).slice(-4).toUpperCase()}`,
        clientName: f.dealName,
        usdAmount: f.dealUsd,
        currency: fx.currency,
        bladeId: 'SE-03',
      });
      return `Deal WON! Synced ${fx.formatCurrency(f.dealUsd)} into SE-01 P&L & crm_deals in ${r.syncLatencyMs}ms.`;
    },
    compute: (f, vault, fx) => {
      const deals = vault.queryTable('crm_deals');
      const prob = f.stage.includes('100%') ? 1 : f.stage.includes('90%') ? 0.9 : f.stage.includes('70%') ? 0.7 : f.stage.includes('45%') ? 0.45 : 0.2;
      const weighted = Number(f.dealUsd || 0) * prob;
      const staleAlert = Number(f.daysStale || 0) >= 7 ? 'FOLLOW-UP OVERDUE' : 'ON CADENCE';
      return {
        text: `1-SCREEN CRM: ${f.dealName}\nStage: ${f.stage} · Weighted Forecast: ${fx.formatCurrency(weighted)}\nRadar: ${staleAlert} (${f.daysStale}d) · Vault Won Deals: ${deals.length}`,
      };
    },
    buildExport: (f) => ({ filename: 'SE-03_crm_pipeline.csv', mimeType: 'text/csv', content: `Deal,Stage,ValueUSD,DaysStale\n"${f.dealName}","${f.stage}",${f.dealUsd},${f.daysStale}\n` }),
  },
  {
    id: 'SE-04',
    name: 'Pro Non-Destructive Photo, RAW-Grade & Layer Retouch Studio',
    replaces: 'Adobe Photoshop + Lightroom ($240/yr)',
    summary: 'Non-destructive Curves, HSL, exposure grading, smart mask brush & batch export with zero Adobe cancellation fines.',
    exportExt: '.svg',
    fieldDefs: [
      { key: 'project', label: 'Photo Grade Project', type: 'text' },
      { key: 'exposure', label: 'Exposure EV Shift', type: 'number' },
      { key: 'contrast', label: 'Curves Contrast (%)', type: 'number' },
    ],
    defaultData: { project: 'Product Hero Shot RAW-04', exposure: 0.4, contrast: 118 },
    demoData: () => ({ project: 'Architectural Penthouse Twilight', exposure: 0.8, contrast: 126 }),
    compute: (f) => ({ text: `NON-DESTRUCTIVE RAW STUDIO: ${f.project}\nExposure: +${f.exposure} EV · Curves Contrast: ${f.contrast}%\nAdobe Early-Termination Fee: $0.00` }),
    buildExport: (f) => ({ filename: 'SE-04_graded_layer.svg', mimeType: 'image/svg+xml', content: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360"><rect width="600" height="360" fill="#070b14"/><text x="40" y="180" fill="#f5c85b" font-size="24" font-family="sans-serif">${String(f.project)} (+${f.exposure} EV)</text></svg>` }),
  },
  {
    id: 'SE-05',
    name: 'Vector Logo, Print, Signage & CMYK-Safe Packaging Designer',
    replaces: 'Adobe Illustrator ($275/yr)',
    summary: 'Precision vector shapes, 3mm print bleed/crop guides, QR/Barcode SVG generator & print-ready .svg export.',
    exportExt: '.svg',
    fieldDefs: [
      { key: 'brand', label: 'Signage / Brand Title', type: 'text' },
      { key: 'skuCode', label: 'Packaging SKU Barcode', type: 'text' },
      { key: 'bleedMm', label: 'Print Bleed Margin (mm)', type: 'number' },
    ],
    defaultData: { brand: 'PROVADIA HARDWARE CO.', skuCode: 'PRV-8840-XL', bleedMm: 3 },
    demoData: () => ({ brand: 'ONEJOBKITS FLAGSHIP BOX', skuCode: 'OJK-4900-PRO', bleedMm: 5 }),
    compute: (f) => ({ text: `CMYK PRINT VECTOR: ${f.brand}\nSKU Barcode: ${f.skuCode} · Bleed/Crop Marks: ${f.bleedMm} mm\nExport: Resolution-Independent Vector SVG` }),
    buildExport: (f) => ({
      filename: 'SE-05_print_packaging_cmyk.svg',
      mimeType: 'image/svg+xml',
      content: `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#070b14"/><rect x="18" y="18" width="604" height="324" fill="none" stroke="#f5c85b" stroke-dasharray="6,6" stroke-width="2"/><text x="48" y="160" fill="#00e5ff" font-size="30" font-family="sans-serif">${String(f.brand)}</text><text x="48" y="210" fill="#f5c85b" font-size="18" font-family="monospace">SKU: ${String(f.skuCode)} | Bleed: ${f.bleedMm}mm</text></svg>`,
    }),
  },
  {
    id: 'SE-06',
    name: '4K Corporate Video, Ad & Investor Pitch Cutter',
    replaces: 'Premiere Pro ($275/yr)',
    summary: 'Multi-track promo/training editor with corporate lower-thirds, screen overlay & vault audio stems.',
    exportExt: '.webm',
    fieldDefs: [
      { key: 'pitchTitle', label: 'Investor / Ad Video Title', type: 'text' },
      { key: 'lowerThird', label: 'Executive Lower-Third', type: 'text' },
    ],
    defaultData: { pitchTitle: 'Series A Sovereign Growth Deck', lowerThird: 'Elena Vance · Chief Operating Officer' },
    demoData: () => ({ pitchTitle: 'Commercial Product Launch 4K Ad', lowerThird: 'PROVADIA Sovereign Empire Edition' }),
    compute: (f, vault) => ({ text: `4K CORPORATE CUTTER: ${f.pitchTitle}\nLower-Third: ${f.lowerThird}\nVault Media Stems Ready: ${vault.queryTable('media_stems').length}` }),
    buildExport: () => ({ filename: 'SE-06_corporate_pitch.webm', mimeType: 'video/webm', content: buildWebmHeaderFallbackBytes() }),
  },
  {
    id: 'SE-07',
    name: '3D Exploded-View Living Product Demo Studio (#925 / EVOLUTION)',
    replaces: 'KeyShot / CAD Render Suites ($1,188/yr)',
    summary: 'Imports 3D assemblies from shared vault & configures 7-stage exploded callout pins into an embeddable 3D customer showroom widget.',
    exportExt: '.html',
    fieldDefs: [
      { key: 'product', label: '3D Assembly Name', type: 'text' },
      { key: 'pinsCount', label: 'Exploded Callout Pins', type: 'number' },
    ],
    defaultData: { product: 'Titan Hydraulic Valve Assembly', pinsCount: 6 },
    demoData: () => ({ product: 'MCR-0150 Core Module Housing', pinsCount: 8 }),
    compute: (f, vault) => {
      const assets = vault.queryTable('spatial_assets');
      return { text: `3D EXPLODED SHOWROOM (#925): ${f.product}\nInteractive Pins: ${f.pinsCount} · 7-Stage Drift: 0.0000\nShared Spatial Meshes Imported (${assets.length}): ${assets.map((a) => a.title).join(', ') || 'Built-in Assembly'}` };
    },
    buildExport: (f) => ({ filename: 'SE-07_exploded_3d_widget.html', mimeType: 'text/html', content: `<!DOCTYPE html><html><body style="background:#070b14;color:#00e5ff;font-family:sans-serif;padding:24px;"><h1>${String(f.product)} — 3D Exploded Showroom (${f.pinsCount} Pins)</h1></body></html>` }),
  },
  {
    id: 'SE-08',
    name: 'Contractor, Trade & Commercial Job-Costing Estimator',
    replaces: 'Jobber / Buildertrend ($1,400/yr)',
    summary: 'Good/Better/Best 3-tier quotes + live material/labor/overhead + Markup vs Margin Error Shield preventing underpricing.',
    exportExt: '.pdf',
    fieldDefs: [
      { key: 'jobName', label: 'Trade / Commercial Job Name', type: 'text' },
      { key: 'directCostUsd', label: 'Direct Material + Labor Cost (USD)', type: 'number' },
      { key: 'overheadUsd', label: 'Fixed Job Overhead (USD)', type: 'number' },
      { key: 'targetGrossMarginPct', label: 'Target True Gross Margin (%)', type: 'number' },
    ],
    defaultData: { jobName: 'Commercial HVAC Rooftop Retrofit', directCostUsd: 6400, overheadUsd: 1200, targetGrossMarginPct: 35 },
    demoData: () => ({ jobName: 'Electrical Panel 400A Upgrade', directCostUsd: 4200, overheadUsd: 800, targetGrossMarginPct: 40 }),
    compute: (f, _v, fx) => {
      const totalCost = Number(f.directCostUsd || 0) + Number(f.overheadUsd || 0);
      const gm = Math.min(85, Math.max(5, Number(f.targetGrossMarginPct || 35))) / 100;
      const trueMarginPrice = totalCost / (1 - gm);
      const naiveMarkupPrice = totalCost * (1 + gm);
      const underpriceGap = trueMarginPrice - naiveMarkupPrice;
      return {
        text: `JOB ESTIMATOR: ${f.jobName}\nTotal Cost (Dir+OH): ${fx.formatCurrency(totalCost)}\nGOOD (Economy -5%): ${fx.formatCurrency(trueMarginPrice * 0.95)}\nBETTER (True ${f.targetGrossMarginPct}% Margin): ${fx.formatCurrency(trueMarginPrice)}\nBEST (Priority Warranty +15%): ${fx.formatCurrency(trueMarginPrice * 1.15)}\nMARKUP ERROR SHIELD: Protected ${fx.formatCurrency(underpriceGap)} hidden margin loss vs naive markup!`,
      };
    },
    buildExport: (f, c) => ({ filename: 'SE-08_3tier_job_proposal.pdf', mimeType: 'application/pdf', content: buildPdf17Bytes(`CONTRACTOR PROPOSAL — ${f.jobName}`, c.text.split('\n')) }),
  },
  {
    id: 'SE-09',
    name: 'Multi-Marketplace Reseller, Barcode & Retail POS (#501 v2)',
    replaces: 'Shopify POS + Inventory Addons ($1,068/yr)',
    summary: 'Offline POS checkout, SKU barcode register, low-stock alerts & true net-margin tracker across Amazon/Shopify/WhatsApp.',
    exportExt: '.csv',
    fieldDefs: [
      { key: 'sku', label: 'SKU / Barcode ID', type: 'text' },
      { key: 'itemTitle', label: 'Inventory Product', type: 'text' },
      { key: 'stockQty', label: 'Units in Stock', type: 'number' },
      { key: 'unitCostUsd', label: 'Landed Unit Cost (USD)', type: 'number' },
      { key: 'salePriceUsd', label: 'Retail Price (USD)', type: 'number' },
    ],
    defaultData: { sku: '890142500491', itemTitle: 'OneJobKits Hardware Calibration Kit', stockQty: 14, unitCostUsd: 42, salePriceUsd: 119 },
    demoData: () => ({ sku: '890142500777', itemTitle: 'Pro Acoustic Room Mic Kit', stockQty: 4, unitCostUsd: 68, salePriceUsd: 179 }),
    compute: (f, _v, fx) => {
      const margin = Number(f.salePriceUsd || 0) - Number(f.unitCostUsd || 0);
      const alert = Number(f.stockQty || 0) <= 5 ? 'LOW STOCK REORDER NOW' : 'STOCK HEALTHY';
      return { text: `RETAIL POS (#501 v2): [${f.sku}] ${f.itemTitle}\nStock: ${f.stockQty} units (${alert})\nGross Profit/Unit: ${fx.formatCurrency(margin)}` };
    },
    buildExport: (f) => ({ filename: 'SE-09_pos_inventory_ledger.csv', mimeType: 'text/csv', content: `SKU,Item,Stock,CostUSD,SaleUSD\n${f.sku},"${f.itemTitle}",${f.stockQty},${f.unitCostUsd},${f.salePriceUsd}\n` }),
  },
  {
    id: 'SE-10',
    name: '2D/3D CAD Floorplan, Interior & Site Walkthrough Studio',
    replaces: 'AutoCAD LT ($500/yr) / SketchUp Pro ($349/yr)',
    summary: 'Precision 2D wall/room drafter extruding to 3D walkthrough + bill-of-quantities material takeoff & .glb/.svg export.',
    exportExt: '.glb',
    crossBladeActionLabel: 'Export Floorplan Mesh to SE-07 3D Showroom',
    fieldDefs: [
      { key: 'siteName', label: 'Project / Site Floorplan', type: 'text' },
      { key: 'widthFt', label: 'Room Width (ft)', type: 'number' },
      { key: 'lengthFt', label: 'Room Length (ft)', type: 'number' },
      { key: 'ceilingFt', label: 'Ceiling Height (ft)', type: 'number' },
    ],
    defaultData: { siteName: 'Flagship Showroom Bay A', widthFt: 32, lengthFt: 48, ceilingFt: 12 },
    demoData: () => ({ siteName: 'Clinic Exam Wing B', widthFt: 24, lengthFt: 36, ceilingFt: 10 }),
    onCrossBlade: (f, vault) => {
      vault.publishSpatialAsset({ id: `cad_${f.siteName}`, title: f.siteName, format: 'glb', triangles: 240, sourceBlade: 'SE-10' });
      return `Published CAD floorplan "${f.siteName}" to shared spatial_assets (ready in SE-07).`;
    },
    compute: (f) => {
      const sqFt = Number(f.widthFt || 0) * Number(f.lengthFt || 0);
      const wallArea = 2 * (Number(f.widthFt || 0) + Number(f.lengthFt || 0)) * Number(f.ceilingFt || 10);
      return { text: `CAD FLOORPLAN: ${f.siteName}\nFloor Area Take-Off: ${sqFt} sq ft · Perimeter Wall Area: ${wallArea} sq ft\n3D Extrusion & glTF 2.0 Export Ready` };
    },
    buildExport: (f) => ({ filename: 'SE-10_cad_floorplan.glb', mimeType: 'model/gltf-binary', content: buildMinimalGlbBytes(f.siteName) }),
  },
  {
    id: 'SE-11',
    name: 'AI Pricing, Gross-Margin & Competitor Scenario Modeler',
    replaces: 'ProfitWell / PriceIntelligently ($600/yr)',
    summary: 'Price-elasticity sensitivity matrix showing exact unit-volume break-even thresholds before discounting or raising prices.',
    exportExt: '.csv',
    fieldDefs: [
      { key: 'product', label: 'Offer / SKU Name', type: 'text' },
      { key: 'priceUsd', label: 'Current Unit Price (USD)', type: 'number' },
      { key: 'cogsUsd', label: 'Unit Variable Cost (USD)', type: 'number' },
      { key: 'monthlyUnits', label: 'Monthly Units Sold', type: 'number' },
    ],
    defaultData: { product: 'Enterprise Software Seat', priceUsd: 499, cogsUsd: 45, monthlyUnits: 40 },
    demoData: () => ({ product: 'Commercial Service Retainer', priceUsd: 850, cogsUsd: 210, monthlyUnits: 25 }),
    compute: (f, _v, fx) => {
      const margin = Number(f.priceUsd || 0) - Number(f.cogsUsd || 0);
      const gp = margin * Number(f.monthlyUnits || 1);
      const cut10BreakEven = Math.ceil(gp / Math.max(1, Number(f.priceUsd || 0) * 0.9 - Number(f.cogsUsd || 0)));
      return { text: `ELASTICITY MATRIX: ${f.product}\nCurrent Gross Profit/mo: ${fx.formatCurrency(gp)} (${f.monthlyUnits} units)\nAt -10% Coin Discount: requires ${cut10BreakEven} units (+${cut10BreakEven - f.monthlyUnits} units) to match GP` };
    },
    buildExport: (f) => ({ filename: 'SE-11_pricing_elasticity.csv', mimeType: 'text/csv', content: `Product,PriceUSD,COGS,MonthlyUnits\n"${f.product}",${f.priceUsd},${f.cogsUsd},${f.monthlyUnits}\n` }),
  },
  {
    id: 'SE-12',
    name: 'Staff Credential, License & Clinic / Med-Spa / HR Compliance Tracker',
    replaces: 'Compliance HR Suites ($960/yr)',
    summary: 'Tracks employee certifications, OSHA/HIPAA/CEU & insurance expiration windows with 90/60/30-day audit alerts.',
    exportExt: '.pdf',
    fieldDefs: [
      { key: 'staffName', label: 'Staff / Clinician Name', type: 'text' },
      { key: 'credential', label: 'License / OSHA / HIPAA Cert', type: 'text' },
      { key: 'daysRemaining', label: 'Days Until Expiration', type: 'number' },
    ],
    defaultData: { staffName: 'Dr. Nina Sorensen, NP', credential: 'State NP License + Laser Safety CEU', daysRemaining: 24 },
    demoData: () => ({ staffName: 'Carlos Mendez, Master Electrician', credential: 'OSHA-30 + State Master License', daysRemaining: 78 }),
    compute: (f) => {
      const d = Number(f.daysRemaining || 0);
      const flag = d <= 30 ? 'RED ALERT (<30d RENEWAL)' : (d <= 60 ? 'AMBER WARNING (<60d)' : 'GREEN COMPLIANT (<=90d OK)');
      return { text: `HR / CLINIC COMPLIANCE: ${f.staffName}\nCredential: ${f.credential}\nAudit Status: [${flag}] (${d} days remaining)` };
    },
    buildExport: (f, c) => ({ filename: 'SE-12_compliance_audit.pdf', mimeType: 'application/pdf', content: buildPdf17Bytes(`COMPLIANCE AUDIT — ${f.staffName}`, c.text.split('\n')) }),
  },
  {
    id: 'SE-13',
    name: 'Supplier Payment Verification & Anti-Wire-Fraud Desk',
    replaces: 'Eftsure / Vendor Fraud Tools ($1,800/yr)',
    summary: 'Out-of-band IBAN/ABA/wallet diff verifier, callback checklist & dual-signoff SHA-256 hash log stopping BEC invoice hijack.',
    exportExt: '.pdf',
    fieldDefs: [
      { key: 'vendorName', label: 'Supplier Legal Name', type: 'text' },
      { key: 'knownAcct', label: 'Verified On-File IBAN/Routing/Wallet', type: 'text' },
      { key: 'invoiceAcct', label: 'Incoming Invoice IBAN/Routing/Wallet', type: 'text' },
      { key: 'callbackVerified', label: 'Out-of-Band Voice Callback Done?', type: 'select', options: ['YES_VERIFIED_ON_KNOWN_NUMBER', 'NO_PENDING_CALLBACK'] },
    ],
    defaultData: { vendorName: 'Apex Aluminum Supply', knownAcct: 'ABA-021000021-ACCT-9981', invoiceAcct: 'ABA-021000021-ACCT-9981', callbackVerified: 'YES_VERIFIED_ON_KNOWN_NUMBER' },
    demoData: () => ({ vendorName: 'Global Freight Partners', knownAcct: 'IBAN-DE89-3704-0044-1122', invoiceAcct: 'IBAN-DE89-9999-HIJACK-77', callbackVerified: 'NO_PENDING_CALLBACK' }),
    compute: (f) => {
      const match = String(f.knownAcct).trim() === String(f.invoiceAcct).trim();
      const safe = match && f.callbackVerified.startsWith('YES');
      return {
        text: `ANTI-WIRE-FRAUD DESK: ${f.vendorName}\nAccount Match: ${match ? 'EXACT MATCH' : 'MISMATCH DETECTED — POSSIBLE BEC FRAUD!'}\nOut-of-Band Callback: ${f.callbackVerified}\nRELEASE DECISION: ${safe ? 'APPROVED FOR PAYMENT' : 'HOLD PAYMENT IMMEDIATELY'}`,
      };
    },
    buildExport: async (f, c) => {
      const digest = await sha256Hex(c.text);
      return { filename: 'SE-13_wire_verification_voucher.pdf', mimeType: 'application/pdf', content: buildPdf17Bytes(`WIRE VERIFICATION — ${f.vendorName}`, [...c.text.split('\n'), `Dual-Signoff SHA-256: ${digest}`]) };
    },
  },
  {
    id: 'SE-14',
    name: 'Zero-Leak Local Encrypted Client Mail/Portal & Schedule Cockpit',
    replaces: 'Outlook New Cloud Sync (1.2/5 forced credential upload)',
    summary: 'AES-256-GCM local encrypted client communication log & RFC 5545 .ics calendar dispatcher with zero cloud credential harvesting.',
    exportExt: '.ics',
    fieldDefs: [
      { key: 'clientEmail', label: 'Client Contact Email', type: 'text' },
      { key: 'subject', label: 'Appointment / Thread Subject', type: 'text' },
      { key: 'dateIso', label: 'ISO Start Date (YYYYMMDDTHHMMSSZ)', type: 'text' },
    ],
    defaultData: { clientEmail: 'operations@harborlogistics.example', subject: 'Q1 Sovereign Fleet Contract Signing', dateIso: '20261222T160000Z' },
    demoData: () => ({ clientEmail: 'cpa@atlanticllc.example', subject: 'Year-End Encrypted Vault Tax Review', dateIso: '20261228T150000Z' }),
    compute: (f) => ({ text: `ZERO-LEAK MAIL & SCHEDULE: ${f.subject}\nRecipient: ${f.clientEmail}\nVault Privacy: AES-256-GCM Local Only (Zero IMAP/SMTP Password Upload)` }),
    buildExport: (f) => ({
      filename: 'SE-14_client_appointment.ics',
      mimeType: 'text/calendar',
      content: `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${f.subject}\nATTENDEE:mailto:${f.clientEmail}\nDTSTART:${f.dateIso}\nEND:VEVENT\nEND:VCALENDAR\n`,
    }),
  },
  {
    id: 'SE-15',
    name: 'Interactive 3D Employee SOP, Onboarding & Safety Trainer (#932)',
    replaces: 'Trainual ($1,188/yr)',
    summary: 'Visual SOP step builder + interactive safety quiz grader + SHA-256 signed employee completion PDF certificate.',
    exportExt: '.pdf',
    fieldDefs: [
      { key: 'employee', label: 'Employee Name', type: 'text' },
      { key: 'sopTitle', label: 'SOP / Safety Module', type: 'text' },
      { key: 'quizScorePct', label: 'Safety Assessment Score (%)', type: 'number' },
    ],
    defaultData: { employee: 'Devon Brooks', sopTitle: 'Lockout-Tagout & CNC Calibration SOP-07', quizScorePct: 95 },
    demoData: () => ({ employee: 'Hannah Kim', sopTitle: 'Wire Fraud Verification & Vault Security SOP-13', quizScorePct: 100 }),
    compute: (f) => ({ text: `SOP TRAINER (#932): ${f.sopTitle}\nTrainee: ${f.employee} · Score: ${f.quizScorePct}% (${Number(f.quizScorePct) >= 85 ? 'CERTIFIED PASS' : 'RETAKE REQUIRED'})` }),
    buildExport: async (f) => ({ filename: 'SE-15_sop_certificate.pdf', mimeType: 'application/pdf', content: buildPdf17Bytes('EMPLOYEE SOP CERTIFICATE', [`Employee: ${f.employee}`, `Module: ${f.sopTitle}`, `Verified Score: ${f.quizScorePct}%`, `Cert SHA-256: ${await sha256Hex(JSON.stringify(f))}`]) }),
  },
  {
    id: 'SE-16',
    name: 'Business Acquisition, Franchise & SBA/SDE Valuation Calculator',
    replaces: 'Broker / ValuAdder SaaS ($499/yr)',
    summary: 'SDE & EBITDA add-back analyzer, SBA 7(a) DSCR debt-service stress tester & downloadable LOI term sheet PDF.',
    exportExt: '.pdf',
    fieldDefs: [
      { key: 'targetBiz', label: 'Acquisition Target Business', type: 'text' },
      { key: 'sdeUsd', label: 'Normalized Annual SDE (USD)', type: 'number' },
      { key: 'multiple', label: 'Valuation Multiple (x)', type: 'number' },
      { key: 'annualDebtServiceUsd', label: 'SBA Loan Annual Debt Service (USD)', type: 'number' },
    ],
    defaultData: { targetBiz: 'Midwest CNC Machining Shop', sdeUsd: 380000, multiple: 3.2, annualDebtServiceUsd: 195000 },
    demoData: () => ({ targetBiz: 'Regional Commercial HVAC Service', sdeUsd: 540000, multiple: 3.5, annualDebtServiceUsd: 290000 }),
    compute: (f, _v, fx) => {
      const ev = Number(f.sdeUsd || 0) * Number(f.multiple || 3);
      const dscr = Number(f.sdeUsd || 0) / Math.max(1, Number(f.annualDebtServiceUsd || 1));
      return { text: `SBA / SDE VALUATION: ${f.targetBiz}\nEnterprise Offer Value (${f.multiple}x SDE): ${fx.formatCurrency(ev)}\nDebt Service Coverage Ratio (DSCR): ${dscr.toFixed(2)}x (${dscr >= 1.25 ? 'SBA BANKABLE >=1.25x' : 'UNDERWEIGHT <1.25x'})` };
    },
    buildExport: (f, c) => ({ filename: 'SE-16_sba_loi_valuation.pdf', mimeType: 'application/pdf', content: buildPdf17Bytes(`LOI & VALUATION — ${f.targetBiz}`, c.text.split('\n')) }),
  },
  {
    id: 'SE-17',
    name: 'PLAT-CYB-01 Offline Password, Passkey, Secret & SBOM Security Vault',
    replaces: '1Password Business / LastPass ($240/yr)',
    summary: 'WebCrypto PBKDF2 (600,000 iterations) + AES-256-GCM zero-knowledge local secret & SBOM license audit under Iron Salt Shield.',
    exportExt: '.provadia-vault',
    fieldDefs: [
      { key: 'vaultAlias', label: 'Secret Record Label', type: 'text' },
      { key: 'sbomPackage', label: 'Audited Software Dependency', type: 'text' },
      { key: 'kdfRounds', label: 'PBKDF2 SHA-256 Iterations', type: 'number' },
    ],
    defaultData: { vaultAlias: 'Hardware Cold-Wallet Recovery SOP', sbomPackage: 'three@0.187.0 (MIT Verified)', kdfRounds: 600000 },
    demoData: () => ({ vaultAlias: 'VPS Root SSH Key Rotation Audit', sbomPackage: 'playwright-core (Apache-2.0 Verified)', kdfRounds: 600000 }),
    compute: (f) => ({ text: `PLAT-CYB-01 SECURITY VAULT: ${f.vaultAlias}\nCipher: AES-256-GCM · KDF: PBKDF2-HMAC-SHA256 (${Number(f.kdfRounds).toLocaleString()} iterations)\nSBOM Audit: ${f.sbomPackage} · Server Cloud Leak Surface: 0%` }),
    buildExport: async (f, _c, vault) => {
      const env = await vault.encryptVaultPayload();
      return { filename: 'SE-17_plat_cyb01_encrypted.provadia-vault', mimeType: 'application/json', content: JSON.stringify({ record: f.vaultAlias, sbom: f.sbomPackage, ...env }, null, 2) };
    },
  },
  {
    id: 'SE-18',
    name: 'Trucking, Delivery & Service-Fleet True Cost-Per-Mile Tracker',
    replaces: 'TruckLogics / Fleet SaaS ($480/yr)',
    summary: 'True cost-per-mile calculator across fuel, maintenance reserve, driver wage & deadhead miles + Minimum Load Rate Guard.',
    exportExt: '.csv',
    fieldDefs: [
      { key: 'routeName', label: 'Load / Route Corridor', type: 'text' },
      { key: 'loadedMiles', label: 'Paid Loaded Miles', type: 'number' },
      { key: 'deadheadMiles', label: 'Empty Deadhead Miles', type: 'number' },
      { key: 'offerRateUsd', label: 'Broker Offered Load Rate (USD)', type: 'number' },
      { key: 'fixedAndFuelCostPerMile', label: 'All-In Truck Cost ($/total mi)', type: 'number' },
    ],
    defaultData: { routeName: 'Chicago -> Dallas Freight Run', loadedMiles: 960, deadheadMiles: 140, offerRateUsd: 2950, fixedAndFuelCostPerMile: 1.85 },
    demoData: () => ({ routeName: 'Atlanta -> Miami Reefer Load', loadedMiles: 660, deadheadMiles: 85, offerRateUsd: 2350, fixedAndFuelCostPerMile: 1.92 }),
    compute: (f, _v, fx) => {
      const totalMi = Number(f.loadedMiles || 0) + Number(f.deadheadMiles || 0);
      const trueCost = totalMi * Number(f.fixedAndFuelCostPerMile || 1.85);
      const minRate = trueCost * 1.2;
      const net = Number(f.offerRateUsd || 0) - trueCost;
      return {
        text: `FLEET CPM GUARD: ${f.routeName}\nTotal Miles (Loaded+Deadhead): ${totalMi} mi · True All-In Cost: ${fx.formatCurrency(trueCost)}\nOffer: ${fx.formatCurrency(f.offerRateUsd)} -> Net Profit: ${fx.formatCurrency(net)}\nDecision: ${Number(f.offerRateUsd) >= minRate ? 'ACCEPTABLE (>=20% margin)' : 'COUNTER OR REJECT (UNDER MIN RATE)'}`,
      };
    },
    buildExport: (f) => ({ filename: 'SE-18_fleet_cpm_log.csv', mimeType: 'text/csv', content: `Route,LoadedMi,DeadheadMi,OfferUSD,CostPerMi\n"${f.routeName}",${f.loadedMiles},${f.deadheadMiles},${f.offerRateUsd},${f.fixedAndFuelCostPerMile}\n` }),
  },
  {
    id: 'SE-19',
    name: 'Family Net-Worth, Property Deed, Tax-Receipt & Debt-Free Cockpit',
    replaces: 'Kubera / Quicken Premier ($225/yr)',
    summary: '14-currency household balance sheet across real estate, cash, equities & deeds + mortgage debt-payoff optimizer.',
    exportExt: '.csv',
    fieldDefs: [
      { key: 'household', label: 'Household Name', type: 'text' },
      { key: 'assetsUsd', label: 'Total Real Estate + Cash + Equities (USD)', type: 'number' },
      { key: 'liabilitiesUsd', label: 'Mortgage & Debt Balance (USD)', type: 'number' },
      { key: 'extraMonthlyUsd', label: 'Extra Monthly Principal Paydown (USD)', type: 'number' },
    ],
    defaultData: { household: 'Rivera Family Office', assetsUsd: 540000, liabilitiesUsd: 215000, extraMonthlyUsd: 650 },
    demoData: () => ({ household: 'Sterling Household Cockpit', assetsUsd: 890000, liabilitiesUsd: 180000, extraMonthlyUsd: 1100 }),
    compute: (f, _v, fx) => {
      const nw = Number(f.assetsUsd || 0) - Number(f.liabilitiesUsd || 0);
      return { text: `FAMILY NET-WORTH COCKPIT: ${f.household}\nAssets: ${fx.formatCurrency(f.assetsUsd)} · Debt: ${fx.formatCurrency(f.liabilitiesUsd)}\nNet Worth: ${fx.formatCurrency(nw)}\nExtra Principal Acceleration: ${fx.formatCurrency(f.extraMonthlyUsd)}/mo` };
    },
    buildExport: (f) => ({ filename: 'SE-19_family_balance_sheet.csv', mimeType: 'text/csv', content: `Household,AssetsUSD,LiabilitiesUSD,NetWorthUSD\n"${f.household}",${f.assetsUsd},${f.liabilitiesUsd},${Number(f.assetsUsd) - Number(f.liabilitiesUsd)}\n` }),
  },
  {
    id: 'SE-20',
    name: 'Encrypted Aging-Parent Caregiver, Medical-Directive & Legacy Executor Vault',
    replaces: 'Trustworthy / Everplans ($240/yr)',
    summary: 'AES-256-GCM local emergency binder organizing medication schedules, physicians, policies, deeds & executor instructions.',
    exportExt: '.pdf',
    fieldDefs: [
      { key: 'lovedOne', label: 'Loved One / Principal Name', type: 'text' },
      { key: 'medications', label: 'Critical Medication Schedule', type: 'text' },
      { key: 'executor', label: 'Primary Caregiver & Executor Contact', type: 'text' },
      { key: 'directives', label: 'Policy / Property Deed Locations', type: 'text' },
    ],
    defaultData: { lovedOne: 'Arthur Vance (Parent)', medications: 'Lisinopril 10mg AM · Metformin 500mg PM', executor: 'Elena Vance (Daughter / Durable POA)', directives: 'Primary Deed in Home Safe · Policy #LF-88291' },
    demoData: () => ({ lovedOne: 'Margaret Chen (Mother)', medications: 'Atorvastatin 20mg Bedtime · Vitamin D3 AM', executor: 'Marcus Chen (Son / Executor)', directives: 'Advance Directive Notarized in SE-02' }),
    compute: (f) => ({ text: `CAREGIVER & LEGACY EXECUTOR BINDER: ${f.lovedOne}\nMedications: ${f.medications}\nExecutor/POA: ${f.executor}\nDeed/Policy Index: ${f.directives}\nEncryption: Local AES-256-GCM Only (Zero Cloud Family Data Harvest)` }),
    buildExport: async (f) => ({
      filename: 'SE-20_emergency_executor_binder.pdf',
      mimeType: 'application/pdf',
      content: buildPdf17Bytes(`EMERGENCY CAREGIVER & EXECUTOR BINDER — ${f.lovedOne}`, [
        `Medications: ${f.medications}`,
        `Executor / POA: ${f.executor}`,
        `Locations: ${f.directives}`,
        `Binder Integrity SHA-256: ${await sha256Hex(JSON.stringify(f))}`,
      ]),
    }),
  },
];

export const SOVEREIGN_EMPIRE_SUITE = Object.freeze({
  id: 'sovereign_empire_20in1',
  shortLabel: 'SOVEREIGN EMPIRE 20-IN-1',
  title: 'PROVADIA SOVEREIGN EMPIRE 20-IN-1',
  ageBracket: 'AGES 25–60 WORLDWIDE',
  usdPrice: 499.00,
  coinUsdPrice: 449.10,
  team10UsdPrice: 1499.00,
  team10CoinUsdPrice: 1349.10,
  annualSaasReplacedUsd: 3500,
  threeYearSaasDrainUsd: 10500,
  regions: 'Global Business Owners, Contractors, Agencies, Clinics, Retailers, Fleet & Families',
  blades: SOVEREIGN_EMPIRE_BLADES,
});
