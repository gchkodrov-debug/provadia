/**
 * PROVADIA v58.0.0 — #524 STATEFUL NPC DIALOGUE, #527 RELIQUARY RPG HUD & WA26 HARBOR QUEST BOARD
 */
import { livingSynapseBus } from './living_synapse_bus.mjs';

export const NPC_CAST_524 = Object.freeze({
  SOLNIK: { id: 'MCR-0150', name: 'Solnik', role: 'Canonical Offline Intelligence Companion' },
  IVO: { id: 'IVO-01', name: 'Ivo', role: 'Cyborg Pathfinder (IA-30 & Threshold Arch)' },
  SERA_VANE: { id: 'WA26-ENVOY', name: 'Sera Vane', role: 'WA26 Harbor Property Envoy' },
  HERMES: { id: 'W15-002', name: 'Hermes (#002)', role: 'Heraclea-Sintica & Fleet Dispatcher' },
});

export function evaluateNpc524Dialogue(npcKey = 'SOLNIK', playerState = {}) {
  const npc = NPC_CAST_524[npcKey] || NPC_CAST_524.SOLNIK;
  const completed = Array.isArray(playerState.completedQuests) ? playerState.completedQuests : [];
  const hasMachine = completed.some((id) => /^Q-AM/i.test(id));
  const hasPlanet = completed.some((id) => /^Q-CP/i.test(id));

  // 4-Layer Architecture: Data -> Condition/Flag -> Presentation -> Choice/Consequence
  return {
    layer1_data: { npcId: npc.id, name: npc.name, role: npc.role },
    layer2_condition: { hasMachineTrial: hasMachine, hasPlanetTrial: hasPlanet, completedCount: completed.length },
    layer3_presentation: hasPlanet
      ? `${npc.name}: "Your 1,420.4058 MHz Arecibo resonance and observatory lock are live across the archipelago."`
      : hasMachine
        ? `${npc.name}: "Now that the Ancient Machine-Islands turn in co-prime sync, ascend the orbital lift to CP-10 Observatory."`
        : `${npc.name}: "Step onto your terrace's three golden mandala portals or walk to AM-01 Antikythera to begin."`,
    layer4_choices: [
      { id: 'CHOICE_MACHINE', label: 'Visit AM-01 Antikythera Machine', targetRoute: '/islands/am01_antikythera.html' },
      { id: 'CHOICE_OBS', label: 'Enter CP-10 6-Lens Space Observatory', targetRoute: '/planets/cp10_live_observatory.html' },
      { id: 'CHOICE_EARTH', label: 'Open 177 Earth Cities & Great Wall', targetRoute: '/earth_cities/?country=BG' },
    ],
  };
}

export async function completeGalacticQuest(quest, citizenHandle = 'Citizen Passport') {
  const emitted = await livingSynapseBus.emitCapsule({
    capsuleType: 'QuestCompletion',
    sourceNode: quest.worldOrRegion || 'RPG-SPINE',
    targetNode: 'W01',
    typedPayload: {
      questId: quest.questId,
      chapter: quest.chapter,
      citizenHandle, // Strictly pseudonymous — zero PII
      rewardBadge: `SEAL-${quest.questId}`,
    },
  });
  return {
    ok: true,
    questId: quest.questId,
    ed25519PassportSeal: emitted.capsule.capsuleId,
    sha256: emitted.capsule.sha256Digest,
  };
}

export function publishWa26CustomHarborQuest({ ownerHandle = 'Citizen Passport', parcelId = 'WA26-HARBOR-01', questTitle = 'Harbor Treasure Hunt', targetRoute = '/archipelago/' }) {
  return {
    ok: true,
    questId: `Q-OWNER-${Date.now().toString(36).toUpperCase()}`,
    ownerHandle,
    parcelId,
    title: questTitle,
    targetRoute,
    engine: 'AM-04 Banu Musa Trigger + #524 Dialogue',
    feeUsd: 0,
  };
}
