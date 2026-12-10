import { float, vec2, sin, time } from "three/tsl";
import { MAGIC } from "../config/look.js";
import { starGeometry } from "../star/starGeometry.js";

const GEOMETRY = starGeometry();

// a soft current runs along each tier, from the trunk out to the tip and back, as if the branch breathed outwards (in cells)
export function computeLaceCurrent(cellX, cellY) {
  const outwards = cellX.sub(GEOMETRY.centreX).div(GEOMETRY.width / 2);
  const reach = outwards.abs().clamp(0, 1);
  const tierPhase = cellY.div(MAGIC.currentTierCells);   // each tier a little out of step with the next
  const wave = sin(time.mul(Math.PI * 2 / MAGIC.currentSeconds).sub(reach.mul(MAGIC.currentLength)).add(tierPhase));
  return vec2(wave.mul(outwards.sign()).mul(reach).mul(MAGIC.currentCells), wave.mul(reach).mul(MAGIC.currentCells * -0.3));
}
