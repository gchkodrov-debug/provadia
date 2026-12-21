// EVOLUTION Stage 3 — Civilization Generator using v68 autoSproutVein golden angle
// A PROVADIA Production.

import { position, sproutVeins } from '../../v68/autoSproutVein.mjs';

export function planCivilizationNode({ id, index = 172 }) {
  const pos = position(index);
  const sprout = sproutVeins(id, index, { crownY: 180, keelY: -180 });
  return {
    islandId: id,
    index,
    position: pos,
    veins: sprout.veins,
    crownTarget: 'ISLAND-00_DNA_HELIX',
    keelTarget: 'KEEL_360_MATRIX',
    autoSproutDeterministic: true,
  };
}
