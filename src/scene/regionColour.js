import { float, smoothstep, mix, color, pow } from "three/tsl";
import { starGeometry } from "../star/starGeometry.js";

const STAR_GEOMETRY = starGeometry();
const CORE_FALLOFF = 1.5;   // higher = smaller warm core

// blends a set of region colours over the star: body, then the top, the two lower sides, and the warm core
export function computeRegionColour(cellX, cellY, colours) {
  const offsetX = cellX.sub(STAR_GEOMETRY.centreX).div(STAR_GEOMETRY.outerRadius);
  const offsetY = cellY.sub(STAR_GEOMETRY.centreY).div(STAR_GEOMETRY.outerRadius);   // positive = lower
  const towardsTop = smoothstep(float(0.1), float(0.7), offsetY.negate());
  const towardsLowerLeft = smoothstep(float(0.05), float(0.6), offsetY.sub(offsetX).mul(0.7));
  const towardsLowerRight = smoothstep(float(0.05), float(0.6), offsetY.add(offsetX).mul(0.7));
  const closeness = float(1).sub(offsetX.mul(offsetX).add(offsetY.mul(offsetY)).sqrt()).max(0);
  let blended = mix(color(colours.body), color(colours.top), towardsTop);
  blended = mix(blended, color(colours.lowerLeft), towardsLowerLeft);
  blended = mix(blended, color(colours.lowerRight), towardsLowerRight);
  return mix(blended, color(colours.core), pow(closeness, float(CORE_FALLOFF)));
}
