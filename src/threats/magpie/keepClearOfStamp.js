import { MAGPIE } from "../../config/magpies.js";

const stamp = document.getElementById("hud");

// Moves a hover spot out from behind the stamp (top left), by the shortest way: down or to the right. On a phone the stamp covers much of the sky.
export function keepClearOfStamp(spot) {
  const box = stamp?.getBoundingClientRect();
  if (!box || box.width === 0) return spot;
  const clearance = MAGPIE.stampClearance;
  const right = box.right + clearance, bottom = box.bottom + clearance;
  if (spot.x >= right || spot.y >= bottom || spot.x <= box.left - clearance || spot.y <= box.top - clearance) return spot;
  return right - spot.x < bottom - spot.y ? { x: right, y: spot.y } : { x: spot.x, y: bottom };
}
