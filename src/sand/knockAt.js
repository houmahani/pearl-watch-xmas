import { renderer } from "../render/renderer.js";
import { hit } from "./grid.js";
import { knockLoose } from "./knockLoose.js";

// Knocks the tree's grains loose round a cell, with its own radius (a bird, a gust), then gives the hand its radius back.
export function knockAt(cellX, cellY, radius) {
  const handRadius = hit.radius.value;
  hit.cellX.value = cellX; hit.cellY.value = cellY; hit.radius.value = radius;
  renderer.compute(knockLoose);
  hit.radius.value = handRadius;
}
