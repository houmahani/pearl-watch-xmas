import { starGeometry } from "../star/starGeometry.js";
import { inPixels } from "../world/view.js";
import { SETTINGS } from "../config/settings.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { toRadians } from "../helpers/math.js";
import { context } from "../draw/overlay.js";
import { drawLadder } from "../elf/drawElf.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { elfScale, walkTowards, LADDER_TOP_GAP } from "./updateElf.js";

export function computePerchSpot() {
  const { centreX, centreY, outerRadius } = starGeometry();
  const inner = { x: centreX + Math.cos(toRadians(-54)) * outerRadius * 0.42, y: centreY + Math.sin(toRadians(-54)) * outerRadius * 0.42 };
  const tip = { x: centreX + Math.cos(toRadians(-18)) * outerRadius, y: centreY + Math.sin(toRadians(-18)) * outerRadius };
  const along = 0.62;   // how far out along the arm it sits
  return { x: inner.x + (tip.x - inner.x) * along, y: inner.y + (tip.y - inner.y) * along };
}
export const perchCell = computePerchSpot();
export function drawLeaningLadder(screenX, groundY, scale, facing, height) {
  context.save();
  context.translate(screenX, groundY);
  context.scale(scale * facing, scale);
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineCap = "round";
  drawLadder(height);
  context.restore();
}

export function updatePerch(elf, deltaSeconds) {
  const perchScreen = cellToScreen(perchCell.x, perchCell.y);
  if (elf.task === "toPerch") {
    if (walkTowards(elf, perchScreen.x, deltaSeconds)) { elf.task = "climbPerch"; elf.climb = 0; }
  } else if (elf.task === "climbPerch") {
    const ladderTop = Math.max(0, groundScreenY() - perchScreen.y - inPixels(LADDER_TOP_GAP)) / elfScale(elf);
    elf.climb = Math.min(ladderTop, elf.climb + inPixels(SETTINGS.climbSpeed) * 0.6 * deltaSeconds / elfScale(elf));
    if (elf.climb >= ladderTop) { elf.task = "perched"; elf.perched = true; }
  }
}
