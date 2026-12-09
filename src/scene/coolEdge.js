import { float, smoothstep } from "three/tsl";
import { COOL_EDGE } from "../config/look.js";
import { starGeometry } from "../star/starGeometry.js";

const GEOMETRY = starGeometry();

// how far a spot is into the cool edge (lower right, as in the reference): 0 elsewhere, 1 at its outer edge
// there the dots turn slate-blue and go soft and blurred (out of focus), and the glow turns icy
export function computeCoolEdge(cellX, cellY) {
  const across = cellX.sub(GEOMETRY.centreX).div(GEOMETRY.width / 2);
  const down = cellY.sub(GEOMETRY.centreY).div(GEOMETRY.outerRadius);
  return smoothstep(float(COOL_EDGE.from), float(COOL_EDGE.to), across)
    .mul(smoothstep(float(COOL_EDGE.topFrom), float(COOL_EDGE.topTo), down))
    .mul(COOL_EDGE.strength);
}
