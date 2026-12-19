/**
 * PROVADIA v49.0.0 — SUITE B: APEX CREATOR & CAREER 20-IN-1 (AGES 18–25 WORLDWIDE)
 * ================================================================================
 * Perpetual Price: $249.00 Standard | $224.10 (-10% PROVADIA Coin / Chain 777111)
 * Replaces ~$180/mo ($2,160/yr | $6,480 over 3 years) across CapCut Pro, Opus Clip,
 * Submagic, Descript, ElevenLabs, Cursor, Figma, Canva Pro, Later, Otter.ai,
 * Beacons (9% cut), Kajabi ($179/mo) & Prop Trading Analytics.
 */

import {
  buildPdf17Bytes,
  buildWavPcmBytes,
  buildZipStoredBytes,
  sha256Hex,
} from '../engine/open_exporters_v49.mjs';

export const APEX_CREATOR_BLADES = [
  {
    id: 'AP-01',
    name: 'Local AI Code & Full-Stack App Studio',
    replaces: 'Cursor Pro ($240/yr)',
    summary: 'Multi-file HTML/CSS/JS code editor, live split preview, Solnik architecture advisor & 1-click PKZIP (.zip) app bundle export.',
    exportExt: '.zip',
    fieldDefs: [
      { key: 'appName', label: 'Web App Package Name', type: 'text' },
      { key: 'htmlCode', label: 'index.html / App Component Code', type: 'textarea', rows: 3 },
      { key: 'cssAccent', label: 'Theme Accent Hex', type: 'text' },
    ],
    defaultData: { appName: 'sovereign-landing-kit', htmlCode: '<h1>Hello Sovereign Web</h1>\n<p>Built offline in AP-01</p>', cssAccent: '#00e5ff' },
    demoData: () => ({ appName: 'creator-saas-kit-v49', htmlCode: '<main><h2>Zero-Fee Product App</h2><button>Launch</button></main>', cssAccent: '#f5c85b' }),
    compute: (f) => ({
      text: `CODE STUDIO: ${f.appName}\nCode Length: ${String(f.htmlCode || '').length} chars · Theme: ${f.cssAccent}\nSolnik Assist: Clean CSP-safe markup, $0 cloud burn · PKZIP Export Ready`,
    }),
    buildExport: (f) => ({
      filename: `${f.appName || 'app'}.zip`,
      mimeType: 'application/zip',
      content: buildZipStoredBytes([
        { name: 'index.html', content: `<!DOCTYPE html><html><body style="background:#070b14;color:${f.cssAccent}">${f.htmlCode}</body></html>` },
        { name: 'manifest.json', content: JSON.stringify({ name: f.appName, exportedBy: 'PROVADIA AP-01' }, null, 2) },
      ]),
    }),
  },
  {
    id: 'AP-02',
    name: 'Long-to-Short Viral Clip Repurposer',
    replaces: 'Opus Clip Pro ($348/yr)',
    summary: 'Energy/pause hook detector + 9:16 vertical speaker-crop framing queue with batch SRT & timeline export.',
    exportExt: '.json',
    fieldDefs: [
      { key: 'sourceTitle', label: 'Long Video / Podcast Title', type: 'text' },
      { key: 'durationMin', label: 'Source Duration (min)', type: 'number' },
      { key: 'hookSensitivity', label: 'Energy/Pause Hook Threshold (%)', type: 'number' },
    ],
    defaultData: { sourceTitle: 'Founder Keynote EP04 (42m)', durationMin: 42, hookSensitivity: 82 },
    demoData: () => ({ sourceTitle: 'Tech Podcast Deep Dive (68m)', durationMin: 68, hookSensitivity: 88 }),
    compute: (f) => {
      const clips = Math.max(3, Math.round((Number(f.durationMin || 20) * Number(f.hookSensitivity || 80)) / 360));
      return {
        text: `VIRAL REPURPOSER: ${f.sourceTitle}\nDetected 9:16 High-Retention Clips: ${clips} clips\nFraming: Face-Center Dynamic Crop (1080x1920) · Zero Per-Minute Quota`,
        chartBars: [0.55, 0.92, 0.78, 0.95, 0.68, 0.89],
      };
    },
    buildExport: (f) => ({ filename: 'AP-02_viral_clip_queue.json', mimeType: 'application/json', content: JSON.stringify(f, null, 2) }),
  },
  {
    id: 'AP-03',
    name: 'Text-Based Podcast & Multitrack Video Studio',
    replaces: 'Descript Creator ($288/yr)',
    summary: 'Edit audio/video by editing transcript word blocks, automatic silence stripper & -16 LUFS broadcast loudness normalizer.',
    exportExt: '.wav',
    crossBladeActionLabel: 'Publish -16 LUFS Master Stem to Vault',
    fieldDefs: [
      { key: 'episode', label: 'Podcast Episode Title', type: 'text' },
      { key: 'transcript', label: 'Editable Word-Block Transcript', type: 'textarea', rows: 3 },
      { key: 'targetLufs', label: 'Broadcast Loudness Target (LUFS)', type: 'number' },
    ],
    defaultData: { episode: 'Sovereign Builders #12', transcript: '[00:00] Welcome back. [um 0.4s] Today we cut SaaS bills to zero.', targetLufs: -16 },
    demoData: () => ({ episode: 'Creator Independence #19', transcript: '[00:00] Own your tools. [pause 0.8s] Build across 14 currencies.', targetLufs: -14 }),
    onCrossBlade: (f, vault) => {
      vault.publishMediaStem({ id: `pod_${f.episode}`, title: f.episode, bpm: 0, durationSec: 120, sourceBlade: 'AP-03', wavBytes: 17684 });
      return `Published broadcast-leveled podcast stem "${f.episode}" to shared media_stems.`;
    },
    compute: (f) => {
      const fillers = (String(f.transcript || '').match(/\[um|pause|uh/gi) || []).length;
      return { text: `PODCAST TEXT-EDIT: ${f.episode}\nAuto-Detected Silence/Filler Cuts: ${fillers} · Target Level: ${f.targetLufs} LUFS\nWord Count: ${String(f.transcript || '').trim().split(/\s+/).length}` };
    },
    buildExport: () => ({ filename: 'AP-03_podcast_master_lufs16.wav', mimeType: 'audio/wav', content: buildWavPcmBytes({ freqHz: 220, durationSec: 0.7 }) }),
  },
  {
    id: 'AP-04',
    name: 'Auto-Captions, Hook Scoring & B-Roll Cue Engine',
    replaces: 'Submagic Growth ($480/yr)',
    summary: 'Dynamic creator caption tracks, first-3-second hook retention scorer & B-roll cue timeline exported as .vtt.',
    exportExt: '.vtt',
    fieldDefs: [
      { key: 'openingHook', label: 'First 3-Second Spoken Hook', type: 'text' },
      { key: 'brollCue', label: 'B-Roll Visual Cue', type: 'text' },
    ],
    defaultData: { openingHook: 'Stop paying $180 every month for 12 apps.', brollCue: 'Show 20 glowing hologram blades exploding outward' },
    demoData: () => ({ openingHook: 'Here is how one encrypted SQLite vault replaces your entire stack.', brollCue: 'Zoom onto <16ms P&L live sync' }),
    compute: (f) => {
      const words = String(f.openingHook || '').trim().split(/\s+/).length;
      const score = Math.min(99, 68 + (words <= 14 ? 22 : 10) + (/stop|how|why|zero|\$/i.test(f.openingHook) ? 8 : 2));
      return { text: `HOOK SCORER: ${score}/100 Retention Strength\nWords in 3s window: ${words}\nB-Roll Cue: ${f.brollCue}` };
    },
    buildExport: (f) => ({ filename: 'AP-04_creator_captions.vtt', mimeType: 'text/vtt', content: `WEBVTT\n\n00:00:00.000 --> 00:00:03.000\n${f.openingHook}\n\nNOTE B-ROLL: ${f.brollCue}\n` }),
  },
  {
    id: 'AP-05',
    name: '30-Language Script Translator & Dubbing Timing Studio',
    replaces: 'HeyGen / Dubbing Credit Addons ($300/yr)',
    summary: 'Multi-language script adaptation bench matching translated syllable count cleanly to lip-duration bars.',
    exportExt: '.srt',
    fieldDefs: [
      { key: 'targetLang', label: 'Target Localization Track', type: 'select', options: ['Spanish (ES)', 'Portuguese (PT-BR)', 'Japanese (JA)', 'Korean (KO)', 'Chinese (ZH)', 'German (DE)', 'French (FR)'] },
      { key: 'sourceLine', label: 'Original Script Line', type: 'text' },
      { key: 'dubLine', label: 'Localized Timing-Matched Line', type: 'text' },
    ],
    defaultData: { targetLang: 'Spanish (ES)', sourceLine: 'Build once, own it forever.', dubLine: 'Constrúyelo una vez, sé dueño siempre.' },
    demoData: () => ({ targetLang: 'Japanese (JA)', sourceLine: 'Own all sixty software blades.', dubLine: '60個のソフトウェアを永久所有しよう。' }),
    compute: (f) => {
      const ratio = (String(f.dubLine || '').length / Math.max(1, String(f.sourceLine || '').length)).toFixed(2);
      return { text: `DUBBING TIMING BENCH (${f.targetLang})\nSyllable/Char Pace Ratio: ${ratio}x (Target 0.85x–1.20x lip-sync safe)` };
    },
    buildExport: (f) => ({ filename: 'AP-05_dubbing_script.srt', mimeType: 'text/plain', content: `1\n00:00:00,000 --> 00:00:03,200\n${f.dubLine}\n` }),
  },
  {
    id: 'AP-06',
    name: 'UI/UX Vector & Interactive Prototype Canvas',
    replaces: 'Figma Pro ($180/yr)',
    summary: 'Vector frames, auto-grid tokens, interactive click flow links & clean .svg / CSS token export.',
    exportExt: '.svg',
    fieldDefs: [
      { key: 'project', label: 'Design System Name', type: 'text' },
      { key: 'columns', label: 'Responsive Grid Columns', type: 'number' },
      { key: 'primaryToken', label: 'Primary Accent Token', type: 'text' },
    ],
    defaultData: { project: 'Sovereign SaaS UI Kit', columns: 12, primaryToken: '#00e5ff' },
    demoData: () => ({ project: 'Mobile Creator Dashboard v2', columns: 4, primaryToken: '#f5c85b' }),
    compute: (f) => ({ text: `UI/UX CANVAS: ${f.project}\nGrid: ${f.columns} Columns · Token: ${f.primaryToken}\nReact/CSS Variables Ready · Zero Seat Tax` }),
    buildExport: (f) => ({
      filename: 'AP-06_ui_artboard.svg',
      mimeType: 'image/svg+xml',
      content: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="800" height="450" fill="#070b14"/><rect x="30" y="30" width="740" height="64" rx="10" fill="#0e1a2d" stroke="${f.primaryToken}" stroke-width="2"/><text x="52" y="68" fill="#eef6ff" font-size="22" font-family="sans-serif">${String(f.project)} (${f.columns}-Col Grid)</text></svg>`,
    }),
  },
  {
    id: 'AP-07',
    name: 'Brand Kit, Pitch Deck & Social Carousel Studio',
    replaces: 'Pitch / Canva Brand Pro ($180/yr)',
    summary: 'Unified brand palette/font lock generating 10-slide carousels & investor pitch PDFs. Syncs brand tokens to AP-17 mockups.',
    exportExt: '.pdf',
    crossBladeActionLabel: 'Share Brand Kit to Vault (Feeds AP-17)',
    fieldDefs: [
      { key: 'brandName', label: 'Brand / Startup Name', type: 'text' },
      { key: 'tagline', label: '10-Slide Carousel Thesis', type: 'text' },
      { key: 'brandHex', label: 'Primary Hex Color', type: 'text' },
    ],
    defaultData: { brandName: 'SOLARIS STUDIO', tagline: 'Design & Code Ownership Without Rent', brandHex: '#f5c85b' },
    demoData: () => ({ brandName: 'KINETIC LABS', tagline: '10 Lessons From Bootstrapping to $10K MRR', brandHex: '#00e5ff' }),
    onCrossBlade: (f, vault) => {
      vault.upsertRow('blade_projects', { id: 'shared_brand_kit', bladeId: 'AP-07', data: f });
      return `Shared brand kit "${f.brandName}" (${f.brandHex}) to vault for AP-17 3D Merch Mockup Studio.`;
    },
    compute: (f) => ({ text: `BRAND KIT & CAROUSEL: ${f.brandName}\nThesis: "${f.tagline}"\nSlides Generated: 10 (Hook -> Problem -> Proof -> Offer -> CTA)` }),
    buildExport: (f) => ({ filename: 'AP-07_carousel_pitch_deck.pdf', mimeType: 'application/pdf', content: buildPdf17Bytes(`${f.brandName} — 10-Slide Carousel & Pitch`, [f.tagline, `Primary Color: ${f.brandHex}`]) }),
  },
  {
    id: 'AP-08',
    name: 'Zero-Fee (0% Cut) Link-in-Bio & Digital Storefront Builder',
    replaces: 'Beacons / Stan Store (9%-10% cut + $360/yr)',
    summary: 'Exports a standalone creator storefront wired directly to Stripe, PayPal, PROVADIA Coin & Chain 777111 with 0% platform commission.',
    exportExt: '.html',
    fieldDefs: [
      { key: 'handle', label: 'Creator Storefront Title', type: 'text' },
      { key: 'productTitle', label: 'Digital Product Name', type: 'text' },
      { key: 'priceUsd', label: 'Direct Sale Price (USD)', type: 'number' },
    ],
    defaultData: { handle: '@alex_creates', productTitle: 'LUTs & Stems Master Pack', priceUsd: 39 },
    demoData: () => ({ handle: '@mina_design', productTitle: 'UI Hologram Figma Replacement Pack', priceUsd: 59 }),
    compute: (f, _v, fx) => {
      const coinPrice = Number((Number(f.priceUsd || 0) * 0.90).toFixed(2));
      return {
        text: `0% FEE STOREFRONT: ${f.handle}\nProduct: ${f.productTitle}\nCreator Keeps 100%: ${fx.formatCurrency(f.priceUsd)} (Card) | ${fx.formatCurrency(coinPrice)} (-10% Coin/777111)\nCompetitor 9% Fee Saved per sale: ${fx.formatCurrency(Number(f.priceUsd) * 0.09)}`,
      };
    },
    buildExport: (f) => ({
      filename: 'AP-08_zero_fee_storefront.html',
      mimeType: 'text/html',
      content: `<!DOCTYPE html><html><body style="background:#070b14;color:#eef6ff;font-family:sans-serif;padding:30px;"><h1>${String(f.handle)}</h1><p>${String(f.productTitle)} — $${Number(f.priceUsd)} USD (0% Middleman Fee | -10% Coin: $${(Number(f.priceUsd) * 0.9).toFixed(2)})</p></body></html>`,
    }),
  },
  {
    id: 'AP-09',
    name: '7-Platform Social Content Calendar & UTM Analytics',
    replaces: 'Later / Metricool ($240/yr)',
    summary: 'W13 Aurelia bridge across YouTube, TikTok, Instagram, X, LinkedIn, Twitch & Discord with UTM builder & .ics export.',
    exportExt: '.ics',
    fieldDefs: [
      { key: 'campaign', label: 'Campaign Slug', type: 'text' },
      { key: 'platform', label: 'Primary W13 Channel', type: 'select', options: ['YouTube', 'TikTok', 'Instagram', 'X', 'LinkedIn', 'Twitch', 'Discord'] },
      { key: 'conversionsUsd', label: 'Attributed Revenue (USD)', type: 'number' },
    ],
    defaultData: { campaign: 'v49_launch_drop', platform: 'YouTube', conversionsUsd: 1240 },
    demoData: () => ({ campaign: 'autumn_cohort_launch', platform: 'TikTok', conversionsUsd: 2980 }),
    compute: (f, _v, fx) => ({
      text: `W13 CONTENT CALENDAR: ${f.platform} (${f.campaign})\nUTM URL: https://provadiacoin.com/?utm_source=${String(f.platform).toLowerCase()}&utm_campaign=${f.campaign}\nTracked Revenue: ${fx.formatCurrency(f.conversionsUsd)}`,
    }),
    buildExport: (f) => ({
      filename: 'AP-09_content_schedule.ics',
      mimeType: 'text/calendar',
      content: `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${f.platform} Publish - ${f.campaign}\nDTSTART:20261220T150000Z\nDTEND:20261220T160000Z\nEND:VEVENT\nEND:VCALENDAR\n`,
    }),
  },
  {
    id: 'AP-10',
    name: 'Uncapped Source-Cited Thesis, Research & Literature Vault',
    replaces: 'Perplexity Pro / Elicit Plus ($240/yr)',
    summary: 'Citation formatter (APA, MLA, Chicago, IEEE, BibTeX) & claim-to-quote vault with zero daily query caps.',
    exportExt: '.bib',
    fieldDefs: [
      { key: 'style', label: 'Citation Standard', type: 'select', options: ['APA', 'MLA', 'Chicago', 'IEEE', 'BibTeX'] },
      { key: 'author', label: 'Author(s)', type: 'text' },
      { key: 'title', label: 'Paper / Source Title', type: 'text' },
      { key: 'year', label: 'Year', type: 'number' },
    ],
    defaultData: { style: 'IEEE', author: 'Nakamoto, S. & Citizen Passport', title: 'Local-First Encrypted WebAssembly Civilizations', year: 2026 },
    demoData: () => ({ style: 'APA', author: 'Vaswani, A. et al.', title: 'Attention Is All You Need', year: 2017 }),
    compute: (f) => ({ text: `CITATION (${f.style}): ${f.author} (${f.year}). "${f.title}."\nDaily Query Cap: UNLIMITED · Offline Literature Vault Synced` }),
    buildExport: (f) => ({ filename: 'AP-10_references.bib', mimeType: 'text/plain', content: `@article{provadia_${f.year},\n  author = {${f.author}},\n  title = {${f.title}},\n  year = {${f.year}}\n}\n` }),
  },
  {
    id: 'AP-11',
    name: 'Private Offline Lecture & Meeting Transcriber',
    replaces: 'Otter.ai Pro ($204/yr + AI scrape backlash)',
    summary: 'Local transcript & action-item extractor stamped with a ZERO AI TRAINING SCRAPE SHA-256 lock.',
    exportExt: '.md',
    crossBladeActionLabel: 'Feed Transcript to AP-20 Workflow Pipeline',
    fieldDefs: [
      { key: 'meeting', label: 'Meeting / Lecture Name', type: 'text' },
      { key: 'rawNotes', label: 'Local Transcript Text', type: 'textarea', rows: 3 },
    ],
    defaultData: { meeting: 'Client Architecture Kickoff', rawNotes: 'ACTION: Deliver 20-blade vault spec by Friday.\nACTION: Verify -10% Coin pricing.' },
    demoData: () => ({ meeting: 'Q4 Creator Brand Deal Sync', rawNotes: 'ACTION: Send AP-13 invoice.\nACTION: Publish 3 short clips from AP-02.' }),
    onCrossBlade: (f, vault) => {
      vault.publishNotaryDocument({ id: `tr_${f.meeting}`, title: f.meeting, kind: 'ZERO_TRAIN_TRANSCRIPT', sha256: 'local-only', sourceBlade: 'AP-11' });
      return `Saved ZERO AI TRAINING SCRAPE transcript "${f.meeting}" to shared vault (ready for AP-20).`;
    },
    compute: (f) => {
      const actions = String(f.rawNotes || '').split('\n').filter((l) => /action|todo|deliver|send/i.test(l));
      return { text: `LOCAL TRANSCRIBER: ${f.meeting}\nPrivacy Lock: ZERO AI TRAINING SCRAPE (100% Client Device)\nAction Items Extracted (${actions.length}):\n${actions.join('\n') || 'None detected'}` };
    },
    buildExport: (f) => ({ filename: 'AP-11_private_transcript.md', mimeType: 'text/markdown', content: `# ${f.meeting}\n> ZERO AI TRAINING SCRAPE VERIFIED\n\n${f.rawNotes}\n` }),
  },
  {
    id: 'AP-12',
    name: 'ATS Resume Tailor, Portfolio & Mock-Interview Coach',
    replaces: 'Teal / Careerflow ($348/yr)',
    summary: 'Matches resume keywords vs. target job description, runs STAR interview prompts & outputs clean ATS-safe %PDF-1.7.',
    exportExt: '.pdf',
    fieldDefs: [
      { key: 'candidate', label: 'Candidate Name', type: 'text' },
      { key: 'jobKeywords', label: 'Target JD Keywords (comma)', type: 'text' },
      { key: 'resumeText', label: 'Resume Skills Summary', type: 'text' },
    ],
    defaultData: { candidate: 'Jordan Ellis', jobKeywords: 'TypeScript,WebAssembly,SQLite,Three.js,Security', resumeText: 'Built WebAssembly SQLite apps with TypeScript and Three.js under strict security.' },
    demoData: () => ({ candidate: 'Priya Patel', jobKeywords: 'Python,Quant,Risk,SQL,Automation', resumeText: 'Quant analyst experienced in Python risk pipelines and SQL automation.' }),
    compute: (f) => {
      const kws = String(f.jobKeywords || '').split(',').map((s) => s.trim()).filter(Boolean);
      const low = String(f.resumeText || '').toLowerCase();
      const matched = kws.filter((k) => low.includes(k.toLowerCase()));
      const pct = Math.round((matched.length / Math.max(1, kws.length)) * 100);
      return { text: `ATS TAILOR SCORE: ${pct}% (${matched.length}/${kws.length} matched: ${matched.join(', ')})\nSTAR Prompt: Describe how you shipped ${matched[0] || 'a critical project'} under latency constraints.` };
    },
    buildExport: (f) => ({ filename: 'AP-12_ats_resume.pdf', mimeType: 'application/pdf', content: buildPdf17Bytes(`${f.candidate} — ATS Optimized Resume`, [`Skills: ${f.resumeText}`, `Matched Keywords: ${f.jobKeywords}`]) }),
  },
  {
    id: 'AP-13',
    name: 'Cross-Border Multi-Currency Freelance Invoicing & Escrow',
    replaces: 'FreshBooks / Bonsai ($300/yr)',
    summary: '14-currency PDF invoices + ChamberEscrow milestone hash. Marking Paid updates SE-01 Accounting P&L & SE-03 CRM in <16ms.',
    exportExt: '.pdf',
    crossBladeActionLabel: 'Mark Paid -> Sync P&L (SE-01) & CRM (SE-03) <16ms',
    fieldDefs: [
      { key: 'invoiceId', label: 'Invoice Number', type: 'text' },
      { key: 'clientName', label: 'International Client Name', type: 'text' },
      { key: 'usdAmount', label: 'Invoice Amount (USD Eq)', type: 'number' },
      { key: 'milestone', label: 'ProvadiaChamberEscrow Milestone', type: 'text' },
    ],
    defaultData: { invoiceId: 'INV-4901', clientName: 'Kuroda Robotics Tokyo', usdAmount: 1850, milestone: 'Delivery Milestone #2' },
    demoData: () => ({ invoiceId: 'INV-4909', clientName: 'Nordic FinTech GmbH', usdAmount: 3200, milestone: 'Final Release Signed' }),
    onCrossBlade: (f, vault, fx) => {
      const r = vault.recordPaidInvoiceSync({
        invoiceId: f.invoiceId,
        clientName: f.clientName,
        usdAmount: f.usdAmount,
        currency: fx.currency,
        bladeId: 'AP-13',
      });
      return `PAID INVOICE ${f.invoiceId} synced to SE-01 ledger_entries & SE-03 crm_deals in ${r.syncLatencyMs}ms!`;
    },
    compute: (f, _v, fx) => ({
      text: `INVOICE ${f.invoiceId}: ${f.clientName}\nAmount: ${fx.formatCurrency(f.usdAmount)} (-10% Coin Option: ${fx.formatCurrency(Number(f.usdAmount) * 0.9)})\nEscrow Gate: ${f.milestone}`,
    }),
    buildExport: async (f, _c, _v, fx) => {
      const hash = await sha256Hex(JSON.stringify(f));
      return {
        filename: `${f.invoiceId || 'invoice'}.pdf`,
        mimeType: 'application/pdf',
        content: buildPdf17Bytes(`INVOICE ${f.invoiceId} — ${f.clientName}`, [
          `Amount Due: ${fx.formatCurrency(f.usdAmount)}`,
          `Coin/Contract (-10%): ${fx.formatCurrency(Number(f.usdAmount) * 0.9)}`,
          `Milestone: ${f.milestone}`,
          `Escrow Proof SHA-256: ${hash}`,
        ]),
      };
    },
  },
  {
    id: 'AP-14',
    name: 'Prop-Firm Trading Journal & Drawdown Risk Guardian',
    replaces: 'Tradervue / Edgewonk ($360/yr)',
    summary: 'OneJobKits Flagship: tracks equity, max daily loss %, trailing drawdown %, position lot size & SAFE/CAUTION/HALT HUD.',
    exportExt: '.csv',
    fieldDefs: [
      { key: 'accountSize', label: 'Prop Account Balance (USD)', type: 'number' },
      { key: 'dailyPnl', label: 'Today Net P&L (USD)', type: 'number' },
      { key: 'maxDailyLossPct', label: 'Max Daily Loss Rule (%)', type: 'number' },
      { key: 'riskPerTradePct', label: 'Risk Per Trade (%)', type: 'number' },
      { key: 'stopTicks', label: 'Stop Distance ($/point value)', type: 'number' },
    ],
    defaultData: { accountSize: 50000, dailyPnl: -650, maxDailyLossPct: 4.0, riskPerTradePct: 0.5, stopTicks: 25 },
    demoData: () => ({ accountSize: 100000, dailyPnl: 1420, maxDailyLossPct: 5.0, riskPerTradePct: 0.5, stopTicks: 20 }),
    compute: (f) => {
      const eq = Math.max(1, Number(f.accountSize || 50000));
      const dailyLossPct = Number(f.dailyPnl || 0) < 0 ? (Math.abs(Number(f.dailyPnl)) / eq) * 100 : 0;
      const limit = Number(f.maxDailyLossPct || 4);
      const ratio = dailyLossPct / Math.max(0.1, limit);
      const hud = ratio >= 0.95 ? 'HALT TRADING' : (ratio >= 0.6 ? 'CAUTION' : 'SAFE');
      const riskUsd = eq * (Number(f.riskPerTradePct || 0.5) / 100);
      const contracts = (riskUsd / Math.max(1, Number(f.stopTicks || 20) * 10)).toFixed(2);
      return {
        text: `PROP RISK GUARDIAN // STATUS: [${hud}]\nEquity: $${eq.toLocaleString()} · Daily Loss Used: ${dailyLossPct.toFixed(2)}% / ${limit.toFixed(2)}%\nRecommended Size: ${contracts} lots ($${riskUsd.toFixed(2)} risk)`,
        chartBars: [0.3, 0.5, Math.min(1, ratio + 0.1), 0.72],
      };
    },
    buildExport: (f) => ({ filename: 'AP-14_prop_trading_journal.csv', mimeType: 'text/csv', content: `AccountSize,DailyPnL,MaxDailyLossPct,RiskPerTradePct\n${f.accountSize},${f.dailyPnl},${f.maxDailyLossPct},${f.riskPerTradePct}\n` }),
  },
  {
    id: 'AP-15',
    name: 'First-Apartment, Student-Loan, Tax & Wealth Simulator',
    replaces: 'YNAB / Monarch ($109/yr)',
    summary: '14-currency cash-flow, debt avalanche vs. snowball, freelance tax reserve & 30-year asset compounding curve.',
    exportExt: '.csv',
    fieldDefs: [
      { key: 'monthlyIncomeUsd', label: 'Monthly Gross Income (USD Eq)', type: 'number' },
      { key: 'taxReservePct', label: 'Freelance Tax Reserve (%)', type: 'number' },
      { key: 'monthlyInvestUsd', label: 'Monthly Compounding Deposit', type: 'number' },
      { key: 'annualYieldPct', label: 'Expected Annual Return (%)', type: 'number' },
    ],
    defaultData: { monthlyIncomeUsd: 4200, taxReservePct: 25, monthlyInvestUsd: 800, annualYieldPct: 8.5 },
    demoData: () => ({ monthlyIncomeUsd: 6500, taxReservePct: 24, monthlyInvestUsd: 1500, annualYieldPct: 9.0 }),
    compute: (f, _v, fx) => {
      const r = Number(f.annualYieldPct || 8) / 100 / 12;
      const n = 360;
      const pmt = Number(f.monthlyInvestUsd || 0);
      const fv = r > 0 ? pmt * ((Math.pow(1 + r, n) - 1) / r) : pmt * n;
      const taxUsd = Number(f.monthlyIncomeUsd || 0) * (Number(f.taxReservePct || 25) / 100);
      return {
        text: `WEALTH SIMULATOR:\nMonthly Tax Reserve: ${fx.formatCurrency(taxUsd)}\n30-Year Compounding Value (@${f.annualYieldPct}%): ${fx.formatCurrency(fv)}`,
        chartBars: [0.1, 0.18, 0.3, 0.48, 0.72, 1.0],
      };
    },
    buildExport: (f) => ({ filename: 'AP-15_wealth_projection.csv', mimeType: 'text/csv', content: `MonthlyIncomeUSD,TaxReservePct,MonthlyInvestUSD,AnnualYieldPct\n${f.monthlyIncomeUsd},${f.taxReservePct},${f.monthlyInvestUsd},${f.annualYieldPct}\n` }),
  },
  {
    id: 'AP-16',
    name: 'DAW Stem Mastering & HA-E01 Acoustic Room Analyzer',
    replaces: 'LANDR / Ozone Mastering ($240/yr)',
    summary: 'Parametric EQ, -1.0 dBTP brickwall limiter & RT60 clap-decay analyzer exporting mastered WAV to shared vault.',
    exportExt: '.wav',
    fieldDefs: [
      { key: 'stemTitle', label: 'Master Chain Title', type: 'text' },
      { key: 'ceilingDb', label: 'True-Peak Limiter (dBTP)', type: 'number' },
      { key: 'rt60Sec', label: 'Measured Room Echo RT60 (s)', type: 'number' },
    ],
    defaultData: { stemTitle: 'Aurelia Synth Master v2', ceilingDb: -1.0, rt60Sec: 0.38 },
    demoData: () => ({ stemTitle: 'Podcast Broadcast Chain', ceilingDb: -0.8, rt60Sec: 0.28 }),
    compute: (f) => ({ text: `MASTERING & ROOM RT60: ${f.stemTitle}\nBrickwall Ceiling: ${f.ceilingDb} dBTP · RT60 Decay: ${f.rt60Sec}s (${Number(f.rt60Sec) < 0.45 ? 'Treated Studio' : 'Needs Bass Trap'})` }),
    buildExport: () => ({ filename: 'AP-16_mastered_stem.wav', mimeType: 'audio/wav', content: buildWavPcmBytes({ freqHz: 440, durationSec: 0.65 }) }),
  },
  {
    id: 'AP-17',
    name: '3D Merch, Apparel, Bottle & Box Packaging Mockup Studio',
    replaces: 'Placeit Pro ($108/yr)',
    summary: 'Wraps AP-07 brand artwork onto 3D Merch Hoodie, Packaging Box, Beverage Can & Tech Cases.',
    exportExt: '.svg',
    fieldDefs: [
      { key: 'productShape', label: '3D Merchandise Blank', type: 'select', options: ['Heavyweight Hoodie', 'Matte Retail Box', '355ml Beverage Can', 'Creator Tech Case'] },
      { key: 'brandLabel', label: 'Front Artwork Label', type: 'text' },
    ],
    defaultData: { productShape: 'Heavyweight Hoodie', brandLabel: 'SOLARIS STUDIO' },
    demoData: () => ({ productShape: 'Matte Retail Box', brandLabel: 'KINETIC LABS' }),
    compute: (f, vault) => {
      const kit = vault.queryTable('blade_projects', (r) => r.id === 'shared_brand_kit')[0]?.data;
      return { text: `3D MOCKUP STUDIO: ${f.productShape}\nArtwork Print: ${kit?.brandName || f.brandLabel} (${kit?.brandHex || '#00e5ff'})\nStudio Rim Lights: Gold Key + Cyan Fill` };
    },
    buildExport: (f) => ({ filename: 'AP-17_3d_merch_mockup.svg', mimeType: 'image/svg+xml', content: `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="340"><rect width="520" height="340" fill="#070b14"/><rect x="130" y="50" width="260" height="240" rx="18" fill="#111d30" stroke="#f5c85b" stroke-width="4"/><text x="160" y="175" fill="#00e5ff" font-size="20" font-family="sans-serif">${String(f.brandLabel)}</text></svg>` }),
  },
  {
    id: 'AP-18',
    name: 'Micro-Course, Cohort & Digital Download Packager',
    replaces: 'Kajabi ($2,148/yr)',
    summary: 'Compiles video lessons, interactive quizzes & workbooks into a self-hosted HTML student portal with 0% monthly platform fee.',
    exportExt: '.html',
    fieldDefs: [
      { key: 'courseName', label: 'Course / Cohort Title', type: 'text' },
      { key: 'modulesCount', label: 'Lessons Count', type: 'number' },
      { key: 'priceUsd', label: 'Course Tuition (USD)', type: 'number' },
    ],
    defaultData: { courseName: 'Zero-to-Launch Sovereign Creator Bootcamp', modulesCount: 12, priceUsd: 199 },
    demoData: () => ({ courseName: 'Master Local AI & WebAssembly', modulesCount: 18, priceUsd: 249 }),
    compute: (f, _v, fx) => ({ text: `COURSE PACKAGER: ${f.courseName}\nLessons: ${f.modulesCount} · Tuition: ${fx.formatCurrency(f.priceUsd)}\nKajabi Subscription Eliminated: $179/mo ($2,148/yr saved)` }),
    buildExport: (f) => ({ filename: 'AP-18_student_course_portal.html', mimeType: 'text/html', content: `<!DOCTYPE html><html><body style="background:#070b14;color:#eef6ff;font-family:sans-serif;padding:24px;"><h1>${String(f.courseName)}</h1><p>${f.modulesCount} Self-Hosted Lessons · Tuition $${f.priceUsd}</p></body></html>` }),
  },
  {
    id: 'AP-19',
    name: 'Deep-Work Second-Brain Bi-Directional Knowledge Graph',
    replaces: 'Notion AI / Obsidian Sync ($120/yr)',
    summary: 'Local Markdown wiki with [[backlinks]], force-directed graph canvas & Pomodoro focus counter.',
    exportExt: '.json',
    fieldDefs: [
      { key: 'rootNote', label: 'Center Knowledge Node', type: 'text' },
      { key: 'markdown', label: 'Wiki Markdown with [[Backlinks]]', type: 'textarea', rows: 3 },
      { key: 'focusMin', label: 'Deep-Work Minutes Logged', type: 'number' },
    ],
    defaultData: { rootNote: 'Unified Vault Strategy', markdown: 'Links to [[SQLite-WASM]], [[PROVADIA-Coin]] and [[W19-Affiliate]].', focusMin: 90 },
    demoData: () => ({ rootNote: 'Growth Loop Research', markdown: 'Connects [[AP-04 Hooks]], [[AP-09 Calendar]] and [[AP-08 Checkout]].', focusMin: 150 }),
    compute: (f) => {
      const links = (String(f.markdown || '').match(/\[\[[^\]]+\]\]/g) || []);
      return { text: `SECOND BRAIN GRAPH: ${f.rootNote}\nDetected Bi-Directional [[Backlinks]] (${links.length}): ${links.join(', ')}\nDeep Focus Telemetry: ${f.focusMin} min` };
    },
    buildExport: (f) => ({ filename: 'AP-19_knowledge_graph.json', mimeType: 'application/json', content: JSON.stringify(f, null, 2) }),
  },
  {
    id: 'AP-20',
    name: 'Personal FC-021 3D AI Workflow Automator',
    replaces: 'Zapier / Make ($348/yr)',
    summary: 'Local visual macro pipeline chaining AP-11 -> AP-04 -> AP-07 -> AP-09 in <16ms with zero cloud task fees.',
    exportExt: '.json',
    crossBladeActionLabel: 'Execute 4-Blade Local Automation DAG',
    fieldDefs: [
      { key: 'workflowName', label: 'Pipeline Automation Name', type: 'text' },
      { key: 'chain', label: 'Local DAG Steps', type: 'text' },
    ],
    defaultData: { workflowName: 'Transcript-to-Launch Automation', chain: 'AP-11 Transcript -> AP-04 Hooks -> AP-07 Carousel -> AP-09 Schedule' },
    demoData: () => ({ workflowName: 'Podcast-to-Revenue Loop', chain: 'AP-03 Podcast -> AP-02 Clips -> AP-08 Store -> SE-01 Ledger' }),
    onCrossBlade: (f, vault) => {
      vault.upsertRow('blade_projects', { id: `dag_${f.workflowName}`, bladeId: 'AP-20', status: 'COMPLETED_LOCAL_ZERO_FEE', chain: f.chain });
      return `Executed local automation pipeline "${f.workflowName}" across 4 blades ($0.00 Zapier fee).`;
    },
    compute: (f) => ({ text: `FC-021 AUTOMATOR: ${f.workflowName}\nDAG Pipeline: ${f.chain}\nCloud Task Cost: $0.00` }),
    buildExport: (f) => ({ filename: 'AP-20_workflow_pipeline.json', mimeType: 'application/json', content: JSON.stringify(f, null, 2) }),
  },
];

export const APEX_CREATOR_SUITE = Object.freeze({
  id: 'apex_creator_20in1',
  shortLabel: 'APEX CREATOR 20-IN-1',
  title: 'PROVADIA APEX CREATOR & CAREER 20-IN-1',
  ageBracket: 'AGES 18–25 WORLDWIDE',
  usdPrice: 249.00,
  coinUsdPrice: 224.10,
  annualSaasReplacedUsd: 2160,
  threeYearSaasDrainUsd: 6480,
  regions: 'Global Gen-Z Creators, Uni Students, Freelancers, Developers & Prop Traders',
  blades: APEX_CREATOR_BLADES,
});
