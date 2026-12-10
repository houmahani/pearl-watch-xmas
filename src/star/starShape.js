import { measuredThickness } from "./measuredThickness.js";

// the tree's thickness at each cell (0 → 1): thin at the edges, fattest in the middle
export function buildThickness() {
  return Float32Array.from(measuredThickness, (value) => value / 255);
}
