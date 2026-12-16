import { float, vec2, sin, time } from "three/tsl";
import { STORM } from "../config/weather.js";
import { stormWind } from "../weather/gust.js";
import { treeGeometry } from "../tree/treeGeometry.js";

const GEOMETRY = treeGeometry();
const TREE_TOP = GEOMETRY.topTip.y;
const TREE_HEIGHT = GEOMETRY.centreY + GEOMETRY.outerRadius - TREE_TOP;

// In a storm the tree bends downwind, the top most, the foot not at all, and shivers in quick flurries (cells)
export function computeStormSway(cellX, cellY, roll) {
  const heightUp = float(GEOMETRY.centreY + GEOMETRY.outerRadius).sub(cellY).div(TREE_HEIGHT).clamp(0, 1);
  const outwards = cellX.sub(GEOMETRY.centreX).div(GEOMETRY.width / 2).abs().clamp(0, 1);
  const bend = heightUp.pow(1.6).mul(outwards.mul(0.6).add(1));
  const flurry = sin(time.mul(STORM.flutterSpeed).add(roll.mul(6.283)).add(heightUp.mul(4))).mul(sin(time.mul(STORM.flutterSpeed * 0.37)).abs());
  const lean = stormWind.mul(bend.mul(STORM.leanCells).add(flurry.mul(STORM.flutterCells).mul(heightUp.add(0.3))));
  return vec2(lean, lean.abs().mul(bend).mul(0.15));   // leaning dips the tips a little
}
