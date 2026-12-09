import { GRID } from "../config/grid.js";
import { STAR } from "../config/star.js";

// one place that says where the star is, in cells
export function starGeometry() {
  const outerRadius = GRID.height * STAR.radius;
  const groundRow = GRID.height - 1;
  const centreY = groundRow - GRID.height * STAR.lift - outerRadius * 0.809;   // 0.809: how far the bottom tips sit below the centre
  return { centreX: GRID.width / 2, centreY, outerRadius };
}
