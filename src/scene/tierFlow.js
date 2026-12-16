import { float, vec2, sin, cos, time, mix } from "three/tsl";
import { TIER_FLOW } from "../config/look.js";
import { treeGeometry } from "../tree/treeGeometry.js";

const GEOMETRY = treeGeometry();

// Grains streaming along the tiers: each dot turns on a small loop round its own place, the loops in step along each branch,
// so a slow current seems to run out from the trunk to the tips; no dot ever leaves its place by more than TIER_FLOW.cells.
export function computeTierFlow(cellX, cellY, roll) {
  const outwards = cellX.sub(GEOMETRY.centreX).div(GEOMETRY.width / 2);
  const reach = outwards.abs().clamp(0, 1);
  const phase = time.mul(Math.PI * 2 / TIER_FLOW.flowSeconds).sub(reach.mul(TIER_FLOW.flowLength * Math.PI * 2)).add(cellY.div(TIER_FLOW.tierCells)).add(roll.mul(TIER_FLOW.jitter * Math.PI * 2));
  const size = mix(float(0.35), float(1), reach).mul(TIER_FLOW.cells);   // calm near the trunk, flowing out on the branches
  return vec2(cos(phase).mul(outwards.sign()).mul(size), sin(phase).mul(size).mul(0.6));
}
