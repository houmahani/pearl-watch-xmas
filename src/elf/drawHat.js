import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawInkCircle, drawTaperedCurve } from "../draw/ink.js";

// A soft cone sitting on the head, its tip pointing up with a pompom.
export function drawHat(headCentre, pose, look) {
  const radius = ELF.headRadius;
  const rise = ELF.hatHeight * look.hatLength;
  const sway = pose.hatSway + Math.sin(pose.bodyTilt + pose.headTilt) * 0.3;
  const brimFront = { x: headCentre.x + radius * 0.6, y: headCentre.y - radius * 0.7 };
  const brimBack = { x: headCentre.x - radius * 0.95, y: headCentre.y - radius * 0.15 };
  const band = { x: headCentre.x - radius * 0.1, y: headCentre.y - radius * 0.5 };
  // the tip points up, leaning back a little (less when the elf's hat perks up)
  const lean = ELF.hatLean - look.hatLift * 0.3 + sway;
  const tip = { x: headCentre.x - radius * 0.2 - rise * lean, y: headCentre.y - radius - rise };
  const front = { x: headCentre.x + radius * 0.35, y: headCentre.y - radius - rise * 0.4 };
  const back = { x: headCentre.x - radius * 0.95, y: headCentre.y - radius - rise * 0.15 };

  context.beginPath();
  context.moveTo(brimFront.x, brimFront.y);
  context.quadraticCurveTo(front.x, front.y, tip.x, tip.y);
  context.quadraticCurveTo(back.x, back.y, brimBack.x, brimBack.y);
  context.quadraticCurveTo(band.x, band.y, brimFront.x, brimFront.y);
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve(brimFront, front, tip);
  drawTaperedCurve(tip, back, brimBack);
  drawTaperedCurve(brimBack, band, brimFront, 0.9);
  if (look.pompom !== false) drawInkCircle({ x: tip.x, y: tip.y - ELF.pompomRadius * 0.6 }, ELF.pompomRadius);
}
