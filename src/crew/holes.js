import { TREE } from "../config/tree.js";
import { SETTINGS } from "../config/settings.js";

export const holes = [];   // where the visitor hit the tree, in cells
export function rememberHole(cellX, cellY) {
  const nearby = holes.find((hole) => Math.hypot(hole.x - cellX, hole.y - cellY) < SETTINGS.hitRadius * 2.5);
  const knockedEstimate = Math.PI * SETTINGS.hitRadius ** 2 * TREE.fill * 0.5;   // rough grains per frame of dragging
  if (nearby) nearby.estimate += knockedEstimate;
  else holes.push({ x: cellX, y: cellY, emptyTrips: 0, estimate: knockedEstimate });
}
