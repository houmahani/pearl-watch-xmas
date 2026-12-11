import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawInkCircle, drawTaperedCurve } from "../draw/ink.js";
import { drawFace } from "./drawFace.js";
import { drawHat } from "./drawHat.js";
import { drawFaceTouch } from "./drawTouch.js";
import { drawFrontHead } from "./drawFrontHead.js";

// The head in profile (or turned to face us): round, its face, its cap, a pointed ear peeking out from under the cap.
export function drawHead(headCentre, pose, look, face, gaze, surprise) {
  if (pose.facingUs || pose.headFacingUs) { drawFrontHead(headCentre, pose, look, face, gaze, surprise); return; }
  drawInkCircle(headCentre, ELF.headRadius);
  drawFace(headCentre, face, gaze, surprise, look.blush !== false);
  drawFaceTouch(look.touch, headCentre, gaze);
  drawHat(headCentre, pose, look);
  drawEar(headCentre, ELF.headRadius);
}

// a small leaf-shaped ear at the back of the head, poking out behind it
function drawEar(headCentre, radius) {
  if (ELF.earLength <= 0) return;
  const base = { x: headCentre.x - radius * 0.6, y: headCentre.y + radius * 0.4 };
  const tip = { x: headCentre.x - radius - ELF.earLength * 0.8, y: headCentre.y - ELF.earLength * 0.15 };
  const top = { x: headCentre.x - radius * 0.7, y: headCentre.y + radius * 0.02 };
  context.beginPath();
  context.moveTo(base.x, base.y);
  context.quadraticCurveTo(tip.x + 0.6, base.y, tip.x, tip.y);
  context.quadraticCurveTo(top.x - 0.6, tip.y + 0.4, top.x, top.y);
  context.closePath();
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve(base, { x: tip.x + 0.6, y: base.y }, tip, 0.75);
  drawTaperedCurve(tip, { x: top.x - 0.6, y: tip.y + 0.4 }, top, 0.75);
}
