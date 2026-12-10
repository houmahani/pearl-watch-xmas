import { Fn, instanceIndex, uint, int, float, vec2, vec4, uniform, max } from "three/tsl";
import { SENSES } from "../config/senses.js";
import { TILES, senseMap, tileCount, trailScratch } from "./senseMaps.js";
import { markUniforms } from "./trailMarks.js";

// how much of each trail is left after this frame (set from the frame's length)
export const trailKeep = { busy: uniform(1), danger: uniform(1) };
export function setTrailFade(deltaSeconds) {
  trailKeep.busy.value = 0.5 ** (deltaSeconds / SENSES.busyHalfLife);
  trailKeep.danger.value = 0.5 ** (deltaSeconds / SENSES.dangerHalfLife);
}

function trailsAt(tileX, tileY) {
  const clampedX = tileX.clamp(0, TILES.width - 1);
  const clampedY = tileY.clamp(0, TILES.height - 1);
  return senseMap.element(clampedY.mul(TILES.width).add(clampedX)).zw;
}
// Trails fade, leak a little to the neighbours, and take this frame's marks.
export const spreadTrails = Fn(() => {
  const tileX = int(instanceIndex.mod(uint(TILES.width)));
  const tileY = int(instanceIndex.div(uint(TILES.width)));
  const centre = trailsAt(tileX, tileY);
  const neighbours = trailsAt(tileX.add(1), tileY).add(trailsAt(tileX.sub(1), tileY))
    .add(trailsAt(tileX, tileY.add(1))).add(trailsAt(tileX, tileY.sub(1))).mul(0.25);
  const blended = centre.mul(1 - SENSES.spread).add(neighbours.mul(SENSES.spread));
  const trails = blended.mul(vec2(trailKeep.busy, trailKeep.danger)).toVar();
  for (const mark of markUniforms) {
    const distance = vec2(float(tileX).add(0.5), float(tileY).add(0.5)).sub(mark.xy).length();
    const falloff = max(float(0), float(1).sub(distance.div(SENSES.markRadius)));
    trails.addAssign(mark.zw.mul(falloff));
  }
  trailScratch.element(instanceIndex).assign(trails);
})().compute(tileCount);
// Copies the new trails back, keeping the counts.
export const settleTrails = Fn(() => {
  const previous = senseMap.element(instanceIndex);
  const trails = trailScratch.element(instanceIndex);
  senseMap.element(instanceIndex).assign(vec4(previous.x, previous.y, trails.x, trails.y));
})().compute(tileCount);
