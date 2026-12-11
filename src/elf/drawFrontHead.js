import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawInkCircle, drawTaperedCurve } from "../draw/ink.js";
import { drawBlush, drawBrow, drawEye, drawMouth } from "./drawFace.js";

const EYE_SPREAD = 0.36;   // × head radius, each eye from the middle
const FRECKLES = [[0.45, 0.3], [0.62, 0.38], [0.52, 0.48]];

// The head turned to face us: two ears, two eyes, the hat seen from the front.
export function drawFrontHead(headCentre, pose, look, face, gaze, surprise) {
  const radius = ELF.headRadius;
  for (const side of [-1, 1]) drawEar(headCentre, radius, side);
  drawInkCircle(headCentre, radius);
  for (const side of [-1, 1]) {
    if (look.blush !== false) drawBlush({ x: headCentre.x + side * radius * 0.55, y: headCentre.y + radius * 0.38 });
    const eye = { x: headCentre.x + side * radius * EYE_SPREAD + gaze.x * 0.6, y: headCentre.y + gaze.y * 0.6 };
    drawEye(eye, face, surprise);
    drawBrow({ x: eye.x, y: eye.y - radius * 0.38 - face.browLift * radius * 0.12 }, face.brow * -side);
    if (look.touch === "freckles") for (const [along, down] of FRECKLES) drawDot({ x: headCentre.x + side * along * radius, y: headCentre.y + down * radius }, 0.28);
    if (look.touch === "glasses") drawLens(eye, radius);
  }
  if (look.touch === "glasses") drawTaperedCurve({ x: headCentre.x - radius * 0.06, y: headCentre.y }, { x: headCentre.x, y: headCentre.y - 0.4 }, { x: headCentre.x + radius * 0.06, y: headCentre.y }, 0.5);
  drawTaperedCurve({ x: headCentre.x - 0.5, y: headCentre.y + radius * 0.22 }, { x: headCentre.x, y: headCentre.y + radius * 0.32 }, { x: headCentre.x + 0.5, y: headCentre.y + radius * 0.22 }, 0.6);
  drawMouth({ x: headCentre.x, y: headCentre.y + radius * 0.55 }, face);
  drawFrontHat(headCentre, radius, pose, look);
}

function drawEar(headCentre, radius, side) {
  const base = { x: headCentre.x + side * radius * 0.85, y: headCentre.y + radius * 0.3 };
  const tip = { x: headCentre.x + side * (radius + ELF.earLength * 0.9), y: headCentre.y - ELF.earLength * 0.4 };
  const top = { x: headCentre.x + side * radius * 0.9, y: headCentre.y - radius * 0.15 };
  context.beginPath();
  context.moveTo(base.x, base.y);
  context.quadraticCurveTo(tip.x - side * 0.6, base.y, tip.x, tip.y);
  context.quadraticCurveTo(top.x + side * 0.6, tip.y + 0.4, top.x, top.y);
  context.closePath();
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve(base, { x: tip.x - side * 0.6, y: base.y }, tip, 0.75);
  drawTaperedCurve(tip, { x: top.x + side * 0.6, y: tip.y + 0.4 }, top, 0.75);
}

function drawLens(eye, radius) {
  context.lineWidth = ELF.lineWidth * 0.6;
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.beginPath();
  context.arc(eye.x, eye.y, radius * 0.3, 0, Math.PI * 2);
  context.stroke();
}

// a soft cone seen from the front, its tip leaning a little to one side
function drawFrontHat(headCentre, radius, pose, look) {
  const rise = ELF.hatHeight * look.hatLength;
  const lean = ELF.hatLean - look.hatLift * 0.3 + pose.hatSway;
  const brimLeft = { x: headCentre.x - radius * 1.02, y: headCentre.y - radius * 0.3 };
  const brimRight = { x: headCentre.x + radius * 1.02, y: headCentre.y - radius * 0.3 };
  const band = { x: headCentre.x, y: headCentre.y - radius * 0.05 };
  const tip = { x: headCentre.x - rise * lean * 0.5, y: headCentre.y - radius - rise * 0.95 };
  const left = { x: headCentre.x - radius * 0.8, y: headCentre.y - radius - rise * 0.25 };
  const right = { x: headCentre.x + radius * 0.8, y: headCentre.y - radius - rise * 0.25 };
  context.beginPath();
  context.moveTo(brimLeft.x, brimLeft.y);
  context.quadraticCurveTo(left.x, left.y, tip.x, tip.y);
  context.quadraticCurveTo(right.x, right.y, brimRight.x, brimRight.y);
  context.quadraticCurveTo(band.x, band.y, brimLeft.x, brimLeft.y);
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve(brimLeft, left, tip);
  drawTaperedCurve(tip, right, brimRight);
  drawTaperedCurve(brimRight, band, brimLeft, 0.9);
  if (look.pompom !== false) drawInkCircle({ x: tip.x, y: tip.y - ELF.pompomRadius * 0.6 }, ELF.pompomRadius);
}
