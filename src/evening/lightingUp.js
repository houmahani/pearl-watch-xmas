import { float, smoothstep } from "three/tsl";
import { LIGHTING_UP } from "../config/evening.js";
import { GRID } from "../config/grid.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { eveningLight } from "./eveningLight.js";

const GEOMETRY = treeGeometry();
const TIP_Y = GEOMETRY.topTip.y;
const BASE_Y = GRID.height - 1;   // the tree stands on the grid's last row

// When the evening's lighting-up reaches a dot (0 = still ink, 1 = light): the tip first, then down the tree, each dot a little early or late.
export function computeLightingUp(cellY, roll) {
  const down = cellY.sub(TIP_Y).div(BASE_Y - TIP_Y).clamp(0, 1);
  const moment = down.mul(1 - LIGHTING_UP.turnShare - LIGHTING_UP.scatter).add(roll.mul(LIGHTING_UP.scatter));
  return smoothstep(moment, moment.add(LIGHTING_UP.turnShare), eveningLight.dots);
}
