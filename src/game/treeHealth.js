import { GAME } from "../config/game.js";
import { initialTree } from "../sand/grid.js";
import { sensingIsLive, totalMissing } from "../crew/senseSand.js";

// How much of the tree is standing (0–1), read from the GPU's sensing and eased so the gauge glides.
export const health = { value: 1 };

export function stepTreeHealth(deltaSeconds) {
  if (!sensingIsLive()) return;
  const standing = 1 - totalMissing() / initialTree.grainCount;
  health.value += (standing - health.value) * Math.min(1, deltaSeconds * GAME.healthFollow);
}
if (import.meta.env.DEV) window.treeHealth = health;   // debug: how much tree stands
