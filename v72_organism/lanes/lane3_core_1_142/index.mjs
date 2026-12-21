// PROVADIA v72.0.0 — Lane 3 Unified Entrypoint (Core Softwares #1-#142 & File 298 Offline Linux Workbench)
// Pure deterministic Node 22 standard library ES module exports.
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CORE_BLADES_60_CATALOG,
  computeExactAmortizationSchedule,
  computeProgressivePayrollTax,
  computePertCpmDag,
  optimizeShiftStaffingRatios,
  computeCapitalReserve30YearSchedule,
  computeContractorBidAndRetainage,
  executeCoreBlade,
} from './core_blades_60_engine.mjs';

import {
  SPATIAL_INSTRUMENTS_SP20,
  computeKeplerianHohmannTransfer,
  computeHorologyGearTrainAndReserve,
  computeAcousticTemperamentEngine,
  computeSpatialCadastralValuation,
  computeMerkleDocumentNotarization,
  verifyMerkleInclusionProof,
  executeSpatialInstrument,
  executeWorldOrHorologyFlagship,
} from './world_flagships_36_sp20.mjs';

import {
  GGUF_MAGIC_LE,
  QUOTE_STUDIO_LOCKS,
  executeSoftware137AeternumDnaPro,
  executeSoftware140QuoteStudio,
  executeSoftware141SpatialDepthWindow,
  executeSoftware142ModelForgeTelemetry,
  buildKooimaOffAxisMatrices,
  extractFrustumPlanesGribbHartmann,
  cullSphereAgainstFrustum,
  cullBoxAgainstFrustum,
  buildValidGgufHeaderBuffer,
  parseGgufBinaryHeader,
  planModelTieringBudget,
} from './flagship_137_140_141_142.mjs';

import {
  FILE298_TOOLS_CATALOG,
  assertBoundedSandboxPath,
  executeFile298Tool,
} from './file298_offline_workbench.mjs';

export const LANE_META = Object.freeze({
  laneId: 3,
  laneCode: 'LANE3_CORE_1_142_FILE298',
  version: '72.0.0',
  softwaresCovered: Object.freeze([1, 142]),
  coreSoftwareCount: 142,
  spatialSuite5Instruments: 20,
  file298Tools: 35,
  airGapped: true,
  checkoutGate: 'REHEARSAL',
  signAllowed: false,
  credit: 'A PROVADIA Production.',
});

let cachedRegistryMap = null;
function getCoreRegistryMeta(softwareId) {
  if (!cachedRegistryMap) {
    cachedRegistryMap = new Map();
    try {
      const __dirname = path.dirname(fileURLToPath(import.meta.url));
      const regPath = path.resolve(__dirname, '../../catalog/softwares_221_registry.json');
      if (fs.existsSync(regPath)) {
        const parsed = JSON.parse(fs.readFileSync(regPath, 'utf8'));
        for (const item of parsed.softwares || []) {
          if (item.softwareId >= 1 && item.softwareId <= 142) {
            cachedRegistryMap.set(item.softwareId, Object.freeze({
              retailUsdCents: item.retailUsdCents,
              coinPriceUsdCents: item.coinPriceUsdCents,
              coinDiscountBps: item.coinDiscountBps,
              regime: item.regime,
              track: item.track,
              registryTitle: item.title,
            }));
          }
        }
      }
    } catch {
      // Offline standalone fallback if registry JSON is absent
    }
  }
  return cachedRegistryMap.get(softwareId) || null;
}

/**
 * Execute any Core Software #1 through #142 with real deterministic domain math.
 */
export function executeCoreSoftware(softwareId, payload = {}) {
  const id = Number(softwareId);
  if (!Number.isInteger(id) || id < 1 || id > 142) {
    throw new RangeError(`Lane 3 executeCoreSoftware supports softwareId 1..142, received ${softwareId}`);
  }

  let execution;
  if (id >= 1 && id <= 60) {
    execution = executeCoreBlade(id, payload);
  } else if ((id >= 61 && id <= 136) || id === 138 || id === 139) {
    execution = executeWorldOrHorologyFlagship(id, payload);
  } else if (id === 137) {
    execution = executeSoftware137AeternumDnaPro(payload);
  } else if (id === 140) {
    execution = executeSoftware140QuoteStudio(payload);
  } else if (id === 141) {
    execution = executeSoftware141SpatialDepthWindow(payload);
  } else if (id === 142) {
    execution = executeSoftware142ModelForgeTelemetry(payload);
  }

  const regMeta = getCoreRegistryMeta(id);
  return {
    ...execution,
    laneId: LANE_META.laneId,
    catalogPricing: regMeta ?? {
      retailUsdCents: '49900',
      coinPriceUsdCents: '39920',
      coinDiscountBps: '2000',
      regime: 'REGIME_A_4RAIL',
    },
  };
}

export {
  CORE_BLADES_60_CATALOG,
  SPATIAL_INSTRUMENTS_SP20,
  FILE298_TOOLS_CATALOG,
  GGUF_MAGIC_LE,
  QUOTE_STUDIO_LOCKS,
  assertBoundedSandboxPath,
  executeFile298Tool,
  executeCoreBlade,
  executeSpatialInstrument,
  executeWorldOrHorologyFlagship,
  executeSoftware137AeternumDnaPro,
  executeSoftware140QuoteStudio,
  executeSoftware141SpatialDepthWindow,
  executeSoftware142ModelForgeTelemetry,
  computeExactAmortizationSchedule,
  computeProgressivePayrollTax,
  computePertCpmDag,
  optimizeShiftStaffingRatios,
  computeCapitalReserve30YearSchedule,
  computeContractorBidAndRetainage,
  computeKeplerianHohmannTransfer,
  computeHorologyGearTrainAndReserve,
  computeAcousticTemperamentEngine,
  computeSpatialCadastralValuation,
  computeMerkleDocumentNotarization,
  verifyMerkleInclusionProof,
  buildKooimaOffAxisMatrices,
  extractFrustumPlanesGribbHartmann,
  cullSphereAgainstFrustum,
  cullBoxAgainstFrustum,
  buildValidGgufHeaderBuffer,
  parseGgufBinaryHeader,
  planModelTieringBudget,
};
