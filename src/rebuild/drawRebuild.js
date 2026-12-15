import { REBUILD } from "../config/rebuild.js";
import { REBUILD_LINES } from "../data/rebuildLines.js";
import { pointer } from "../input/drag.js";
import { drawCatchRing } from "../play/drawCatchRing.js";
import { drawHandWord } from "../draw/drawHandWord.js";
import { helpState } from "./askForHelp.js";
import { zoneScreen } from "./conductors.js";
import { rebuild } from "./rebuild.js";

const drawWord = (text, x, y) => drawHandWord(text, x, y, REBUILD.wordPixels);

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
