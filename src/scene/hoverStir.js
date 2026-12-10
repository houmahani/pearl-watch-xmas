import { float, vec2, vec3, uniform, exp } from "three/tsl";
import { MAGIC } from "../config/look.js";
import { pointer, screenToCell } from "../input/drag.js";
import { lerp } from "../helpers/math.js";

// the hand over the tree: dots part softly around it and lift towards the eye, then settle back when it rests
export const stirCell = uniform(vec2(-1000, -1000));
export const stirAmount = uniform(0);
const lastScreen = { x: 0, y: 0 };

export function stepHoverStir(deltaSeconds) {
  if (!pointer.screen || pointer.down) { stirAmount.value = lerp(stirAmount.value, 0, Math.min(1, deltaSeconds * MAGIC.stirSettle)); return; }
  const movedPixels = Math.hypot(pointer.screen.x - lastScreen.x, pointer.screen.y - lastScreen.y);
  lastScreen.x = pointer.screen.x; lastScreen.y = pointer.screen.y;
  const cell = screenToCell(pointer.screen.x, pointer.screen.y);
  const follow = Math.min(1, deltaSeconds * MAGIC.stirFollow);
  stirCell.value.x = lerp(stirCell.value.x, cell.x, follow);
  stirCell.value.y = lerp(stirCell.value.y, cell.y, follow);
  const wanted = Math.min(1, movedPixels / Math.max(deltaSeconds, 0.001) / MAGIC.stirFullSpeed);
  stirAmount.value = lerp(stirAmount.value, wanted, Math.min(1, deltaSeconds * (wanted > stirAmount.value ? MAGIC.stirRise : MAGIC.stirSettle)));
}

// how far this dot is moved: across and down (cells), and towards the eye (cells)
export function computeHoverStir(cellX, cellY) {
  const away = vec2(cellX, cellY).sub(stirCell);
  const reach = exp(away.dot(away).div(MAGIC.stirRadiusCells * MAGIC.stirRadiusCells).negate()).mul(stirAmount);
  const outwards = away.div(away.length().max(0.001));
  return vec3(outwards.mul(reach).mul(MAGIC.stirCells), reach.mul(MAGIC.stirLiftCells));
}
