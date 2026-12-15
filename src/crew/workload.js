import { holes } from "./holes.js";
import { sensingIsLive, totalMissing } from "./senseSand.js";

// how many grains the tree is missing (counted on the GPU, or estimated from the known holes)
export function workload() {
  if (sensingIsLive()) return totalMissing();
  return holes.reduce((sum, hole) => sum + Math.max(0, hole.estimate ?? 0), 0);
}
