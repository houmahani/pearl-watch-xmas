import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { lerp } from "../helpers/math.js";
import { context } from "../draw/overlay.js";
import { drawTaperedCurve } from "../draw/ink.js";

const NECK_HALF_WIDTH = 2.4;   // elf units, the smock's narrow top
const HEM_DROP = 2;            // how far the hem hangs below the hips
const HEM_SAG = 0.8;           // the hem's soft curve

// A plain smock flaring from the neck to a softly curved hem.
export function drawTunic(neck, hip) {
  const halfWidth = ELF.bodyWidth / 2;
  const neckLeft = { x: neck.x - NECK_HALF_WIDTH, y: neck.y };
  const neckRight = { x: neck.x + NECK_HALF_WIDTH, y: neck.y };
  const hemLeft = { x: hip.x - halfWidth, y: hip.y + HEM_DROP };
  const hemRight = { x: hip.x + halfWidth, y: hip.y + HEM_DROP - 0.4 };
  const middleY = lerp(neck.y, hip.y, 0.5);
  const leftBend = { x: hemLeft.x + 1.6, y: middleY };
  const rightBend = { x: hemRight.x - 1.6, y: middleY };
  const hemBend = { x: hip.x, y: hip.y + HEM_DROP + HEM_SAG };

  context.beginPath();
  context.moveTo(neckLeft.x, neckLeft.y);
  context.quadraticCurveTo(leftBend.x, leftBend.y, hemLeft.x, hemLeft.y);
  context.quadraticCurveTo(hemBend.x, hemBend.y, hemRight.x, hemRight.y);
  context.quadraticCurveTo(rightBend.x, rightBend.y, neckRight.x, neckRight.y);
  context.closePath();
  context.fillStyle = PUPPET_PALETTE.paper;
  context.fill();
  drawTaperedCurve(neckLeft, leftBend, hemLeft);
  drawTaperedCurve(hemLeft, hemBend, hemRight, 0.9);
  drawTaperedCurve(hemRight, rightBend, neckRight);
}
