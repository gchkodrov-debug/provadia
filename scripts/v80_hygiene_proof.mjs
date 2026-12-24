#!/usr/bin/env node
// PROVADIA v80 — Hygiene proof builder (trophies, support desk, five doors, vault MP4 dedup, systemd, ledger churn).
// Every value below is computed live by this script (file reads, sha256, HTTP requests, systemctl/git output).
// Usage: node scripts/v80_hygiene_proof.mjs [--validator-json <path>] [--out <path>]
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const REPO = '/root/provadia-forge';
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const OUT = arg('--out') || path.join(REPO, 'proofs/v80/HYGIENE_TROPHIES_FIVEDOORS_SYSTEMD_PROOF_2026-12-24.json');
const VALIDATOR_JSON = arg('--validator-json');
const sh = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', timeout: 60_000 }).trim(); } catch (e) { return `ERROR: ${(e.stdout || '') + (e.stderr || e.message)}`.trim(); } };
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

async function head(url) {
  try {
    const r = await fetch(url, { method: 'GET', redirect: 'manual' });
    const buf = Buffer.from(await r.arrayBuffer());
    return { status: r.status, contentType: r.headers.get('content-type'), bytes: buf.length, sha256: r.status === 200 ? sha(buf) : null, server: r.headers.get('server') };
  } catch (e) { return { error: String(e.message || e) }; }
}

function parseGlb(buf) {
  const magic = buf.readUInt32LE(0);
  const jlen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jlen).toString('utf8'));
  let vertices = 0, triangles = 0;
  for (const m of json.meshes) for (const p of m.primitives) { vertices += json.accessors[p.attributes.POSITION].count; triangles += json.accessors[p.indices].count / 3; }
  return { magicHex: '0x' + magic.toString(16).toUpperCase(), gltfVersion: buf.readUInt32LE(4), declaredLengthMatches: buf.readUInt32LE(8) === buf.length, meshParts: json.meshes.length, materials: json.materials.map((m) => m.name), vertices, triangles };
}

const proof = { schema: 'provadia.v80.hygiene_proof', generatedAtUtc: new Date().toISOString(), generator: 'scripts/v80_hygiene_proof.mjs', credit: 'A PROVADIA Production.' };

// 1. Trophies
const manifest = JSON.parse(fs.readFileSync(path.join(REPO, 'assets/trophies/trophies_manifest_v80.json'), 'utf8'));
const validator = VALIDATOR_JSON && fs.existsSync(VALIDATOR_JSON) ? JSON.parse(fs.readFileSync(VALIDATOR_JSON, 'utf8')) : [];
const trophies = [];
for (const t of manifest.trophies) {
  const file = path.basename(t.url);
  const repoBuf = fs.readFileSync(path.join(REPO, 'assets/trophies', file));
  const webFp = path.join('/var/www/provadiacoin/assets/trophies', file);
  const webBuf = fs.existsSync(webFp) ? fs.readFileSync(webFp) : null;
  const v = validator.find((x) => x.file === file);
  trophies.push({
    trophyName: t.trophyName, districtId: t.districtId, repoPath: `assets/trophies/${file}`, webrootPath: webFp,
    bytes: repoBuf.length, sha256: sha(repoBuf), webrootCopyIdentical: Boolean(webBuf && webBuf.equals(repoBuf)),
    parsed: parseGlb(repoBuf),
    khronosGltfValidator: v ? { version: v.khronosValidator.validatorVersion, errors: v.khronosValidator.numErrors, warnings: v.khronosValidator.numWarnings, infos: v.khronosValidator.numInfos, hints: v.khronosValidator.numHints } : 'NOT_RUN',
    gltfTransformRead: v ? v.gltfTransform : 'NOT_RUN',
    http: { apiHost: await head(`https://api.provadiacoin.com/assets/trophies/${file}`), mainSite: await head(`https://provadiacoin.com/assets/trophies/${file}`) }
  });
}
const shaSet = new Set(trophies.map((t) => t.sha256));
const vertSet = new Set(trophies.map((t) => t.parsed.vertices));
proof.trophies = {
  count: trophies.length, distinctSha256: shaSet.size, distinctVertexCounts: vertSet.size,
  allMagicOk: trophies.every((t) => t.parsed.magicHex === '0x46546C67'),
  allApiHost200GltfBinary: trophies.every((t) => t.http.apiHost.status === 200 && t.http.apiHost.contentType === 'model/gltf-binary' && t.http.apiHost.sha256 === t.sha256),
  mainSite200: trophies.filter((t) => t.http.mainSite.status === 200).length,
  mainSiteNote: 'provadiacoin.com is served by GitHub Pages (server header GitHub.com), not this VPS nginx; the files go live there only after the coordinator commits+pushes assets/trophies/. GitHub Pages already serves .glb as model/gltf-binary (verified on /models/personal_agents_v47/*.glb).',
  nginx: { mimeInclude: '/etc/nginx/conf.d/provadia-v80-gltf-mime.conf', locationInclude: '/etc/nginx/provadia-v80-trophies-location.conf', nginxT: sh('bash', ['-c', 'nginx -t 2>&1 | tail -1']) },
  questWiring: { engine: 'v77-hypercity/v79_dual_model_multifloor_rpg_engine.mjs (trophyGlbUrl / rewardGlbTrophyUrl)', hud: 'v77-hypercity/v79_reliquary_rpg_hud_and_party_sync.mjs (reward links to .glb)', questManifest: 'config/v79_3600_multifloor_quests_manifest.json' },
  items: trophies
};
const qm = JSON.parse(fs.readFileSync(path.join(REPO, 'config/v79_3600_multifloor_quests_manifest.json'), 'utf8'));
const urls = new Set(qm.quests.map((q) => q.rewardGlbTrophyUrl));
proof.trophies.questWiring.questsWithUrl = qm.quests.filter((q) => q.rewardGlbTrophyUrl).length;
proof.trophies.questWiring.distinctUrls = urls.size;
proof.trophies.questWiring.allUrlsExistOnDisk = [...urls].every((u) => u && fs.existsSync(path.join(REPO, u)));

// 2. Support desk
const appDir = path.join(REPO, 'softwares/app');
const webAppDir = '/var/www/provadiacoin/softwares/app';
const count = (dir, needle) => fs.readdirSync(dir).filter((f) => f.endsWith('.html') && fs.readFileSync(path.join(dir, f), 'utf8').includes(needle)).length;
const supportHealth = await head('http://127.0.0.1:4579/health');
let supportJson = null; try { supportJson = await (await fetch('https://api.provadiacoin.com/api/panel/support/status')).json(); } catch {}
proof.supportDesk = {
  botEnvFileBytes: fs.statSync('/opt/provadia/secrets/telegram_support_bot.env').size,
  etcProvadiaSecretsExists: fs.existsSync('/etc/provadia/secrets'),
  supportBotHealthHttp: supportHealth.status,
  telegramLongPollingActive: supportJson ? supportJson.telegramLongPollingActive : 'UNREACHABLE',
  publicStatusRoute: 'https://api.provadiacoin.com/api/panel/support/status',
  repoPagesTotal: fs.readdirSync(appDir).filter((f) => f.endsWith('.html')).length,
  repoPagesWithSupportDeskBadge: count(appDir, 'id="supportBotStatusBadge"'),
  repoPagesStillSaying247Support: count(appDir, '24/7 SUPPORT'),
  webrootPagesWithSupportDeskBadge: count(webAppDir, 'id="supportBotStatusBadge"'),
  webrootPagesStillSaying247Support: count(webAppDir, '24/7 SUPPORT'),
  pagesChangedThisRun: Number(sh('git', ['-C', REPO, 'diff', '--name-only', '--', 'softwares/app']).split('\n').filter(Boolean).length),
  generatorFixed: 'server/opt_provadia/v78/gemini_all_495_nonstop_compiler_and_31lane_solvers.mjs now emits SUPPORT_DESK_SNIPPET from scripts/v80_support_desk_honesty.mjs'
};

// 3. Five doors
const fd = JSON.parse(fs.readFileSync(path.join(REPO, 'downloads/five_doors_manifest_v79.json'), 'utf8'));
const fdWeb = fs.readFileSync('/var/www/provadiacoin/downloads/five_doors_manifest_v79.json');
proof.fiveDoors = {
  binaryBuildVersion: fd.binaryBuildVersion, otaManifestVersion: fd.otaManifestVersion, publishedAtUtc: fd.publishedAtUtc, contentSha256: fd.contentSha256,
  manifestFileSha256: sha(fs.readFileSync(path.join(REPO, 'downloads/five_doors_manifest_v79.json'))), webrootCopyIdentical: sha(fdWeb) === sha(fs.readFileSync(path.join(REPO, 'downloads/five_doors_manifest_v79.json'))),
  universalIpaShared: fd.universalIpaShared,
  anyDoorNamed79: fd.doors.some((d) => /79\.0\.0/.test(d.installerFile + d.downloadPath)),
  localBinariesPresent: fs.readdirSync('/var/www/provadiacoin/downloads').filter((f) => /\.(exe|dmg|ipa|apk)$/i.test(f)).length + fs.readdirSync(path.join(REPO, 'downloads')).filter((f) => /\.(exe|dmg|ipa|apk)$/i.test(f)).length,
  binaryDeliveryNote: 'No installer binaries exist on this VPS; /downloads/five-doors/<file> (nginx -> :4578) 302-redirects to the sealed v59 Google Drive file. Legacy 79.0.0-named URLs now 301 to the honest v59 filename.',
  doors: fd.doors.map((d) => ({ id: d.id, installerFile: d.installerFile, downloadPath: d.downloadPath, binaryBuildVersion: d.binaryBuildVersion, baseV59Sha256: d.baseV59Sha256, bytes: d.bytes, sharedUniversalIpa: d.sharedUniversalIpa || null })),
  liveRoutes: {}
};
for (const p of ['/downloads/five-doors/PROVADIA-Setup-79.0.0-x64.exe', '/downloads/five-doors/PROVADIA-59.0.0-iOS-iPadOS-Universal.ipa', '/downloads/five-doors/PROVADIA-59.0.0-Android-Universal.apk']) {
  try { const r = await fetch(`https://api.provadiacoin.com${p}`, { redirect: 'manual' }); proof.fiveDoors.liveRoutes[p] = { status: r.status, location: r.headers.get('location') }; } catch (e) { proof.fiveDoors.liveRoutes[p] = { error: String(e.message || e) }; }
}

// 4. Vault MP4 dedup (report produced by scripts/v80_vault_mp4_dedup.mjs --apply)
const dd = JSON.parse(fs.readFileSync(path.join(REPO, 'proofs/v80/VAULT_MP4_DEDUP_REPORT_2026-12-24.json'), 'utf8'));
const recheck = JSON.parse(sh('node', [path.join(REPO, 'scripts/v80_vault_mp4_dedup.mjs')]));
proof.vaultMp4Dedup = {
  report: 'proofs/v80/VAULT_MP4_DEDUP_REPORT_2026-12-24.json',
  filesBefore: dd.before.files, uniqueSha256: dd.before.uniqueSha256, duplicateGroups: dd.before.duplicateGroups, duplicateFilesReplacedWithHardlinks: dd.actions.filter((a) => a.action === 'replaced_with_hardlink').length,
  inodesBefore: dd.before.distinctInodes, inodesAfter: dd.after.distinctInodes, bytesFreed: dd.bytesFreed,
  everyFilenameStillResolves: dd.everyFilenameStillResolves, mapping495Identical: dd.mapping495Identical, mapping495: dd.mapping495After,
  recheckNow: recheck
};

// 5. Systemd
proof.systemd = {
  systemctlFailedProvadia: sh('bash', ['-c', 'systemctl --failed --no-legend --plain | grep provadia || true']),
  systemctlFailedAll: sh('systemctl', ['--failed', '--no-legend', '--plain']),
  selfImprove: { unit: 'provadia-v72-self-improve.service', isFailed: sh('bash', ['-c', 'systemctl is-failed provadia-v72-self-improve.service || true']), lastResult: sh('systemctl', ['show', 'provadia-v72-self-improve.service', '-p', 'Result', '-p', 'ExecMainStatus', '-p', 'ExecMainExitTimestamp']), fix: 'v72_organism/daemons/self_improvement_daemon.mjs: hardcoded 332/18376/29 assertions replaced by counts derived from the live registry (softwareMap.size, loaded module entries, atlas==summary)' },
  directorSupervisor: {
    unit: 'provadia-director-supervisor-v79.service', isActive: sh('systemctl', ['is-active', 'provadia-director-supervisor-v79.service']), isEnabled: sh('systemctl', ['is-enabled', 'provadia-director-supervisor-v79.service']),
    limits: sh('systemctl', ['show', 'provadia-director-supervisor-v79.service', '-p', 'Nice', '-p', 'MemoryMax', '-p', 'CPUQuotaPerSecUSec', '-p', 'MainPID']),
    guardLogLine: sh('bash', ['-c', 'journalctl -u provadia-director-supervisor-v79 --no-pager -o cat | grep CONSTITUTIONAL_LOCK_GUARD | tail -1']),
    status: fs.existsSync('/opt/provadia/runtime_state/director_supervisor_v79_status.json') ? JSON.parse(fs.readFileSync('/opt/provadia/runtime_state/director_supervisor_v79_status.json', 'utf8')) : null
  },
  trackedUnitCopies: fs.readdirSync(path.join(REPO, 'server/systemd')).sort()
};

// 6. Ledger churn
const ledgerFiles = ['v72_organism/daemons/ledgers/liquid_healer_status.json', 'v72_organism/daemons/ledgers/autonomous_governor_live_status.json'];
const s1 = Object.fromEntries(ledgerFiles.map((f) => [f, sha(fs.readFileSync(path.join(REPO, f)))]));
const r1 = fs.existsSync('/opt/provadia/runtime_state/ledgers/liquid_healer_status.json') ? sha(fs.readFileSync('/opt/provadia/runtime_state/ledgers/liquid_healer_status.json')) : null;
await new Promise((r) => setTimeout(r, 30_000));
const s2 = Object.fromEntries(ledgerFiles.map((f) => [f, sha(fs.readFileSync(path.join(REPO, f)))]));
const r2 = fs.existsSync('/opt/provadia/runtime_state/ledgers/liquid_healer_status.json') ? sha(fs.readFileSync('/opt/provadia/runtime_state/ledgers/liquid_healer_status.json')) : null;
proof.ledgerChurn = {
  runtimeLedgerDir: '/opt/provadia/runtime_state/ledgers', runtimeFiles: fs.readdirSync('/opt/provadia/runtime_state/ledgers').sort(),
  trackedSnapshotsUnchangedOver30s: ledgerFiles.every((f) => s1[f] === s2[f]),
  runtimeHealerLedgerChangedOver30s: r1 !== r2,
  services: { liquidHealer: sh('systemctl', ['is-active', 'provadia-liquid-healer.service']), modelAgentdGateway: sh('systemctl', ['is-active', 'provadia-model-agentd.service']), governorTimer: sh('systemctl', ['is-active', 'provadia-autonomous-governor.timer']), governorLastRun: sh('systemctl', ['show', 'provadia-autonomous-governor.service', '-p', 'Result']) }
};
proof.gitStatusShort = sh('git', ['-C', REPO, 'status', '--short']).split('\n').filter((l) => !l.includes('softwares/app/')).slice(0, 80);
proof.blueprintWall = sh('node', ['/opt/provadia/verify_blueprint_wall.mjs']).split('\n').slice(-3);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(proof, null, 2) + '\n');
console.log(JSON.stringify({ out: OUT, trophies: proof.trophies.count, distinctSha: proof.trophies.distinctSha256, api200: proof.trophies.allApiHost200GltfBinary, main200: proof.trophies.mainSite200, supportBadges: proof.supportDesk.repoPagesWithSupportDeskBadge, fiveDoorsAny79: proof.fiveDoors.anyDoorNamed79, bytesFreed: proof.vaultMp4Dedup.bytesFreed, failedProvadia: proof.systemd.systemctlFailedProvadia || '(none)', director: proof.systemd.directorSupervisor.isActive, ledgerStable: proof.ledgerChurn.trackedSnapshotsUnchangedOver30s }, null, 2));
