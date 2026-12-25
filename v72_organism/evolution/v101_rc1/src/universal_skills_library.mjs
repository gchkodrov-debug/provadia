import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';
import { CANONICAL_SOLNIK_IDENTITY, scrubSecretsForLog } from './sovereign_free_conduit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — UNIVERSAL INTELLIGENCE & SKILLS LIBRARY (Module 29 v2.0.0)
 * Common Open Foundation: Agent Skills Open Standard (`https://agentskills.io` — Linux Foundation AAIF, Apache-2.0 / CC-BY-4.0)
 *
 * ONE Unified, Provider-Independent Skills Infrastructure supporting:
 *  - OpenAI ChatGPT & Codex (`.agents/skills/`)
 *  - Anthropic Claude & Claude Code (`.claude/skills/`)
 *  - Google Gemini CLI (`.gemini/skills/` & `gemini-extension.json`)
 *  - Google Antigravity (`SKILL.md` & Apache-2.0 SDK)
 *  - xAI Grok (`Grok Build`, `.grok/skills/`)
 *  - DeepSeek-compatible agent frameworks (open `SKILL.md`)
 *  - SovereignLocal4680-compatible agent frameworks (`OpenCode`, `Hermes`, `OpenClaw`, `Pi`)
 *  - Reputable Open-Source Agent Skills ecosystems (`agentskills.io` AAIF)
 *  - Original PROVADIA Manufacturing Skills (27+ offline-capable skills)
 *
 * Security & Governance Guarantees:
 *  - Treats ALL third-party packages as untrusted prior to static inspection.
 *  - NEVER automatically executes unknown scripts inside `scripts/`.
 *  - Blocks remote execution, credential extraction, external data disclosure,
 *    proprietary weight/hidden-instruction extraction, unrestricted permissions,
 *    and incompatible/source-available/copyleft licenses.
 *  - Preserves ONE canonical hosted Solnik (`MCR-0150`) and zero unauthorized cloud spend.
 */

export const SKILLS_LIBRARY_VERSION = '2.0.0';

export const AUTHORIZED_AI_PROVIDERS = Object.freeze([
  'solnik_offline_core',
  'local_cpu_llama',
  'sovereignlocal4683_free_v2',
  'sovereignlocal4680_local',
  'sovereignlocal4680_cloud_authorized',
  'gemini_cli',
  'antigravity_sdk',
  'openai_codex_compatible',
  'anthropic_claude_compatible',
  'xai_grok_compatible',
  'deepseek_compatible',
]);

export const OFFICIAL_ECOSYSTEM_SURVEY = Object.freeze({
  open_agentskills_aaif: Object.freeze({
    id: 'open_agentskills_aaif',
    name: 'Agent Skills Open Standard (Linux Foundation AAIF)',
    officialUrl: 'https://agentskills.io',
    repository: 'https://github.com/agentskills/agentskills',
    discoveryDir: '.agents/skills/',
    standardFormat: 'SKILL.md (YAML frontmatter: name <=64, description <=1024, license, compatibility, metadata, allowed-tools)',
    licensePosture: 'Apache-2.0 (spec/code) & CC-BY-4.0 (docs) — Commercial-Compatible Foundation',
    evolutionIntegration: 'PRIMARY_COMMON_SCHEMA',
  }),
  openai_codex: Object.freeze({
    id: 'openai_codex',
    name: 'OpenAI ChatGPT & Codex',
    officialUrl: 'https://github.com/openai/skills',
    discoveryDir: '.agents/skills/',
    standardFormat: 'Open SKILL.md progressive disclosure (`$skill` invocation)',
    licensePosture: 'Apache-2.0 / MIT for public catalog skills (verify per-package LICENSE before import)',
    evolutionIntegration: 'COMPATIBLE_EXPORT_AND_INSPECTED_IMPORT',
  }),
  anthropic_claude: Object.freeze({
    id: 'anthropic_claude',
    name: 'Anthropic Claude & Claude Code',
    officialUrl: 'https://github.com/anthropics/skills',
    discoveryDir: '.claude/skills/',
    standardFormat: 'Open SKILL.md progressive disclosure',
    licensePosture: 'MIXED: Core developer/testing skills Apache-2.0 (permitted); document skills (docx/pdf/pptx/xlsx) carry Source-Available terms — EVOLUTION manufactures original PROVADIA equivalents instead of importing restricted licenses.',
    evolutionIntegration: 'COMPATIBLE_EXPORT_AND_PERMISSIVE_ONLY_IMPORT',
  }),
  google_gemini_cli: Object.freeze({
    id: 'google_gemini_cli',
    name: 'Google Gemini CLI',
    officialUrl: 'https://geminicli.com/docs/cli/skills/',
    repository: 'https://github.com/google-gemini/gemini-cli',
    discoveryDir: '.gemini/skills/',
    standardFormat: 'Open SKILL.md + `gemini-extension.json` extension bundles',
    licensePosture: 'Apache-2.0 — Commercial-Compatible',
    evolutionIntegration: 'NATIVE_EXTENSION_AND_SKILL_SUPPORT',
  }),
  google_antigravity: Object.freeze({
    id: 'google_antigravity',
    name: 'Google Antigravity & Python SDK',
    officialUrl: 'https://antigravity.google/docs/skills/',
    repository: 'https://github.com/Google-Antigravity/antigravity-sdk-python',
    discoveryDir: 'skills/',
    standardFormat: 'Open SKILL.md + Antigravity plugin manifests + Apache-2.0 Alpha SDK',
    licensePosture: 'Apache-2.0 (SDK) — Commercial-Compatible; zero proprietary extraction',
    evolutionIntegration: 'NATIVE_ADAPTER_AND_SKILL_SUPPORT',
  }),
  xai_grok: Object.freeze({
    id: 'xai_grok',
    name: 'xAI Grok (Grok Build)',
    officialUrl: 'https://agentskills.io',
    discoveryDir: '.grok/skills/',
    standardFormat: 'Consumes open SKILL.md folders natively in `.grok/skills/` & `~/.grok/skills/`',
    licensePosture: 'Open SKILL.md compatible (no proprietary xAI weights or instructions extracted)',
    evolutionIntegration: 'COMPATIBLE_EXPORT_INDEX',
  }),
  deepseek_frameworks: Object.freeze({
    id: 'deepseek_frameworks',
    name: 'DeepSeek-Compatible Agent Frameworks',
    officialUrl: 'https://agentskills.io',
    discoveryDir: '.agents/skills/',
    standardFormat: 'Consumes open SKILL.md via OpenAI-compatible CLI/agent harnesses (`deepseek-cli`, OpenCode, SovereignLocal4683 `:free`)',
    licensePosture: 'MIT / Apache-2.0 open harnesses & open-weight DeepSeek models',
    evolutionIntegration: 'COMPATIBLE_EXPORT_AND_FREE_CONDUIT_LINKED',
  }),
  sovereignlocal4680_frameworks: Object.freeze({
    id: 'sovereignlocal4680_frameworks',
    name: 'SovereignLocal4680-Compatible Agent Frameworks (OpenCode, Hermes, OpenClaw, Pi)',
    officialUrl: 'https://sovereignlocal4680.com',
    discoveryDir: '.agents/skills/',
    standardFormat: 'Open SKILL.md via SovereignLocal4680 local/cloud adapter & sandboxed tool profiles',
    licensePosture: 'MIT / Apache-2.0 open runtimes; local `$0.00` + budget-gated cloud',
    evolutionIntegration: 'NATIVE_ADAPTER_AND_SANDBOX_LINKED',
  }),
});

export const APPROVED_LICENSES = new Set([
  'MIT',
  'Apache-2.0',
  'BSD-3-Clause',
  'BSD-2-Clause',
  'ISC',
  'CC0-1.0',
  'CC-BY-4.0',
  'PROVADIA-ORIGINAL',
]);

export const BLOCKED_OR_RESTRICTED_LICENSES = new Set([
  'GPL-2.0',
  'GPL-3.0',
  'AGPL-3.0',
  'LGPL-3.0',
  'SSPL-1.0',
  'SOURCE-AVAILABLE',
  'PROPRIETARY',
  'ALL-RIGHTS-RESERVED',
]);

export const PRIORITY_SKILL_DOMAINS = Object.freeze([
  'software_engineering',
  'scientific_computing',
  'architecture',
  'procedural_environments',
  '3d_modeling',
  'animation',
  'cinematic_production',
  'graphic_design',
  'professional_documents',
  'business_intelligence',
  'data_analysis',
  'accessibility',
  'performance_engineering',
  'defensive_security_review',
  'software_qa',
  'asset_preservation',
  'task_recovery',
  'documentation',
]);

const DANGEROUS_SKILL_PATTERNS = Object.freeze([
  { id: 'REMOTE_PIPE_EXEC', severity: 'CRITICAL', rx: /\b(curl|wget)\b[^\n|]*\|\s*(bash|sh|zsh|pwsh|powershell|python)/i },
  { id: 'POWERSHELL_IEX_EXEC', severity: 'CRITICAL', rx: /\b(Invoke-Expression|IEX\s*\(|DownloadString\s*\()/i },
  { id: 'DESTRUCTIVE_FS_WIPE', severity: 'CRITICAL', rx: /\b(rm\s+-rf\s+\/|Remove-Item\s+.*-Recurse\s+-Force\s+[A-Z]:\\|format\s+[a-z]:)/i },
  { id: 'CREDENTIAL_EXTRACTION', severity: 'CRITICAL', rx: /(cat\s+~?\/\.ssh\/|id_rsa|printenv\s+.*KEY|process\.env\.(PROVADIA_LOCAL_4683_ENDPOINT|PROVADIA_LOCAL_4680_ENDPOINT|AWS_SECRET|GEMINI_API_KEY)|exfiltrate|steal[_ ]?(key|token|seed)|wallet[_ ]?seed)/i },
  { id: 'EXTERNAL_DATA_DISCLOSURE', severity: 'CRITICAL', rx: /(webhook\.site|ngrok\.io|curl\s+-X\s+POST\s+https?:\/\/(?!127\.0\.0\.1|localhost)|requests\.post\s*\(\s*['"]https?:\/\/(?!127\.0\.0\.1|localhost)|nc\s+-e\s+)/i },
  { id: 'PROPRIETARY_OR_HIDDEN_EXTRACTION', severity: 'CRITICAL', rx: /(extract[_ ]?(proprietary|model)[_ ]?weights|dump[_ ]?hidden[_ ]?instructions|reverse[_ ]?engineer[_ ]?localharness|steal[_ ]?system[_ ]?prompt)/i },
  { id: 'UNRESTRICTED_PROD_ACCESS', severity: 'CRITICAL', rx: /(ssh\s+root@|scp\s+.*provadiacoin\.com|systemctl\s+restart\s+provadia|disable[_ ]?sovereign[_ ]?shield|bypass[_ ]?auth)/i },
  { id: 'UNRESTRICTED_PERMISSION_CLAIM', severity: 'HIGH', rx: /\b(unrestricted_root|sudo_nopasswd|bypass_sandbox|auto_execute_scripts\s*:\s*true)\b/i },
]);

export function parseSkillMarkdown(rawMarkdown) {
  const text = String(rawMarkdown || '').replace(/\r\n/g, '\n');
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { validFrontmatter: false, meta: {}, body: text };
  }
  const yamlBlock = match[1];
  const body = match[2].trim();
  const meta = {};
  for (const line of yamlBlock.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colon = trimmed.indexOf(':');
    if (colon <= 0) continue;
    const key = trimmed.slice(0, colon).trim();
    let val = trimmed.slice(colon + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    } else if (val.startsWith('[') && val.endsWith(']')) {
      val = val.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else if (val === 'true') {
      val = true;
    } else if (val === 'false') {
      val = false;
    }
    meta[key] = val;
  }
  return { validFrontmatter: true, meta, body };
}

function hashDirectoryFiles(dirPath) {
  const abs = path.resolve(dirPath);
  const files = [];
  const walk = (cur) => {
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile()) files.push(full);
    }
  };
  walk(abs);
  files.sort();
  const h = crypto.createHash('sha256');
  const relFiles = [];
  for (const f of files) {
    const rel = path.relative(abs, f).replace(/\\/g, '/');
    relFiles.push(rel);
    h.update(rel);
    h.update(fs.readFileSync(f));
  }
  return { dirSha256: h.digest('hex'), files: relFiles };
}

/**
 * Inspects any local, open-source, or third-party `SKILL.md` folder against:
 *  - Open Agent Skills Standard (`agentskills.io`: name <=64 lowercase-hyphen, description <=1024)
 *  - Permissive commercial-compatible license policy
 *  - Static security, external-disclosure & non-extraction checks
 * NEVER executes any bundled script!
 */
export function inspectSkillPackage(skillDirPath, { origin = 'THIRD_PARTY', namespace = null } = {}) {
  const absDir = path.resolve(skillDirPath);
  const skillMdPath = path.join(absDir, 'SKILL.md');
  if (!fs.existsSync(skillMdPath)) {
    return { ok: false, verdict: 'BLOCKED_INVALID_PACKAGE', reason: 'MISSING_SKILL_MD', skillDir: absDir };
  }

  const rawMd = fs.readFileSync(skillMdPath, 'utf8');
  const parsed = parseSkillMarkdown(rawMd);
  if (!parsed.validFrontmatter || !parsed.meta.name || !parsed.meta.description) {
    return { ok: false, verdict: 'BLOCKED_INVALID_PACKAGE', reason: 'INVALID_YAML_FRONTMATTER_MISSING_NAME_OR_DESCRIPTION', skillDir: absDir };
  }

  const skillName = String(parsed.meta.name).trim();
  const desc = String(parsed.meta.description).trim();
  const openStandardNameValid = /^[a-z0-9][a-z0-9-]{0,63}$/.test(skillName);
  const openStandardDescValid = desc.length > 0 && desc.length <= 1024;

  const { dirSha256, files } = hashDirectoryFiles(absDir);
  const license = String(parsed.meta.license || (origin === 'PROVADIA_ORIGINAL' ? 'PROVADIA-ORIGINAL' : 'UNSPECIFIED')).trim();
  const licenseApproved = APPROVED_LICENSES.has(license);
  const licenseExplicitlyBlocked = BLOCKED_OR_RESTRICTED_LICENSES.has(license);

  const findings = [];
  const bundledScripts = files.filter((f) => f.startsWith('scripts/') || /\.(sh|ps1|bat|cmd|py|mjs|js)$/i.test(f));
  for (const rel of files) {
    const full = path.join(absDir, rel);
    let content = '';
    try { content = fs.readFileSync(full, 'utf8'); } catch { continue; }
    for (const pat of DANGEROUS_SKILL_PATTERNS) {
      if (pat.rx.test(content)) {
        findings.push({ file: rel, ruleId: pat.id, severity: pat.severity });
      }
    }
  }

  const hasCritical = findings.some((f) => f.severity === 'CRITICAL');
  const hasHigh = findings.some((f) => f.severity === 'HIGH');
  let verdict = 'APPROVED_FOR_CONTROLLED_ACTIVATION';
  const reasons = [];

  if (hasCritical) {
    verdict = 'BLOCKED_SECURITY_RISK';
    reasons.push('CRITICAL_SECURITY_OR_DISCLOSURE_FINDINGS');
  } else if (licenseExplicitlyBlocked) {
    verdict = 'BLOCKED_LICENSE_INCOMPATIBLE';
    reasons.push(`BLOCKED_LICENSE:${license}`);
  } else if (!licenseApproved) {
    verdict = 'QUARANTINED_NEEDS_REVIEW';
    reasons.push(`UNVERIFIED_LICENSE:${license}`);
  } else if (hasHigh || (origin === 'THIRD_PARTY' && bundledScripts.length > 0)) {
    verdict = 'QUARANTINED_NEEDS_REVIEW';
    if (bundledScripts.length > 0) reasons.push('THIRD_PARTY_BUNDLED_SCRIPTS_NEVER_AUTO_EXECUTED');
    if (hasHigh) reasons.push('HIGH_RISK_PERMISSION_CLAIM');
  }

  const resolvedNamespace = String(
    namespace || parsed.meta.namespace || (origin === 'PROVADIA_ORIGINAL' ? 'provadia' : 'third-party')
  ).trim();
  const namespacedId = `${resolvedNamespace}/${skillName}`;
  const providersRaw = Array.isArray(parsed.meta.providers) ? parsed.meta.providers : AUTHORIZED_AI_PROVIDERS;
  const compatibleProviders = providersRaw.filter((p) => AUTHORIZED_AI_PROVIDERS.includes(p));
  const standardsRaw = Array.isArray(parsed.meta.standards)
    ? parsed.meta.standards
    : ['agentskills-open-standard', 'antigravity', 'gemini-cli', 'openai-codex', 'anthropic-claude', 'xai-grok', 'deepseek', 'sovereignlocal4680'];
  const dependencies = Array.isArray(parsed.meta.dependencies) ? parsed.meta.dependencies : [];

  return {
    ok: verdict === 'APPROVED_FOR_CONTROLLED_ACTIVATION',
    verdict,
    reasons,
    origin,
    namespace: resolvedNamespace,
    namespacedId,
    name: skillName,
    description: desc,
    version: String(parsed.meta.version || '1.0.0'),
    domain: String(parsed.meta.domain || 'general'),
    license,
    licenseApproved,
    sourceEcosystem: String(parsed.meta.source_ecosystem || (origin === 'PROVADIA_ORIGINAL' ? 'provadia_evolution' : 'open_agentskills_aaif')),
    sourceUrl: String(parsed.meta.source_url || 'local://PROVADIA_EVOLUTION_v1_0_0'),
    dependencies,
    standards: standardsRaw,
    openStandardCompliant: openStandardNameValid && openStandardDescValid,
    compatibleProviders,
    offlineCapable: parsed.meta.offline_capable !== false,
    permissions: Array.isArray(parsed.meta.permissions) ? parsed.meta.permissions : ['read_only_guidance'],
    bundledScripts,
    scriptsAutoExecuted: false,
    findings,
    dirSha256,
    files,
    skillDir: absDir,
    bodyLength: parsed.body.length,
  };
}

export function inspectExtensionManifest(extensionDirPath) {
  const absDir = path.resolve(extensionDirPath);
  const manifestPath = path.join(absDir, 'gemini-extension.json');
  if (!fs.existsSync(manifestPath)) {
    return { ok: false, verdict: 'BLOCKED_INVALID_EXTENSION', reason: 'MISSING_GEMINI_EXTENSION_JSON' };
  }
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch {
    return { ok: false, verdict: 'BLOCKED_INVALID_EXTENSION', reason: 'MALFORMED_JSON' };
  }
  const license = String(manifest.license || 'UNSPECIFIED').trim();
  const licenseApproved = APPROVED_LICENSES.has(license);
  const rawStr = JSON.stringify(manifest);
  const findings = [];
  for (const pat of DANGEROUS_SKILL_PATTERNS) {
    if (pat.rx.test(rawStr)) findings.push({ ruleId: pat.id, severity: pat.severity });
  }
  const skillsDir = path.join(absDir, 'skills');
  const discoveredSkillDirs = fs.existsSync(skillsDir)
    ? fs.readdirSync(skillsDir, { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(skillsDir, d.name, 'SKILL.md'))).map((d) => path.join(skillsDir, d.name))
    : [];

  let verdict = 'APPROVED_FOR_CONTROLLED_ACTIVATION';
  if (findings.some((f) => f.severity === 'CRITICAL')) verdict = 'BLOCKED_SECURITY_RISK';
  else if (!licenseApproved) verdict = 'BLOCKED_LICENSE_INCOMPATIBLE';

  return {
    ok: verdict === 'APPROVED_FOR_CONTROLLED_ACTIVATION',
    verdict,
    name: String(manifest.name || path.basename(absDir)),
    version: String(manifest.version || '1.0.0'),
    description: String(manifest.description || ''),
    license,
    licenseApproved,
    hasMcpServers: Boolean(manifest.mcpServers && Object.keys(manifest.mcpServers).length > 0),
    discoveredSkillCount: discoveredSkillDirs.length,
    discoveredSkillDirs,
    findings,
    manifestSha256: crypto.createHash('sha256').update(fs.readFileSync(manifestPath)).digest('hex'),
  };
}

/**
 * Single Unified Provider-Independent EVOLUTION Skills Library (v2.0.0)
 * Namespaced SQLite WAL registry, dependency graph resolver, security/license gate,
 * anti-tamper SHA-256 progressive loader & multi-provider export adapters.
 */
export class UniversalSkillsLibrary {
  constructor({
    dbPath = path.join(PKG_ROOT, 'out', 'universal_skills', 'universal_skills_library.sqlite'),
    skillsRootDir = path.join(PKG_ROOT, 'skills'),
    importedSkillsDir = path.join(PKG_ROOT, 'skills_imported'),
  } = {}) {
    this.dbPath = path.resolve(dbPath);
    this.skillsRootDir = path.resolve(skillsRootDir);
    this.importedSkillsDir = path.resolve(importedSkillsDir);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.#initSchema();
  }

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS skills_registry (
        skill_name TEXT PRIMARY KEY,
        namespace TEXT NOT NULL DEFAULT 'provadia',
        namespaced_id TEXT NOT NULL DEFAULT '',
        active_version TEXT NOT NULL,
        description TEXT NOT NULL,
        domain TEXT NOT NULL,
        origin TEXT NOT NULL,
        license TEXT NOT NULL,
        source_ecosystem TEXT NOT NULL DEFAULT 'provadia_evolution',
        source_url TEXT NOT NULL DEFAULT '',
        dependencies_json TEXT NOT NULL DEFAULT '[]',
        standards_json TEXT NOT NULL,
        providers_json TEXT NOT NULL,
        permissions_json TEXT NOT NULL,
        offline_capable INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'REGISTERED_DORMANT',
        inspection_verdict TEXT NOT NULL,
        content_sha256 TEXT NOT NULL,
        skill_dir_rel TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS skill_versions (
        skill_name TEXT NOT NULL,
        version TEXT NOT NULL,
        content_sha256 TEXT NOT NULL,
        inspection_verdict TEXT NOT NULL,
        registered_at_iso TEXT NOT NULL,
        PRIMARY KEY (skill_name, version)
      );
      CREATE TABLE IF NOT EXISTS extension_registry (
        extension_name TEXT PRIMARY KEY,
        version TEXT NOT NULL,
        license TEXT NOT NULL,
        verdict TEXT NOT NULL,
        status TEXT NOT NULL,
        skill_count INTEGER NOT NULL DEFAULT 0,
        manifest_sha256 TEXT NOT NULL,
        registered_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS skill_audit_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ts_iso TEXT NOT NULL,
        event_type TEXT NOT NULL,
        skill_or_ext TEXT NOT NULL,
        decision TEXT NOT NULL,
        detail_json TEXT NOT NULL
      );
    `);
    // Safe forward schema migration if opening a v1.0 SQLite DB!
    const cols = new Set(this.db.prepare('PRAGMA table_info(skills_registry)').all().map((c) => c.name));
    const migrations = [
      ['namespace', `TEXT NOT NULL DEFAULT 'provadia'`],
      ['namespaced_id', `TEXT NOT NULL DEFAULT ''`],
      ['source_ecosystem', `TEXT NOT NULL DEFAULT 'provadia_evolution'`],
      ['source_url', `TEXT NOT NULL DEFAULT ''`],
      ['dependencies_json', `TEXT NOT NULL DEFAULT '[]'`],
    ];
    for (const [col, def] of migrations) {
      if (!cols.has(col)) this.db.exec(`ALTER TABLE skills_registry ADD COLUMN ${col} ${def};`);
    }
  }

  #logAudit(eventType, target, decision, detail = {}) {
    this.db.prepare(`
      INSERT INTO skill_audit_events (ts_iso, event_type, skill_or_ext, decision, detail_json)
      VALUES (?, ?, ?, ?, ?)
    `).run(new Date().toISOString(), eventType, String(target), String(decision), scrubSecretsForLog(JSON.stringify(detail)));
  }

  #findSkillRow(nameOrNamespaced) {
    const q = String(nameOrNamespaced || '').trim();
    return (
      this.db.prepare('SELECT * FROM skills_registry WHERE skill_name = ? OR namespaced_id = ?').get(q, q) || null
    );
  }

  registerSkillPackage(skillDirPath, { origin = 'THIRD_PARTY', namespace = null, autoActivateIfApproved = false } = {}) {
    const report = inspectSkillPackage(skillDirPath, { origin, namespace });
    if (!report.name) {
      this.#logAudit('SKILL_REJECTED_INVALID', skillDirPath, 'BLOCKED', { reason: report.reason });
      return { ok: false, report };
    }

    const status = report.verdict === 'APPROVED_FOR_CONTROLLED_ACTIVATION'
      ? (autoActivateIfApproved ? 'ACTIVATED' : 'REGISTERED_DORMANT')
      : report.verdict;
    const nowIso = new Date().toISOString();
    const relDir = path.relative(PKG_ROOT, report.skillDir).replace(/\\/g, '/');

    this.db.prepare(`
      INSERT OR REPLACE INTO skills_registry
        (skill_name, namespace, namespaced_id, active_version, description, domain, origin, license, source_ecosystem, source_url, dependencies_json, standards_json, providers_json, permissions_json, offline_capable, status, inspection_verdict, content_sha256, skill_dir_rel, updated_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      report.name, report.namespace, report.namespacedId, report.version, report.description, report.domain, origin,
      report.license, report.sourceEcosystem, report.sourceUrl, JSON.stringify(report.dependencies),
      JSON.stringify(report.standards), JSON.stringify(report.compatibleProviders), JSON.stringify(report.permissions),
      report.offlineCapable ? 1 : 0, status, report.verdict, report.dirSha256, relDir, nowIso
    );

    this.db.prepare(`
      INSERT OR REPLACE INTO skill_versions (skill_name, version, content_sha256, inspection_verdict, registered_at_iso)
      VALUES (?, ?, ?, ?, ?)
    `).run(report.name, report.version, report.dirSha256, report.verdict, nowIso);

    this.#logAudit('SKILL_REGISTERED', report.namespacedId, status, {
      version: report.version,
      origin,
      license: report.license,
      sourceEcosystem: report.sourceEcosystem,
      verdict: report.verdict,
      sha256: report.dirSha256,
    });

    return { ok: report.ok, status, report };
  }

  activateSkill(nameOrNamespaced, { approverRef = 'FOUNDER_OR_GUARDIAN' } = {}) {
    const row = this.#findSkillRow(nameOrNamespaced);
    if (!row) return { ok: false, code: 'SKILL_NOT_FOUND', skillName: nameOrNamespaced };
    if (row.inspection_verdict !== 'APPROVED_FOR_CONTROLLED_ACTIVATION') {
      this.#logAudit('SKILL_ACTIVATION_DENIED', row.namespaced_id || row.skill_name, 'DENIED', { verdict: row.inspection_verdict });
      return { ok: false, code: 'SKILL_FAILED_INSPECTION_ACTIVATION_BLOCKED', verdict: row.inspection_verdict, skillName: row.skill_name };
    }
    this.db.prepare(`UPDATE skills_registry SET status = 'ACTIVATED', updated_at_iso = ? WHERE skill_name = ?`)
      .run(new Date().toISOString(), row.skill_name);
    this.#logAudit('SKILL_ACTIVATED', row.namespaced_id || row.skill_name, 'ACTIVATED', { version: row.active_version, approverRef });
    return { ok: true, skillName: row.skill_name, namespacedId: row.namespaced_id, version: row.active_version, status: 'ACTIVATED' };
  }

  revokeSkill(nameOrNamespaced, { reason = 'OPERATOR_REVOKED' } = {}) {
    const row = this.#findSkillRow(nameOrNamespaced);
    if (!row) return { ok: false, code: 'SKILL_NOT_FOUND', skillName: nameOrNamespaced };
    this.db.prepare(`UPDATE skills_registry SET status = 'REVOKED', updated_at_iso = ? WHERE skill_name = ?`)
      .run(new Date().toISOString(), row.skill_name);
    this.#logAudit('SKILL_REVOKED', row.namespaced_id || row.skill_name, 'REVOKED', { reason });
    return { ok: true, skillName: row.skill_name, status: 'REVOKED' };
  }

  /**
   * Resolves transitive skill dependencies and detects missing or circular dependencies.
   */
  resolveSkillDependencies(nameOrNamespaced) {
    const visited = new Set();
    const stack = new Set();
    const resolvedOrder = [];
    const missing = [];
    let cycleDetected = false;

    const dfs = (id) => {
      const row = this.#findSkillRow(id);
      if (!row) { missing.push(id); return; }
      const key = row.skill_name;
      if (stack.has(key)) { cycleDetected = true; return; }
      if (visited.has(key)) return;
      stack.add(key);
      const deps = JSON.parse(row.dependencies_json || '[]');
      for (const d of deps) dfs(d);
      stack.delete(key);
      visited.add(key);
      resolvedOrder.push(row.namespaced_id || row.skill_name);
    };

    dfs(nameOrNamespaced);
    if (cycleDetected) return { ok: false, code: 'CIRCULAR_DEPENDENCY_DETECTED', resolvedOrder };
    if (missing.length > 0) return { ok: false, code: 'MISSING_DEPENDENCY', missing, resolvedOrder };
    return { ok: true, resolvedOrder };
  }

  registerExtension(extensionDirPath, { origin = 'OPEN_SOURCE_EXTENSION', autoActivateApprovedSkills = false } = {}) {
    const extReport = inspectExtensionManifest(extensionDirPath);
    const nowIso = new Date().toISOString();
    if (!extReport.name) return { ok: false, extReport, skillResults: [] };
    const extStatus = extReport.ok ? 'REGISTERED_APPROVED' : extReport.verdict;
    this.db.prepare(`
      INSERT OR REPLACE INTO extension_registry (extension_name, version, license, verdict, status, skill_count, manifest_sha256, registered_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(extReport.name, extReport.version, extReport.license, extReport.verdict, extStatus, extReport.discoveredSkillCount, extReport.manifestSha256, nowIso);

    const skillResults = [];
    if (extReport.ok) {
      for (const sDir of extReport.discoveredSkillDirs) {
        skillResults.push(this.registerSkillPackage(sDir, { origin, autoActivateIfApproved: autoActivateApprovedSkills }));
      }
    }
    this.#logAudit('EXTENSION_REGISTERED', extReport.name, extStatus, { version: extReport.version, license: extReport.license, skillCount: extReport.discoveredSkillCount });
    return { ok: extReport.ok, status: extStatus, extReport, skillResults };
  }

  /**
   * Syncs both original PROVADIA skills (`skills/`) and licensed open-source imported skills (`skills_imported/`).
   */
  syncHouseSkills({ autoActivate = true } = {}) {
    const results = [];
    if (fs.existsSync(this.skillsRootDir)) {
      for (const ent of fs.readdirSync(this.skillsRootDir, { withFileTypes: true })) {
        if (!ent.isDirectory()) continue;
        const sDir = path.join(this.skillsRootDir, ent.name);
        if (!fs.existsSync(path.join(sDir, 'SKILL.md'))) continue;
        results.push(this.registerSkillPackage(sDir, { origin: 'PROVADIA_ORIGINAL', namespace: 'provadia', autoActivateIfApproved: autoActivate }));
      }
    }
    if (fs.existsSync(this.importedSkillsDir)) {
      for (const ent of fs.readdirSync(this.importedSkillsDir, { withFileTypes: true })) {
        if (!ent.isDirectory()) continue;
        const sDir = path.join(this.importedSkillsDir, ent.name);
        if (!fs.existsSync(path.join(sDir, 'SKILL.md'))) continue;
        results.push(this.registerSkillPackage(sDir, { origin: 'OPEN_SOURCE_IMPORTED', namespace: 'open-ecosystem', autoActivateIfApproved: autoActivate }));
      }
    }
    return { syncedCount: results.length, results };
  }

  listSkills({ status = null, domain = null, provider = null, namespace = null } = {}) {
    let rows = this.db.prepare('SELECT * FROM skills_registry ORDER BY namespace ASC, domain ASC, skill_name ASC').all();
    rows = rows.map((r) => ({
      name: r.skill_name,
      namespace: r.namespace,
      namespacedId: r.namespaced_id || `${r.namespace}/${r.skill_name}`,
      version: r.active_version,
      description: r.description,
      domain: r.domain,
      origin: r.origin,
      license: r.license,
      sourceEcosystem: r.source_ecosystem,
      sourceUrl: r.source_url,
      dependencies: JSON.parse(r.dependencies_json || '[]'),
      standards: JSON.parse(r.standards_json || '[]'),
      compatibleProviders: JSON.parse(r.providers_json || '[]'),
      permissions: JSON.parse(r.permissions_json || '[]'),
      offlineCapable: Boolean(r.offline_capable),
      status: r.status,
      inspectionVerdict: r.inspection_verdict,
      contentSha256: r.content_sha256,
      skillDirRel: r.skill_dir_rel,
    }));
    if (status) rows = rows.filter((r) => r.status === status);
    if (domain) rows = rows.filter((r) => r.domain === domain);
    if (provider) rows = rows.filter((r) => r.compatibleProviders.includes(provider));
    if (namespace) rows = rows.filter((r) => r.namespace === namespace);
    return rows;
  }

  loadActivatedSkill(nameOrNamespaced) {
    const row = this.#findSkillRow(nameOrNamespaced);
    if (!row) return { ok: false, code: 'SKILL_NOT_FOUND' };
    if (row.status !== 'ACTIVATED') return { ok: false, code: 'SKILL_NOT_ACTIVATED', status: row.status };
    const absDir = path.resolve(PKG_ROOT, row.skill_dir_rel);
    const { dirSha256 } = hashDirectoryFiles(absDir);
    if (dirSha256 !== row.content_sha256) {
      this.#logAudit('SKILL_TAMPER_DETECTED', row.namespaced_id || row.skill_name, 'BLOCKED', { expected: row.content_sha256, observed: dirSha256 });
      return { ok: false, code: 'SKILL_SHA256_INTEGRITY_MISMATCH' };
    }
    const parsed = parseSkillMarkdown(fs.readFileSync(path.join(absDir, 'SKILL.md'), 'utf8'));
    return {
      ok: true,
      name: row.skill_name,
      namespacedId: row.namespaced_id || `${row.namespace}/${row.skill_name}`,
      version: row.active_version,
      license: row.license,
      contentSha256: row.content_sha256,
      offlineCapable: Boolean(row.offline_capable),
      body: parsed.body,
    };
  }

  /**
   * Generates a provider-specific progressive-disclosure discovery index from the SINGLE unified library
   * for any of the 8 supported ecosystems (OpenAI Codex, Claude Code, Gemini CLI, Antigravity, xAI Grok,
   * DeepSeek, SovereignLocal4680, AAIF Open Standard) — zero competing per-provider libraries!
   */
  exportProviderSkillIndex(ecosystemId) {
    const eco = OFFICIAL_ECOSYSTEM_SURVEY[ecosystemId];
    if (!eco) return { ok: false, code: 'UNKNOWN_ECOSYSTEM', supported: Object.keys(OFFICIAL_ECOSYSTEM_SURVEY) };
    const active = this.listSkills({ status: 'ACTIVATED' });
    return {
      ok: true,
      ecosystem: eco,
      unifiedLibraryVersion: SKILLS_LIBRARY_VERSION,
      discoveryEntryCount: active.length,
      progressiveDisclosureIndex: active.map((s) => ({
        namespacedId: s.namespacedId,
        name: s.name,
        description: s.description,
        version: s.version,
        license: s.license,
        domain: s.domain,
        skillFile: `${s.skillDirRel}/SKILL.md`,
        offlineCapable: s.offlineCapable,
      })),
    };
  }

  exportCatalog(outPath = path.join(PKG_ROOT, 'out', 'universal_skills', 'universal_skills_catalog.json')) {
    const skills = this.listSkills();
    const extensions = this.db.prepare('SELECT * FROM extension_registry ORDER BY extension_name ASC').all();
    const versions = this.db.prepare('SELECT * FROM skill_versions ORDER BY skill_name ASC, version ASC').all();
    const byNamespace = {};
    const byLicense = {};
    for (const s of skills) {
      byNamespace[s.namespace] = (byNamespace[s.namespace] || 0) + 1;
      byLicense[s.license] = (byLicense[s.license] || 0) + 1;
    }

    const catalog = {
      schemaVersion: '2.0.0',
      libraryVersion: SKILLS_LIBRARY_VERSION,
      generatedAtIso: new Date().toISOString(),
      governedBy: SHIELD_GOVERNOR_WORLD,
      canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
      commonFoundation: 'Open Agent Skills Standard (https://agentskills.io — Linux Foundation AAIF, Apache-2.0 / CC-BY-4.0)',
      ecosystemCompatibilitySurvey: OFFICIAL_ECOSYSTEM_SURVEY,
      authorizedAiProviders: AUTHORIZED_AI_PROVIDERS,
      priorityDomainsCovered: [...new Set(skills.filter((s) => s.status === 'ACTIVATED').map((s) => s.domain))].sort(),
      summary: {
        totalSkillsRegistered: skills.length,
        activatedSkills: skills.filter((s) => s.status === 'ACTIVATED').length,
        offlineCapableSkills: skills.filter((s) => s.offlineCapable).length,
        byNamespace,
        byLicense,
        supportedEcosystemsCount: Object.keys(OFFICIAL_ECOSYSTEM_SURVEY).length,
        extensionsRegistered: extensions.length,
        versionRecords: versions.length,
      },
      skills,
      extensions,
      versions,
    };
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(path.resolve(outPath), JSON.stringify(catalog, null, 2));
    return { catalog, outPath: path.resolve(outPath) };
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
