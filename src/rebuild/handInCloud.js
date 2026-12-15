import { REBUILD } from "../config/rebuild.js";
import { pointer, screenToCell } from "../input/drag.js";
import { handCell, handVelocity } from "./rebuildUniforms.js";

const AWAY = -9999;
const last = { x: null, y: null };
// how fast the hand stirs the cloud, 0 (still or away) to 1 (as fast as it counts)
export const stirStrength = () => Math.min(1, Math.hypot(handVelocity.value.x, handVelocity.value.y) / REBUILD.hand.maxSpeed);

// where the hand is in the cloud (cells) and how fast it moves (cells/s, eased), so the dust can follow it
export function stepHandInCloud(deltaSeconds) {
  if (!pointer.screen || deltaSeconds <= 0) { handCell.value.set(AWAY, AWAY); handVelocity.value.set(0, 0); last.x = null; return; }
  const cell = screenToCell(pointer.screen.x, pointer.screen.y);
  const ease = Math.min(1, deltaSeconds / REBUILD.hand.velocityEase);
  const moveX = last.x === null ? 0 : (cell.x - last.x) / deltaSeconds;
  const moveY = last.x === null ? 0 : (cell.y - last.y) / deltaSeconds;
  const speed = Math.hypot(moveX, moveY);
  const cap = speed > REBUILD.hand.maxSpeed ? REBUILD.hand.maxSpeed / speed : 1;
  handVelocity.value.x += (moveX * cap - handVelocity.value.x) * ease;
  handVelocity.value.y += (moveY * cap - handVelocity.value.y) * ease;
  handCell.value.set(cell.x, cell.y);
  Object.assign(last, { x: cell.x, y: cell.y });
}
