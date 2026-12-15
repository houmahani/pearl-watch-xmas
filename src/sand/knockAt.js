import { renderer } from "../render/renderer.js";
import { hit } from "./grid.js";
import { knockLoose } from "./knockLoose.js";
import { loosenPearls } from "../pearls/pearls.js";
import { KNOCK_CAUSE, knockCause } from "./workLedger.js";
import { playSound } from "../sound/sounds.js";
import { rebuildActive } from "../rebuild/rebuildUniforms.js";

// The world knocks the tree's grains loose round a cell, with its own radius (a bird, a gust), then gives the hand its radius back.
// shakesPearls: false for a light brush (a magpie's wings), which never shakes a hung pearl loose
export function knockAt(cellX, cellY, radius, { shakesPearls = true } = {}) {
  if (rebuildActive.value) return;   // the tree is a cloud: nothing to knock until it is home
  const handRadius = hit.radius.value;
  hit.cellX.value = cellX; hit.cellY.value = cellY; hit.radius.value = radius;
  knockCause.value = KNOCK_CAUSE.world;
  renderer.compute(knockLoose);
  if (shakesPearls) loosenPearls(cellX, cellY, radius);
  if (radius > 0) playSound("grains", radius / 6);
  hit.radius.value = handRadius;
  knockCause.value = KNOCK_CAUSE.hand;
}
