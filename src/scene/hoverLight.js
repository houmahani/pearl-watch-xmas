import { float, vec2, exp, fract, time } from "three/tsl";
import { HOVER } from "../config/look.js";
import { handPresence, stirAmount, stirCell } from "./hoverStir.js";

// The light the hand brings to a dot (0–1): a soft glow round it, and rings rippling out while it moves; ripplePush: how far the ring pushes the dot outward (cells).
export function computeHoverLight(cellX, cellY) {
  const away = vec2(cellX, cellY).sub(stirCell);
  const distance = away.length();
  const glow = exp(distance.div(HOVER.lightRadiusCells).pow(2).negate()).mul(handPresence);
  const ringTravel = fract(time.mul(HOVER.ripplesPerSecond)).mul(HOVER.rippleSpeedCells / HOVER.ripplesPerSecond);
  const onRing = exp(distance.sub(ringTravel).div(HOVER.rippleWidthCells).pow(2).negate());
  const fading = float(1).sub(distance.div(HOVER.rippleReachCells)).max(0);
  const ring = onRing.mul(fading).mul(stirAmount);
  const outwards = away.div(distance.max(0.001));
  return { light: glow.mul(HOVER.light).add(ring.mul(HOVER.rippleLight)).min(1), ripplePush: outwards.mul(ring).mul(HOVER.ripplePushCells) };
}
