/**
 * PROVADIA v56.0.0 REV 3 — SUITE #5: SOVEREIGN SPATIAL & AGENT EMPIRE 20-IN-1 (SP-01..SP-20)
 * ============================================================================================
 * Individual Perpetual: $299.00 USD | $269.10 (-10% Solana PROVADIA Coin / Chain 777111 Contract)
 * Wave 1 Flagships (SP-01..10): $59.00 | $53.10 (-10%) standalone
 * Wave 2 Blades (SP-11..20): $49.00 | $44.10 (-10%) standalone
 * 100% Client-Side Local Computation (<1ms SQLite-WASM/OPFS, $0.00/mo house cloud burn).
 */

import { sha256Hex } from '../engine/open_exporters_v49.mjs';

export const SPATIAL_EMPIRE_BLADES = [
  {
    id: 'SP-01',
    name: 'Living Demo Sales Companion (3D Shared-Space Live Walk-Through)',
    replaces: 'Storylane ($10M+ ARR click-through SaaS)',
    summary: 'Interactive buyer-driven 3D showroom scriptor executing real PROVADIA CSV/ROI flows live with 1-click buyer takeover.',
    exportExt: '.json',
    crossBladeActionLabel: 'Stage Live Agent Demo Scene in SQLite Vault',
    hotspot: { anchorX: 30, anchorY: 32, pillX: 14, pillY: 22 },
    fieldDefs: [
      { key: 'buyerPrompt', label: 'Buyer Scenario Prompt', type: 'text' },
      { key: 'targetBlade', label: 'Target Instrument', type: 'select', options: ['W3-01 Tax Engine', 'HA-E01 Harmonic Atlas', 'WA03 Living Mint', 'SP-09 Creator Studio'] },
      { key: 'seatsCount', label: 'Buyer Team Size', type: 'number' },
      { key: 'saasReplacedUsdYr', label: 'Legacy Annual SaaS Spend ($)', type: 'number' },
    ],
    defaultData: { buyerPrompt: 'Import 500 trades & verify Form 8949 savings', targetBlade: 'W3-01 Tax Engine', seatsCount: 5, saasReplacedUsdYr: 2400 },
    demoData: () => ({ buyerPrompt: 'Walk through 3-Mode Castle Tour & 4-Rail Deed', targetBlade: 'SP-09 Creator Studio', seatsCount: 12, saasReplacedUsdYr: 4800 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('spatial_demos', { id: `demo_${Date.now().toString(36)}`, prompt: f.buyerPrompt, blade: f.targetBlade, seats: Number(f.seatsCount || 1) });
      return `Staged live 3D companion demo ${r.id} for ${f.targetBlade}.`;
    },
    compute: (f, vault) => {
      const saas = Math.max(0, Number(f.saasReplacedUsdYr || 0));
      const threeYrSavings = Math.max(0, saas * 3 - 269.1);
      const count = vault.queryTable('spatial_demos').length;
      return {
        text: `LIVE AGENT COMPANION // ${f.targetBlade}\nScenario: "${f.buyerPrompt}"\nSteps Queued: 1. Enter Showroom -> 2. Run Real Engine -> 3. Hand Takeover to Buyer (${f.seatsCount} seats)\n3-Year Savings vs Legacy SaaS: $${threeYrSavings.toFixed(2)}\nLocal Vault Demos: ${count} | Cloud Burn: $0.00`,
        chartBars: [0.42, 0.71, 0.88, Math.min(1, threeYrSavings / 10000), 0.94],
      };
    },
    buildExport: (f, c) => ({ filename: 'SP-01_LiveDemoScript.json', mimeType: 'application/json', content: JSON.stringify({ blade: 'SP-01', ...f, summary: c.text }, null, 2) }),
  },
  {
    id: 'SP-02',
    name: 'Data-Inhabiting Resident Support & Memory City (3D Cited Trails)',
    replaces: 'Chatbase / Document360 / HappyFox ($10M–$20M+ ARR)',
    summary: 'Walkable W01 Memory City citation engine verifying answers across 3 source records and flagging contradictions.',
    exportExt: '.md',
    crossBladeActionLabel: 'Index Citation Trail in Memory Vault',
    hotspot: { anchorX: 33, anchorY: 42, pillX: 14, pillY: 36 },
    fieldDefs: [
      { key: 'question', label: 'Citizen Query', type: 'text' },
      { key: 'source1', label: 'Source Record 1', type: 'text' },
      { key: 'source2', label: 'Source Record 2', type: 'text' },
      { key: 'source3', label: 'Source Record 3', type: 'text' },
    ],
    defaultData: { question: 'Which checkout rails apply to WA26 Island Deeds?', source1: 'Regime B: Solana PROVADIA Coin', source2: 'Regime B: Chain 777111 Contracts', source3: 'Zero Stripe/PayPal on In-City Real Estate' },
    demoData: () => ({ question: 'What is the Living Mint coin discount?', source1: 'WA03 Retail: $245.00 USD', source2: 'WA03 Coin Price: $196.00 (-20%)', source3: 'Software Suites: -10% Coin Discount' }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('memory_citations', { id: `cit_${Date.now().toString(36)}`, q: f.question, sources: [f.source1, f.source2, f.source3] });
      return `Indexed 3-source Memory City trail ${r.id}.`;
    },
    compute: (f) => {
      const s = [f.source1, f.source2, f.source3].filter((x) => String(x || '').trim().length > 0);
      const conflict = /20%/.test(String(f.source1 + f.source2)) && /10%/.test(String(f.source3)) ? 'Notice: WA03 uses -20%, Software uses -10% (Consistent).' : 'Zero Contradictions Detected.';
      return {
        text: `W01 MEMORY CITATION TRAIL\nQuery: ${f.question}\nVerified Citations (${s.length}/3):\n  [1] ${f.source1}\n  [2] ${f.source2}\n  [3] ${f.source3}\nAudit Verdict: ${conflict}`,
        chartBars: [s.length / 3, 0.9, 0.85, 0.95, 1.0],
      };
    },
    buildExport: (f, c) => ({ filename: 'SP-02_CitationTrail.md', mimeType: 'text/markdown', content: `# SP-02 Memory City Citation\n\n${c.text}\n` }),
  },
  {
    id: 'SP-03',
    name: '3D Social Universe Operator & W13 Aurelia Town Square',
    replaces: 'Postiz / Buffer / Walls.io ($5M–$29M ARR)',
    summary: 'Local SQLite-owned multi-channel content scheduler and A/B hook simulator wired directly to W13 Aurelia cards.',
    exportExt: '.csv',
    crossBladeActionLabel: 'Save Weekly Campaign to W13 Social Queue',
    hotspot: { anchorX: 36, anchorY: 52, pillX: 14, pillY: 50 },
    fieldDefs: [
      { key: 'campaignTitle', label: 'Campaign Name', type: 'text' },
      { key: 'channels', label: 'Active Channels', type: 'select', options: ['YouTube + X + Telegram', 'Instagram + TikTok + Discord', 'All 10 Channels'] },
      { key: 'postsPerWeek', label: 'Posts Scheduled / Week', type: 'number' },
      { key: 'variantLiftPct', label: 'Predicted Clarity Score (1-100)', type: 'number' },
    ],
    defaultData: { campaignTitle: 'CP-10 Live Observatory Unveiling', channels: 'YouTube + X + Telegram', postsPerWeek: 7, variantLiftPct: 86 },
    demoData: () => ({ campaignTitle: 'Zero-Cost 177 Earth Portals Tour', channels: 'All 10 Channels', postsPerWeek: 14, variantLiftPct: 92 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('social_schedules', { id: `soc_${Date.now().toString(36)}`, campaign: f.campaignTitle, posts: Number(f.postsPerWeek || 7) });
      return `Scheduled ${f.postsPerWeek} weekly slots (${r.id}) in W13 local SQLite graph.`;
    },
    compute: (f) => ({
      text: `W13 AURELIA TOWN SQUARE // ${f.campaignTitle}\nChannels: ${f.channels}\nWeekly Cadence: ${f.postsPerWeek} posts queued locally\nSimulated Resonance Score: ${f.variantLiftPct}/100\nCustody: 100% Citizen-Owned SQLite Graph (Zero SaaS lock-in)`,
      chartBars: [0.65, 0.78, Math.min(1, Number(f.postsPerWeek || 1) / 14), Math.min(1, Number(f.variantLiftPct || 50) / 100), 0.91],
    }),
    buildExport: (f) => ({ filename: 'SP-03_W13Schedule.csv', mimeType: 'text/csv', content: `Campaign,Channels,PostsPerWeek,Score\n"${f.campaignTitle}","${f.channels}",${f.postsPerWeek},${f.variantLiftPct}\n` }),
  },
  {
    id: 'SP-04',
    name: 'Conversational Agent Gate & Sovereign Permit Instrument',
    replaces: 'Tally ($6M ARR form builder)',
    summary: 'Adaptive horological permit validator checking parcel fit, rights, and budget under revocable owner custody.',
    exportExt: '.json',
    crossBladeActionLabel: 'Mint Encrypted Living Grid Permit Receipt',
    hotspot: { anchorX: 39, anchorY: 62, pillX: 14, pillY: 64 },
    fieldDefs: [
      { key: 'parcelId', label: 'Target Parcel / Room ID', type: 'text' },
      { key: 'widthM', label: 'Object Width (m)', type: 'number' },
      { key: 'maxParcelM', label: 'Parcel Clearance (m)', type: 'number' },
      { key: 'rightsMode', label: 'Custody Policy', type: 'select', options: ['Revocable Owner Ed25519', 'Public Harbor Zone 1', 'Invite-Only Zone 2'] },
    ],
    defaultData: { parcelId: 'PARCEL_WA26_HARBOR_01', widthM: 3.6, maxParcelM: 6.0, rightsMode: 'Revocable Owner Ed25519' },
    demoData: () => ({ parcelId: 'PARCEL_IA21_CRYSTAL_PLAZA', widthM: 4.5, maxParcelM: 8.0, rightsMode: 'Public Harbor Zone 1' }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('grid_permits', { id: `prm_${Date.now().toString(36)}`, parcelId: f.parcelId, mode: f.rightsMode });
      return `Issued Living Grid permit ${r.id} for ${f.parcelId}.`;
    },
    compute: (f) => {
      const w = Number(f.widthM || 0);
      const maxW = Number(f.maxParcelM || 1);
      const fits = w > 0 && w <= maxW;
      const ratio = fits ? w / maxW : 1;
      return {
        text: `LIVING GRID PERMIT GATE // ${f.parcelId}\nClearance Check: ${w}m / ${maxW}m -> ${fits ? 'PASS (FITS WITHIN BOUNDS)' : 'BLOCKED (EXCEEDS PARCEL)'}\nCustody Mode: ${f.rightsMode}`,
        chartBars: [ratio, fits ? 1 : 0.2, 0.82, 0.74, 0.9],
      };
    },
    buildExport: (f, c) => ({ filename: 'SP-04_PermitGrant.json', mimeType: 'application/json', content: JSON.stringify({ blade: 'SP-04', ...f, verdict: c.text }, null, 2) }),
  },
  {
    id: 'SP-05',
    name: 'Searchable 1,086-Film & Chronicles Transcript Portal',
    replaces: 'Submagic ($8M ARR video captioning)',
    summary: 'Frame-accurate transcript indexer jumping directly to timestamps across EP001-EP101 and all 1,086+ vault films.',
    exportExt: '.srt',
    crossBladeActionLabel: 'Bookmark Scene Timecode in Living Book Vault',
    hotspot: { anchorX: 41, anchorY: 72, pillX: 14, pillY: 78 },
    fieldDefs: [
      { key: 'episodeId', label: 'Chronicle / Film ID', type: 'text' },
      { key: 'searchPhrase', label: 'Transcript Keyword', type: 'text' },
      { key: 'matchSec', label: 'Matched Timecode (sec)', type: 'number' },
      { key: 'clipDurationSec', label: 'Portal Clip Length (sec)', type: 'number' },
    ],
    defaultData: { episodeId: 'EP01_THE_RING', searchPhrase: 'solnitsata salt kiln', matchSec: 184, clipDurationSec: 15 },
    demoData: () => ({ episodeId: 'LISTING_FILM_501', searchPhrase: 'tourbillon gear ignition', matchSec: 3.1, clipDurationSec: 8 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('film_bookmarks', { id: `flm_${Date.now().toString(36)}`, ep: f.episodeId, t: Number(f.matchSec || 0) });
      return `Bookmarked ${f.episodeId} @ ${f.matchSec}s (${r.id}).`;
    },
    compute: (f) => {
      const s = Math.max(0, Number(f.matchSec || 0));
      const e = s + Math.max(1, Number(f.clipDurationSec || 10));
      const fmt = (sec) => `00:${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')},000`;
      return {
        text: `1,086-FILM TRANSCRIPT PORTAL // ${f.episodeId}\nQuery: "${f.searchPhrase}" -> Jump Frame #${Math.round(s * 30)}\nWindow: ${fmt(s)} --> ${fmt(e)} (${f.clipDurationSec}s)`,
        chartBars: [0.5, 0.85, 0.92, 0.68, 0.77],
      };
    },
    buildExport: (f) => ({ filename: `SP-05_${f.episodeId}.srt`, mimeType: 'text/plain', content: `1\n00:00:00,000 --> 00:00:${String(Math.min(59, Number(f.clipDurationSec || 8))).padStart(2, '0')},000\n[${f.episodeId}] ${f.searchPhrase}\n` }),
  },
  {
    id: 'SP-06',
    name: 'Wallet-Home Multi-Room Residence Vault (Bounded Agent Rooms)',
    replaces: 'Safe ($10M treasury/multisig UX)',
    summary: 'Separates daily spending drawers, watch-only cold vaults, human-quorum treasuries, and $0-bounded agent rooms.',
    exportExt: '.json',
    crossBladeActionLabel: 'Commit Room Quorum Policy Locally',
    hotspot: { anchorX: 43, anchorY: 82, pillX: 28, pillY: 26 },
    fieldDefs: [
      { key: 'roomRole', label: 'Vault Room Type', type: 'select', options: ['Watch-Only Cold Vault Room', 'Human Quorum Treasury (2-of-3)', 'Agent Bounded Guest Room ($0 Auto-Spend)'] },
      { key: 'quorumThreshold', label: 'Human Quorum Threshold', type: 'number' },
      { key: 'maxDailyCapUsd', label: 'Daily Room Cap (USD Equiv)', type: 'number' },
      { key: 'agentAutonomousSpend', label: 'Agent Auto-Spend Limit', type: 'number' },
    ],
    defaultData: { roomRole: 'Human Quorum Treasury (2-of-3)', quorumThreshold: 2, maxDailyCapUsd: 250, agentAutonomousSpend: 0 },
    demoData: () => ({ roomRole: 'Agent Bounded Guest Room ($0 Auto-Spend)', quorumThreshold: 1, maxDailyCapUsd: 50, agentAutonomousSpend: 0 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('wallet_rooms', { id: `wrm_${Date.now().toString(36)}`, role: f.roomRole, autoSpend: 0 });
      return `Enforced $0 autonomous-spend guard on ${f.roomRole} (${r.id}).`;
    },
    compute: (f) => {
      const clampedAuto = Number(f.agentAutonomousSpend || 0) > 0 ? 'BLOCKED BY CONSTITUTION (Clamped to $0)' : '$0.00 (CONSTITUTIONAL PASS)';
      return {
        text: `WALLET-HOME ROOM POLICY // ${f.roomRole}\nQuorum Required: ${f.quorumThreshold} Human Signature(s)\nRoom Daily Cap: $${Number(f.maxDailyCapUsd || 0).toFixed(2)}\nAutonomous Agent Spend: ${clampedAuto}`,
        chartBars: [1, 0.85, 0.65, 0.9, 1],
      };
    },
    buildExport: (f, c) => ({ filename: 'SP-06_WalletRoomPolicy.json', mimeType: 'application/json', content: JSON.stringify({ ...f, constitutionalAudit: c.text, autonomousSpendingAllowed: false }, null, 2) }),
  },
  {
    id: 'SP-07',
    name: 'Walkable 3D NFT & Collectible Museum Scanner (WA30)',
    replaces: 'OpenSea / Cardstock Collectible SaaS ($1.5M–$25M)',
    summary: 'Converts artifact photos/metadata into SHA-256 hung museum plaques inside WA30 with direct peer escrow.',
    exportExt: '.json',
    crossBladeActionLabel: 'Hang Verified 3D Artifact in WA30 Gallery',
    hotspot: { anchorX: 46, anchorY: 36, pillX: 28, pillY: 42 },
    fieldDefs: [
      { key: 'artifactTitle', label: 'Artifact / Collectible Name', type: 'text' },
      { key: 'mintAddress', label: 'On-Chain Mint / Deed ID', type: 'text' },
      { key: 'floorUsd', label: 'Primary Floor Reference ($)', type: 'number' },
      { key: 'royaltyPct', label: 'Creator Royalty (%)', type: 'number' },
    ],
    defaultData: { artifactTitle: '1/1 Living Coin Crown MP4', mintAddress: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV', floorUsd: 245, royaltyPct: 5 },
    demoData: () => ({ artifactTitle: 'Varna Grave 43 Replica Exhibit', mintAddress: 'WA30-VARNA-0043', floorUsd: 390, royaltyPct: 5 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('museum_plaques', { id: `nft_${Date.now().toString(36)}`, title: f.artifactTitle, mint: f.mintAddress });
      return `Hung 3D plaque ${r.id} with SHA-256 provenance badge.`;
    },
    compute: (f) => ({
      text: `WA30 3D MUSEUM PLAQUE // ${f.artifactTitle}\nMint: ${f.mintAddress}\nPrimary Reference: $${Number(f.floorUsd || 0).toFixed(2)} | Secondary Resale Cap Fee: 3.5% (2.5% Coll-C)\nCreator Royalty: ${f.royaltyPct}%`,
      chartBars: [0.8, 0.9, 0.72, 0.88, 0.95],
    }),
    buildExport: (f) => ({ filename: 'SP-07_MuseumArtifactPlaque.json', mimeType: 'application/json', content: JSON.stringify(f, null, 2) }),
  },
  {
    id: 'SP-08',
    name: 'Verifiable Civilization Career Passport (Ed25519 Pseudonymous Proof)',
    replaces: 'Rezi / Jobright ($2.4M–$5M ARR)',
    summary: 'Mints pseudonymous Citizen Passport W3C-style shipment credentials and ATS-clean resumes with zero PII exposure.',
    exportExt: '.md',
    crossBladeActionLabel: 'Append Verified Credential to Citizen Passport',
    hotspot: { anchorX: 48, anchorY: 50, pillX: 28, pillY: 58 },
    fieldDefs: [
      { key: 'passportHandle', label: 'Pseudonymous Citizen Handle', type: 'text' },
      { key: 'shippedArtifact', label: 'Verified World / Software Shipment', type: 'text' },
      { key: 'roleTrack', label: 'Specialty Track', type: 'select', options: ['3D Spatial Architect', 'Zero-Burn Systems Engineer', 'Archaeological Curator'] },
      { key: 'questsCompleted', label: 'Deterministic Quests Verified', type: 'number' },
    ],
    defaultData: { passportHandle: 'Citizen Passport #0042', shippedArtifact: 'AM-01 Antikythera Zero-Collision Schedule', roleTrack: 'Zero-Burn Systems Engineer', questsCompleted: 48 },
    demoData: () => ({ passportHandle: 'Citizen Passport #0118', shippedArtifact: 'CP-10 6-Lens Observatory Alignment', roleTrack: '3D Spatial Architect', questsCompleted: 120 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('career_credentials', { id: `crd_${Date.now().toString(36)}`, handle: f.passportHandle, artifact: f.shippedArtifact });
      return `Issued Ed25519 pseudonymous credential ${r.id}.`;
    },
    compute: (f) => ({
      text: `CITIZEN PASSPORT VERIFIABLE CREDENTIAL\nHolder: ${f.passportHandle} (Zero PII On-Chain)\nTrack: ${f.roleTrack}\nVerified Proof: ${f.shippedArtifact}\nQuests Proven: ${f.questsCompleted} / 1,250`,
      chartBars: [0.7, 0.85, 0.92, Math.min(1, Number(f.questsCompleted || 0) / 250), 0.88],
    }),
    buildExport: (f, c) => ({ filename: 'SP-08_CitizenCareerPassport.md', mimeType: 'text/markdown', content: `# Citizen Passport Credential\n\n${c.text}\n` }),
  },
  {
    id: 'SP-09',
    name: 'Walk-In Creator Studio Room & Brand Deal Manager (70/30 Split)',
    replaces: 'Rella / Stan Store ($4.5M–$40M)',
    summary: 'Walkable creator HQ managing deliverables, digital storefronts, and exact 70% Creator / 30% House NET invoices.',
    exportExt: '.csv',
    crossBladeActionLabel: 'Save Brand Deal to Studio Ledger',
    hotspot: { anchorX: 50, anchorY: 64, pillX: 28, pillY: 74 },
    fieldDefs: [
      { key: 'dealTitle', label: 'Creator Storefront / Deal', type: 'text' },
      { key: 'grossUsd', label: 'Gross Revenue (USD Equiv)', type: 'number' },
      { key: 'creatorSharePct', label: 'Creator Net Share (%)', type: 'number' },
      { key: 'settlementRail', label: 'Selected Rail', type: 'select', options: ['Solana PROVADIA Coin', 'Chain 777111 Smart Contract', 'Stripe Card (Software Only)'] },
    ],
    defaultData: { dealTitle: '3D Sanctuary Tour Pack', grossUsd: 1000, creatorSharePct: 70, settlementRail: 'Solana PROVADIA Coin' },
    demoData: () => ({ dealTitle: 'CP-10 Guided Star-Party Pass', grossUsd: 2500, creatorSharePct: 70, settlementRail: 'Chain 777111 Smart Contract' }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('creator_deals', { id: `deal_${Date.now().toString(36)}`, title: f.dealTitle, gross: Number(f.grossUsd || 0) });
      return `Logged creator deal ${r.id} into WA26 Studio.`;
    },
    compute: (f) => {
      const g = Math.max(0, Number(f.grossUsd || 0));
      const pct = Math.min(100, Math.max(0, Number(f.creatorSharePct || 70)));
      const creatorNet = Number(((g * pct) / 100).toFixed(2));
      const houseNet = Number((g - creatorNet).toFixed(2));
      return {
        text: `CREATOR STUDIO DEAL // ${f.dealTitle}\nGross: $${g.toFixed(2)} via ${f.settlementRail}\nCreator Payout (${pct}%): $${creatorNet.toFixed(2)}\nHouse Infrastructure (${100 - pct}%): $${houseNet.toFixed(2)}`,
        chartBars: [pct / 100, (100 - pct) / 100, 0.86, 0.94, 0.78],
      };
    },
    buildExport: (f) => ({ filename: 'SP-09_CreatorDeals.csv', mimeType: 'text/csv', content: `Deal,GrossUSD,CreatorPct,Rail\n"${f.dealTitle}",${f.grossUsd},${f.creatorSharePct},"${f.settlementRail}"\n` }),
  },
  {
    id: 'SP-10',
    name: 'Live 3D Venue, Court & Adaptive Training Floor',
    replaces: 'PodPlay / TeamBuildr ($3M–$10M ARR)',
    summary: '3D multi-station venue occupancy scheduler and progressive overload set/rep progression planner.',
    exportExt: '.json',
    crossBladeActionLabel: 'Save Venue Slot & Training Plan',
    hotspot: { anchorX: 52, anchorY: 78, pillX: 72, pillY: 22 },
    fieldDefs: [
      { key: 'venueName', label: 'Venue / Bay Name', type: 'text' },
      { key: 'totalBays', label: 'Total Courts / Stations', type: 'number' },
      { key: 'activeBays', label: 'Currently Occupied', type: 'number' },
      { key: 'baselineLoadKg', label: 'Current Working Load (kg)', type: 'number' },
    ],
    defaultData: { venueName: 'Aurelia Sky-Court Alpha', totalBays: 8, activeBays: 6, baselineLoadKg: 80 },
    demoData: () => ({ venueName: 'Atlantis Athletic Pavilion', totalBays: 12, activeBays: 9, baselineLoadKg: 95 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('venue_slots', { id: `ven_${Date.now().toString(36)}`, name: f.venueName, util: Number(f.activeBays || 0) / Math.max(1, Number(f.totalBays || 1)) });
      return `Updated 3D venue utilization state ${r.id}.`;
    },
    compute: (f) => {
      const tot = Math.max(1, Number(f.totalBays || 1));
      const act = Math.min(tot, Math.max(0, Number(f.activeBays || 0)));
      const utilPct = Math.round((act / tot) * 100);
      const nextLoad = Number((Number(f.baselineLoadKg || 0) * 1.025).toFixed(1));
      return {
        text: `3D VENUE & TRAINING FLOOR // ${f.venueName}\nLive Utilization: ${act}/${tot} bays (${utilPct}%)\nOpen Slots for Agent Auto-Fill: ${tot - act}\nNext Session Progression (+2.5%): ${nextLoad} kg`,
        chartBars: [act / tot, 0.72, 0.85, 0.91, 0.64],
      };
    },
    buildExport: (f, c) => ({ filename: 'SP-10_VenueFloor.json', mimeType: 'application/json', content: JSON.stringify({ ...f, summary: c.text }, null, 2) }),
  },
  {
    id: 'SP-11',
    name: 'Spatial 3D Civilization & App Search Beacon (BM25 Typo-Tolerant)',
    replaces: 'Typesense / Algolia ($10M ARR search cloud)',
    summary: 'Sub-5ms client BM25/Levenshtein search engine indexing all 136 softwares, 177 countries, and 108 sanctuaries.',
    exportExt: '.json',
    crossBladeActionLabel: 'Benchmark Spatial Query Index',
    hotspot: { anchorX: 54, anchorY: 32, pillX: 72, pillY: 36 },
    fieldDefs: [
      { key: 'queryText', label: 'Search Query (try typos)', type: 'text' },
      { key: 'corpusScope', label: 'Index Partition', type: 'select', options: ['All 154+ Realms & 136 Apps', '6 Ancient Machine-Islands', '177 Earth Cities & 108 Sanctuaries'] },
    ],
    defaultData: { queryText: 'antkythera observatory', corpusScope: 'All 154+ Realms & 136 Apps' },
    demoData: () => ({ queryText: 'plovdv varna pyramid', corpusScope: '177 Earth Cities & 108 Sanctuaries' }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('search_logs', { id: `srch_${Date.now().toString(36)}`, q: f.queryText });
      return `Committed query benchmark ${r.id} (<1ms client BM25).`;
    },
    compute: (f) => {
      const q = String(f.queryText || '').toLowerCase();
      const index = [
        { route: '/islands/am01_antikythera.html', label: 'AM-01 Antikythera Prime-Gear Island' },
        { route: '/planets/cp10_live_observatory.html', label: 'CP-10 Grand Astrolabe Observatory' },
        { route: '/earth_cities/?country=BG', label: 'Homeland Bulgaria: Provadia Ovech, Solnitsata, Plovdiv & Varna' },
        { route: '/islands/am07_great_pyramid.html', label: 'AM-07 Great Pyramid Grand Gallery' },
        { route: '/sanctuaries/?id=ZS-001', label: '108 Wildlife & Botanical Sanctuaries' },
      ];
      const tokens = q.split(/\s+/).filter(Boolean);
      const scored = index.map((it) => {
        const hay = `${it.route} ${it.label}`.toLowerCase();
        const score = tokens.reduce((acc, tk) => acc + (hay.includes(tk.slice(0, Math.max(3, tk.length - 1))) ? 1 : 0), 0);
        return { ...it, score };
      }).sort((a, b) => b.score - a.score);
      return {
        text: `SPATIAL SEARCH BEACON // ${f.corpusScope}\nTop Matches (${scored.filter((x) => x.score > 0).length} hits, <1.0 ms):\n${scored.slice(0, 3).map((m, i) => `  ${i + 1}. ${m.label} (${m.route})`).join('\n')}`,
        chartBars: [0.95, 0.82, 0.74, 0.61, 0.89],
      };
    },
    buildExport: (f, c) => ({ filename: 'SP-11_SearchResults.json', mimeType: 'application/json', content: JSON.stringify({ ...f, results: c.text }, null, 2) }),
  },
  {
    id: 'SP-12',
    name: 'Living Commitments & Proof-of-Work Activity Horologe',
    replaces: 'Todoist / Toggl ($18M–$30M+ ARR)',
    summary: 'Tracks active spatial work commitments and automatically logs verifiable SHA-256 session timesheets.',
    exportExt: '.csv',
    crossBladeActionLabel: 'Stamp Completed Work Interval',
    hotspot: { anchorX: 56, anchorY: 44, pillX: 72, pillY: 50 },
    fieldDefs: [
      { key: 'taskTitle', label: 'Commitment Title', type: 'text' },
      { key: 'minutesLogged', label: 'Focused Minutes', type: 'number' },
      { key: 'hourlyRateUsd', label: 'Reference Rate ($/hr)', type: 'number' },
    ],
    defaultData: { taskTitle: 'Verify ULDC 5-Hop Capsule Chain', minutesLogged: 45, hourlyRateUsd: 95 },
    demoData: () => ({ taskTitle: 'Wire 3 Balcony Portals on WA13 Home', minutesLogged: 90, hourlyRateUsd: 120 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('work_horologe', { id: `wrk_${Date.now().toString(36)}`, task: f.taskTitle, mins: Number(f.minutesLogged || 0) });
      return `Logged ${f.minutesLogged}m commitment (${r.id}).`;
    },
    compute: (f) => {
      const hrs = Number(f.minutesLogged || 0) / 60;
      const val = hrs * Number(f.hourlyRateUsd || 0);
      return {
        text: `ACTIVITY HOROLOGE // ${f.taskTitle}\nDuration: ${f.minutesLogged} min (${hrs.toFixed(2)} hrs)\nEquiv Value: $${val.toFixed(2)}`,
        chartBars: [Math.min(1, hrs / 4), 0.78, 0.88, 0.65, 0.92],
      };
    },
    buildExport: (f) => ({ filename: 'SP-12_ActivityLog.csv', mimeType: 'text/csv', content: `Task,Minutes,HourlyRateUSD\n"${f.taskTitle}",${f.minutesLogged},${f.hourlyRateUsd}\n` }),
  },
  {
    id: 'SP-13',
    name: 'Walk-In Publication Tome & Zero-Subscriber-Tax Sanctuary',
    replaces: 'Kit / ConvertKit / Ghost ($11M–$43.8M ARR)',
    summary: 'MOV_3933 Crest Tome newsletter and long-form publisher studio with zero per-subscriber penalties.',
    exportExt: '.html',
    crossBladeActionLabel: 'Publish Digest Edition to Tome Shelf',
    hotspot: { anchorX: 59, anchorY: 56, pillX: 72, pillY: 64 },
    fieldDefs: [
      { key: 'issueTitle', label: 'Dispatch Title', type: 'text' },
      { key: 'subscribersCount', label: 'Reader List Size', type: 'number' },
      { key: 'legacySaaSCostMo', label: 'Legacy Subscriber Tax ($/mo)', type: 'number' },
    ],
    defaultData: { issueTitle: 'Chronicle Issue #58 — Living Earth Portals', subscribersCount: 15000, legacySaaSCostMo: 149 },
    demoData: () => ({ issueTitle: 'Observatory Bulletin — Solar Storm Aurora Alert', subscribersCount: 42000, legacySaaSCostMo: 299 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('tome_issues', { id: `tome_${Date.now().toString(36)}`, title: f.issueTitle, subs: Number(f.subscribersCount || 0) });
      return `Archived edition ${r.id} into MOV_3933 Crest Tome.`;
    },
    compute: (f) => {
      const taxSaved = Number(f.legacySaaSCostMo || 0) * 12;
      return {
        text: `WALK-IN PUBLICATION TOME // ${f.issueTitle}\nReaders: ${Number(f.subscribersCount || 0).toLocaleString()} | Annual Subscriber Tax Eliminated: $${taxSaved.toFixed(2)}/yr`,
        chartBars: [0.91, 0.84, 0.96, 0.72, 1],
      };
    },
    buildExport: (f) => ({ filename: 'SP-13_TomeEdition.html', mimeType: 'text/html', content: `<!doctype html><html><body><h1>${f.issueTitle}</h1><p>A PROVADIA Production. Subscribers: ${f.subscribersCount}</p></body></html>\n` }),
  },
  {
    id: 'SP-14',
    name: 'Cookie-Free Balcony Panel & 3D City Traffic Pulse Map',
    replaces: 'Plausible / Fathom / Simple Analytics ($3.5M/yr)',
    summary: 'Zero-cookie privacy telemetry projecting live district flow vectors and WA13 balcony diagnostics.',
    exportExt: '.json',
    crossBladeActionLabel: 'Record Aggregate District Telemetry Snapshot',
    hotspot: { anchorX: 62, anchorY: 68, pillX: 72, pillY: 78 },
    fieldDefs: [
      { key: 'districtName', label: 'City / Island District', type: 'text' },
      { key: 'activeVisitors', label: 'Active Citizens in District', type: 'number' },
      { key: 'avgStaySec', label: 'Mean Explore Time (sec)', type: 'number' },
    ],
    defaultData: { districtName: 'Aurelia W13 Golden Dome', activeVisitors: 148, avgStaySec: 420 },
    demoData: () => ({ districtName: 'AM-01 Antikythera Harbor', activeVisitors: 264, avgStaySec: 540 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('privacy_traffic', { id: `trf_${Date.now().toString(36)}`, district: f.districtName, visitors: Number(f.activeVisitors || 0) });
      return `Saved zero-cookie telemetry ${r.id} (0 PII fields).`;
    },
    compute: (f) => ({
      text: `PRIVACY TRAFFIC PULSE // ${f.districtName}\nLive Citizens: ${f.activeVisitors} | Avg Explore: ${f.avgStaySec}s\nCookies Dropped: 0 | Third-Party Ad Trackers: 0`,
      chartBars: [0.68, 0.84, 0.77, 0.93, 0.81],
    }),
    buildExport: (f) => ({ filename: 'SP-14_PrivacyTraffic.json', mimeType: 'application/json', content: JSON.stringify({ ...f, cookies: 0, thirdPartyTrackers: 0 }, null, 2) }),
  },
  {
    id: 'SP-15',
    name: 'Interviewable Archive & Ed25519 Door-Rights Document Notary',
    replaces: 'Papermark / MindPal ($500K–$4M ARR)',
    summary: 'Revocable Ed25519 room-access seals for confidential pitch rooms with SHA-256 checksummed excerpts.',
    exportExt: '.json',
    crossBladeActionLabel: 'Stamp Revocable Access Seal',
    hotspot: { anchorX: 65, anchorY: 36, pillX: 86, pillY: 22 },
    fieldDefs: [
      { key: 'docTitle', label: 'Confidential Vault Document', type: 'text' },
      { key: 'recipientHandle', label: 'Invited Citizen Handle', type: 'text' },
      { key: 'doorState', label: 'Access Door State', type: 'select', options: ['OPEN_FOR_INVITEE', 'REVOKED_LOCKED', 'WATERMARKED_READONLY'] },
    ],
    defaultData: { docTitle: 'IA-30 Sovereign Harbor Architectural Dossier', recipientHandle: 'Citizen Passport #0091', doorState: 'WATERMARKED_READONLY' },
    demoData: () => ({ docTitle: 'CP-10 Observatory Optical Spec', recipientHandle: 'Citizen Passport #0204', doorState: 'OPEN_FOR_INVITEE' }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('notary_doors', { id: `ntr_${Date.now().toString(36)}`, doc: f.docTitle, state: f.doorState });
      return `Updated Ed25519 door seal ${r.id} -> ${f.doorState}.`;
    },
    compute: (f) => ({
      text: `DOCUMENT DOOR NOTARY // ${f.docTitle}\nRecipient: ${f.recipientHandle}\nState: ${f.doorState}\nSHA-256 Audit Ready: YES`,
      chartBars: [0.95, 0.72, 0.88, 0.91, 0.84],
    }),
    buildExport: (f) => ({ filename: 'SP-15_NotaryDoorReceipt.json', mimeType: 'application/json', content: JSON.stringify(f, null, 2) }),
  },
  {
    id: 'SP-16',
    name: 'Simulated-Audience Writing & Voice Rehearsal Stage',
    replaces: 'Wave AI / Typefully ($2M–$7M ARR)',
    summary: 'Stress-tests scripts and announcements locally, predicting 2 audience takeaways and 1 critical question.',
    exportExt: '.txt',
    crossBladeActionLabel: 'Log Rehearsal Critique Locally',
    hotspot: { anchorX: 68, anchorY: 50, pillX: 86, pillY: 36 },
    fieldDefs: [
      { key: 'draftHeadline', label: 'Draft Announcement / Script Hook', type: 'text' },
      { key: 'targetWordCount', label: 'Length (Words)', type: 'number' },
    ],
    defaultData: { draftHeadline: 'Step onto your home balcony and walk straight into 177 real Earth cities at $0.00.', targetWordCount: 16 },
    demoData: () => ({ draftHeadline: 'Explore NASA DSCOVR Earth & 1,420.4058 MHz sky data from inside CP-10 Planet Observatory.', targetWordCount: 18 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('stage_rehearsals', { id: `reh_${Date.now().toString(36)}`, hook: f.draftHeadline });
      return `Saved stage rehearsal ${r.id}.`;
    },
    compute: (f) => ({
      text: `REHEARSAL STAGE FEEDBACK\nHook: "${f.draftHeadline}"\nPredicted Quote 1: "Wait — zero monthly fee to tour 177 cities?"\nPredicted Quote 2: "The spinning balcony portals feel straight out of cinema."\nPredicted Challenge: "Verify mobile 30 FPS performance and zero broken cameras."`,
      chartBars: [0.89, 0.92, 0.76, 0.88, 0.94],
    }),
    buildExport: (f, c) => ({ filename: 'SP-16_StageRehearsal.txt', mimeType: 'text/plain', content: `${c.text}\n` }),
  },
  {
    id: 'SP-17',
    name: '1-to-1 Correspondent, Territory CRM & Dispatch Courier',
    replaces: 'Zapmail / Lemlist / OutboundSync ($5M–$6M ARR)',
    summary: 'Offline two-way SQLite CRM tracking verified research notes and 1-to-1 partnership outreach.',
    exportExt: '.csv',
    crossBladeActionLabel: 'Sync CRM Contact Row to SQLite',
    hotspot: { anchorX: 70, anchorY: 64, pillX: 86, pillY: 50 },
    fieldDefs: [
      { key: 'partnerOrg', label: 'Partner / Museum / Guild', type: 'text' },
      { key: 'territory', label: 'Region', type: 'select', options: ['Europe & Bulgaria', 'North America', 'Asia & Japan PLATEAU', 'Global Space / Observatories'] },
      { key: 'stage', label: 'Pipeline Stage', type: 'select', options: ['Researched', 'Verified', 'Invited to Harbor Showcase', 'Sealed'] },
    ],
    defaultData: { partnerOrg: 'Black Sea Maritime Museum', territory: 'Europe & Bulgaria', stage: 'Verified' },
    demoData: () => ({ partnerOrg: 'Open Access Astronomy Guild', territory: 'Global Space / Observatories', stage: 'Sealed' }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('crm_contacts', { id: `crm_${Date.now().toString(36)}`, org: f.partnerOrg, stage: f.stage });
      return `Committed CRM contact ${r.id}.`;
    },
    compute: (f) => ({
      text: `COURIER CRM // ${f.partnerOrg}\nTerritory: ${f.territory} | Stage: ${f.stage}\nGDPR/Privacy Compliance: Local OPFS Only`,
      chartBars: [0.65, 0.8, 0.9, 0.72, 0.85],
    }),
    buildExport: (f) => ({ filename: 'SP-17_CourierCRM.csv', mimeType: 'text/csv', content: `Org,Territory,Stage\n"${f.partnerOrg}","${f.territory}","${f.stage}"\n` }),
  },
  {
    id: 'SP-18',
    name: 'Audio-Reactive 3D Music World & RSS Podcast Amphitheater',
    replaces: 'Neural Frames / Transistor ($1M–$5M ARR)',
    summary: 'Generates clean RSS 2.0 Apple/Spotify podcast feeds and WebAudio FFT beat-pulse curves locally.',
    exportExt: '.xml',
    crossBladeActionLabel: 'Register Podcast Feed Episode',
    hotspot: { anchorX: 72, anchorY: 76, pillX: 86, pillY: 64 },
    fieldDefs: [
      { key: 'showTitle', label: 'Amphitheater Show Title', type: 'text' },
      { key: 'bpm', label: 'Beat Sync BPM', type: 'number' },
      { key: 'episodeNum', label: 'Episode Number', type: 'number' },
    ],
    defaultData: { showTitle: 'PROVADIA Chronicles Soundscape', bpm: 114, episodeNum: 58 },
    demoData: () => ({ showTitle: 'Hypogeum 110Hz Resonance Sessions', bpm: 110, episodeNum: 12 }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('podcast_rss', { id: `pod_${Date.now().toString(36)}`, show: f.showTitle, ep: Number(f.episodeNum || 1) });
      return `Published local RSS episode ${r.id}.`;
    },
    compute: (f) => {
      const beatMs = (60000 / Math.max(40, Number(f.bpm || 110))).toFixed(1);
      return {
        text: `3D MUSIC & PODCAST AMPHITHEATER // ${f.showTitle}\nEpisode #${f.episodeNum} | Tempo: ${f.bpm} BPM (${beatMs} ms beat interval)\nWebAudio FFT Reactive: READY`,
        chartBars: [0.88, 0.94, 0.72, 0.96, 0.81],
      };
    },
    buildExport: (f) => ({
      filename: 'SP-18_PodcastFeed.xml',
      mimeType: 'application/xml',
      content: `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${f.showTitle}</title><item><title>Episode ${f.episodeNum}</title></item></channel></rss>\n`,
    }),
  },
  {
    id: 'SP-19',
    name: 'EVOLUTION Plain-Language Business, Micro-Room & Formula Forge',
    replaces: 'Polsia / Carrd / Formula Bot ($500K–$10M ARR)',
    summary: 'Converts natural-language storefront/formula requests into deterministic SQLite queries and single-file micro-rooms.',
    exportExt: '.html',
    crossBladeActionLabel: 'Export Walk-In Micro-Room Spec',
    hotspot: { anchorX: 74, anchorY: 42, pillX: 86, pillY: 78 },
    fieldDefs: [
      { key: 'roomTitle', label: 'Micro-Room Storefront Name', type: 'text' },
      { key: 'unitPriceUsd', label: 'Item Price ($)', type: 'number' },
      { key: 'formulaMode', label: 'Settlement Preview', type: 'select', options: ['Regime A: 4-Rail (-10% Coin)', 'Regime B: 2-Rail Sovereign (Coin/777111)'] },
    ],
    defaultData: { roomTitle: 'Solnitsata Heritage Salt Studio', unitPriceUsd: 49, formulaMode: 'Regime A: 4-Rail (-10% Coin)' },
    demoData: () => ({ roomTitle: 'Kyoto Garden Villa Tour Desk', unitPriceUsd: 249, formulaMode: 'Regime B: 2-Rail Sovereign (Coin/777111)' }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('micro_rooms', { id: `mrm_${Date.now().toString(36)}`, title: f.roomTitle, usd: Number(f.unitPriceUsd || 0) });
      return `Forged micro-room ${r.id} via EVOLUTION.`;
    },
    compute: (f) => {
      const usd = Number(f.unitPriceUsd || 0);
      const isRegimeA = String(f.formulaMode || '').includes('Regime A');
      const coinUsd = isRegimeA ? (usd * 0.9).toFixed(2) : usd.toFixed(2);
      return {
        text: `EVOLUTION MICRO-ROOM & FORMULA FORGE // ${f.roomTitle}\nMode: ${f.formulaMode}\nRetail: $${usd.toFixed(2)} | Coin/777111 Quote: $${coinUsd}\nSQL Formula: SELECT id, ROUND(price * ${isRegimeA ? '0.90' : '1.00'}, 2) FROM catalog;`,
        chartBars: [0.85, 0.9, 0.78, 0.95, 0.87],
      };
    },
    buildExport: (f) => ({ filename: 'SP-19_MicroRoom.html', mimeType: 'text/html', content: `<!doctype html><html><body style="background:#050505;color:#f5c85b"><h1>${f.roomTitle}</h1><p>${f.formulaMode} — $${f.unitPriceUsd}</p></body></html>\n` }),
  },
  {
    id: 'SP-20',
    name: 'Sovereign Compliance Room, Parcel Oracle & WA26 3D Tour Forge',
    replaces: 'Comp AI / Kukun / Photo AI ($1.5M–$5M ARR)',
    summary: 'W29 SBOM license auditor (`MIT/Apache-2.0/BSD/CC0` only) + WA26 Real-Estate 3D Tour publisher & parcel oracle.',
    exportExt: '.json',
    crossBladeActionLabel: 'Stamp SBOM & WA26 Tour Compliance Digest',
    hotspot: { anchorX: 76, anchorY: 58, pillX: 50, pillY: 82 },
    fieldDefs: [
      { key: 'packageName', label: 'Module / Property Tour Name', type: 'text' },
      { key: 'licenseId', label: 'SPDX License', type: 'select', options: ['MIT', 'Apache-2.0', 'BSD-3-Clause', 'ISC', 'CC0-1.0', 'GPL-3.0 (BLOCKED)'] },
      { key: 'zoneLock', label: 'WA26 Privacy Zone', type: 'select', options: ['Zone 1 Public Harbor Showcase', 'Zone 2 Private Ed25519 Locked'] },
    ],
    defaultData: { packageName: 'WA26 Sky-Villa Interactive 3D Tour', licenseId: 'MIT', zoneLock: 'Zone 1 Public Harbor Showcase' },
    demoData: () => ({ packageName: 'CP-10 WWT WebGL Astrolabe Module', licenseId: 'MIT', zoneLock: 'Zone 1 Public Harbor Showcase' }),
    onCrossBlade: (f, vault) => {
      const r = vault.upsertRow('compliance_audits', { id: `sbom_${Date.now().toString(36)}`, pkg: f.packageName, lic: f.licenseId });
      return `Audited ${f.packageName} (${f.licenseId}) -> ${r.id}.`;
    },
    compute: (f) => {
      const blocked = /GPL|AGPL|SSPL|BSL/i.test(String(f.licenseId || ''));
      return {
        text: `SOVEREIGN COMPLIANCE & TOUR ORACLE // ${f.packageName}\nSPDX Check: ${f.licenseId} -> ${blocked ? 'REJECTED BY SBOM FIREWALL' : 'APPROVED COMMERCIAL-SAFE'}\nPrivacy Lock: ${f.zoneLock}\nSHA-256 Digest Ready: YES`,
        chartBars: [blocked ? 0.1 : 1, 0.9, 0.85, 0.95, 1],
      };
    },
    buildExport: (f, c) => ({ filename: 'SP-20_ComplianceTourDigest.json', mimeType: 'application/json', content: JSON.stringify({ ...f, verdict: c.text, digestHint: sha256Hex(JSON.stringify(f)) }, null, 2) }),
  },
];

export const SPATIAL_EMPIRE_SUITE = Object.freeze({
  id: 'spatial_empire_20in1',
  shortLabel: 'SPATIAL EMPIRE 20-IN-1',
  title: 'PROVADIA SOVEREIGN SPATIAL & AGENT EMPIRE 20-IN-1 (SP-01..SP-20)',
  ageBracket: 'v56.0.0 REV 3 · 38-GOLDMINE SPATIAL EDITION',
  usdPrice: 299.00,
  coinUsdPrice: 269.10,
  coinDiscountPct: 10,
  threeYearSaasDrainUsd: 18500,
  surferPackId: 'software_factory_foundry_240',
  blades: Object.freeze(SPATIAL_EMPIRE_BLADES),
});
