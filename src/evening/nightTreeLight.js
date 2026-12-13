import { float, vec3, mix, smoothstep, exp, color } from "three/tsl";
import { GRID } from "../config/grid.js";
import { NIGHT_TREE } from "../config/evening.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { computeCoolEdge } from "../scene/coolEdge.js";

const GEOMETRY = treeGeometry();
const TIP_Y = GEOMETRY.topTip.y;
const BASE_Y = GRID.height - 1;

// The tree's light at night at a cell, as in the night reference: its colour (amber on the trunk → rose → mauve to the edges, bluish low right) and how bright it is there.
export function computeNightTreeLight(cellX, cellY) {
  const down = cellY.sub(TIP_Y).div(BASE_Y - TIP_Y).clamp(0, 1);
  const tierHalfWidth = down.mul(GEOMETRY.width / 2).max(GEOMETRY.width * NIGHT_TREE.narrowest);
  const across = cellX.sub(GEOMETRY.centreX).abs().div(tierHalfWidth).clamp(0, 1);
  let colour = color(NIGHT_TREE.ramp[0][1]);
  for (let stopIndex = 1; stopIndex < NIGHT_TREE.ramp.length; stopIndex++) {
    const [from] = NIGHT_TREE.ramp[stopIndex - 1], [to, stopColour] = NIGHT_TREE.ramp[stopIndex];
    colour = mix(colour, color(stopColour), smoothstep(float(from), float(to), across));
  }
  colour = mix(colour, color(NIGHT_TREE.coolLowRight), computeCoolEdge(cellX, cellY));
  const column = exp(across.div(NIGHT_TREE.column).pow(2).negate());
  const alongHeight = float(1)
    .sub(smoothstep(float(NIGHT_TREE.brightest), float(0), down).mul(NIGHT_TREE.tipDim))
    .sub(smoothstep(float(NIGHT_TREE.brightest), float(1), down).mul(NIGHT_TREE.baseDim));
  const brightness = mix(float(NIGHT_TREE.edgeLight), float(1), column).mul(alongHeight);
  return { colour: vec3(colour), brightness, column: column.mul(alongHeight) };
}
