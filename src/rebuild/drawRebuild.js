import { REBUILD } from "../config/rebuild.js";
import { REBUILD_LINES } from "../data/rebuildLines.js";
import { pointer } from "../input/drag.js";
import { drawCatchRing } from "../play/drawCatchRing.js";
import { drawHandWord } from "../draw/drawHandWord.js";
import { helpState } from "./askForHelp.js";
import { zoneScreen } from "./conductors.js";
import { rebuild } from "./rebuild.js";
import { context } from "../draw/overlay.js";
import { PUPPET_PALETTE } from "../config/elf.js";
import { PLAY } from "../config/play.js";
import { hasKeyboard } from "../helpers/device.js";

const drawWord = (text, x, y) => drawHandWord(text, x, y, REBUILD.wordPixels);

// What we can do, said where we do it: "stir" round the hand in the cloud, "tap!" in a ring over the part that needs help.
export function drawRebuild(seconds) {
  if ((rebuild.phase === "burst" || rebuild.phase === "plan" || rebuild.phase === "cloud") && pointer.screen) {   // cloud: the end's burst, free to play with
    drawCatchRing(pointer.screen.x, pointer.screen.y, seconds, REBUILD.stirRingPixels);
    drawWord(REBUILD_LINES.stirWord, pointer.screen.x, pointer.screen.y + REBUILD.stirRingPixels + REBUILD.wordPixels);
  }
  const part = helpState.asked;
  if (!part || (part.helper !== null && part.helper !== "visitor") || part.uniforms.progress.value >= 1) return;
  drawTapCue(zoneScreen(part.zone), seconds);
}

// "tap!" on a pale paper disc with a fine inked edge and a ring pulsing out: it reads over the bright cloud without shouting; "or space" under it on a computer
function drawTapCue(centre, seconds) {
  const cue = REBUILD.tapCue;
  const beat = 1 + Math.sin(seconds * cue.beatSpeed) * cue.beat;
  context.save();
  context.beginPath();
  context.arc(centre.x, centre.y, cue.discPixels * beat, 0, Math.PI * 2);
  context.fillStyle = PUPPET_PALETTE.paper;
  context.globalAlpha = cue.discOpacity;
  context.fill();
  context.globalAlpha = 1;
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.lineWidth = cue.edgePixels;
  context.stroke();
  context.font = `${cue.wordPixels * beat}px ${getComputedStyle(document.body).getPropertyValue("--hand") || "cursive"}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = PUPPET_PALETTE.ink;
  const keyboard = hasKeyboard();
  context.fillText(REBUILD_LINES.tapWord, centre.x, centre.y - (keyboard ? cue.wordPixels * 0.3 : 0));
  if (keyboard) {
    context.font = `${cue.spacePixels}px ${getComputedStyle(document.body).getPropertyValue("--hand") || "cursive"}`;
    context.fillText(REBUILD_LINES.spaceWord, centre.x, centre.y + cue.wordPixels * 0.45);
  }
  context.restore();
  drawCatchRing(centre.x, centre.y, seconds, REBUILD.ringPixels, { lineWidth: cue.ringPixels, strength: cue.ringStrength });
}
