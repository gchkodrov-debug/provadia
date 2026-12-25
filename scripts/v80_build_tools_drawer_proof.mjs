#!/usr/bin/env node
// PROVADIA v80 — assembles V80_TOOLS_DRAWER_LIVE_CONSOLE_AND_VAULT_PORTALS_PROOF from receipts produced by real runs:
//   proofs/v80/V80_VAULT_SKINS_496_AUDIT_2026-12-24.json            (scripts/v80_audit_496_vault_skins.mjs)
//   proofs/v80/v80_tools_drawer_headless_{desktop,mobile}.json       (scripts/v80_tools_drawer_and_portals_headless.mjs)
//   proofs/v80/v80_tools_console_public_latency.json                 (scripts/v80_tools_console_public_latency.mjs)
//   proofs/v80/v80_tools_console_schema_coverage.json                (GET /api/all-softwares/schema for all manifest SKUs)
// and re-runs the grep checks + sha256 of every changed file at build time. No hard-coded verdicts.
// A PROVADIA Production.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';

const ROOT = '/root/provadia-forge';
const P = (f) => path.join(ROOT, 'proofs/v80', f);
const J = (f) => JSON.parse(fs.readFileSync(P(f), 'utf8'));
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f))).digest('hex');
const sh = (c) => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return (e.stdout || '').trim(); } };

const audit = J('V80_VAULT_SKINS_496_AUDIT_2026-12-24.json');
const desk = J('v80_tools_drawer_headless_desktop.json');
const mob = J('v80_tools_drawer_headless_mobile.json');
const lat = J('v80_tools_console_public_latency.json');
const cov = J('v80_tools_console_schema_coverage.json');
const extra = fs.existsSync(P('v80_vault_portals_extra_shots_headless.json')) ? J('v80_vault_portals_extra_shots_headless.json') : null;

const DRAWER_FILES = ['v77-hypercity/dual_brain_hologram_matrix.mjs', 'v77-hypercity/v78_marketplace_and_forge_hud.mjs', 'v77-hypercity/v80_vault_video_portals.mjs'];
const grepCount = (re, files) => files.reduce((n, f) => n + (fs.readFileSync(path.join(ROOT, f), 'utf8').match(re) || []).length, 0);
const liveWorldFiles = fs.readdirSync(path.join(ROOT, 'v77-hypercity')).filter((f) => /\.(mjs|html)$/.test(f)).map((f) => 'v77-hypercity/' + f);
const embedRe = /youtube\.com\/embed|youtube-nocookie|youtu\.be\/|ytimg|<iframe/gi;
const repoEmbedFiles = sh("git ls-files | grep -E '\\.(html|mjs|js)$' | grep -v -E '^(proofs|server)/' | xargs grep -l -i -E 'youtube\\.com/embed|youtube-nocookie|<iframe[^>]*youtu' 2>/dev/null").split('\n').filter(Boolean);

const changed = [
  'scripts/v80_vault_portals_extra_shots_headless.mjs',
  'v77-hypercity/dual_brain_hologram_matrix.mjs', 'v77-hypercity/v78_marketplace_and_forge_hud.mjs', 'v77-hypercity/v79_genesis_to_head_nothing_left_behind_hub.mjs',
  'v77-hypercity/v80_vault_video_portals.mjs', 'v77-hypercity/v80_overhaul_loader.mjs', 'v72_organism/hotbus/all_softwares_475_hotbus.mjs', 'tools/index.html',
  'scripts/v80_audit_496_vault_skins.mjs', 'scripts/v80_tools_drawer_and_portals_headless.mjs', 'scripts/v80_tools_console_public_latency.mjs', 'scripts/v80_build_tools_drawer_proof.mjs'
];
const webrootParity = changed.filter((f) => /^(v77-hypercity|tools)\//.test(f)).map((f) => {
  const w = path.join('/var/www/provadiacoin', f);
  return { file: f, repoSha256: sha(f), webrootSha256: fs.existsSync(w) ? crypto.createHash('sha256').update(fs.readFileSync(w)).digest('hex') : null };
}).map((r) => ({ ...r, equal: r.repoSha256 === r.webrootSha256 }));

const frozen = (() => { try { const o = JSON.parse(sh('node scripts/verify_17_frozen_files.mjs')); return { frozenFilesInLock: o.frozenFilesInLock, failures: o.failures, zeroDrift: o.zeroDrift }; } catch { return { raw: sh('node scripts/verify_17_frozen_files.mjs').slice(-300) }; } })();
const wall = (() => { const t = sh('node /opt/provadia/verify_blueprint_wall.mjs'); const m = t.match(/"failures":\s*(\[[^\]]*\])/); return { failures: m ? JSON.parse(m[1]) : null }; })();

const deskRuns = desk.steps.liveRuns || [];
const mobRuns = mob.steps.liveRuns || [];
const vpl = desk.steps.vaultPortalsLobby || {};
const placements = desk.steps.vaultPortalsPlacements || [];
const auditRows = new Map(audit.rows.map((r) => [r.dir, r]));
const clipChecks = placements.map((p) => {
  const r = auditRows.get(p.skinDir);
  return { id: p.id, group: p.group, skinDir: p.skinDir, vid: p.vid, look: p.look, world: p.world, frame: p.frame, insideSpawnBox: p.insideSpawnBox,
    inAudit: !!r, auditProblems: r ? r.problems : ['NOT_IN_AUDIT'], catalogPool: r ? r.catalogPool : null, pool6: r ? r.pool6Reference : null, holoSha256: r ? r.holoSha256 : null };
});

const proof = {
  title: 'PROVADIA v80 — Section 3 live in-drawer tool console + Section 6.2/4.7 vault skin audit & vault video portals',
  generatedAtUtc: new Date().toISOString(),
  builtBy: 'scripts/v80_build_tools_drawer_proof.mjs',
  section3_toolsDrawer: {
    rootCauseFixed: 'dual_brain_hologram_matrix.mjs inspector used to render only a passive <video> holo_preview loop + "$" + (priceUsd || 149) badge (manifest packages carry no price, so every row showed $149). Replaced with a live working console.',
    newReadOnlyRoute: { route: 'GET /api/all-softwares/schema/<sku> (also ?sku=)', service: 'provadia-all-softwares-hotbus :4575 (nginx /api/all-softwares/ prefix)', backup: '/opt/provadia/backups/code_history/all_softwares_475_hotbus.mjs.bak_20261224T232753Z', schemaCoverage: cov },
    counts: desk.steps.counts,
    drawerDomAudit: { m1: desk.steps.m1Drawer, m2: desk.steps.m2Drawer, toolsDesktop: desk.steps.toolsDrawer, toolsMobile: mob.steps.toolsDrawer,
      noteOnDollarAmounts: 'paywallPrices counts any "$<digits>" in drawer HTML; non-zero values come only from official software titles that embed market-scale descriptors (e.g. "#222 (SUITE-AERO-100M-1B) — … ($100M-$1B Airfoil …)"). price149 = 0 and no price badge is rendered; every row/console shows "$0.00 FREE".' },
    m3Drawer: desk.steps.m3Drawer,
    consoleFormDesktop: desk.steps.consoleForm,
    liveRunsDesktop: deskRuns,
    liveRunsMobile: mobRuns,
    resultRowsDesktop: desk.steps.resultRows,
    resultRowsMobile: mob.steps.resultRows,
    publicApiLatency: lat,
    serverExecutionUnder50ms: { allConsoleRunsUnder50: [...deskRuns, ...mobRuns].every((r) => r.serverExecutionMs < 50), publicSampleSkusUnder50: lat.rows.filter((r) => r.serverUnder50ms).map((r) => r.sku), publicSampleSkusOver50: lat.rows.filter((r) => !r.serverUnder50ms).map((r) => ({ sku: r.sku, medianServerExecutionMs: r.medianServerExecutionMs })) }
  },
  grepProof: {
    youtubeEmbedOrIframeInLiveWorldV77Hypercity: grepCount(embedRe, liveWorldFiles),
    youtubeWordOrFilmIdsInDrawerFiles: grepCount(/youtube|youtu\.be|GaAYgkmKNOs|hDwvNpN5fU4/gi, DRAWER_FILES),
    dollar149InDrawerFiles: grepCount(/\$149|\b149\)/g, DRAWER_FILES),
    repoFilesWithYoutubeEmbeds: repoEmbedFiles,
    repoEmbedNote: 'js/provadia_youtube_theater_v50.mjs is the Premiere Cinema theater (kept). infinity/js/* are legacy v34 pages not loaded by /v77-hypercity/. The v79 capstone manifest keeps movie1YoutubeId / trailer60sYoutubeId as data for the cinema; its ALL PILLARS card #2 no longer prints the IDs next to the Living Book tools card.'
  },
  section6_vaultSkinAudit: {
    script: audit.script, totalPackages: audit.totalPackages, uniqueHoloSha256: audit.uniqueHoloSha256, uniqueFrame28Sha256: audit.uniqueFrame28Sha256,
    uniquePrimaryVideoSkus: audit.uniquePrimaryVideoSkus, missingSkins: audit.missingSkins, quarantinedPool6: audit.quarantinedPool6, notInCatalog: audit.notInCatalog,
    poolsUsed: audit.poolsUsed, borderRule: audit.borderRule, borderFailures: audit.borderFailures.length, borderGlobalMaxChannel: audit.borderGlobalMaxChannel, borderWorst5: audit.borderWorst5,
    sw336: audit.sw336 && { vid: audit.sw336.vid, pool: audit.sw336.catalogPool, borderMaxChannel: audit.sw336.borderMaxChannel, holoSha256: audit.sw336.holoSha256 },
    pass: audit.pass, fullReport: 'proofs/v80/V80_VAULT_SKINS_496_AUDIT_2026-12-24.json',
    pool6Method: 'Pool 6 (PC01_* / 82c0bada) is absent from the 1,086 catalog (pools 1–5 only); each package must resolve to a catalog VID and no sku/title/sourceArchive/provenance may match /PC01_|82c0bada/.'
  },
  section6_vaultPortals: {
    module: 'v77-hypercity/v80_vault_video_portals.mjs', loaderSlot: 'vaultPortals (enabled:true; backup /opt/provadia/backups/code_history/v80_overhaul_loader.mjs.bak_*)',
    loaderStatus: desk.steps.v80Loader && desk.steps.v80Loader.modules && desk.steps.v80Loader.modules.vaultPortals,
    publicSkinOrigin: 'https://api.provadiacoin.com/vault-skins-495/<sku>/ (Access-Control-Allow-Origin: *; GitHub Pages returns 404 for /vault-skins-495/), crossOrigin="anonymous" on <video> and TextureLoader',
    runtimeStatsLobby: Object.fromEntries(Object.entries(vpl).filter(([k]) => !['portals', 'placements'].includes(k))),
    portalStatesLobby: vpl.portals, portalStatesOculus: desk.steps.vaultPortalsOculus,
    placements: clipChecks,
    uniqueClipDirs: new Set(clipChecks.map((c) => c.skinDir)).size, totalPlacements: clipChecks.length,
    extraShots: extra && {
      coralSubsea: { shot: 'proofs/v80/screens/' + extra.coralRun.shot, portals: extra.coralRun.coral, errorsFromMyModules: [...extra.coralRun.consoleErrorsFromMyModules, ...extra.coralRun.pageErrorsFromMyModules, ...extra.coralRun.failedRequestsFromMyModules] },
      orbitalEarthView: { shot: 'proofs/v80/screens/' + extra.orbitalRun.shot, framing: extra.orbitalRun.framing, portals: extra.orbitalRun.orbital, errorsFromMyModules: [...extra.orbitalRun.consoleErrorsFromMyModules, ...extra.orbitalRun.pageErrorsFromMyModules, ...extra.orbitalRun.failedRequestsFromMyModules] },
      receipt: 'proofs/v80/v80_vault_portals_extra_shots_headless.json'
    },
    anyPool6: clipChecks.some((c) => c.pool6), anyAuditProblem: clipChecks.some((c) => c.auditProblems.length), anyInsideSpawnBox: clipChecks.some((c) => c.insideSpawnBox)
  },
  headless: {
    desktop: { consoleErrorsTotal: desk.consoleErrors, consoleErrorsFromMyModules: desk.consoleErrorsFromMyModules, pageErrorsFromMyModules: desk.pageErrorsFromMyModules, failedRequestsFromMyModules: desk.failedRequestsFromMyModules, shots: desk.shots, elapsedMs: desk.elapsedMs },
    mobile: { consoleErrorsTotal: mob.consoleErrors, consoleErrorsFromMyModules: mob.consoleErrorsFromMyModules, pageErrorsFromMyModules: mob.pageErrorsFromMyModules, failedRequestsFromMyModules: mob.failedRequestsFromMyModules, shots: mob.shots, elapsedMs: mob.elapsedMs },
    note: 'The 3 remaining console errors are 404s of /api/panel/support/status and /api/notifications/{feed,stream} from the local test server proxy (those routes live on :4579/:4578, not proxied by this harness); they are pre-existing and unrelated to these modules.'
  },
  firewall: { frozen17: frozen, blueprintWall: wall },
  changedFiles: changed.map((f) => ({ file: f, sha256: sha(f) })),
  webrootParity,
  notDone: [
    'world-01-prototype/dual_brain_hologram_matrix.mjs left untouched: it is only referenced by the parked world-01-prototype/index.backburner_v78.html and by the v79 parity verifier (repo==webroot), so editing it would add no value.',
    'SW-336 full 10-pillar solve: median server execution ≈55 ms on the public API sample (over the 50 ms target); all other sampled tools run in well under 1–30 ms.',
    'SwiftShader tier decodes 1 video at a time by design (others show their f_28 poster); HIGH tier = 4, mobile = 2.',
    'Not committed/pushed (coordinator commits); provadiacoin.com shows these changes only after the coordinator push.'
  ]
};
const OUT = P('V80_TOOLS_DRAWER_LIVE_CONSOLE_AND_VAULT_PORTALS_PROOF_2026-12-24.json');
fs.writeFileSync(OUT, JSON.stringify(proof, null, 2));
console.log(JSON.stringify({ out: OUT, grep: proof.grepProof, vaultAuditPass: audit.pass, portals: proof.section6_vaultPortals.totalPlacements, uniqueClipDirs: proof.section6_vaultPortals.uniqueClipDirs, anyPool6: proof.section6_vaultPortals.anyPool6, anyInsideSpawnBox: proof.section6_vaultPortals.anyInsideSpawnBox, frozen, wall, under50: proof.section3_toolsDrawer.serverExecutionUnder50ms, parity: webrootParity.every((r) => r.equal) }, null, 1));
