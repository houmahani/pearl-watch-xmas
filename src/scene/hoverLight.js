import { float, exp, fract, time } from "three/tsl";
import { HOVER } from "../config/look.js";
import { computeHandDistance, handPresence, stirAmount } from "./hoverStir.js";
import { eveningLight } from "../evening/eveningLight.js";

// The light the hand brings to a dot at night (0–1): a soft wavering glow round it, and rings rippling out while it moves; ripplePush: how far the ring pushes the dot outward (cells).
export function computeHoverLight(cellX, cellY) {
  const { away, distance } = computeHandDistance(cellX, cellY);
  const night = eveningLight.dots;
  const glow = exp(distance.div(HOVER.lightRadiusCells).pow(2).negate()).mul(handPresence);
  const ringTravel = fract(time.mul(HOVER.ripplesPerSecond)).mul(HOVER.rippleSpeedCells / HOVER.ripplesPerSecond);
  const onRing = exp(distance.sub(ringTravel).div(HOVER.rippleWidthCells).pow(2).negate());
  const fading = float(1).sub(distance.div(HOVER.rippleReachCells)).max(0);
  const ring = onRing.mul(fading).mul(stirAmount).mul(night);
  const outwards = away.div(away.length().max(0.001));
  return { light: glow.mul(HOVER.light).add(ring.mul(HOVER.rippleLight)).min(1).mul(night), ripplePush: outwards.mul(ring).mul(HOVER.ripplePushCells) };
}
