// PROVADIA v72.0.0 — Upgrade 6: Bindwidth Sovereign Hardware/TCO Sizer MCP Server & Catalog Adapter
// Pure-JS, zero-backend, zero-telemetry LLM inference sizing & TCO engine + Post-RunPod Apache-2.0
// Zero-Download (`0 B`) Sovereign Candidate Registry (`v72_organism/catalog/sovereign_model_candidates.json`).
// Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BINDWIDTH_SCHEMA_VERSION,
  SOLE_PRODUCTION_CREDIT,
  SOVEREIGN_MODEL_PRESETS,
  VERIFIED_HARDWARE_PROFILES,
  evaluateAllFourVerifiedProfiles,
  evaluateBindwidthScenario,
  exportBindwidthMarkdownDecisionRecord,
  exportReloadableScenarioJson,
  normalizeBindwidthScenario,
  pureJsSha256Hex,
  reloadBindwidthScenarioJson,
} from './engine.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(THIS_DIR, '../../..');
export const SOVEREIGN_CANDIDATES_JSON_REL = 'v72_organism/catalog/sovereign_model_candidates.json';
export const BINDWIDTH_STANDALONE_HTML_REL = 'v72_organism/tools/bindwidth_sizer/bindwidth_sizer.html';

export function loadSovereignModelCandidatesCatalog(repoRoot = DEFAULT_REPO_ROOT) {
  const fp = path.join(path.resolve(repoRoot), SOVEREIGN_CANDIDATES_JSON_REL);
  const raw = fs.readFileSync(fp, 'utf8');
  const parsed = JSON.parse(raw);
  const sha256 = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
  return {
    ok: true,
    catalogPath: SOVEREIGN_CANDIDATES_JSON_REL,
    catalogSha256: sha256,
    totalDownloadedBytes: 0,
    catalog: parsed,
  };
}

export function listBindwidthProfilesAndCandidates(repoRoot = DEFAULT_REPO_ROOT) {
  const candidatesBundle = loadSovereignModelCandidatesCatalog(repoRoot);
  return {
    ok: true,
    schema: BINDWIDTH_SCHEMA_VERSION,
    zeroTelemetry: true,
    zeroWeightDownloadsBytes: 0,
    monthlyBurnUsd: '0.00',
    standaloneUiRelPath: BINDWIDTH_STANDALONE_HTML_REL,
    cockpitRoute: '/bindwidth-sizer',
    verifiedHardwareProfiles: VERIFIED_HARDWARE_PROFILES,
    modelPresets: SOVEREIGN_MODEL_PRESETS,
    sovereignCandidatesCatalogSha256: candidatesBundle.catalogSha256,
    sovereignCandidates: candidatesBundle.catalog,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

export function listMcpTools() {
  return [
    {
      name: 'bindwidth.list_profiles_and_candidates',
      description:
        'List the 4 pre-loaded Bindwidth sovereign hardware profiles (Hostinger KVM 8, RTX PRO 6000 96GB with 200G overlay guard, Citizen Laptop/Edge, Bobcat G290 #001 metadata) + 0 B post-RunPod Apache-2.0 benchmark candidates.',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'bindwidth.evaluate_scenario',
      description:
        'Pure-JS zero-telemetry LLM sizing & TCO calculator: computes KV-cache GiB, Active vs. Total MoE decode ceiling, prefill/decode load, human vs. 24/7 agent concurrency, required disk headroom (save_total_limit=1 vs 2 anti-200G-crash check), and Owned vs. Rental vs. API TCO.',
      inputSchema: {
        type: 'object',
        properties: {
          profileId: { type: 'string' },
          modelPresetId: { type: 'string' },
          contextTokens: { type: 'integer' },
          saveTotalLimit: { type: 'integer' },
          humanOperatorsCount: { type: 'integer' },
          autonomousAgents24x7Count: { type: 'integer' },
          availableDiskGiB: { type: 'number' },
        },
      },
    },
    {
      name: 'bindwidth.export_decision_record',
      description:
        'Export a Markdown Architecture Decision Record (ADR) and reloadable deterministic JSON scenario envelope for any Bindwidth hardware/model configuration.',
      inputSchema: {
        type: 'object',
        properties: {
          profileId: { type: 'string' },
          modelPresetId: { type: 'string' },
          saveTotalLimit: { type: 'integer' },
        },
      },
    },
    {
      name: 'bindwidth.reload_scenario_json',
      description:
        'Reload a saved Bindwidth JSON scenario and verify 100% deterministic SHA-256 replay.',
      inputSchema: {
        type: 'object',
        properties: {
          scenarioPayload: { type: 'object' },
        },
        required: ['scenarioPayload'],
      },
    },
  ];
}

export function callMcpTool(toolName, args = {}) {
  const repoRoot = args.repoRoot || DEFAULT_REPO_ROOT;
  if (toolName === 'bindwidth.list_profiles_and_candidates') {
    return listBindwidthProfilesAndCandidates(repoRoot);
  }
  if (toolName === 'bindwidth.evaluate_scenario') {
    return evaluateBindwidthScenario(args);
  }
  if (toolName === 'bindwidth.export_decision_record') {
    const evaluation = evaluateBindwidthScenario(args);
    return {
      ok: true,
      scenarioSha256: evaluation.scenarioSha256,
      resultSha256: evaluation.resultSha256,
      deploymentVerdict: evaluation.deploymentVerdict,
      markdownDecisionRecord: exportBindwidthMarkdownDecisionRecord(evaluation),
      reloadableJson: exportReloadableScenarioJson(evaluation),
    };
  }
  if (toolName === 'bindwidth.reload_scenario_json') {
    return reloadBindwidthScenarioJson(args.scenarioPayload || args);
  }
  throw new Error(`UNKNOWN_BINDWIDTH_MCP_TOOL: "${toolName}"`);
}

export {
  BINDWIDTH_SCHEMA_VERSION,
  SOLE_PRODUCTION_CREDIT,
  SOVEREIGN_MODEL_PRESETS,
  VERIFIED_HARDWARE_PROFILES,
  evaluateAllFourVerifiedProfiles,
  evaluateBindwidthScenario,
  exportBindwidthMarkdownDecisionRecord,
  exportReloadableScenarioJson,
  normalizeBindwidthScenario,
  pureJsSha256Hex,
  reloadBindwidthScenarioJson,
};
