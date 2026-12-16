import { float, exp, time, fract } from "three/tsl";
import { HOVER } from "../config/look.js";
import { computeHandDistance, computeReach, handPresence, stirAmount } from "./hoverStir.js";
import { eveningLight } from "../evening/eveningLight.js";

// The light the hand brings to a dot at night (0–1): a scattered glow round it, dot by dot, and rings rippling out while it moves; ripplePush: how far the ring pushes the dot outward (cells).
export function computeHoverLight(cellX, cellY, roll) {
  const { away, distance } = computeHandDistance(cellX, cellY, roll);
  const night = eveningLight.dots;
  const glow = computeReach(distance, float(HOVER.lightRadiusCells)).mul(handPresence);
  const ringTravel = fract(time.mul(HOVER.ripplesPerSecond)).mul(HOVER.rippleSpeedCells / HOVER.ripplesPerSecond);
  const onRing = exp(distance.sub(ringTravel).div(HOVER.rippleWidthCells).pow(2).negate());
  const fading = float(1).sub(distance.div(HOVER.rippleReachCells)).max(0);
  const ringMoving = onRing.mul(fading).mul(stirAmount);   // the ring's push shows by day too, its light only at night
  const ring = ringMoving.mul(night);
  const outwards = away.div(away.length().max(0.001));
  return { light: glow.mul(HOVER.light).add(ring.mul(HOVER.rippleLight)).min(1).mul(night), ripplePush: outwards.mul(ringMoving).mul(HOVER.ripplePushCells), near: glow };
}
