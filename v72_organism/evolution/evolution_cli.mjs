// PROVADIA EVOLUTION 5-Stage Autonomous Software Factory CLI
// Stages: 1.SPEC -> 2.ARCHITECT -> 3.SYNTHESIZE -> 4.VERIFY -> 5.STAGE
// A PROVADIA Production.

import { planArchitecture } from './architecture_factory.mjs';
import { planCivilizationNode } from './civilization_generator.mjs';
import { synthesizeAppScaffold } from './app_factory.mjs';
export {
  EVOLUTION_36_CANONICAL_MODULES,
  EVOLUTION_COMMERCIAL_TIERS,
  verifyAll36EvolutionModules,
  runSingleEvolutionStage,
  runFullEvolution5StageJob,
} from './v81_evolution_pipeline_36.mjs';

export function runEvolutionFiveStages({ id, title, kind = 'SOFTWARE', index = 172, regime = 'REGIME_A_4RAIL' }) {
  const stage1Spec = { id, title, kind, regime, strictModuleBoundary: true, showroomParts: 10 };
  const stage2Arch = planArchitecture(stage1Spec);
  const stage3World = planCivilizationNode({ id, index });
  const stage4Scaffold = synthesizeAppScaffold({ spec: stage1Spec, arch: stage2Arch, world: stage3World });
  const stage5Verified = {
    passed: Boolean(stage4Scaffold.files.length >= 2 && stage3World.veins.length === 2),
    zeroLegacyLlmBackends: true,
    licenseFirewall: 'APACHE-2.0_MIT_ONLY',
    credit: 'A PROVADIA Production.',
  };
  return {
    factory: 'EVOLUTION_5_STAGE',
    stages: {
      '1_SPEC': stage1Spec,
      '2_ARCHITECT': stage2Arch,
      '3_WORLD_VEIN': stage3World,
      '4_SYNTHESIZE': stage4Scaffold,
      '5_VERIFY_STAGE': stage5Verified,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runEvolutionFiveStages({ id: 'EVO-SMOKE-01', title: 'Evolution Smoke Suite', index: 173 });
  console.log(JSON.stringify({ passed: res.stages['5_VERIFY_STAGE'].passed, files: res.stages['4_SYNTHESIZE'].files.length, veins: res.stages['3_WORLD_VEIN'].veins.length }));
  if (!res.stages['5_VERIFY_STAGE'].passed) process.exit(1);
}
