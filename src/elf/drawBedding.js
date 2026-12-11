import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { drawDot, drawTaperedCurve } from "../draw/ink.js";

const STITCH_GAP = 3;   // elf units between the quilt's stitches

// A pillow under the head and a soft quilt up to the chest, for an elf asleep on its back (drawn in its lying frame).
export function drawPillow(headCentre) {
  const radius = ELF.headRadius;
  context.beginPath();
  context.ellipse(headCentre.x - radius - 1, headCentre.y, 2.4, radius * 1.5, 0, 0, Math.PI * 2);
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  context.lineWidth = ELF.lineWidth * 0.8;
  context.stroke();
}

// how far the quilt's top rises above the body's middle (the hands rest on it)
export const quiltTop = (breath) => ELF.bodyWidth / 2 + 1.2 + breath * 0.4;

export function drawQuilt(neck, breath) {
  const top = neck.y + 4, bottom = 2.5;
  const back = -ELF.bodyWidth / 2 - 1, front = quiltTop(breath);
  const middle = (top + bottom) / 2;
  context.beginPath();
  context.moveTo(back, top);
  context.lineTo(back, bottom);
  context.quadraticCurveTo(back, bottom + 2.5, (back + front) / 2, bottom + 2);
  context.quadraticCurveTo(front + 0.5, bottom + 2, front, bottom - 2);
  context.quadraticCurveTo(front + 1, middle, front, top);
  context.closePath();
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve({ x: (back + front) / 2, y: bottom + 2 }, { x: front + 0.5, y: bottom + 2 }, { x: front, y: bottom - 2 });
  drawTaperedCurve({ x: front, y: bottom - 2 }, { x: front + 1, y: middle }, { x: front, y: top });
  drawTaperedCurve({ x: front, y: top }, { x: (back + front) / 2, y: top - 0.4 }, { x: back, y: top }, 0.9);
  drawTaperedCurve({ x: front - 0.3, y: top + 1.8 }, { x: (back + front) / 2, y: top + 1.5 }, { x: back, y: top + 1.8 }, 0.6);   // the folded hem
  for (let along = top + 4.5; along < bottom - 2; along += STITCH_GAP) drawDot({ x: front - 1.6, y: along }, 0.3);
}
