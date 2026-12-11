import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawInkCircle, drawStar, drawTaperedCurve } from "../draw/ink.js";

const SURPRISED_EYE_GROWTH = 0.5;   // elf units the eye grows when wide open
const BUG_EYE_ABOVE = 0.5;          // bulge past this: the eye pops, a white ring round a small pupil
const BUG_EYE_GROWTH = 1.1;
const SHUT_ABOVE = 0.85;            // lids past this: the eye is drawn as a closed line
const MOUTH_HALF_WIDTH = 1.1;
const BROW_HALF_WIDTH = 1.3;
const STAR_EYE_RADIUS = 1.5;

export const mouthOf = (headCentre) => ({ x: headCentre.x + ELF.headRadius * 0.66, y: headCentre.y + ELF.headRadius * 0.5 });

// A face in profile, looking forward (+x): nose, one eye, brow, mouth (a small line, or open), a faint blush.
export function drawFace(headCentre, face, gaze, surprise, blushes = true) {
  const radius = ELF.headRadius;
  const eye = { x: headCentre.x + radius * 0.5 + gaze.x, y: headCentre.y + gaze.y * 0.6 };
  if (blushes) drawBlush({ x: headCentre.x + radius * 0.15, y: headCentre.y + radius * 0.4 });
  drawTaperedCurve({ x: headCentre.x + radius * 0.93, y: headCentre.y - radius * 0.05 }, { x: headCentre.x + radius * 1.3, y: headCentre.y + radius * 0.12 }, { x: headCentre.x + radius * 0.96, y: headCentre.y + radius * 0.26 }, 0.8);
  drawEye(eye, face, surprise);
  drawBrow({ x: eye.x, y: eye.y - radius * 0.38 - face.browLift * radius * 0.12 }, face.brow);
  drawMouth(mouthOf(headCentre), face);
}

export function drawBlush(centre) {
  context.fillStyle = PUPPET_PALETTE.blush;
  context.beginPath();
  context.arc(centre.x, centre.y, ELF.headRadius * 0.2, 0, Math.PI * 2);
  context.fill();
}

export function drawEye(eye, face, surprise) {
  if (face.stars > 0.5) { drawStar(eye, STAR_EYE_RADIUS * face.stars); return; }
  const bulge = face.bulge ?? 0;
  if (bulge > BUG_EYE_ABOVE && face.lids <= SHUT_ABOVE) {
    drawInkCircle(eye, ELF.eyeRadius + bulge * BUG_EYE_GROWTH);
    drawDot(eye, ELF.eyeRadius * 0.8);
    return;
  }
  const eyeRadius = ELF.eyeRadius + bulge * SURPRISED_EYE_GROWTH;
  if (face.lids > SHUT_ABOVE) {
    const bend = face.smile > 0.4 ? -1 : 1;   // happy shut eyes arch up, sleeping ones hang down
    drawTaperedCurve({ x: eye.x - 1, y: eye.y }, { x: eye.x, y: eye.y + bend * 0.9 }, { x: eye.x + 1, y: eye.y }, 0.7);
    return;
  }
  drawDot(eye, eyeRadius);
  if (face.lids <= 0) return;
  // a heavy lid: paper over the top of the eye, with its line
  const lidY = eye.y - eyeRadius + (face.lids / SHUT_ABOVE) * eyeRadius * 1.6;
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fillRect(eye.x - eyeRadius * 1.6, eye.y - eyeRadius * 2, eyeRadius * 3.2, lidY - (eye.y - eyeRadius * 2));
  drawTaperedCurve({ x: eye.x - eyeRadius * 1.5, y: lidY + 0.5 }, { x: eye.x, y: lidY - 0.6 }, { x: eye.x + eyeRadius * 1.5, y: lidY + 0.5 }, 0.6);   // a soft dome: sleepy, not cross
}

// a short line, its right end down when cross (the inner end, for an eye looking right)
export function drawBrow(centre, brow) {
  const slant = brow * 0.6;
  drawTaperedCurve({ x: centre.x - BROW_HALF_WIDTH, y: centre.y - slant }, centre, { x: centre.x + BROW_HALF_WIDTH, y: centre.y + slant }, 0.6);
}

export function drawMouth(centre, face) {
  if (face.open > 0.25) {
    context.fillStyle = PUPPET_PALETTE.ink;
    context.beginPath();
    context.ellipse(centre.x, centre.y + 0.2, 0.7 + face.open * 0.3, 0.35 + face.open * 0.9, 0, 0, Math.PI * 2);
    context.fill();
    return;
  }
  const curve = face.smile * 0.9;
  drawTaperedCurve({ x: centre.x - MOUTH_HALF_WIDTH, y: centre.y - curve * 0.5 }, { x: centre.x, y: centre.y + curve }, { x: centre.x + MOUTH_HALF_WIDTH, y: centre.y - curve * 0.6 }, 0.65);
}
