import { REBUILD } from "../config/rebuild.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { REBUILD_LINES } from "../data/rebuildLines.js";
import { context } from "../draw/overlay.js";
import { eveningLight } from "../evening/eveningLight.js";
import { pointer } from "../input/drag.js";
import { drawCatchRing } from "../play/drawCatchRing.js";
import { helpState } from "./askForHelp.js";
import { zoneScreen } from "./conductors.js";
import { rebuild } from "./rebuild.js";

const NIGHT_WORDS = "rgba(255, 248, 230, 0.95)";
const handFont = () => `${REBUILD.wordPixels}px ${getComputedStyle(document.body).getPropertyValue("--hand") || "cursive"}`;

function drawWord(text, x, y) {
  context.save();
  context.font = handFont();
  context.textAlign = "center";
  context.fillStyle = eveningLight.glow.value > 0.5 ? NIGHT_WORDS : PUPPET_PALETTE.ink;
  context.fillText(text, x, y);
  context.restore();
}

// What we can do, said where we do it: "stir" round the hand in the cloud, "tap!" in a ring over the part that needs help.
export function drawRebuild(seconds) {
  if ((rebuild.phase === "burst" || rebuild.phase === "plan") && pointer.screen) {
    drawCatchRing(pointer.screen.x, pointer.screen.y, seconds, REBUILD.stirRingPixels);
    drawWord(REBUILD_LINES.stirWord, pointer.screen.x, pointer.screen.y + REBUILD.stirRingPixels + REBUILD.wordPixels);
  }
  const part = helpState.asked;
  if (!part || (part.helper !== null && part.helper !== "visitor") || part.uniforms.progress.value >= 1) return;
  const centre = zoneScreen(part.zone);
  drawCatchRing(centre.x, centre.y, seconds, REBUILD.ringPixels);
  drawWord(REBUILD_LINES.tapWord, centre.x, centre.y + REBUILD.wordPixels * 0.35);
}
